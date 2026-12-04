# Remote Control の件のテスト（mydist の既定とスモーク）

- タグ: product（企画・開発）
- 担当: cao-shen（曹参）。検証は ooka-echizen（大岡越前守）
- 依頼日: 2026-12-04
- 状態: 完了（2026-12-04。大岡越前守の検証に合格）

## 目的

2026-12-04 の裁定（`docs/user-decisions.md` の「裁定（2026-12-04、Sukuna の Claude で Remote Control が使えない件）」）で、mydist の既定から `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` を外し、付帯の通信を個別の変数で止めることに決まった。直し（蒙恬、`tasks/2026-12-04-remote-control/`）と並行して、同じ裁定からテストを書く。

## やること

1. 単体テスト: `extensions-src/mydist/package.json` の `claudeCode.environmentVariables` に、`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` が無いこと、`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1` があること、値がすべて文字列で `{ name, value }` の形であること。既存の mydist のテストがあれば、それに足す（前の「包括の変数がある」を確かめる行があれば直す）。個別の変数の一覧は蒙恬が決めるので、テストに名前を固く書かず、包括の変数が無いことと形を見る。蒙恬の `env-vars-decision.md` ができていれば、その一覧と合うことも見てよい。
2. スモーク: Claude Code のビューが開いて `claude.exe` が起動した回で、Claude Code のログ（`Claude VSCode.log`）に `[bridge:repl] Skipping: bridge not enabled` と `essential-traffic-only` が出ないことを見る項目を足す。`Remote Control auto-enable failed` は今は基準（docs/06 の5節。3回の和）に入っている既知の誤りなので、扱い（基準から外す・この誤りが出たら FAIL にする、など）の案を書く。決めるのはリーダー。ログインしていない台本の環境では bridge が別の理由で始まらないことがありうるので、その見分け方も書く。
3. 通信の監査（`scripts/netaudit.ps1`）: 付帯の通信の宛先（テレメトリ・エラーの報告など。`records/phase0/network-inventory.md`）が、変数を分けた後も出ていないことを見られるか確かめ、足りなければ足す案を書く。Remote Control の宛先（ログに出る `wss://bridge.claudeusercontent.com`）は許可の側に入る見込み。

## 入力

- `docs/user-decisions.md`（175・188 行目と末尾の 2026-12-04 の裁定）
- `docs/04-bundled-extensions.md`（mydist の節）、`docs/06-*.md` の5節（スモークの組と基準）
- `extensions-src/mydist/`、既存のテスト・スモークの台本・`scripts/netaudit.ps1`
- `records/phase1/smoke-built-1.146.0-p1-a1-r3.md`（4節）

## 完了条件

- 1 の単体テストがあり、今の package.json（包括の変数あり）で落ち、包括の変数を外すと通ることを確かめている（蒙恬の直しが先に入っていれば、直す前の版で落ちることを示す）
- 2・3 の項目か案が書かれている
- 自分で合格を出さない（大岡越前守が確かめる）

## 成果物

このディレクトリに保存する。

- テストのコードは既存の置き場所（`tests/` など）に。
- `test-notes.md`: 足した・直したテストの一覧、落ちる・通るの確かめの結果、2・3 の案
- `handoff-notes.md`: 大岡越前守への申し送り

## 結果

- `tests/mydist-defaults.test.mjs`（新規 11件。`claudeCode.environmentVariables` が無いこと、変数名が書かれていないこと、他の既定が残ること）。
- スモークに `claude.bridge` を足した（`tests/smoke/lib/claude-bridge.mjs`・`run.mjs`）。`essential-traffic-only` で FAIL、`bridge not enabled`・`auto-enable failed` は記録だけ、claude.exe が起動しない回は INFO。基準の扱いは案 B（そのまま）。
- 通信の監査の案は、Claude Code の通信を止めない前提に書き直した（`test-notes.md`）。
- 大岡越前守の検証に合格（`tasks/2026-12-04-remote-control-verify/verification-remote-control.md`）。

## 未解決

- `handoff-notes.md` が差し戻し前のまま（件数 99、表との一致の行）（検証の指摘1）。
- `claude-bridge.mjs` が起動の判定を先にするため、ログの文言が変わると `essential-traffic-only` を見逃す（指摘2）。
- `tasks/2026-11-13-p1-smoke/smoke-design.md` の claude-code の組に `claude.bridge` が無い（指摘3）。
- 使わない `mydist-fixed-sample.json` は、消す許可を持つ人がおらず残っている（コミットしない）。

## 次の担当

曹参（指摘1〜3の直し）
