// 「最近のプロジェクト」の画面の HTML を作る。vscode に依存しない純粋な部品。
//
// - 外のものは何も読まない（CSP は default-src 'none'。スタイルとスクリプトは nonce つきのインラインだけ）。
// - 色はテーマに合わせる（webview に本体が渡す --vscode-* の CSS 変数だけを使い、色を直に書かない）。
// - 初めは上から INITIAL_COUNT 件と「すべて表示（N）」。広げたとき（expanded）は全件を出す。広げるのは画面のスクリプトが
//   拡張に知らせ、拡張が expanded で作り直す（残りの行を初めから HTML に入れない）。
// - 行を押すと、画面のスクリプトが { type: "open", index, generation } を拡張に送る。generation は一覧を作り直すたびに変わる番号で、
//   古い画面からの押下を取り違えないためのもの。

import type { Entry } from "./recent.mts";

export const INITIAL_COUNT = 5;
export const TITLE = "最近のプロジェクト";

export type RenderOptions = {
  /** 全件を出すか（「すべて表示」を押した後） */
  readonly expanded?: boolean;
  /** スクリプトとスタイルの nonce（毎回変える） */
  readonly nonce: string;
  /** webview の cspSource。外の読み込みを許さないため、CSP には入れない（受け取るだけ） */
  readonly cspSource?: string;
  /** 一覧の世代（押下の取り違えを防ぐ） */
  readonly generation?: number;
  /** 一覧を読めなかったときの知らせ（あれば行の代わりに出す） */
  readonly error?: string;
  /** 初めに出す件数（既定 5） */
  readonly initialCount?: number;
};

/** HTML の本文・属性に入れる文字を逃がす。 */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === '"' ? "&quot;" : "&#39;"));
}

/** 「すべて表示（N）」の文。N は全件の数。 */
export function moreLabel(total: number): string {
  return `すべて表示（${total}）`;
}

export type PanelMessage = { readonly type: "open"; readonly index: number } | { readonly type: "expand" };

/**
 * 画面から届いた知らせを確かめる。形が違う・世代（generation）が今の一覧と違うものは null（無視する）。
 * open の index は今の一覧の範囲（0 以上 count 未満の整数）に限る。
 */
export function parseMessage(msg: unknown, generation: number, count: number): PanelMessage | null {
  if (typeof msg !== "object" || msg === null) return null;
  const m = msg as Record<string, unknown>;
  if (m.generation !== generation) return null;
  if (m.type === "expand") return { type: "expand" };
  if (m.type === "open" && typeof m.index === "number" && Number.isInteger(m.index) && m.index >= 0 && m.index < count) return { type: "open", index: m.index };
  return null;
}

/** 初めに出す行と、「すべて表示」を出すか。 */
export function visibleEntries<T>(entries: readonly T[], expanded: boolean, initialCount: number = INITIAL_COUNT): { shown: readonly T[]; more: boolean } {
  if (expanded || entries.length <= initialCount) return { shown: entries, more: false };
  return { shown: entries.slice(0, initialCount), more: true };
}

const STYLE = `
  body {
    font-family: var(--vscode-font-family);
    font-size: var(--vscode-font-size);
    color: var(--vscode-foreground);
    background-color: var(--vscode-editor-background);
    margin: 0;
    padding: 0;
  }
  main {
    max-width: 640px;
    margin: 0 auto;
    padding: 12vh 32px 32px;
  }
  h1 {
    font-size: 1.15em;
    font-weight: 600;
    margin: 0 0 12px;
    color: var(--vscode-foreground);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: baseline;
    gap: 12px;
    padding: 3px 0;
    min-width: 0;
  }
  a.open, a.more {
    color: var(--vscode-textLink-foreground);
    text-decoration: none;
    cursor: pointer;
    white-space: nowrap;
  }
  a.open:hover, a.more:hover {
    color: var(--vscode-textLink-activeForeground);
    text-decoration: underline;
  }
  a.open:focus-visible, a.more:focus-visible {
    outline: 1px solid var(--vscode-focusBorder);
    outline-offset: 2px;
  }
  .loc {
    color: var(--vscode-descriptionForeground);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }
  .kind {
    color: var(--vscode-descriptionForeground);
  }
  p.note {
    color: var(--vscode-descriptionForeground);
    margin: 4px 0;
  }
  p.error {
    color: var(--vscode-errorForeground);
    margin: 4px 0;
  }
  div.more-row {
    margin-top: 8px;
  }
`;

// 画面のスクリプト。押下を拡張に知らせるだけ（DOM の書き換えも外への通信もしない）。
const SCRIPT = `
  (function () {
    const api = acquireVsCodeApi();
    const gen = Number(document.body.dataset.generation);
    document.addEventListener("click", function (e) {
      const t = e.target instanceof Element ? e.target.closest("a[data-action]") : null;
      if (!t) return;
      e.preventDefault();
      if (t.dataset.action === "open") api.postMessage({ type: "open", index: Number(t.dataset.index), generation: gen });
      else if (t.dataset.action === "expand") api.postMessage({ type: "expand", generation: gen });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== " ") return;
      const t = e.target instanceof Element ? e.target.closest("a[data-action]") : null;
      if (!t) return;
      e.preventDefault();
      t.click();
    });
  })();
`;

function row(e: Entry, index: number): string {
  const kind = e.kind === "workspace" ? "ワークスペース" : "フォルダー";
  const full = typeof e.fullPath === "string" && e.fullPath !== "" ? e.fullPath : e.name;
  return (
    `<li><a class="open" href="#" role="button" data-action="open" data-index="${index}" title="${escapeHtml(full)}" aria-label="${escapeHtml(`${e.name}（${kind}）を開く`)}">${escapeHtml(e.name)}</a>` +
    `<span class="loc" title="${escapeHtml(e.location)}">${escapeHtml(e.location)}</span></li>`
  );
}

/** 画面の HTML を作る。 */
export function renderHtml(entries: readonly Entry[], options: RenderOptions): string {
  const nonce = escapeHtml(String(options.nonce));
  const generation = Number.isInteger(options.generation) ? Number(options.generation) : 0;
  const list = Array.isArray(entries) ? entries : [];
  let body: string;
  if (typeof options.error === "string" && options.error !== "") {
    body =
      `<p class="error">${escapeHtml(options.error)}</p>` +
      `<p class="note">メニューの「ファイル」→「最近使用した項目を開く」からも開けます。</p>`;
  } else if (list.length === 0) {
    body =
      `<p class="note">最近開いたフォルダーとワークスペースはありません。</p>` +
      `<p class="note">フォルダーかワークスペースを開くと、ここに新しい順に並びます。</p>`;
  } else {
    const v = visibleEntries(list, options.expanded === true, options.initialCount ?? INITIAL_COUNT);
    body = `<ul>${v.shown.map((e, i) => row(e, i)).join("")}</ul>`;
    if (v.more) body += `<div class="more-row"><a class="more" href="#" role="button" data-action="expand">${escapeHtml(moreLabel(list.length))}</a></div>`;
  }
  const csp = `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}';`;
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${TITLE}</title>
<style nonce="${nonce}">${STYLE}</style>
</head>
<body data-generation="${generation}">
<main>
<h1>${TITLE}</h1>
${body}
</main>
<script nonce="${nonce}">${SCRIPT}</script>
</body>
</html>
`;
}
