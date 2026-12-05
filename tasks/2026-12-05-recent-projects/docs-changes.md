# docs/ に当てる文の下書き（蒙恬 → リーダー）

docs/ はリーダーが直す。ここには、当てる場所と文の案を書く。3節の判断（activationEvents。`design-notes.md` の3節）で文が変わる所には【判断待ち】を付けた。今の作り（`onStartupFinished` と小さな入口）のまま書いてある。

## 1. docs/04-bundled-extensions.md

### 1.1 新しい節（7節・8節の番号を変えないよう、末尾に9節として足す案）

```markdown
## 9. 自前の組み込み拡張 `recent-projects`

裁定（2026-12-05、起動時の「最近のプロジェクト」の一覧）: フォルダーもワークスペースも開かずに起動した窓（空の窓）で、エディタの領域に「最近のプロジェクト」の一覧を出し、押すとその窓で開く。本家の歓迎画面（`contrib/welcomeGettingStarted`。[03](03-removal-design.md) の B-2 で消した）は戻さず、自前の組み込み拡張 `sukuna.recent-projects`（`extensions-src/recent-projects/`）で一覧の部分だけを作る。作りの細目は `tasks/2026-12-05-recent-projects/design-notes.md`。

- **出す時**: 空の窓（`workspaceFile` も `workspaceFolders` も無い。本家の `WorkbenchState.EMPTY`）で、開いているエディタ（タブ）が無いとき、起動の後に webview の画面「最近のプロジェクト」を開く。フォルダー・ワークスペースを開いた窓では出さない。コマンド「最近のプロジェクトを表示」（`recentProjects.show`）でいつでも開ける。
- **中身**: 本家の「最近使用した項目を開く」（`workbench.action.openRecent`）と同じ一覧のうち、フォルダーとワークスペース。新しい順に、名前（フォルダー名、ワークスペースは「<名前> (ワークスペース)」）と場所（親のパス）を出す。初めは上から5件と「すべて表示（N）」（N は全件の数）。押すと同じ画面の中で全件に広げる（本家の選択の窓はファイルも混ぜて出すので使わない）。
- **一覧の取り方**: 本体の内部のコマンド `_workbench.getRecentlyOpened`（`IWorkspacesService.getRecentlyOpened()` をそのまま返す）[一次] 本家 1.146.0 の `src/vs/workbench/browser/actions/workspaceCommands.ts` の 317〜321 行。公開の API に最近の一覧を読むものは無い。内部のコマンドなので、本家が名前や形を変えると読めなくなる（画面に読めなかった旨と「ファイル > 最近使用した項目を開く」の案内を出す）。毎週の取り込みのスモークで画面を見る。
- **開き方**: 公開のコマンド `vscode.openFolder`（`forceReuseWindow: true`。同じファイルの 166〜227 行）で、その窓に開く。場所が無いときは、本体の主プロセスが本家と同じ知らせ（「パスが存在しません」）を出し、最近の一覧から外す（`src/vs/platform/windows/electron-main/windowsMainService.ts` の `doExtractPathsFromAPI`・`doResolveFilePath`）。外すのを本体が待たないので、拡張は1秒待ってから一覧を読み直す。
- **通信と表示**: 外への通信は持たない。画面は外のものを何も読まない（CSP は `default-src 'none'`、スタイルとスクリプトは nonce つきのインラインだけ）。色はテーマの `--vscode-*` の変数だけ。表示の文字はすべて日本語の直書きで、翻訳の束は notion-sync と同じく空の束を置く（7節、`extensions-src/notion-sync/README.md`）。画面の状態は保存しない（次の起動で空のタブが残らない）。
- **読み込みの時期**【判断待ち】: 本家 1.146.0 には空の窓でだけ起こす activationEvents が無い（`src/vs/workbench/services/extensions/common/extensionsRegistry.ts` の一覧）。このため `onStartupFinished` で起き、入口（`dist/extension.js`、約 2.7 KB）でコマンドの登録と空の窓の判断だけをする。画面の部品（`dist/panel.js`）は、画面を出すときにだけ読む。フォルダーを開いた窓で読まれるのは入口だけ（`build.mjs` が、入口に画面の部品が入っていないことと大きさを確かめる）。
- **ビルド**: notion-sync と同じく、ビルドリポジトリ側で先にビルドして `dist/` を作り、`apply.mjs` が `extensions/recent-projects/` に写す（[02](02-repository-and-build.md) の4.1）。実行時の依存は無い。
- **限り**: 前の作業で何も開いていなかった空の窓が `window.restoreWindows` で戻ったときも出る（拡張からは新しい空の窓と区別できない）。前の作業の無題のファイルが戻る空の窓では、エディタの復元より先に判断すると、戻ったファイルの前に画面が開く恐れがある。
```

### 1.2 6.1 の表の `workbench.startupEditor` の行（注の追記）

今: `| workbench.startupEditor | none | 歓迎画面を出さない | B-2 の後に要否を見る |`

案: 「外す時期」の列を次にする。

```
B-2 で設定ごと消え、`apply.mjs` が写す mydist から外している（効き目は無い）。起動の時の画面は 9節の `recent-projects` が受け持つ（2026-12-05）
```

### 1.3 6.3 の2つ目の項目

今: `- notion-sync は別の組み込み拡張（[05](05-settings-sync.md)）。`

案: `- notion-sync（[05](05-settings-sync.md)）と recent-projects（9節）は別の組み込み拡張。`

### 1.4 7節の1（入れ方）の文中

今: 「mydist・notion-sync と同じく `apply.mjs` が本体の `extensions/` に写す」

案: 「mydist・notion-sync・recent-projects と同じく `apply.mjs` が本体の `extensions/` に写す」（任意。前例の話なので、直さなくても誤りではない）

## 2. docs/01-requirements.md

### 2.1 凡例（9行）

今: `- 自前: 自前の組み込み拡張（mydist・notion-sync）で実現する。`

案: `- 自前: 自前の組み込み拡張（mydist・notion-sync・recent-projects）で実現する。`

### 2.2 2節「足す機能」の表に1行

```
| 起動時の「最近のプロジェクト」の一覧（空の窓で、フォルダーとワークスペースを新しい順に出し、押すとその窓で開く） | 自前 | `recent-projects` | [04](04-bundled-extensions.md) の9節（裁定 2026-12-05） |
```

### 2.3 3節の B-2 の行（68行）の「裁定」の列に注

案: 末尾に足す。

```
。歓迎画面のうち「最近のプロジェクト」の一覧だけは、自前の `recent-projects` で足した（2節。裁定 2026-12-05。B-2 はそのまま）
```

## 3. docs/03-removal-design.md

### 3.1 4節の表の B-2 の行（116行）の「注意」の列に注

案: 末尾に足す。

```
。起動時の「最近のプロジェクト」の一覧は、歓迎画面を戻さずに自前の組み込み拡張 `recent-projects` で出す（[04](04-bundled-extensions.md) の9節。裁定 2026-12-05）。B-2 の単位は変えない
```

## 4. docs/02-repository-and-build.md

### 4.1 2節のリポジトリの木（33〜35行）に1行

```
    recent-projects/              自前の組み込み拡張（04 の9節。2026-12-05）。ここでビルドして dist/ を作る
```

（`notion-sync/` の行の次に置く）

### 4.2 4節の手順2（113行）

今: 「自前の組み込み拡張を `extensions/mydist`・`extensions/notion-sync` に写す」

案: 「自前の組み込み拡張を `extensions/mydist`・`extensions/notion-sync`・`extensions/recent-projects`・`extensions/language-pack-ja` に写す」

（`language-pack-ja` は 2026-11-17 から写しているが、この行に書かれていない。ついでに足す案）

### 4.3 4.1 に1項目

```markdown
- `recent-projects` もコードを持つので、notion-sync と同じく先にビルドして写す。`dist/` は2つに分ける: どの窓でも読まれる入口 `dist/extension.js`（小さく保つ）と、画面を出すときにだけ読む `dist/panel.js`。依存は無い（[04](04-bundled-extensions.md) の9節）。
```

## 5. docs/00-overview.md

### 5.1 3節の5（32行）

今: 「…Notion との設定の同期は `notion-sync` が持つ。」

案: 「…Notion との設定の同期は `notion-sync`、空の窓での「最近のプロジェクト」の一覧は `recent-projects` が持つ。」

### 5.2 用語の表（112行の次）に1行

```
| recent-projects | 自前の組み込み拡張。空の窓で起動したとき、最近開いたフォルダーとワークスペースの一覧を出す |
```

## 6. docs/README.md

17行の 04 の説明: 「自前の組み込み拡張 `mydist`」→「自前の組み込み拡張 `mydist`・`recent-projects`」

## 7. docs/user-decisions.md

リーダーの記録に回す点（私は書かない）:

- 3節の判断（activationEvents。今の作りか、本体のパッチの別案か）。
- 「復元された空の窓でも出る」（`design-notes.md` の3.4 の2）を受け入れるか。
- 「すべて表示（N）」は同じ画面の中で広げる（`design-notes.md` の4節）。リーダーの判断の範囲として記録するか。
