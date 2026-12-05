# 関門の記録: 版 `1.146.0-p5-c-all-r9`（r8 に自前の組み込み拡張 recent-projects を足した版）

- 検証: 大岡越前守、2026-12-06（JST 01:05 ごろ〜06:40 ごろ）
- 依頼: リーダー（タスクの名称「r9 の関門」、`tasks/2026-12-06-r9-gate/brief.md`）。残りの扱いはリーダーの判断（`docs/user-decisions.md` の「記録（2026-12-06、r9 の関門の残りの扱い）」）と、曹参の台本の直し（`tasks/2026-12-06-r9-gate-tool-fixes/`）に従った（12節）。
- 相手: 蒙恬のビルド（`tasks/2026-12-06-r9-build/build-notes-r9.md` と同じフォルダの記録）。拡張そのものの差分のレビューは `tasks/2026-12-06-recent-projects-verify/verification-recent-projects.md`（合格）で済んでいる。ここでは、版がその木から作られたこと、版の中で動くこと、r8 との差の説明、D1 の直しを見た。あわせて曹参の台本の直し（T1・P1）をレビューした。
- 版: zip `tmp\b\dist\1.146.0-p5-c-all-r9.zip`（SHA-256 `382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`）、版の commit `4066665a18de0a0afaa99526dbd4409bd9ad9f86`（枝 `builds/1.146.0-p5-c-all-r9`、作業ツリー `tmp\b\wt\r9\w`）
- 作った人の自己申告は根拠にしていない。版の確かめは、私が zip から展開し直した `tmp\b\p2\1.146.0-p5-c-all-r9-ooka\` で行った。
- ユーザーは関門の間も日常の Sukuna（r7 = `1.146.0-1`）を使っていた。起動はすべてポータブルの形（`VSCODE_PORTABLE`）で行い、日常の Sukuna のプロセスには触れていない。`switch.ps1`・`configure.ps1`・`install-extensions.mjs` は打っていない。コードは直していない。
- 途中の記録: `tasks/2026-12-06-r9-gate/` の `smoke-window-title-evidence.md`、`network-audit-r9-notes.md`、`memory-r8-r9.md`、`launch-check-p5-c-all-r9-ooka.json`、`run-all-*-r9.txt`（テストの群ごとのまとめ 41 個）。

## 判定

**合格。版 `1.146.0-p5-c-all-r9` を日常の版と入れ替えてよい。**

- 依頼書の完了条件は全部満たした。空の窓の通信の監査も、曹参が足した `netaudit.ps1 -EmptyWindow` で 600 秒流し、宛先 0・許可の外 0・前の一覧に無いもの 0（12.3）。
- 直したスモークを関門の既定の形で r9 に流し、FAIL 0（`ext.recent-projects.window-title` は info）（12.2）。
- テストは `tests/` 直下の 85 + 2 ファイルを全部流して落ち 0（7節）。c1〜c7 の変異のテストは、リーダーの判断では r8 の結果で足りる扱いだが、r9 でも流し終えて 958 件すべて通った。
- 経過: 同じ日の途中の報告で一度「判定できない」とした（テストの裏の実行が終わらない見込みと、空の窓の監査の道具が無かったため）。前の件は見積もりの誤りで（G1）、後の件は曹参の直しで解けた。

| # | 確かめたこと | 結果 |
|---|---|---|
| 1 | 版の一致 | **合格**。zip の SHA-256・版の commit・枝・`--version` が一致。r8 の木との差は notion-sync の README（D1）と recent-projects の README・package.json の3ファイルだけ |
| 2 | 適用後の検査 | **合格**。`checks.json` を c1〜c7 の check-json に渡して7本とも「期待どおり」。作業ツリーの検査7本も「期待どおり」。警告は既知の C-2-debug の1件だけ（6節） |
| 3 | 起動の確かめ | **合格**。`result: ok`。日常の場所は前後で同じ（4.1） |
| 4 | スモーク（フォルダーを開く既定の起動） | **合格**。直す前の4回はどれも新しい誤りなし、recent-projects の版の項目は全部 PASS（1・2回目の window-title の FAIL は台本の穴。4.2.1）。直した台本で流した5回目は PASS 54 / FAIL 0 / INFO 11（12.2） |
| 5 | スモーク（空の窓 `--mode built --empty-window`） | **合格**。3回とも PASS 19 / FAIL 0。画面がちょうど1つ、窓のタイトル「最近のプロジェクト - Sukuna」、日本語、`dist/panel.js` が読まれる、新しい誤り 0（4.3） |
| 6 | 外向き通信の監査（フォルダー） | **合格**。エディタ・claude の宛先 0、許可の外 0、r8 の一覧に無いもの 0（`wpad` だけ。r8 と同じ）（4.4） |
| 7 | 外向き通信の監査（空の窓） | **合格**。`-EmptyWindow` で 600 秒。宛先 0、許可の外 0、p5r9（フォルダー）の一覧に無いもの 0、名前で見えたのは `wpad` だけ（12.3） |
| 8 | メモリ（参考） | フォルダーの窓: r8 906.2 → r9 894.4 MiB（−11.8。範囲の中で増えたと言えない）。入口だけの読み込みと合う。空の窓: r8 561.3 → r9 600.5 MiB（+39.2。webview のレンダラーが1つ増えた分）（4.5） |
| 9 | r8 との差の説明（`extensionHostWorkerMain.js` を含む） | **説明がつく**。日時の数字の差と、縮めた変数の名前の入れ替えだけと読める（5節）。蒙恬の記録の文に誤り1つ（指摘 M1） |
| 10 | D1 の直し | **合格**。直しは docs/05 と合う。`notion-sync.test.mjs` 101/101・`small-fixes.test.mjs` 30/30（8節） |
| 11 | 日本語（網） | **合格**。除外の外の未訳 0。自前の直書きは 22 → 26（recent-projects の4つ。どれも日本語）（2節） |
| 12 | テスト | **合格**。85 + 2 ファイルを群ごとに流して落ち 0（7節） |
| 13 | 曹参の台本の直し（T1・P1） | **合格**。差分を読み、単体テストを流し直して `smoke.test.mjs` 95/95・`netaudit.tests.ps1` 117/117（12.1） |

## 1. 版の一致

| 確かめたこと | コマンド・場所 | 結果 |
|---|---|---|
| zip の SHA-256 | `sha256sum tmp/b/dist/1.146.0-p5-c-all-r9.zip` | `382caabd…e018`。依頼書・ビルドの記録と一致 |
| 版の commit | 展開し直した版の `product.json`・`bin\sukuna.cmd --version`（起動の確かめの `cliVersion`） | `1.146.0`・`4066665a18de0a0afaa99526dbd4409bd9ad9f86`・`x64` |
| 枝 | `git -C tmp/b/wt/rn diff --stat builds/1.146.0-p5-c-all-r9 4066665a…` | 空（同じ木） |
| r8 の木との差 | `git -C tmp/b/wt/rn diff --stat 8fd71c85… 4066665a…` | `extensions/notion-sync/README.md`（−2）、`extensions/recent-projects/README.md`（+52）、`extensions/recent-projects/package.json`（+55）の3ファイルだけ。README の差は D1 の直しと同じ2行（8節）。package.json は検証で合格にした manifest（`onStartupFinished`、コマンド `recentProjects.show`、`ja` の空の束） |
| リポジトリ | `git rev-parse HEAD`、`git show --stat e5f9b35`、`git diff --stat a48d372 HEAD -- removals patches builtin extensions-src product.overlay.json assets scripts`、`git diff --stat -- <ビルドの入力>` | HEAD は `e5f9b35`（`a48d372` に依頼書を足しただけ）。`a48d372` からビルドの入力に差は無い。未コミットのビルドの入力は `extensions-src/notion-sync/README.md`（D1）だけ（曹参の直しの `scripts/netaudit.ps1` はビルドの入力ではない） |
| 自前の拡張の中身 | `sha256sum`（リポジトリと展開し直した版） | `recent-projects/dist/extension.js` `2b7567b2…9f1e`・`dist/panel.js` `0f7e3733…d887`・`README.md` `515023ec…f9a7` が、リポジトリ・版・検証の1回目に控えた値で同じ。版の `recent-projects/` のファイルは5つ。`notion-sync/README.md` は `78d03ec7…aa3d` でリポジトリの作業ツリーと同じ |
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

- 合格（除外の外の未訳 0）。r7 の関門と比べ、自前の直書きが 22 → 26。recent-projects の manifest の日本語の直書きが数えに入った（`tests/l10n-audit.mjs` の `OWN_EXTENSION_FOLDERS` に recent-projects がある）。
- 環境変数 `AIED_AUDIT_WT` を付けた `l10n-audit-more` の実物のテストは、私の許可では打てない（r7 の 2.2 と同じ。7節の l10n の群では2件が飛ぶ）。

## 3. Claude Code・mydist（r8 の直しが残っているか）

- 1節の Grep のとおり、版の中で `claudeCode.environmentVariables` の既定を持つファイルは無い。mydist の `package.json` は r8 と同じバイト列。
- スモーク（フォルダー）5回の `claude.bridge` は全部 INFO（`claude.exe` が起動しない回。r8 と同じ理由）。1〜4回目の `Claude VSCode.log` に `essential-traffic-only`・`Launching Claude` は 0。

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

| 回 | 置き場所（`tmp\b\smoke\runs\`） | 結果 | `errors.new` | `ext.recent-projects.window-title` |
|---|---|---|---|---|
| 1 | `p5r9-1-261205T161625` | PASS 54 / FAIL 1 / INFO 11 | 新しい誤りなし | `[拡張機能開発ホスト] 最近のプロジェクト - Sukuna` → FAIL（直す前の台本） |
| 2 | `p5r9-2-261205T162227` | PASS 54 / FAIL 1 / INFO 11 | 新しい誤りなし | 同上 → FAIL（直す前の台本） |
| 3 | `p5r9-3-261205T162741` | PASS 55 / FAIL 0 / INFO 11 | 新しい誤りなし | `[拡張機能開発ホスト] Sukuna` → PASS（偶然） |
| 4（診断。`--no-second-window`、基準は保存しない） | `p5r9-285-261205T163216`（ラベル `p5r9-4nsw` が縮められた） | PASS 54 / FAIL 0 / INFO 10 | 新しい誤りなし | `[拡張機能開発ホスト] .env - ws - Sukuna` → PASS |
| 5（直した台本。既定の形。基準は保存しない） | `p5r9-5-261205T212610` | **PASS 54 / FAIL 0 / INFO 11** | 新しい誤りなし | **INFO**（2つめの窓を開いた回は判定しない。取れたタイトルは `[拡張機能開発ホスト] 最近のプロジェクト - Sukuna`）（12.2） |

- recent-projects の項目: `ext.recent-projects.builtin`（3つある）・`.listed`（組み込みの場所）・`.no-panel`（タブなし、入口は `isActive = true`）・`.panel-not-loaded`（入口は読まれ、`panel.js` は読まれていない）・`.l10n`（`No bundle location found` なし）は5回とも PASS。`.activated-log` は INFO（入口の起動の行。2026-12-06 の裁定で出てよい）。
- 誤りの行は、1〜4回目は renderer.log の既知の2行（`DEP0169 url.parse()`・`TextModel got disposed before DiffEditorWidget model got reset`）だけ。5回目はこれに PDF の webview の `classList` の誤り（r8 の基準にある既知の揺れ）が加わった。r9 の基準 `tmp\b\smoke\baseline-p5-c-all-r9.json` は1〜3回目の和（`runs: 3`、鍵2個）。
- `base.ui-language` は5回とも PASS（`ja`）。`safety.daily-argv`・`safety.process-tree` は5回とも PASS。

#### 4.2.1 1・2回目の `ext.recent-projects.window-title` の FAIL の扱い

台本の穴と判断した（詳しくは `tasks/2026-12-06-r9-gate/smoke-window-title-evidence.md`）。

- probe はフォルダーの窓の検査の最後に `workbench.action.newWindow` で2つめの窓（空の窓）を開く。recent-projects は仕様どおり、その空の窓に画面を開く。
- 台本は窓のタイトルを、window2 ができた後に、起動した木の `MainWindowTitle` で取る。主プロセスの `MainWindowTitle` は前に出た窓1つ分で、window2 のタイトルになる。
- 1・2回目の `chromium.log` の recent-projects の webview は `parentId=2`（2つめの窓）。window1 には recent-projects の webview が無い。window1 の probe の `no-panel`・`panel-not-loaded` も PASS。
- 2つめの窓を開かない4回目では、window1 のタイトルは `.env - ws - Sukuna` で、画面は無い。
- 曹参が直し（2つめの窓を開いた回は info）、5回目で FAIL 0 になった（12.1・12.2）。

### 4.3 スモーク（空の窓。`--mode built --empty-window`）

空の窓の誤りの基準は、フォルダーを開く起動とは別に作った。recent-projects の無い r8 を空の窓で1回流して基準にし（`tmp\b\smoke\baseline-p5-c-all-r8-empty.json`、鍵 0 個）、r9 を3回流した。

| 回 | 置き場所 | 結果 | 主な項目 |
|---|---|---|---|
| r8（基準づくり） | `p5r8-e1-261205T163643` | PASS 11 / FAIL 6 / SKIP 1 | recent-projects の無い版なので `empty.activated`・`.panel-opens`・`.panel-ja`・`ext.recent-projects.builtin`・`empty.activated-log`・`empty.window-title` が FAIL（**空の窓の項目は落ちるべきときに落ちる**）。誤り 0 件 |
| r9 1 | `p5r9-e-261205T164019` | PASS 19 / FAIL 0 | `empty.no-folder`・`.activated`・`.panel-opens`（タブ 1「最近のプロジェクト」、2秒後も1つ）・`.panel-loaded`・`.panel-ja`・`.activated-log`・`.window-title`（`[拡張機能開発ホスト] 最近のプロジェクト - Sukuna`）・`ext.recent-projects.l10n` がすべて PASS。`errors.new`: 新しい誤りなし |
| r9 2 | `p5r9-e-261205T164448` | PASS 19 / FAIL 0 | 同上 |
| r9 3 | `p5r9-e-261205T164601` | PASS 19 / FAIL 0 | 同上 |

- r9 の空の窓の基準 `tmp\b\smoke\baseline-p5-c-all-r9-empty.json` は3回の和（`runs: 3`、鍵 0 個）。
- 揺れ: 1回目だけ、空の窓の拡張ホストで `onLanguage:jsonc` による json・typescript の言語の拡張の起動があり、木が 9 個（2・3回目は 8 個、r8 は 7 個）。recent-projects の起動より前に起きていて、画面とは関わらない。
- 曹参の直しは空の窓の `empty.window-title` を変えていない（12.1）。

### 4.4 通信の監査（各 600 秒）

| 監査 | 記録 | エディタの宛先 | claude の宛先 | 許可の外 | 前の一覧に無い | 名前で見えたもの |
|---|---|---|---|---|---|---|
| p5r9（フォルダーの窓。r8 と同じ形） | `records/network-audits/2026-12-06-p5r9/` | 0 | 0 | 0 | 0（前は r8 の `2026-12-04-p5r8`） | `wpad` の解決2回（答えも接続も無い）だけ。r8 と同じ |
| **p5r9-empty（空の窓。`-EmptyWindow`）** | `records/network-audits/2026-12-06-p5r9-empty/` | **0** | **0** | **0** | **0**（前は p5r9） | `wpad` だけ（12.3） |
| p5r9-panel（参考。画面を開かせたフォルダーの窓） | `records/network-audits/2026-12-06-p5r9-panel/` | 0 | 0 | 0 | 0（前は p5r9） | `wpad` だけ。画面が開いたかを確かめられず、参考にとどめる（リーダーの判断） |

- p5r9: net log 76 件で完全、サンプル 268（機械の混みで2秒ごとの取得が遅れた。600 秒は同じ）。`DailyArgvTouched: []`、`RunDataLeftOver: []`、`NetLogFilesRemoved: true`。**エディタの宛先は r8 から変わらない。**
- 台帳の環境の監査は打っていない（r8 の P1 のリーダーの判断と同じ。ひな形が無い）。
- 静的な確かめ（`tasks/2026-12-06-r9-gate/network-audit-r9-notes.md`）: 版の `recent-projects/` に `https?://`・`fetch(`・`http`/`net`/`child_process` の require は無い。`dist/panel.js` の CSP は `default-src 'none'; style-src 'nonce-…'; script-src 'nonce-…';`、`localResourceRoots: []`、`enableCommandUris: false`。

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
| 項目の差は recent-projects の8つだけ | 展開し直した版の `extensions/recent-projects/` は5ファイル。`checks.json` の自前の写しの一覧に recent-projects の5つ | 合う |
| 版の commit の差は3ファイル | 1節の `git diff --stat` | 合う |
| `extensionHostWorkerMain.js`: 日時と縮めた名前の入れ替えだけ | r8・r9 の展開で SHA-256 は違う（`ace2ad42…`・`30a8c173…`）。埋め込みの日時は r8 `date:"2026-12-04T18:59:58+09:00"`、r9 `date:"2026-12-06T00:41:29+09:00"`（どちらも 105 行）。名前の入れ替えを2組で見た: r8 の `vV` と r9 の `v6`、r8 の `v6` と r9 の `vV` が、どちらも同じ 102 行にある | 説明と合う。字句ごとの比べ（44 の差）は私の道具では全部は追えないが、見た範囲で食い違いは無い |
| 原因の見立て（esbuild の文字の数で名前の順が決まり、日時の `6` の数が 1 → 2 個に増えた） | 日時の `6` の数は r8 1 個、r9 2 個で数は合う。見立てそのものは推定のまま | 筋は通る |
| 「この日時は product.json の `date` と書式が違う（日本時間の表記）ので置き換えに当たらなかった」 | 展開した `product.json` の `date` は r8 `2026-12-04T18:59:58+09:00`、r9 `2026-12-06T00:41:29+09:00` で、埋め込みと**同じ書式** | **文が誤り**（指摘 M1）。結論は変わらない |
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

## 7. テスト

`node tests/run-all.mjs --no-ps --no-guard --only <群> --save tasks/2026-12-06-r9-gate/run-all-<群>-r9.txt` を群ごとに1つずつ流した（`;` でつないだ束を順に。束どうしも、起動・スモーク・監査・計測とも重ねていない）。PowerShell の2つは `--no-ps` を外し `--only netaudit.tests`・`--only measure.tests` で流した。

| まとめ（`tasks/2026-12-06-r9-gate/`） | 件数 | 結果 |
|---|---|---|
| `run-all-c-all-r9.txt`（27）・`run-all-c1-r9.txt`（117）〜`c2`（140）・`c3`（101）・`c4`（157）・`c5`（148）・`c6`（137）・`c7`（131）。c1〜c7 の check-json・mutation・unit・worktree・round2 | 958 | 全部通る。変異のテストは c1 35・c2 48・c3 43・c4 64・c5 62・c6 59・c7 59。リーダーの判断では r8 の結果で足りる扱いだが、r9 でも流し終えた |
| `run-all-recent-projects-r9.txt`（build 2・panel 15・本体 66） | 83 | 全部通る |
| `run-all-notion-sync-r9.txt`・`run-all-small-fixes-r9.txt` | 101・30 | 全部通る（D1 の直しの後） |
| `run-all-smoke-r9.txt` | 95 | 全部通る（曹参の直しの4件を含む。12.1 で流し直して `run-all-smoke-after-fix-r9.txt` も 95/95） |
| `run-all-mydist-r9.txt` | 12 | 全部通る |
| `run-all-l10n-r9.txt` | 226 | 224 通る、2 飛ぶ（環境変数の要る実物の2件。r8 と同じ） |
| `run-all-apply-r9.txt` | 162 | 160 通る、2 飛ぶ（r8 と同じ2件） |
| `build`（137）・`take-in`（138）・`install`（63）・`removals`（229）・`lock`（132）・`make-icons`（33）・`switch`（49）・`watch`（114）・`move`（90）・`configure`（19）・`rename`（15）・`migrate`（20）・`p1`（50）・`p34`（1）・`sublime`（50）・`signtool`（17）・`copy-verify`（52）・`absent`（20）・`local-config`（46）・`start-menu`（12）・`cli-run`（14）・`commit-author`（2） | 1,303 | 全部通る |
| `run-all-netaudit-ps-r9.txt`・`run-all-measure-ps-r9.txt` | 117・148 | 全部通る（終了コード 0。netaudit は曹参の直しの4件を含む。12.1 で流し直して `run-all-netaudit-ps-after-fix-r9.txt` も 117/117） |

- `tests/` 直下の `*.test.mjs` 85 ファイルと `*.tests.ps1` 2 ファイルを全部流した。のべ 2,970 件（`move-build-root` 32 件が build と move に、`switch-watch-warn` 10 件が switch と watch に重なる。重なりを除くと 2,928 件）、落ち 0、飛ばし 4。PowerShell 265 件、落ち 0。
- `move`・`configure` は、日常の Sukuna が動いている間でも全部通った。
- 見張りの無い群ごとの実行なので、「テストが本物の作業場所に書いていない」は今回も確かめていない（r8 と同じ）。
- `commit-author.test.mjs` は一度、診断のスモーク4回目の最中に流してしまった（指摘 G1）。上の表の 2/2 は重ねずに流したもの。

## 8. D1 の直し（`extensions-src/notion-sync/README.md`。未コミット）

- `git diff`: 23 行の「注意: `claudeCode.environmentVariables` をユーザー設定に書くと、`mydist` の既定の配列（CLI の付帯の通信を止める変数）が丸ごと置き換わる。書くときは既定の2件も含める（docs/05 の2節）。」と、その後の空行の2行を消しただけ。
- docs/05 と合う: docs/05 に `environmentVariables`・`NONESSENTIAL` の文字は無く、2節は同期する対象の表だけ。README に残る `docs/05` の参照（3 行は節なし、7 行は7節、50 行は5節、51 行は9節）は、どれも今の docs/05 にある節を指す。mydist に既定が無いので、消した注意を言い換えて残す内容も無い。
- 直した後の README は `78d03ec7…aa3d` で、版の中の `notion-sync/README.md` と同じ。
- テスト: `notion-sync.test.mjs` 101/101、`small-fixes.test.mjs`（「notion-sync の README が試しの置き場所を C:\b と書いていない」を含む）30/30。notion-sync には `test` の台本が無い（`package.json` の `scripts` は `build` だけ）ので、`pnpm --dir extensions-src/notion-sync run test` は打っていない。

## 9. 日常の場所

- 起動の確かめ（4.1）の前後で `%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna` の有無と更新時刻は同じ。
- スモーク9回（フォルダー5・空の窓4）の `safety.daily-argv` は全部 PASS。通信の監査3回の `DailyArgvTouched` は空。計測4つの「daily argv.json … created or changed: no」。
- `%LOCALAPPDATA%\Sukuna` は私の読む許可の外で、直接は見ていない。私の打ったものに、そこへ書くもの（`configure.ps1`・`watch.mjs`・移行の台本）は無い。

## 10. 入れ替えの前に気をつける点

1. **ラベル**: `%LOCALAPPDATA%\Programs\Sukuna\versions` に今あるラベルを確かめてから決める。r8 の入れ替え（`tasks/2026-12-05-r8-switch/`）は「依頼中」で `switch-notes.md` が無いので、r8 を入れていなければ `1.146.0-2`、入れていれば `1.146.0-3`。打つ形: `switch.ps1 <ラベル> -Zip tmp\b\dist\1.146.0-p5-c-all-r9.zip -Sha256 382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`。r9 は r8 の直しを含むので、r8 を飛ばして r9 を入れてよい。`keepVersions` は既定 3。
2. **ユーザーが Sukuna を全部閉じてから**（`current` から動くエディタがあると止まる）。関門で起動した `tmp\b\p2`・`tmp\b\smoke`・`tmp\b\audit` の Sukuna は、各台本の後始末で止まっている。
3. **未コミットのもの**: D1 の直し（テストは通っている）と、曹参の台本の直し（`tests/smoke/lib/run.mjs`・`tests/smoke.test.mjs`・`scripts/netaudit.ps1`・`tests/netaudit.tests.ps1`。12.1 で合格）。版の中身ではない。
4. 入れ替えの後、**フォルダーを開かずに起動した窓（新しい窓、何も開いていない窓の復元）には毎回「最近のプロジェクト」の画面が開き**、その窓のメモリは約 40 MiB 増える（4.5）。2026-12-06 の裁定・記録のとおりの振る舞い。
5. r8 の手の項目（K2・K3・U2・U3。Remote Control）は、r8 を飛ばすなら r9 で見る。最近のプロジェクトの手の項目は `manual-checks-p5-c-all-r9.md`。
6. 戻し方は `switch.ps1 -Previous`。

## 11. 指摘（どれも r9 の版の中身には効かない。入れ替えを止めない）

| # | 担当 | 場所 | 中身 | 状態 |
|---|---|---|---|---|
| T1 | 曹参 | `tests/smoke/lib/run.mjs` の `ext.recent-projects.window-title` | 2つめの窓（空の窓）のタイトルを見ていた | **直った**（12.1・12.2） |
| P1 | 曹参 | `scripts/netaudit.ps1` | 空の窓で起動する形が無かった | **直った**（12.1・12.3） |
| G1 | 大岡越前守（私） | 7節 | 変異のテストの長さを、待ちの道具（大きな木を Grep させて待つ）が本家の clone の読み込みと取り合っていた時の速さで見積もり、途中の報告で「一日近く」「判定できない」とした。実際は同じ日に終わった。`commit-author.test.mjs`（4秒）を診断のスモークの最中に流した | — |
| M1 | 蒙恬 | `build-notes-r9.md` の 5節の3 | 「埋め込みの日時は product.json の `date` と書式が違う」は誤り（同じ書式）。結論は変わらない | 低い |
| P3 | リーダー（権限） | 私の道具 | 180 秒を超えて裏に回ったコマンドの出力が読めず（r8 の P3 と同じ）、裏の実行の様子を見る手段も止める手段も無い。G1 の見積もりの誤りもこれが元 | 低い |
| N1 | 曹参（任意） | `scripts/netaudit.ps1 -EmptyWindow`・スモーク | 空の窓の監査とフォルダーの窓の監査のどちらでも、webview の画面が開いたかを監査の記録だけでは見分けられない（画面は拡張ホストのログに起動の行しか残さない）。今回は空の窓のスモーク3回で「空の窓では画面が必ず開く」ことを確かめてあるので足りる。監査の記録に、窓のタイトルかプロセス数を残すと、次からは記録だけで分かる | 低い |

## 12. 残りの確かめ（2026-12-06、リーダーの判断と曹参の直しの後）

### 12.1 曹参の台本の直しのレビュー（`tasks/2026-12-06-r9-gate-tool-fixes/`）

`git diff -- tests/smoke/lib/run.mjs tests/smoke.test.mjs scripts/netaudit.ps1 tests/netaudit.tests.ps1` を読んだ（4ファイル、+127 −15）。

- T1（`run.mjs`）: 窓のタイトルの判定を純粋な関数 `windowTitleCheck({ emptyWindow, titles, nameShort, secondWindowOpened })` に出し、本体は `secondWindowOpened: window2 !== null` で呼ぶだけ。フォルダーの窓で2つめの窓を開いた回は info（取れたタイトルと「window1 は no-panel・panel-not-loaded で見る」を詳細に残す）。2つめの窓が無い回は前と同じ pass/fail、空の窓の `empty.window-title` も前と同じ pass/fail。`window2` は2つめの窓を待った回だけ `true`/`false` になり、待たなかった回は `null` のままなので、旗の取り方は合う。window1 の画面の有無は probe の2項目が中から見ているので、外からのタイトルの確認を落としても仕様の確かめは欠けない。選んだ案の理由（開く前に取る案は競争が残る）も筋が通る。
- T1 の試験（`smoke.test.mjs` に4件）: 関門の1・2回目の形が info、3回目の形も info（偶然の pass にしない）、`--no-second-window` の形は pass/fail、空の窓は旗に関わらず pass/fail、タイトルが無ければ info。直す前の判定（1・2回目の形を fail にする）なら1件目が落ちる。
- P1（`netaudit.ps1`）: `-EmptyWindow` の旗を足し、`Get-EditorArguments -EmptyWindow:$emptyWindow`（`measure.ps1` と同じ関数・同じ意味）に渡す。空の窓では既定の `tmp\ws` と開くファイルを使わず、`-Workspace`・`-OpenFiles` と同時なら何も起動する前に止まる。既定（フォルダーを渡す）の道は前と同じ。記録に `Meta.EmptyWindow` と `audit.md` の `- launch:` 行を足し、古い記録（欄が無い）は folder window と読む。
- P1 の試験（`netaudit.tests.ps1` に4件）: 旗の存在と受け渡し、空の窓の引数にフォルダーも `-r` も無いこと（既定はフォルダーが最後）、同時指定の誤り、markdown の印。
- 単体テストを流し直した: `node tests/run-all.mjs --no-ps --no-guard --only smoke.test`（`run-all-smoke-after-fix-r9.txt`）95/95、`node tests/run-all.mjs --no-guard --only netaudit.tests`（`run-all-netaudit-ps-after-fix-r9.txt`）117/117。7節の `run-all-smoke-r9.txt`（95）・`run-all-netaudit-ps-r9.txt`（117）も件数から直しの後に流したもの（直す前は 91・113）。
- **合格**。

### 12.2 直したスモーク（フォルダーの窓。関門の既定の形）

```
node tests/smoke-run.mjs --build E:/…/tmp/b/p2/1.146.0-p5-c-all-r9-ooka/Sukuna-win32-x64-1.146.0-p5-c-all-r9 --label p5r9-5 --mode built --prime --baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r8.json --timeout 300 --keep-runs 40
```

- `tmp\b\smoke\runs\p5r9-5-261205T212610\`: **PASS 54 / FAIL 0 / SKIP 0 / INFO 11**。
- `ext.recent-projects.window-title` は **INFO**（「2つめの窓（空の窓）を開いた回は、取れるタイトルが window1 のものとは限らない…ので判定しない。window1 の画面の有無は ext.recent-projects.no-panel・panel-not-loaded で見る」。取れたタイトルは `[拡張機能開発ホスト] 最近のプロジェクト - Sukuna`）。
- `ext.recent-projects.no-panel`（タブなし、入口 isActive = true）・`.panel-not-loaded`（入口は読まれ、panel.js は読まれていない）は PASS。`base.window2` PASS。`errors.new`: 新しい誤りなし（PDF の webview の `classList` は r8 の基準にある既知の揺れ）。`safety.daily-argv`・`safety.process-tree` PASS。
- 基準は保存していない（r9 の基準は1〜3回目の和のまま）。

### 12.3 空の窓の通信の監査（600 秒）

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/netaudit.ps1 -Exe <展開し直した r9>/Sukuna.exe -EnvDir tasks/2026-11-14-p2-gates/netaudit-env -Label p5r9-empty -EmptyWindow -DurationSeconds 600 -Previous records/network-audits/2026-12-06-p5r9 -KeepData
```

- 曹参の手順のコマンドに `-KeepData` だけ足した（画面の拡張が空の窓で起きたことを、残したログで見るため。読んだ後に `measure.ps1 -CleanStale -StaleFilter p5r9-empty*` で消した）。
- `records/network-audits/2026-12-06-p5r9-empty/audit.md`: `- launch: empty window (no folder, no files)`、サンプル 300、**エディタの宛先 0、claude の宛先 0、許可の外 0、前の一覧（p5r9）に無いもの 0**。名前で見えたのは `wpad`（解決2回、答えも接続も無い）だけ。net log 76 件で完全。
- `destinations.json` の `Meta`: `EmptyWindow: true`、`DailyArgvTouched: []`、`NetLogFilesRemoved: true`。`RunDataLeftOver` に残したデータの場所が1つ載るのは `-KeepData` のためで、上のとおり消した。
- 残したログ: `exthost.log` に `ExtensionService#_doActivateExtension sukuna.recent-projects, startup: false, activationEvent: 'onStartupFinished'`（空の窓で起きた）。`renderer.log` の `[error]` の行は、`NODE_DEBUG=net` が出す拡張ホストの名前つきパイプの記録（`NET 32248: …`、`\\.\pipe\vscode-git-…`）で、監査の起動の形に付きもの。`main.log` の `Extension host … forcefully killing it` は監査の後始末。
- 画面そのものが開いた印は記録に残らない（指摘 N1）が、同じ環境の空の窓のスモーク3回で、空の窓では画面がちょうど1つ必ず開くことを確かめてある（4.3）。宛先が増えていないことの監査として足りると判断する。
- **合格**。

### 12.4 テストの群のまとめ

7節のとおり。c1〜c7 は 958/958、そのほかの群は 2,012 件（飛ばし 4）で落ち 0、PowerShell 265/265。

### 12.5 試しのフォルダー

代わりの監査に使った `tasks/2026-12-06-r9-gate/netaudit-env-panel/`・`ws-panel/` は、私に消す許可が無いので残した（設定2つとタスク1つとテキスト2つ。消してよい）。
