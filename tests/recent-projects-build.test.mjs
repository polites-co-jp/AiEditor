// recent-projects の単体のビルド（型検査を含む）を流し、作った dist の3ファイルが、リポジトリに入っている dist と同じ
// （SHA-256 が一致）ことを見る。検証（tasks/2026-12-06-recent-projects-verify/verification-recent-projects.md の5節、T2）。
// 作り方は cli-run.test.mjs の notion-sync の build と同じ: 拡張のフォルダを一時の場所へ写して行い、リポジトリの dist と node_modules は
// 書き換えない（出力先を一時の場所に分けた）。build.mjs は ../notion-sync/builtin-l10n.mjs を読むので、それも同じ相対の位置に写す。
// 比べる相手は、リポジトリの dist を今読んだもの（値を決め打ちしない）。ソースを直して dist を作り直し忘れると落ちる。
// 依存の導入（pnpm install --frozen-lockfile）に npm のレジストリの接続（または pnpm のキャッシュ）が要る。P34_SKIP_BUILD=1 で飛ばせる。
// Run: node --test tests/recent-projects-build.test.mjs
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO, makeSandbox, removeSandbox } from './build/helpers.mjs';

const DIST_FILES = ['extension.js', 'panel.js', path.join('i18n', 'sukuna.recent-projects.ja.i18n.json')];
const SRC = path.join(REPO, 'extensions-src', 'recent-projects');
const sha = (f) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const skip = process.env.P34_SKIP_BUILD === '1' ? 'P34_SKIP_BUILD=1' : false;

let sb;
before(() => {
  sb = makeSandbox('tests-rp-build-');
});
after(() => removeSandbox(sb));

test('recent-projects: pnpm run build（型検査・esbuild・入口の確かめ・束・読み込み）が通り、dist の3ファイルがリポジトリの dist と同じ SHA-256', { skip, timeout: 600000 }, () => {
  const before = Object.fromEntries(DIST_FILES.map((f) => [f, sha(path.join(SRC, 'dist', f))]));
  const dst = path.join(sb, 'extensions-src', 'recent-projects');
  fs.cpSync(SRC, dst, { recursive: true, filter: (p) => !/[\\/](node_modules|dist)([\\/]|$)/.test(p) });
  fs.mkdirSync(path.join(sb, 'extensions-src', 'notion-sync'), { recursive: true });
  fs.copyFileSync(path.join(REPO, 'extensions-src', 'notion-sync', 'builtin-l10n.mjs'), path.join(sb, 'extensions-src', 'notion-sync', 'builtin-l10n.mjs'));

  const pnpm = (args) => spawnSync('pnpm', ['--dir', dst, ...args], { cwd: sb, encoding: 'utf8', shell: true, timeout: 540000, env: { ...process.env, CI: 'true' } });
  const inst = pnpm(['install', '--frozen-lockfile', '--ignore-scripts']);
  assert.equal(inst.status, 0, `pnpm install: ${(inst.stdout + inst.stderr).slice(-1500)}`);
  const b = pnpm(['run', 'build']);
  assert.equal(b.status, 0, `pnpm run build: ${(b.stdout + b.stderr).slice(-1500)}`);
  for (const line of ['型検査（tsc --noEmit）', '画面の部品を含まない', 'dist/i18n の翻訳の束を作る', 'extension.js: activate・deactivate がある', 'panel.js: showRecentProjects・disposeRecentProjects がある', '翻訳の束がある', '完了']) {
    assert.ok(b.stdout.includes(line), `ビルドの出力に「${line}」が無い`);
  }

  for (const f of DIST_FILES) {
    const built = path.join(dst, 'dist', f);
    assert.ok(fs.existsSync(built), `dist/${f} ができていない`);
    assert.equal(sha(built), sha(path.join(SRC, 'dist', f)), `dist/${f} が、リポジトリの dist と違う（ソースを直して dist を作り直し忘れていないか）`);
  }
  // 出力先を分けたので、リポジトリの dist は書き換わっていない
  for (const f of DIST_FILES) assert.equal(sha(path.join(SRC, 'dist', f)), before[f], `リポジトリの dist/${f} が書き換わった`);
  assert.ok(!fs.existsSync(path.join(SRC, 'dist', '__vscode_stub__.js')), '読み込みの確かめの一時のファイルが、リポジトリの dist に残っていない');
});

test('recent-projects: --no-check なしのビルドは型検査を流す（誤りがあれば止まる）。tsconfig と lockfile がそろっている', () => {
  for (const f of ['tsconfig.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'build.mjs']) assert.ok(fs.existsSync(path.join(SRC, f)), f);
  const pkg = JSON.parse(fs.readFileSync(path.join(SRC, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts?.build, 'node build.mjs');
  const text = fs.readFileSync(path.join(SRC, 'build.mjs'), 'utf8');
  assert.ok(/if \(!args\.has\("--no-check"\)\)/.test(text) && /tsc/.test(text));
});
