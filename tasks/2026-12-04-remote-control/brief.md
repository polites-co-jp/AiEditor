# Sukuna の Claude で Remote Control を使えるようにする（mydist の変数を分ける）

- タグ: product（企画・開発）
- 担当: meng-tian（蒙恬）。検証は ooka-echizen（大岡越前守）
- 依頼日: 2026-12-04
- 状態: 完了（2026-12-04。大岡越前守の検証に合格）

## 目的

ユーザーが「Sukuna で Claude を起動すると /remote-control は効いているのに、スマートフォンの Claude アプリから操作できない」と知らせた。原因は、mydist の既定 `claudeCode.environmentVariables` の `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1` が Remote Control（bridge）まで止めていることと見られる。2026-12-04 の裁定（`docs/user-decisions.md` の「裁定（2026-12-04、Sukuna の Claude で Remote Control が使えない件）」）で、包括の変数をやめ、付帯の通信（テレメトリ・エラーの報告・自動更新の確認・フィードバック・リリースノートなど）を個別の変数で止めることに決まった。Remote Control が動き、付帯の通信は止まったままの組み合わせを決め、mydist を直す。

## 根拠（リーダーが確かめた事実）

- `%APPDATA%\Sukuna\logs\20261124T235044\window*\exthost\Anthropic.claude-code\Claude VSCode.log` に、起動のたびに次の3行が出る（2026-11-24・11-26・12-01）。
  - `Failed to fetch Grove notice config: essential-traffic-only`
  - `[bridge:repl] Skipping: bridge not enabled`
  - `Remote Control auto-enable failed: Error: Remote Control initialization failed`
- ユーザー設定（`%APPDATA%\Sukuna\User\settings.json`）に `claudeCode.environmentVariables` は無い。mydist の既定が効いている。
- 入っている Claude Code 拡張は `anthropic.claude-code-2.1.322`（`%USERPROFILE%\.sukuna\extensions\`）。
- 公式の資料での裏づけは、まだ取れていない。

## やること

1. 公式の資料（https://code.claude.com/docs/en/remote-control 、https://code.claude.com/docs/en/settings の環境変数の一覧、data-usage / monitoring の頁など）で、Remote Control の前提条件と、`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` が何をまとめて止めるか（個別の変数との対応）を確かめる。原文を引用して記録する。
2. 包括の変数の代わりに渡す個別の変数（候補: `DISABLE_TELEMETRY`・`DISABLE_ERROR_REPORTING`・`DISABLE_AUTOUPDATER`・`DISABLE_BUG_COMMAND` など。資料で確かめたものだけ）を決める。ここが要: 個別の変数のどれかが bridge を止める（機能のフラグの取得を止めるなど）なら、それは入れずに、その事実と理由を書く。`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1` は残す。
3. 許可の範囲で、Claude Code 2.1.322 の CLI に候補の変数を渡して起動し、ログに `[bridge:repl] Skipping: bridge not enabled` が出ないこと（出るなら何が止めているか）を確かめる。ユーザーが今使っている Sukuna のウインドウとセッションには触れない。許可に無いコマンドが要るときは、打たずにリーダーへ報告する。
4. `extensions-src/mydist/package.json` の `claudeCode.environmentVariables` と `extensions-src/mydist/README.md` を直す。
5. docs/04 の該当の表（mydist の既定、`docs/04-bundled-extensions.md` の129行目あたり）に当てる文を `docs-changes.md` に下書きする（docs/ はリーダーが直す）。
6. 新しいビルドと版の入れ替えは、この依頼に含めない（大岡越前守の検証の後、リーダーが別に依頼する）。

## 入力

- `docs/user-decisions.md` の 175 行目の裁定（2026-11-13）、188 行目の当てはめ、末尾の 2026-12-04 の裁定
- `docs/04-bundled-extensions.md`（mydist の節）
- `extensions-src/mydist/`
- `records/phase1/smoke-built-1.146.0-p1-a1-r3.md`（4節の Remote Control の推定）
- `records/phase0/network-inventory.md`（付帯の通信の棚卸し）
- テストは曹参が `tasks/2026-12-04-remote-control-tests/` で並行して書く

## 完了条件

- 包括の変数が mydist の既定から消え、個別の変数と `CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1` が入っている
- 選んだ変数それぞれに、公式の資料の根拠（URL と原文）がある。Remote Control を止める変数を入れていない根拠がある
- 手順3の確かめの結果（打ったコマンド、ログの該当の行）が残っている。確かめられなかったときは、その理由と、代わりに要るもの
- 包括の変数で止まっていて、個別の変数では止まらなくなる通信があれば、その一覧（裁定の「付帯の通信を止める」から外れるものがあれば、リーダーが諮る）

## 成果物

このディレクトリに保存する。

- `env-vars-decision.md`: 資料の引用、選んだ変数と理由、外した変数と理由、止まらなくなる通信の一覧
- `bridge-check.md`: 手順3の確かめの記録
- `docs-changes.md`: docs/04 に当てる文の下書き
- `handoff-notes.md`: 変えたファイルの一覧と、大岡越前守への申し送り

## 結果

- 公式の資料（code.claude.com/docs/en/env-vars・remote-control・data-usage）と 2.1.322 の CLI のコードで、`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` が機能のフラグの取得を止め、Remote Control を使えなくすることを裏づけた（`env-vars-decision.md`）。
- 初めは個別の変数6件に分けたが、その事実を諮った続きの裁定（変数を何も渡さない）で置き換え、`extensions-src/mydist/package.json` から `claudeCode.environmentVariables` をキーごと外した。README も直した。
- 手順3（CLI を起動しての確かめ）は、許可が無いことと未ログインでは見分けられないことから行わず、コードを読んで代えた（`bridge-check.md`）。
- docs/04・05・install.md は `docs-changes.md` の案Aのとおりリーダーが直した。
- 大岡越前守の検証に合格（`tasks/2026-12-04-remote-control-verify/verification-remote-control.md`）。

## 未解決

- `bridge-check.md` に、採らなかった案（6件の変数）の記録だという注記が無い（検証の指摘5）。
- 試しの台本 `scripts/trial-claude-*.mjs` と `tmp/b/trial-rc/` は、消す許可を持つ人がおらず残っている（コミットしない）。
- 実物での確かめ（新しい版のビルド・入れ替えの後、スマートフォンから）。

## 次の担当

新しい版のビルド・スモーク・通信の監査・入れ替え（別の依頼）
