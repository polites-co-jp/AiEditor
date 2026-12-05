# 「最近のプロジェクト」を入れた本体の作り直し（1.146.0-p5-c-all-r9）

- タグ: product（企画・開発）
- 担当: meng-tian（蒙恬）
- 依頼日: 2026-12-06
- 状態: 完了

## 目的

r8（Remote Control の直し）に、自前の組み込み拡張 `recent-projects`（コミット `a48d372`、大岡越前守の検証に合格）を足した版を作る。r8 の関門の指摘 D1 もこの版で直す。関門は大岡越前守に別に依頼する。

## 入力

- 前の版 r8 の作り方: `tasks/2026-12-04-r8-build/brief.md`・`build-notes-r8.md`
- `tasks/2026-12-05-recent-projects/`（拡張と版に入る道）
- r8 の関門の指摘 D1: `records/take-in/1.146.0-p5-c-all-r8/gate-p5-c-all-r8.md`

## 完了条件

- 先に D1 を直す: `extensions-src/notion-sync/README.md` の23行目あたりの古い説明（mydist の既定の配列が置き換わる、既定の2件も含める）を、今の docs/05（その注意は消した）に合わせる。notion-sync のテスト（`pnpm --dir extensions-src/notion-sync run test` など許可の範囲）が通る。
- 今のコミットから、全部の削除の単位を当てた本体を作った。版のラベルは `1.146.0-p5-c-all-r9`。
- zip と SHA-256 がある。zip の中に組み込み拡張 `sukuna.recent-projects`（`extensions/recent-projects/` の package.json・dist/extension.js・dist/panel.js・翻訳の束）が入り、中身がリポジトリの dist と同じ。r8 との違いが recent-projects と notion-sync の README（と版の commit など、ビルドごとの値）で説明がつく。
- mydist に `claudeCode.environmentVariables` が無いまま（r8 と同じ）。
- 版のフォルダへの展開（`switch.ps1`）はしない。
- 手順ごとの時間と、警告・失敗の有無を記録した。

## 成果物

このディレクトリに保存する。

- `build-notes-r9.md`: 打ったコマンド、時間、zip の場所と SHA-256、確かめた中身、r8 との差、警告、関門で見てほしい点

## 結果

1回で成功（27分）。zip `tmp\b\dist\1.146.0-p5-c-all-r9.zip`、SHA-256 `382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`、版の commit `4066665a`。記録は `build-notes-r9.md`。大岡越前守の関門に合格（`tasks/2026-12-06-r9-gate/`）。build-notes-r9.md 5節の3の「書式が違う」は誤り（M1。注を書いた）

## 未解決

（完了後に記入する）

## 次の担当

大岡越前守の関門（r8 と同じ項目に加え、空の窓のスモーク・メモリの計測（フォルダーの窓の増え方）・空の窓の通信の監査）
