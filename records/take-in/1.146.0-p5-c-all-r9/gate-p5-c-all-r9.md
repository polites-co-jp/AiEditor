# 関門の記録: 版 `1.146.0-p5-c-all-r9`（r8 に自前の組み込み拡張 recent-projects を足した版）

- 検証: 大岡越前守、2026-12-06（JST 01:05〜04:00 ごろ）
- 依頼: リーダー（タスクの名称「r9 の関門」、`tasks/2026-12-06-r9-gate/brief.md`）
- 相手: 蒙恬のビルド（`tasks/2026-12-06-r9-build/build-notes-r9.md` と同じフォルダの記録）。拡張そのものの差分のレビューは `tasks/2026-12-06-recent-projects-verify/verification-recent-projects.md`（合格）で済んでいる。ここでは、版がその木から作られたこと、版の中で動くこと、r8 との差の説明、D1 の直しを見た。
- 版: zip `tmp\b\dist\1.146.0-p5-c-all-r9.zip`（SHA-256 `382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`）、版の commit `4066665a18de0a0afaa99526dbd4409bd9ad9f86`（枝 `builds/1.146.0-p5-c-all-r9`、作業ツリー `tmp\b\wt\r9\w`）
- 作った人の自己申告は根拠にしていない。版の確かめは、私が zip から展開し直した `tmp\b\p2\1.146.0-p5-c-all-r9-ooka\` で行った。
- ユーザーは関門の間も日常の Sukuna（r7 = `1.146.0-1`）を使っていた。起動はすべてポータブルの形（`VSCODE_PORTABLE`）で行い、日常の Sukuna のプロセスには触れていない。`switch.ps1`・`configure.ps1`・`install-extensions.mjs` は打っていない。コードは直していない。
- 途中の記録: `tasks/2026-12-06-r9-gate/` の `smoke-window-title-evidence.md`（スモークの FAIL の根拠）、`network-audit-r9-notes.md`（通信の監査）、`memory-r8-r9.md`（メモリ）、`launch-check-p5-c-all-r9-ooka.json`、`run-all-*-r9.txt`。

## 判定

**判定できない（テストが終わっていない。空の窓の通信の監査は道具が無く打てなかった）。** それ以外の項目には、版の不具合を示すものが無い。

- テスト: 群ごとに続けて流す形で `c-all` と c1〜c7 の群を裏で走らせたところ、c1〜c7 の変異のテスト（`c*-mutation.test.mjs`、合わせて約 360 の変異。1つにつき単位のテストを子のプロセスで丸ごと走らせ、本家の clone を git grep する）が、1つ 3〜5 分かかり、全部で一日近くかかる見込みと分かった。私にはこの実行を止める道具が無い。依頼書の「テストを同時に重ねて走らせない」に従い、r9 に関わるテスト（recent-projects・notion-sync・smoke・l10n・apply・build など）は、この実行が終わるまで流せない。したがってテストの項目は判定できない（7節）。
- c1〜c7 の単位とそのテスト（`removals/`・`patches/`・`tests/c*-unit|mutation.test.mjs`・`tests/gate-orphans.mjs`・`tests/gate-members.mjs`・`tests/patch-shape.mjs`）は、r8 のビルドのコミット `02db3dc` から今の HEAD まで変わっていない（`git diff --stat 02db3dc HEAD -- <それら>` が空）。r8 の関門ではこれらは全部通った。r9 で結果が変わる筋は無い。
- 空の窓での通信の監査（docs/06 の5節、依頼書の完了条件）: `netaudit.ps1` に空の窓で起動する形が無く、打てなかった（4.4）。静的な確かめとスモークの記録では、画面が外を読む道は見つからない。

| # | 確かめたこと | 結果 |
|---|---|---|
| 1 | 版の一致 | **合格**。zip の SHA-256・版の commit・枝・`--version` が一致。r8 の木との差は notion-sync の README（D1）と recent-projects の README・package.json の3ファイルだけ |
| 2 | 適用後の検査 | **合格**。`checks.json` を c1〜c7 の check-json に渡して7本とも「期待どおり」。作業ツリーの検査7本も「期待どおり」。警告は既知の C-2-debug の1件だけ（6節） |
| 3 | 起動の確かめ | **合格**。`result: ok`。日常の場所は前後で同じ（4.1） |
| 4 | スモーク（フォルダーを開く既定の起動） | **合格**（版について）。4回とも `errors.new` は「新しい誤りなし」。recent-projects の項目（組み込みにある・画面が開かない・`dist/panel.js` が読まれない・`No bundle location found` が無い）は4回とも PASS。1・2回目の `ext.recent-projects.window-title` の FAIL は、台本が2つめの空の窓のタイトルを見ていた台本の穴で、版の不具合ではない（4.2.1。指摘 T1） |
| 5 | スモーク（空の窓 `--mode built --empty-window`） | **合格**。3回とも PASS 19 / FAIL 0。画面がちょうど1つ、窓のタイトル「最近のプロジェクト - Sukuna」、日本語、`dist/panel.js` が読まれる、新しい誤り 0（空の窓の基準は r8 の空の窓で別に作った）（4.3） |
| 6 | 外向き通信の監査（フォルダー） | **合格**。エディタ・claude の宛先 0、許可の外 0、r8 の一覧に無いもの 0（`wpad` だけ。r8 と同じ）（4.4） |
| 7 | 外向き通信の監査（空の窓） | **判定できない**（道具が無い。4.4） |
| 8 | メモリ（参考） | フォルダーの窓: r8 906.2 → r9 894.4 MiB（−11.8。範囲の中で増えたと言えない）。入口だけの読み込みと合う。空の窓: r8 561.3 → r9 600.5 MiB（+39.2。webview のレンダラーが1つ増えた分）（4.5） |
| 9 | r8 との差の説明（`extensionHostWorkerMain.js` を含む） | **説明がつく**。日時の数字の差と、縮めた変数の名前の入れ替えだけと読める（5節）。蒙恬の記録の文に誤り1つ（指摘 M1） |
| 10 | D1 の直し | 直しは docs/05 と合う（**合格**）。notion-sync のテストは、7節の理由でまだ流していない（**判定できない**）（8節） |
| 11 | 日本語（網） | **合格**。除外の外の未訳 0。自前の直書きは 22 → 26（recent-projects の4つ。どれも日本語）（2節） |
| 12 | テスト | **判定できない**（7節） |

## 1. 版の一致

| 確かめたこと | コマンド・場所 | 結果 |
|---|---|---|
| zip の SHA-256 | `sha256sum tmp/b/dist/1.146.0-p5-c-all-r9.zip` | `382caabd…e018`。依頼書・ビルドの記録と一致 |
| 版の commit | 展開し直した版の `product.json`・`bin\sukuna.cmd --version`（起動の確かめの `cliVersion`） | `1.146.0`・`4066665a18de0a0afaa99526dbd4409bd9ad9f86`・`x64` |
| 枝 | `git -C tmp/b/wt/rn diff --stat builds/1.146.0-p5-c-all-r9 4066665a…` | 空（同じ木） |
| r8 の木との差 | `git -C tmp/b/wt/rn diff --stat 8fd71c85… 4066665a…` | `extensions/notion-sync/README.md`（−2）、`extensions/recent-projects/README.md`（+52）、`extensions/recent-projects/package.json`（+55）の3ファイルだけ。README の差は D1 の直しと同じ2行（8節）。package.json は検証で合格にした manifest（`onStartupFinished`、コマンド `recentProjects.show`、`ja` の空の束） |
| リポジトリ | `git rev-parse HEAD`、`git show --stat e5f9b35`、`git diff --stat a48d372 HEAD -- removals patches builtin extensions-src product.overlay.json assets scripts`、`git diff --stat -- <ビルドの入力>` | HEAD は `e5f9b35`（`a48d372` に依頼書を足しただけ）。`a48d372` からビルドの入力に差は無い。未コミットのビルドの入力は `extensions-src/notion-sync/README.md`（D1）だけ |
| 自前の拡張の中身 | `sha256sum`（リポジトリと展開し直した版） | `recent-projects/dist/extension.js` `2b7567b2…9f1e`・`dist/panel.js` `0f7e3733…d887`・`README.md` `515023ec…f9a7` が、リポジトリ・版・検証の1回目に控えた値で同じ。版の `recent-projects/` のファイルは5つ（`package.json`・`README.md`・`dist/extension.js`・`dist/panel.js`・`dist/i18n/sukuna.recent-projects.ja.i18n.json`）。`notion-sync/README.md` は `78d03ec7…aa3d` でリポジトリの作業ツリーと同じ |
| ビルドの記録 | `build-record.json` | `result: ok`、`stoppedAt: null`、`warnings: []`、`matchesChecksHead: true`、`residual: []`・`missingOwn: []`・`unexpected: []`、`uncommittedEntries: 3`（r8 と同じ） |
| 型検査 | `tmp\b\logs\1.146.0-p5-c-all-r9\typecheck.log` | `tsc …` の1行だけ |
| ロックファイル・台帳 | `sha256sum` | `lockfile.diff` は `ef5f98ab…3862`、`extensions.lock.json` は `27ad0e1b…db70`（どちらも r8 と同じ） |
| 実行ファイル | r8 と r9 の展開の `Sukuna.exe` | 同じ SHA-256 `d9b4c4bf…0341` |
| product.json | 展開し直した版 | `nameShort`・`nameLong` が `Sukuna`、`applicationName` が `sukuna`、`dataFolderName` が `.sukuna`、`win32AppUserModelId` が `Sukuna.Editor`。`target` は無い（ポータブルにできる） |
| 古い名前 | 展開し直した版を Grep `shuko`（大文字小文字を問わない） | 0 ファイル（UTF-16 は見ていない。r7 の M1 と同じ穴） |
| mydist の既定 | 展開し直した版を Grep `claudeCode\.environmentVariables\|CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC\|CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE` | 当たるのは `mydist\README.md`（「書かない」の説明）だけ。r8 では `notion-sync\README.md` も当たっていた（D1）。`mydist\package.json` は r8 と同じ SHA-256 `0a8fb984…2f9d` |
| 日本語パック | r8 と r9 の展開 | `language-pack-ja\package.json`（`9fd009eb…74b6`）・`dist\translations\main.i18n.json`（`89644371…fc32`）が同じ SHA-256 |

## 2. 日本語（網）

```
node tests/l10n-audit.mjs --app <展開し直した r9>\resources\app --pack <同じ>\resources\app\extensions\language-pack-ja --worktree E:/…/tmp/b/wt/r9/w --exclude extensions-src/language-pack-ja/exclusions.json --strict --require-bundle --out records/take-in/1.146.0-p5-c-all-r9/l10n-audit-r9.json
```

| 区分 | 総数 | 訳あり | 除外 | 除外の外の未訳 |
|---|---|---|---|---|
| 本体 | 12,355 | 12,350 | 5 | **0** |
| 拡張 package | 1,258 | 1,258 | 0 | **0** |
| 拡張 bundle | 1,564 | 1,564 | 0 | **0** |
| 自前の直書き | 26 | 26 | 0 | **0** |

- 合格（除外の外の未訳 0）。r7 の関門と比べ、自前の直書きが 22 → 26。recent-projects の manifest の日本語の直書きが数えに入った（`tests/l10n-audit.mjs` の `OWN_EXTENSION_FOLDERS` に recent-projects がある。蒙恬の「見てほしい点」7 の件は直っている）。
- 環境変数 `AIED_AUDIT_WT` を付けた `l10n-audit-more` の実物のテストは、私の許可では打てない（r7 の 2.2 と同じ）。

## 3. Claude Code・mydist（r8 の直しが残っているか）

- 1節の Grep のとおり、版の中で `claudeCode.environmentVariables` の既定を持つファイルは無い。mydist の `package.json` は r8 と同じバイト列。
- スモーク（フォルダー）4回の `claude.bridge` は全部 INFO（`claude.exe` が起動しない回。r8 と同じ理由）。各回の `Claude VSCode.log` に `essential-traffic-only`・`Launching Claude` は 0。

## 4. 壊れていない

### 4.1 起動の確かめ

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/p1-launch-check.ps1 -OutFile tasks/2026-12-06-r9-gate/launch-check-p5-c-all-r9-ooka.json -Zip <r9 の zip> -Dest E:/…/tmp/b/p2/1.146.0-p5-c-all-r9-ooka -InstallExtension <台帳の6つの VSIX（r8 と同じ。Claude Code を除く）>
```

- `result: ok`。展開 6.5 秒。`--version` は `1.146.0`・`4066665a…`・`x64`。VSIX 6つとも `successfully installed`。ワークベンチのしるし3つが true、`Uncaught` 0。`Sukuna.exe` 8つを起動し、8つとも止めた。
- 起動の確かめは `--new-window`（空の窓）で起動する。その `exthost.log` に `ExtensionService#_doActivateExtension sukuna.recent-projects, startup: false, activationEvent: 'onStartupFinished'` があり、誤りの行は無い。
- 日常の場所: `%APPDATA%\Sukuna`（あり、更新時刻 2026-12-05T14:40:16Z）・`%USERPROFILE%\.sukuna`（あり、2026-11-24T12:40:05Z）は前後で同じ。`%APPDATA%\Code`・`Code - OSS`・`%USERPROFILE%\.vscode`・`.vscode-oss` は前後とも無い。

### 4.2 スモーク（フォルダーを開く既定の起動。比べる相手は r8 の `baseline-p5-c-all-r8.json`）

```
node tests/smoke-run.mjs --build E:/…/tmp/b/p2/1.146.0-p5-c-all-r9-ooka/Sukuna-win32-x64-1.146.0-p5-c-all-r9 --label p5r9-<n> --mode built --prime --baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r8.json --save-baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r9.json [--merge-baseline] --timeout 300 --keep-runs 40
```

| 回 | 置き場所（`tmp\b\smoke\runs\`） | 結果 | `errors.new` | `ext.recent-projects.window-title` の窓のタイトル |
|---|---|---|---|---|
| 1 | `p5r9-1-261205T161625` | PASS 54 / FAIL 1 / INFO 11 | 新しい誤りなし | `[拡張機能開発ホスト] 最近のプロジェクト - Sukuna` → FAIL |
| 2 | `p5r9-2-261205T162227` | PASS 54 / FAIL 1 / INFO 11 | 新しい誤りなし | 同上 → FAIL |
| 3 | `p5r9-3-261205T162741` | PASS 55 / FAIL 0 / INFO 11 | 新しい誤りなし | `[拡張機能開発ホスト] Sukuna` → PASS |
| 4（診断。`--no-second-window`、基準は保存しない） | `p5r9-285-261205T163216`（ラベル `p5r9-4nsw` が縮められた） | PASS 54 / FAIL 0 / INFO 10 | 新しい誤りなし | `[拡張機能開発ホスト] .env - ws - Sukuna` → PASS |

- recent-projects の項目: `ext.recent-projects.builtin`（3つある）・`.listed`（組み込みの場所）・`.no-panel`（タブなし、入口は `isActive = true`）・`.panel-not-loaded`（入口は読まれ、`panel.js` は読まれていない）・`.l10n`（`No bundle location found` なし）は4回とも PASS。`.activated-log` は INFO（入口の起動の行。2026-12-06 の裁定で出てよい）。
- 誤りの行は、各回とも renderer.log の既知の2行（`DEP0169 url.parse()`・`TextModel got disposed before DiffEditorWidget model got reset`）だけ。r9 の基準 `tmp\b\smoke\baseline-p5-c-all-r9.json` は1〜3回目の和（`runs: 3`、鍵2個）。r8 の基準にあった PDF の webview の `classList` の誤りは、今回の3回には出なかった。
- `base.ui-language` は4回とも PASS（`ja`）。`safety.daily-argv`・`safety.process-tree` は4回とも PASS。

#### 4.2.1 1・2回目の `ext.recent-projects.window-title` の FAIL の扱い

条件を緩めて通したのではなく、次の根拠で台本の穴と判断した（詳しくは `tasks/2026-12-06-r9-gate/smoke-window-title-evidence.md`）。

- probe はフォルダーの窓の検査の最後に `workbench.action.newWindow` で2つめの窓（空の窓）を開く（`tests/smoke/probe/extension.js` の 545〜550 行）。recent-projects は仕様どおり、その空の窓に画面を開く。
- 台本は窓のタイトルを、window2 ができた後に、起動した木の `MainWindowTitle` で取る（`tests/smoke/lib/run.mjs` の 454〜472 行、326〜336 行）。主プロセスの `MainWindowTitle` は前に出た窓1つ分で、window2 のタイトルになる。
- 1・2回目の `chromium.log` の recent-projects の webview は `parentId=2`（2つめの窓）。PDF の webview は `parentId=1`。window1 には recent-projects の webview が無い。window1 の probe の `no-panel`・`panel-not-loaded` も PASS。
- 3回目の PASS は、タイトルを取った時点で window2 の画面がまだ出ていなかっただけ（空の窓の題 `Sukuna`）。見ている相手は window2 のまま。
- 2つめの窓を開かない4回目では、window1 のタイトルは `.env - ws - Sukuna` で、画面は無い。
- 1〜3回目の window2 の `exthost.log` に recent-projects の `onStartupFinished` の起動がある（空の窓で起きている）。

### 4.3 スモーク（空の窓。`--mode built --empty-window`）

空の窓の誤りの基準は、フォルダーを開く起動とは別に作った。recent-projects の無い r8 を空の窓で1回流して基準にし（`tmp\b\smoke\baseline-p5-c-all-r8-empty.json`、鍵 0 個）、r9 を3回流した。

```
node tests/smoke-run.mjs --build <r8> --label p5r8-e1 --mode built --prime --empty-window --save-baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r8-empty.json --timeout 300 --keep-runs 40
node tests/smoke-run.mjs --build <r9> --label p5r9-e --mode built --prime --empty-window --baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r8-empty.json --save-baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r9-empty.json [--merge-baseline] --timeout 300 --keep-runs 40
```

| 回 | 置き場所 | 結果 | 主な項目 |
|---|---|---|---|
| r8（基準づくり） | `p5r8-e1-261205T163643` | PASS 11 / FAIL 6 / SKIP 1 | recent-projects の無い版なので `empty.activated`・`.panel-opens`・`.panel-ja`・`ext.recent-projects.builtin`・`empty.activated-log`・`empty.window-title` が FAIL（**空の窓の項目は落ちるべきときに落ちる**）。誤り 0 件 |
| r9 1 | `p5r9-e-261205T164019` | PASS 19 / FAIL 0 | `empty.no-folder`・`.activated`（isActive）・`.panel-opens`（タブ 1「最近のプロジェクト」、2秒後も1つ）・`.panel-loaded`（`dist/panel.js` が読まれた）・`.panel-ja`・`.activated-log`・`.window-title`（`[拡張機能開発ホスト] 最近のプロジェクト - Sukuna`）・`ext.recent-projects.l10n` がすべて PASS。`errors.new`: 新しい誤りなし |
| r9 2 | `p5r9-e-261205T164448` | PASS 19 / FAIL 0 | 同上 |
| r9 3 | `p5r9-e-261205T164601` | PASS 19 / FAIL 0 | 同上 |

- r9 の空の窓の基準 `tmp\b\smoke\baseline-p5-c-all-r9-empty.json` は3回の和（`runs: 3`、鍵 0 個）。
- 揺れ: 1回目だけ、空の窓の拡張ホストで `onLanguage:jsonc` による json・typescript の言語の拡張の起動があり、木が 9 個（2・3回目は 8 個、r8 は 7 個）。どの回にもユーザー設定の `settings.json` の局所の履歴が1つでき（r8 の空の窓にもある。台本の設定の書き込みの跡）、その jsonc のモデルを扱う時機で出入りすると見る。recent-projects の起動より前に起きていて、画面とは関わらない。2・3回目には出ない。
- 画面の webview の `chromium.log` の行は `Unrecognized feature: 'local-network-access'`（INFO。PDF の webview にも出る）だけ。

### 4.4 通信の監査（各 600 秒）

| 監査 | 記録 | エディタの宛先 | claude の宛先 | 許可の外 | 前の一覧に無い | 名前で見えたもの |
|---|---|---|---|---|---|---|
| p5r9（関門の環境。フォルダーの窓。r8 と同じ形） | `records/network-audits/2026-12-06-p5r9/` | 0 | 0 | 0 | 0（前は r8 の `2026-12-04-p5r8`） | `wpad` の解決2回（答えも接続も無い）だけ。r8 と同じ |
| 空の窓 | なし | — | — | — | — | **打てなかった** |
| p5r9-panel（代わりの試み。画面を開かせたフォルダーの窓） | `records/network-audits/2026-12-06-p5r9-panel/` | 0 | 0 | 0 | 0（前は p5r9） | `wpad` だけ。**ただし画面が開いたかを確かめられず、根拠にしない** |

- p5r9: net log 76 件で完全、サンプル 268（機械の混みで2秒ごとの取得が遅れた。600 秒は同じ）。`DailyArgvTouched: []`、`RunDataLeftOver: []`、`NetLogFilesRemoved: true`。**エディタの宛先は r8 から変わらない。**
- 空の窓を打てなかった理由: `netaudit.ps1` は起動の引数に必ずフォルダーを渡す（977 行の `Get-EditorArguments -Workspace`、916 行の既定 `tmp\ws`）。`-EmptyWindow` は `measure.ps1` にだけある。曹参の `test-notes.md` の 6b の手順（スモークの空の窓の起動の通信先を台帳と照らす）は、スモークが通信を記録しないので材料が無い。手での起動と通信の記録は私の許可の外。打たずに報告する（指摘 P1）。
- 代わりの試み（p5r9-panel）と、画面に外を読む道が無いことの静的な確かめは `tasks/2026-12-06-r9-gate/network-audit-r9-notes.md`。要点: 版の `recent-projects/` に `https?://`・`fetch(`・`http`/`net`/`child_process` の require は無い。`dist/panel.js` の CSP は `default-src 'none'; style-src 'nonce-…'; script-src 'nonce-…';`、`localResourceRoots: []`、`enableCommandUris: false`。空の窓のスモーク3回の `chromium.log` に `net::` の誤りは無い。
- 台帳の環境の監査は打っていない（r8 の P1 のリーダーの判断と同じ。ひな形が無い）。

### 4.5 メモリ（参考。合否に使わない）

詳しくは `tasks/2026-12-06-r9-gate/memory-r8-r9.md`。`scripts/measure.ps1`、各5回（捨てる1回を先に）、環境のひな形は `tasks/2026-11-14-p2-gates/netaudit-env`。

| 窓 | r8 中央値（範囲） | r9 中央値（範囲） | r9 − r8 | プロセス数 |
|---|---|---|---|---|
| フォルダー | 906.2 MiB（25.0） | 894.4 MiB（29.5） | **−11.8 MiB**（範囲の中） | 9 → 9 |
| 空の窓 | 561.3 MiB（21.1） | 600.5 MiB（30.8） | **+39.2 MiB** | 7 → 8 |

- フォルダーの窓: 増えたとは言えない。r9 が足すのは入口 2,749 バイトとコマンド1つの登録だけ（`panel.js` は読まれない。4.2）で、揺れより2桁以上小さく、見えないのが筋。拡張ホストの中央値も r8 97.3・r9 93.8 MiB で同じ幅。
- 空の窓: 増えた分のほとんどは、画面の webview が動く2つめのレンダラーのプロセス（レンダラーの合計 118.8 → 152.1 MiB、+33.3）。拡張ホストは 81.4 → 84.6 MiB（+3.1。`panel.js` と画面）。
- 記録: `records/measurements/2026-12-06-r9gate-{r8,r9}-{folder,empty}/`。日常の `argv.json` は4つの計測とも変わっていない。

## 5. r8 との差（`build-notes-r9.md` の4・5節）の照らし

| 蒙恬の説明 | 私の確かめ | 結果 |
|---|---|---|
| 項目の差は recent-projects の8つだけ | 展開し直した版の `extensions/recent-projects/` は5ファイル（Glob）。`checks.json` の自前の写しの一覧に recent-projects の5つ | 合う |
| 版の commit の差は3ファイル | 1節の `git diff --stat` | 合う |
| `extensionHostWorkerMain.js`: 日時と縮めた名前の入れ替えだけ | r8・r9 の展開で SHA-256 は違う（`ace2ad42…`・`30a8c173…`）。Grep で埋め込みの日時は r8 `date:"2026-12-04T18:59:58+09:00"`、r9 `date:"2026-12-06T00:41:29+09:00"`（どちらも 105 行）。名前の入れ替えを2組で見た: r8 の `vV` と r9 の `v6`、r8 の `v6` と r9 の `vV` が、どちらも同じ 102 行にある | 説明と合う。字句ごとの比べ（44 の差）は私の道具では全部は追えないが、見た範囲で食い違いは無い |
| 原因の見立て（esbuild の文字の数で名前の順が決まり、日時の `6` の数が 1 → 2 個に増えた） | 日時の `6` の数は r8 1 個（2026）、r9 2 個（2026・06）で数は合う。見立てそのものは推定のまま | 筋は通る |
| 「この日時は product.json の `date` と書式が違う（日本時間の表記）ので置き換えに当たらなかった」 | 展開した `product.json` の `date` は r8 `2026-12-04T18:59:58+09:00`、r9 `2026-12-06T00:41:29+09:00` で、埋め込みと**同じ書式** | **文が誤り**（指摘 M1）。置き換えで同じにならない理由は、日時ではなく名前の入れ替えのほう。結論（日時と名前の入れ替えだけ）は変わらない |
| `node_modules.asar` の差は版の commit の置き換えで全部説明がつく | `asar-diff-r8-r9.json` の `notExplainedByCommit: []` | 合う |
| `lockfile.diff` が r8 と同じバイト列 | `sha256sum` 両方 `ef5f98ab…3862` | 合う |
| 実行ファイルは同じ | `Sukuna.exe` が同じ SHA-256 | 合う |

## 6. 適用後の検査

| コマンド | 結果 |
|---|---|
| `node tests/c1-check-json.mjs tasks/2026-12-06-r9-build/1.146.0-p5-c-all-r9/checks.json` | 期待どおり（当て直しのみ） |
| `node tests/c2-check-json.mjs <同じ>` 〜 `c6` | 5本とも「期待どおり（組 c: 当て直しのみ）」 |
| `node tests/c7-check-json.mjs <同じ>` | 期待どおり（組 b: 当て直しのみ） |
| `node tests/c1-check-worktree.mjs E:/…/tmp/b/wt/r9/w` 〜 `c7` | 7本とも「期待どおり（作業ツリー）」 |

- `checks.json` の警告は `C-2-debug: delete: …debugChatIntegration.ts が本家に無い（改名の恐れ）` の1件だけ（r5〜r8 と同じ）。自前の写し（`builtinExtensions.copied`）に recent-projects の5ファイル。
- `node --test tests/commit-author.test.mjs` は 2/2（ただし診断のスモーク4回目の最中に流した。指摘 G1）。

## 7. テスト（判定できない）

| 流したもの | 結果 |
|---|---|
| `node tests/run-all.mjs --no-ps --no-guard --only c-all --save tasks/2026-12-06-r9-gate/run-all-c-all-r9.txt` | 27 件すべて通る |
| 同じ形で `--only c1-` 〜 `c7-` を `;` でつないで裏で流した（2026-12-06 03:21 ごろから。1つの bash） | **まだ終わっていない**。c1 の群の `c1-mutation.test.mjs`（34 の変異と対照）が、変異1つに 3〜5 分かかっている（`tmp\tests-temp\c1mut-*` の入れ替わりで見た）。c1〜c7 の変異は合わせて約 360 で、終わるまで一日近くかかる見込み。結果は終わった群から `tasks/2026-12-06-r9-gate/run-all-c<n>-r9.txt` に書かれる |
| r9 に関わる群（`recent-projects`・`notion-sync`・`small-fixes`・`smoke`・`l10n`・`mydist`・`apply`・`build`・`take-in`・`install`・`removals`・`lock`・`make-icons`・`switch`・`watch`・`move`・`configure`・`rename`・`migrate`・`p1-`・`p34`・`sublime`・`signtool`・`copy-verify`・`absent`・`local-config`・`start-menu`・`cli-run`）と PowerShell のテスト2つ | **流していない**。上の実行が残っており、依頼書の「テストを同時に重ねて走らせない」に従った |

- 変異のテストを群ごとに1ファイルずつ流すと、r8 のとき（30 ファイルを1つの `node --test` で並べて流した）よりずっと遅い。走らせる形を選んだのは私で、長さを見積もらずに流した（指摘 G1）。私にはこの実行を止める道具が無い（指摘 P2）。
- c1〜c7 の単位とそのテストは r8 のビルドから変わっていない（判定の節）。r9 に関わるテスト（recent-projects の3ファイル 83 件、smoke・l10n・apply・build など）は、同じコード（`a48d372`）で 2026-12-06 の検証のとき私が流して落ち 0（`verification-recent-projects.md` の3節・10節）。その後に変わったのは `extensions-src/notion-sync/README.md`（D1）だけ。ただし、この関門の中ではまだ流していないので、根拠にはしない。
- 残りを流す手順（実行が止まった後。合わせて十数分の見込み）: `node tests/run-all.mjs --no-ps --no-guard --only <群> --save tasks/2026-12-06-r9-gate/run-all-<群>-r9.txt` を上の群ごとに1つずつ、`powershell -NoProfile -ExecutionPolicy Bypass -File tests/netaudit.tests.ps1`・`tests/measure.tests.ps1`。変異のテストは、c1〜c7 の単位が変わっていない今回は r8 の結果で足りると考える（リーダーの判断を仰ぐ）。

## 8. D1 の直し（`extensions-src/notion-sync/README.md`。未コミット）

- `git diff`: 23 行の「注意: `claudeCode.environmentVariables` をユーザー設定に書くと、`mydist` の既定の配列（CLI の付帯の通信を止める変数）が丸ごと置き換わる。書くときは既定の2件も含める（docs/05 の2節）。」と、その後の空行の2行を消しただけ。
- docs/05 と合う: docs/05 に `environmentVariables`・`NONESSENTIAL` の文字は無く（Grep）、2節は同期する対象の表だけ。README に残る `docs/05` の参照（3 行は節なし、7 行は7節、50 行は5節、51 行は9節）は、どれも今の docs/05 にある節を指す。mydist に既定が無い（1節）ので、消した注意を言い換えて残す内容も無い。
- 直した後の README は `78d03ec7…aa3d` で、版の中の `notion-sync/README.md` と同じ。コミットすると版と同じ中身になる。
- notion-sync のテスト（`tests/notion-sync.test.mjs`・`tests/small-fixes.test.mjs` の README の項目）は、7節の理由でまだ流していない。

## 9. 日常の場所

- 起動の確かめ（4.1）の前後で `%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna` の有無と更新時刻は同じ。
- スモーク8回（フォルダー4・空の窓4）の `safety.daily-argv` は全部 PASS。通信の監査2回の `DailyArgvTouched` は空。計測4つの「daily argv.json … created or changed: no」。
- `%LOCALAPPDATA%\Sukuna` は私の読む許可の外で、直接は見ていない。私の打ったものに、そこへ書くもの（`configure.ps1`・`watch.mjs`・移行の台本）は無い。

## 10. 入れ替えの前に気をつける点

1. **ラベル**: `%LOCALAPPDATA%\Programs\Sukuna\versions` に今あるラベルを確かめてから決める。r8 の入れ替え（`tasks/2026-12-05-r8-switch/`）は「依頼中」で `switch-notes.md` が無いので、r8 を入れていなければ `1.146.0-2`、入れていれば `1.146.0-3`。打つ形: `switch.ps1 <ラベル> -Zip tmp\b\dist\1.146.0-p5-c-all-r9.zip -Sha256 382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`。r9 は r8 の直しを含むので、r8 を飛ばして r9 を入れてよい。`keepVersions` は既定 3。
2. **ユーザーが Sukuna を全部閉じてから**（`current` から動くエディタがあると止まる）。関門で起動した `tmp\b\p2`・`tmp\b\smoke`・`tmp\b\audit` の Sukuna は、各台本の後始末で止まっている。
3. **D1 の直しは未コミット**。入れ替えとは関係しないが、コミットの前に notion-sync のテストを流す（7節）。
4. 入れ替えの後、**フォルダーを開かずに起動した窓（新しい窓、何も開いていない窓の復元）には毎回「最近のプロジェクト」の画面が開き**、その窓のメモリは約 40 MiB 増える（4.5）。2026-12-06 の裁定・記録のとおりの振る舞い。
5. r8 の手の項目（K2・K3・U2・U3。Remote Control）は、r8 を飛ばすなら r9 で見る。最近のプロジェクトの手の項目は `manual-checks-p5-c-all-r9.md`。
6. 裏で走っている c1〜c7 のテスト（7節）は入れ替えには関わらないが、機械を重くする。止めておくとよい。
7. 戻し方は `switch.ps1 -Previous`。

## 11. 指摘

| # | 担当 | 場所 | 中身 | 急ぎ |
|---|---|---|---|---|
| T1 | 曹参 | `tests/smoke/lib/run.mjs` の `ext.recent-projects.window-title`（472・583〜587 行） | 2つめの窓を開く既定の形では、タイトルを window2（空の窓。画面が出る）から取ってしまい、時機しだいで偽の FAIL・偽の PASS になる。window2 を開く前にタイトルを取るか、2つめの窓を開いた回は info にする。`smoke.test.mjs` に2つめの窓がある形の試験を足す | 次の取り込みの前（毎週のスモークがこの項目で落ちうる） |
| P1 | リーダー（曹参） | `scripts/netaudit.ps1` | 空の窓で起動する形が無く、docs/06 の5節の「版の関門では、空の窓の起動で外向き通信の監査を1回行う」を打てない。`measure.ps1` と同じ `-EmptyWindow` を足すか、手順を改めるかを決めてほしい | 次の関門の前 |
| P2 | リーダー | 裏の `node tests/run-all.mjs --only c1-` 〜 `c7-` の続き（2026-12-06 03:21 ごろ、`;` でつないだ1つの bash。子に `node --test tests/c1-mutation.test.mjs` など） | 一日近くかかる見込みで、私には止められない。止めるか、終わるまで待つかを決めてほしい。止めた後に、7節の残りの群を流せば、テストの判定を出せる | 入れ替えの前 |
| G1 | 大岡越前守（私） | 7節・6節 | 変異のテストを群ごとに1ファイルずつ流す形を、長さを見積もらずに選んだ。`commit-author.test.mjs`（4秒）を診断のスモークの最中に流した（スモークの結果は PASS で、影響は無いと見る） | — |
| M1 | 蒙恬 | `build-notes-r9.md` の 5節の3 | 「埋め込みの日時は product.json の `date` と書式が違う」は誤り（同じ書式）。置き換えで同じにならない理由は名前の入れ替え。結論は変わらない | 低い |
| P3 | リーダー（権限） | 私の道具 | 180 秒を超えて裏に回ったコマンドの出力が読めず（r8 の P3 と同じ）、裏の実行の様子を見る手段も止める手段も無い | 低い |
