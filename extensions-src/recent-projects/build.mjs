// recent-projects のビルド（docs/02 の4.1。作りは notion-sync の build.mjs にならう）。
//
//   pnpm --dir extensions-src/recent-projects run build            型検査 → dist/extension.js・dist/panel.js → dist/i18n の翻訳の束 → 読み込みの確かめ
//   pnpm --dir extensions-src/recent-projects run build --no-check 型検査を飛ばす
//
// dist は2つに分ける。
//   dist/extension.js  入口。どの窓でも onStartupFinished で読まれる。空の窓かを見て、コマンドを1つ登録するだけ（小さく保つ）
//   dist/panel.js      画面の部品（一覧の作り・HTML・webview）。画面を出すときにだけ入口が require する
// 本体の道具（Build Tools・node-gyp）は使わない。依存の install スクリプトは走らせない（pnpm-workspace.yaml の allowBuilds）。

import { spawnSync } from "node:child_process";
import { createRequire, Module } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkBuiltinLocalizations, writeBuiltinTranslations } from "../notion-sync/builtin-l10n.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const args = new Set(process.argv.slice(2));
const NAME = "recent-projects";
// 入口に入ってはいけない印（画面の部品が入口に束ねられていないことを確かめる）
const PANEL_ONLY_MARKERS = ["createWebviewPanel", "_workbench.getRecentlyOpened", "Content-Security-Policy"];
// 入口の大きさの上限（バイト）。超えたら、画面の部品が入口に紛れ込んだと見て止める
const ENTRY_MAX_BYTES = 4096;

function step(name) {
  console.log(`[${NAME}] ${name}`);
}

function fail(message) {
  console.error(`[${NAME}] 失敗: ${message}`);
  process.exit(1);
}

// 1. 型検査（typescript の tsc。出力はしない）
if (!args.has("--no-check")) {
  step("型検査（tsc --noEmit）");
  const tsc = path.join(path.dirname(require.resolve("typescript/package.json")), "bin", "tsc");
  const r = spawnSync(process.execPath, [tsc, "-p", path.join(HERE, "tsconfig.json")], { stdio: "inherit", cwd: HERE });
  if (r.status !== 0) fail(`型検査で誤り（終了コード ${r.status}）`);
}

// 2. esbuild で入口と画面の部品を作る
step("dist/extension.js・dist/panel.js を作る（esbuild）");
const dist = path.join(HERE, "dist");
fs.rmSync(dist, { recursive: true, force: true });
const esbuild = await import("esbuild");
// 入口の require("./panel.js") を束ねずに残す（実行時に dist/panel.js を読む）
const keepPanelExternal = {
  name: "keep-panel-external",
  setup(build) {
    build.onResolve({ filter: /^\.\/panel\.js$/ }, () => ({ path: "./panel.js", external: true }));
  },
};
const result = await esbuild.build({
  entryPoints: { extension: path.join(HERE, "src", "extension.mts"), panel: path.join(HERE, "src", "panel.mts") },
  outdir: dist,
  bundle: true,
  platform: "node",
  format: "cjs",
  // 拡張ホストの Node.js（Electron 43）より古い版に合わせる
  target: "node22",
  external: ["vscode"],
  plugins: [keepPanelExternal],
  minify: false,
  sourcemap: false,
  legalComments: "inline",
  logLevel: "warning",
  metafile: true,
});
if (result.errors.length) fail("esbuild の誤り");
for (const [out, info] of Object.entries(result.metafile.outputs)) {
  console.log(`  ${out} ${info.bytes} バイト、入力 ${Object.keys(info.inputs).length} 個`);
  for (const i of Object.keys(info.inputs)) console.log(`    ${i}`);
}

// 2a. 入口に画面の部品が入っていないこと
{
  const entryText = fs.readFileSync(path.join(dist, "extension.js"), "utf8");
  const leaked = PANEL_ONLY_MARKERS.filter((m) => entryText.includes(m));
  if (leaked.length) fail(`dist/extension.js に画面の部品が入っている: ${leaked.join(", ")}`);
  if (!/require\(["']\.\/panel\.js["']\)/.test(entryText)) fail('dist/extension.js に require("./panel.js") が無い');
  const bytes = Buffer.byteLength(entryText);
  if (bytes > ENTRY_MAX_BYTES) fail(`dist/extension.js が ${bytes} バイト（上限 ${ENTRY_MAX_BYTES}）`);
  console.log(`  入口は ${bytes} バイトで、画面の部品を含まない`);
}

// 2b. 組み込み拡張の翻訳の束（日本語の表示で No bundle location found を出さないため。notion-sync/builtin-l10n.mjs の説明）
step("dist/i18n の翻訳の束を作る");
{
  const manifest = JSON.parse(fs.readFileSync(path.join(HERE, "package.json"), "utf8"));
  const pre = checkBuiltinLocalizations(manifest);
  if (pre.length) fail(`package.json の contributes.localizations: ${pre.join(" / ")}`);
  for (const rel of writeBuiltinTranslations(manifest, HERE)) console.log(`  ${rel}`);
}

// 3. 読み込みの確かめ（vscode を空の代わりに差し替えて require し、出しているものを見る）
step("dist を読み込んで確かめる");
{
  const origResolve = Module._resolveFilename;
  const stubPath = path.join(dist, "__vscode_stub__.js");
  Module._resolveFilename = function (request, ...rest) {
    if (request === "vscode") return stubPath;
    return origResolve.call(this, request, ...rest);
  };
  require.cache[stubPath] = { id: stubPath, filename: stubPath, loaded: true, exports: {} };
  try {
    const ext = require(path.join(dist, "extension.js"));
    if (typeof ext.activate !== "function" || typeof ext.deactivate !== "function") fail("extension.js: activate・deactivate が出ていない");
    console.log("  extension.js: activate・deactivate がある");
    const panel = require(path.join(dist, "panel.js"));
    if (typeof panel.showRecentProjects !== "function" || typeof panel.disposeRecentProjects !== "function") fail("panel.js: showRecentProjects・disposeRecentProjects が出ていない");
    console.log("  panel.js: showRecentProjects・disposeRecentProjects がある");
    const l10nErrors = checkBuiltinLocalizations(JSON.parse(fs.readFileSync(path.join(HERE, "package.json"), "utf8")), HERE);
    if (l10nErrors.length) fail(`翻訳の束: ${l10nErrors.join(" / ")}`);
    console.log("  翻訳の束がある（contributes.localizations の自分の ID の項目）");
  } finally {
    Module._resolveFilename = origResolve;
    delete require.cache[stubPath];
  }
}

step("完了");
