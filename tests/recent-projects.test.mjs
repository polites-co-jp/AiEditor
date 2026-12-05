// 起動時の「最近のプロジェクト」の画面（extensions-src/recent-projects/）の単体テスト。
// 仕様: tasks/2026-12-05-recent-projects/brief.md の「仕様」1〜6（裁定 2026-12-05。docs/user-decisions.md の末尾）。
//   1 空の窓でだけ出る  2 フォルダーとワークスペースだけを新しい順に。名前と場所。初めは5件と「すべて表示（N）」
//   3 クリックでその窓で開く  4 日本語  5 外への通信なし。activationEvents を絞る  6 一覧の取り方
// 実装（蒙恬）より先に、仕様から書いた。作りの細部（関数の名前）は tasks/2026-12-05-recent-projects-tests/test-notes.md の「想定した入口」。
//   - 拡張の純粋な部分は src/*.mts のうち vscode を読まないものから、名前で探す（ファイル名には頼らない）
//     toEntries(recentlyOpened)         … _workbench.getRecentlyOpened の形（{ workspaces, files }）を、{ kind, name, location }[] にする
//     renderHtml(entries, { expanded, nonce, cspSource }) … 画面の HTML（文字列）
//   - package.json は仕様どおりの形（下の「manifest」の節）
// 置き場所: 許可の範囲では tests/ に置く（notion-sync.test.mjs と同じ。run-all.mjs に入る）。
// Run: node --test tests/recent-projects.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { checkBuiltinLocalizations } from '../extensions-src/notion-sync/builtin-l10n.mjs';
import { OWN_EXTENSIONS as BUILD_OWN } from '../scripts/build.mjs';
import { REPO, makeSandbox, removeSandbox, writeFile } from './build/helpers.mjs';

// AIED_RECENT_PROJECTS_DIR は、テストそのものの確かめ用（tasks/2026-12-05-recent-projects-tests/ref-impl/ の仮の作りに向ける）。普段は使わない
const EXT = process.env.AIED_RECENT_PROJECTS_DIR || path.join(REPO, 'extensions-src', 'recent-projects');
const SRC = path.join(EXT, 'src');
const JA = /[぀-ヿ㐀-鿿]/;
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));
const manifestPath = path.join(EXT, 'package.json');
const manifest = () => readJson(manifestPath);

function walk(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}
/** コメントを粗く落とす（コメントの中の URL などで誤検知しないため）。 */
function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
}

// ---------------------------------------------------------------------------------------------------------------
// 純粋な部分の読み込み（src/*.mts のうち vscode を読まないものを集める）
// ---------------------------------------------------------------------------------------------------------------
const pure = {};
const loadErrors = [];
for (const f of walk(SRC, ['.mts', '.ts', '.mjs'])) {
  const text = fs.readFileSync(f, 'utf8');
  if (/from\s+['"]vscode['"]|require\(\s*['"]vscode['"]\s*\)/.test(text)) continue; // 入口（extension.mts）は vscode が要る
  try {
    Object.assign(pure, await import(pathToFileURL(f).href));
  } catch (e) {
    loadErrors.push(`${path.relative(REPO, f)}: ${e.message}`);
  }
}
function need(name) {
  if (typeof pure[name] !== 'function') {
    assert.fail(`${name} が extensions-src/recent-projects/src/ の（vscode を読まない）ファイルから出ていない。読み込み誤り: ${loadErrors.join(' / ') || 'なし'}`);
  }
  return pure[name];
}

// ---- 入力の作り（_workbench.getRecentlyOpened の形。コマンドを渡るので UriComponents になる） ----
const U = (p, scheme = 'file', authority = '') => ({ $mid: 1, scheme, authority, path: p });
const folder = (p, extra = {}) => ({ folderUri: U(p), ...extra });
const workspace = (p, id = 'ws-id') => ({ workspace: { id, configPath: U(p) } });
const file = (p) => ({ fileUri: U(p) });
const recent = (...workspaces) => ({ workspaces, files: [] });
/** 区切りと大文字小文字の違いは仕様に無いので、比べるときに吸収する。 */
const norm = (s) => String(s).replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
/** p01..pNN の名前の、/c:/dev/pNN のフォルダー N 個（新しい順）。 */
const many = (n) => recent(...Array.from({ length: n }, (_, i) => folder(`/c:/dev/p${String(i + 1).padStart(2, '0')}`)));
const names = (n) => Array.from({ length: n }, (_, i) => `p${String(i + 1).padStart(2, '0')}`);
const html = (entries, opts = {}) => need('renderHtml')(entries, { expanded: false, nonce: 'n0nce', cspSource: 'vscode-webview-resource:', ...opts });
const count = (text, needle) => text.split(needle).length - 1;

// ---------------------------------------------------------------------------------------------------------------
// manifest（package.json）。仕様 1・4・5
// ---------------------------------------------------------------------------------------------------------------
test('manifest: extensions-src/recent-projects/package.json がある。name・publisher・main・engines は notion-sync と同じ型', () => {
  assert.ok(fs.existsSync(manifestPath), 'extensions-src/recent-projects/package.json が無い');
  const m = manifest();
  assert.equal(m.name, 'recent-projects');
  assert.equal(m.publisher, 'sukuna'); // docs/04 の6.3 と同じ（vscode 以外の自分の名前）
  assert.equal(m.main, './dist/extension.js');
  assert.equal(m.engines?.vscode, readJson(path.join(REPO, 'extensions-src', 'notion-sync', 'package.json')).engines.vscode);
  assert.match(m.version, /^\d+\.\d+\.\d+$/);
});

test('manifest: displayName・description は日本語（直書きは言語パックで訳さない。docs/04 の7節）', () => {
  const m = manifest();
  for (const k of ['displayName', 'description']) {
    assert.equal(typeof m[k], 'string', k);
    assert.ok(!/^%.+%$/.test(m[k]), `${k} は直書き`);
    assert.match(m[k], JA, `${k}: ${m[k]}`);
  }
});

// 裁定（2026-12-06）: 1.146.0 には空の窓だけで起こす activationEvents が無い。onStartupFinished で起こすことをユーザーが認めた。
// フォルダーを開いた窓では入口（小さい）とコマンド1つの登録だけを読み、画面の部品（dist/panel.js）は画面を出すときだけ読む。
test('manifest（仕様5・裁定 2026-12-06）: activationEvents は onStartupFinished（と自分のコマンドの onCommand）だけ。"*"・workspaceContains・onLanguage などを使わない', () => {
  const ev = manifest().activationEvents;
  assert.ok(Array.isArray(ev), 'activationEvents が配列でない');
  assert.ok(ev.includes('onStartupFinished'), '空の窓で自動で起動する手段（onStartupFinished）が要る');
  const ids = (manifest().contributes?.commands ?? []).map((c) => c.command);
  for (const e of ev) {
    assert.notEqual(e, '*', '"*" は起動の直後に全部の窓で読み込まれる');
    const ok = e === 'onStartupFinished' || (e.startsWith('onCommand:') && ids.includes(e.slice('onCommand:'.length)));
    assert.ok(ok, `許していない起動の条件: ${e}`);
  }
});

test('入口（仕様5・裁定 2026-12-06）: src/extension.mts は画面の部品（panel）を静的に取り込まず、遅れて読む', () => {
  const text = stripComments(fs.readFileSync(path.join(SRC, 'extension.mts'), 'utf8'));
  assert.ok(!/^\s*import\b[^;]*['"]\.\/(panel|html|recent)(\.m?ts|\.js)?['"]/m.test(text), '入口が panel・html・recent を import で取り込んでいる');
  assert.ok(!/^\s*export\b[^;]*from\s*['"]\.\/(panel|html|recent)/m.test(text), '入口が panel などを再 export している');
  assert.ok(/require\(\s*['"]\.\/panel(\.js)?['"]\s*\)|import\(\s*['"]\.\/panel/.test(text), '画面の部品を、要るときに require / import() で読んでいない');
});

test('入口（仕様5）: dist/extension.js は小さく（4096 バイト以下）、画面の部品を束ねていない。dist/panel.js は別にある', () => {
  const entry = path.join(EXT, 'dist', 'extension.js');
  const panel = path.join(EXT, 'dist', 'panel.js');
  assert.ok(fs.existsSync(entry) && fs.existsSync(panel), 'dist/extension.js と dist/panel.js');
  const size = fs.statSync(entry).size;
  assert.ok(size <= 4096, `dist/extension.js が ${size} バイト`);
  const text = fs.readFileSync(entry, 'utf8');
  assert.ok(!/default-src 'none'|createWebviewPanel|すべて表示/.test(text), '入口に画面の部品（CSP・webview・文言）が入っている');
  assert.ok(/panel\.js/.test(text), '入口が panel.js を指していない');
  assert.ok(fs.statSync(panel).size > size, 'panel.js のほうが大きいはず');
});

test('manifest（仕様1）: 手動のコマンドで読み込まれる（onCommand、または宣言したコマンドからの自動の起動を妨げない）', () => {
  const m = manifest();
  const ids = (m.contributes?.commands ?? []).map((c) => c.command);
  assert.ok(ids.length >= 1);
  const ev = m.activationEvents ?? [];
  // 1.74 以降は contributes.commands のコマンドは自動で onCommand になる。明示の onCommand があればそれでもよい
  for (const e of ev.filter((x) => x.startsWith('onCommand:'))) assert.ok(ids.includes(e.slice('onCommand:'.length)), `宣言していないコマンド: ${e}`);
});

test('manifest（仕様1・4）: コマンド「最近のプロジェクトを表示」がある。title は日本語。コマンド ID は重ならない', () => {
  const cmds = manifest().contributes?.commands ?? [];
  assert.ok(cmds.length >= 1, 'contributes.commands が無い');
  for (const c of cmds) {
    assert.equal(typeof c.command, 'string');
    assert.match(c.title, JA, `title が日本語でない: ${c.command}`);
    assert.ok(!/^%.+%$/.test(c.title), `title は直書き（%キー% にしない）: ${c.command}`);
    if (c.category !== undefined) assert.match(c.category, JA, `category が日本語でない: ${c.command}`);
  }
  assert.equal(new Set(cmds.map((c) => c.command)).size, cmds.length, 'コマンド ID の重複');
  const shown = cmds.filter((c) => `${c.category ?? ''}${c.title}`.includes('最近のプロジェクトを表示') || (c.title === '表示' && String(c.category).includes('最近のプロジェクト')));
  assert.equal(shown.length, 1, `「最近のプロジェクトを表示」のコマンドが1つ: ${JSON.stringify(cmds.map((c) => c.title))}`);
});

test('manifest（仕様4）: contributes.localizations に自分の ID（sukuna.recent-projects）の ja の項目があり、path は dist/ の下', () => {
  assert.deepEqual(checkBuiltinLocalizations(manifest()), []);
  const own = manifest().contributes.localizations.flatMap((l) => l.translations.filter((t) => t.id === 'sukuna.recent-projects').map((t) => ({ lang: l.languageId, path: t.path })));
  assert.deepEqual(own.map((o) => o.lang), ['ja']);
});

test('manifest（仕様5）: dependencies・optionalDependencies が無い。devDependencies の版は固定', () => {
  const m = manifest();
  assert.equal(m.dependencies, undefined);
  assert.equal(m.optionalDependencies, undefined);
  for (const [k, v] of Object.entries(m.devDependencies ?? {})) assert.match(v, /^\d+\.\d+\.\d+$/, `${k}: ${v}`);
});

test('manifest: 設定（contributes.configuration）にトークン・URL・通信先を置かない。キーは recentProjects. で始まる', () => {
  const props = manifest().contributes?.configuration?.properties ?? {};
  for (const [k, v] of Object.entries(props)) {
    assert.match(k, /^recentProjects\./, k);
    assert.ok(!/token|secret|url|endpoint|server/i.test(k), k);
    if (v.description !== undefined) assert.match(v.description, JA, `${k} の description が日本語でない`);
  }
});

test('manifest: untrustedWorkspaces を妨げない（空の窓は信頼されていない状態でも使える）', () => {
  const cap = manifest().capabilities?.untrustedWorkspaces;
  assert.ok(cap === undefined || cap.supported === true || cap.supported === 'limited', JSON.stringify(cap));
});

// ---------------------------------------------------------------------------------------------------------------
// 仕様5: 外への通信の API を使わない（src と、あれば dist）
// ---------------------------------------------------------------------------------------------------------------
const FORBIDDEN = [
  [/\bfetch\s*\(/, 'fetch('],
  [/\bXMLHttpRequest\b/, 'XMLHttpRequest'],
  [/\bWebSocket\b/, 'WebSocket'],
  [/\bEventSource\b/, 'EventSource'],
  [/sendBeacon/, 'sendBeacon'],
  [/\bopenExternal\b/, 'vscode.env.openExternal'],
  [/\basExternalUri\b/, 'asExternalUri'],
  [/(?:from|require\s*\()\s*['"](?:node:)?(?:https?|http2|net|tls|dns|dgram|child_process|worker_threads|cluster|inspector)['"]/, '通信・子プロセスの node モジュール'],
  [/\bundici\b|\baxios\b|\bgot\s*\(|\bnode-fetch\b/, 'HTTP の部品'],
  [/\bsendTelemetry|TelemetryReporter|\bcreateTelemetryLogger\b/, 'テレメトリ'],
];
const codeFiles = () => [...walk(SRC, ['.mts', '.ts', '.mjs', '.js']), ...walk(path.join(EXT, 'dist'), ['.js'])];

test('通信（仕様5）: src に、外への通信・子プロセス・テレメトリの API が無い。実装のファイルがある', () => {
  const files = walk(SRC, ['.mts', '.ts', '.mjs', '.js']);
  assert.ok(files.length >= 1, 'extensions-src/recent-projects/src/ にコードが無い');
  assert.ok(files.some((f) => /extension\.m?ts$/.test(f)), 'src/extension.mts（入口）が無い');
});
for (const [re, label] of FORBIDDEN) {
  test(`通信（仕様5）: コードに ${label} が無い`, () => {
    const hits = codeFiles().filter((f) => re.test(stripComments(fs.readFileSync(f, 'utf8'))));
    assert.deepEqual(hits.map((f) => path.relative(REPO, f)), []);
  });
}
test('通信（仕様5）: コードに http(s):// の URL が無い（SVG の名前空間 w3.org だけは可）', () => {
  const bad = [];
  for (const f of codeFiles()) {
    for (const m of stripComments(fs.readFileSync(f, 'utf8')).matchAll(/https?:\/\/[^\s'"`)<>]+/gi)) {
      if (!/^https?:\/\/www\.w3\.org\//i.test(m[0])) bad.push(`${path.relative(REPO, f)}: ${m[0]}`);
    }
  }
  assert.deepEqual(bad, []);
});
test('通信（仕様5）: package.json に http(s):// の URL が無い（repository・homepage・bugs も置かない）', () => {
  const text = fs.readFileSync(manifestPath, 'utf8');
  assert.deepEqual(text.match(/https?:\/\/[^\s"]+/gi) ?? [], []);
});

// ---------------------------------------------------------------------------------------------------------------
// 一覧の作り方（仕様2）: toEntries
// ---------------------------------------------------------------------------------------------------------------
test('toEntries: ファイル（files と fileUri）を除き、フォルダーとワークスペースだけを返す', () => {
  const toEntries = need('toEntries');
  const raw = {
    workspaces: [folder('/c:/dev/a'), workspace('/c:/dev/w/team.code-workspace'), file('/c:/dev/x.txt'), folder('/c:/dev/b')],
    files: [file('/c:/dev/f1.md'), file('/c:/dev/f2.md')],
  };
  const r = toEntries(raw);
  assert.equal(r.length, 3);
  assert.deepEqual(r.map((e) => e.kind), ['folder', 'workspace', 'folder']);
});

test('toEntries: 新しい順。入ってきた順（本家の一覧の順）を並べ替えない（名前順などにしない）', () => {
  const r = need('toEntries')(recent(folder('/c:/dev/zeta'), folder('/c:/dev/alpha'), folder('/c:/dev/mid')));
  assert.deepEqual(r.map((e) => e.name), ['zeta', 'alpha', 'mid']);
});

test('toEntries: フォルダーは名前（最後の部分）と場所（親のパス）を出す', () => {
  const [e] = need('toEntries')(recent(folder('/c:/Users/u/dev/alpha')));
  assert.equal(e.kind, 'folder');
  assert.equal(e.name, 'alpha');
  assert.equal(norm(e.location), 'c:/users/u/dev');
});

test('toEntries: 末尾が / のパスでも、名前が空にならない', () => {
  const [e] = need('toEntries')(recent(folder('/c:/Users/u/dev/alpha/')));
  assert.equal(e.name, 'alpha');
  assert.equal(norm(e.location), 'c:/users/u/dev');
});

test('toEntries: 日本語・空白・記号を含む名前と場所をそのまま出す', () => {
  const r = need('toEntries')(recent(folder('/c:/作業 フォルダ/プロジェクト (旧)'), folder('/d:/a&b/c#d')));
  assert.equal(r[0].name, 'プロジェクト (旧)');
  assert.equal(norm(r[0].location), 'c:/作業 フォルダ');
  assert.equal(r[1].name, 'c#d');
  assert.equal(norm(r[1].location), 'd:/a&b');
});

test('toEntries: ワークスペースは kind が workspace。名前に .code-workspace を付けない。場所は設定ファイルの親', () => {
  const [e] = need('toEntries')(recent(workspace('/c:/dev/w/team.code-workspace')));
  assert.equal(e.kind, 'workspace');
  assert.ok(e.name.includes('team'), e.name);
  assert.ok(!/\.code-workspace/i.test(e.name), e.name);
  assert.equal(norm(e.location), 'c:/dev/w');
});

test('toEntries: フォルダーとワークスペースが混ざっても順番を保つ', () => {
  const r = need('toEntries')(recent(workspace('/c:/w/one.code-workspace'), folder('/c:/dev/two'), workspace('/c:/w/three.code-workspace')));
  assert.deepEqual(r.map((e) => e.kind), ['workspace', 'folder', 'workspace']);
  assert.ok(r[0].name.includes('one') && r[1].name === 'two' && r[2].name.includes('three'));
});

test('toEntries: 場所が親を持たない項目（ドライブの直下 /c:/ ・ルート /）でも落ちず、名前が空でなく、場所は文字列', () => {
  const r = need('toEntries')(recent(folder('/c:/'), folder('/c:'), folder('/')));
  assert.equal(r.length, 3);
  for (const e of r) {
    assert.equal(typeof e.name, 'string');
    assert.ok(e.name.length > 0, `名前が空: ${JSON.stringify(e)}`);
    assert.equal(typeof e.location, 'string');
  }
});

test('toEntries: 壊れた項目（folderUri も workspace も無い、path が無い）は捨て、ほかを落とさない', () => {
  const r = need('toEntries')({ workspaces: [{}, { label: 'x' }, { folderUri: {} }, folder('/c:/dev/ok'), null, { workspace: {} }], files: [] });
  assert.deepEqual(r.map((e) => e.name), ['ok']);
});

test('toEntries: 空・欠けた入力（workspaces が無い・空・undefined）は空の配列', () => {
  const toEntries = need('toEntries');
  assert.deepEqual(toEntries({ workspaces: [], files: [] }), []);
  assert.deepEqual(toEntries({ files: [file('/c:/a.txt')] }), []);
  assert.deepEqual(toEntries({}), []);
  assert.deepEqual(toEntries(undefined), []);
  assert.deepEqual(toEntries(null), []);
});

test('toEntries: 入力を書き換えない', () => {
  const raw = { workspaces: [folder('/c:/dev/a'), file('/c:/dev/f')], files: [file('/c:/dev/g')] };
  const before = JSON.stringify(raw);
  need('toEntries')(raw);
  assert.equal(JSON.stringify(raw), before);
});

// ---------------------------------------------------------------------------------------------------------------
// 画面（仕様2: 初めは5件と「すべて表示（N）」。空の一覧のときの表示）: renderHtml
// ---------------------------------------------------------------------------------------------------------------
const entriesOf = (n) => need('toEntries')(many(n));

test('renderHtml: 5件以下はそのまま全部。「すべて表示」を出さない（0〜5件）', () => {
  for (const n of [1, 3, 5]) {
    const h = html(entriesOf(n));
    for (const nm of names(n)) assert.equal(count(h, nm) >= 1, true, `${n}件: ${nm}`);
    assert.ok(!h.includes('すべて表示'), `${n}件で「すべて表示」が出ている`);
  }
});

test('renderHtml: 6件は上から5件と「すべて表示（6）」。6件目は出ない', () => {
  const h = html(entriesOf(6));
  for (const nm of names(5)) assert.ok(h.includes(nm), nm);
  assert.ok(!h.includes('p06'), '6件目が初めから出ている');
  assert.ok(h.includes('すべて表示（6）'), '「すべて表示（6）」（全角の括弧）が無い');
});

test('renderHtml: 件数 N は全件の数（12件なら「すべて表示（12）」。残りの数の7ではない）', () => {
  const h = html(entriesOf(12));
  assert.ok(h.includes('すべて表示（12）'));
  assert.ok(!h.includes('すべて表示（7）'));
  assert.equal(count(h, 'すべて表示'), 1, '「すべて表示」は1か所');
});

test('renderHtml: 広げたとき（expanded）は全件が出る。「すべて表示」の行は出ない', () => {
  const h = html(entriesOf(12), { expanded: true });
  for (const nm of names(12)) assert.ok(h.includes(nm), nm);
  assert.ok(!h.includes('すべて表示'));
});

test('renderHtml: 新しい順（入力の順）に並ぶ', () => {
  const h = html(need('toEntries')(recent(folder('/c:/dev/zeta'), folder('/c:/dev/alpha'), folder('/c:/dev/mid'))));
  assert.ok(h.indexOf('zeta') < h.indexOf('alpha') && h.indexOf('alpha') < h.indexOf('mid'));
});

test('renderHtml: 各行に名前と場所の両方が出る', () => {
  const h = html(need('toEntries')(recent(folder('/c:/Users/u/dev/alpha'))));
  assert.ok(h.includes('alpha'));
  assert.ok(/c:[\\/]+Users[\\/]+u[\\/]+dev/i.test(h.replace(/&#x?[0-9a-f]+;/gi, (m) => m)), '場所（親のパス）が出ていない');
});

test('renderHtml（空の一覧）: 日本語の案内を出し、行も「すべて表示」も出さない。HTML として空でない', () => {
  const h = html([]);
  assert.ok(h.length > 100);
  assert.match(h, JA);
  assert.match(h, /最近/);
  assert.ok(h.includes('最近開いたフォルダーとワークスペースはありません。'), '空の一覧の文言（蒙恬の handoff-notes.md の2節）');
  assert.ok(!h.includes('すべて表示'));
  assert.match(h, /<h1|<h2|<title|class=/i, '見出しなどの構造がある');
});

test('renderHtml（空の一覧）: 「最近のプロジェクト」の見出しは出る（台本の環境は一覧が空。何も無いと壊れて見える）', () => {
  assert.ok(html([]).includes('最近のプロジェクト'));
});

test('renderHtml: 画面の言語は日本語（見出し「最近のプロジェクト」。英語の Recent を出さない）', () => {
  const h = html(entriesOf(6));
  assert.ok(h.includes('最近のプロジェクト'));
  assert.ok(!/\bRecent\b/.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), '英語の見出しが残っている');
  assert.match(h, /<html[^>]*\blang="ja"/i, 'lang="ja"');
});

test('renderHtml（HTML の逃がし）: 名前・場所の < > & " \' は文字として出す。タグとして効かせない', () => {
  const entries = need('toEntries')(recent(folder('/c:/a&b/<img src=x onerror=alert(1)>'), folder('/c:/dev/"q"\'s')));
  const h = html(entries);
  assert.ok(!h.includes('<img src=x'), 'タグが逃がされていない');
  assert.ok(!/onerror=alert\(1\)>(?!&)/.test(h.replace(/&lt;img src=x onerror=alert\(1\)&gt;/g, '')), '属性として効く形が残っている');
  assert.ok(h.includes('&lt;img'), '< が &lt; になっていない');
  assert.ok(h.includes('a&amp;b'), '& が &amp; になっていない');
});

test('renderHtml（外への通信なし）: CSP が default-src \'none\'。外の URL・外のスクリプト・画像・CSS を読まない', () => {
  const h = html(entriesOf(6));
  const csp = /Content-Security-Policy[^>]*content="([^"]*)"/i.exec(h)?.[1];
  assert.ok(csp, 'CSP の meta が無い');
  assert.match(csp, /default-src\s+'none'/);
  assert.ok(!/connect-src/.test(csp) || /connect-src\s+'none'/.test(csp), `connect-src が none でない: ${csp}`);
  assert.ok(!/https?:|\*(?!\/)/.test(csp.replace(/vscode-[a-z-]*:/g, '')), `CSP が外を許している: ${csp}`);
  assert.deepEqual((h.match(/\b(?:src|href|action)\s*=\s*["']\s*(?:https?:)?\/\/[^"']*/gi) ?? []), [], '外の URL を読み込む属性');
  assert.deepEqual(h.match(/https?:\/\/(?!www\.w3\.org)[^\s"'<>]+/gi) ?? [], []);
});

test('renderHtml（CSP）: スクリプトは nonce つきだけ。インラインの on*= 属性を使わない', () => {
  const h = html(entriesOf(6), { nonce: 'abc123XYZ' });
  const tags = h.match(/<script\b[^>]*>/gi) ?? [];
  for (const t of tags) assert.ok(/nonce="abc123XYZ"/.test(t), `nonce の無い script: ${t}`);
  assert.ok(!/\son(?:click|load|error|mouseover)\s*=/i.test(h), 'インラインのイベント属性（CSP で止まる）');
  assert.ok(!/unsafe-inline'(?![^;]*nonce)/.test(h) || /nonce-abc123XYZ/.test(h));
});

test('renderHtml（仕様4）: 色はテーマに合わせる。--vscode-* の変数を使い、色の直書き（#hex・rgb()）が無い', () => {
  const h = html(entriesOf(6));
  assert.match(h, /var\(--vscode-[a-zA-Z-]+/);
  const withoutScript = h.replace(/<script[\s\S]*?<\/script>/g, '');
  assert.deepEqual(withoutScript.match(/#[0-9a-fA-F]{3,8}\b(?![^<]*>)/g)?.filter((x) => !/&#/.test(x)) ?? [], [], '色の直書き');
  assert.ok(!/\brgba?\(/i.test(withoutScript), 'rgb() の直書き');
});

// ---------------------------------------------------------------------------------------------------------------
// 起動の判断（仕様1）: isEmptyWindow・shouldShowOnStartup（src/startup.mts。蒙恬の handoff-notes.md の2節）
// ---------------------------------------------------------------------------------------------------------------
const FOLDER = [{ uri: U('/c:/dev/a') }];
const WSFILE = U('/c:/dev/w/team.code-workspace');
test('shouldShowOnStartup: 空の窓（フォルダーもワークスペースも無い）でタブが0のときだけ true', () => {
  const f = need('shouldShowOnStartup');
  assert.equal(f({ workspaceFile: undefined, workspaceFolders: undefined, openTabCount: 0 }), true);
  assert.equal(f({ workspaceFile: null, workspaceFolders: null, openTabCount: 0 }), true);
});
test('shouldShowOnStartup: フォルダーを開いた窓では false', () => {
  assert.equal(need('shouldShowOnStartup')({ workspaceFile: undefined, workspaceFolders: FOLDER, openTabCount: 0 }), false);
});
test('shouldShowOnStartup: ワークスペースのファイルを開いた窓では false（フォルダーが空でも）', () => {
  const f = need('shouldShowOnStartup');
  assert.equal(f({ workspaceFile: WSFILE, workspaceFolders: FOLDER, openTabCount: 0 }), false);
  assert.equal(f({ workspaceFile: WSFILE, workspaceFolders: [], openTabCount: 0 }), false);
});
test('shouldShowOnStartup: 無題のワークスペース（workspaceFile が untitled:、workspaceFolders が []）は空の窓ではない', () => {
  assert.equal(need('shouldShowOnStartup')({ workspaceFile: { scheme: 'untitled', path: '/1700000000000' }, workspaceFolders: [], openTabCount: 0 }), false);
});
test('shouldShowOnStartup: 空の窓でもタブが復元されている（1つ以上）なら false（復元された窓では出さない）', () => {
  const f = need('shouldShowOnStartup');
  assert.equal(f({ workspaceFile: undefined, workspaceFolders: undefined, openTabCount: 1 }), false);
  assert.equal(f({ workspaceFile: undefined, workspaceFolders: undefined, openTabCount: 7 }), false);
});
test('isEmptyWindow: workspaceFile と workspaceFolders の両方が無い（undefined か null）ときだけ true', () => {
  const f = need('isEmptyWindow');
  assert.equal(f({ workspaceFile: undefined, workspaceFolders: undefined }), true);
  assert.equal(f({ workspaceFile: null, workspaceFolders: null }), true);
  assert.equal(f({ workspaceFile: undefined, workspaceFolders: FOLDER }), false);
  assert.equal(f({ workspaceFile: WSFILE, workspaceFolders: undefined }), false);
});
test('startup: コマンド ID は package.json の contributes.commands と同じ（COMMAND_SHOW）', () => {
  assert.equal(pure.COMMAND_SHOW, manifest().contributes.commands[0].command);
  assert.ok(typeof pure.VIEW_TYPE === 'string' && pure.VIEW_TYPE.length > 0);
});

// ---------------------------------------------------------------------------------------------------------------
// 画面からの知らせ（仕様3）: parseMessage(msg, generation, count)（src/html.mts）
// ---------------------------------------------------------------------------------------------------------------
test('parseMessage: 世代が合い、範囲の中の open は { type: "open", index }。expand は { type: "expand" }', () => {
  const p = need('parseMessage');
  assert.deepEqual(p({ type: 'open', index: 2, generation: 7 }, 7, 5), { type: 'open', index: 2 });
  assert.deepEqual(p({ type: 'open', index: 0, generation: 7 }, 7, 5), { type: 'open', index: 0 });
  assert.deepEqual(p({ type: 'open', index: 4, generation: 7 }, 7, 5), { type: 'open', index: 4 });
  assert.deepEqual(p({ type: 'expand', generation: 7 }, 7, 5), { type: 'expand' });
});
test('parseMessage: 古い画面（世代が違う）からの押下は無視する', () => {
  const p = need('parseMessage');
  assert.equal(p({ type: 'open', index: 1, generation: 6 }, 7, 5), null);
  assert.equal(p({ type: 'expand', generation: 8 }, 7, 5), null);
  assert.equal(p({ type: 'open', index: 1 }, 7, 5), null);
});
test('parseMessage: 範囲の外（負・件数以上・小数・文字列・NaN）の index は無視する', () => {
  const p = need('parseMessage');
  for (const index of [-1, 5, 99, 1.5, '1', NaN, null, undefined, Infinity]) assert.equal(p({ type: 'open', index, generation: 7 }, 7, 5), null, String(index));
  assert.equal(p({ type: 'open', index: 0, generation: 7 }, 7, 0), null, '0件のとき');
});
test('parseMessage: 知らない type・形の違うもの（null・文字列・配列・数）は null。落ちない', () => {
  const p = need('parseMessage');
  for (const m of [null, undefined, 'open', 3, [], {}, { type: 'delete', index: 0, generation: 7 }, { type: 'open', generation: 7 }, { type: 123, generation: 7 }]) assert.equal(p(m, 7, 5), null, JSON.stringify(m));
});

// ---------------------------------------------------------------------------------------------------------------
// toEntries に vscode.Uri そのもの（ゲッターを持つ物）を渡しても同じ結果（拡張ホストでは revive された Uri が来る）
// ---------------------------------------------------------------------------------------------------------------
test('toEntries: scheme・authority・path がゲッターの Uri でも、plain な UriComponents と同じ結果', () => {
  class FakeUri {
    #p;
    constructor(p) { this.#p = p; }
    get scheme() { return 'file'; }
    get authority() { return ''; }
    get path() { return this.#p; }
    get fsPath() { return this.#p.replace(/^\//, '').replace(/\//g, '\\'); }
  }
  const toEntries = need('toEntries');
  const a = toEntries({ workspaces: [{ folderUri: new FakeUri('/c:/Users/u/dev/alpha') }, { workspace: { id: 'x', configPath: new FakeUri('/c:/w/team.code-workspace') } }], files: [] });
  const b = toEntries(recent(folder('/c:/Users/u/dev/alpha'), workspace('/c:/w/team.code-workspace')));
  assert.deepEqual(a.map((e) => [e.kind, e.name, norm(e.location)]), b.map((e) => [e.kind, e.name, norm(e.location)]));
});

// ---------------------------------------------------------------------------------------------------------------
// 自前の組み込み拡張の道（仕様: 組み込み拡張として版に入る）。notion-sync が通っている道に recent-projects を足したこと
// ---------------------------------------------------------------------------------------------------------------
test('道: scripts/build.mjs の OWN_EXTENSIONS に recent-projects がある', () => {
  assert.ok(BUILD_OWN.includes('recent-projects'), JSON.stringify(BUILD_OWN));
});
test('道: scripts/lib/apply/classify.mjs の OWN_EXTENSIONS に recent-projects がある（未分類の拡張として止めない）', async () => {
  const m = await import(pathToFileURL(path.join(REPO, 'scripts', 'lib', 'apply', 'classify.mjs')).href);
  assert.ok(m.OWN_EXTENSIONS.includes('recent-projects'), JSON.stringify(m.OWN_EXTENSIONS));
  assert.deepEqual(m.findUnclassifiedExtensions(['mydist', 'recent-projects', 'newone'], { keep: [] }, []).map((x) => x.name), ['newone']);
});
test('道: builtin/keep.json の own に recent-projects と理由がある。build・classify の一覧と同じ', async () => {
  const keep = readJson(path.join(REPO, 'builtin', 'keep.json'));
  const e = keep.own.find((o) => o.name === 'recent-projects');
  assert.ok(e, 'own に recent-projects が無い');
  assert.ok(e.reason && e.reason.length > 10);
  const cls = await import(pathToFileURL(path.join(REPO, 'scripts', 'lib', 'apply', 'classify.mjs')).href);
  assert.deepEqual([...BUILD_OWN].sort(), keep.own.map((o) => o.name).sort());
  assert.deepEqual([...cls.OWN_EXTENSIONS].sort(), keep.own.map((o) => o.name).sort());
});
test('道: scripts/l10n-ja.mjs の自前の拡張の一覧に recent-projects がある（直書きの文言を数える・訳の束を見る）', () => {
  const t = fs.readFileSync(path.join(REPO, 'scripts', 'l10n-ja.mjs'), 'utf8');
  const m = /OWN_FOLDERS\s*=\s*new Set\(\[([^\]]*)\]\)/.exec(t);
  assert.ok(m, 'OWN_FOLDERS が見つからない');
  assert.ok(/["']recent-projects["']/.test(m[1]), m[1]);
});
test('道: scripts/apply.mjs が recent-projects を組み込み拡張として写す対象にしている', () => {
  const t = fs.readFileSync(path.join(REPO, 'scripts', 'apply.mjs'), 'utf8');
  assert.ok(/for \(const name of \[[^\]]*["']recent-projects["']/.test(t), 'apply.mjs の自前の組み込み拡張の列に recent-projects が無い');
});

// apply（--dry-run）で、recent-projects が写す一覧に入る
let sb;
const w = (p, s) => writeFile(p, s);
function runNode(args) {
  return spawnSync(process.execPath, args, { cwd: REPO, encoding: 'utf8', windowsHide: true, timeout: 120000 });
}
function git(cwd, ...args) {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', windowsHide: true });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
}
test('道: apply --dry-run で、dist のある recent-projects が写す一覧（builtinExtensions.copied）に入り、止まらない', () => {
  sb = makeSandbox('tests-recent-');
  try {
    const wt = path.join(sb, 'wt');
    w(path.join(wt, 'product.json'), '{"nameShort":"X","version":"1.0.0"}\n');
    w(path.join(wt, 'package.json'), '{"name":"code-oss-dev","version":"1.0.0"}\n');
    w(path.join(wt, 'extensions', 'dummy', 'package.json'), '{"name":"dummy"}\n');
    git(wt, 'init', '-q');
    git(wt, 'add', '-A');
    git(wt, 'commit', '-q', '-m', 'base');
    const ext = path.join(sb, 'ext');
    w(path.join(ext, 'mydist', 'package.json'), '{"name":"mydist","publisher":"sukuna","version":"0.0.1","displayName":"Sukuna の既定"}\n');
    const lp = (rel) => path.join(ext, 'language-pack-ja', rel);
    w(lp('package.json'), JSON.stringify({ name: 'language-pack-ja', publisher: 'sukuna', version: '0.0.1', contributes: { localizations: [{ languageId: 'ja', translations: [{ id: 'vscode', path: './dist/translations/main.i18n.json' }] }] } }));
    w(lp('dist/translations/main.i18n.json'), '{"version":"1.0.0","contents":{}}');
    w(path.join(ext, 'recent-projects', 'package.json'), JSON.stringify({ name: 'recent-projects', publisher: 'sukuna', version: '0.0.1', main: './dist/extension.js' }));
    w(path.join(ext, 'recent-projects', 'dist', 'extension.js'), 'exports.activate=()=>{};exports.deactivate=()=>{};');
    for (const d of ['removals', 'patches', 'manifests']) fs.mkdirSync(path.join(sb, d), { recursive: true });
    w(path.join(sb, 'overlay.json'), '{}');
    w(path.join(sb, 'lock.json'), '[]');
    const out = path.join(sb, 'checks.json');
    const r = runNode(['scripts/apply.mjs', wt, '--label', 'recent-tests', '--dry-run', '--removals', path.join(sb, 'removals'), '--patches', path.join(sb, 'patches'),
      '--assets', path.join(sb, 'no-assets'), '--overlay', path.join(sb, 'overlay.json'), '--keep', path.join(sb, 'no-keep.json'), '--extensions-src', ext,
      '--lock', path.join(sb, 'lock.json'), '--manifests', path.join(sb, 'manifests'), '--checks-out', out]);
    assert.ok(fs.existsSync(out), r.stderr + r.stdout);
    const rec = readJson(out);
    assert.equal(rec.stoppedAt, null, JSON.stringify(rec.stoppedAt));
    const copied = rec.builtinExtensions.copied.map((c) => c.name);
    assert.ok(copied.includes('recent-projects'), `写す一覧: ${copied.join(', ')}`);
  } finally {
    removeSandbox(sb);
  }
});
