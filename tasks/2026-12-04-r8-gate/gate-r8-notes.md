# r8（1.146.0-p5-c-all-r8）の関門: 見た項目・結果・指摘・入れ替えの前に気をつける点

- 担当: 大岡越前守、2026-12-04〜05
- 依頼: `brief.md`（このフォルダ）
- 関門の記録（正本）: `records/take-in/1.146.0-p5-c-all-r8/gate-p5-c-all-r8.md`。入れ替えの後の手の項目は同じフォルダの `manual-checks-p5-c-all-r8.md`。ここには要点と、このフォルダに置いたものの一覧を書く。

## 判定

**合格**。版 `1.146.0-p5-c-all-r8`（zip の SHA-256 `984d931c…d8ac`、版の commit `8fd71c85…`）を、日常の版（r7 = `1.146.0-1`）と入れ替えてよい。ラベルは `1.146.0-2`。

自動では見られなかったもの（入れ替えの後の手の確かめ K2・K3 に回した）: `claude.exe` が起動する回の `claude.bridge`、Claude Code の CLI の宛先。打てなかったもの: 台帳の環境の監査（環境と許可が無い）。終わらなかったもの: 見張りありの全部のテスト（ファイルは全部、分けて流して落ち 0）。

## 完了条件ごとの結果

| 完了条件（`brief.md`） | 結果 | 記録の節 |
|---|---|---|
| 適用後の検査（`checks.json`） | c1〜c7 の7本とも「期待どおり」。作業ツリーの7本も同じ。作者は `sukuna-apply` の79件だけ | 5節 |
| スモーク | 5回。後の3回が続けて PASS 49 / FAIL 0。1回目は拡張ホストの10秒の見張り（私が単体のテストを重ねて走らせた回）、2回目は PDF の Webview の `classList`（前の版でも出ていた揺れ）で、各 FAIL 1。どちらも mydist の直しと関わらない | 4.2 |
| 外向き通信の監査（`netaudit.ps1`） | 関門の環境で、エディタ・claude の宛先 0、許可の外 0、r7 に無いもの 0（`wpad` だけ。r7 と同じ）。**台帳の環境の監査は打てなかった**（`C:\b\p0\data\upstream-default` が無く、作り直す `install-extensions.mjs --portable` が許可に無い） | 4.3 |
| 起動の確かめ | `result: ok`。日常の場所は前後で同じ | 4.1 |
| 日本語の数え | 省いた。差は mydist の2ファイルだけで、日本語パックのファイルは r7 と同じ SHA-256 | 2節 |
| スモークの `claude.bridge`（`essential-traffic-only` が出ない） | 5回とも INFO（`claude.exe` が起動しない回だけ。probe がビューを開かないため。r7 も同じ）。15 個の `Claude VSCode.log` に `essential-traffic-only` は 0。代わりの手段: 展開した版のどこにも `claudeCode.environmentVariables` の既定が無い（同じ Grep が r7 では `mydist\package.json` に当たる）、Claude Code の拡張自身の既定は `[]` | 3節・4.2.2 |
| Claude Code の CLI の宛先の増え方 | 測れていない（どの監査でも `claude.exe` が起動しない）。測った範囲で増えた宛先は無い。実測は入れ替えの後（K3） | 4.3 |
| ポータブルで起動、日常の Sukuna を止めない、日常のデータの場所に書かない | 起動の確かめ・スモーク5回・監査はどれも `VSCODE_PORTABLE` を付けた起動で、止めたのは起動した木だけ。`%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna` の有無と更新時刻は、起動の確かめの前後・スモーク5回の前後で同じ。監査の `DailyArgvTouched` は空。日常の Sukuna の書き込みによる揺れは、今回は出なかった | 4.1〜4.3 |
| 曹参の直し | `node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` は 94 件すべて通る。`essential-traffic-only` を起動の印より先に見る順に直っている。新しいテストは直す前の順なら落ちる | 8節 |
| 合否と根拠を r7 と同じ置き場所の形で records/ に残す | `records/take-in/1.146.0-p5-c-all-r8/` に `gate-p5-c-all-r8.md`・`manual-checks-p5-c-all-r8.md`。日本語の数えを省いたので `l10n-audit-*.json` は無い。通信の監査は `records/network-audits/2026-12-04-p5r8/` | — |

## 増えた宛先の一覧

- エディタ: なし（r7 と同じ）。
- Claude Code の CLI: 測った範囲ではなし。ただし、どの自動の監査でも `claude.exe` が起動しないので、増え方そのものは見えていない。Claude 関連・それ以外の分けは、入れ替えの後の実測（K3）で行う。

## 止まっていた処理（2026-12-05 にリーダーの知らせで確かめた）

- 止まっていたのは、見張りありの全部のテスト `node tests/run-all.mjs --save tasks/2026-12-04-r8-gate/run-all-r8.txt`（PowerShell のテストを含む）。2026-12-04 20:40 ごろに裏で打ち、5時間を超えても `run-all-r8.txt` ができていなかった。その後もできていない。
- `run-all.mjs` はテストのファイルを1つずつ `spawnSync` で走らせ、ファイルごとの時間の上限を持たず、結果は全部が終わってから書く。どのファイルで止まったかは残っていない。私の道具では、動いているプロセスを見ることも止めることもできない。残っている見込みなので、リーダーに止めてほしい。
- 止まった時点で済んでいたもの: 版の一致、`checks.json` の検査、起動の確かめ、スモーク5回（`claude.bridge` を含む）、通信の監査（関門の環境）、群ごとのテスト11群。
- 知らせの後に済ませたもの: 残りの群（`smoke`・`unit`・`switch`・`watch`・`move`・`configure`）、残りの30ファイル（`node --test`）、PowerShell のテスト2つ。どれも終わり、落ち 0。`tests/` 直下の 81 + 2 ファイルを全部流した。待ちが30分を超えたものは無い。
- 関門の記録と、この文書を書いた。

## 指摘（入れ替えを止めない）

- D1（蒙恬）: `extensions-src/notion-sync/README.md` の 23 行に、mydist の既定の配列についての古い説明が残る（r8 の zip にも入る）。次の版で直す。
- G1（私）: スモークの1回目の間に単体のテストを並べて走らせた。以後は重ねていない。
- G2（リーダー）: 新しいスモークの基準 `tmp\b\smoke\baseline-p5-c-all-r8.json`（2〜5回目の和）に、PDF の Webview の `classList` の誤りが入った。残すかを決めてほしい。
- P1（リーダー）: 台帳の環境の監査のひな形が無い（`C:\b` ごと無い）。作り直す `install-extensions.mjs --portable` は私の許可に無い。
- P2（リーダー）: 見張りありの `run-all.mjs` が終わらず残っている見込み。止めてほしい。原因の調べを曹参に頼むかはリーダーが決める。
- P3（リーダー・権限）: 180 秒を超えて裏に回ったコマンドの出力ファイルを私は読めず、件数を書き出さないテストは終了コードしか分からない。

## 入れ替えの前に気をつける点

1. ラベルは `1.146.0-2`（`1.146.0-1` は日常の r7 があり、同じラベルでは止まる）。`switch.ps1 1.146.0-2 -Zip tmp\b\dist\1.146.0-p5-c-all-r8.zip -Sha256 984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac`。
2. ユーザーが Sukuna を全部閉じてから（`current` から動くエディタがあると止まる）。関門で起動した試しの Sukuna は全部止めてある。
3. Windows の環境変数や `~/.claude/settings.json` の `env` に `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` があれば、r8 でも Remote Control は止まる。入れ替えの後、ビューを開いた回の `Claude VSCode.log` に `essential-traffic-only` が無いことを見る（K2）。
4. 戻し方は `switch.ps1 -Previous`。
5. 止まったままの `run-all.mjs` は入れ替えに関わらないが、止めておくとよい。

## このフォルダに置いたもの

| ファイル | 中身 |
|---|---|
| `gate-r8-notes.md` | この文書 |
| `launch-check-p5-c-all-r8-ooka.json` | 起動の確かめ（展開し直した版。日常の場所の前後を含む） |
| `run-all-*-r8.txt`（17個） | 群ごとのテストのまとめ（`--no-guard`） |

ほかの場所に置いたもの（台本が書いた）: `records/network-audits/2026-12-04-p5r8/`、`tmp\b\p2\1.146.0-p5-c-all-r8-ooka\`、`tmp\b\smoke\runs\p5r8-1〜5-*`、`tmp\b\smoke\ext\1.146.0-p5r8-*`、`tmp\b\smoke\baseline-p5-c-all-r8.json`、`tmp\b\audit\`、`tmp\b\netlog\`（台本が消した）。
