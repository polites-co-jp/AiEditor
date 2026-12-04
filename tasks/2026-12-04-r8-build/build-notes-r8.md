# mydist の直しを入れた本体の作り直し（1.146.0-p5-c-all-r8）: ビルドの記録

- 担当: 蒙恬、2026-12-04
- 依頼: `brief.md`（同じフォルダ）
- 状態: 完了。`switch.ps1` での展開はしていない（ユーザーが今 Sukuna を使っているため。関門の合格の後、ユーザーが Sukuna を閉じてから行う）。

## 0. 要点

- リポジトリのコミット `02db3dc`（mydist の直し `d0a7c28` に依頼書を足しただけ）から、21単位と2本のパッチを全部当てた版を作った。`build.mjs` を1回打ち、`result: ok` で終わった（45分05秒）。
- zip は `tmp/b/dist/1.146.0-p5-c-all-r8.zip`（220,109,003 バイト）、SHA-256 は `984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac`。
- zip の中の `resources/app/extensions/mydist/package.json` に `claudeCode.environmentVariables` は無い（キーも文字列も無い。`CLAUDE_CODE` の文字も無い）。r7 との既定の差はこのキー1つだけ。
- ほかは r7 と同じ: 実行ファイル `Sukuna.exe`、CLI `bin\sukuna.cmd`、組み込み拡張は `sukuna.notion-sync`・`sukuna.mydist`・`sukuna.language-pack-ja` の3つ。r7 の zip との差は、mydist の2ファイルと、ビルドごとに変わるもの（版の commit・日時・作り直したネイティブの部品）だけだった（4節）。
- 警告は、前から出ている C-2 の1件だけ。失敗は 0。install が r7 の2倍（30分28秒）かかったが、取得は 0 件で、ほかの手順も同じ割合で遅いので、機械の混み具合と見ている。

## 1. 打ったコマンドと時間

作業の場所はリポジトリの直下。r7 のときと違い、`local.json`（`%LOCALAPPDATA%\Sukuna\local.json`）があり、`buildRoot` はそこから読まれた（値は既定と同じ `tmp\b`。記録の `config.buildRootFrom: local.json`）。

| # | コマンド | 結果 |
|---|---|---|
| 1 | `node scripts/build.mjs 1.146.0 --label 1.146.0-p5-c-all-r8 --worktree tmp/b/wt/r8/w --take-in-dir tasks/2026-12-04-r8-build/1.146.0-p5-c-all-r8 --record tasks/2026-12-04-r8-build/1.146.0-p5-c-all-r8/build-plan.json --dry-run` | 計画だけを出した。21単位が有効、signtool あり、zip はまだ無い |
| 2 | `node scripts/build.mjs 1.146.0 --label 1.146.0-p5-c-all-r8 --worktree tmp/b/wt/r8/w --take-in-dir tasks/2026-12-04-r8-build/1.146.0-p5-c-all-r8 --record tasks/2026-12-04-r8-build/1.146.0-p5-c-all-r8/build-record.json` | `result: ok`、`stoppedAt: null`、終了コード 0 |
| 3 | `node scripts/trial-r8-verify.mjs tmp/b/dist/1.146.0-p5-c-all-r8.zip tmp/b/dist/1.146.0-p5-c-all-r7.zip tasks/2026-12-04-r8-build/zip-check-r8.json` | zip を読んで確かめ、r7 と比べた（3節・4節）。台本の試しとして、先に r7 の zip を r7 自身と比べ、差 0・r7 の mydist にキーがあることを確かめた（出力は `tmp/b/trial-r8-selftest.json`） |
| 4 | `node scripts/trial-asar-diff.mjs tmp/b/dist/1.146.0-p5-c-all-r7.zip tmp/b/dist/1.146.0-p5-c-all-r8.zip tasks/2026-12-04-r8-build/asar-diff-r7-r8.json b76374c6fc633747549a7b1a44a1a5364c7fe8f2 8fd71c859bd6b4d9af9158c325b82e5314623b61` | `node_modules.asar` の中の差を調べた（4節） |
| 5 | `node scripts/l10n-probe.mjs sha <r7 と r8 の lockfile.diff> tmp/b/dist/1.146.0-p5-c-all-r8.zip` | zip の SHA-256 が記録の値と合った。lockfile の差は r7 と同じバイト列 |
| 6 | `git -C tmp/b/wt/rn diff --stat b76374c6… 8fd71c85…` | r7 と r8 の版の commit の差（4節）。`tmp/b/wt/r8/w` を `-C` に渡す形は許可に無かった（`wt/*` は1段だけに合う）ので、同じ clone を共有する `tmp/b/wt/rn` から見た |

ビルドの手順ごとの時間（秒。`build-record.json` の `steps`）:

| prepare | apply | install | lockfile | typecheck | package | postprocess | zip | 全体 |
|---|---|---|---|---|---|---|---|---|
| 137.6 | 93.1 | 1,828.3 | 2.2 | 19.4 | 495.2 | 0.01 | 54.5 | 45分05秒（09:56:17Z〜10:41:22Z） |
| r7: 95.5 | 48.2 | 912.8 | 0.6 | 10.1 | 114.6 | 0.01 | 17.8 | 20分14秒 |

- install は r7 の2倍。pnpm の出力は `downloaded 0`（全部が store からの再利用）で、リトライ・`ETIMEDOUT`・`EBUSY`・`EPERM` の行は 0。中の3つ（extensions・remote・build）がどれも r7 の約2倍（5分→11分など）。package は4倍、zip は3倍。通信ではなく、機械が混んでいた（ユーザーが Sukuna などを使っていた）ためと見ている。
- 失敗は 0。手順はすべて `status: ok`。

## 2. 版の値

| 項目 | 値 |
|---|---|
| ラベル | `1.146.0-p5-c-all-r8` |
| 本家 | 1.146.0（`69047191fc427f2f92828279aae1d90d8eeda7ab`） |
| リポジトリのコミット | `02db3dcffb8ec8819ebbf575bbf2cc8a51004b1b`（`d0a7c28` に依頼書を足しただけ）。作業ツリーには未コミットの変更があるが、ビルドが読む `removals/`・`patches/`・`builtin/`・`extensions-src/`・`product.overlay.json`・`assets/` には無い（`git status` で確かめた） |
| zip | `tmp/b/dist/1.146.0-p5-c-all-r8.zip`（220,109,003 バイト、2,139 項目、最上位のフォルダ `Sukuna-win32-x64-1.146.0-p5-c-all-r8`） |
| zip の SHA-256 | `984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac`（記録の値と、`trial-r8-verify.mjs`・`l10n-probe.mjs sha` で計算し直した値が一致） |
| 版の commit（product.json の `commit`） | `8fd71c859bd6b4d9af9158c325b82e5314623b61`。枝 `builds/1.146.0-p5-c-all-r8` を新しく作った（`action: created`） |
| 作業ツリー | `tmp/b/wt/r8/w`（`w` を挟む理由は r7 と同じ。gulp が作業ツリーの親の `VSCode-win32-x64` を消して作り直すため） |
| gulp の出力 | `tmp/b/wt/r8/VSCode-win32-x64` |
| 道具の版 | node 24.22.1、Electron 43.8.6、pnpm 12.16.0 |
| 台帳（`extensions.lock.json`）の SHA-256 | `27ad0e1b8ee24a93a2f7edce87c360f29da1e7429c0b3b27374cb81f33a6db70`（r7 と同じ） |
| lockfile.diff | SHA-256 `ef5f98ab…3862`、591,689 バイト。r7 とバイト単位で同じ |

## 3. 確かめた中身（zip を読んで確かめた。`zip-check-r8.json`）

### 3.1 mydist（今回の直し）

`resources/app/extensions/mydist/package.json` を zip から読んだ。

| 項目 | r8 | r7 |
|---|---|---|
| `contributes.configurationDefaults` に `claudeCode.environmentVariables` のキー | **無い** | ある（`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`・`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1`） |
| ファイルの文字列に `environmentVariables` | 無い | ある |
| ファイルの文字列に `CLAUDE_CODE` か `claudeCode` | 無い | ある |
| 既定のキーの数 | 6 | 7 |
| キー割り当て | 69件。r7 と同じ | 69件 |
| `contributes` の外のキー（名前・publisher・版など） | r7 と同じ | — |

- r7 との既定の差は `claudeCode.environmentVariables` の1つだけ（`diffFromR7`）。
- 元の `extensions-src/mydist/package.json` との照らし: 残った6キーの値は元と同じ。元にあって zip に無いのは `chat.disableAIFeatures`・`breadcrumbs.enabled`・`workbench.startupEditor`・`terminal.integrated.suggest.enabled` の4つ。これは r7 でも同じで、`apply.mjs` が、単位（C-1・C-7・B-2・B-7）で設定の登録が消えた既定を写すときに外すため（docs/04 の6.1、`removals/C-1-ai/README.md` の446行）。キー割り当ては元と同じ。
- `mydist/README.md` は元の `extensions-src/mydist/README.md` とバイト単位で同じ。中の `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` と `claudeCode.environmentVariables` の文字は「書かない」という説明の文で、設定ではない。

### 3.2 実行ファイル・CLI・組み込み拡張

- 最上位の `.exe` は `Sukuna.exe` の1つだけ。`bin\` は `sukuna` と `sukuna.cmd` の2つ。
- `vscode.` 以外の組み込み拡張は `sukuna.notion-sync`・`sukuna.mydist`・`sukuna.language-pack-ja` の3つ。
- product.json の r7 との差は `checksums`・`commit`・`date`・`nlsMetadataHash` の4キーだけ（ビルドごとに変わるもの）。名前のキーは r7 と同じ。
- zip の 1,730 ファイルを全部ほどいて調べた。`shuko` を含むものは 0。`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` を含むのは `mydist/README.md` だけ（3.1 の説明の文）。`claudeCode.environmentVariables` を含むのは `mydist/README.md` と `notion-sync/README.md`（7節の2）。

## 4. r7 との差

- 項目の並びは r7 と同じ（r8 だけ 0、r7 だけ 0。どちらも 2,139）。
- 本体のソースの差: r7 の版の commit `b76374c6` と r8 の `8fd71c85` の差は `extensions/mydist/README.md`・`extensions/mydist/package.json` の2ファイルだけ（追加 4 行・削除 12 行）。
- zip の中で中身が違う項目は 58。全部に説明がついた。
  - **版の commit だけ**（21）: r7 の中の `b76374c6…` を `8fd71c85…` に置き換えると r8 と同じになる。`@vscode/sandbox-runtime/dist/` の 18、`node-pty/lib/` の JS の2つ、`bin/sukuna`。r7 の記録で「作業ツリーを作り直すたびに変わるもの」としていたものの中身は、`sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/<commit>/…` の commit だった。
  - **product.json のビルドごとの値だけ**（18）: commit・date・nlsMetadataHash・checksums の各値（9組）を置き換えると同じになる。`product.json`、`out/date`、`out/` の束の JS と map の 16（`cli`・`mainImpl`・`workbench.desktop.main`・`extensionHostWorkerMain`・`extensionHostProcess`・`ptyHostMain`・`cliProcessMain`・`sharedProcessMain` の各 `.js` と `.js.map`）。
  - **`node_modules.asar`**（1。4 バイト増えた）: 中の 2,861 ファイルの並びは同じ。中身が違う 185 ファイルは、全部、版の commit を置き換えると同じになる（`asar-diff-r7-r8.json` の `notExplainedByCommit: []`）。索引（JSON）が 2 文字長くなったのは、位置の数の桁が変わったため。
  - **作り直したネイティブの部品**（16）: `node_modules.asar.unpacked` の `.node` の 16。大きさは同じ。r5 と r6 の間（名前を変えていない作り直し）でも、同じ 16 が同じ形で変わっていた（`tasks/2026-11-19-r7-build/zip-check-baseline-r6-vs-r5.json`）。新しい作業ツリーで install がネイティブの部品をビルドし直すため。取得するだけの `rg.exe`・`os_proxy_resolver.node` は変わっていない。
  - **今回の直し**（2）: `extensions/mydist/package.json`（6,055→5,879 バイト）と `extensions/mydist/README.md`（4,965→5,232 バイト）。

## 5. 警告

| 出どころ | 中身 | 扱い |
|---|---|---|
| `checks.json` の C-2-debug | `delete: src/vs/workbench/contrib/debug/browser/debugChatIntegration.ts が本家に無い（改名の恐れ）` | 前から毎回出るもの（r5〜r7 と同じ）。`build-record.json` の `warnings` は `[]` |
| install のログ | `deprecated glob@5.0.15`・`deprecated sinon@12.0.1`・`4 deprecated subdependencies found` | 本家の依存の知らせ。r7 と同じ（警告と誤りの語を数えると、どちらも install 92・package 2） |
| package のログ | Node の deprecation の知らせ（`[DEP0180] fs.Stats constructor is deprecated` とその案内の1行） | r7 と同じ |
| prepare のログ | 語に当たった2行は、本家の枝の名前（`…save-warning`・`…error-fix…`）で、警告ではない | — |

- `commitIdentity` は `ok`。`sourceVersion.uncommittedEntries` は 3（r7 も 3。install が変える lockfile の分）。

## 6. 関門で見てほしい点

1. **mydist の既定**: 3.1 のとおり、zip の中の mydist にキーは無い。版を入れた後、Sukuna の設定（既定の値）に `claudeCode.environmentVariables` が出ないこと、Claude Code の CLI に `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` が渡らないことは、起動して見る必要がある。スモークの `claude.bridge`（`tests/smoke/lib/claude-bridge.mjs`）で見られるはず。
2. **起動の確かめは私はしていない。** r7 では `p1-launch-check.ps1` を打ったが、今回はユーザーが Sukuna を使っている。この台本は自分が起こしたプロセスの木だけを止めるので日常の Sukuna は止めないが、「日常のデータの場所が前と後で変わらない」ことを見ているので、`%APPDATA%\Sukuna` を日常の Sukuna が書き換えると落ちる見込み。関門で起動するときは、ポータブルの形で打つこと、日常の Sukuna が動いている間の見張りの扱い、の2つに気をつけてほしい。
3. **曹参の実物のテスト**: r7 と同じく、作業ツリーは `tmp/b/wt/r8/w`（`tmp/b/wt/r8` ではない）。`tests/l10n-audit-more.test.mjs` などに作業ツリーを渡すなら `AIED_AUDIT_WT=<リポジトリ>\tmp\b\wt\r8\w`。アプリ側の既定の展開先（`tmp/b/p2/1.146.0-p5-c-all-r8/…`）は、私は作っていない（起動の確かめをしていないため）。
4. **外向き通信の監査**: 本体のコードの差は mydist の2ファイルだけ（4節）なので、エディタの宛先は r7 から変わらない見込み。変わるのは Claude Code の CLI の通信で、裁定（Claude 関連はすべて素通し）により、テレメトリ・エラーの報告・自動更新などの宛先が新しく出てくるはず。監査の許しの一覧が Claude の宛先をどう扱うかを見てほしい。
5. **lockfile.diff** は r7 とバイト単位で同じ。

## 7. 気づいたこと（docs・ほかのファイルとの食い違い）

1. `tasks/2026-12-04-remote-control/bridge-check.md` の冒頭に、採らなかった案の記録だという注記を足した（検証の指摘5。依頼のとおり）。
2. **`extensions-src/notion-sync/README.md` の23行に古い説明が残っている。** 「`claudeCode.environmentVariables` をユーザー設定に書くと、`mydist` の既定の配列（CLI の付帯の通信を止める変数）が丸ごと置き換わる。書くときは既定の2件も含める（docs/05 の2節）」。今は mydist にこの既定は無く、docs/05 にもこの記述は無い。この README は r8 の zip にも入っている（`resources/app/extensions/notion-sync/README.md`）。依頼の範囲の外なので直していない。直すと notion-sync の中身が変わるので、直すなら次の版で。

## 8. 置いたもの

| ファイル | 中身 |
|---|---|
| `1.146.0-p5-c-all-r8/build-record.json` | ビルドの記録（`build.mjs` が書いた） |
| `1.146.0-p5-c-all-r8/build-plan.json` | 本番の前の計画（`--dry-run`） |
| `1.146.0-p5-c-all-r8/checks.json` | 適用と適用の後の検査の記録（`apply.mjs` が書いた） |
| `1.146.0-p5-c-all-r8/lockfile.diff` | ロックファイルの差（r7 と同じバイト列） |
| `zip-check-r8.json` | zip を読んで確かめた結果と、r7 との差（3節・4節） |
| `asar-diff-r7-r8.json` | `node_modules.asar` の中の r7 との差（4節） |

ほかの場所に置いたもの: zip（`tmp/b/dist/1.146.0-p5-c-all-r8.zip`）、作業ツリーと gulp の出力（`tmp/b/wt/r8/`）、ビルドのログ（`tmp/b/logs/1.146.0-p5-c-all-r8/`）、常設の clone の枝 `builds/1.146.0-p5-c-all-r8`、台本の試しの出力 `tmp/b/trial-r8-selftest.json`。

手元の道具 `scripts/trial-r8-verify.mjs`・`scripts/trial-asar-diff.mjs` を新しく作った。使い捨てで、コミットしない（`trial-*` のほかの道具と同じ扱い）。どちらも zip を読むだけで、何も書き換えない。

## 9. していないこと

- `switch.ps1` での版のフォルダへの展開、`configure.ps1`、拡張の導入、起動の確かめ（6節の2）、日本語の数え（本体の文言は r7 と同じソースから作っていて、差は mydist の2ファイルだけ）。
- 何も消していない。前の版の zip・作業ツリー・出力は、そのまま残してある。
