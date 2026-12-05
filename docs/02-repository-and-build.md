# 02 リポジトリの構成とビルド

## 1. 方式

本家を fork しない。本家の固定タグに、自前の変更を毎回当て直してビルドする、小さなビルドリポジトリを持つ。

- 自前の変更は「削除の単位」（[03](03-removal-design.md)）、少数のパッチ、product.json の上書き、自前の組み込み拡張、台帳として持つ。本家の履歴は持たない。
- 取り込みは `upstream.json` のタグを書き換え、当て直す作業になる。見送りも巻き戻しも、この1か所で表せる。
- 採らなかった方式: microsoft/vscode の fork ブランチに本家をマージする方式（本家の全履歴を抱え、数週間分の衝突が1塊になる）。VSCodium のビルドリポジトリを土台にする方式（調査時点で VSCodium は 1.143 系、本家は 1.146.0 で、その遅れがセキュリティ修正の遅れになる。スクリプトが Bash 前提）[一次] https://github.com/VSCodium/vscodium 。VSCodium のパッチは参考にし、写すときは MIT の表示を残す [一次] https://raw.githubusercontent.com/VSCodium/vscodium/master/LICENSE 。

## 2. フォルダの構成

`<editor>` は applicationName（`sukuna`。2026-11-18 に仮の `shuko` から改名）。

```
<editor>/                         ビルドリポジトリ（このリポジトリ）
  docs/                           この設計資料
  upstream.json                   本家のタグとコミット SHA。取り込み＝ここの書き換え
  product.overlay.json            product.json への上書き（3節）
  removals/                       削除の単位（03 の3節）
    A-1-copilot-extension/
      unit.json                   意図・段階・有効/無効・消すパス・宣言的な編集・検査
      edits.patch                 残るファイルへの変更（無ければ置かない）
      README.md                   何を消し、何が残るか、壊れたときの症状
    ...
  patches/                        削除以外の変更（ブランド、テレメトリの差し替えは B-1 の単位に入れる）
    20-product-configuration-defaults.patch   sukunaConfigurationDefaults を既定として登録する（3節）
    30-proxy-direct-without-settings.patch    WPAD の通信を止める
  assets/                         アイコンなど、作業ツリーに写すファイル（ブランド）
  builtin/
    keep.json                     残す組み込み拡張の一覧（理由つき）
  extensions-src/
    mydist/                       自前の組み込み拡張（宣言だけ。04 の6節）
    notion-sync/                  自前の組み込み拡張（05）。ここでビルドして dist/ を作る
    recent-projects/              自前の組み込み拡張（04 の9節。2026-12-05）。ここでビルドして dist/ を作る
    language-pack-ja/             自前の組み込みの日本語パック（04 の7節。2026-11-17）
  extensions.lock.json            同梱する第三者の拡張の台帳（04）
  scripts/                        Node.js（.mjs）と PowerShell（.ps1）
    prepare.mjs                   作業ツリーの用意
    apply.mjs                     上書き・削除の単位・パッチの適用と、適用後の検査
    build.mjs                     依存の導入・型検査・パッケージ化・後処理・zip
    take-in.mjs                   取り込みの一連（06）
    adopt.mjs                     判定を見て採ると決めた版の確定（取り込みのブランチを main へ、タグ）
    convert-sublime-keys.mjs      Sublime のキーの一度だけの変換（04 の6.2）
    make-icons.mjs                assets/ の PNG・ICO・SVG を書き出す（意匠は Claude と VS Code の合成の A。2026-11-17 の裁定）
    copy-icon-sources.mjs         アイコンの元の絵を icon-src/ へ写す（出どころと SHA-256 を SOURCES.json に記録）
    icon-src/                     アイコンの元の絵の写し（assets/ の外に置き、作業ツリーへ写さない）
    l10n-ja.mjs                   日本語パックの取得・文言の表・訳の追加・束の組み立て・数え（04 の7節）
    lock-fetch.mjs / lock-verify.mjs / install-extensions.mjs   台帳（04）
    switch.ps1                    版の切り替え（6節）
    configure.ps1                 PC ごとの設定ファイル local.json の作成・変更（6.1）
    lib/local-config.mjs / lib/local-config.ps1   local.json を読む共通の部品（6.1）
    measure.ps1 / netaudit.ps1    計測と通信の監査（07）
    lib/read-secret.ps1           DPAPI で保護したトークンの読み出し（06）
  tools/watch/                    更新の検知（06）
  TAKE-IN.md                      取り込みのとき claude -p に渡す規約（06）
  records/
    builds/<label>.json           ビルドの記録（7節）
    take-in/<label>/              取り込みの結果と判定
    measurements/<date>-<label>/  計測の記録
  .gitignore                      作業ツリー・キャッシュ・zip・秘密を外す
```

ビルドの作業場所と一時のファイルは C: に置かない。既定はリポジトリの `tmp\b\`（`.gitignore` 済み。`local.json` の `buildRoot` で変えられる。6.1）。2026-11-15 のユーザーの裁定（`docs/user-decisions.md` の「C: に置かない」「ビルドの置き場所と Phase 0 の残り」）。パスに空白と ASCII 以外の文字を入れない（本家の手順の条件）[一次] https://github.com/microsoft/vscode/wiki/How-to-Contribute 。この PC は長いパス（`LongPathsEnabled`）が無効なので、260 文字を超えないように、`tmp\b` の下の名前を短く保つ（`C:\b` より 41 文字長い。ビルドの木は 233 文字まで。スモークと「消えている」の検査の実行のフォルダの名前は短くする。`tasks/2026-11-15-move-off-c/`）。

```
<repo>\tmp\b\vscode\                 本家の常設 clone（fetch だけする）
<repo>\tmp\b\wt\<tag>\               タグごとの作業ツリー（git worktree。使い捨て）
<repo>\tmp\b\wt\VSCode-win32-x64\    gulp の出力（作業ツリーの親の直下）
<repo>\tmp\b\cache\vsix\             台帳の VSIX のキャッシュ
<repo>\tmp\b\cache\...               pnpm の store・キャッシュ、npm のキャッシュ、Electron などの道具のキャッシュ（ビルドの子の環境だけで向ける）
<repo>\tmp\b\tmp\                    ビルドの子の TEMP・TMP
<repo>\tmp\b\dist\                   zip の置き場
<repo>\tmp\b\smoke\                  スモークの実行と基準
```

- ビルドの子の環境（`scripts/build.mjs` の `childEnv`、`scripts/lib/build-env.mjs`）は、`TEMP`・`TMP` を `<buildRoot>\tmp` に、pnpm の store とキャッシュ（`pnpm_config_store_dir`・`pnpm_config_cache_dir`）と npm のキャッシュ（`npm_config_cache`）を `<buildRoot>\cache\...` に向ける。依存の導入・型検査・パッケージ化の手順だけは `LOCALAPPDATA` も `<buildRoot>\cache\localappdata` に向ける（Electron のキャッシュと node-gyp のヘッダーは `LOCALAPPDATA` を決め打ちで見るため）。利用者の全体の設定（`~/.npmrc`・環境変数）は変えない。
- テストの子の `TEMP`・`TMP` も `<repo>\tmp\` の下に向ける（`tests/run-all.mjs`）。
- エージェントは `tmp/` の下を探さない（`CLAUDE.md`）。

## 3. product.json の上書き

`product.overlay.json` は `set`（値を入れる・置き換える）、`remove`（キーを消す。本家に無ければ警告）、`removeIfPresent`（本家が足したら外す。無ければ何もせず、あれば消して警告）の3つを持つ（2026-11-14、`tasks/2026-11-13-p2-apply/doc-corrections.md` の2）。`apply.mjs` が作業ツリーの `product.json` に当てる。

1.146.0 の OSS の product.json には `extensionsGallery`・`aiConfig`・`ariaKey`（テレメトリの鍵）・`updateUrl`・`extensionEnabledApiProposals` が無い [一次] https://raw.githubusercontent.com/microsoft/vscode/1.146.0/product.json 。これらは足さない。

| キー | 扱い | 値（仮） | 理由 |
|---|---|---|---|
| nameShort / nameLong | set | `Sukuna` | ブランド。本家と並べて計測するため、データの置き場所も分ける |
| applicationName | set | `sukuna` | CLI の名前など |
| dataFolderName / sharedDataFolderName | set | `.sukuna` / `.sukuna-shared` | 本家（`.vscode-oss`）と分ける |
| urlProtocol | set | `sukuna` | 本家の `code-oss` と分ける。Claude Code の URI ハンドラ（`vscode://anthropic.claude-code/open`）との関係は [08](08-risks-and-open-items.md) のリスク |
| win32MutexName、win32DirName、win32NameVersion、win32RegValueName、win32AppUserModelId、win32ShellNameShort | set | `sukuna`、`Sukuna`、`Sukuna`、`Sukuna`、`Sukuna.Editor`、`&Sukuna` | 本家・Code - OSS と衝突させない |
| win32x64AppId、win32x64UserAppId（arm64 も） | set | 新しく作った GUID | 同上。インストーラーは作らないが、値は本家と分ける |
| licenseName / licenseUrl / licenseFileName | 残す | — | MIT の表示 |
| reportIssueUrl | remove（B-3 の `productRemove` で消す。単位と時期をそろえるため） | — | 課題報告を消す（B-3） |
| sukunaConfigurationDefaults | set | `{"extensions.allowed": {"*": false, <台帳の ID>: true, ...}, "telemetry.telemetryLevel": "off", "update.mode": "none", "workbench.enableExperiments": false, "extensions.autoUpdate": "off", "extensions.autoCheckUpdates": false}` | application スコープの設定の既定。拡張の `configurationDefaults` では既定にできないので、`patches/` の小さなパッチ（`src/vs/platform/configuration/common/configurationRegistry.ts` の登録の直後で、このキーを既定として登録する）で読む（2026-11-13 リーダーの判断。`tasks/2026-11-13-p1-ledger-mydist-decisions/app-scope-options.md` の案B-2）。`extensions.allowed` の ID が台帳と合っているかを単体テストで照合する |
| enableTelemetry、aiConfig、updateUrl、tasConfig、extensionsGallery、emergencyAlertUrl、profileTemplatesUrl、appCenter、settingsSearchUrl、npsSurveyUrl、mcpGallery | 本家が足したら remove（`removeIfPresent`） | — | 1.146.0 の OSS の product.json には無く、無いことでテレメトリ・更新の確認・実験・ギャラリーが働かない。本家が足したら `apply.mjs` が外して警告する |
| server*、tunnel*、win32Tunnel* | remove（C-3） | — | リモートを消すとき。先に消すと参照するコードが値を見失う |
| builtInExtensions | set（A-3） | `[]` | js-debug 系3件（GitHub から取得される）を入れない。1.146.0 は `extensionsGallery` が無いので、取得元は GitHub [一次] `build/lib/builtInExtensions.ts`（`sources/research-vscode-source.md` の3節） |
| defaultChatAgent、trustedExtensionAuthAccess、builtInExtensionsEnabledWithAutoUpdates、sessionsWindowAllowedExtensions、voiceWsUrl、agentsTelemetryAppName、chatParticipantRegistry、agentSdks、dictationRuntime、copilotVersions | remove（C-1。後の4つは 0-5 の棚卸しで `main.vscode-cdn.net` への通信の元と見たもの `records/phase0/network-inventory.md`） | — | AI を消すとき。C-1 より前に消すと、残っている AI のコードが値を見失って起動時のエラーになる恐れがある（推定） |
| onboardingKeymaps / onboardingThemes | remove（B-2） | — | 歓迎画面を消すとき |
| tasConfig | remove（B-2。1.146.0 の product.json にあれば） | — | 実験の設定の取得（`default.exp-tas.com`）を止める（0-5 の棚卸し） |
| emergencyAlertUrl、profileTemplatesUrl | remove（B-6。1.146.0 の product.json にあれば） | — | `main.vscode-cdn.net` への通信（AI 以外の分）を止める（0-5 の棚卸し） |
| webviewContentExternalBaseUrlTemplate | 残す | — | Webview の読み込みに関わるキー（推定）。Claude Code のパネルは Webview（manifest の `views` が `webview`）なので触らない。外向き通信の棚卸しで宛先を確かめる |

`apply.mjs` は、`remove` に挙げたキーが本家に無くなっていたら警告を出す（本家の改名を見つけるため）。

## 4. ビルドの流れ

`scripts/build.mjs <tag>` が次を順に行い、どこで止まったかを `records/builds/<label>.json` に書く。

1. 作業ツリーの用意（`prepare.mjs`）: 常設の clone で `git fetch --tags`、`git worktree add <buildRoot>\wt\<tag> <tag>`。`upstream.json` の SHA と一致するかを確かめる。
2. 適用（`apply.mjs`）: product.json の上書き → 削除の単位を番号の順に（[03](03-removal-design.md) の5節） → `patches/` → `assets/` の写し → 自前の組み込み拡張を `extensions/mydist`・`extensions/notion-sync`・`extensions/recent-projects`・`extensions/language-pack-ja` に写す。単位ごとに、作業ツリーで `ops` と `edits` の2つのコミットにする（戻す・調べるときの区切り。[03](03-removal-design.md) の5.1）。
3. 適用後の検査: [03](03-removal-design.md) の6節と [06](06-update-watch-and-take-in.md) の4節。結果は `records/take-in/<label>/checks.json`。
4. 依存の導入: 本家のタグの手順に従う。1.146.0 は pnpm 12.16.0（`packageManager`）で、Phase 1 で確かめた（How-to-Contribute の wiki はまだ `npm install` と書く）。消した拡張の分だけロックファイルが変わる。ロックファイルはパッチにせず、ここで作り直し、差分を記録に残す（[03](03-removal-design.md) の5.4）。
5. 型検査: `typecheck-client`（Phase 1 で選んだ。1.146.0 で約 20 秒）。コードを消したあとの参照の残りは、ここで見つかる。
   - 型検査とパッケージ化の子のプロセスには、`BUILD_SOURCEVERSION=<作業ツリーの HEAD の40桁>` を渡す（リーダーの判断 2026-11-14）。作業ツリーの `.git` はファイル（`gitdir: ...`）なので、本家の `build/lib/git.ts` は HEAD を読めず、渡さないと出力の product.json に `commit` が入らない。`commit` が無いと、エディタは自分をビルド済みと見なさず（`isBuilt`）、`node_modules.asar` を使わずにターミナル（xterm）が読めず、言語パックも使われない（`tasks/2026-11-14-p1-smoke-built/`）。本家の commit は `upstream.json` と記録に別に残る。記録の `sourceVersion` に渡した値を書く。
6. パッケージ化: `pnpm run gulp vscode-win32-x64-min`（1.146.0 は pnpm 12.16.0 だけで動く。npm は preinstall が止める）。gulp は npm 経由で動かす（"Run gulp via npm to avoid potential out of memory issues"）[一次] https://github.com/microsoft/vscode/wiki/How-to-Contribute 。タスク名と出力先（作業ツリーの親の直下の `VSCode-win32-x64`）は 1.146.0 の `build/gulpfile.vscode.ts` で確かめた [一次] `sources/research-vscode-source.md` の4節。
7. 後処理: 出力の `resources/app/extensions` に、消した拡張のフォルダが残っていないこと、`builtin/keep.json` の拡張がそろっていることを確かめる。出力の product.json の `commit` が40桁で、渡した `BUILD_SOURCEVERSION` と一致することを確かめる（違えば止める）。LICENSE と ThirdPartyNotices を残す。本家 1.146 系の公式の zip は `resources\app\` を commit の先頭10桁のフォルダの下に置く（`<展開先>\69047191fc\resources\app\`）。これは product.json に `win32VersionedUpdate` があるときだけで、OSS の product.json には無いので、自分のビルドは直下に置く（Phase 1 で確かめた。`build/lib/util.ts` の `getVersionedResourcesFolder`）。後処理と `switch.ps1` はどちらの形でも読む。
8. zip: 本家の gulp には zip を作るタスクが見当たらない。`C:\Windows\System32\tar.exe`（bsdtar。PATH の先頭の Git の GNU tar は zip を作れないのでフルパスで呼ぶ）で作る（2026-11-14 に試して作れた）。bsdtar には名前の置き換え（`-s`）が無いので、出力を改名せず、`<dist>\.stage-<label>\Sukuna-win32-x64-<label>` のジャンクションを `tar -H` で包む。zip の SHA-256 を記録する（`tasks/2026-11-13-p2-build-switch/doc-corrections.md` の1）。
   - 版の commit（当てた後の作業ツリーの HEAD）に、常設の clone の枝 `builds/<label>` を付ける（`--no-branch` で付けない）。版のソースを後で取り出すため（作業ツリーをタグに戻して当て直すと、枝の無い commit は git の gc で消える）。結果は記録の `branch` に書く。
   - やり直すとき: 当てた後の作業ツリーは `prepare.mjs` が拒むので、`build.mjs --fresh`（作り直す）か `--from <手順>`（途中から）を使う。子のプロセスには `ELECTRON_RUN_AS_NODE`・`ELECTRON_NO_ATTACH_CONSOLE`・`VSCODE_*` を渡さない。

### 4.1 自前の組み込み拡張の入れ方

- `mydist` はコードを持たない（`main` なし）。`extensions/mydist/package.json` を置くだけで、`build/lib/extensions.ts` が `extensions/*/package.json` を走査して同梱する見込み [一次] `sources/research-vscode-source.md` の3節（同梱されるかは Phase 2 で確かめる）。
- `notion-sync` はコードを持つ。本家のコンパイルの一覧（`build/gulpfile.extensions.ts` の `compilations`）に足すと本家のファイルへのパッチが増えるので、**ビルドリポジトリ側で先にビルドして `dist/extension.js` にまとめ、できあがったものを写す**。依存は MIT などの許諾の緩いものに限り、表示を残す。バンドルに入れる依存も `package.json` では `devDependencies` に書く。`dependencies` に書くと、本家の gulp（`build/lib/extensions.ts` の `fromLocalNormal`）が「本番の依存がある」として止める（1.146.0 で確かめた。2026-11-14）。
- `recent-projects` もコードを持つので、notion-sync と同じく先にビルドして写す。`dist/` は2つに分ける: どの窓でも読まれる入口 `dist/extension.js`（小さく保つ）と、画面を出すときにだけ読む `dist/panel.js`。依存は無い（[04](04-bundled-extensions.md) の9節）。

## 5. Windows のビルド環境

本家の手順 [一次] https://github.com/microsoft/vscode/wiki/How-to-Contribute に従う。版はタグの時点の wiki と `.nvmrc` で確かめる。

| 要るもの | 中身 |
|---|---|
| Git | 本家の clone と worktree |
| Node.js | タグの `.nvmrc` の版（1.146.0 は 24.22.1。2026-11-14 に入れて確かめた）。x64。winget で入れるときは `--version` を付け、`winget pin add --id OpenJS.NodeJS.LTS -e` で 26 系に上がらないよう止める（26 系には corepack が無く、本家の準備の台本も止まる）。手順は [build-env-setup](build-env-setup.md) |
| Python | node-gyp 用。setuptools を入れる |
| C/C++ | Visual Studio 2026 Build Tools。wiki の例: `winget install --id Microsoft.VisualStudio.BuildTools -e --source winget --override "--add Microsoft.VisualStudio.Component.Windows11SDK.26100 --add Microsoft.VisualStudio.Workload.VCTools --add Microsoft.VisualStudio.Component.VC.Runtimes.x86.x64.Spectre --add Microsoft.VisualStudio.Component.VC.ATL.Spectre --add Microsoft.VisualStudio.Component.VC.ATLMFC.Spectre"`。"Do not pick the option to install Windows Build Tools" |
| 署名の道具 `signtool.exe` | 1.146.0 のパッケージ化（`build/gulpfile.vscode.ts` の `patchWin32DependenciesTask`）が PATH から呼ぶ。無いとタスクが落ちる。上の Build Tools の Windows 11 SDK に入る（`C:\Program Files (x86)\Windows Kits\10\bin\<版>\x64\`）。`build.mjs` が子のプロセスの PATH に足す（2026-11-14、`tasks/2026-11-14-build-env-research/`） |
| パッケージマネージャー | タグの `package.json` の `packageManager`（1.146.0 は pnpm 12.16.0）。`npm install -g pnpm@<版>` で入れる |
| Smart App Control | **オフにする**（裁定 2026-11-14）。オンだと、自分でビルドした署名の無い `.node`（`winregistry.node`・`keymapping.node` など）の読み込みが止められ、止めたものを通す道は無い。ビルドの途中でも `bufferutil.node` が止められた。`check-env.ps1` が状態を `smartAppControl` に出す（`missing` には入れない）。調べ: `tasks/2026-11-14-sac-override-research/sac-override.md` |
| Claude Code の CLI | 取り込みの判定（`claude -p`） |

- Electron の版はルートの package.json の `nativeBuild.target` で決まる（1.146.0 は 43.8.6）。Electron は本家のタグに付いてくるので、別に上げない。取得物は `build/checksums/electron.txt` で照合される [一次] `sources/research-vscode-source.md` の2節。 1.145 系までは `.npmrc` の `target` にある（`tasks/2026-11-13-p2-apply/doc-corrections.md` の5）。`apply.mjs` はどちらからでも読む。
- 所要時間・ディスク・ピークのメモリの公式の値は見つからなかった。Phase 1 の実測（1.146.0 に A-1 を当てた版、キャッシュが温まった状態）: 作業ツリーの用意から zip まで約 6.8 分（導入 164 秒、型検査 19 秒、パッケージ化 157 秒、zip 36 秒など）、C: の空きの減り 2.3 GB、作業ツリー 4.5 GB、出力 1.18 GB、zip 0.38 GB。キャッシュが冷えた状態の導入は 278 秒、pnpm の store は 3.5 GB（`tasks/2026-11-14-p1-build-a1/build-log.md`、`tasks/2026-11-13-p1-build-upstream/build-log.md`）。
- 失敗したときは、本家の案内どおり `git clean -xfd` してから入れ直す。node-gyp のキャッシュ（`%USERPROFILE%\AppData\Local\node-gyp`）を消すことも案内されている。

## 6. 配布の形（版ごとのフォルダと切り替え）

裁定: zip を版ごとのフォルダに展開し、参照先を切り替える。前の版へすぐ戻せる。版のフォルダの場所は設定で変えられるようにする（6.1）。

下の図は既定の場所（`<installRoot>` = `%LOCALAPPDATA%\Programs\Sukuna`）のとき。

```
<installRoot>\
  versions\1.146.0-1\            zip を展開したもの（版のラベル = 本家のタグ-ビルドの番号）
  versions\1.147.0-1\
  current  →  versions\1.147.0-1  ジャンクション
  history.txt                    切り替えの履歴。1行 `<ISO 8601>\t<前のラベルか ->\t<後のラベル>`（パスは書かない）
  backups\<日時>\                切り替えの前に取ったユーザー設定の写し
```

- スタートメニューのショートカットと PATH は `current` を指す。CLI は `current\bin\<applicationName>.cmd`、実行ファイルは `<nameShort>.exe`（1.146.0 の `build/gulpfile.vscode.ts`）。ユーザーのデータは `%APPDATA%\<nameShort>`（`VSCODE_APPDATA` があればその下。`src/vs/platform/environment/node/userDataPath.ts`）。
- `switch.ps1 <label>` は次の順に動く。
  0. 切り替え先の版が、台帳の拡張の `engines.vscode` を満たすかを確かめる。満たさなければ止まる（終了コード4）。最後に更新の検知が成功した日時を表示し、3日より古ければ警告する（止めない。[06](06-update-watch-and-take-in.md) の2.3）。
  1. `current` の版のプロセスが動いていたら止まる（閉じてから実行するよう促す）。
  2. ユーザーのデータ（`settings.json`、`keybindings.json`、`snippets`、`tasks.json`、`globalStorage\state.vscdb`）を `backups\<日時>\` に写す。
  3. `current` のジャンクションを付け替え、`history.txt` に書く。
- **戻し方**: `switch.ps1 <前のラベル>`。`switch.ps1 -Previous` で、`history.txt` を後ろから見て、今の版へ切り替えた最初の行の「前」へ戻す（2回続けると2つの版を行き来する）。新しい版がユーザーのデータを書き換えていて前の版で不具合が出たときは、`backups\` から戻す。
- 版のフォルダは `keepVersions`（既定3。6.1）の数だけ残す。それより古いものは、`switch.ps1` が一覧を出し、ユーザーが消す。
- ユーザーのデータの置き場所は、product.json の `nameShort`・`dataFolderName` から決まる（推定: `%APPDATA%\Sukuna\User`、拡張は `%USERPROFILE%\.sukuna\extensions`）。版のフォルダとは別なので、切り替えても設定と拡張はそのまま。Phase 1 で実際の場所を確かめて、この節を直す。
- 署名はしない。手元でビルドしたものにはダウンロードの印が付かないので、SmartScreen は出にくい（推定）。SmartScreen とは別に、Smart App Control がオンだと署名の無いネイティブのファイルの読み込みが止められる。そのため Smart App Control はオフにする（5節の表。裁定 2026-11-14）。
- 別案: ポータブルモード（実行ファイルの隣の `data` フォルダ）。OSS のビルドでも Windows で効く見込み（1.146.0 の `src/bootstrap-node.ts` の読み。実機は未確認）。ただし版ごとにデータが分かれ、切り替えのたびに写す必要が出るので採らない。

### 6.1 場所の設定（PC ごとの設定ファイル `local.json`）

裁定: 版のフォルダの場所は設定で変えられるようにする。既定値の扱いは設計で決める。

**置き場所**: `%LOCALAPPDATA%\Sukuna\local.json`。この1つのパスだけを固定にし、中身で場所を変える。

- PC ごとに違う値なので、ビルドリポジトリには置かない。
- エディタの外の道具（切り替え、取り込み、更新の検知）が、エディタを起動する前に読む。Notion で同期される `settings.json` にも置かない（ほかの PC の値で上書きされるため）。
- `%LOCALAPPDATA%` はユーザーごとの場所で、管理者の権限が要らない。

**中身と既定値**: 下の JSON は記入の例。`builderRepo` の値は例で、既定値は無い（表を参照）。

```json
{
  "installRoot": "%LOCALAPPDATA%\\Programs\\Sukuna",
  "keepVersions": 3,
  "builderRepo": "E:\\develop\\sukuna",
  "buildRoot": "E:\\develop\\sukuna\\tmp\\b"
}
```

| キー | 意味 | 既定値 |
|---|---|---|
| `installRoot` | 版のフォルダ（`versions\`・`current`・`history.txt`・`backups\`）を置く場所 | `%LOCALAPPDATA%\Programs\Sukuna` |
| `keepVersions` | 残す版のフォルダの数 | `3` |
| `builderRepo` | ビルドリポジトリの場所（台帳 `extensions.lock.json` やスクリプトを読むため） | 既定なし。`configure.ps1` を実行したリポジトリの場所を書く |
| `buildRoot` | ビルドの作業場所（本家の clone、作業ツリー、キャッシュ、zip。2節） | `<ビルドリポジトリ>\tmp\b`（2026-11-15 まで `C:\b`） |

- 値の中の `%NAME%` は、読むときに環境変数で展開する。
- ファイルやキーが無ければ既定値を使う。JSON として読めない、型が違う、などのときは止めてエラーを出す（推測で既定値に戻さない）。
- 1回だけ別の場所を使いたいときは、各道具のオプション（例 `-InstallRoot`）で上書きできる。優先の順は「オプション → `local.json` → 既定値」。
- 更新の検知の状態とトークンの置き場所（`%LOCALAPPDATA%\Sukuna\watch\`。[06](06-update-watch-and-take-in.md) の2節）は設定にしない。秘密の置き場所を1つに決めておくため。
- `local.json` は Notion で同期しない。

**読む道具**: どれも共通の部品（`scripts/lib/local-config.mjs` と `scripts/lib/local-config.ps1`。既定値と展開の規則を1か所に持つ）を通して読む。

| 道具 | 使うキー | 何に使うか |
|---|---|---|
| `switch.ps1` | `installRoot`、`keepVersions` | 切り替え、戻し、古い版の一覧 |
| `take-in.mjs`・`adopt.mjs` | `installRoot`、`buildRoot`、`builderRepo` | 新しい版を `<installRoot>\versions\<label>` に展開する。作業ツリーを作る |
| `prepare.mjs`・`build.mjs` | `buildRoot` | 本家の clone、作業ツリー、zip の場所 |
| `install-extensions.mjs` | `installRoot`、`buildRoot` | `current\bin` の CLI で拡張を入れる。VSIX のキャッシュ |
| `measure.ps1`・`netaudit.ps1` | `installRoot` | 今の版の実行ファイルを見つける |
| `tools/watch/watch.mjs` | `builderRepo`、`installRoot` | 台帳の版と比べる。ToDo に「今の版」（`current` の指す版）を書く |
| `tools/watch/register-task.ps1` | `builderRepo` | タスクスケジューラに登録する `watch.mjs` のパス |

**場所を変える**: `configure.ps1 -InstallRoot <新しい場所>`。

1. エディタが動いていたら止まる。
2. 新しい場所が、ローカルの NTFS のボリュームかを確かめる（ジャンクションを作るため）。
3. `versions\`・`history.txt`・`backups\` を新しい場所へ移す。`-NoMove` を付けたときは移さず、新しい場所で空から始める。
4. `current` のジャンクションを新しい場所に作り直す（ジャンクションは絶対パスを指すので、移すだけでは切れる）。
5. スタートメニューのショートカットとユーザーの PATH を新しい `current` に向け直す。
6. 最後に `local.json` を書き換える。途中で失敗したら、`local.json` は前のまま残す。

初めて使うときは、`configure.ps1` を引数なしで実行すると、既定値で `local.json` を作る（`builderRepo` は実行したリポジトリ）。

## 7. 記録

`records/builds/<label>.json` の項目は次のとおり。

```json
{
  "label": "1.146.0-1",
  "upstream": { "tag": "1.146.0", "commit": "69047191fc427f2f92828279aae1d90d8eeda7ab" },
  "units": [{ "id": "A-1-copilot-extension", "enabled": true, "applied": "ok" }],
  "patches": [{ "file": "patches/10-brand-assets.patch", "applied": "ok" }],
  "lockfileDiff": "records/take-in/1.146.0-1/lockfile.diff",
  "toolchain": { "node": "24.22.1", "electron": "43.8.6", "packageManager": "pnpm x.y" },
  "durations": { "install": "...", "typecheck": "...", "package": "..." },
  "zip": { "path": "C:\\b\\dist\\1.146.0-1.zip", "sha256": "..." },
  "extensionsLockSha256": "...",
  "result": "ok"
}
```

採用した版には、ビルドリポジトリでタグ（例 `1.146.0-1`）を打つ。


## 8. Phase 2 で決めた細目（2026-11-14）

台本の細目（`local.json` の読み方の規則、`switch.ps1` が台帳も読むこと、場所を変えるときに向け直すショートカットと PATH の範囲、`records/builds/<label>.json` の項目、VSIX のキャッシュの並べ方、`argv.json` のコメントを残す書き方、本家の `dataFolderName` の CLI を守りなしで走らせない守り）は、`tasks/2026-11-13-p2-build-switch/build-switch-design.md` と `tasks/2026-11-13-p2-build-switch/doc-corrections.md` にある。台本と食い違ったら、台本の設計の書き物を正とし、この資料を直す。

- 版のフォルダへの展開は `switch.ps1 -Zip` が行う。取り込み（`take-in.mjs`・`adopt.mjs`）もこの入口を使う（リーダーの判断）。
- VSIX のキャッシュは `<buildRoot>\cache\vsix\`。`lock-fetch.mjs` の既定もここにそろえる（Phase 0 の `C:\b\p0\vsix` は使わない）。
- スタートメニューと PATH の初めての登録の手順は `docs/install.md`（Phase 4 の3）に書く。
