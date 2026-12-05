# スモークの `ext.recent-projects.window-title` の FAIL（1・2回目）の根拠

- 作成: 大岡越前守、2026-12-06（r9 の関門）
- 結論: 版の不具合ではなく、スモークの台本（曹参の `tests/smoke/lib/run.mjs`）の見方の穴。フォルダーを開いた窓（window1）では、画面は開いていない。

## 何が起きたか

| 回 | 置き場所（`tmp\b\smoke\runs\`） | 結果 | `ext.recent-projects.window-title` の詳細 |
|---|---|---|---|
| 1 | `p5r9-1-261205T161625` | PASS 54 / FAIL 1 | 窓のタイトル: `["[拡張機能開発ホスト] 最近のプロジェクト - Sukuna"]` → FAIL |
| 2 | `p5r9-2-261205T162227` | PASS 54 / FAIL 1 | 同上 → FAIL |
| 3 | `p5r9-3-261205T162741` | PASS 55 / FAIL 0 | `["[拡張機能開発ホスト] Sukuna"]` → PASS |
| 4（診断。`--no-second-window`） | `p5r9-285-261205T163216`（ラベル `p5r9-4nsw` が縮められた名前） | PASS 54 / FAIL 0 | `["[拡張機能開発ホスト] .env - ws - Sukuna"]` → PASS |

## 根拠

1. スモークの probe は、フォルダーの窓の検査の最後に `workbench.action.newWindow` で2つめの窓を開く（`tests/smoke/probe/extension.js` の 545〜550 行）。新しい窓は**空の窓**なので、recent-projects は仕様どおり、そこに画面を開く。
2. 台本は窓のタイトルを、window2 ができるのを待った後（`run.mjs` の 454〜466 行）に、起動した木のプロセスの `MainWindowTitle` で取る（同 472 行、`windowTitles` は 326〜336 行）。Electron の主プロセスの `MainWindowTitle` は窓1つ分しか返さず、後から開いて前に出た window2 のタイトルになる。
3. 1・2回目の `chromium.log` の webview の行: recent-projects の webview は `parentId=2`（2つめの窓）で、PDF の webview は `parentId=1`。window1 には recent-projects の webview が無い。
   - 1回目: `...&parentId=2&...&extensionId=sukuna.recent-projects...`
   - 2回目: 37 行 `parentId=2&...&extensionId=sukuna.recent-projects`
4. 1・2回目とも、probe の `ext.recent-projects.no-panel`（window1 のタブに「最近のプロジェクト」の webview が無い）と `ext.recent-projects.panel-not-loaded`（window1 の拡張ホストで `dist/panel.js` が読まれていない）は PASS。
5. 3回目は、タイトルを取った時点で window2 の画面がまだ出ていなかった（`["[拡張機能開発ホスト] Sukuna"]` は空の窓の題）。chromium.log に recent-projects の webview の行が無い。PASS は偶然で、見ている相手は window2。
6. 2つめの窓を開かない4回目（診断）では、window1 のタイトルは `.env - ws - Sukuna` で、「最近のプロジェクト」は無い。
7. 各回の window2 の `exthost.log` に `_doActivateExtension sukuna.recent-projects ... 'onStartupFinished'` がある（空の窓で起きている）。

## 直してほしい点（曹参。指摘 T1）

`ext.recent-projects.window-title` は、2つめの窓を開く既定の形では window1 を見ていない。タイトルを window2 を開く前に取る（`base.window2` を待つ前に `windowTitles` を呼ぶ）か、2つめの窓を開いた回ではこの項目を info にする。どちらにするかは曹参が決め、`smoke.test.mjs` に、2つめの窓がある形の試験を足す。
