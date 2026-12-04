# 手順3の確かめ（CLI に変数を渡して起動し、bridge が止まらないか）

**この文書の「今回の6件」は採らなかった案（2026-12-04 の続きの裁定で置き換えた）。** 2節の表の「今回の6件」の行は、`env-vars-decision.md` の1節の6件の個別の変数で付帯の通信を止める案のことで、その案は採らなかった。ユーザーの裁定は「Claude 関連の通信はすべて素通しする」で、mydist の既定から `claudeCode.environmentVariables` をキーごと外し、Claude Code の CLI へ変数を何も渡さない（`extensions-src/mydist/package.json`、コミット `d0a7c28`）。変数を何も渡さないときの bridge の判定は、表の「前」の行の変数も「今回の6件」も無い形になる。この文書のコードの調べは、裁定の根拠の記録として残す。

- 担当: 蒙恬（2026-12-04）
- 結果: **CLI を起動しての確かめは、していない**（理由は1節）。代わりに、2.1.322 の CLI のコードを読んで、変数ごとに bridge の判定がどう決まるかを確かめた（2節）。起動しての確かめに要るものは3節。

## 1. 起動しなかった理由

1. 許可に、`claude.exe`（または `claude`）を起動するコマンドが無い。`node scripts/*.mjs` の台本の中から起動すれば打てるが、それは許可の外のコマンドを台本で包んで打つことになるので、しない（依頼の「許可に無いコマンドが要るときは打たずに報告する」）。
2. 意味のある確かめには、ユーザーの claude.ai のログインが要る。2.1.322 の判定（`Y_o`）は、変数より先にログインを見る（`if(!f())return p()?"not_subscription_auth":"not_signed_in"`）。ログインの無い場所（`CLAUDE_CONFIG_DIR` を別にするなど）で起動すると、変数に関わらず `not_signed_in` で `[bridge:repl] Skipping: bridge not enabled` が出るので、変数の良し悪しを見分けられない。
3. ユーザーのログイン（`%USERPROFILE%\.claude`）を使って起動すると、OAuth のトークンの更新や、Remote Control のセッションの登録（ユーザーが「Enable Remote Control for all sessions」を入れていれば、スマートフォンの一覧に出る）が起きうる。依頼の「ユーザーが今使っているセッションには触れない」に障るおそれがある。

## 2. 代わりに確かめたこと（コードを読む。打ったコマンド）

```
node scripts/trial-claude-env-scan.mjs --exe tmp/b/smoke/ext/1.146.0-p5r7-1/anthropic.claude-code-2.1.322/resources/native-binary/claude.exe --out tmp/b/trial-rc/scan1.txt --ctx 600 --max 6 "bridge not enabled" "essential-traffic-only" "Remote Control auto-enable failed"
node scripts/trial-claude-env-scan.mjs --exe （同上） --out tmp/b/trial-rc/scan2.txt --ctx 700 --max 8 --words tmp/b/trial-rc/words2.txt
node scripts/trial-claude-env-scan.mjs --exe （同上） --out tmp/b/trial-rc/scan3.txt --ctx 9000 --at 296808973
node scripts/trial-claude-env-scan.mjs --exe （同上） --out tmp/b/trial-rc/scan4.txt --ctx 500 --max 5 --words tmp/b/trial-rc/words4.txt
node scripts/trial-claude-call-sites.mjs --exe （同上） --out tmp/b/trial-rc/gt-sites.txt --call gt --ctx 200
node scripts/trial-claude-env-scan.mjs --exe tmp/b/smoke/ext/1.146.0-p5r7-1/anthropic.claude-code-2.1.322/extension.js --out tmp/b/trial-rc/scan8.txt --ctx 900 --max 4 --words tmp/b/trial-rc/words8.txt
```

（ほかに scan5〜7・9・10 も同じ形。抜き出しはすべて `tmp/b/trial-rc/` にある。`tmp/b/trial-*` は削除の許可の内）

ログの3行が出る場所:

- `[bridge:repl] Skipping: bridge not enabled`: `if(!await QCs({storageV5:U,credentials:q})){HO("not_enabled","[bridge:repl] Skipping: bridge not enabled");let e=await Y_o();if(m("remote_control_entry",e??"bridge_disabled"),…` → `Y_o()` が理由（null 以外）を返したとき。理由は `not_signed_in`・`not_subscription_auth`・`flags_disabled`・`gate_off` などどれでも同じ行が出る。
- `Failed to fetch Grove notice config: essential-traffic-only`: API の呼び出しの共通の止め `O_` が `gt()`（包括の変数）で `"essential-traffic-only"` を返したとき。
- `Remote Control auto-enable failed`: CLI ではなく拡張（`extension.js`）が出す。拡張は CLI の初期化の答えの `remote_control_auto_enable` などを見て `toggleRemoteControl` を呼び、失敗したらこの行を出す。

変数の組ごとの bridge の判定（ログインしていて、有料のプラン、Trusted Devices なし、`api.anthropic.com` へ直接、のとき）:

| 変数の組 | `Fpn()` | フラグ（`dh()`） | `C()`（フラグを使わない道） | `Y_o()` | ログ |
|---|---|---|---|---|---|
| 前（`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1` ほか） | `essential-traffic` | 止まる | 偽（`E()` が偽） | `flags_disabled` | `bridge not enabled` と `essential-traffic-only` が出る（2026-12-04 のログと合う） |
| 今回の6件 | `no-telemetry` | 止まる | 真（プランが pro・max・team・enterprise） | null（始まる） | `bridge not enabled` は出ない見込み。`essential-traffic-only` は出ない（`gt()` が偽） |
| 今回の6件 ＋ `CLAUDE_CODE_DISABLE_FEATURE_FLAGS=1` | `no-telemetry` | 止まる | 偽（`yQ()` が null でない） | `flags_disabled` | `bridge not enabled` が出る（入れてはいけない） |

ただし、今回の6件では Claude Code の既定の自動接続が働かない（公式の資料。`env-vars-decision.md` の2.3）。拡張が自動で `toggleRemoteControl` を呼ぶかは、CLI の答えの `remote_control_auto_enable` と、ユーザーの `remoteControlAtStartup`（拡張の「Enable Remote Control for all sessions」）で決まる。自動で呼ばれなければ、bridge の行（`[bridge:repl] …`）そのものが出ず、`/remote-control` を打ったときに初めて判定が走る（推定）。

## 3. 起動しての確かめに要るもの（リーダーの判断を仰ぐ）

案は3つ。上ほど軽い。

1. **新しいビルドを入れた後に、ユーザーが手で確かめる**（依頼書の「次の担当」にある、スマートフォンからの手の確かめ）。Sukuna で Claude を開き、`/remote-control` を打つ（または拡張のコマンドメニューで「Enable Remote Control for all sessions」を入れて開き直す）→ スマートフォンの Claude アプリの Code の一覧に出て操作できるか。`%APPDATA%\Sukuna\logs\<日時>\window*\exthost\Anthropic.claude-code\Claude VSCode.log` に `essential-traffic-only` と `[bridge:repl] Skipping: bridge not enabled` が無いこと。
2. **課が CLI の診断を打つ**: 許可に次の1行（の形）を足してもらい、変数を渡して `claude doctor` を打つ。`claude doctor` は Remote Control の各条件を並べる（2.1.322 の `ZCs`。`Feature-flag evaluation disabled` の行に `disabled by DISABLE_TELEMETRY; Remote Control does not need it on a paid plan`、`Remote Control enabled for this account` の行に `decided from your plan, feature flags are off` と出る見込み）。セッションは作らないが、ユーザーのログインを読み、方針の取得などの通信はする。端末（TTY）が無いと動かないかもしれない（未確認）。
   - 要る許可の例: `tmp/b/smoke/ext/1.146.0-p5r7-1/anthropic.claude-code-2.1.322/resources/native-binary/claude.exe doctor`（変数は `env` などで渡すので、その形も許可に要る）。
3. **課が CLI をデバッグの記録つきで起動する**: `claude.exe --remote-control --debug-file <tmp/b/trial-rc/…>` に変数を渡す（公式の資料の Troubleshooting「Remote credentials fetch failed」にある形）。Remote Control のセッションがユーザーのアカウントに1つできる（スマートフォンの一覧に出る）。対話の端末が要る。課の許可では無理なので、ユーザーが打つことになる。

蒙恬の推奨は 1（ビルドと入れ替えの後の手の確かめ）。2・3 はユーザーのログインに触れるため。
