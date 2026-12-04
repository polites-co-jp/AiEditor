# Remote Control の件の検証（mydist の変数の撤去とテスト）

- タグ: product（企画・開発）
- 担当: ooka-echizen（大岡越前守）
- 依頼日: 2026-12-04
- 状態: 完了（2026-12-04。合格）

## 目的

2026-12-04 の裁定（`docs/user-decisions.md` の末尾「裁定（2026-12-04、Remote Control の件の続き。Claude Code の通信を止めない）」）で、mydist の既定から `claudeCode.environmentVariables` を外した。蒙恬の直しと曹参のテストを確かめ、合否を出す。新しい版のビルド・スモーク・通信の監査はこの検証に含めない（合格の後に別に依頼する）。

## 入力

- 蒙恬: `tasks/2026-12-04-remote-control/`（brief.md・env-vars-decision.md・bridge-check.md・docs-changes.md・handoff-notes.md）。変えたファイル `extensions-src/mydist/package.json`・`extensions-src/mydist/README.md`
- 曹参: `tasks/2026-12-04-remote-control-tests/`（brief.md・test-notes.md・handoff-notes.md）。変えたファイル `tests/mydist-defaults.test.mjs`（新規）・`tests/smoke/lib/claude-bridge.mjs`（新規）・`tests/smoke/lib/run.mjs`
- 試しの台本 `scripts/trial-claude-env-scan.mjs`・`scripts/trial-claude-call-sites.mjs`（読むだけのもの）

## 見ること

1. package.json が裁定どおりか（`claudeCode.environmentVariables` が無い。他の既定とキー割り当てが前と同じ。`git diff` で確かめる）。README が裁定と合うか。
2. テストが裁定を正しく見ているか。直す前の形（キーがある）で落ち、今の形で通るか。
3. `claude.bridge` の判定（`essential-traffic-only` で FAIL、`bridge not enabled`・`auto-enable failed` は INFO、claude.exe が起動しない回は INFO）がリーダーの判断（裁定の表の最後の行）と合うか。既存のスモークの組を壊していないか。
4. テストを流す: `node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` と、mydist の package.json を読む他のテスト（蒙恬の報告では l10n-audit-more・l10n-repo・apply-commits）。
5. 蒙恬の env-vars-decision.md の公式の資料の引用と、裁定の記録（docs/user-decisions.md の末尾2つ）に、食い違いが無いか。
6. docs-changes.md の下書きが、docs/04・docs/05・docs/install.md の直しとして妥当か（docs/ はリーダーが直す）。

## 完了条件

- 1〜6 の結果と合否が `verification-remote-control.md` にある。不合格なら、誰の何を直すかが書いてある

## 成果物

このディレクトリに保存する。

- `verification-remote-control.md`

## 結果

合格。依頼書の1〜6を満たす。テストは自分で流した（mydist-defaults＋smoke 93/93、l10n-repo 55/55、l10n-audit-more 41 通る・1 飛ばす（既知）、apply-commits 25/25）。合否に関わらない指摘5件（曹参の handoff-notes の古さ、claude-bridge の判定の順、smoke-design.md の一覧、他の既定のテストの網羅、bridge-check.md の注記）。記録: `verification-remote-control.md`

## 未解決

指摘1〜3・5の直し（曹参・蒙恬）。指摘4は差分で確かめたので直さない（リーダーの判断）

## 次の担当

合格なら、リーダーが docs/ を直してコミットし、新しい版のビルド・スモーク・通信の監査・入れ替えを依頼する
