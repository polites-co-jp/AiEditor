# r9 の関門で見つかった台本の穴の直し（スモークの窓のタイトル・空の窓の通信の監査）

- タグ: product（企画・開発）
- 担当: cao-shen（曹参）
- 依頼日: 2026-12-06
- 状態: 完了

## 目的

r9 の関門（`tasks/2026-12-06-r9-gate/`）で、大岡越前守が台本の穴を2つ見つけた。この2つを直す。直したものを大岡越前守が流して、r9 の関門を閉じる。

- T1: スモークの `ext.recent-projects.window-title` が、2つめの窓（空の窓）のタイトルを見てしまう。
- P1: `scripts/netaudit.ps1` には、フォルダーを渡さずに空の窓で起動する形が無い。そのため、docs/06 の5節にある「空の窓の通信の監査」を打てない。

## 入力

- `tasks/2026-12-06-r9-gate/smoke-window-title-evidence.md`（T1 の根拠と、直し方の2案）
- `tasks/2026-12-06-r9-gate/network-audit-r9-notes.md` の2節・3節（P1。netaudit.ps1 の 916・977 行）
- `records/take-in/1.146.0-p5-c-all-r9/gate-p5-c-all-r9.md`
- 仕様: `docs/06-update-watch-and-take-in.md` の5節（recent-projects・empty の組）、`docs/04-bundled-extensions.md` の9節
- 前の台本: `tests/smoke/lib/run.mjs`、`tests/smoke/probe/extension.js`、`tests/smoke.test.mjs`、`scripts/measure.ps1` の `-EmptyWindow`（形をそろえる）、`tests/netaudit.tests.ps1`、`tasks/2026-12-05-recent-projects-tests/test-notes.md` の 6b

## 完了条件

- T1: フォルダーの窓の検査で、`ext.recent-projects.window-title` が window1 のタイトルを見るようにした。2つめの窓を開く前にタイトルを取るか、2つめの窓を開いた回では info にするか、どちらかを選び、理由を書いた。`smoke.test.mjs` に、2つめの窓がある形の試験を足した。
- P1: `netaudit.ps1` に、空の窓で起動する形（`measure.ps1` の `-EmptyWindow` と同じ名前・同じ意味）を足した。`-Workspace` と同時に指定したら誤りにする。既定の起動（フォルダーを渡す）は変わらない。記録に、空の窓で流したことが分かる印を残す。`tests/netaudit.tests.ps1` に試験を足した。
- 単体テスト（`node --test tests/smoke.test.mjs` と netaudit の PS のテスト）が通る。
- **重いものを流さない。** 今、裏で大岡越前守の c1〜c7 の変異のテストが走っている。それが止まるまで、Sukuna を起動するスモークと監査の本番は流さず、変異のテスト（`c*-mutation`）と `run-all.mjs` も流さない。単体テストだけを流す。
- 日常の Sukuna のプロセスと、日常のデータの場所（`%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna`・`%LOCALAPPDATA%\Sukuna`）に触れない。

## 成果物

- 直した台本とテスト（上の入力のファイル）
- このディレクトリに `tool-fixes-notes.md`（何をどう直したか、T1 で選んだ案と理由、大岡越前守が流す手順。空の窓の監査のコマンドの例を含める）

## 結果

曹参の報告（2026-12-06）。詳細は `tool-fixes-notes.md`。大岡越前守のレビューに合格（r9 の関門の12節）。
- T1: 2つめの窓を開いた回は `ext.recent-projects.window-title` を info にする（タイトルは詳細に残す）。`--no-second-window` の回と、空の窓の `empty.window-title` は今までどおり pass/fail。窓を開く前に取る案は、競争が残るので採らない。window1 に画面が無いことは probe の no-panel・panel-not-loaded が見る
- P1: `netaudit.ps1 -EmptyWindow` を足した（`-Workspace`・`-OpenFiles` と同時なら起動前に誤り）。印は `destinations.json` の `Meta.EmptyWindow` と `audit.md` の launch 行
- 単体テスト: smoke.test.mjs 95/0、netaudit.tests.ps1 117/0

## 未解決

- なし（実機のスモーク PASS 54 / FAIL 0、空の窓の監査も済んだ）。N1 は任意の持ち越し

## 次の担当

大岡越前守（直しの検証と、r9 の関門の残り: テストの残りの群、空の窓の通信の監査、T1 を直したスモーク）
