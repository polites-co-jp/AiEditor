# r9 への入れ替え（1.146.0-2）

- タグ: product（企画・開発）
- 担当: meng-tian（蒙恬）。入れ替えの後の確かめはユーザー（手）と大岡越前守
- 依頼日: 2026-12-06
- 状態: 入れ替え済み（手の確かめと K3 の待ち）

## 目的

関門に合格した r9（`tasks/2026-12-06-r9-gate/`、`records/take-in/1.146.0-p5-c-all-r9/gate-p5-c-all-r9.md`）を日常の版にする。r9 には次の2つが入っている。

- Remote Control の直し（r8 の分）
- 起動時の「最近のプロジェクト」の画面

r8 の入れ替え（`tasks/2026-12-05-r8-switch/`）は行わず、この依頼で置き換える。進め方はユーザーの答え「ターミナルから課に任せる（推奨）」（2026-12-05）にならう。

## 手順

1. （ユーザー）Sukuna をすべて閉じる。Windows Terminal でこのリポジトリの直下に移って `claude` を起動し、リーダーに「r9 に入れ替えて」と頼む。
2. （リーダー）`ls` で `%LOCALAPPDATA%\Programs\Sukuna\versions` を見る。2026-12-06 の時点では `1.146.0-1` だけ。`1.146.0-2` が無ければラベルは `1.146.0-2`、あれば次の番号にする。蒙恬にこの依頼書を渡す。
3. （蒙恬）`scripts/switch.ps1 1.146.0-2 -Zip tmp\b\dist\1.146.0-p5-c-all-r9.zip -Sha256 382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018` を打つ。`current` から動いているエディタがあると止まる。止まったら、自分で片づけずに報告する。打った出力は `switch-notes.md` に残す。
4. （ユーザー）スタートメニューの「Sukuna」から起動し、`records/take-in/1.146.0-p5-c-all-r9/manual-checks-p5-c-all-r9.md` の手の確かめを行う。要は次の3つ。
   - Remote Control: Claude Code のパネルで会話した後、スマートフォンの Claude アプリからそのセッションを操作できる。ログ `%APPDATA%\Sukuna\logs\<新しい日時>\window*\exthost\Anthropic.claude-code\Claude VSCode.log` に `essential-traffic-only` が無く、`Launching Claude on channel` がある（K2。このログはリーダーが読んで確かめてよい）。
   - 最近のプロジェクト: フォルダーを開かずに起動すると「最近のプロジェクト」の画面が出る。項目をクリックすると、そのフォルダーがその窓で開く（K5・K6・R1〜R7）。
   - フォルダーを開いた窓には、この画面が出ない。
5. （大岡越前守）入れ替えの後に通信を実測する（K3）。Claude Code の CLI の通信先を一覧にし、Claude 関連かそれ以外かに分ける。`bridge.claudeusercontent.com` を許可の一覧に足すかの案を出す。
6. 戻すとき: `switch.ps1 -Previous`（r7 の `1.146.0-1` へ）。

## 気をつけること

- Windows の環境変数か `~/.claude/settings.json` の `env` に `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` があると、r9 でも Remote Control は止まる。K2 でログに `essential-traffic-only` が出たら、まずそこを疑う。
- フォルダーを開かずに起動した窓は、画面を描く分だけメモリが約 40 MiB 増える（関門の参考の数字。裁定どおり）。

## 成果物

- `switch-notes.md`（蒙恬）: 打ったコマンドと出力、入れ替えの前後の `versions` と `current`
- 手の確かめの結果は `manual-checks-p5-c-all-r9.md` に書き足す

## 結果

- 2026-12-06 21:51、蒙恬が `1.146.0-2`（r9、commit `4066665a`）へ入れ替えた。終了コード 0、SHA-256 一致、current は `1.146.0-2`。記録は `switch-notes.md`
- ユーザーデータの写しは `%LOCALAPPDATA%\Programs\Sukuna\backups\20261206-215151`
- 警告 `no update watch record`（更新の検知の記録がまだ無い。docs/06 の 2.3。止めるものではない）
- 手の確かめ（手順4）と K3（手順5）は、ユーザーが起動した後に行う

## 未解決

（完了後に記入する）

## 次の担当

なし（Remote Control の件と、最近のプロジェクトの件はここで閉じる）
