# mydist の CLI の変数を分ける（調べの記録。案は採らなかった）

- 依頼書: `tasks/2026-12-04-remote-control/brief.md`
- 裁定: `docs/user-decisions.md` の「裁定（2026-12-04、Sukuna の Claude で Remote Control が使えない件）」と、その続きの「裁定（2026-12-04、Remote Control の件の続き。Claude Code の通信を止めない）」
- 担当: 蒙恬（2026-12-04）
- 対象の版: Claude Code 拡張 `anthropic.claude-code-2.1.322`（同梱の `claude.exe` は 2.1.322。`BUILD_TIME 2026-11-10T00:15:08Z`、`GIT_SHA 660928a5946898d0c8d3488f20dd9b0b2da4ec09`）

**この文書の案は採らなかった（2026-12-04 の続きの裁定で置き換えた）。** 下の1節の「6件の個別の変数で付帯の通信を止める」案をリーダーが諮った。ユーザーの裁定は「Claude 関連の通信はすべて素通しする」で、確かめの問いへの答えは「変数をすべて外す」だった。mydist の既定から `claudeCode.environmentVariables` をキーごと外し、Claude Code の CLI へ変数を何も渡さない。`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL` も外す（`extensions-src/mydist/package.json`）。ユーザーは Trusted Devices を入れておらず、プランは pro・max・team・enterprise のどれか（リーダー経由の確かめ）。2節〜5節の資料の引用とコードの調べは、裁定の根拠として残す。1節の表は、採らなかった案の記録。

## 1. 結論（採らなかった案）

mydist の `claudeCode.environmentVariables` を、次の6件にする案だった（一度 `extensions-src/mydist/package.json` に入れたが、続きの裁定でキーごと外した）。

| 変数 | 値 | 止めるもの |
|---|---|---|
| `DISABLE_TELEMETRY` | `1` | テレメトリ（利用の計測）。アンケートも止まる。機能のフラグの取得も止まる（Remote Control は止まらない。2節） |
| `DISABLE_ERROR_REPORTING` | `1` | エラーの報告 |
| `DISABLE_AUTOUPDATER` | `1` | 自動更新 |
| `DISABLE_FEEDBACK_COMMAND` | `1` | `/feedback`・`/bug`・`/share`、Claude が下書きするフィードバック |
| `CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY` | `1` | セッションの品質のアンケート（`DISABLE_TELEMETRY` でも止まる。名前で明示する） |
| `CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL` | `1` | 公式のプラグインのマーケットプレイスの自動登録（裁定で残す） |

外した変数: `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`（裁定で外す。Remote Control を止める）。入れなかった変数は3節。

Remote Control について、利用者に見える違いが1つある。`DISABLE_TELEMETRY` があると、Claude Code の既定の自動接続が働かない（公式の資料。2.3）。使うときは、セッションで `/remote-control` を打つか、拡張のコマンドメニューの設定「Enable Remote Control for all sessions」を入れる。今まで起動のたびに出ていた `Remote Control auto-enable failed` は、自動接続を試さなくなるので出なくなる見込み（推定。確かめは `bridge-check.md`）。

## 2. 公式の資料の引用（2026-12-04 に取得）

### 2.1 包括の変数が Remote Control を止める

https://code.claude.com/docs/en/env-vars の `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` の行:

> Set to any non-empty value, such as `1`, to disable nonessential network traffic: auto-updates, telemetry, error reporting, the `/feedback` command, Claude-drafted feedback, release notes, the PR and MR status badge checks, and availability checks such as the fast mode check. It also stops the background runs of plugin `command` sources, which are local commands rather than network traffic, because they can trigger dependency installs. **Setting it to `0` or `false` still disables this traffic**, unlike most on/off variables; unset the variable to allow it again. Also disables feature-flag fetching, which makes Remote Control and the other features that need feature-flag fetching unavailable. Official plugin marketplace auto-install isn't covered; disable it with `CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL`. Doesn't affect gateway model discovery, which has its own opt-in

https://code.claude.com/docs/en/remote-control の Requirements:

> **Feature-flag evaluation**: if you set an environment variable that turns off feature-flag evaluation, whether Remote Control is available depends on which one:
> * If you set `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` or `CLAUDE_CODE_DISABLE_FEATURE_FLAGS`, Remote Control is unavailable. Unset the variable wherever it's set, in your shell environment or in the `env` block of a `settings.json` file, to use Remote Control.
> * If you set only `DISABLE_TELEMETRY` or `DO_NOT_TRACK`, Remote Control stays available unless your organization requires Trusted Devices. If it does, unset the variable to use Remote Control. Using Remote Control with either variable set requires Claude Code v2.1.283 or later, or v2.1.304 or later in the Claude Desktop app.

→ 2026-12-04 のログの `[bridge:repl] Skipping: bridge not enabled` は、包括の変数が原因で正しい（裁定の推定の裏づけ）。

### 2.2 個別の変数（env-vars の表の行）

`DISABLE_TELEMETRY`:

> Set to any non-empty value, such as `1`, to opt out of telemetry. **Setting it to `0` or `false` still opts out**, unlike most on/off variables; unset the variable to turn telemetry back on. Telemetry events don't include user data like code, file paths, or Bash commands. Also disables feature-flag fetching. See Turn telemetry off for your organization

`DISABLE_ERROR_REPORTING`:

> Set to any non-empty value, such as `1`, to opt out of error reporting. **Setting it to `0` or `false` still opts out**, unlike most on/off variables; unset the variable to turn error reporting back on

`DISABLE_AUTOUPDATER`:

> Set to `1` to disable automatic background updates. Manual `claude update` still works. Use `DISABLE_UPDATES` to block both

`DISABLE_FEEDBACK_COMMAND`:

> Set to `1` to disable the `/feedback` command and Claude-drafted feedback. Also disables `/bug` and `/share`, which report through the same path; before v2.1.212 they were aliases of `/feedback`, so the command was disabled under every name. The older name `DISABLE_BUG_COMMAND` is also accepted

`CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY`:

> Set to `1` to disable the "How is Claude doing?" session quality surveys. Surveys are also disabled when `DISABLE_TELEMETRY`, `DO_NOT_TRACK`, or `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` is set, unless `CLAUDE_CODE_ENABLE_FEEDBACK_SURVEY_FOR_OTEL` opts back in. ...

`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL`:

> Set to `1` to disable automatic registration of the official plugin marketplace. Claude Code reads the variable when it is about to register the marketplace, usually during a machine's first interactive launch. If the variable is set at that point, Claude Code skips the registration permanently. ...

`CLAUDE_CODE_DISABLE_FEATURE_FLAGS`（入れない）:

> Set to `1` to turn off feature-flag fetching. Requires Claude Code v2.1.319 or later. With this variable set, Remote Control and the other features that need feature-flag fetching are unavailable. Telemetry event logging stays on unless `DISABLE_TELEMETRY` is also set. The older name, `DISABLE_GROWTHBOOK`, still works, ...

`DO_NOT_TRACK`（入れない）:

> Set to `1` to opt out of telemetry, with the same effect as `DISABLE_TELEMETRY`, including on feature-flag fetching. ...

https://code.claude.com/docs/en/data-usage の Telemetry services:

> Claude Code sends two kinds of operational telemetry: usage metrics and error reports. You can turn each off individually with the environment variables below, or disable all non-essential traffic at once by setting `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`. Setting `DISABLE_TELEMETRY` or `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` also disables feature-flag evaluation, which can make Remote Control unavailable; `DISABLE_ERROR_REPORTING` doesn't.

同じ頁の Default behaviors by API provider の表（Claude API の列）:

> | **Metrics** | Default on. `DISABLE_TELEMETRY=1` to disable. |
> | **Error reports** | On for Pro, Max, and Ultra sign-ins on v2.1.198+, otherwise off. `DISABLE_ERROR_REPORTING=1` to disable. |
> | **Claude API (`/feedback` reports)** | Default on. `DISABLE_FEEDBACK_COMMAND=1` to disable. |
> | **Session quality surveys** | Default on. `CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY=1` to disable. |
> | **WebFetch domain safety check** | Default on. `skipWebFetchPreflight: true` in settings to disable. |

### 2.3 `DISABLE_TELEMETRY` と Remote Control の自動接続・Trusted Devices

https://code.claude.com/docs/en/remote-control の「Auto-connect with `DISABLE_TELEMETRY` or `DO_NOT_TRACK` set」:

> With only `DISABLE_TELEMETRY` or `DO_NOT_TRACK` set, your sessions don't auto-connect through your organization's admin default or Claude Code's own default. ...
> * **Not required**: turn on **Enable Remote Control for all sessions** in `/config`.
> * **Required**: Remote Control isn't available while `DISABLE_TELEMETRY` or `DO_NOT_TRACK` is set. Unset whichever of the two variables you set. ...

同じ頁（VS Code の自動接続の切り替え）:

> **VS Code extension**: **Enable Remote Control for all sessions** in the command menu's Settings section.

同じ頁の Trusted Devices:

> Trusted Devices is available on Pro, Max, Ultra, Team, and Enterprise plans and is off by default. On Team and Enterprise plans, an Owner turns it on for the organization. On Pro, Max, and Ultra plans, you turn on **Require trusted devices** yourself in your settings, on the Cowork or Account page.

同じ頁の Troubleshooting「"Remote Control requires feature-flag evaluation"」:

> **`DISABLE_TELEMETRY` or `DO_NOT_TRACK`**: on a Pro, Max, Ultra, Team, or Enterprise plan with `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` and `DISABLE_GROWTHBOOK` unset, Remote Control stays available with these variables set, unless your organization requires Trusted Devices. ...

### 2.4 機能のフラグが止まると使えなくなるもの

https://code.claude.com/docs/en/env-vars の「Features that need feature-flag fetching」（要約。原文は頁を見る）: Remote Control（`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`・`CLAUDE_CODE_DISABLE_FEATURE_FLAGS` のとき）、別の機械のセッションへの送信、`claude import`、`/skill-doctor`、`/restart`（Pro・Max・Ultra）、`/ship`・`/steward`、claude.ai のスキルとプラグインの同期、advisor ツール、MCP のスキル、他の組織の公開の artifact の読み取り、Windows で Git Bash があるときに PowerShell ツールを既定にすること、Claude が下書きするフィードバック、など。

`DISABLE_TELEMETRY` でもフラグは止まるので、これらは今（包括の変数）と同じく使えないまま。今より減るものは無い。

## 3. 入れなかった変数と理由

| 変数 | 理由 |
|---|---|
| `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` | Remote Control を止める（2.1。裁定で外す） |
| `CLAUDE_CODE_DISABLE_FEATURE_FLAGS`・`DISABLE_GROWTHBOOK` | Remote Control を止める（2.1・2.2。下の4節のコードでも、フラグを止める変数があると有料のプランの道を通らない） |
| `DO_NOT_TRACK` | `DISABLE_TELEMETRY` と同じ働き（2.2）。重ねる意味が無い |
| `DISABLE_UPDATES` | 手での `claude update` も止める。裁定は「自動更新の確認」を止めるまでで、拡張の CLI は台帳で版を上げるので要らない。入れても Remote Control には効かない（4節の `vb()`） |
| `DISABLE_BUG_COMMAND` | `DISABLE_FEEDBACK_COMMAND` の古い名前（2.2）。2.1.322 は新しい名前を読む（4節の `cd()`） |
| `CLAUDE_CODE_DISABLE_FAST_MODE` | fast mode の可用性の確認の通信は止まるが、fast mode という機能そのものを消す。機能を消すかは裁定の外なので入れない（5節の一覧に載せる） |

## 4. 2.1.322 の CLI のコードでの確かめ（読むだけ）

公式の資料は最新の版を書いているので、台帳の 2.1.322 で同じかを、同梱の `claude.exe`（`tmp/b/smoke/ext/1.146.0-p5r7-1/anthropic.claude-code-2.1.322/resources/native-binary/claude.exe`、346,496,160 バイト）に埋め込まれた JS を読んで確かめた。抜き出しは `node scripts/trial-claude-env-scan.mjs`・`node scripts/trial-claude-call-sites.mjs`（試しの台本。読むだけ）。名前は難読化の後のもの。

- 付帯の通信の段階（`Fpn`）:
  ```
  function Fpn(){if(process.env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC)return"essential-traffic";if(process.env.DISABLE_TELEMETRY)return"no-telemetry";if(Pe(process.env.DO_NOT_TRACK))return"no-telemetry";return"default"}
  function gt(){return Fpn()==="essential-traffic"}
  function eD(){return Fpn()!=="default"}
  ```
  `gt()` が「essential-traffic-only」の判定で、包括の変数のときだけ真。`DISABLE_TELEMETRY` では偽。
- フラグを止める変数（`yQ`）: `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` か `DISABLE_GROWTHBOOK`。フラグが働くか（`dh`）は `yQ()===null&&bY()`、`bY()` は `!wb()`、`wb()` は `eD()||…`。よって `DISABLE_TELEMETRY` でフラグは止まる（資料どおり）。
- bridge（Remote Control）を始めるかの判定（`Y_o`。これが null 以外なら `[bridge:repl] Skipping: bridge not enabled` を出す）:
  ```
  async function Y_o(e){… if(!f())return p()?"not_subscription_auth":"not_signed_in";if(await H(e),C()||await Dk("tengu_ccr_bridge"))return null;if(!dh())return"flags_disabled";…}
  function E(){return!dh()&&yQ()===null&&Fpn()==="no-telemetry"&&!Dwe()}
  function C(){if(!E()||!jA()||le())return!1;let e=L();if(e!==null)return M.includes(e)&&(e!=="team"&&e!=="enterprise"||_b());…return n!==null&&M.includes(n)}
  var M=["pro","max","team","enterprise"];
  function le(){try{return C$t("require_trusted_devices")||WE()}catch{return!0}}
  ```
  - 包括の変数のとき: `Fpn()` が `essential-traffic` なので `E()` が偽 → `C()` が偽 → フラグも止まっているので `flags_disabled` → bridge は始まらない（2026-12-04 のログと合う）。
  - `DISABLE_TELEMETRY` だけ（フラグを止める変数なし）のとき: `E()` が真（`Dwe()` は他社の提供元・ゲートウェイ・独自の OAuth の URL のときだけ真）→ `C()` はプラン（pro・max・team・enterprise）と Trusted Devices（`require_trusted_devices`）で決まる → 有料のプランで Trusted Devices を求めていなければ bridge は始まる。
- エラーの報告: `if(process.env.DISABLE_ERROR_REPORTING)return!1;… if(wb())return!1;`（`DISABLE_TELEMETRY` でも止まるが、名前でも止める）。
- 自動更新: `function vb(e){if(i.DISABLE_UPDATES)…;if(e)return{type:"env",envVar:"DISABLE_AUTOUPDATER"};let n=bGt();…}`（`e` は `DISABLE_AUTOUPDATER`。`bGt()` は包括の変数）。
- フィードバック: `function cd(e){if(i.DISABLE_FEEDBACK_COMMAND)…;if(i.DISABLE_BUG_COMMAND)…;if(gt())…}`。
- 拡張の側（`extension.js`）は `claudeCode.environmentVariables` の各項目を CLI の環境へそのまま写す。外すのは `CLAUDE_CONFIG_DIR` だけ（`function aoe(e,t=process.platform){return t==="win32"?e.toUpperCase()==="CLAUDE_CONFIG_DIR":…}`）。6件はすべて CLI へ届く。

注意（未確定）: 2.1.322 のフラグを使わない道のプランの一覧 `M` に `ultra` の文字列は無い。公式の資料は Ultra でも使えると書いている。Ultra の契約がどの値で届くかは確かめていない。利用者のプランが Ultra で、直した後も Remote Control が始まらなければ、ここを疑う。

## 5. 包括の変数で止まっていて、個別の変数では止まらなくなる通信

包括の変数だけが止めるもの（`gt()` だけの判定）は、`DISABLE_TELEMETRY` などの個別の変数では止まらない。2.1.322 の中に `gt()` の呼び出しは 145 か所ある（抜き出し: `tmp/b/trial-rc/gt-sites.txt`。名前の衝突で関係の無い `gt` も少し混ざる）。

### 5.1 公式の資料が包括の変数の働きとして挙げていて、個別の変数が無いもの

| 通信 | 宛先 | 拡張の CLI で起きるか | 個別に止める手段 |
|---|---|---|---|
| リリースノートの取得 | `raw.githubusercontent.com`（anthropics/claude-code の CHANGELOG.md） | 起きない見込み。取得の関数 `UYo` は `if(ye())return` で、`ye()` は「対話の端末でない」（`!isInteractive()`）。拡張の CLI は SDK の形で動くので、対話でない見込み（推定） | 無い |
| PR・MR の状態のバッジの確認 | `gh`・`glab` の先（GitHub など、git のリモートの置き場所） | Bash ツールで `git push` したときなどに `gh pr view` を打つ道がある（`fi`・`gys`）。足のバッジは端末の画面のもの | 無い |
| fast mode の可用性の確認 | `api.anthropic.com/api/claude_code_penguin_mode` | 起きる（起動のときの先取り `VKe`） | `CLAUDE_CODE_DISABLE_FAST_MODE=1`（fast mode の機能も消える。3節） |
| プラグインの `command` の元の裏での再実行 | 手元のコマンド（依存の取得を起こしうる） | プラグインを入れていれば起きる。`tengu_plugin_command_source_refresh` の既定は真 | 無い |

### 5.2 コードで見つけた、包括の変数だけが止めていた主な通信（資料に名前が無いもの）

宛先はどれも Anthropic（`api.anthropic.com`・`claude.ai`）か、git のリモートの置き場所。拡張の CLI で実際に起きるかは、フラグの既定値と対話かどうかで変わるので、通信の監査で見る必要がある。

| 通信 | 宛先 | 備考 |
|---|---|---|
| claude.ai の API の呼び出しの共通の止め（`O_`）が外れる | `api.anthropic.com`・`claude.ai` | Grove（消費者向けの学習の設定の知らせ）・紹介の資格・プラグインの取得と検索・ultrareview の事前確認など。2026-12-04 のログの `Failed to fetch Grove notice config: essential-traffic-only` はこの止め。直した後は Grove の設定の取得が起きる |
| 起動のときの bootstrap の取得 | `api.anthropic.com` | `[Bootstrap] Skipped: Nonessential traffic disabled` が出なくなる。Remote Control のプランの判定（`H()`）もこれを使う |
| 公式の MCP の目録の取得（`o2`） | Anthropic | MCP の設定を厳しくしていなければ起きる |
| モデルの能力・目録の取得（`Sl`・`V6t`） | `api.anthropic.com` | |
| Trusted Devices の登録 | `api.anthropic.com` | 組織か本人が有効にしているときだけ |
| `/api/hello`（`dXo`） | `api.anthropic.com` | `gt()||eD()` で止まるので、`DISABLE_TELEMETRY` で止まったまま |
| 自分の closed の issue の確認（`gh issue list -R anthropics/claude-code`） | GitHub | `ye()` で対話でないときは止まる見込み（推定） |
| `gh` の token の同期・Gerrit の Change-Id の照会 | GitHub・googlesource | git のリモートの置き場所に向くもの |
| Remote Control そのものの通信（bridge・presence・添付の取得など） | `api.anthropic.com`（ログの `wss://bridge.claudeusercontent.com` を含む） | 裁定で「付帯の通信に含めない」としたもの。止まらなくなるのが目的 |

### 5.3 裁定との当てはめ（リーダーに諮る点）

- 裁定の「付帯の通信」に名前で挙がっているもの（テレメトリ・エラーの報告・自動更新の確認・フィードバック・リリースノート）のうち、**リリースノートには個別の変数が無い**。拡張の CLI では取得の関数が対話でないときに止まる見込みなので実害は小さいと見るが、推定。通信の監査（`raw.githubusercontent.com` が出ないこと）で確かめる必要がある。
- **fast mode の可用性の確認**は、止めるには機能を消す変数しか無い。宛先は Claude（`api.anthropic.com`）。
- **PR・MR のバッジの確認**は、宛先が git のリモートの置き場所（2026-11-13 の裁定「要る通信は Claude・git のリモート・Notion」の内）。
- 5.2 の多くは Claude の宛先で、機能に伴う通信。止める手段は包括の変数しか無い。

## 6. 出典

- https://code.claude.com/docs/en/remote-control （Requirements・Auto-connect with DISABLE_TELEMETRY or DO_NOT_TRACK set・Trusted Devices・Troubleshooting）
- https://code.claude.com/docs/en/env-vars （Variables の表・Features that need feature-flag fetching）
- https://code.claude.com/docs/en/data-usage （Telemetry services・Default behaviors by API provider）
- Claude Code 2.1.322 の `claude.exe` と `extension.js`（台帳の VSIX から展開したスモークの写し。上の4節）
