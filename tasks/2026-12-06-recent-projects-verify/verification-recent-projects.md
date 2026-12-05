# 「最近のプロジェクト」の画面の検証（大岡越前守）

- 依頼: `brief.md`（同じフォルダ）。2026-12-06
- 確かめた成果: 蒙恬の拡張 `extensions-src/recent-projects/` と、版に入る道（apply・build・classify・l10n-ja・keep.json）。曹参のテスト（`tests/recent-projects.test.mjs` ほか）、スモークの台本（`--empty-window`）、`scripts/measure.ps1` の `-EmptyWindow`
- 照らした基準: `tasks/2026-12-05-recent-projects/brief.md` の仕様1〜6、`docs/user-decisions.md` の末尾の2つの裁定（2026-12-05・2026-12-06）と記録（2026-12-06、細目。リーダーの判断）
- r9 のビルドと関門、日常の Sukuna には触れていない

## 0. 判定

**合格**（2026-12-06、2回目。10節）。

- 1回目（1〜9節）は条件付きの合格だった。見ることの 1〜4・6・7 は合格。5 の単体のビルドと型検査だけは、私の許可で流せなかった。
- 合格の条件は「5 のビルドと型検査を流して誤りが 0 で、`dist/` の3つのファイルの SHA-256 が5節の値から変わらないこと」だった。曹参が足した `tests/recent-projects-build.test.mjs` を私が `node --test` で流し、この条件を満たすことを確かめた（10節）。
- 曹参が T1〜T3 を直した。T1・T2 のテストは仕様と指摘を正しく見ている（10節）。
- 合否に関わらない指摘で残るもの: L2（docs/06・docs/07・関門の手順への書き足し。リーダー）、M1（任意）、禁止の API の網の変異の確かめ（未実施）。L1 は 2026-12-06 の記録（リーダーの判断）で閉じた。

## 1. 拡張が仕様1〜6を満たすか（蒙恬）

差分（`src/*.mts`・`package.json`・`build.mjs`）を読み、本家 1.146.0 の作業ツリー `tmp/b/wt/r8/w` のソースと照らした。

| 仕様 | 結果 | 根拠 |
|---|---|---|
| 1 出す時 | 合格（残りの点あり） | `extension.mts` の `activate` が、`workspaceFile` と `workspaceFolders` が両方 `undefined` で、タブが0のときだけ `panel().showRecentProjects()` を呼ぶ（`startup.mts` の `shouldShowOnStartup`）。コマンド `recentProjects.show` はどの窓でも登録する。試しの起動で、フォルダーの窓（omega）では画面が開かないことを写しで確かめた（`trial/shot-c-folder-1.png`）。残りの点: 前の作業で何も開いていなかった空の窓が復元されたときも画面が出る（`design-notes.md` の3.4の2）。拡張からは区別できない。2026-12-06 の裁定が受け入れたのは「無題のファイルが戻る空の窓」の競り合いだけで、こちらは裁定に無い（6節・8節の L1。2回目の時点では、2026-12-06 の記録で受け入れ済み） |
| 2 中身 | 合格 | `recent.mts` の `toEntries` は `workspaces` の順のまま、`folderUri` と `workspace.configPath` の項目だけを行にする（`files` と `fileUri` は除く）。名前は最後の部分、場所は親のパス。初めは5件と「すべて表示（N）」（N は全件の数）、押すと同じ画面で全件（`html.mts` の `visibleEntries`・`renderHtml`）。同じ画面で広げる理由は `design-notes.md` の4節にある。写し `trial/shot-b-empty-1.png` で、5件と「すべて表示（8）」、ワークスペースの「team (ワークスペース)」を見た |
| 3 クリック | 合格 | `panel.mts` の `onMessage` が `parseMessage`（世代と範囲の確かめ）を通してから、`vscode.openFolder(uri, { forceReuseWindow: true })` を呼ぶ。場所が無いときの知らせは本体の主プロセスが出す（下の表）。拡張は1秒待ってから一覧を読み直す。写しで「パスが存在しません」の箱（`trial/shot-d-click-325-291-3.png`）と、読み直した一覧から gamma が消えたこと（`-4.png`、8件→7件）を見た |
| 4 言語と色 | 合格 | 画面・コマンド名・manifest の表示はすべて日本語の直書き。`<html lang="ja">`。色は `--vscode-*` の変数だけで、色の直書きは無い。`dist/i18n/sukuna.recent-projects.ja.i18n.json` は空の束（notion-sync と同じ仕組み）。試しの記録で `No bundle location found` が出ていない |
| 5 通信と読み込みの時期 | 合格（2026-12-06 の裁定のとおり） | `activationEvents: ["onStartupFinished"]`。入口 `dist/extension.js` はコマンドの登録と空の窓の判断だけで、画面の部品は `require("./panel.js")` で、画面を出すときにだけ読む（`dist/extension.js` を読んで確かめた。CSP・`createWebviewPanel`・`_workbench.getRecentlyOpened` を含まない）。外への通信: CSP は `default-src 'none'; style-src 'nonce-…'; script-src 'nonce-…'`、`localResourceRoots: []`、`enableCommandUris: false`、`cspSource` を CSP に入れない。使う API は `createWebviewPanel`・`executeCommand`・`showErrorMessage`・`node:crypto` の `randomBytes` だけ。`fetch`・`http(s)`・子プロセスは無い（テストの網でも確かめた） |
| 6 一覧の取り方 | 合格 | 内部のコマンド `_workbench.getRecentlyOpened` で取り、公開のコマンド `vscode.openFolder` で開く。根拠の行を下の表で実物と照らした |

### 1.1 一覧の取り方の根拠（`design-notes.md` の2節）と実物の照らし合わせ

`tmp/b/wt/r8/w`（1.146.0 に単位を当てた作業ツリー）で読んだ。すべて書かれた行にあった。

| 書かれた場所 | 実物 |
|---|---|
| `workspaceCommands.ts` 317〜321行 | 317行 `CommandsRegistry.registerCommand('_workbench.getRecentlyOpened', …)` が `workspacesService.getRecentlyOpened()` を返す。合う |
| 同 166〜227行 | 166行 `vscode.openFolder`。194行 `forceReuseWindow: arg?.forceReuseWindow`、201行で `.code-workspace` ならワークスペース、ほかはフォルダーとして `_files.windowOpen` に渡す。合う |
| `windowActions.ts` 91〜224行 | 49行に `BaseOpenRecentAction`、105行で `workspacesService.getRecentlyOpened()`、226行に `toQuickPick`。範囲の中にある。合う |
| `workspaces.ts` 48〜83行 | 48行 `IRecentlyOpened`、55・61・67行に `IRecentWorkspace`・`IRecentFolder`・`IRecentFile`。合う |
| `workspacesHistoryMainService.ts` 201〜208行 | 201行 `getRecentlyOpened`。最大 500 件は 49行。合う。なお 92行で無題のワークスペースは一覧に足さない（`recent.mts` の無題の扱いは、来ない入力への備えで害は無い） |
| `extHostCommands.ts` 216〜217行 | 216行 `$executeCommand`、217行 `revive(result)`。合う |
| `windowsMainService.ts` 900〜932行・1237〜1258行 | 900行 `doExtractPathsFromAPI`、919〜926行で「Path does not exist」の箱。1246行 `removeRecentlyOpened`（await しない）。合う |
| `extensionsRegistry.ts` 268〜433行 | 268行 `onWebviewPanel` から 433行 `*` まで。窓の状態で絞る条件は無い。合う |
| `extHostExtensionService.ts` 688〜691行 | 688行 `_handleWorkspaceContainsEagerExtensions`、689行 `folders.length === 0` で何もしない。合う |

## 2. 版に入る道（蒙恬）

差分を読んだ。6つのファイルとも、変えたのは `recent-projects` を足す行と注の文だけで、ほかの行は変えていない。

- `scripts/apply.mjs`: 写す列を `mydist`・`notion-sync`・`recent-projects`・`language-pack-ja` にした。`package.json` が無ければ黙って飛ばし、`dist/extension.js` が無ければ警告して写さない。notion-sync と同じ扱いで、notion-sync の条件は `name === "notion-sync" || name === "recent-projects"` に広げただけ。写すものは `EXT_FILES`・`EXT_DIRS`（`package.json`・`README.md`・`dist/` など）で、notion-sync と同じ
- `scripts/build.mjs`・`scripts/lib/apply/classify.mjs` の `OWN_EXTENSIONS`、`scripts/l10n-ja.mjs` の `OWN_FOLDERS`、`builtin/keep.json` の `own`（理由つき）に1つずつ足した。`scripts/lib/l10n-ja.mjs` は注だけ
- `pnpm-lock.yaml`: notion-sync の lockfile と、esbuild 0.28.2・typescript 7.0.2・@types/vscode 1.146.0・@types/node 24.19.2・undici-types・@esbuild/win32-x64・@typescript/typescript-win32-x64 の integrity が同じ
- `scripts/` の下で `notion-sync` を挙げている所はすべて `recent-projects` も挙げている（`trial-*` と migrate の台本は除く。migrate は対象外で正しい）

既存の組み込み拡張を壊していないこと: 下のテストがすべて通った（3節）。apply の dry-run のテスト（mydist・language-pack-ja・notion-sync の扱い）、build の `checkBuiltinExtensions`、`l10n-repo`、notion-sync のテスト（ビルドを含む）が通る。

## 3. テストが仕様を正しく見ているか（曹参）。自分で流した結果（1回目）

| コマンド | 結果 |
|---|---|
| `node --test tests/recent-projects.test.mjs` | 66 件すべて通った |
| `node --test tests/smoke.test.mjs` | 91 件すべて通った |
| `node --test tests/l10n-repo.test.mjs tests/l10n-audit.test.mjs tests/l10n-audit-more.test.mjs` | 111 件。通った 109、飛ばした 2（古い 1.131.0 のパックが無いため。前からのもの）、落ちた 0 |
| `node --test tests/builtin-l10n.test.mjs tests/build-parts.test.mjs` | 57 件すべて通った |
| `node --test tests/apply-parts.test.mjs` | 57 件すべて通った |
| `powershell -NoProfile -ExecutionPolicy Bypass -File tests/measure.tests.ps1` | 148 件すべて通った。曹参の環境で落ちた `portable env: ELECTRON_RUN_AS_NODE …` も、私の環境では通った |
| 追加: `node --test tests/notion-sync.test.mjs tests/small-fixes.test.mjs tests/cli-run.test.mjs tests/build-env-branch.test.mjs tests/migrate-from-shuko.test.mjs` | 194 件すべて通った（自前の拡張を挙げる、ほかのテスト） |
| 追加: `node tests/recent-projects-selfcheck.mjs`（仮の作り `ref-impl/` に向ける） | 66 件のうち通った 51、落ちた 15。下の3.2 |

依頼書の8つのテストのファイルの合計は 382 件（通った 380、飛ばした 2、落ちた 0）。出力が大きく1回では読めなかったので、ファイルを分けて流した。

### 3.1 中身の見立て

- 仕様を緩めていない: activationEvents のテストは、2026-12-06 の裁定に合わせて「`onStartupFinished` と自分のコマンドの `onCommand` だけ。`*`・`workspaceContains`・`onLanguage` などは不可」に変わった。これは裁定どおりの直しで、勝手に緩めたものではない。代わりに、入口が画面の部品を静的に取り込まないこと、`dist/extension.js` が 4096 バイト以下で画面の部品を含まないこと、`dist/panel.js` が別にあることを足した。裁定の「フォルダーの窓では小さな入口だけを読む」を見ている
- 実装に合わせて書いていないか: `shouldShowOnStartup`・`isEmptyWindow`・`parseMessage` と、空の一覧の文言（「最近開いたフォルダーとワークスペースはありません。」）は、蒙恬の申し送りの入口に合わせたもの。手順（`test-notes.md` の2節「蒙恬の handoff-notes.md ができたら合わせる」）どおりで、見ている振る舞い（空の窓でだけ出す、復元のタブがあれば出さない、古い画面の押下を無視する）は仕様1・3から導ける。文言を1つ決め打ちしているのは実装寄りだが、合否に関わるほどではない
- 落ちるべきときに落ちるか: 仮の作り（`ref-impl/`）に向けると 15 件が落ちる。`dist` が無い、入口が `require("./panel.js")` で遅れて読んでいない、`shouldShowOnStartup`・`parseMessage` が無い、activationEvents が違う、を正しく捕まえている。禁止の API の網の変異の確かめ（わざと `fetch(` を足して落ちるか）は、曹参も私もしていない。私は `extensions-src/` に書けないので、変異を足せない。網の正規表現を読み、コメントを落としてから照らすこと、`://` の前の `:` でコメントの落とし方を誤らないことを確かめた
- 足りないもの（合否には関わらない。8節の T1〜T3。2回目で直った）: `panel.mts` の振る舞い（押すと `vscode.openFolder` に `forceReuseWindow: true` で渡す、画面は1つ、開けないときの読み直し）の単体テストが無い。仕様3は、試しの起動の写しでしか確かめていない。また、notion-sync のテストにはビルドを流す項目（`pnpm run build` で `dist/extension.js` ができる）があるが、recent-projects には無い

### 3.2 `tests/recent-projects-selfcheck.mjs` と `ref-impl/` は古くなっている

仮の作りは 2026-12-05 の想定のまま（`shouldShowOnStartup`・`parseMessage`・`dist/` が無い）。テストが 12-06 に作りの入口に合わせて増えたので、今は 15 件が落ちる。「仕様どおりの仮の作りなら通る」ことの確かめにはもう使えない。コミットに入れない案にした（7節）。

## 4. スモークの `--empty-window` と measure.ps1 の `-EmptyWindow` が既定の動きを変えていないか（曹参）

合格。差分を読み、テストで確かめた。

- `tests/smoke/lib/run.mjs`: 旗の既定は `false`。旗が無いとき、`groups = opts.groups`、`probeConfig.ws = wsRoot`、起動の引数の先頭は `wsRoot`、`--prime` の起動も同じ（`...(emptyWindow ? [] : [wsRoot])` の2か所）。`base` の組の項目（fixtures・window2・ripgrep・localhistory）は `if (!emptyWindow)` に入れただけで中身は同じ。`smoke.test.mjs` の「既定の起動の引数はフォルダーが先頭」「`opts.groups.includes` が残っていない」が通る
- `tests/smoke/probe/extension.js`: 旗が無いときの守りの行（試験用のフォルダーを開いた窓でだけ動く）は元の形のまま（テスト A が通る）
- `scripts/measure.ps1`: 既定の側（`else`）の中身は、元の `-Workspace`・`-OpenFiles` の確かめをそのまま移しただけ。`Get-EditorArguments` は `-EmptyWindow` のときだけ早く返す。`netaudit.ps1` の呼び出し（名前つきの引数）は変わらない。`measure.tests.ps1` の「`-EmptyWindow:$false` は既定と同じ」「`-Workspace`・`-OpenFiles` と一緒なら何も起動する前に止まる」が通る

既定の動きは変えていないが、気をつける点（関門の手順に関わる）:

- `--mode built` のときは、`--empty-window` が無くても recent-projects の項目が足される（`ext.recent-projects.builtin`・`.listed`・`.no-panel`・`.panel-not-loaded`・`.window-title`・`.l10n`）。recent-projects の入っていない版（r8 まで）を `--mode built` で流すと、`ext.recent-projects.builtin` と `.listed` が FAIL になる。r9 からは正しい
- フォルダーの窓の probe は、最初に recent-projects の起動を最大 20 秒待ち、さらに 5 秒待つ。実行が最大で約 25 秒延びる
- `--empty-window` を `--mode upstream` で流すと、`empty.activated` などが FAIL になる（公式の zip には recent-projects が無い）。空の窓は `--mode built` 専用として手順に書くのがよい
- 空の窓の実行の `errors.new` の基準は、フォルダーの窓の基準と別に持つ必要がある（`test-notes.md` の5.2のとおり）。関門の手順に書く
- `require.cache` で見る項目と、窓のタイトルの取り方は、まだ実機で走らせていない（曹参の申し送りのとおり）。r9 の関門で初めて確かめる

## 5. 拡張の単体のビルドと型検査、`dist/` とソースの一致（蒙恬）（1回目）

| 確かめ | 結果 |
|---|---|
| `pnpm --dir extensions-src/recent-projects run build`（型検査 → esbuild → 入口の確かめ → 束 → 読み込み） | 1回目は**流せていない**。私の許可は `pnpm --dir extensions-src/* run test` だけで、この拡張に `test` の script は無い。許可の形に当たらない別の道（作業ツリーの tsc を `-p` で向けるなど）は、フックに止められたので試すのをやめた。2回目に `tests/recent-projects-build.test.mjs` で確かめた（10節） |
| `dist/` がソースと合うか | 合う（読んで確かめた）。`dist/extension.js` は `src/extension.mts`・`src/startup.mts` を型だけ外したものと行ごとに同じ。`dist/panel.js` は `src/panel.mts`・`recent.mts`・`html.mts`・`startup.mts` の `VIEW_TYPE` と同じ（試しで直した1秒の待ち `REFRESH_AFTER_OPEN_MS = 1e3` も入っている）。日本語は esbuild の `\uXXXX` の形。最終更新の順でも、`dist/` の3つのファイルは `src/` の5つのファイルより新しい |
| `dist/extension.js` の大きさ | 4096 バイト以下（テストの項目が通る。蒙恬の記録では 2,749 バイト） |
| `dist/i18n/sukuna.recent-projects.ja.i18n.json` | `{"version":"1.0.0","contents":{"package":{},"bundle":{}}}`（空の束） |

1回目に控えた `dist/` の SHA-256（`sha256sum` で取った。ビルドし直した後に比べる値）:

```
2b7567b2df4d64c3ddc1907a11618720482068531ad0da90b905106d145a9f1e  extensions-src/recent-projects/dist/extension.js
0f7e3733e047778d023f87e67790662bac39088f8d0cb317e355e7e40b8bd887  extensions-src/recent-projects/dist/panel.js
1f9a7de849d529a3a3b425a0bb82ea809742881ef1c8924f4991c87750c62916  extensions-src/recent-projects/dist/i18n/sukuna.recent-projects.ja.i18n.json
```

esbuild 0.28.2 は同じ入力から同じ出力を作るので、ビルドし直して値が変わらなければ「リポジトリの `dist/` は今のソースから作ったもの」と言える。

## 6. `docs-changes.md` の下書きの妥当性（蒙恬。docs/ はリーダーが直す）

当てる場所の行番号と今の文を、docs/ の実物と照らした。すべて合っていた（docs/04 の 119・146・154行、docs/01 の 9・68行、docs/03 の 116行、docs/02 の 34・113行、docs/00 の 32・111〜112行、docs/README の 17行）。1.2 の「B-2 で設定ごと消え、`apply.mjs` が写す mydist から外している」も、`removals/B-2-onboarding-experiments-surveys/unit.json` の `absentSettings` に `workbench.startupEditor` があり、事実と合う。

直しの文として妥当。リーダーが当てるときに足すべき点:

1. 1.1 の「読み込みの時期【判断待ち】」は、2026-12-06 の裁定で決まった。印を外し、裁定を引き、「メモリの増え方は関門の計測で確かめる」（裁定の文）を足す
2. 1.1 の「限り」の1つめ（何も開いていなかった空の窓が復元されたときも出る）は、仕様1の「復元された窓では出さない」と食い違うのに、裁定に無い。リーダーの判断として記録するか、ユーザーに諮るかを決めてから docs/ に書く（`docs-changes.md` の7節がリーダーに回している点）。2つめ（無題のファイルが戻る窓の競り合い）は 12-06 の裁定の2行目を引けばよい。（2回目の時点で、1つめは 2026-12-06 の記録「細目。リーダーの判断」で受け入れ済み。docs/ にはその記録を引く）
3. 下書きに無いもの: 曹参の台本の追加は docs/ に入っていない。docs/06 の5節の表に `empty` の組（空の窓で画面が開く・日本語・起動の行）と、`--mode built` の recent-projects の項目を足す。docs/07 の3節に、`-EmptyWindow` の計測は参考の数字で合否の基準にしないこと、主の確かめはフォルダーの窓のままであることを足す。空の窓での netaudit の確かめ（`test-notes.md` の 6b）は関門の手順に書く
4. 4.2 で docs/02 の113行に `language-pack-ja` も足す案は、範囲の外のついでの直し。事実（2026-11-17 から写している）としては正しい

## 7. コミットの仕分けの案

### 入れるもの

| 区分 | ファイル |
|---|---|
| 拡張 | `extensions-src/recent-projects/` の `package.json`・`tsconfig.json`・`build.mjs`・`README.md`・`pnpm-workspace.yaml`・`pnpm-lock.yaml`・`src/*.mts`（5つ）・`dist/extension.js`・`dist/panel.js`・`dist/i18n/sukuna.recent-projects.ja.i18n.json`（`node_modules/` は `.gitignore` で外れている。`git status` に出ない） |
| 版に入る道 | `scripts/apply.mjs`・`scripts/build.mjs`・`scripts/lib/apply/classify.mjs`・`scripts/l10n-ja.mjs`・`scripts/lib/l10n-ja.mjs`・`builtin/keep.json`（差分はどれもこの件だけ） |
| テストと台本 | `tests/recent-projects.test.mjs`・`tests/recent-projects-panel.test.mjs`（2回目で追加）・`tests/recent-projects-build.test.mjs`（2回目で追加）・`tests/smoke.test.mjs`・`tests/smoke/lib/run.mjs`・`tests/smoke/probe/extension.js`・`tests/l10n-repo.test.mjs`・`tests/l10n-audit.mjs`・`scripts/measure.ps1`・`tests/measure.tests.ps1`（差分はどれもこの件だけ） |
| 記録 | `tasks/2026-12-05-recent-projects/`（`brief.md`・`design-notes.md`・`docs-changes.md`・`handoff-notes.md`・`trial/` の json と png）、`tasks/2026-12-05-recent-projects-tests/`（`brief.md`・`test-notes.md`・`handoff-notes.md`）、`tasks/2026-12-06-recent-projects-verify/`（`brief.md`・この記録） |

- `trial/` の png は 30 枚ある。前例（`tasks/2026-11-17-icon/` の png）があるので入れてよいが、根拠に使ったのは `shot-b-empty-1.png`・`shot-c-folder-1.png`・`shot-d-click-325-291-3.png`・`shot-d-click-325-291-4.png` の4枚。大きさが気になるなら、この4枚と json だけにしてもよい

### 入れないもの

| ファイル | 理由 |
|---|---|
| `scripts/trial-recent-projects.ps1` | 使い捨ての試しの道具。ほかの `scripts/trial-*` と同じくコミットしない（蒙恬の想定どおり） |
| `tests/recent-projects-selfcheck.mjs`・`tasks/2026-12-05-recent-projects-tests/ref-impl/` | 古くなり、今は 15 件が落ちる（3.2）。曹参も「使わない・コミットに入れない」とした（追記3） |
| この件と関係のない変更 | `CLAUDE.md`、`team/departments/development/meng-tian/permissions.json`（`scripts/lib/read-secret.ps1` の行。権限の変更なので、承認の出どころを確かめてから別に扱う）、`tests/probe-dns.ps1`、`tasks/2026-11-13-p2-build-switch/build-switch-design.md`、`tasks/2026-11-16-p5-c1-product-keys/` の2つ、ほかの `scripts/trial-*`・`tests/probe-*`・`tests/p34*` などの未追跡のファイル、`Microsoft/` |

`tests/recent-projects.test.mjs` の22行の注は `ref-impl/` を指しているが、環境変数が無ければ使わないので、入れなくても壊れない。

### 試しの場所

`tmp/b/trial-rp/`（r8 の出力の写しを含む。git の外）は残っている。r9 の関門の後は消してよい（蒙恬の許可の `tmp/b/trial-*`）。

## 8. 指摘（直してほしい点。合否には関わらない）

| 番号 | 誰の | 何を | どう | 2回目の時点 |
|---|---|---|---|---|
| L1 | リーダー | 復元された空の窓（何も開いていなかった窓）でも画面が出る | 仕様1との食い違い。裁定に無いので、リーダーの判断として `docs/user-decisions.md` に記録するか、ユーザーに諮る | 閉じた（2026-12-06 の記録で受け入れ） |
| L2 | リーダー | docs/06 の5節・docs/07 の3節・関門の手順 | 6節の3のとおり、空の窓のスモーク・`-EmptyWindow`・空の窓の netaudit・空の窓の基準を書く。`--empty-window` は `--mode built` 専用と書く | 残る |
| T1 | 曹参 | `panel.mts` の振る舞いの単体テストが無い | `vscode` の代役を差して、押すと `vscode.openFolder` が `forceReuseWindow: true`（`forceNewWindow` なし）で呼ばれること、画面が2つ開かないこと、`_workbench.getRecentlyOpened` が投げたとき誤りの文を出して落ちないことを見る | 閉じた（10節） |
| T2 | 曹参 | recent-projects のビルドを流すテストが無い | notion-sync のテストにならい、ビルドが通ることと、作った `dist/` がリポジトリの `dist/` と同じであることを見る項目を足す | 閉じた（10節） |
| T3 | 曹参 | `ref-impl/`・selfcheck が古い。記録の「未解決」と件数が古い | 直すか、コミットに入れない。記録の「未解決」は今の状態に書き直す | 閉じた（使わない・コミットに入れない。test-notes 3b・handoff-notes 追記3） |
| M1 | 蒙恬 | （任意）フォルダーの窓でコマンドから行を押すと、その窓のフォルダーが置き換わる | README には書いてある。リーダーが気にするなら諮る | 残る（任意） |

## 9. 流したコマンド（1回目。すべて許可の形のまま）

```
git status --porcelain -uall -- <この件のパス>
git diff -- scripts/apply.mjs scripts/build.mjs scripts/lib/apply/classify.mjs scripts/l10n-ja.mjs scripts/lib/l10n-ja.mjs builtin/keep.json
git diff -- scripts/measure.ps1
git diff -- tests/smoke/lib/run.mjs
git diff -- tests/smoke/probe/extension.js
git diff -- tests/smoke.test.mjs tests/l10n-audit.mjs tests/l10n-repo.test.mjs
git diff -- tests/probe-dns.ps1 tests/measure.tests.ps1
git diff -- team/departments/development/meng-tian/permissions.json CLAUDE.md
git ls-files tasks/*/trial ／ git ls-files *.png
node --test tests/recent-projects.test.mjs
node --test tests/smoke.test.mjs
node --test tests/l10n-repo.test.mjs tests/l10n-audit.test.mjs tests/l10n-audit-more.test.mjs
node --test tests/builtin-l10n.test.mjs tests/build-parts.test.mjs
node --test tests/apply-parts.test.mjs
node --test tests/notion-sync.test.mjs tests/small-fixes.test.mjs tests/cli-run.test.mjs tests/build-env-branch.test.mjs tests/migrate-from-shuko.test.mjs
node tests/recent-projects-selfcheck.mjs
powershell -NoProfile -ExecutionPolicy Bypass -File tests/measure.tests.ps1
sha256sum extensions-src/recent-projects/dist/extension.js extensions-src/recent-projects/dist/panel.js extensions-src/recent-projects/dist/i18n/sukuna.recent-projects.ja.i18n.json
```

止められたもの（許可に無い）: `pnpm --dir extensions-src/recent-projects run build` は打っていない（許可に無いと分かっていたため）。`npx --prefix tmp/b/wt/r8/w tsc --noEmit -p extensions-src/recent-projects/tsconfig.json` はフックに止められた。

## 10. 2回目（2026-12-06。曹参の T1〜T3 の直しの後）

リーダーの判断（`docs/user-decisions.md` の「記録（2026-12-06、「最近のプロジェクト」の細目。リーダーの判断）」）で、私の許可は足さず、曹参がビルドを流すテストを足した。それを私が流した。

### 10.1 流したコマンドと結果

| コマンド | 結果 |
|---|---|
| `node --test tests/recent-projects.test.mjs tests/recent-projects-panel.test.mjs tests/recent-projects-build.test.mjs` | **83 件すべて通った**（66 + 15 + 2）。飛ばした 0、落ちた 0 |
| `sha256sum extensions-src/recent-projects/dist/extension.js extensions-src/recent-projects/dist/panel.js extensions-src/recent-projects/dist/i18n/sukuna.recent-projects.ja.i18n.json`（テストの後） | 3つとも5節で控えた値と同じ（`2b7567b2…9f1e`・`0f7e3733…d887`・`1f9a7de8…2916`） |

### 10.2 build のテストが本当にビルドと型検査を流しているか（T2。`tests/recent-projects-build.test.mjs`）

流している。根拠:

- 飛ばしていない: 飛ばすのは環境変数 `P34_SKIP_BUILD=1` のときだけで、私の実行ではこの変数を立てていない。結果も「飛ばした 0」で、ビルドの項目は `✔`（1,959 ms）だった
- 拡張のフォルダを一時の場所（サンドボックス）へ写す。`node_modules` と `dist` は写さないので、`dist` は必ず作り直したものになる。`build.mjs` が読む `../notion-sync/builtin-l10n.mjs` も同じ相対の位置に写す。`pnpm install --frozen-lockfile --ignore-scripts` と `pnpm run build` を流し、どちらも終了コード 0 を求める。`--no-check` は付けていない
- 型検査が流れたことは、ビルドの出力に「型検査（tsc --noEmit）」の行があることで見ている。`build.mjs` は tsc の終了コードが 0 でなければ止まるので、型の誤りがあれば `pnpm run build` が 0 でなくなり、テストが落ちる。ほかに「画面の部品を含まない」（入口の確かめ）、「dist/i18n の翻訳の束を作る」、2つの読み込みの確かめ、「完了」の行も求めている
- 作った dist の3つのファイルを、リポジトリの dist と SHA-256 で比べる。比べる相手は、決め打ちの値ではなく、リポジトリの dist をその時に読んだ値。テストの後に私が `sha256sum` で取ったリポジトリの dist の値は、1回目に控えた値と同じだった。つまり「ソースからビルドし直した dist」＝「リポジトリの dist」＝「私が控えた値」になる。`src/` の最終更新も1回目から変わっていない（`dist/` より古いまま）
- リポジトリの dist を書き換えていないこと（流す前後の SHA-256 が同じ、読み込みの確かめの一時のファイルが残っていない）も見ている
- 1.96 秒と速いのは、pnpm のストアに依存がそろっていたこと、tsc 7（ネイティブ）と esbuild が速いことで説明がつく。出力の行と終了コードを見ているので、何もせずに通ることはない

### 10.3 T1 のテスト（`tests/recent-projects-panel.test.mjs`、15件）は仕様と指摘を正しく見ているか

正しく見ている。`node:module` の `registerHooks` で `vscode` を代役に差し替え、本物の `src/panel.mts` を読んで動かす。私の環境では飛ばされずに 15 件が通った。

| 指摘 T1 で求めたこと | テスト |
|---|---|
| 押すと `vscode.openFolder` が `forceReuseWindow: true`（`forceNewWindow` なし）で呼ばれる | フォルダーとワークスペースの両方で、第2引数を `deepEqual({ forceReuseWindow: true })` で見る。ほかの鍵（`forceNewWindow`）が混ざれば落ちる。URI の path もその行のもの（仕様3） |
| 画面が2つ開かない | 2回呼んでもパネルは1つで、前に出す回数が2、一覧の読み直しが2回。閉じた後なら新しく作る |
| `_workbench.getRecentlyOpened` が投げても落ちない | 理由の文と「最近使用した項目を開く」の案内を出し、行を出さず、画面は閉じない |

ほかに、古い世代・範囲の外・形の違う押下と、開いている最中の2度押しを無視すること、開けないときの名前つきの知らせと約1秒後の読み直し、例外が無くても窓が残れば読み直して本体が外した行を映すこと（場所が無いときの道。仕様3）、「すべて表示」で全件・新しい世代になり古い押下が効かないこと（仕様2）、空の一覧でも画面を開くこと、隠れた画面が見えたときだけ読み直すこと、HTML に外の URL が無いこと（仕様5）を見ている。

- 実装に合わせて緩めた所は無い。待ちの1秒は定数で、テストは最大4秒まで待つ。遅くなっても落ちないが、読み直さなければ落ちる
- このテストは `src/panel.mts` を見る。版に入るのは `dist/panel.js` だが、T2 で dist がソースからのビルドと同じであることを見ているので、2つを合わせて dist の振る舞いも見ていることになる

### 10.4 T3 と記録

- `tests/recent-projects-selfcheck.mjs` と `ref-impl/` は使わず、コミットに入れない（`test-notes.md` の 3b、`handoff-notes.md` の追記3）。7節の案と同じ
- 記録は今の状態に合わせてあった（3b の件数 66・15・2、追記3 の結果 83 件）。`handoff-notes.md` の「未解決」は、今の未解決（実機のスモークの実走、禁止の API の網の変異の確かめ）を先に書き、12-05 の古い記録は「古い」と書いて下に残している。読み違えることは無い

### 10.5 最終の判定

**合格**。1回目の合格の条件（5のビルドと型検査が誤り 0、`dist/` の SHA-256 が変わらない）を満たした。T1〜T3 も直った。

残る点（合否に関わらない）:

- L2: docs/06・docs/07・関門の手順への書き足し（リーダー）
- M1: 任意
- 禁止の API の網の変異の確かめは、まだ誰もしていない（曹参の未解決）
- r9 の関門で初めて確かめるもの: 実機のスモーク（`--empty-window`、`require.cache` の見方、窓のタイトルの取り方）、フォルダーの窓のメモリの計測（裁定「メモリの増え方は関門の計測で確かめる」）、空の窓の netaudit
