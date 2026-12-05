# 起動時の「最近のプロジェクト」の画面: 作りの要点と根拠

- 担当: 蒙恬、2026-12-05〜06
- 依頼: `brief.md`（同じフォルダ）。裁定は `docs/user-decisions.md` の「裁定（2026-12-05、起動時の「最近のプロジェクト」の一覧）」
- 置いたもの: `extensions-src/recent-projects/`。変えたファイルの一覧は `handoff-notes.md` の1節

## 0. 要点

1. 自前の組み込み拡張 `sukuna.recent-projects` を作った。空の窓（フォルダーもワークスペースも開いていない窓）で起動し、開いているエディタが無いとき、エディタの領域に webview の画面「最近のプロジェクト」を開く。フォルダーとワークスペースだけを新しい順に、名前と場所（親のパス）で出し、初めは5件と「すべて表示（N）」。名前を押すとその窓で開く。
2. 一覧は本体の内部のコマンド `_workbench.getRecentlyOpened` で取る。本家の「最近使用した項目を開く」と同じサービスの同じ一覧（2節）。開くのは公開のコマンド `vscode.openFolder`。
3. **仕様5と食い違う事実**: 本家 1.146.0 には「空の窓でだけ」拡張を起こす activationEvents が無い（3節）。このため `onStartupFinished` で起き、入口（`dist/extension.js`、2,749 バイト）で空の窓かを見る。フォルダーを開いた窓では、コマンドを1つ登録するだけで、画面の部品（`dist/panel.js`）は読まない。完了条件の「フォルダーを開いた窓では読み込まれない」は、この作りでは満たせない（入口は読み込まれる）。別案（本体に小さなパッチを当てる）を3.3に書いた。**リーダーの判断を仰ぐ**。
4. ポータブルの試しの起動（r8 の出力の写しに拡張を足したもの）で、空の窓で画面が開くこと、フォルダーの窓で開かないこと、「すべて表示」、押して同じ窓で開くこと、場所が無いときの本家の知らせを確かめ、画面の写しを残した（5節）。試しで見つけた一覧の読み直しの早すぎ（場所が無い項目が一覧に残る）を直した。

## 1. 作り

```
extensions-src/recent-projects/
  package.json      activationEvents: ["onStartupFinished"]、コマンド recentProjects.show「最近のプロジェクトを表示」、
                    contributes.localizations（自分の ID の ja の空の束。notion-sync と同じ仕組み）
  src/extension.mts 入口 → dist/extension.js（2,749 バイト）
  src/startup.mts   空の窓かの判断（純粋）。入口と一緒に dist/extension.js に入る
  src/panel.mts     画面（webview のパネル） → dist/panel.js（14,541 バイト）
  src/recent.mts    一覧の作り（純粋）
  src/html.mts      画面の HTML と、画面からの知らせの確かめ（純粋）
  build.mjs         型検査 → esbuild（2つの入口）→ 入口に画面の部品が入っていないかの確かめ → 翻訳の束 → 読み込みの確かめ
```

流れ:

1. 起動の後（`onStartupFinished`）、入口の `activate` がコマンド `recentProjects.show` を登録する。
2. `vscode.workspace.workspaceFile` と `workspaceFolders` がどちらも `undefined`（本家の `WorkbenchState.EMPTY`）で、タブが0なら、`require("./panel.js")` して画面を開く。そうでなければ何もしない（画面の部品は読まない）。
3. 画面は `_workbench.getRecentlyOpened` の `workspaces` を `toEntries` で行にし、`renderHtml` で HTML にする。
4. 画面のスクリプトは、押された行の番号と一覧の世代（`generation`）を拡張に送るだけ。拡張は `parseMessage` で確かめてから、`vscode.openFolder(uri, { forceReuseWindow: true })` を呼ぶ。
5. 開けたときは、その窓の拡張ホストが止まり、窓はそのフォルダー・ワークスペースになる。開けなかったとき（場所が無い）は、本体の主プロセスが本家と同じ知らせを出し、一覧から外す。拡張は1秒待ってから一覧を読み直す（5.3）。
6. 画面が隠れてから見えるようになったときも読み直す（ほかの窓で開いた項目を映す）。

その他の決め事:

- 画面は外のものを何も読まない。CSP は `default-src 'none'; style-src 'nonce-…'; script-src 'nonce-…'`。`localResourceRoots: []`、`enableCommandUris: false`。`cspSource` は CSP に入れない（デスクトップでは `https://*.vscode-cdn.net` を含むため）。
- 色は `--vscode-foreground`・`--vscode-textLink-foreground`・`--vscode-descriptionForeground`・`--vscode-focusBorder`・`--vscode-errorForeground`・`--vscode-editor-background` だけで決める（テーマに合わせる。色の直書きなし）。
- 画面の状態は残さない（`registerWebviewPanelSerializer` を使わない）。本体は、復元の役が無い webview を窓の状態に保存しない（本家 1.146.0 の `src/vs/workbench/contrib/webviewPanel/browser/webviewWorkbenchService.ts` の `shouldPersist`）ので、次の起動に空のタブが残ることは無い。
- 名前と場所は、本家の「最近使用した項目を開く」の出し方にならう（`src/vs/workbench/browser/actions/windowActions.ts` の `toQuickPick`、`src/vs/base/common/labels.ts` の `splitRecentLabel`）。ワークスペースは本家の `{0} (Workspace)`（`labelService.ts` の `doGetWorkspaceLabel`）の日本語の訳にならって「<名前> (ワークスペース)」。ドライブ文字は大文字（本家の file の表示の規則）。
- 本家の「最近使用した項目を開く」は、未保存のファイルがある（バックアップのある）フォルダーで一覧に無いものも末尾に足す。この画面では足さない（仕様2の「本家と同じ一覧」は `getRecentlyOpened` の一覧と読んだ）。
- 一覧から外すボタン（本家の ×）は付けていない（仕様に無いため）。

## 2. 一覧の取り方の根拠（本家 1.146.0 のソース）

r8 の作業ツリー `tmp/b/wt/r8/w`（1.146.0 に単位を当てたもの）で読んだ。`workspaceCommands.ts` は本家の 1.146.0 のタグ（GitHub の `raw.githubusercontent.com/microsoft/vscode/1.146.0/...`）でも同じ行にあることを確かめた。

| 何 | 場所 | 中身 |
|---|---|---|
| 一覧を返す内部のコマンド | `src/vs/workbench/browser/actions/workspaceCommands.ts` の 317〜321 行 | `CommandsRegistry.registerCommand('_workbench.getRecentlyOpened', …)` が `IWorkspacesService.getRecentlyOpened()` をそのまま返す |
| 本家の「最近使用した項目を開く」 | `src/vs/workbench/browser/actions/windowActions.ts` の 91〜224 行（`BaseOpenRecentAction.run`） | 同じ `workspacesService.getRecentlyOpened()` の `workspaces`（フォルダーとワークスペース）と `files` を出す |
| 返り値の形 | `src/vs/platform/workspaces/common/workspaces.ts` の 48〜83 行 | `IRecentlyOpened = { workspaces: (IRecentWorkspace \| IRecentFolder)[], files: IRecentFile[] }`。見分けは `folderUri`・`workspace`・`fileUri` の有無 |
| 一覧の順と元 | `src/vs/platform/workspaces/electron-main/workspacesHistoryMainService.ts` の 201〜208 行 | 主プロセスが保存した一覧（新しい順。最大 500 件）を返す |
| 拡張から呼べること | `src/vs/workbench/api/browser/mainThreadCommands.ts`・`src/vs/workbench/api/common/extHostCommands.ts` の 216〜217 行 | 拡張の `executeCommand` は ID で絞らずに本体のコマンドを実行し、返り値の URI を `revive` で `vscode.Uri` に戻す |
| 開く公開のコマンド | 同じ `workspaceCommands.ts` の 166〜227 行 | `vscode.openFolder(uri, { forceReuseWindow })`。`.code-workspace` ならワークスペース、ほかはフォルダーとして `_files.windowOpen` に渡す |
| 場所が無いときの知らせ | `src/vs/platform/windows/electron-main/windowsMainService.ts` の 900〜932 行（`doExtractPathsFromAPI`）と 1237〜1258 行（`doResolveFilePath`） | 場所が無ければ「Path does not exist」（日本語の表示で「パスが存在しません」）の箱を出し、最近の一覧から外す（外すのは await しない） |

- `_workbench.getRecentlyOpened` は内部のコマンド（名前が `_` で始まり、コマンドパレットに出ない）で、公開の API の約束の外。本家が名前や形を変えると一覧が読めなくなる。そのときは画面に「最近開いた項目の一覧を読めませんでした（…）」と「ファイル > 最近使用した項目を開く」の案内を出す（`renderHtml` の `error`）。毎週の取り込みでは、スモークで画面を見る項目があれば気づける（曹参への申し送り）。
- 公開の API に、最近の一覧を読むものは無い（`vscode.d.ts` には `vscode.openFolder`・`vscode.removeFromRecentlyOpened` の説明だけ）。

## 3. 「空の窓でだけ働く」ことと、仕様5との食い違い

### 3.1 事実

- 本家 1.146.0 の activationEvents の一覧（`src/vs/workbench/services/extensions/common/extensionsRegistry.ts` の 268〜433 行。`onWebviewPanel`・`onLanguage`・`onCommand`・`onDebug*`・`workspaceContains`・`onStartupFinished`・`onTaskType`・`onFileSystem`・`onEditSession`・`onSearch`・`onView`・`onUri`・`onOpenExternalUri`・`onCustomEditor`・`onNotebook`・`onAuthenticationRequest`・`onRenderer`・`onTerminalProfile`・`onTerminalQuickFixRequest`・`onWalkthrough`・`onIssueReporterOpened`・`onChat*`・`onLanguageModel*`・`onTerminal*`・`onMcpCollection`・`*`）に、窓の状態（空の窓）で絞るものは無い。
- `workspaceContains` は、フォルダーが0個なら何もしない（`src/vs/workbench/api/common/extHostExtensionService.ts` の 688〜691 行）。
- `onView:<id>` は、そのビューが見えたときにだけ起こる（`treeView.ts`・`webviewViewPane.ts`）。空の窓では横の帯（サイドバー）が閉じていることがあり（試しの起動でも閉じていた。5節の写し）、エディタの領域に出すという仕様にも合わない。
- 拡張が `when` の条件で起動を絞る仕組みは無い。

### 3.2 選んだ作り（仕様の範囲で、フォルダーの窓の負担を最も小さくする）

- `activationEvents: ["onStartupFinished"]`。入口は 2,749 バイトで、コマンドの登録と空の窓の判断だけをする。画面の部品（一覧の作り・HTML・webview。14,541 バイト）は `dist/panel.js` に分け、画面を出すときにだけ `require` する。`build.mjs` が、入口に画面の部品の印（`createWebviewPanel`・`_workbench.getRecentlyOpened`・`Content-Security-Policy`）が無いことと、入口が 4,096 バイト以下であることを確かめ、外れればビルドを止める。
- フォルダーを開いた窓で増えるのは、入口のモジュールを1つ読むことと、コマンドを1つ登録することだけ（メモリの増え方は測っていない。`scripts/measure.ps1` は曹参の担当）。
- 試しの起動で、フォルダーの窓・ワークスペースの窓でも `ExtensionService#_doActivateExtension sukuna.recent-projects, startup: false, activationEvent: 'onStartupFinished'` が `exthost.log` に出ることを確かめた（5節）。つまり「フォルダーを開いた窓では読み込まれない」は満たしていない。

### 3.3 別案（採っていない。リーダーの判断を仰ぐ）

本体に小さなパッチ（`patches/` に1本）を当て、空の窓の起動の後に本体からコマンド `recentProjects.show` を実行する。拡張の `activationEvents` は空にし、宣言したコマンドからの自動の `onCommand:recentProjects.show` だけで起きる。

- 中身の見込み: 新しいファイル（例 `src/vs/workbench/contrib/sukunaStartup/browser/sukunaStartup.contribution.ts`）にワークベンチの contribution を1つ置き、`LifecyclePhase.Restored`（エディタの復元の後）に、`IWorkspaceContextService.getWorkbenchState() === WorkbenchState.EMPTY` かつ `IEditorService.editors.length === 0` なら `ICommandService.executeCommand('recentProjects.show')` を呼ぶ。`workbench.common.main.ts`（か `workbench.desktop.main.ts`）に import を1行足す。
- 良い点: フォルダーの窓では拡張を一切読まない（仕様5と完了条件をそのまま満たす）。エディタの復元の後に判断するので、3.4 の1の競り合いも無くなる。
- 悪い点: 本体へのパッチが1本増え、毎週の取り込みで当て直す対象が増える。import を足す `workbench.common.main.ts` は B-2 などの単位が行を消すファイルで、本家の変更で衝突しうる。裁定の「組み込み拡張で作る」「B-2 はそのまま」の範囲を少し越える（歓迎画面は戻さないが、起動の時に本体が拡張を呼ぶ道を足す）。
- 拡張は今の作りのまま、`package.json` の `activationEvents` を `[]` にするだけで、この案に移れる（入口の空の窓の判断はそのまま残してよい）。

### 3.4 残る点（今の作りで）

1. **エディタの復元との競り合い**: 入口は `onStartupFinished` の時点のタブの数で判断する。拡張ホストの「起動の後」は本体のエディタの復元の完了とは別に決まる（`extHostExtensionService.ts` の 670〜686 行。`*` の拡張の起動の後か 10 秒）。前の作業の無題のファイルが戻る空の窓（`window.restoreWindows` で戻った空の窓・ホットエグジット）で、復元より先に判断すると、画面が戻ったファイルの前に開く恐れがある。試しの起動では `window.restoreWindows: none` で、この場合を見ていない。
2. **復元された空の窓**: `window.restoreWindows` の既定（`all`）で、前の作業に何も開いていない空の窓があったときは、復元された窓でも画面が開く（拡張からは「新しく開いた空の窓」と区別できない）。仕様1の「復元された窓では出さない」のうち、フォルダー・ワークスペースの窓は満たす。空の窓の復元は満たさない。3.3 の別案でも同じ（本体の側でも区別の手段を足さない限り）。
3. 「新しいウィンドウ」（Ctrl+Shift+N）で開いた空の窓、「フォルダーを閉じる」で空になった窓でも開く（本家の歓迎画面の既定 `workbench.startupEditor: welcomePage` と同じ振る舞い）。

## 4. 仕様2の「すべて表示（N）」の出し方: 同じ画面の中で広げる

選んだもの: 同じ画面の中で広げる。押すと画面のスクリプトが拡張に `{ type: "expand" }` を送り、拡張が全件の HTML に作り直す。

理由（作りの軽さ）:

- 一覧は画面を出すときに既に読んである。広げるのは HTML を作り直すだけで、本体への問い合わせも新しい窓も要らない。
- 本家の「最近使用した項目を開く」の選択の窓（`workbench.action.openRecent`）は、ファイルも混ぜて出し、並べ方・出し方もこの画面と違う。押した結果が「同じ一覧を全部」にならない。
- 画面の作りが1つで済み、テスト（`renderHtml` の `expanded`）も1つの関数で見られる。
- N は全件の数（曹参のテストの期待と同じ。12件なら「すべて表示（12）」）。広げた後は、作り直しても広げたままにする（画面を閉じるまで）。

## 5. 試しの起動の記録（ポータブル）

道具: `scripts/trial-recent-projects.ps1`（使い捨て。ほかの `scripts/trial-*` と同じくコミットしない想定）。記録と写しは `trial/` に置いた。

- 本体: r8 の gulp の出力 `tmp/b/wt/r8/VSCode-win32-x64` を `tmp/b/trial-rp/app` に写し、その `resources/app/extensions/recent-projects/` に、`apply.mjs` が写すのと同じもの（`package.json`・`README.md`・`dist/`）を置いた（組み込み拡張として読まれる）。r8 の出力そのものは変えていない。
- データ: `VSCODE_PORTABLE=tmp/b/trial-rp/portable`（product.json に `target` が無いことを確かめた）。`argv.json` に `locale: ja`、設定に `security.workspace.trust.enabled: false`・`window.restoreWindows: none`。日常の Sukuna のフォルダ（`%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna`）の最終更新は、前後で変わっていない（`trial-start*.json` の `dailyBefore` と `trial-stop-*.json` の `dailyAfter`）。
- 1回目（2026-12-06 00:03〜00:08）は、ポータブルの初めての起動で表示の言語が英語のまま（言語パックの一覧 `languagepacks.json` が初めての起動で作られるため）。2回目（00:08〜00:11、`-KeepPortable`）は日本語。

| 確かめたこと | 結果 | 記録 |
|---|---|---|
| フォルダー alpha で起動し、同じ窓で beta〜zeta とワークスペース team を開いた後、新しい空の窓を開く | 空の窓のタイトルが「最近のプロジェクト - Sukuna」。画面に team (ワークスペース)・zeta・epsilon・delta・gamma の5件と「すべて表示（8）」（2回目。1回目は 7） | `trial-start-2.json`、`shot-b-empty-1.png`（日本語）、`shot-s-000540-2.png`（1回目） |
| 新しいフォルダーの窓（omega）を開く | タイトルは「omega - Sukuna」。画面は開かない | `shot-c-folder-1.png`、`shot-s-000540-1.png` |
| 「すべて表示（7）」を押す（窓へのクリックの知らせ） | 全7件が出て、「すべて表示」が消えた | `trial-click-more.json`、`shot-d-click-349-320-1.png` |
| 場所を消した gamma を押す | 本体の知らせ「パスが存在しません」（1回目は英語の「Path does not exist」）。直した後の拡張では、1秒後に読み直した一覧から gamma が消えた（8件→7件） | `trial-click-missing-2.json`、`shot-d-click-325-291-3.png`（知らせ）、`shot-d-click-325-291-4.png`（一覧） |
| 同じことを直す前の拡張で（1回目） | 知らせは出たが、読み直した一覧に gamma が残った。後で開いた空の窓の一覧では消えていた → 本体が一覧から外すのを待たずに読んでいた（2節の表の最後の行）。`panel.mts` に1秒の待ちを足して直した | `trial-click-missing.json`、`trial-newwin.json`、`shot-e-000757-2.png` |
| beta を押す | 同じ窓（同じハンドル）のタイトルが「beta - Sukuna」になった（その窓で開いた） | `trial-click-beta.json` |
| 拡張ホストのログ | どの窓でも `ExtensionService#_doActivateExtension sukuna.recent-projects, startup: false, activationEvent: 'onStartupFinished'` が出る（フォルダーの窓・ワークスペースの窓も。3.2）。日本語の表示でも `No bundle location found for extension sukuna.recent-projects` は出ない。ほかに recent-projects を含む行は無い | `trial-stop-1.json`、`trial-stop-2.json` |
| 言語パックの一覧 | ポータブルの `languagepacks.json` に `recent-projects` の翻訳の場所が載った | （`tmp/b/trial-rp/portable/user-data/languagepacks.json` を読んだ） |

見ていないこと: コマンド「最近のプロジェクトを表示」をコマンドパレットから打つこと（クリックの道具はキー入力を送らない）、ワークスペースの行を押して開くこと、復元される空の窓（3.4）、メモリの増え方。

写しの中のパスは試しの場所（`E:\develop\self\Team\projects\ai-editor\tmp\b\trial-rp\p`）。試しの場所 `tmp/b/trial-rp/`（本体の写しを含む）は消していない。大岡越前守が見直すときに使える。要らなくなれば消してよい（許可の `tmp/b/trial-*`）。

## 6. 確かめたこと（コマンド）

| コマンド | 結果 |
|---|---|
| `pnpm --dir extensions-src/recent-projects install --offline --frozen-lockfile` | 取得 0 件で入った（lockfile は notion-sync のものから jsonc-parser を外して作った。初めの `install --offline` は esbuild のプラットフォームの部品を lockfile に書かず、ビルドが止まったため） |
| `pnpm --dir extensions-src/recent-projects run build` | 完了。型検査（tsc 7.0.2）の誤り 0、入口 2,749 バイト・画面 14,541 バイト、入口に画面の部品なし、翻訳の束、両方の読み込み |
| `node --test tests/recent-projects.test.mjs`（曹参のテスト） | 52 件中 51 件が通る。落ちる1件は activationEvents に `onStartupFinished` を使わないことを求めるもの（3節） |
| `node --test tests/l10n-repo.test.mjs tests/apply-parts.test.mjs tests/builtin-l10n.test.mjs tests/small-fixes.test.mjs` | 161 件すべて通る |
| `node --test tests/build-parts.test.mjs` | 38 件すべて通る |
| `powershell … scripts/trial-recent-projects.ps1 -Mode start / shot / click / rmproj / newwin / stop` | 5節 |

## 7. 残った点

1. 仕様5・完了条件との食い違い（3節）。今の作りでよいか、3.3 の別案（本体のパッチ）にするかは、リーダーの判断。曹参のテストの1件もこれに合わせて決まる。
2. 3.4 の1・2（エディタの復元との競り合い、復元された空の窓）。
3. `_workbench.getRecentlyOpened` は内部のコマンドなので、本家の変更で読めなくなりうる（2節）。毎週の取り込みのスモークで画面を見る項目があるとよい。
4. メモリの増え方は測っていない（曹参の計測の案に回す）。
5. `extensions-src/notion-sync/README.md` の古い説明（r8 のビルドの記録の7節の2）は、この依頼の範囲の外なので直していない。
