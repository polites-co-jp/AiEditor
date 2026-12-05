// recent-projects の画面（extensions-src/recent-projects/src/panel.mts）の単体テスト。vscode は、このファイルの中の代役に差し替える。
// 検証（tasks/2026-12-06-recent-projects-verify/verification-recent-projects.md）の T1。仕様 2・3・6（brief tasks/2026-12-05-recent-projects/brief.md）:
//   - 行を押すと、その窓で開く: vscode.openFolder を forceReuseWindow: true で呼ぶ（フォルダーもワークスペースも）
//   - 画面は2つ開かない（開いていれば前に出して一覧を読み直す）。古い画面（世代違い）・開いている最中の2度押しは無視する
//   - 一覧が読めないときは、行の代わりに案内を出す。開けないときは知らせを出し、一覧を読み直す
// 代役は node:module の registerHooks（Node 22.15 以降）で 'vscode' の読み込みを差し替える。無い Node では飛ばす。
// Run: node --test tests/recent-projects-panel.test.mjs
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import * as nodeModule from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPO } from './build/helpers.mjs';

const skip = typeof nodeModule.registerHooks === 'function' ? false : 'node:module の registerHooks が無い Node（22.15 未満）';

// ---- vscode の代役 ----
const fake = {
  panels: [],
  calls: [], // { cmd, args }
  handlers: {}, // コマンド名 → (…args) => 結果（Promise 可）
  errors: [], // showErrorMessage の文
};
globalThis.__rpFakeVscode = fake;

function makePanel(viewType, title, show, options) {
  const p = {
    viewType, title, show, options, disposed: false, revealed: 0, visible: true,
    cbs: { message: [], dispose: [], view: [] },
    webview: {
      html: '',
      onDidReceiveMessage: (cb) => { p.cbs.message.push(cb); return { dispose() {} }; },
    },
    onDidDispose: (cb) => { p.cbs.dispose.push(cb); return { dispose() {} }; },
    onDidChangeViewState: (cb) => { p.cbs.view.push(cb); return { dispose() {} }; },
    reveal: () => { p.revealed += 1; },
    dispose: () => {
      if (p.disposed) return;
      p.disposed = true;
      for (const cb of p.cbs.dispose) cb();
    },
    send: (m) => Promise.all(p.cbs.message.map((cb) => cb(m))),
    generation: () => Number(/data-generation="(\d+)"/.exec(p.webview.html)?.[1]),
  };
  return p;
}

const VSCODE_STUB = `
const f = globalThis.__rpFakeVscode;
export const window = {
  createWebviewPanel: (...a) => { const p = f.makePanel(...a); f.panels.push(p); return p; },
  showErrorMessage: (m) => { f.errors.push(m); return Promise.resolve(undefined); },
  tabGroups: { all: [] },
};
export const commands = {
  executeCommand: (cmd, ...args) => { f.calls.push({ cmd, args }); const h = f.handlers[cmd]; return Promise.resolve(h ? h(...args) : undefined); },
  registerCommand: () => ({ dispose() {} }),
};
export const Uri = { from: (c) => ({ ...c }) };
export const ViewColumn = { Active: -1 };
export const workspace = {};
`;
fake.makePanel = makePanel;

let panelMod = null;
if (!skip) {
  nodeModule.registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === 'vscode') return { url: 'data:text/javascript,' + encodeURIComponent(VSCODE_STUB), shortCircuit: true, format: 'module' };
      return nextResolve(specifier, context);
    },
  });
  panelMod = await import(pathToFileURL(path.join(REPO, 'extensions-src', 'recent-projects', 'src', 'panel.mts')).href);
}

// ---- 入力 ----
const U = (p) => ({ $mid: 1, scheme: 'file', authority: '', path: p });
const folder = (p) => ({ folderUri: U(p) });
const workspaceItem = (p) => ({ workspace: { id: 'w', configPath: U(p) } });
const raw = (...ws) => ({ workspaces: ws, files: [] });
const SIX = raw(...['p01', 'p02', 'p03', 'p04', 'p05', 'p06'].map((n) => folder(`/c:/dev/${n}`)));
const flush = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); };
/** 条件が満たされるまで最大 4 秒待つ。 */
async function until(fn) {
  const end = Date.now() + 4000;
  while (Date.now() < end) {
    if (fn()) return true;
    await new Promise((r) => setTimeout(r, 50));
  }
  return fn();
}
const calls = (cmd) => fake.calls.filter((c) => c.cmd === cmd);

beforeEach(() => {
  panelMod?.disposeRecentProjects(); // 前のテストの画面を閉じる（モジュールの current を空にする）
  fake.panels.length = 0;
  fake.calls.length = 0;
  fake.errors.length = 0;
  fake.handlers = { '_workbench.getRecentlyOpened': () => SIX, 'vscode.openFolder': () => undefined };
});

async function open() {
  panelMod.showRecentProjects();
  await flush();
  return fake.panels[0];
}

test('showRecentProjects: webview のパネルを1つ作る（種類・題名・安全な設定）。一覧は _workbench.getRecentlyOpened で取る', { skip }, async () => {
  const p = await open();
  assert.equal(fake.panels.length, 1);
  assert.equal(p.viewType, 'sukuna.recentProjects');
  assert.equal(p.title, '最近のプロジェクト');
  assert.equal(p.options.enableScripts, true);
  assert.equal(p.options.enableCommandUris, false);
  assert.deepEqual(p.options.localResourceRoots, []);
  assert.equal(calls('_workbench.getRecentlyOpened').length, 1);
  assert.ok(p.webview.html.includes('p01') && p.webview.html.includes('すべて表示（6）'));
  assert.ok(!p.webview.html.includes('p06'), '初めは5件');
});

test('画面は2つ開かない: 開いているときにもう一度呼ぶと、新しいパネルを作らず前に出して、一覧を読み直す', { skip }, async () => {
  const p = await open();
  panelMod.showRecentProjects();
  panelMod.showRecentProjects();
  await flush();
  assert.equal(fake.panels.length, 1);
  assert.equal(p.revealed, 2);
  assert.equal(calls('_workbench.getRecentlyOpened').length, 3);
});

test('画面を閉じたあとに呼ぶと、新しいパネルを作る', { skip }, async () => {
  const p = await open();
  p.dispose();
  panelMod.showRecentProjects();
  await flush();
  assert.equal(fake.panels.length, 2);
  assert.notEqual(fake.panels[1], p);
});

test('disposeRecentProjects: 開いている画面を閉じる。開いていなくても落ちない', { skip }, async () => {
  const p = await open();
  panelMod.disposeRecentProjects();
  assert.equal(p.disposed, true);
  assert.doesNotThrow(() => panelMod.disposeRecentProjects());
});

test('行を押す（フォルダー）: vscode.openFolder をその行の URI と { forceReuseWindow: true } で呼ぶ（新しい窓にしない）', { skip }, async () => {
  const p = await open();
  await p.send({ type: 'open', index: 1, generation: p.generation() });
  const c = calls('vscode.openFolder');
  assert.equal(c.length, 1);
  assert.equal(c[0].args[0].scheme, 'file');
  assert.equal(c[0].args[0].path, '/c:/dev/p02');
  assert.deepEqual(c[0].args[1], { forceReuseWindow: true });
});

test('行を押す（ワークスペース）: 設定ファイルの URI を、同じく forceReuseWindow: true で渡す', { skip }, async () => {
  fake.handlers['_workbench.getRecentlyOpened'] = () => raw(folder('/c:/dev/a'), workspaceItem('/c:/w/team.code-workspace'));
  const p = await open();
  await p.send({ type: 'open', index: 1, generation: p.generation() });
  const c = calls('vscode.openFolder');
  assert.equal(c.length, 1);
  assert.equal(c[0].args[0].path, '/c:/w/team.code-workspace');
  assert.deepEqual(c[0].args[1], { forceReuseWindow: true });
});

test('古い画面（世代違い）・範囲外の行からの押下は無視する（開かない）', { skip }, async () => {
  const p = await open();
  const g = p.generation();
  await p.send({ type: 'open', index: 0, generation: g - 1 });
  await p.send({ type: 'open', index: 99, generation: g });
  await p.send({ type: 'open', index: -1, generation: g });
  await p.send({ nonsense: true });
  assert.equal(calls('vscode.openFolder').length, 0);
});

test('開いている最中の2度押しは無視する（vscode.openFolder は1回）', { skip }, async () => {
  let release;
  fake.handlers['vscode.openFolder'] = () => new Promise((r) => { release = r; });
  const p = await open();
  const g = p.generation();
  const first = p.send({ type: 'open', index: 0, generation: g });
  await flush();
  await p.send({ type: 'open', index: 1, generation: g });
  assert.equal(calls('vscode.openFolder').length, 1);
  release();
  await first;
});

test('開けなかったとき（コマンドが例外）: 名前つきの知らせを出す。画面は残り、1秒ほど後に一覧を読み直す', { skip, timeout: 20000 }, async () => {
  fake.handlers['vscode.openFolder'] = () => { throw new Error('boom'); };
  const p = await open();
  const before = calls('_workbench.getRecentlyOpened').length;
  await p.send({ type: 'open', index: 2, generation: p.generation() });
  assert.equal(fake.errors.length, 1);
  assert.ok(fake.errors[0].includes('p03') && fake.errors[0].includes('開けませんでした') && fake.errors[0].includes('boom'), fake.errors[0]);
  assert.equal(p.disposed, false);
  // 読み直しは開いた後の少し（本体が一覧から外すのを待つ約1秒。panel.mts の REFRESH_AFTER_OPEN_MS）あと。押下の処理は待たれないので、待って見る
  assert.ok(await until(() => calls('_workbench.getRecentlyOpened').length > before), '一覧を読み直した');
});

test('開けたあと（例外なし）も、窓が残っていれば（場所が無いなど）一覧を読み直して、本体が外した行を映す', { skip, timeout: 20000 }, async () => {
  const p = await open();
  fake.handlers['_workbench.getRecentlyOpened'] = () => raw(...['p01', 'p03', 'p04', 'p05', 'p06'].map((n) => folder(`/c:/dev/${n}`)));
  await p.send({ type: 'open', index: 1, generation: p.generation() });
  assert.ok(await until(() => !p.webview.html.includes('p02')), '外された行が消えている');
  assert.ok(p.webview.html.includes('p03'));
});

test('「すべて表示」の知らせ: 全件を同じ画面に出す。新しい世代になり、古い世代の押下は効かない', { skip }, async () => {
  const p = await open();
  const g = p.generation();
  await p.send({ type: 'expand', generation: g });
  assert.ok(p.webview.html.includes('p06'));
  assert.ok(!p.webview.html.includes('すべて表示'));
  assert.ok(p.generation() > g);
  await p.send({ type: 'open', index: 0, generation: g });
  assert.equal(calls('vscode.openFolder').length, 0, '古い世代');
});

test('一覧が読めないとき: 行の代わりに案内（理由と「最近使用した項目を開く」）を出す。落ちない', { skip }, async () => {
  fake.handlers['_workbench.getRecentlyOpened'] = () => { throw new Error('no such command'); };
  const p = await open();
  const h = p.webview.html;
  assert.ok(h.includes('最近開いた項目の一覧を読めませんでした'));
  assert.ok(h.includes('no such command'));
  assert.ok(h.includes('最近使用した項目を開く'));
  assert.ok(!h.includes('data-action="open"'), '行が出ていない');
  assert.equal(p.disposed, false);
});

test('一覧が空のとき: 見出しと案内を出す（画面は開く）', { skip }, async () => {
  fake.handlers['_workbench.getRecentlyOpened'] = () => raw();
  const p = await open();
  assert.ok(p.webview.html.includes('最近のプロジェクト'));
  assert.ok(p.webview.html.includes('最近開いたフォルダーとワークスペースはありません。'));
  assert.ok(!p.webview.html.includes('すべて表示'));
});

test('隠れていた画面が見えるようになったときだけ、一覧を読み直す', { skip }, async () => {
  const p = await open();
  const n = calls('_workbench.getRecentlyOpened').length;
  for (const cb of p.cbs.view) cb({ webviewPanel: { visible: true } }); // 見えたまま
  await flush();
  assert.equal(calls('_workbench.getRecentlyOpened').length, n, '見えたままなら読み直さない');
  for (const cb of p.cbs.view) cb({ webviewPanel: { visible: false } });
  for (const cb of p.cbs.view) cb({ webviewPanel: { visible: true } });
  await flush();
  assert.equal(calls('_workbench.getRecentlyOpened').length, n + 1);
});

test('画面の中に外へ出る道が無い: HTML に http(s) の URL・外のスクリプト・外の画像が無い', { skip }, async () => {
  const p = await open();
  assert.deepEqual(p.webview.html.match(/https?:\/\/(?!www\.w3\.org)[^\s"'<>]+/g) ?? [], []);
});
