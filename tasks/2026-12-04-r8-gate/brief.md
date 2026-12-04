# r8（1.146.0-p5-c-all-r8）の関門

- タグ: product（企画・開発）
- 担当: ooka-echizen（大岡越前守）
- 依頼日: 2026-12-04
- 状態: 完了（2026-12-05。条件付きの合格）

## 目的

Sukuna の Claude Code に変数を渡さないよう直した版 `1.146.0-p5-c-all-r8` を、日常の版（今は `1.146.0-1` = r7）と入れ替えてよいかの合否を出す。あわせて、曹参のテストの指摘の直し（`tasks/2026-12-04-remote-control-test-fixes/`）を確かめる。

## 入力

- 蒙恬のビルドの記録 `tasks/2026-12-04-r8-build/build-notes-r8.md`（「関門で見てほしい点」1〜3、テストの入口）と、同じフォルダの記録
- zip: `tmp\b\dist\1.146.0-p5-c-all-r8.zip`（SHA-256 `984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac`）。作業ツリー `tmp\b\wt\r8\w`
- 前の版 r7 の関門（`tasks/2026-11-19-r7-gate/`、`records/take-in/1.146.0-p5-c-all-r7/`）。同じ項目を同じ形で見る
- 裁定: `docs/user-decisions.md` の末尾の2つ（2026-12-04）
- 曹参の直し: `tasks/2026-12-04-remote-control-test-fixes/fix-notes.md`

## 完了条件

- r7 の関門と同じ項目を見た: 適用後の検査（`checks.json`）、スモーク、外向き通信の監査（`netaudit.ps1`）、起動の確かめ。日本語の数えは、蒙恬が差を mydist の2ファイルだけと示しているので、省いてよい（省いたら理由を書く）。
- スモークの `claude.bridge`: Claude Code のビューが開き claude.exe が起動する回で、`essential-traffic-only` が出ないこと（CLI に変数が渡っていない）。未ログインで `bridge not enabled`・`auto-enable failed` が出るのは記録だけ（基準はそのまま。裁定の表の最後の行）。claude.exe が起動しない回しか無ければ、その旨と、代わりに変数が渡っていないことを見る手段を書く。
- 外向き通信の監査: エディタの宛先が r7 から変わらないこと。Claude Code の CLI の宛先は、裁定（Claude 関連の通信はすべて素通しする）により増えうる。増えた宛先を一覧にし、Claude 関連（Anthropic・claude.ai・claudeusercontent など）か、それ以外かを分ける。それ以外が出たらリーダーに挙げる。
- 起動はすべてポータブルの形で行う。ユーザーが日常の Sukuna を使っているので、日常の Sukuna のプロセスを止めない。日常のデータの場所（`%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna`・`%LOCALAPPDATA%\Sukuna`）には書き込まない。前後の比べが日常の Sukuna の書き込みで揺れたときは、その旨を分けて書く（関門の不合格にしない）。
- 曹参の直し: `node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` が通り、`essential-traffic-only` の判定の順が直っていること。
- 合否と根拠を r7 と同じ置き場所の形で records/ に残した。

## 成果物

- `records/take-in/1.146.0-p5-c-all-r8/` の関門の記録（r7 と同じ形）
- このディレクトリに `gate-r8-notes.md`（見た項目・結果・指摘・入れ替えの前に気をつける点）

## 結果

条件付きの合格（`records/take-in/1.146.0-p5-c-all-r8/gate-p5-c-all-r8.md`）。版の一致・適用後の検査（c1〜c7）・起動の確かめ・スモーク（3〜5回目は3回続けて PASS 49 / FAIL 0。1回目は大岡越前守がテストを重ねて走らせた誤り、2回目は前からの PDF 拡張の揺れ）・通信の監査（エディタの宛先は r7 と同じ）・テスト（tests/ の全ファイルを分けて流し落ち 0）は満たした。どの自動の起動でも claude.exe が立ち上がらないため、CLI に変数が渡らないことと CLI の通信先は、版の中身を読んで確かめ、実物は入れ替えの後に手で確かめる（`manual-checks-p5-c-all-r8.md` の K2・K3）。

リーダーの判断（2026-12-05）:
- G2: スモークの新しい基準 `tmp\smokeaseline-p5-c-all-r8.json` に PDF 拡張の Webview の誤りが入ったのは残す。前の版から出たり出なかったりする揺れで、基準を複数回の和で作る docs/06 の5節の考え（`Remote Control auto-enable failed` と同じ扱い）に合う。
- P1: 台帳の拡張を入れた環境の監査は今回は打たない。入れ替えの後の実測（K3）で、台帳の拡張も入った日常の環境の宛先を見る。

## 未解決

- P2: 2026-12-04 20:40 ごろに打った `node tests/run-all.mjs`（見張りあり）が止まったまま残っている見込み。課の誰もプロセスを止める許可を持たない。ユーザーに知らせた。どのファイルで止まるかの調べは曹参へ持ち越す（`run-all.mjs` にファイルごとの時間の上限と途中の書き出しが無い）。
- P3: 大岡越前守は180秒を超えて裏に回ったコマンドの出力を読めない（`node --test` の30ファイルの束と `measure.tests.ps1` は終了コード 0 だけ分かる）。権限の変更が要るので、ユーザーに知らせた。
- 分けたテストの実行は見張りなしで、「テストが本物の作業場所に書いていない」は今回は確かめていない。
- `bridge.claudeusercontent.com` は通信の監査の許可の一覧に無い。入れ替えの後の実測（K3）で、Claude 関連として許可に足すかを決める。

## 次の担当

合格なら、ユーザーが Sukuna を閉じた後に蒙恬が `switch.ps1` で入れ替える。その後、ユーザーがスマートフォンから操作できるかを確かめる
