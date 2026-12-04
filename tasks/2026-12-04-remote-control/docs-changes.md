# docs/ に当てる文の下書き（Remote Control の件）

docs/ はリーダーが直す。蒙恬の下書き（2026-12-04。同じ日の続きの裁定「Remote Control の件の続き。Claude Code の通信を止めない」に合わせて書き直した。前の版の「6件の個別の変数」の下書きは捨てた）。

裁定: mydist の既定から `claudeCode.environmentVariables` を外し、Claude Code の CLI へ変数を何も渡さない。

## 1. docs/04-bundled-extensions.md の 6.1 の表（129 行目の行）

案A（推奨）: 行を消し、表の下の箇条書きに次の1項目を足す。表は「既定にする設定」の一覧なので、既定にしないものは表に置かないほうが読みやすい。

- `claudeCode.environmentVariables` は既定にしない（Claude Code の CLI へ環境変数を何も渡さない）。Claude 関連の通信はすべて素通しする（2026-12-04 の裁定「Remote Control の件の続き。Claude Code の通信を止めない」）。2026-11-13〜12-04 は `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1` と `CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1` を渡していたが、前者は機能のフラグの取得も止め、Remote Control を使えなくしていた [一次] https://code.claude.com/docs/en/env-vars の `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` の行（"Also disables feature-flag fetching, which makes Remote Control … unavailable"）。調べ: `tasks/2026-12-04-remote-control/env-vars-decision.md`。

案B: 行を残して中身を置き換える。

| 設定 | 値 | 理由 | 外す時期 |
|---|---|---|---|
| `claudeCode.environmentVariables` | 渡さない（既定に書かない） | 2026-12-04 の裁定で、Claude 関連の通信はすべて素通しする。前の既定（`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`・`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1`、2026-11-13〜12-04）は Remote Control を止めていた [一次] https://code.claude.com/docs/en/env-vars 。調べ: `tasks/2026-12-04-remote-control/env-vars-decision.md` | — |

## 2. docs/05-settings-sync.md の 13 行目（表の「ユーザーの `settings.json`」の行）

mydist の既定の配列が無くなるので、置き換わりの注意は要らない。

前: 「`notionSync.ignoredSettings` のキーを除く（5節）。注意: `claudeCode.environmentVariables` をユーザー設定に書くと、`mydist` の既定の配列（CLI の付帯の通信を止める変数）が丸ごと置き換わる。書くときは mydist の既定の配列をすべて含める（2026-12-04 の裁定で件数が変わる）」

後: 「`notionSync.ignoredSettings` のキーを除く（5節）」

## 3. docs/install.md の 263 行目

前: 「- `claudeCode.environmentVariables` をユーザー設定に書くと、`mydist` の既定の配列（CLI の付帯の通信を止める変数）が丸ごと置き換わります。書くときは mydist の既定の配列をすべて含めてください（2026-12-04 の裁定で件数が変わります）。」

後: この項目を消す。その節に残る項目が無くなるなら、節ごと消すかをリーダーが見る（周りの文は読んでいない。263 行目の1項目だけを見た）。

## 4. docs/user-decisions.md

裁定の原本なので下書きはしない。175・188 行目には、すでに「2026-12-04 に取り消した」の注記がある。786 行目の「直し方」にも「同じ日の続きの裁定で置き換えた」とある。787 行目（「`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1` は残す」）には置き換えの注記が無い。801 行目の続きの裁定が取り消しているので、787 行目にも同じ注記を足すと読み違いが減る（リーダーの判断）。

## 5. ほかに触れている箇所（docs/ を `NONESSENTIAL`・`MARKETPLACE_AUTOINSTALL`・`environmentVariables`・`CLI の付帯`・`Remote Control`・`essential-traffic` で探した）

| 場所 | 中身 | 直しの要否 |
|---|---|---|
| docs/04 の 129 行目 | 上の1 | 要る |
| docs/05 の 13 行目 | 上の2 | 要る |
| docs/install.md の 263 行目 | 上の3 | 要る |
| docs/user-decisions.md の 175・188・786・787・800 行目 | 裁定の原本 | 上の4（787 行目だけ注記を勧める） |
| docs/sources/research-extensions-services.md の 38 行目 | Claude Code の manifest の設定の一覧に `claudeCode.environmentVariables` が出るだけ | 要らない（調べの記録） |

テレメトリの宛先の名前（statsig・sentry・datadog・growthbook）は docs/ に出てこない。

## 6. 資料と事実の食い違い（docs/ の外。前の版から引き継ぐ）

- `records/phase1/smoke-built-1.146.0-p1-a1-r3.md` の4節と `records/phase2/phase2-close.md` の53行目は、`Remote Control auto-enable failed`（とその前の `[bridge:repl] Skipping: bridge not enabled`）を mydist の包括の変数のためと推定している。2.1.322 のコードでは、`bridge not enabled` の行はログインしていないとき（`not_signed_in`）にも出る。スモークの台本の環境がログインしていなかったなら、スモークでのこの行の原因はログインの無さだった可能性がある（利用者の環境では `essential-traffic-only` も出ているので、包括の変数が原因で合う）。変数を外した後も、未ログインのスモークでは同じ行が出続ける見込み。記録の直しが要るかはリーダーの判断。
