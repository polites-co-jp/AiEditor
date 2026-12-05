# 「最近のプロジェクト」を入れた本体の作り直し（1.146.0-p5-c-all-r9）: ビルドの記録

- 担当: 蒙恬、2026-12-06
- 依頼: `brief.md`（同じフォルダ）
- 状態: 完了。`switch.ps1` での展開はしていない（ユーザーが日常の Sukuna を使っているため）。

## 0. 要点

- 先に r8 の関門の指摘 D1 を直した。`extensions-src/notion-sync/README.md` の23行（mydist の既定の配列が置き換わる、既定の2件も含める、の注意）を消した。今の docs/05 にこの注意は無く、mydist にも既定は無いため。notion-sync のテストとビルドは通る（1節）。
- リポジトリのコミット `e5f9b35`（`a48d372` に依頼書を足しただけ）に D1 の直しを加えた作業ツリーから、21単位と2本のパッチを全部当てた版を作った。`build.mjs` を1回打ち、`result: ok` で終わった（26分54秒）。
- zip は `tmp/b/dist/1.146.0-p5-c-all-r9.zip`（220,115,669 バイト）。SHA-256 は `382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`。
- zip に `sukuna.recent-projects` が入った（`package.json`・`README.md`・`dist/extension.js`・`dist/panel.js`・`dist/i18n/sukuna.recent-projects.ja.i18n.json` の5ファイル）。JS と README はリポジトリとバイト単位で同じ。JSON の2つは、gulp が詰め直すのでバイトは違うが、読んだ値は同じ（notion-sync と言語パックも r8 から同じ扱い）。mydist に `claudeCode.environmentVariables` は無いまま（package.json は r8 とバイト単位で同じ）。
- r8 との差は、recent-projects の8項目の追加、notion-sync の README、ビルドごとに変わるものだけで、全部に説明がついた（4節）。新しい形の差が1つある。`extensionHostWorkerMain.js` で、束に埋め込まれた日時が変わり、それにつられて縮めた変数の名前が入れ替わった（4節の3）。警告は前からある C-2 の1件だけ。失敗は 0。

## 1. D1 の直し

| 項目 | 中身 |
|---|---|
| 直したファイル | `extensions-src/notion-sync/README.md` |
| 直し方 | 23行の「注意: `claudeCode.environmentVariables` をユーザー設定に書くと、`mydist` の既定の配列（CLI の付帯の通信を止める変数）が丸ごと置き換わる。書くときは既定の2件も含める（docs/05 の2節）。」と、その前の空行を消した。docs/05 の2節には今この注意が無く、2026-12-04 の裁定で mydist の既定からこのキーを外したので、置き換わる既定が無い。言い換えて残す内容も無い |
| 直した後の SHA-256 | `78d03ec7bedb910e6d9d538123f476438637982b4db40027427e65989bc1aa3d`（6,247 バイト）。zip の中の `notion-sync/README.md` もこれと同じ |
| コミット | **まだしていない**（コミットはリーダーの担当）。ビルドは作業ツリーのこのファイルを読んだ。`git status` で、ビルドが読む `extensions-src/`・`scripts/apply.mjs`・`scripts/build.mjs`・`builtin/`・`removals/`・`patches/`・`product.overlay.json`・`assets/` の未コミットの変更は、このファイルだけだった |

確かめ:

| コマンド | 結果 |
|---|---|
| `node --test tests/notion-sync.test.mjs tests/mydist-defaults.test.mjs tests/recent-projects.test.mjs` | 179 件すべて通る |
| `pnpm --dir extensions-src/notion-sync run build` | 完了（型検査・esbuild・束・読み込み）。作り直した `dist/` は git の上で変わっていない（README は dist に入らないため） |
| `node --test tests/l10n-repo.test.mjs tests/builtin-l10n.test.mjs tests/small-fixes.test.mjs` | 104 件すべて通る（「notion-sync の README が試しの置き場所を C:\b と書いていない」を含む） |

notion-sync には `test` の台本が無い（`package.json` の `scripts` は `build` だけ）。テストはリポジトリの `tests/notion-sync.test.mjs` にある。

## 2. 打ったコマンドと時間

作業の場所はリポジトリの直下。`buildRoot` は `local.json`（`%LOCALAPPDATA%\Sukuna\local.json`）から読まれた（値は既定と同じ `tmp\b`）。

| # | コマンド | 結果 |
|---|---|---|
| 1 | `node scripts/build.mjs 1.146.0 --label 1.146.0-p5-c-all-r9 --worktree tmp/b/wt/r9/w --take-in-dir tasks/2026-12-06-r9-build/1.146.0-p5-c-all-r9 --record tasks/2026-12-06-r9-build/1.146.0-p5-c-all-r9/build-plan.json --dry-run` | 計画だけを出した。21単位が有効、signtool あり、zip はまだ無い |
| 2 | `node scripts/build.mjs 1.146.0 --label 1.146.0-p5-c-all-r9 --worktree tmp/b/wt/r9/w --take-in-dir tasks/2026-12-06-r9-build/1.146.0-p5-c-all-r9 --record tasks/2026-12-06-r9-build/1.146.0-p5-c-all-r9/build-record.json` | `result: ok`、`stoppedAt: null`、終了コード 0 |
| 3 | `node scripts/trial-r9-verify.mjs tmp/b/dist/1.146.0-p5-c-all-r9.zip tmp/b/dist/1.146.0-p5-c-all-r8.zip tasks/2026-12-06-r9-build/zip-check-r9.json` | zip を読んで確かめ、r8 と比べた（3節・4節）。台本の試しとして、先に r8 の zip を r8 自身と比べた（差 0、recent-projects は無い、notion-sync の README はリポジトリと違う、と出た。出力は `tmp/b/trial-r9-selftest.json`） |
| 4 | `node scripts/trial-asar-diff.mjs tmp/b/dist/1.146.0-p5-c-all-r8.zip tmp/b/dist/1.146.0-p5-c-all-r9.zip tasks/2026-12-06-r9-build/asar-diff-r8-r9.json 8fd71c85… 4066665a…` | `node_modules.asar` の中の差（4節） |
| 5 | `node scripts/trial-zip-file-diff.mjs tmp/b/dist/1.146.0-p5-c-all-r8.zip tmp/b/dist/1.146.0-p5-c-all-r9.zip resources/app/out/vs/workbench/api/worker/extensionHostWorkerMain.js 8fd71c85… 4066665a…` | 版の commit を置き換えても残る差を、字句の単位で調べた（4節の3） |
| 6 | `node scripts/l10n-probe.mjs sha <r8 と r9 の lockfile.diff> <r9 の zip> extensions-src/notion-sync/README.md` | zip の SHA-256 が記録の値と合った。lockfile.diff は r8 と同じバイト列 |
| 7 | `git -C tmp/b/wt/rn diff --stat 8fd71c85… 4066665a…` | r8 と r9 の版の commit の差（4節） |

ビルドの手順ごとの時間（秒。`build-record.json` の `steps`）:

| | prepare | apply | install | lockfile | typecheck | package | postprocess | zip | 全体 |
|---|---|---|---|---|---|---|---|---|---|
| r9 | 165.6 | 102.8 | 1,104.6 | 0.7 | 10.9 | 188.5 | 0.01 | 19.1 | 26分54秒（2026-12-05 15:37:13Z〜16:04:07Z。日本時間 12-06 00:37〜01:04） |
| r8 | 137.6 | 93.1 | 1,828.3 | 2.2 | 19.4 | 495.2 | 0.01 | 54.5 | 45分05秒 |
| r7 | 95.5 | 48.2 | 912.8 | 0.6 | 10.1 | 114.6 | 0.01 | 17.8 | 20分14秒 |

- install は `downloaded 0`（全部が store からの再利用）。`ETIMEDOUT`・`EBUSY`・`EPERM` の行は 0。
- 失敗は 0。手順はすべて `status: ok`。

## 3. 版の値

| 項目 | 値 |
|---|---|
| ラベル | `1.146.0-p5-c-all-r9` |
| 本家 | 1.146.0（`69047191fc427f2f92828279aae1d90d8eeda7ab`） |
| リポジトリのコミット | `e5f9b359b7352cedae78c49d1a2bd8bf591f90e0`（`a48d372` に依頼書を足しただけ）＋未コミットの D1 の直し（1節） |
| zip | `tmp/b/dist/1.146.0-p5-c-all-r9.zip`（220,115,669 バイト、2,147 項目、最上位のフォルダ `Sukuna-win32-x64-1.146.0-p5-c-all-r9`） |
| zip の SHA-256 | `382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`（記録の値と、`trial-r9-verify.mjs`・`l10n-probe.mjs sha` で計算し直した値が一致） |
| 版の commit（product.json の `commit`） | `4066665a18de0a0afaa99526dbd4409bd9ad9f86`。枝 `builds/1.146.0-p5-c-all-r9` を新しく作った（`action: created`）。`matchesChecksHead: true` |
| 作業ツリー | `tmp/b/wt/r9/w`（`w` を挟む理由は r7・r8 と同じ） |
| gulp の出力 | `tmp/b/wt/r9/VSCode-win32-x64` |
| 道具の版 | node 24.22.1、Electron 43.8.6、pnpm 12.16.0 |
| 台帳（`extensions.lock.json`）の SHA-256 | `27ad0e1b8ee24a93a2f7edce87c360f29da1e7429c0b3b27374cb81f33a6db70`（r8 と同じ） |
| lockfile.diff | SHA-256 `ef5f98ab…3862`、591,689 バイト。r8 とバイト単位で同じ |
| `sourceVersion.uncommittedEntries` | 3（r8 も 3。install が変える lockfile の分） |

## 4. 確かめた中身（zip を読んで確かめた。`zip-check-r9.json`）

### 4.1 recent-projects（今回の追加）

`apply.mjs` は `checks.json` の `builtinExtensions.copied` に `recent-projects`（5ファイル）を載せた。zip の `resources/app/extensions/recent-projects/` を、リポジトリの `extensions-src/recent-projects/` の写す対象（`apply.mjs` の `EXT_FILES`・`EXT_DIRS`）と比べた。

| ファイル | zip とリポジトリ |
|---|---|
| `dist/extension.js` | バイト単位で同じ（2,749 バイト、SHA-256 `2b7567b2…9f1e`） |
| `dist/panel.js` | バイト単位で同じ（14,541 バイト、SHA-256 `0f7e3733…d887`） |
| `README.md` | バイト単位で同じ |
| `package.json` | バイトは違う。読んだ値は同じ（`jsonEqual: true`） |
| `dist/i18n/sukuna.recent-projects.ja.i18n.json` | バイトは違う。読んだ値は同じ |

- zip にだけある・リポジトリにだけあるファイルは 0。
- JSON のバイトが違うのは、gulp が組み込み拡張の JSON を詰め直すため。r8 の zip でも、notion-sync の `package.json`・翻訳の束、言語パックの 96 の JSON が同じ形で「バイトは違い、値は同じ」だった（r8 を r8 自身と比べた試しの出力で確かめた）。
- zip の manifest: `main: ./dist/extension.js`、`activationEvents: ["onStartupFinished"]`、コマンド `recentProjects.show`「最近のプロジェクトを表示」、`contributes.localizations` に `ja` で自分の ID `sukuna.recent-projects` を指す `./dist/i18n/sukuna.recent-projects.ja.i18n.json`。
- 文字 `sukuna.recent-projects` を含むのは、recent-projects の `package.json`・`README.md` だけ。

### 4.2 mydist（r8 と同じであること）

| 項目 | r9 |
|---|---|
| `contributes.configurationDefaults` に `claudeCode.environmentVariables` のキー | **無い** |
| ファイルの文字列に `environmentVariables` / `CLAUDE_CODE` / `claudeCode` | 無い |
| 既定のキーの数 | 6 |
| `package.json` | r8 とバイト単位で同じ |

zip の全ファイル（1,735。r8 の 1,730 に recent-projects の5つ）で、`claudeCode.environmentVariables` を含むのは `mydist/README.md`（「書かない」の説明の文）だけになった。r8 では `notion-sync/README.md` も当たっていた（D1）。`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` を含むのも `mydist/README.md` だけ。`shuko` を含むものは 0。

### 4.3 実行ファイル・CLI・組み込み拡張

- 最上位の `.exe` は `Sukuna.exe` の1つだけ。`bin\` は `sukuna` と `sukuna.cmd` の2つ。
- `vscode.` 以外の組み込み拡張は `sukuna.recent-projects`・`sukuna.notion-sync`・`sukuna.mydist`・`sukuna.language-pack-ja` の4つ。
- product.json の r8 との差は `checksums`・`commit`・`date`・`nlsMetadataHash` の4キーだけ。
- `checks.json` の `unclassifiedExtensions` は `ok`（recent-projects は `builtin/keep.json` の `own` にあり、未分類に数えない）。

## 5. r8 との差

- 本体のソースの差: 版の commit `8fd71c85`（r8）と `4066665a`（r9）の差は、`extensions/notion-sync/README.md`（2行を削除）、`extensions/recent-projects/README.md`・`package.json`（追加）の3ファイル。recent-projects の `dist/` は版の commit に入っていない（作業ツリーの上で無視される場所。notion-sync の `dist/` と同じ）が、gulp は作業ツリーのファイルから組むので zip には入る（4.1）。
- 項目: r9 だけにあるのは 8（recent-projects のフォルダ3つとファイル5つ。それ以外は 0）。r8 だけにあるのは 0。
- zip の中で中身が違う項目は 57。全部に説明がついた。
  1. **版の commit だけ**（21）: r8 の中の `8fd71c85…` を `4066665a…` に置き換えると r9 と同じ。r8 のときと同じ顔ぶれ（`@vscode/sandbox-runtime/dist/` の 18、`node-pty/lib/` の JS の2つ、`bin/sukuna`）。
  2. **product.json のビルドごとの値だけ**（17）: commit・date・nlsMetadataHash・checksums の各値を置き換えると同じ。
  3. **`out/vs/workbench/api/worker/extensionHostWorkerMain.js`**（1。大きさは同じ 1,286,659 バイト）: r8 では2に入っていたが、今回は値を置き換えても同じにならなかった。字句に分けて比べた（`trial-zip-file-diff.mjs`）。
     - 字句の数は同じ。識別子でない字句の差は3つで、どれも束に埋め込まれた日時 `date:"2026-12-04T18:59:58+09:00"`（r8）→ `"2026-12-06T00:41:29+09:00"`（r9）の数字。この日時は product.json の `date` と書式が違う（日本時間の表記）ので、2の置き換えに当たらなかった。
       - **（リーダー注、2026-12-06）** 大岡越前守の r9 の関門（指摘 M1）によれば、「書式が違う」は誤りで、実際は同じ書式だった。差が日時と縮めた変数の名前の入れ替えだけ、という結論は変わらない（`records/take-in/1.146.0-p5-c-all-r9/gate-p5-c-all-r9.md`）。
     - 残りの 44 の差は、縮めた変数の名前の入れ替えだけ。末尾が `6` の名前と末尾が `V` の名前がそっくり入れ替わっている（`vV`↔`v6`、`bV`↔`b6`、`EV`↔`E6` など。対応は1対1）。対応に合わない箇所として出た1件は、文字列の UUID の中の `46C6` で、識別子ではない。
     - 原因の見立て（推定）: esbuild の縮める処理は、名前に使う文字の順を出力の中の文字の数で決める。埋め込まれた日時の中の `6` の数が、r8 の 1 個（2026）から r9 の 2 個（2026・06）に増え、`6` と `V` の順が入れ替わった。対の `.js.map` は2の置き換えで同じになった。コードの意味は変わらない。
  4. **`node_modules.asar`**（1。大きさは同じ）: 中の 2,861 ファイルの並びは同じ。中身が違う 185 ファイルは、全部、版の commit を置き換えると同じになる（`asar-diff-r8-r9.json` の `notExplainedByCommit: []`）。
  5. **作り直したネイティブの部品**（16）: `node_modules.asar.unpacked` の `.node` の 16。r7→r8 と同じ 16 が同じ形で変わった（新しい作業ツリーで install がビルドし直すため）。
  6. **今回の直し**（1）: `extensions/notion-sync/README.md`（D1）。
- 21＋17＋1＋1＋16＋1＝57。r8 の差の数（58）からは、mydist の2つが抜け、notion-sync の README が1つ入った。

## 6. 警告

| 出どころ | 中身 | 扱い |
|---|---|---|
| `checks.json` の C-2-debug | `delete: src/vs/workbench/contrib/debug/browser/debugChatIntegration.ts が本家に無い（改名の恐れ）` | 前から毎回出るもの（r5〜r8 と同じ）。`build-record.json` の `warnings` は `[]` |
| install のログ | `deprecated glob@5.0.15`・`deprecated sinon@12.0.1`・`4 deprecated subdependencies found`、`[DEP0190]` の知らせ | 本家の依存の知らせ。r8 と同じ |
| package のログ | `[DEP0180] fs.Stats constructor is deprecated` | r8 と同じ |
| ログの語の数（`warn`・`error`・`ERR_`・`ETIMEDOUT`・`EBUSY`・`EPERM`・`retry` を大文字小文字を問わずに数えた行） | install 98・package 41・prepare 3 | r8 のログを同じ形で数えた値と同じ |

## 7. 関門で見てほしい点

1. **空の窓のスモーク**: 空の窓で起動すると、窓のタイトルが「最近のプロジェクト - Sukuna」になり、`exthost.log` に `ExtensionService#_doActivateExtension sukuna.recent-projects, startup: false, activationEvent: 'onStartupFinished'` が出るはず（`tasks/2026-12-05-recent-projects/handoff-notes.md` の2節）。フォルダーの窓でも activate の行は出る（入口だけ。2026-12-06 の裁定で `onStartupFinished` のまま）ので、フォルダーの窓では「パネルが開かない」ことを見てほしい。日本語の表示は、ポータブルの初めての起動では効かない（`languagepacks.json` が初めての起動で作られる）。2回目から。
2. **メモリ（フォルダーの窓の増え方）**: フォルダーの窓で読み込まれるのは入口 `dist/extension.js`（2,749 バイト）だけで、画面の部品 `dist/panel.js` は読まない作り。r8 との差がこれで説明できるかを見てほしい。
3. **空の窓の通信の監査**: 拡張の画面は CSP が `default-src 'none'` で、外の URL を持たない（`tests/recent-projects.test.mjs` の通信の項目）。webview を開くので、本体の webview の部品の読み込みの通信が空の窓で新しく出るかを見てほしい。
4. **`extensionHostWorkerMain.js` の新しい形の差**（5節の3）: 日時と縮めた変数の名前の入れ替えだけと読んだ。見立ての根拠（esbuild の文字の数による名前の順）は推定なので、関門で照らす道具が「版の commit と product.json の値を置き換えれば同じ」を前提にしているなら、この1ファイルは落ちる。
5. **D1 の直しは未コミット**: ビルドは作業ツリーの README を読んだ。コミットすると、zip の中の README（SHA-256 `78d03ec7…aa3d`）と同じ中身になる。
6. **起動の確かめは私はしていない**（r8 と同じ理由）。関門で起動するときは、ポータブルの形で打つこと。
7. **曹参の実物のテスト**: 作業ツリーは `tmp/b/wt/r9/w`。`AIED_AUDIT_WT=<リポジトリ>\tmp\b\wt\r9\w`。`tests/l10n-audit.mjs` の `OWN_EXTENSION_FOLDERS` に recent-projects が無い件（`tasks/2026-12-05-recent-projects/handoff-notes.md` の2節）は、私は tests/ を書かないので見ていない。

## 8. 置いたもの

| ファイル | 中身 |
|---|---|
| `1.146.0-p5-c-all-r9/build-record.json` | ビルドの記録（`build.mjs` が書いた） |
| `1.146.0-p5-c-all-r9/build-plan.json` | 本番の前の計画（`--dry-run`） |
| `1.146.0-p5-c-all-r9/checks.json` | 適用と適用の後の検査の記録（`apply.mjs` が書いた） |
| `1.146.0-p5-c-all-r9/lockfile.diff` | ロックファイルの差（r8 と同じバイト列） |
| `zip-check-r9.json` | zip を読んで確かめた結果と、r8 との差（4節・5節） |
| `asar-diff-r8-r9.json` | `node_modules.asar` の中の r8 との差（5節の4） |

ほかの場所に置いたもの: zip（`tmp/b/dist/1.146.0-p5-c-all-r9.zip`）、作業ツリーと gulp の出力（`tmp/b/wt/r9/`）、ビルドのログ（`tmp/b/logs/1.146.0-p5-c-all-r9/`）、常設の clone の枝 `builds/1.146.0-p5-c-all-r9`、台本の試しの出力 `tmp/b/trial-r9-selftest.json`。

手元の道具 `scripts/trial-r9-verify.mjs`（r8 の道具に、自前の拡張をリポジトリと照らす処理と、JSON の値の比べを足したもの）と `scripts/trial-zip-file-diff.mjs`（2つの zip の同じファイルの差を、字句の単位で調べる）を新しく作った。使い捨てで、コミットしない（`trial-*` のほかの道具と同じ扱い）。どちらも zip とリポジトリを読むだけで、何も書き換えない。

## 9. していないこと

- `switch.ps1` での版のフォルダへの展開、`configure.ps1`、拡張の導入、起動の確かめ、日本語の数え。
- 何も消していない。前の版の zip・作業ツリー・出力は、そのまま残してある。
