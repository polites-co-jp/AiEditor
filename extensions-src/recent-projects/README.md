# recent-projects

フォルダーもワークスペースも開かずに Sukuna を起動したとき、エディタの領域に「最近のプロジェクト」の一覧を出す、Sukuna の組み込み拡張（2026-12-05 の裁定。docs/user-decisions.md）。本家の歓迎画面（削除の単位 B-2 で消した）の代わりに、一覧の部分だけを軽く作った。

## 使い方

- フォルダーもワークスペースも開いていない窓（空の窓）で起動すると、画面「最近のプロジェクト」が開く。復元されたエディタ（前の作業の無題のファイルなど）があるときは開かない。
- 行ごとに名前（フォルダー名・ワークスペース名）と場所（親のパス）が、新しい順に並ぶ。ファイルは出さない。初めは上から5件で、6件以上あれば「すべて表示（N）」（N は全件の数）を押すと全件を出す。
- 名前を押すと、その窓でフォルダー・ワークスペースを開く（空の窓を置き換える）。場所が無いときは、本体が本家と同じ知らせ（「パスが存在しません」）を出し、一覧からも外す。
- コマンド「最近のプロジェクトを表示」で、いつでも開ける（フォルダーを開いた窓で押すと、その窓のフォルダーを置き換える）。
- 外への通信はしない。画面は外のものを何も読まない（CSP は `default-src 'none'`）。色はテーマの色（`--vscode-*`）に合わせる。

## 作り

| ファイル | 中身 |
|---|---|
| `src/extension.mts` → `dist/extension.js` | 入口（約 2.7 KB）。`onStartupFinished` で起き、コマンドを登録し、空の窓でタブが0なら画面を開く。画面の部品は読み込まない |
| `src/panel.mts` → `dist/panel.js` | 画面（webview のパネル）。画面を出すときにだけ入口が `require("./panel.js")` で読む |
| `src/recent.mts` | 一覧の作り（純粋。vscode に依存しない） |
| `src/html.mts` | 画面の HTML（純粋） |
| `src/startup.mts` | 空の窓かの判断と ID（純粋） |

- 一覧は本体の内部のコマンド `_workbench.getRecentlyOpened` で取る。本家の「最近使用した項目を開く」（`workbench.action.openRecent`）と同じサービス（`IWorkspacesService.getRecentlyOpened`）の同じ一覧（本家 1.146.0 の `src/vs/workbench/browser/actions/workspaceCommands.ts`）。
- 開くのは公開のコマンド `vscode.openFolder`（`forceReuseWindow: true`）。
- 名前と場所の出し方は、本家の「最近使用した項目を開く」にならう（`windowActions.ts` の `toQuickPick`、`labels.ts` の `splitRecentLabel`）。ワークスペースは「<名前> (ワークスペース)」。
- 本家 1.146.0 には、空の窓でだけ起こす activationEvents が無い。このため `onStartupFinished` で起き、フォルダーを開いた窓では入口だけが読まれる（画面の部品は読まない）。

## ビルド

```
pnpm --dir extensions-src/recent-projects install --offline --frozen-lockfile
pnpm --dir extensions-src/recent-projects run build      # 型検査 → dist/extension.js・dist/panel.js → 入口の確かめ → dist/i18n の翻訳の束 → 読み込みの確かめ
```

- 本体の道具（Build Tools・node-gyp）は要らない。Node.js 24.22.1 と pnpm 12.16.0 で確かめた。
- このフォルダは独立した pnpm の作業場所（`pnpm-workspace.yaml`）。依存の install スクリプトは走らせない（`allowBuilds: esbuild: false`）。実行時の依存は無い（`dist` に第三者のコードは入らない）。
- 翻訳の束（`dist/i18n/sukuna.recent-projects.ja.i18n.json`。日本語の表示で `No bundle location found` を出さないための空の束）は、notion-sync の `builtin-l10n.mjs` で作る（仕組みは `extensions-src/notion-sync/README.md` の「日本語の表示と翻訳の束」）。表示の文字列はすべて日本語で直に書いてある。
- `apply.mjs` が作業ツリーの `extensions/recent-projects/` に写すのは `package.json`・`README.md`・`dist/` だけ。`dist/extension.js` が無ければ写さない。

## 依存

| 名前 | 版 | 種類 | 許諾 | 理由 |
|---|---|---|---|---|
| esbuild | 0.28.2 | ビルド | MIT | src を dist の2ファイルにまとめる |
| typescript | 7.0.2 | ビルド | Apache-2.0 | 型検査（出力はしない） |
| @types/vscode | 1.146.0 | ビルド | MIT | 拡張 API の型（engines.vscode と同じ版） |
| @types/node | 24.19.2 | ビルド | MIT | Node.js の型 |

## フォルダ

- `src/`: 拡張のソース。`extension.mts`・`panel.mts` だけが vscode に依存し、ほかは Node.js で直接読める純粋な部品（テストの入口）。
- `test/`: テスト（曹参が書く。今のテストは `tests/recent-projects.test.mjs`）。
