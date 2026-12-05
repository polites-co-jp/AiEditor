# 申し送り（曹参 → 蒙恬・大岡越前守・リーダー）

## 蒙恬へ

テストは仕様から先に書いたので、作りに合わせて**名前を決めてください**。食い違いは、テストを直すか仕様を直すか、リーダーに諮ります（曹参は決めません）。

1. 純粋な部分は `src/` に、`vscode` を読まないファイルとして置き、次の2つを export してください（ファイル名は自由。テストは名前で探します）。形は `test-notes.md` の2節。
   - `toEntries(recentlyOpened)` → `{ kind, name, location }[]`
   - `renderHtml(entries, { expanded, nonce, cspSource })` → HTML の文字列
   - webview でなく別の画面にするなら、先に知らせてください（`renderHtml` の節13件を書き直します）。
2. `package.json`: `publisher: sukuna`、`name: recent-projects`、`main: ./dist/extension.js`、`activationEvents` は空の窓に絞る、コマンド「最近のプロジェクトを表示」、`contributes.localizations` に `sukuna.recent-projects` の `ja`（`dist/i18n/` の束。`notion-sync` の `builtin-l10n.mjs` が使える形）。
3. 道に足す場所（テストが見ています）: `scripts/build.mjs` の `OWN_EXTENSIONS`、`scripts/lib/apply/classify.mjs` の `OWN_EXTENSIONS`、`builtin/keep.json` の `own`（理由つき）、`scripts/l10n-ja.mjs` の `OWN_FOLDERS`、`scripts/apply.mjs` の自前の組み込み拡張の列。notion-sync は `dist` が無いと「写さずに進む」が、recent-projects は版に入ることが前提なので、`dist` が無いときの扱い（止めるか、警告か）は蒙恬が決めてください（テストは dist がある場合だけ見ています）。
4. 既存のテストを2件直しました（`tests/l10n-repo.test.mjs`: own の一覧を4件に、日本語の表示の検査に recent-projects を足した）。作りが入るまで、この2件は落ちます。

### 気づいた点（テストの方針に関わる）

- **`activationEvents` の絞り方**: VS Code に「空の窓のとき」という起動の条件は無い。`onStartupFinished` や `*` で読み込んでから自分で空の窓か調べる作りだと、フォルダーを開いた窓にも読み込まれ、仕様5（メモリを増やさない）に反する。そのため、テストは `onStartupFinished`・`*`・`workspaceContains`・`onLanguage` などを**禁止**している。空の窓だけで読み込む手段（たとえば、`when: workbenchState == empty` で出る自前のビューを `contributes.views` に置き、`onView:<id>` で起動する、など）が使えないと分かったら、仕様5の「絞る」の意味をリーダーに諮ってください（曹参はテストを緩めません）。
- **根拠の取り方**: 「フォルダーを開いた窓で読み込まれない」の確かめは、スモークの `exthost.log` に `_doActivateExtension sukuna.recent-projects` が無いこと（`test-notes.md` の5.1）。試しの起動で見た記録があれば、`handoff-notes.md`（蒙恬）に書いてください。

## 大岡越前守へ

- 見る場所: `tests/recent-projects.test.mjs`（52 件）。本物の作りに対する結果は、蒙恬の作りが入った後に流し直してください。今の結果（作りが無い）は `test-notes.md` の3節。
- `tests/recent-projects-selfcheck.mjs` は、テストが「仕様どおりの仮の作りなら通る」ことの確かめで、本物の合否ではありません。仮の作り（`ref-impl/`）は曹参が書いた最小の実装で、本物の代わりにはなりません。
- 禁止の API の網は、見るファイルが無いと空振りで通ります（`src にコードがある` の1件が別に落ちるので、空振りのまま合格にはなりません）。
- スモーク・メモリの項目は**案**で、台本にはまだ足していません（`test-notes.md` の5・6節）。

## リーダーへ（決めていただきたいこと）

1. **一覧が空のときの見え方**: 画面を開き、見出しと案内の1文を出す（推奨。外から「動いた」と分かる）か、何も出さないか。テストは前者で書いてあります。
2. **スモークに空の窓の起動を足すか**: 今の台本はフォルダーを開く起動だけ。足すなら台本の起動に分岐（`--empty-window`）が要り、`tests/smoke/lib/run.mjs` を直します（曹参の書き込みの範囲ですが、スモークの台本は関門の道具なので承認を得てから）。
3. **メモリの空の窓の計測**: `measure.ps1` に `-EmptyWindow` を足す（案A）か、手で取る（案B）か、取らないか。主たる確かめ（フォルダーを開いた窓で増えない）は今の道具だけでできます。
4. **許可**: 今回の確かめで、曹参の Bash の許可に環境変数つきの起動（`AIED_RECENT_PROJECTS_DIR=… node --test`）が無く、仮の作りへの切り替えは `tests/recent-projects-selfcheck.mjs`（`node tests/*.mjs` の許可の範囲）にしました。追加の許可は要りません。

## 追記（リーダーの回答を受けて）

- 回答: 一覧が空でも画面を開く（テストのまま）／activationEvents のテストは緩めない／スモークの `--empty-window` と measure.ps1 の `-EmptyWindow` は足してよい／netaudit は手順に書く。
- 足した: `tests/smoke/lib/run.mjs`・`tests/smoke/probe/extension.js`（`--empty-window` と recent-projects の項目）、`scripts/measure.ps1`（`-EmptyWindow`）、テスト（`tests/smoke.test.mjs` に6件、`tests/measure.tests.ps1` に6件）。内容は `test-notes.md` の 6b。既定の動き（フォルダーを開く）は変えていない。
- 結果: `tests/smoke.test.mjs` 89 件すべて通る。`tests/measure.tests.ps1` 147 通り・1 落ち（既存の `portable env: ELECTRON_RUN_AS_NODE …`。子プロセスの終了コード -1073741510。`Start-EditorProcess` は変えていない。変更前に落ちていたかは未確認）。
- 蒙恬の `src/`（recent.mts・html.mts・panel.mts・startup.mts）に `toEntries` と `renderHtml` の24件は通った。package.json・extension.mts・道が入るまで、`tests/recent-projects.test.mjs` は 35 通り・17 落ち。
- 大岡越前守へ: 空の窓のスモークは、自作の版に recent-projects が入った後で、`node tests/smoke-run.mjs --mode built --build <版> --empty-window --label rp-empty --prime` と、フォルダーを開く既定の起動（`--mode built`）の2回を流してください（まだ走らせていません）。netaudit の空の窓での確かめは `test-notes.md` の 6b の手順。
- 蒙恬へ: probe は recent-projects の webview のタブを `TabInputWebview` で名前に「最近のプロジェクト」を含むものとして見ます。パネルのタイトルをこの語を含む日本語にしてください（別の語にするなら知らせてください）。タブは1つだけ（コマンドで開き直しても増やさない作りを想定）。

## 追記2（裁定 2026-12-06 と蒙恬の handoff-notes.md に合わせた仕上げ）

- `tests/recent-projects.test.mjs`: activationEvents の行を「`onStartupFinished`（と自分のコマンドの onCommand）だけ。`*`・workspaceContains・onLanguage などは不可」に直した。足した行: 入口 `src/extension.mts` が panel・html・recent を静的に取り込まず `require("./panel.js")` で遅れて読む、`dist/extension.js` が 4096 バイト以下で画面の部品（CSP・createWebviewPanel・文言）を含まず `dist/panel.js` が別にある。`shouldShowOnStartup`（5件）・`isEmptyWindow`・`parseMessage`（4件）・`vscode.Uri` 型（ゲッター）の `toEntries`、空の一覧の文言「最近開いたフォルダーとワークスペースはありません。」を足した。
- スモークの印: フォルダーの窓の「起動の行が出ない」を外し、「画面（webview のタブ）が開かない」（`ext.recent-projects.no-panel`）、「`dist/panel.js` が読まれない」（`ext.recent-projects.panel-not-loaded`。拡張ホストの `require.cache` で見る。見えないときは skip で、判断に使わない）、窓のタイトルに「最近のプロジェクト」が出ない（`ext.recent-projects.window-title`）に直した。空の窓は `empty.window-title`（「最近のプロジェクト - <nameShort>」。開発用の前置きがあっても可）と `empty.panel-loaded` を足した。窓のタイトルは `run.mjs` が止める前に PowerShell の MainWindowTitle で取る。起動の行は両方の窓で `info`（フォルダーの窓は出てよい）。
- `tests/l10n-audit.mjs`: `OWN_EXTENSION_FOLDERS` に `recent-projects` を足した。
- 注意（大岡越前守へ）: `require.cache` の見方と窓のタイトルの取り方は、実機で走らせて初めて確かめられる（まだ走らせていない）。

## 追記3（検証 T1〜T3 の直し。2026-12-06）

- T2: `tests/recent-projects-build.test.mjs` を足した（ビルドを一時の場所で流し、dist の3ファイルの SHA-256 がリポジトリの dist と一致。リポジトリの dist は書き換えない）。通った。
- T1: `tests/recent-projects-panel.test.mjs` を足した（15件。`panel.mts` を vscode の代役で動かす）。通った。
- T3: `tests/recent-projects-selfcheck.mjs` と `ref-impl/` は使わない。コミットに入れない（リーダーへ）。
- 結果: `node --test tests/recent-projects.test.mjs tests/recent-projects-panel.test.mjs tests/recent-projects-build.test.mjs` は 83 件すべて通った（66 + 15 + 2）。
- 注意: T1 のテストは Node の `registerHooks` が要る（この環境では動いた）。T2 は pnpm のキャッシュか接続が要る。

## 未解決（今に合わせた）

- 実機のスモークの実走（`--empty-window`、`require.cache` の見方、窓のタイトルの取り方）は r9 の関門で初めて確かめる。
- 禁止 API の網の変異の確かめ（わざと `fetch(` を足して落ちるか）は未実施。
- 以下は 12-05 時点の記録（古い）:

- 蒙恬の `handoff-notes.md` が無かったので、入口の名前は想定のまま。作りが入った後に合わせる。
- `extension.mts` の単体テスト（起動の判断・クリック・場所が無いときの知らせ・画面を2つ開かない）は未着手（`test-notes.md` の4節）。作りが決まってから。
- 禁止の API の網の変異の確かめは未実施。
- スモーク・メモリの台本は案のみ。
