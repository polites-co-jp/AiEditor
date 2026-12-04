# Remote Control の件のテストの指摘の直し

- タグ: product（企画・開発）
- 担当: cao-shen（曹参）
- 依頼日: 2026-12-04
- 状態: 完了（2026-12-04。r8 の関門で大岡越前守が確かめた）

## 目的

`tasks/2026-12-04-remote-control-verify/verification-remote-control.md`（大岡越前守。合格）の、合否に関わらない指摘1〜3を直す。r8 の関門の前に済ませる。

## やること

1. `tasks/2026-12-04-remote-control-tests/handoff-notes.md` を今のテスト（11件、表との一致の行は無い）に合わせて直す（指摘1）。
2. `tests/smoke/lib/claude-bridge.mjs` で、`essential-traffic-only` を起動の判定より先に見て FAIL にする。起動の印の文言が無くても `essential-traffic-only` があれば FAIL になることのテストを1件足す（指摘2。リーダーの判断で直す）。
3. `tasks/2026-11-13-p1-smoke/smoke-design.md` の claude-code の組の一覧に `claude.bridge` を足す（指摘3）。
4. 指摘4（他の既定のテストの網羅）は直さない（リーダーの判断）。

## 完了条件

- `node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` が通る。2 の新しいテストが、直す前の判定の順では落ちることを確かめている
- 自分で合格を出さない

## 成果物

- 直したファイル。記録は `tasks/2026-12-04-remote-control-test-fixes/fix-notes.md`

## 結果

指摘1〜3を直した。`claude-bridge.mjs` は `essential-traffic-only` を起動の判定より先に見る。新しいテスト1件は直す前の順では落ちる。`node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` 94件すべて通る（大岡越前守も流した）。

## 未解決

なし

## 次の担当

大岡越前守（r8 の関門の中で確かめる）
