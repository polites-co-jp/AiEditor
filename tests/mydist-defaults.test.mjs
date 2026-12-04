// mydist の既定（claudeCode.environmentVariables が無いこと）と、スモークの bridge の見分けのテスト。
// 仕様: docs/user-decisions.md 末尾「裁定（2026-12-04、Remote Control の件の続き。Claude Code の通信を止めない）」。
// Sukuna から起動する Claude Code に変数を何も渡さない。キーごと外す（包括の変数も個別の変数も MARKETPLACE_AUTOINSTALL も）。
// Run: node --test tests/mydist-defaults.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkClaudeBridge } from './smoke/lib/claude-bridge.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'extensions-src', 'mydist', 'package.json'), 'utf8'));
const defaults = pkg.contributes.configurationDefaults;
const KEY = 'claudeCode.environmentVariables';

// 仕様（2026-12-04 の続きの裁定）: Claude Code に変数を何も渡さない。キーごと無い
function problemsOf(d) {
  const out = [];
  if (Object.prototype.hasOwnProperty.call(d, KEY)) out.push(`${KEY} がある`);
  if (/NONESSENTIAL_TRAFFIC|DISABLE_TELEMETRY|DISABLE_ERROR_REPORTING|DISABLE_AUTOUPDATER|MARKETPLACE_AUTOINSTALL/.test(JSON.stringify(d))) out.push('Claude Code の通信を止める変数の名前が書かれている');
  return out;
}

test('mydist: configurationDefaults に claudeCode.environmentVariables が無い（Claude Code に変数を渡さない）', () => {
  assert.equal(Object.prototype.hasOwnProperty.call(defaults, KEY), false);
  assert.deepEqual(problemsOf(defaults), []);
});

test('mydist: package.json のどこにも claudeCode.environmentVariables・包括の変数が書かれていない', () => {
  const text = JSON.stringify(pkg);
  assert.equal(text.includes('claudeCode.environmentVariables'), false);
  assert.equal(text.includes('NONESSENTIAL_TRAFFIC'), false);
});

test('mydist: ほかの既定は残っている（壊していない）', () => {
  assert.equal(defaults['chat.disableAIFeatures'], true);
  assert.equal(defaults['workbench.colorTheme'], 'Light Modern');
  assert.equal(defaults['basedpyright.importStrategy'], 'useBundled');
  assert.equal(defaults['workbench.startupEditor'], 'none');
  assert.equal(defaults['json.schemaDownload.enable'], false);
  assert.equal(defaults['npm.fetchOnlinePackageInfo'], false);
  assert.ok(Array.isArray(pkg.contributes.keybindings) && pkg.contributes.keybindings.length > 0);
});

// 検査そのものの確かめ（直す前の形で落ち、直した後の形で通る）
test('検査: 直す前（変数のキーがある）は落ち、キーを外した形は通る', () => {
  const before = { ...defaults, [KEY]: [{ name: 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC', value: '1' }] };
  assert.ok(problemsOf(before).length >= 1);
  const { [KEY]: _drop, ...after } = before;
  assert.deepEqual(problemsOf(after), []);
  assert.ok(problemsOf({ [KEY]: [] }).length >= 1, '空の配列でも、キーがあれば落ちる');
});

// ---- スモークの bridge の見分け（tests/smoke/lib/claude-bridge.mjs）----
const launched = '[info] Launching Claude on channel abc\n';

test('bridge: 起動していない回は info（見られないだけ）', () => {
  assert.equal(checkClaudeBridge('').status, 'info');
  assert.equal(checkClaudeBridge('[bridge:repl] Skipping: bridge not enabled').status, 'info');
});

test('bridge: essential-traffic-only が出たら fail（Grove の行）', () => {
  const r = checkClaudeBridge(`${launched}Failed to fetch Grove notice config: essential-traffic-only\n`);
  assert.equal(r.status, 'fail');
  assert.equal(r.essentialTrafficOnly, 1);
});

test('bridge: 2026-12-04 の誤りのログ（3行そろい）は fail（essential-traffic-only があるため）', () => {
  const log = `${launched}Failed to fetch Grove notice config: essential-traffic-only\n[bridge:repl] Skipping: bridge not enabled\nRemote Control auto-enable failed: Error: Remote Control initialization failed\n`;
  const r = checkClaudeBridge(log);
  assert.equal(r.status, 'fail');
  assert.equal(r.bridgeNotEnabled, 1);
  assert.equal(r.autoEnableFailed, 1);
});

test('bridge: bridge not enabled と auto-enable failed だけ（未ログインでも出る）は fail にしない。回数は記録する', () => {
  const log = `${launched}[bridge:repl] Skipping: bridge not enabled\nRemote Control auto-enable failed: Error: x\nRemote Control auto-enable failed: Error: y\n`;
  const r = checkClaudeBridge(log);
  assert.notEqual(r.status, 'fail');
  assert.equal(r.bridgeNotEnabled, 1);
  assert.equal(r.autoEnableFailed, 2);
  assert.match(r.detail, /bridge not enabled 1 回/);
  assert.match(r.detail, /auto-enable failed 2 回/);
});

test('bridge: どれも出ていなければ pass', () => {
  const r = checkClaudeBridge(`${launched}[bridge:repl] connected wss://bridge.claudeusercontent.com\n`);
  assert.equal(r.status, 'pass');
});

test('bridge: 未ログインらしい文言は合否に使わない（essential-traffic-only が無ければ pass）', () => {
  assert.equal(checkClaudeBridge(`${launched}Not logged in\n`).status, 'pass');
  assert.equal(checkClaudeBridge(`${launched}Not logged in\n[bridge:repl] Skipping: bridge not enabled\n`).status, 'pass');
});

test('bridge: 未ログインでも essential-traffic-only が出ていれば fail', () => {
  assert.equal(checkClaudeBridge(`${launched}Not logged in\nessential-traffic-only\n`).status, 'fail');
});

test('bridge: 起動の印（Launching Claude on channel）が無くても、essential-traffic-only があれば fail', () => {
  const r = checkClaudeBridge('Failed to fetch Grove notice config: essential-traffic-only\n');
  assert.equal(r.status, 'fail');
  assert.equal(r.launched, false);
  assert.equal(r.essentialTrafficOnly, 1);
});

