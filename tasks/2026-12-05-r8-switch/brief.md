# r8 への入れ替え（1.146.0-2）

- タグ: product（企画・開発）
- 担当: meng-tian（蒙恬）。入れ替えの後の確かめはユーザー（手）と大岡越前守
- 依頼日: 2026-12-05
- 状態: 依頼中（ユーザーが Sukuna をすべて閉じ、Windows Terminal で起動したリーダーの会話から始める）

## 目的

関門に条件付きで合格した r8（`tasks/2026-12-04-r8-gate/`、`records/take-in/1.146.0-p5-c-all-r8/gate-p5-c-all-r8.md`）を日常の版にし、Sukuna の Claude Code で Remote Control（スマートフォンからの操作）が使えることを確かめる。進め方はユーザーの答え「ターミナルから課に任せる（推奨）」（2026-12-05）。

## 手順

1. （ユーザー）Sukuna をすべて閉じる。Windows Terminal でこのリポジトリの直下に移って `claude` を起動し、リーダーに「r8 に入れ替えて」と頼む。
2. （リーダー）`ls` で `%LOCALAPPDATA%\Programs\Sukuna\versions` が `1.146.0-1` だけで、`1.146.0-2` が無いことを見る。蒙恬にこの依頼書を渡す。
3. （蒙恬）`scripts/switch.ps1 1.146.0-2 -Zip tmp\b\dist\1.146.0-p5-c-all-r8.zip -Sha256 984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac` を打つ。`current` から動くエディタがあると止まる。止まったら、自分で片づけずに報告する。打った出力を `switch-notes.md` に残す。
4. （ユーザー）スタートメニューの「Sukuna」から起動し、`records/take-in/1.146.0-p5-c-all-r8/manual-checks-p5-c-all-r8.md` の手の確かめを行う。要は次の2つ。
   - Claude Code のパネルで会話した後、スマートフォンの Claude アプリからそのセッションを操作できる。
   - `%APPDATA%\Sukuna\logs\<新しい日時>\window*\exthost\Anthropic.claude-code\Claude VSCode.log` に `essential-traffic-only` が無く、`Launching Claude on channel` がある（K2。リーダーが読んで確かめてよい）。
5. （大岡越前守）入れ替えの後の通信の実測（K3）。Claude Code の CLI の宛先を一覧にし、Claude 関連かそれ以外かを分ける。`bridge.claudeusercontent.com` を許可に足すかの案を出す。
6. 戻すとき: `switch.ps1 -Previous`（r7 の `1.146.0-1` へ）。

## 気をつけること

- Windows の環境変数や `~/.claude/settings.json` の `env` に `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` があると、r8 でも Remote Control は止まる。K2 でログに `essential-traffic-only` が出たら、まずそこを疑う。
- 2026-12-04 20:40 ごろの止まった `node tests/run-all.mjs` が残っていれば、入れ替えの前に止めておくとよい（課の誰も止める許可を持たない。ユーザーに頼む）。

## 成果物

- `switch-notes.md`（蒙恬）: 打ったコマンドと出力、入れ替えの前後の `versions` と `current`
- 手の確かめの結果は `manual-checks-p5-c-all-r8.md` に書き足す

## 結果

（完了後にリーダーが記入する）

## 未解決

（完了後に記入する）

## 次の担当

なし（Remote Control の件はここで閉じる）
