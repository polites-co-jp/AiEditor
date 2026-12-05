# 「最近のプロジェクト」の画面の検証

- タグ: product（企画・開発）
- 担当: ooka-echizen（大岡越前守）
- 依頼日: 2026-12-06
- 状態: 完了（2026-12-06。2回目で合格）

## 目的

2026-12-05・12-06 の裁定（`docs/user-decisions.md` の末尾の2つ）で作った自前の組み込み拡張 `extensions-src/recent-projects/`（蒙恬）と、そのテスト・スモークと計測の台本の追加（曹参）を確かめ、合否を出す。新しい版（r9）のビルドと関門はこの検証に含めない。

## 入力

- 蒙恬: `tasks/2026-12-05-recent-projects/`（brief.md の仕様1〜6、design-notes.md・docs-changes.md・handoff-notes.md・trial/）。拡張 `extensions-src/recent-projects/`、版に入る道（`scripts/apply.mjs`・`scripts/build.mjs`・`scripts/lib/apply/classify.mjs`・`scripts/l10n-ja.mjs`・`scripts/lib/l10n-ja.mjs`・`builtin/keep.json`）
- 曹参: `tasks/2026-12-05-recent-projects-tests/`（test-notes.md・handoff-notes.md）。`tests/recent-projects.test.mjs`・`tests/recent-projects-selfcheck.mjs`・`tests/l10n-repo.test.mjs`・`tests/l10n-audit.mjs`・`tests/smoke/lib/run.mjs`・`tests/smoke/probe/extension.js`・`tests/smoke.test.mjs`・`scripts/measure.ps1`・`tests/measure.tests.ps1`

## 見ること

1. 拡張が仕様1〜6（2026-12-06 の裁定で改めた5を含む）を満たすか。差分を読む。外への通信が無いこと（CSP、使う API）。一覧の取り方の根拠（1.146.0 のソースの行）が実物と合うか。
2. 版に入る道が、`notion-sync` と同じ形で、既存の組み込み拡張を壊していないか。
3. テストが仕様を正しく見ているか。自分で流す: `node --test tests/recent-projects.test.mjs tests/smoke.test.mjs tests/l10n-repo.test.mjs tests/l10n-audit.test.mjs tests/l10n-audit-more.test.mjs tests/builtin-l10n.test.mjs tests/apply-parts.test.mjs tests/build-parts.test.mjs` と `tests/measure.tests.ps1`。
4. スモークの `--empty-window` と measure.ps1 の `-EmptyWindow` が、既定の動き（フォルダーを開く）を変えていないか。
5. 拡張の単体のビルド（`pnpm --dir extensions-src/recent-projects run build` など、許可の範囲）と型検査が通るか。リポジトリに入れる `dist/` が、ソースから作ったものと合うか。
6. docs-changes.md の下書きが docs/ の直しとして妥当か（docs/ はリーダーが直す）。
7. コミットに入れるもの・入れないもの（`scripts/trial-recent-projects.ps1`・`tests/recent-projects-selfcheck.mjs`・`tasks/2026-12-05-recent-projects-tests/ref-impl/` など）の仕分けの案。

## 完了条件

- 1〜7 の結果と合否が `verification-recent-projects.md` にある。不合格なら、誰の何を直すかが書いてある

## 成果物

- `verification-recent-projects.md`

## 結果

1回目は条件付きの合格（単体のビルドと型検査を許可の都合で流せなかった）。曹参がビルドを流すテスト（T2）と panel の単体テスト（T1）を足し、2回目で合格。`node --test` の recent-projects の3ファイルで 83件すべて通り、dist の SHA-256 は変わらない。依頼書の8ファイルは 382件中 380 通過・2 スキップ（前から）・落ち 0、measure.tests.ps1 は 148件すべて通過。

## 未解決

L2（docs/06・07 への空の窓のスモーク・計測・監査の書き足し）はリーダーが直した。r9 の関門で実機のスモークとメモリの計測を見る。

## 次の担当

合格なら、リーダーが docs/ を直してコミットし、r9 のビルド・関門（空の窓のスモークとメモリの計測を含む）を依頼する
