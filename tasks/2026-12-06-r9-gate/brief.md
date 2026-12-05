# r9（1.146.0-p5-c-all-r9）の関門

- タグ: product（企画・開発）
- 担当: ooka-echizen（大岡越前守）
- 依頼日: 2026-12-06
- 状態: 完了（合格）

## 目的

r8（Remote Control の直し）に、自前の組み込み拡張 `recent-projects`（起動時の「最近のプロジェクト」の画面）を足した版 `1.146.0-p5-c-all-r9` を、日常の版（今は `1.146.0-1` = r7）と入れ替えてよいかの合否を出す。r8 の関門の指摘 D1 の直し（`extensions-src/notion-sync/README.md`。未コミット）も確かめる。

## 入力

- 蒙恬のビルドの記録 `tasks/2026-12-06-r9-build/build-notes-r9.md`（7節の関門で見てほしい点、テストの入口）と、同じフォルダの記録
- zip: `tmp\b\dist\1.146.0-p5-c-all-r9.zip`（SHA-256 `382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`）。作業ツリー `tmp\b\wt\r9\w`
- 前の版 r8 の関門（`tasks/2026-12-04-r8-gate/`、`records/take-in/1.146.0-p5-c-all-r8/`）。同じ項目を同じ形で見る
- 裁定: `docs/user-decisions.md` の末尾（2026-12-05・12-06）。仕様は `docs/04-bundled-extensions.md` の9節、スモークの組は `docs/06-update-watch-and-take-in.md` の5節（recent-projects・empty の組）
- recent-projects の検証 `tasks/2026-12-06-recent-projects-verify/verification-recent-projects.md`

## 完了条件

- r8 の関門と同じ項目を見た（版の一致、適用後の検査、起動の確かめ、スモーク、外向き通信の監査、テスト）。r8 との差が build-notes-r9.md のとおり説明がつくか（`extensionHostWorkerMain.js` の差の推定を含む）。
- スモーク: フォルダーを開く既定の起動で、recent-projects の項目（組み込みに入っている、画面が開かない、`dist/panel.js` が読まれない、窓のタイトル）を見た。`--mode built --empty-window` の起動で、empty の組（画面がちょうど1つ、窓のタイトル「最近のプロジェクト - Sukuna」、日本語、新しい誤りが無い）を見た。空の窓の誤りの基準は、フォルダーを開く起動とは別に作る。どちらも複数回流し、揺れを分ける。
- メモリ: `measure.ps1` で、フォルダーを開いた窓の r8 と r9 を比べ、増え方を書く（基準値は取らない決まりなので、合否ではなく参考。増え方が入口の読み込みで説明がつくか）。空の窓（`-EmptyWindow`）も参考の数字を取る。
- 外向き通信の監査: エディタの宛先が r8 と変わらない。空の窓の起動で1回流し、画面を開いても宛先が増えないこと。
- D1 の直しが docs/05 と合い、notion-sync のテストが通る。
- 起動はすべてポータブルの形で行う。日常の Sukuna のプロセスを止めず、日常のデータの場所（`%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna`・`%LOCALAPPDATA%\Sukuna`）に書き込まない。
- 長く掛かる処理は終わりを待つ形で打ち、30分を超えて進まないときは打ち切って理由を書く。テストを同時に重ねて走らせない（r8 の G1）。
- 合否と根拠を r8 と同じ置き場所の形で records/ に残した。

## 成果物

- `records/take-in/1.146.0-p5-c-all-r9/` の関門の記録（r8 と同じ形）と、入れ替えの後の手の確かめの一覧（r8 の K1〜K4 に、最近のプロジェクトの手の項目を足す）
- このディレクトリに `gate-r9-notes.md`

## 結果

1回目（2026-12-06）: **判定できない**（`records/take-in/1.146.0-p5-c-all-r9/gate-p5-c-all-r9.md`）。r9 の版の不具合を示すものは無い。
- 合格: 版の一致、適用後の検査、起動の確かめ、スモーク（フォルダー4回・空の窓3回）、フォルダーの窓の通信の監査（エディタの宛先 0、r8 と同じ）、日本語の網、`extensionHostWorkerMain.js` の差の説明、D1 の中身
- メモリ（参考）: フォルダーの窓 r8 906.2 → r9 894.4 MiB（増えたとは言えない）、空の窓 561.3 → 600.5 MiB（画面のレンダラーの分）
- 残り: テストの群（c-all と commit-author だけ流した）、空の窓の通信の監査（道具が無い）、スモークの window-title（台本の穴 T1）

2回目（2026-12-06）: **合格**。r9 を日常の版と入れ替えてよい（`gate-p5-c-all-r9.md` の12節）。
- テスト: c1〜c7 958/958（変異のテストも r9 で全部流せた。1群2〜3分）、ほかの群 2,012 件で落ち 0・飛ばし 4（r8 と同じ）、PS の netaudit 117・measure 148 で落ち 0
- 曹参の直し（T1・P1）のレビューに合格。直したスモーク PASS 54 / FAIL 0 / INFO 11
- 空の窓の通信の監査（600 秒、`records/network-audits/2026-12-06-p5r9-empty/`）: エディタ・claude の宛先 0、許可の外 0。`wpad` だけ
- D1: notion-sync 101/101

## 未解決

- N1（曹参・任意）: 通信の監査の記録だけでは画面が開いたかが分からない。窓のタイトルかプロセス数を残すとよい
- P3（権限）: 大岡越前守は裏に回ったコマンドの様子が見えず、止められない
- 試しのフォルダー `netaudit-env-panel`・`ws-panel` は消す権限を持つ者がおらず、未コミットのまま残す

- 裏の c1〜c7 の変異のテストは、止める前に終わった（見込みの一日は誤り。G1）
- 扱いはリーダーの判断として `docs/user-decisions.md`（2026-12-06、r9 の関門の残りの扱い）に記録した。変異のテストは r8 の結果を使う。P1 と T1 は曹参が直す（`tasks/2026-12-06-r9-gate-tool-fixes/`）
- 止まったら、大岡越前守が残りの群（recent-projects・notion-sync・small-fixes・smoke・l10n・apply・build など）、PS のテスト2つ、直したスモーク、空の窓の監査を流して判定を出す
- M1（build-notes-r9.md の「書式が違う」）はリーダーが注を書いた

## 次の担当

蒙恬（入れ替え。`tasks/2026-12-06-r9-switch/`）
