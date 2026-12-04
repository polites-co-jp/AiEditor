# 指摘1〜3の直しの記録（曹参）

## 直したもの

1. 指摘1: `tasks/2026-12-04-remote-control-tests/handoff-notes.md`。テストは 12 件（mydist 4、bridge 8）。表との一致の行の記述を削った。実行件数の記述は本書に譲った
2. 指摘2: `tests/smoke/lib/claude-bridge.mjs`。`essential-traffic-only` の判定を `launched` の判定より前に移した（関数の説明コメントも順を合わせた）。テストを 1 件足した（`tests/mydist-defaults.test.mjs` の末尾。起動の印が無く `essential-traffic-only` だけのログは fail、`launched` は false、回数は 1）
3. 指摘3: `tasks/2026-11-13-p1-smoke/smoke-design.md`。40 行目の組の一覧と、claude-code の表に `claude.bridge` を足した
4. 指摘4: 直していない（リーダーの判断）

## 順の確認

先にテストだけ足して流した。直す前の順では `'info' !== 'fail'` で、新しい 1 件だけが落ちた（12 件中 11 通る・1 落ちる）。判定の順を直した後は通った。

## 実行結果

`node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs`: 94 件、通る 94、落ちる 0。

## 気づいた点

- 旧の申し送りは「99 件」と書いていたが、今回の実行は 94 件（旧の 93 + 新 1 ではない）。件数の差の理由は調べていない（実装側のテストの増減か、数え方の違い）。落ちは無いので合否には関わらない
- 合否は出していない
