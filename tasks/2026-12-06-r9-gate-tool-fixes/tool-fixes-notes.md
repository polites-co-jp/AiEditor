# r9 の関門の台本の直し（T1・P1）の記録

- 担当: 曹参、2026-12-06
- 単体テストだけを流した。Sukuna の起動・スモーク・監査の本番・`run-all.mjs`・変異のテストは流していない。

## T1: スモークの `ext.recent-projects.window-title`

### 選んだ案: 「2つめの窓を開いた回は info にする」

- 窓のタイトルの判定を、純粋な関数 `windowTitleCheck({ emptyWindow, titles, nameShort, secondWindowOpened })`（`tests/smoke/lib/run.mjs`）に出した。`run.mjs` の本体はこれを呼ぶだけ。
- フォルダーの窓の検査で、2つめの窓を開いた回（`window2 !== null`。probe が newWindow を要求した回）は `ext.recent-projects.window-title` を **info** にする。取れたタイトルは詳細に残し、詳細に「window1 の画面の有無は `ext.recent-projects.no-panel`・`panel-not-loaded` で見る」と書く。
- 2つめの窓を開かない回（`--no-second-window`）は、これまでどおり pass/fail（画面の題が出たら fail）。
- 空の窓の検査（`--empty-window`）は窓が1つなので、`empty.window-title` はこれまでどおり pass/fail。

### 理由

- 「2つめの窓を開く前にタイトルを取る」案は、取れない。newWindow は probe の中の最後の命令で、台本が probe の終わり（`done`）を見る頃には、新しい窓の要求は出ている。要求の直前に台本が取るには、probe が要求を出す前に台本が合図を読んで取る必要がある（`secondWindowRequestedAt` は flush の後、newWindow の直前）。1秒ごとの読みでは窓ができるのに間に合う保証がなく、同じ穴（見ている相手が分からない）が競争の形で残る。
- 主プロセスの `MainWindowTitle` が window1 を指す保証は、2つめの窓が前に出た後は無い。3回目の PASS も偶然だった（根拠 5）。偶然の pass を出す項目は、info のほうがよい。
- window1 に画面が無いことは、すでに probe の `ext.recent-projects.no-panel`（webview のタブが無い）と `ext.recent-projects.panel-not-loaded`（`dist/panel.js` が読まれていない）が、window1 の中から見ている。タイトルの項目は、その外側からの二重の確認で、2つめの窓が無い回だけで足りる。
- 失うもの: 既定の形（2つめの窓あり）では、窓のタイトルでの外からの確認は無くなる。必要なら `--no-second-window` の回で見る（r9 の4回目の診断が、その形）。

### 試験（`tests/smoke.test.mjs`）

- `windowTitleCheck: 2つめの窓を開いた回は…info`: 1・2回目の形（`[拡張機能開発ホスト] 最近のプロジェクト - Sukuna`）と、3回目の形（`[拡張機能開発ホスト] Sukuna`）。どちらも info。以前は前者が fail。
- `…2つめの窓が無い回（--no-second-window）…pass/fail`: 4回目の形（`.env - ws - Sukuna`）は pass、画面の題は fail。
- `…空の窓の検査は…これまでどおり`: `empty.window-title` の pass/fail。`secondWindowOpened` が来ても変わらない。
- `…タイトルが取れなければ、どの形でも info`。

## P1: `netaudit.ps1 -EmptyWindow`

- `scripts/netaudit.ps1` に `-EmptyWindow` を足した（`measure.ps1` と同じ名前・同じ意味。フォルダーも `-r` のファイルも渡さずに起動する）。
- `-Workspace` または `-OpenFiles` と同時に指定すると、何も起動する前に誤りで止まる（`-EmptyWindow cannot be combined with -Workspace` / `-OpenFiles`）。
- 空の窓では、既定の `tmp\ws` と既定の開くファイルを使わない。2秒ごとの取得・net log・Node の debug・止め方・消し方は同じ。
- 既定の起動（フォルダーを渡す）は変えていない（引数の組み立ては `Get-EditorArguments` の既存の形）。
- 記録の印: `destinations.json` の `Meta.EmptyWindow`（true/false）と、`audit.md` の `- launch: empty window (no folder, no files)`（既定は `- launch: folder window (workspace given)`）。古い記録（`EmptyWindow` の欄が無い）は folder window と読む。
- 試験（`tests/netaudit.tests.ps1` に4件）: スクリプトの `-EmptyWindow` が旗であること・起動の引数に渡ること／空の窓の引数にフォルダーも `-r` も無く、既定はフォルダーが最後／`-Workspace`・`-OpenFiles` との同時指定が誤りになること／記録の markdown に印が出ること。

## 単体テストの結果

- `node --test tests/smoke.test.mjs`: 95 件 通った・0 件 落ちた（足した試験は4件）。
- `powershell -NoProfile -ExecutionPolicy Bypass -File tests/netaudit.tests.ps1`: passed 117, failed 0（足した試験は4件）。

## 大岡越前守が流す手順

変異の試験（c1〜c7）が止まってから流す。リポジトリの直下から。`<展開した r9>` は r9 の Sukuna.exe（関門で使ったものと同じ）。

1. 単体テスト（軽い）
   - `node --test tests/smoke.test.mjs`
   - `powershell -NoProfile -ExecutionPolicy Bypass -File tests/netaudit.tests.ps1`
2. T1 を直したスモーク（フォルダーの窓。既定の形）
   - 前の回と同じコマンドで流す（`smoke-run.mjs` の関門の引数のまま）。見るもの: `ext.recent-projects.window-title` が **info**（詳細に取れたタイトルと、no-panel・panel-not-loaded を見るという注）、`ext.recent-projects.no-panel`・`ext.recent-projects.panel-not-loaded` が PASS、FAIL が 0。
   - 窓のタイトルでの外からの確認が要るなら、`--no-second-window` を付けて1回流す。window-title は pass になり、タイトルは window1 のもの（`… .env - ws - Sukuna` の形）。
   - 空の窓の検査（`--empty-window`）は変わっていない。`empty.window-title` が pass のまま。
3. 空の窓の通信の監査（docs/06 の5節。10 分）
   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/netaudit.ps1 -Exe <展開した r9>/Sukuna.exe -EnvDir tasks/2026-11-14-p2-gates/netaudit-env -Label p5r9-empty -EmptyWindow -DurationSeconds 600 -Previous records/network-audits/2026-12-06-p5r9
   ```
   - `-Workspace`・`-OpenFiles` は付けない（付けると止まる）。`-EnvDir` は r9 の既定の監査と同じ（`netaudit-env`）。
   - 見るもの: `records/network-audits/2026-12-06-p5r9-empty/audit.md` の `- launch: empty window (no folder, no files)` と、`destinations.json` の `Meta.EmptyWindow: true`。エディタの宛先・claude の宛先・許可の外・前の一覧（p5r9）に無いもの。名前で見えたもの（`wpad` だけのはず）。net log が完全なこと。`DailyArgvTouched`・`RunDataLeftOver` が空、`NetLogFilesRemoved` が true。
   - 空の窓では recent-projects が画面（webview）を開く。その画面の通信は net log に出るはずなので、宛先が増えていないことが、この監査の中身。
4. 確かめ（任意）: `-EmptyWindow -Workspace x` や `-EmptyWindow -OpenFiles a,b` で、起動する前に誤りで止まること（これは単体テストでも見ている）。
