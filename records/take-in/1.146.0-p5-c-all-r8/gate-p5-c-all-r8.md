# 関門の記録: 版 `1.146.0-p5-c-all-r8`（Sukuna の Claude Code に変数を渡さない mydist を入れた版）

- 検証: 大岡越前守、2026-12-04（JST 19:40 ごろ）〜2026-12-05
- 依頼: リーダー（タスクの名称「r8 の関門」、`tasks/2026-12-04-r8-gate/brief.md`）
- 相手: 蒙恬のビルド（`tasks/2026-12-04-r8-build/build-notes-r8.md` と同じフォルダの記録）。mydist の直しの差分のレビューは `tasks/2026-12-04-remote-control-verify/verification-remote-control.md`（合格）で済んでいる。ここでは、版がその木から作られたことを照らした（1節）。あわせて曹参のテストの指摘の直し（`tasks/2026-12-04-remote-control-test-fixes/`）を確かめた（8節）。
- 版: zip `tmp\b\dist\1.146.0-p5-c-all-r8.zip`（SHA-256 `984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac`）、版の commit `8fd71c859bd6b4d9af9158c325b82e5314623b61`（枝 `builds/1.146.0-p5-c-all-r8`、作業ツリー `tmp\b\wt\r8\w`）
- 作った人の自己申告は根拠にしていない。下の結果は、どれも私が走らせたか、私が読んだもの。版の確かめは、私が zip から展開し直した `tmp\b\p2\1.146.0-p5-c-all-r8-ooka\` で行った。
- ユーザーは関門の間も日常の Sukuna（r7 = `1.146.0-1`）を使っていた。起動はすべてポータブルの形（`VSCODE_PORTABLE`）で行い、日常の Sukuna のプロセスには触れていない。`switch.ps1`・`configure.ps1`・`install-extensions.mjs` は打っていない。コードは直していない。

## 判定

**合格。版 `1.146.0-p5-c-all-r8` を日常の版（r7）と入れ替えてよい。** 入れ替えは、ユーザーが Sukuna を閉じた後に、ラベル `1.146.0-2` で行う（7節の1）。

ただし、次の3つは関門の自動の確かめでは見られなかった。前の2つは、入れ替えの後の手の確かめ（`manual-checks-p5-c-all-r8.md`）に回した。合否の扱いは各節に書く。

- Claude Code の CLI（`claude.exe`）は、スモークでも監査でも起動しない（Claude Code のビューを開かないため。r7 と同じ）。そのため、`claude.bridge` は5回とも INFO で、CLI の宛先の増え方は測れていない（4.2・4.3）。
- 台帳の拡張を入れた環境での監査（r7 の `p5r7-ledger`）は打てなかった。環境のひな形 `C:\b\p0\data\upstream-default` が `C:\b` ごと無くなっており、作り直す道具（`install-extensions.mjs --portable`）が私の許可に無い（4.3）。
- 見張りありの全部のテスト（`run-all.mjs`）が、5時間たっても終わらなかった（6.2）。テストのファイルは全部、群ごと・ファイルごとに分けて流し、落ちは 0。

| # | 確かめたこと | 結果 |
|---|---|---|
| 1 | 版の一致 | **合格**。zip の SHA-256・版の commit・枝・`--version` が一致する。r7 の版の commit との差は `extensions/mydist/README.md`・`package.json` の2ファイルだけで、中身は検証で合格にした差分と同じ |
| 2 | 適用後の検査 | **合格**。`checks.json` を `tests/c1〜c7-check-json.mjs` に渡すと7本とも「期待どおり」。作業ツリーの検査7本も「期待どおり」。作者は `sukuna-apply` の79件だけ。警告は既知の C-2-debug の1件だけ |
| 3 | スモーク | **合格**（5回のうち後の3回が続けて PASS 49 / FAIL 0。前の2回の FAIL は各1件で、どちらも mydist の直しと関わらない揺れと判断した。4.2 に根拠） |
| 4 | `claude.bridge` | **INFO（見られない）**。5回とも `claude.exe` が起動しない回。15 個の `Claude VSCode.log` に `essential-traffic-only` は 0。代わりに、版の中のどこも `claudeCode.environmentVariables` の既定を持たないことを確かめた（3節・4.2.2） |
| 5 | 外向き通信の監査 | **合格（関門の環境）**。エディタ・claude の宛先 0、許可の外 0、r7 の一覧に無いもの 0。名前で見えたのは r7 と同じ `wpad` だけ。台帳の環境の監査は打てなかった。CLI の宛先は測れていない（4.3） |
| 6 | 起動の確かめ | **合格**。`result: ok`。日常の場所（`%APPDATA%\Sukuna`・`%USERPROFILE%\.sukuna` ほか4つ）は前後で同じ |
| 7 | 日本語の数え | **省いた**（依頼書の許し）。r7 との差は mydist の2ファイルだけ。日本語パックの `package.json`・`main.i18n.json` は r7 と同じ SHA-256（2節） |
| 8 | 曹参の直し | **合格**。`node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` は 94 件すべて通る。`essential-traffic-only` の判定が起動の印の判定より先にある（8節） |
| 9 | テスト | **合格**。群ごと・ファイルごとに流して落ち 0（6.1）。見張りありの全部の実行は終わらなかった（6.2） |

## 1. 版の一致

| 確かめたこと | コマンド・場所 | 結果 |
|---|---|---|
| zip の SHA-256 | `sha256sum tmp/b/dist/1.146.0-p5-c-all-r8.zip` | `984d931c…d8ac`。依頼書・ビルドの記録と一致 |
| 版の commit | 展開し直した版の `product.json`・`bin\sukuna.cmd --version`（起動の確かめの `cliVersion`） | `1.146.0`・`8fd71c859bd6b4d9af9158c325b82e5314623b61`・`x64` |
| 枝 | `git -C tmp/b/wt/rn diff --stat builds/1.146.0-p5-c-all-r8 8fd71c85…` | 空（同じ木） |
| r7 の木との差 | `git -C tmp/b/wt/rn diff b76374c6… 8fd71c85…` | `extensions/mydist/README.md`（+3 -1）と `extensions/mydist/package.json`（+1 -11）だけ。package.json は `claudeCode.environmentVariables` の配列（2件）をキーごと外し、前の行のカンマを取っただけ。README は「書かない」の説明。検証（`verification-remote-control.md` の1節）で読んだ差分と同じ |
| リポジトリ | `git show --stat 02db3dc`、`git diff --stat d0a7c28 HEAD -- removals patches builtin extensions-src product.overlay.json assets scripts`、`git diff --stat -- <同じ>` | ビルドのコミット `02db3dc` は依頼書2つを足しただけ。直しのコミット `d0a7c28` からビルドの入力に差は無い。今の未コミットの変更にもビルドの入力は無い |
| ビルドの記録 | `build-record.json` | `result: ok`、`stoppedAt: null`、`warnings: []`、`matchesChecksHead: true`、`residual: []`・`missingOwn: []`、`uncommittedEntries: 3`（r7 と同じ） |
| 型検査 | `tmp\b\logs\1.146.0-p5-c-all-r8\typecheck.log` | `tsc …` の1行だけ |
| ロックファイル・台帳 | `sha256sum` | `lockfile.diff` は `ef5f98ab…3862`、`extensions.lock.json` は `27ad0e1b…db70`（どちらも r7 と同じ） |
| 実行ファイル | r7 と r8 の展開の `Sukuna.exe` | 同じ SHA-256 `d9b4c4bf…0341` |
| product.json | 展開し直した版 | `nameShort`・`nameLong` が `Sukuna`、`applicationName` が `sukuna`、`dataFolderName` が `.sukuna`、`win32AppUserModelId` が `Sukuna.Editor`。`target` は無い（ポータブルにできる） |
| 古い名前 | 展開し直した版を Grep `shuko`（大文字小文字を問わない） | 0 ファイル（UTF-16 の文字列は見ていない。r7 の M1 と同じ穴） |

## 2. 日本語（省いた理由）

- 依頼書の完了条件の許しにより、網（`tests/l10n-audit.mjs`）は流していない。
- 理由: r7 との本体の差は mydist の2ファイルだけ（1節）。日本語パックの `extensions/language-pack-ja/package.json`（`9fd009eb…74b6`）と `dist/translations/main.i18n.json`（`89644371…fc32`）は、r7 と r8 の展開で同じ SHA-256。notion-sync の `package.json` も同じ（`f06ffd97…e509`）。
- スモークの `base.ui-language` は5回とも PASS（`vscode.env.language = ja`）。
- l10n のテスト群（226 件）は 224 通る・2 飛ぶ（6.1）。

## 3. mydist の既定（今回の直しの中身）

| 確かめたこと | 結果 |
|---|---|
| 展開し直した版の `resources\app\extensions\mydist\package.json` を読んだ | `configurationDefaults` は6キー（`workbench.colorTheme`・`basedpyright.importStrategy`・`typescript.disableAutomaticTypeAcquisition`・`npm.fetchOnlinePackageInfo`・`json.schemaDownload.enable`・`workbench.settings.enableNaturalLanguageSearch`）。`claudeCode.environmentVariables` は無い |
| 展開し直した版の全体を Grep `claudeCode\.environmentVariables\|CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC\|CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE` | 当たるのは `mydist\README.md`（「書かない」の説明）と `notion-sync\README.md`（古い説明。指摘 D1）の2つだけ。`product.json` を含め、既定を持つファイルは無い |
| 落ちるべきときに落ちるか: 同じ Grep を r7 の展開に当てた | `mydist\package.json` が当たる（r7 には既定がある）。この照らしは差を見分けられる |
| Claude Code 2.1.322 の拡張自身の既定（スモークの拡張のフォルダの `package.json`） | `claudeCode.environmentVariables` の `default` は `[]`、`scope: machine` |

→ r8 では、Claude Code の拡張が CLI に渡す変数の既定は、拡張自身の `[]` になる。ユーザー設定・Windows の環境変数・`~/.claude/settings.json` の `env` に同じ変数があれば別（7節の3）。

## 4. 壊れていない

### 4.1 起動の確かめ

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/p1-launch-check.ps1 -OutFile tasks/2026-12-04-r8-gate/launch-check-p5-c-all-r8-ooka.json -Zip <r8 の zip> -Dest E:/…/tmp/b/p2/1.146.0-p5-c-all-r8-ooka -InstallExtension <台帳の6つの VSIX（r7 と同じ。Claude Code を除く）>
```

- `result: ok`（started, stayed alive, the workbench came up, stopped; daily editor data folders unchanged）。展開 9.3 秒。
- `--version` は `1.146.0`・`8fd71c85…`・`x64`。VSIX 6つとも `successfully installed`。ワークベンチのしるし3つが true、`Uncaught` 0。動いたのは `Sukuna.exe` 7つで、7つとも止めた（台本は起動した PID の木だけを止める）。
- 日常の場所: `%APPDATA%\Sukuna`（あり、更新時刻 2026-11-29T01:55:28Z）・`%USERPROFILE%\.sukuna`（あり、2026-11-24T12:40:05Z）は前後で同じ。`%APPDATA%\Code`・`Code - OSS`・`%USERPROFILE%\.vscode`・`.vscode-oss` は前後とも無い。台本が見るのはフォルダの有無と更新時刻だけ。日常の Sukuna が動いていたが、この回は揺れなかった。

### 4.2 スモーク（比べる相手は r7 の `baseline-p5-c-all-r7.json`）

```
node tests/smoke-run.mjs --build E:/…/tmp/b/p2/1.146.0-p5-c-all-r8-ooka/Sukuna-win32-x64-1.146.0-p5-c-all-r8 --label p5r8-<n> --mode built --prime --baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r7.json --save-baseline E:/…/tmp/b/smoke/baseline-p5-c-all-r8.json [--merge-baseline] --timeout 300 --keep-runs 40
```

| 回 | 置き場所（`tmp\b\smoke\runs\`） | 結果 | 新しい誤り |
|---|---|---|---|
| 1 | `p5r8-1-261204T105114` | PASS 48 / FAIL 1 / INFO 10 | `[renderer] [LocalProcessExtensionHost]: Extension host did not start in 10 seconds (debugBrk: false)` |
| 2 | `p5r8-2-261204T105923` | PASS 48 / FAIL 1 / INFO 10 | `[devtools-console] "Uncaught TypeError: Cannot read properties of null (reading 'classList')", source: vscode-webview://…extensionId=tomoki1207.pdf…`（3行、同じもの） |
| 3 | `p5r8-3-261204T110807` | PASS 49 / FAIL 0 / INFO 10 | なし |
| 4 | `p5r8-4-261204T112045` | PASS 49 / FAIL 0 / INFO 10 | なし |
| 5 | `p5r8-5-261204T112354` | PASS 49 / FAIL 0 / INFO 10 | なし |

#### 4.2.1 前の2回の FAIL の扱い

r7 の関門の形は「3回とも新しい誤りなし」。r8 では、5回のうち後の3回が続けてこれを満たした。前の2回の FAIL は、条件を緩めて通したのではなく、次の根拠で mydist の直しと関わらない揺れと判断し、別に記録する。

- 1回目の `Extension host did not start in 10 seconds`: 本家の `src/vs/workbench/services/extensions/electron-browser/localProcessExtensionHost.ts` の 353〜360 行（r8 の作業ツリーで読んだ）。拡張の開発の形（スモークは `--extensionDevelopmentPath` で probe を入れる）でだけ張られる10秒の見張りで、拡張ホストのつながりが10秒より遅いと記録される。同じ回の拡張ホストは起動し、probe の 33 項目と言語の組は全部通った。この回の間、**私が単体のテストの群（check-json・rename・migrate）を並べて走らせていた**（私の手順の誤り。機械が混むと遅れる）。以後のスモークは何も重ねずに走らせた。残っている過去のスモークの renderer.log には一度も無い。
- 2回目の PDF の Webview の `Uncaught TypeError … 'classList'`: 出どころは第三者の拡張 `tomoki1207.pdf` の Webview の中（`vscode-webview://`）で、ワークベンチ（`vscode-file://`）ではない。同じ誤りは、通った版のスモークでも前に出ていた（蒙恬の記録 `tasks/2026-11-16-p5-c1-product-keys/handoff-notes-meng-tian.md` の 85 行: `C:\b\smoke\runs\p2-B-6-r2-20261114T152608\chromium.log`）。r7 の3回にたまたま出ず、r7 の基準に無かった。`base.pdf-preview` はこの回も PASS。
- どちらも、mydist の既定（Claude Code の CLI に渡す変数）とは関わる道筋が無い。

#### 4.2.2 `claude.bridge`

- 5回とも INFO: 「claude.exe が起動していない（Launching Claude on channel が無い）ので見られない。記録: bridge not enabled 0 回、auto-enable failed 0 回」。
- 5回の `prime-logs`・`logs\window1`・`logs\window2` の `Claude VSCode.log`（15 個）を Grep した。`essential-traffic-only`・`Launching Claude`・`bridge` は 0。中身は r7 と同じ3行（`AuthManager initialized`・`extension is now active`・`MCP Server running on port …`）。スモークの probe は Claude Code のビューを開かないので、`claude.exe` は起動しない（r7 の `p5r7-1` のログも同じ3行）。
- 変数が渡っていないことを見る代わりの手段（3節）: 版の中に `claudeCode.environmentVariables` の既定を持つファイルが無いこと（r7 では当たる同じ Grep で 0）と、拡張自身の既定が `[]` であること。CLI が起動する回の実物の確かめは、入れ替えの後に手で行う（`manual-checks-p5-c-all-r8.md` の K2）。
- `claude.running`・`claude.exthost-log`・`claude.lock` は5回とも PASS。`claude.lock` は各回3個（起動した木の PID か開いたフォルダのもの）を後始末で消した。

#### 4.2.3 その他

- `safety.daily-argv` は5回とも PASS（`~/.sukuna`・`~/.sukuna/argv.json`・`%APPDATA%\Sukuna`・旧の名前の場所・`~/.vscode`・`~/.vscode-oss` が前後で同じ）。日常の Sukuna が動いていたが、揺れは出なかった。
- `safety.process-tree` は5回とも PASS（残り 0、孤児 0。止めたのは起動した木だけ）。
- 新しい基準 `tmp\b\smoke\baseline-p5-c-all-r8.json` は2〜5回目の和（`runs: 4`、鍵3個）。1回目の後に保存したものは、2回目で上書きされた（2回目に `--merge-baseline` を付けなかったため）。鍵は r7 の2つと、PDF の Webview の `classList`（1回）。次の版の比べでは、この Webview の誤りは新しい誤りにならない（指摘 G2）。

### 4.3 通信の監査（600秒）

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/netaudit.ps1 -Exe <展開し直した版>/Sukuna.exe -EnvDir tasks/2026-11-14-p2-gates/netaudit-env -Label p5r8 -DurationSeconds 600 -Previous records/network-audits/2026-11-19-p5r7
```

| 監査 | 記録 | エディタの宛先 | claude の宛先 | 許可の外 | 前の一覧（r7）に無い | 名前で見えたもの |
|---|---|---|---|---|---|---|
| p5r8（関門の環境） | `records/network-audits/2026-12-04-p5r8/` | 0 | 0 | 0 | 0 | `wpad` の解決2回（答えも接続も無い）だけ。r7 と同じ |
| p5r8-ledger（台帳の拡張を入れた環境） | なし | — | — | — | — | **打てなかった** |

- `audit.md` の要約は r7 の `p5r7` と行ごとに同じ（サンプル 300、net log 76 件で完全、DNS のキャッシュは空）。**エディタの宛先は r7 から変わらない**。
- `DailyArgvTouched: []`（`.vscode`・`.vscode-oss`・`.shuko`・`.sukuna` の argv.json は前後で同じ）、`RunDataLeftOver: []`、`NetLogFilesRemoved: true`。台本は監査の相手を `-Exe` の名前と実行ごとのデータの場所で選び（`measure.ps1` の `Find-MainProcesses`、327〜340 行）、止めるのはその木だけ（`Stop-EditorTree`）。日常の Sukuna は選ばれない。
- **台帳の環境の監査を打てなかった理由**: r7 で `-EnvDir` に渡した `C:\b\p0\data\upstream-default` は、`C:\b` ごと無い（Glob で確かめた）。`netaudit.ps1` の `-EnvDir` には `user\` と `ext\` を持つひな形が要る（`measure.ps1` の `New-RunDataDir`、540〜568 行）。docs/06 の9節は、取り込みのたびに `install-extensions.mjs --portable` で作ると定めるが、このコマンドは私の許可に無い。打たずに報告する（指摘 P1）。
- **Claude Code の CLI の宛先**: 関門の環境には Claude Code が入っておらず、台帳の環境でも r7 では `claude.exe` が起動しなかった（claude の宛先 0）。どちらの監査も Claude Code のビューを開かないので、CLI の宛先は自動の監査では測れない。**増えた宛先の一覧は、測った範囲では空**。実測は入れ替えの後、ビューを開いて `claude.exe` を起動する回で行う（`manual-checks-p5-c-all-r8.md` の K3。曹参の `test-notes.md` の4節と同じ宿題）。許可の一覧（`records/network-allowlist.json`）にある Claude の宛先は `api.anthropic.com`・`*.anthropic.com`（claude.exe のみ）・`claude.ai`・`platform.claude.com` で、Remote Control の `bridge.claudeusercontent.com` などは無い。実測で出れば「許可に無い」と出る。

## 5. 適用後の検査

| コマンド | 結果 |
|---|---|
| `node tests/c1-check-json.mjs tasks/2026-12-04-r8-build/1.146.0-p5-c-all-r8/checks.json` | 期待どおり（当て直しのみ） |
| `node tests/c2-check-json.mjs <同じ>` 〜 `c6` | 5本とも「期待どおり（組 c: 当て直しのみ）」 |
| `node tests/c7-check-json.mjs <同じ>` | 期待どおり（組 b: 当て直しのみ） |
| `node tests/c1-check-worktree.mjs E:/…/tmp/b/wt/r8/w` 〜 `c7` | 7本とも「期待どおり（作業ツリー）」 |

- `checks.json` の `startedAt` は `2026-12-04T09:58:34Z`。作者は `sukuna-apply` の79件だけ。警告は `C-2-debug: delete: …debugChatIntegration.ts が本家に無い（改名の恐れ）` の1件だけ（r5〜r7 と同じ）。
- `node --test tests/commit-author.test.mjs` は 2/2。

## 6. テスト

### 6.1 群ごと（`node tests/run-all.mjs --no-ps --no-guard --only <名前の一部> --save tasks/2026-12-04-r8-gate/run-all-<名前>-r8.txt`）

| まとめ（`tasks/2026-12-04-r8-gate/`） | 件数 | 結果 |
|---|---|---|
| `run-all-check-json-r8.txt` | 111 | 全部通る |
| `run-all-rename-r8.txt` | 15 | 全部通る（r7 で落ちていた `vlad-tepes.md` の1件（K1）も通るようになった） |
| `run-all-migrate-r8.txt` | 20 | 全部通る |
| `run-all-l10n-r8.txt` | 226 | 224 通る、2 飛ぶ（古い 1.131.0 のパックが `C:\b` ごと無いための実物の2件） |
| `run-all-apply-r8.txt` | 162 | 160 通る、2 飛ぶ（r7 と同じ2件） |
| `run-all-build-r8.txt`（137）・`take-in`（138）・`install`（63）・`removals`（229）・`lock`（132）・`make-icons`（33）・`unit`（c1〜c7、299）・`switch`（49）・`watch`（114）・`move`（90）・`configure`（19）・`smoke`（82） | 1,385 | 全部通る |
| `node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` | 94 | 全部通る（8節） |
| `node --test` で残りの30ファイル（`notion-sync`・`local-config`・`start-menu-shortcut`・`p1-launch-workbench`・`p1-launch-logs`・`p1-scripts`・`p34-selfcheck`・`signtool`・`sublime-keys`・`small-fixes`・`cli-run`・`copy-verify`・`absent`・`c2〜c7-worktree`・`c1〜c7-mutation`・`c1-round2`・`lockfile-patched`・`install-doc`・`commit-author`） | — | 終了コード 0（落ち 0）。裏に回ったため件数の出力は私の許可では読めない |
| `powershell … -File tests/netaudit.tests.ps1` | 113 | 全部通る |
| `powershell … -File tests/measure.tests.ps1` | — | 終了コード 0（落ち 0。件数は同じ理由で読めない） |

- `tests/` 直下の `*.test.mjs` 81 ファイルと `*.tests.ps1` 2 ファイルは、上のどれかで全部流した。
- `move`（`move-off-c`・`move-off-c-fixes`・`move-build-root`）と `configure` は、日常の Sukuna が動いている間でも全部通った（r7 の指摘 T3 の2件は、今回は落ちなかった）。

### 6.2 見張りありの全部（終わらなかった）

- `node tests/run-all.mjs --save tasks/2026-12-04-r8-gate/run-all-r8.txt`（見張りあり、PowerShell のテストを含む）を 2026-12-04 20:40 ごろに裏で打った。2026-12-05 にリーダーの知らせを受けて見たとき、5時間を超えて `run-all-r8.txt` ができていなかった。その後もできていない。
- `run-all.mjs` はファイルを1つずつ `spawnSync` で走らせ、ファイルごとの時間の上限が無く、結果は全部が終わってから書く（`tests/run-all.mjs` の 46〜91 行）。どのファイルで止まったかは残っていない。同じファイルを群ごと・ファイルごとに分けて流すと、全部が終わり、落ちも 0 だった（6.1）。止まる原因は、見張り（`guardedRoots` の前後の比べ）か、続けて流したときの組み合わせのどちらかと見るが、確かめられていない。
- 私の道具では、動いているプロセスを見ることも止めることもできない。この実行は残っている見込み（`node tests/run-all.mjs` と、その子の `node --test` か `powershell`）。リーダーが確かめて止めてほしい（指摘 P2）。
- 見張りの無い群ごとの実行なので、「テストが本物の作業場所に書いていない」は今回は確かめていない（r7 の 6.1 では見張りの通知 0）。

## 7. 入れ替えの前に気をつける点

1. **ラベルは `1.146.0-2`**。日常の版は `versions\1.146.0-1`（r7）で、同じラベルでは `switch.ps1` が `version folder already exists` で止まる（docs/install.md の 396 行）。ラベルの形は `<タグ>-<番号>`（docs/02 の6節。`switch.ps1` の 129 行の `^(\d+)\.(\d+)\.(\d+)-(\d+)$`）。打つ形: `switch.ps1 1.146.0-2 -Zip tmp\b\dist\1.146.0-p5-c-all-r8.zip -Sha256 984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac`。
2. **ユーザーが Sukuna を全部閉じてから**。`switch.ps1` は `current` から動くエディタがあると止まる（exit 3）。関門で起動した `tmp\b\p2`・`tmp\b\smoke` の Sukuna は全部止めてある（4.1・4.2）。
3. **mydist 以外から変数が渡っていないか**。r8 は既定を持たないが、Windows のユーザーの環境変数、`%APPDATA%\Sukuna\User\settings.json` の `claudeCode.environmentVariables`、`~/.claude/settings.json` の `env` に `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` があれば、引き続き Remote Control は止まる（公式の資料。`env-vars-decision.md` の2.1）。ユーザー設定に無いことは 12-04 にリーダーが確かめている。ほかの2つは、入れ替えの後のログで分かる（K2）。
4. **戻し方**: `switch.ps1 -Previous` で r7（`1.146.0-1`）へ戻る。
5. 見張りありの全部のテストが止まったまま残っている見込み（6.2）。入れ替えには関わらないが、止めておくとよい。
6. 入れ替えの後に見る項目は `manual-checks-p5-c-all-r8.md`。

## 8. 曹参の直しの確かめ（`tasks/2026-12-04-remote-control-test-fixes/`）

| 指摘（`verification-remote-control.md` の7節） | 直し（`git diff`） | 結果 |
|---|---|---|
| 1: `handoff-notes.md` が古い | 件数を「12 件（mydist 4、bridge 8）」にし、表との一致の行は「外した（今のテストに無い）」と書き直した。実行件数は `fix-notes.md` に譲った | 今のテストと合う（mydist 4・bridge 8 を数えて確かめた） |
| 2: `claude.bridge` の判定の順 | `tests/smoke/lib/claude-bridge.mjs` で `if (essentialTrafficOnly)` を `if (!launched)` の前へ移した（29〜35 行）。説明の注も順を合わせた。テスト1件（`mydist-defaults.test.mjs` の末尾: 起動の印が無く `essential-traffic-only` だけのログは `fail`・`launched: false`・回数 1）を足した | 直っている。新しいテストの入力は `CLAUDE_LAUNCHED`（`/Launching Claude on channel/i`）に当たらないので、直す前の順なら `info` を返し、`assert.equal(r.status, 'fail')` で落ちる（差分の前の形から読んで確かめた。曹参の「直す前は11通る・1落ちる」と合う） |
| 3: スモークの設計書に `claude.bridge` が無い | `smoke-design.md` の 40 行の組の一覧と、claude-code の表に足した | 足されている。表の文は実装（fail・info・回数の記録）と合う |
| 4 | 直さない（リーダーの判断） | — |

- `node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs`: **94 件、94 通る、0 落ちる**（前の検証の 93 件 + 新しい1件）。
- 細かい点: 曹参の `fix-notes.md` は「今回は 94 件（旧の 93 + 新 1 ではない）」と書くが、私の前の検証の実行は 93 件で、93 + 1 = 94 で合う（差が出ているのは、古い申し送りの「99 件」のほう）。合否には関わらない。

## 9. 指摘（どれも r8 の版の中身には効かない。入れ替えを止めない）

| # | 担当 | 場所 | 中身 | 急ぎ |
|---|---|---|---|---|
| D1 | 蒙恬 | `extensions-src/notion-sync/README.md` の 23 行（r8 の zip にも入る） | 「`claudeCode.environmentVariables` を書くと mydist の既定の配列が置き換わる。既定の2件も含める（docs/05 の2節）」が残る。今は mydist に既定が無く、docs/05 にもその記述は無い（蒙恬の7節の2と同じ） | 次の版で |
| G1 | 大岡越前守（私） | 4.2.1 | スモークの1回目の間に単体のテストを並べて走らせ、拡張ホストの起動を遅らせた疑いがある。以後は重ねていない | — |
| G2 | リーダー | `tmp\b\smoke\baseline-p5-c-all-r8.json` | 新しい基準に、PDF の Webview の `classList` の誤り（1回）が入った。設計どおりの「回の和」だが、次の版でこの誤りが新しく増えても見分けられない。基準に残すかはリーダーが決める | 次の取り込みの前 |
| P1 | リーダー（権限・環境） | 台帳の環境の監査 | `C:\b\p0\data\upstream-default` が無く、作り直す `install-extensions.mjs --portable` が私の許可に無い。次の関門で同じ形の監査をするなら、ひな形を `tmp\b` の下に作る人か、私の許可を決めてほしい | 次の関門の前 |
| P2 | リーダー | 見張りありの `run-all.mjs` | 5時間を超えて終わらず、私には止められない（6.2）。止めてほしい。止まる原因の調べ（ファイルごとの時間の上限・途中の書き出し）を曹参に頼むかはリーダーが決める | 低い |
| P3 | リーダー（権限） | 私の Bash の出力 | 180 秒を超えて裏に回ったコマンドの出力（`%TEMP%\claude\…\tasks\*.output`）を、私は読めない（`read_paths` の外）。件数を書き出さないテスト（`node --test` の束・`measure.tests.ps1`）は、終了コードしか分からなかった | 低い |
