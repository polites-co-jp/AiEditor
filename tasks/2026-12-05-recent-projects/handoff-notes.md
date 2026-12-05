# 申し送り（蒙恬 → 曹参・大岡越前守）

- 依頼: `brief.md`（同じフォルダ）。作りの要点と根拠は `design-notes.md`、docs/ に当てる文の下書きは `docs-changes.md`。
- 状態: 拡張と、版に入る道（apply・build・classify・l10n-ja・keep.json）はできた。単体のビルド（型検査・esbuild・読み込みの確かめ）は通る。新しい版のビルドはしていない。

## 1. 変えたファイル

### 新しく作った（`extensions-src/recent-projects/`）

| ファイル | 中身 |
|---|---|
| `package.json` | manifest。`sukuna.recent-projects`、`main: ./dist/extension.js`、`activationEvents: ["onStartupFinished"]`、コマンド `recentProjects.show`「最近のプロジェクトを表示」、`contributes.localizations`（自分の ID の ja の空の束） |
| `build.mjs` | 型検査 → esbuild で `dist/extension.js`（入口）と `dist/panel.js`（画面）を作る → 入口に画面の部品が入っていないことと大きさ（4096 バイト以下）の確かめ → `dist/i18n` の束 → 両方を読み込んで確かめ。翻訳の束の部品は `../notion-sync/builtin-l10n.mjs` を使う（写していない） |
| `tsconfig.json`・`pnpm-workspace.yaml`・`pnpm-lock.yaml` | notion-sync と同じ形（jsonc-parser を除く）。lockfile は notion-sync のものから jsonc-parser を外して作った（`--offline` の install が esbuild のプラットフォームの部品を落としたため） |
| `README.md` | 使い方・作り・ビルド |
| `src/extension.mts` | 入口（vscode を読む）。コマンドを登録し、空の窓でタブが0なら画面を開く。画面の部品は `require("./panel.js")` で、要るときだけ読む |
| `src/startup.mts` | 純粋。`COMMAND_SHOW`・`VIEW_TYPE`・`isEmptyWindow`・`shouldShowOnStartup` |
| `src/recent.mts` | 純粋。`toEntries`・`splitLabel`・`fsPathOf`・`displayPathOf`・`isUriLike` |
| `src/html.mts` | 純粋。`renderHtml`・`escapeHtml`・`moreLabel`・`visibleEntries`・`parseMessage`・`INITIAL_COUNT`（5）・`TITLE` |
| `src/panel.mts` | 画面（vscode を読む）。`showRecentProjects`・`disposeRecentProjects` |
| `dist/extension.js`（2,749 バイト）・`dist/panel.js`（14,541 バイト）・`dist/i18n/sukuna.recent-projects.ja.i18n.json` | ビルドの結果。notion-sync と同じくリポジトリに入れる |

### 試しの道具と記録

| ファイル | 中身 |
|---|---|
| `scripts/trial-recent-projects.ps1` | ポータブルの試しの起動（使い捨て。ほかの `scripts/trial-*` と同じくコミットしない想定）。r8 の出力を `tmp/b/trial-rp/app` に写して拡張を足し、`VSCODE_PORTABLE` で起動する。日常の Sukuna には触れない |
| `tasks/2026-12-05-recent-projects/trial/` | 試しの記録（`trial-*.json`）と画面の写し（`shot-*.png`）。読み方は `design-notes.md` の5節 |

`node_modules/` はできているが、リポジトリの `.gitignore` の `node_modules/` で git 管理外になる（notion-sync と同じ）。

### 直した（版に入る道）

| ファイル | 変えたところ |
|---|---|
| `scripts/apply.mjs` | 自前の組み込み拡張の列に `recent-projects` を足した（`mydist`・`notion-sync`・`recent-projects`・`language-pack-ja` の順）。notion-sync と同じく、`package.json` が無ければ黙って飛ばし、`dist/extension.js` が無ければ警告して写さない |
| `scripts/build.mjs` | `OWN_EXTENSIONS` に `recent-projects`。注の文 |
| `scripts/lib/apply/classify.mjs` | `OWN_EXTENSIONS` に `recent-projects`（未分類の拡張に数えない） |
| `scripts/l10n-ja.mjs` | `OWN_FOLDERS` に `recent-projects`（manifest の直書きの文言を数える） |
| `scripts/lib/l10n-ja.mjs` | 注の文だけ |
| `builtin/keep.json` | `own` に `recent-projects` と理由 |

## 2. 曹参へ: テストの入口

関数の名前は、曹参の `tests/recent-projects.test.mjs` の「想定した入口」に合わせた（`toEntries`・`renderHtml`）。

### 純粋な部品（vscode を読まない。Node.js でそのまま import できる）

```
// src/recent.mts
toEntries(recentlyOpened: unknown, options?: { pathStyle?: "win32" | "posix" }): Entry[]
  Entry = { kind: "folder" | "workspace", name: string, location: string, fullPath: string, uri: UriLike }
  - recentlyOpened.workspaces の順（新しい順）のまま。files と fileUri の項目は除く。読めない項目は捨てる。入力は書き換えない
  - フォルダー: name = 最後の部分、location = 親のパス（Windows の形。ドライブ文字は大文字。例 /c:/Users/u/dev/alpha → "alpha"・"C:\Users\u\dev"）
  - ワークスペース: name = "<.code-workspace を除いた名前> (ワークスペース)"、location = 設定ファイルの親
    （本家の表示「<名前> (Workspace)」の日本語の訳にならった）
  - label があれば本家と同じくそれを分ける。区切りの無い label（"Agents Window" など）は name だけ、location は ""
  - ドライブの直下 /c:/ は name "C:\"・location ""、/ は name "\"・location ""
  - 本家の無題のワークスペース（.../Workspaces/<id>/workspace.json）は name "無題 (ワークスペース)"
splitLabel(label: string): { name, location }   本家の splitRecentLabel と同じ（" [..]" の印は名前の側）
fsPathOf(uri, style?) / displayPathOf(uri, style?)   file 以外は "scheme://authority/path"

// src/html.mts
renderHtml(entries: Entry[], options: { nonce: string, expanded?: boolean, generation?: number, error?: string, initialCount?: number, cspSource?: string }): string
  - 初めは上から5件と「すべて表示（N）」（N は全件の数、全角の括弧）。6件目以降は HTML に入れない
  - expanded: true で全件。「すべて表示」は出さない
  - 空の一覧: 見出し「最近のプロジェクト」と「最近開いたフォルダーとワークスペースはありません。」
  - error があれば、行の代わりにその文（と「ファイル > 最近使用した項目を開く」の案内）
  - CSP は default-src 'none'; style-src 'nonce-..'; script-src 'nonce-..'。cspSource は CSP に入れない（受け取るだけ）
  - 行は <a class="open" data-action="open" data-index="<i>">名前</a><span class="loc">場所</span>
  - 「すべて表示」は <a class="more" data-action="expand">
  - <body data-generation="<generation>">
visibleEntries(entries, expanded, initialCount = 5): { shown, more }
moreLabel(total): "すべて表示（<total>）"
parseMessage(msg, generation, count): { type: "open", index } | { type: "expand" } | null
  - generation が違う・index が範囲外・形が違うものは null
escapeHtml(s)   & < > " ' を &amp; &lt; &gt; &quot; &#39; に

// src/startup.mts
isEmptyWindow({ workspaceFile, workspaceFolders }): boolean        両方が undefined（か null）のときだけ true
shouldShowOnStartup({ workspaceFile, workspaceFolders, openTabCount }): boolean   空の窓で、タブが0のときだけ true
COMMAND_SHOW = "recentProjects.show"、VIEW_TYPE = "sukuna.recentProjects"
```

### ビルドの入口

```
pnpm --dir extensions-src/recent-projects install --offline --frozen-lockfile
pnpm --dir extensions-src/recent-projects run build
```
期待: `[recent-projects] 完了`。途中に `入口は 2749 バイトで、画面の部品を含まない`。終了コード 0。

### 試しの起動で分かった、スモークに使える印

- 空の窓のタイトルは「最近のプロジェクト - Sukuna」になる（webview のタブが前に出るため）。フォルダーの窓は「<フォルダー名> - Sukuna」のまま。窓のタイトルで、画面が開いたかを見られる。
- `exthost.log` の `ExtensionService#_doActivateExtension sukuna.recent-projects, startup: false, activationEvent: 'onStartupFinished'` は、今の作りではどの窓にも出る（フォルダーの窓にも）。「フォルダーの窓で読み込まれない」の印には使えない（3節の判断しだい）。
- 台本の環境（最近の一覧が空）では、画面に見出し「最近のプロジェクト」と「最近開いたフォルダーとワークスペースはありません。」「フォルダーかワークスペースを開くと、ここに新しい順に並びます。」が出る。
- 日本語の表示は、ポータブルの初めての起動では効かない（`languagepacks.json` が初めての起動で作られる）。2回目から日本語。

### 曹参のテスト（`tests/recent-projects.test.mjs`）を私の作りで流した結果（2026-12-05）

52 件のうち 51 件が通り、1件が落ちる。

- 落ちる: `manifest（仕様5）: activationEvents は空の窓に絞る。…onStartupFinished … を使わない`。
  - 理由: 本家 1.146.0 には、空の窓でだけ起こす activationEvents が無い（`design-notes.md` の3節）。このため私の作りは `onStartupFinished` で起き、入口（2.7 KB）でコマンドを1つ登録して、空の窓でなければそこで終わる。画面の部品（`dist/panel.js`）はフォルダーを開いた窓では読まない。
  - これは仕様5・完了条件（「フォルダーを開いた窓では読み込まれない」）と食い違う事実なので、リーダーに報告して判断を仰いでいる。テストの期待をどちらに合わせるかは、リーダーの判断を待ってほしい（別案は `design-notes.md` の3.3。本体に小さなパッチを当てると、`onStartupFinished` を外せる）。

### ほかのテストへの影響（見てほしい点）

- `tests/l10n-audit.mjs` の `OWN_EXTENSION_FOLDERS`（48 行）に `recent-projects` が無い。私は tests/ を書かないので直していない。版を数えるときに自前の拡張の直書きを数える網なら、足すのがよさそう。
- `tests/l10n-repo.test.mjs` は曹参が既に `recent-projects` を足していて、私の変更で通る（4節）。
- `scripts/trial-r7-verify.mjs`・`scripts/trial-r8-verify.mjs` の自前の拡張の列（使い捨ての道具）には足していない。

### テストが要りそうな点（私は書かない）

1. `toEntries` に `vscode.Uri` そのもの（`fsPath` などのゲッターを持つ物）を渡しても同じ結果になること。拡張ホストでは revive された `vscode.Uri` が来る。私は `scheme`・`authority`・`path` だけを読む。
2. `parseMessage` の世代・範囲の確かめ（古い画面からの押下を無視する）。
3. `shouldShowOnStartup` の4通り（フォルダー・ワークスペースのファイル・無題のワークスペース（`workspaceFile` が `untitled:` で `workspaceFolders` が `[]`）・空でタブあり）。
4. `build.mjs` が、入口に画面の部品を束ねたら止まること（`PANEL_ONLY_MARKERS`・`ENTRY_MAX_BYTES`）。
5. スモーク: 空の窓で起動して `exthost.log` に `sukuna.recent-projects` の activate（activationEvent `onStartupFinished`）が出ること、webview のパネルが開くこと（タブの名前「最近のプロジェクト」）。フォルダーを開いて起動したときは activate は出る（入口だけ）が、パネルは開かないこと。

## 3. 大岡越前守へ: 検証で見てほしい点

1. **仕様5との食い違い**（上の2節・`design-notes.md` の3節）。activationEvents では空の窓に絞れない。入口を小さくした作りで足りるかは、リーダーの判断。
2. **一覧の取り方の根拠**: `design-notes.md` の2節（本家 1.146.0 のソースの場所）。
3. **開けないときの知らせ**: 本体の主プロセスが「パスが存在しません」の箱を出し、最近の一覧から外す（本家の「最近使用した項目を開く」と同じ道）。拡張は開いた後に一覧を読み直す。実物での確かめは、試しの起動の記録（`design-notes.md` の5節）を見てほしい。
4. **日本語**: 画面の文字・コマンドの名前・manifest の表示はすべて日本語の直書き。`dist/i18n` の空の束で `No bundle location found` を出さない（notion-sync と同じ）。

## 4. 私が流した確かめ

| コマンド | 結果 |
|---|---|
| `pnpm --dir extensions-src/recent-projects run build` | 完了（型検査・esbuild・入口の確かめ・束・読み込み） |
| `node --test tests/recent-projects.test.mjs` | 52 件中 51 件が通る。落ちる1件は上の2節 |
| `node --test tests/l10n-repo.test.mjs tests/apply-parts.test.mjs tests/builtin-l10n.test.mjs tests/small-fixes.test.mjs` | 161 件すべて通る |
| `node --test tests/build-parts.test.mjs` | 38 件すべて通る |
| 試しの起動（`scripts/trial-recent-projects.ps1`） | `design-notes.md` の5節 |
