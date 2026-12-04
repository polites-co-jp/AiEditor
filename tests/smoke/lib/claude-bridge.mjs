// Claude Code のログ（Claude VSCode.log）から、付帯の通信の包括の変数が効いていないかを見る。
// 根拠: docs/user-decisions.md「裁定（2026-12-04、Sukuna の Claude で Remote Control が使えない件）」、
//       tasks/2026-12-04-remote-control/env-vars-decision.md の4節（2.1.322 のコード。gt() が essential-traffic-only の判定で、包括の変数のときだけ真）。
// 差し戻し（2026-12-04 リーダーの判断）: `bridge not enabled` は未ログインでも出るので合否に使わない。確かな印は `essential-traffic-only` だけ。
// 純粋な関数だけを置く（ファイルは読まない）。run.mjs の claude-code の組から呼ぶ。

export const ESSENTIAL_TRAFFIC_ONLY = /essential-traffic-only/i;
export const BRIDGE_NOT_ENABLED = /\[bridge:repl\]\s*Skipping:\s*bridge not enabled/i;
export const AUTO_ENABLE_FAILED = /Remote Control auto-enable failed/i;
export const CLAUDE_LAUNCHED = /Launching Claude on channel/i;

const count = (re, text) => (text.match(new RegExp(re.source, 'gi')) ?? []).length;

/**
 * @param {string} log Claude VSCode.log の本文
 * @returns {{ status: 'pass'|'fail'|'info', launched: boolean, essentialTrafficOnly: number, bridgeNotEnabled: number, autoEnableFailed: number, detail: string }}
 *  - essential-traffic-only が出ている: fail（包括の変数が効いている。起動の印の有無より先に見る）
 *  - claude.exe が起動していない: info（見られないだけ）
 *  - それ以外: pass。ただし bridge not enabled・auto-enable failed の回数は detail に残す（記録だけ。未ログインでも出る）
 */
export function checkClaudeBridge(log) {
  const text = String(log ?? '');
  const launched = CLAUDE_LAUNCHED.test(text);
  const essentialTrafficOnly = count(ESSENTIAL_TRAFFIC_ONLY, text);
  const bridgeNotEnabled = count(BRIDGE_NOT_ENABLED, text);
  const autoEnableFailed = count(AUTO_ENABLE_FAILED, text);
  const base = { launched, essentialTrafficOnly, bridgeNotEnabled, autoEnableFailed };
  const note = `記録: bridge not enabled ${bridgeNotEnabled} 回、auto-enable failed ${autoEnableFailed} 回（未ログインでも出るので合否にしない）`;
  // essential-traffic-only は起動の印より先に見る（印の文言が変わっても、確かな印があれば fail にする）
  if (essentialTrafficOnly) {
    return { ...base, status: 'fail', detail: `essential-traffic-only が ${essentialTrafficOnly} 回出ている（付帯の通信の包括の変数が効いている）。${note}` };
  }
  if (!launched) {
    return { ...base, status: 'info', detail: `claude.exe が起動していない（Launching Claude on channel が無い）ので見られない。${note}` };
  }
  return { ...base, status: 'pass', detail: `essential-traffic-only は出ていない。${note}` };
}
