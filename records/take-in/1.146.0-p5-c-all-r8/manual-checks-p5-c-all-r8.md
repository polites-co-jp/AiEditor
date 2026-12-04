# 入れ替えの後に見る項目（版 `1.146.0-p5-c-all-r8`）

- 作成: 大岡越前守、2026-12-05（関門の記録 `gate-p5-c-all-r8.md` の付け）
- 前提: ユーザーが Sukuna を閉じた後に、課が `switch.ps1 1.146.0-2 -Zip tmp\b\dist\1.146.0-p5-c-all-r8.zip -Sha256 984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac` で入れ替えた後。
- 自動の関門では見られなかった所だけを挙げる。r7 の手の項目（`../1.146.0-p5-c-all-r7/manual-checks-p5-c-all-r7.md`）で、まだ見ていないものはそのまま残る。

## 課が見ること

| # | 何を | 合格の形 |
|---|---|---|
| K1 | `%LOCALAPPDATA%\Programs\Sukuna\current\bin\sukuna.cmd --version`（`switch.ps1` の出力でもよい） | `1.146.0`・`8fd71c859bd6b4d9af9158c325b82e5314623b61`・`x64`。`current` が `versions\1.146.0-2` を指す |
| K2 | ユーザーが Claude Code のビューを開いて会話を1回した後の、その起動の `%APPDATA%\Sukuna\logs\<時刻>\window*\exthost\Anthropic.claude-code\Claude VSCode.log` | `Launching Claude on channel` がある（CLI が起動した回）。`essential-traffic-only` が 0 回。`Failed to fetch Grove notice config` が無い。ログインしているので、`[bridge:repl] Skipping: bridge not enabled`・`Remote Control auto-enable failed` も出ない見込み（出たら、Windows の環境変数か `~/.claude/settings.json` の `env` に包括の変数が無いかを見る） |
| K3 | CLI の宛先の実測（`claude.exe` が起動している間の通信） | 関門では測れなかった。測るなら、ビューを開いて `claude.exe` を起動した状態で通信を記録し、宛先を「Claude 関連（Anthropic・claude.ai・claudeusercontent など）」と「それ以外」に分ける。それ以外が出たらリーダーに挙げる。`records/network-allowlist.json` に無い Claude 関連の宛先（例 `bridge.claudeusercontent.com`）を足すかは、実測の後にリーダーが決める（曹参の `test-notes.md` の4節） |
| K4 | `switch.ps1` の後の `%APPDATA%\Sukuna\User` | `backups\<時刻>\User\` に `settings.json` などの写しがある。ユーザー設定は入れ替えの前と同じ |

## ユーザーが見ること

| # | 見る所 | 合格の形 |
|---|---|---|
| U1 | ヘルプ → バージョン情報 | コミットが `8fd71c85…` |
| U2 | Claude Code のパネルで `/remote-control`（または既定の自動接続） | Remote Control が有効になる |
| U3 | スマートフォンの Claude アプリ | Sukuna の Claude Code のセッションが一覧に出て、操作できる（依頼書の「次の担当」） |

## 戻すとき

`switch.ps1 -Previous` で r7（`1.146.0-1`）に戻る。版のフォルダは消さない。
