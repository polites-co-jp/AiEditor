# Remote Control の件のテスト: 足したテストと案（2 回目の差し戻し後の版）

担当: 曹参。検証: 大岡越前守（合否は出していない）。根拠: docs/user-decisions.md 末尾の 2026-12-04 の裁定（Remote Control の件の続き。Claude Code の通信を止めない）。Sukuna から起動する Claude Code には変数を何も渡さない。mydist の `configurationDefaults` から `claudeCode.environmentVariables` をキーごと外す。

## 1. 足した・直したもの

| パス | 内容 |
|---|---|
| `tests/mydist-defaults.test.mjs`（11 件） | mydist の既定（変数のキーが無い）、ほかの既定が残っていること、検査の確かめ、スモークの bridge の見分け |
| `tests/smoke/lib/claude-bridge.mjs` | ログから `essential-traffic-only` を見る純粋な関数（前回のまま） |
| `tests/smoke/lib/run.mjs`（2 行） | claude-code の組の `claude.bridge`（前回のまま） |

### 1.1 mydist の単体テストの見ているもの（新しい仕様）

- `contributes.configurationDefaults` に `claudeCode.environmentVariables` のキーが無い（空の配列でも落ちる）
- package.json 全体に `claudeCode.environmentVariables`・`NONESSENTIAL_TRAFFIC` の文字列が無い。変数の名前（`DISABLE_TELEMETRY`・`DISABLE_ERROR_REPORTING`・`DISABLE_AUTOUPDATER`・`MARKETPLACE_AUTOINSTALL`）が既定の中に書かれていない
- ほかの既定を壊していない: `chat.disableAIFeatures=true`、`workbench.colorTheme=Light Modern`、`basedpyright.importStrategy=useBundled`、`workbench.startupEditor=none`、`json.schemaDownload.enable=false`、`npm.fetchOnlinePackageInfo=false`、keybindings が空でない
- 検査関数に、変数のキーがある形（落ちる）とキーを外した形（通る）を渡して確かめる

外した行: MARKETPLACE がある・個別の変数が 1 つ以上ある・形が `{ name, value }`・env-vars-decision.md の表との一致・フラグを止める変数が無い（キーごと無いので、すべて包含される）。

## 2. 確かめの結果

`node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs`: 93 件中 93 通る、落ちる 0。蒙恬の直しは、この実行の時点で package.json に入っていた（キーが無い状態で通った）。

直す前（キーあり）で落ちることは、検査関数にキーがある形を渡すテストで確かめている。実機のスモーク・監査は流していない。

## 3. スモーク `claude.bridge`（変更なし）

`essential-traffic-only` が出たら FAIL、claude.exe が起動していない回は INFO、それ以外は PASS。`bridge not enabled`・`auto-enable failed` は回数の記録だけ。基準の扱いは案 B（基準はそのまま。裁定の表に記録済み）。

- 今回の裁定では、Claude Code の通信を止めないので、直した後は `essential-traffic-only` も出ないはず（包括の変数が無いため）。出たら、ユーザー側の設定や環境変数が効いている（mydist 以外が渡している）疑いになる。
- 使うときの確認は、手の項目（ログイン済みの環境で `/remote-control`、スマートフォンから操作）。

## 4. 通信の監査の案（Claude Code の通信を止めない前提に書き直した）

- 前提が変わった点: 付帯の通信（テレメトリ・エラーの報告・自動更新の確認など）も止めないので、「付帯の宛先が出ないこと」を合否にしない。`deny` の案は要らなくなった。
- 許可の側: Claude の宛先（`api.anthropic.com`・`*.anthropic.com`（claude.exe のみ）・`claude.ai`・`platform.claude.com`）は、今の許可のままで足りる。Claude Code の通信が増えても、宛先が Anthropic ならこの許可に入る。
- 要るかもしれない足し: Remote Control の bridge（`wss://bridge.claudeusercontent.com`）。許可に無いので、直した後の監査で「許可に無い宛先」になりうる。**足す要否は、ビューを開いて claude.exe を起動した監査の実測の後に決める。** 足すなら `processes: ["claude.exe"]`、`ports: [443]`、理由は Remote Control。
- そのほか、実測で許可に無い宛先が出うるもの: テレメトリ・エラーの報告・Grove などの Anthropic 以外のホスト（記憶では外部の監視サービスが使われうるが未確認。名前は書かない）、リリースノートの `raw.githubusercontent.com`、PR・MR の確認で `gh`・`glab` が向かう git のリモートの置き場所。出たら、1 件ずつ「Claude Code が機能として要る通信か」を決め、許可の一覧に理由つきで足すかを決める。
- 見えるようにするための条件: 既定の監査は Claude Code のビューを開かず claude.exe が起動しないので、Claude の通信は見えない。ビューを開いて claude.exe を起動する回が要る（手で 1 回。network-inventory.md の 3 節にも同じ宿題がある）。
- 台本のテスト（`tests/netaudit.tests.ps1`）の追加は、許可の一覧の書式を変えない限り要らない。

## 5. 未解決

- 実機のスモーク（`essential-traffic-only` が 0 回、`claude.bridge` が PASS）と、claude.exe を起動した監査の実測（大岡越前守・リーダー）
- `bridge.claudeusercontent.com` を許可に足す要否（実測の後）
- `mydist-fixed-sample.json` は蒙恬が消す（リーダーの指示。私は触れない）
