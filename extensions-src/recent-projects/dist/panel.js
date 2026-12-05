"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/panel.mts
var panel_exports = {};
__export(panel_exports, {
  disposeRecentProjects: () => disposeRecentProjects,
  showRecentProjects: () => showRecentProjects
});
module.exports = __toCommonJS(panel_exports);
var vscode = __toESM(require("vscode"), 1);
var import_node_crypto = require("node:crypto");

// src/recent.mts
var path = __toESM(require("node:path"), 1);
var WORKSPACE_EXT = ".code-workspace";
var WORKSPACE_SUFFIX = " (\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9)";
var UNTITLED_WORKSPACE = "\u7121\u984C (\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9)";
function isObj(v) {
  return typeof v === "object" && v !== null;
}
function isUriLike(v) {
  return isObj(v) && typeof v.scheme === "string" && v.scheme !== "" && typeof v.path === "string";
}
function fsPathOf(uri, style = "win32") {
  const p = uri.path;
  const authority = uri.authority ?? "";
  let value;
  if (authority && p.length > 1 && uri.scheme === "file") {
    value = `//${authority}${p}`;
  } else if (p.length >= 3 && p.charCodeAt(0) === 47 && /[A-Za-z]/.test(p[1]) && p[2] === ":") {
    value = p[1].toUpperCase() + p.slice(2);
  } else {
    value = p;
  }
  return style === "win32" ? value.replace(/\//g, "\\") : value;
}
function displayPathOf(uri, style = "win32") {
  if (uri.scheme === "file") return fsPathOf(uri, style);
  return `${uri.scheme}://${uri.authority ?? ""}${uri.path}`;
}
function splitLabel(label) {
  if (label.endsWith("]")) {
    const i = label.lastIndexOf(" [", label.length - 2);
    if (i !== -1) {
      const s = splitName(label.substring(0, i));
      return { name: s.name + label.substring(i), location: s.location };
    }
  }
  return splitName(label);
}
function splitName(full) {
  if (!/[\\/]/.test(full)) return { name: full, location: "" };
  const p = full.includes("/") && !full.includes("\\") ? path.posix : path.win32;
  const name = p.basename(full);
  const parent = p.dirname(full);
  if (name.length) return { name, location: parent === "." ? "" : parent };
  return { name: parent, location: "" };
}
function isUntitledWorkspacePath(p) {
  const parts = p.split("/").filter(Boolean);
  return parts.length >= 3 && parts[parts.length - 1] === "workspace.json" && parts[parts.length - 3] === "Workspaces";
}
function folderEntry(uri, label, style) {
  const fullPath = displayPathOf(uri, style);
  const full = typeof label === "string" && label !== "" ? label : fullPath;
  const s = splitLabel(full);
  return { kind: "folder", name: s.name || full || "/", location: s.location, fullPath, uri };
}
function workspaceEntry(uri, label, style) {
  const fullPath = displayPathOf(uri, style);
  if (typeof label === "string" && label !== "") {
    const s2 = splitLabel(label);
    return { kind: "workspace", name: s2.name || label, location: s2.location, fullPath, uri };
  }
  if (isUntitledWorkspacePath(uri.path)) return { kind: "workspace", name: UNTITLED_WORKSPACE, location: "", fullPath, uri };
  const s = splitName(fullPath);
  let base = s.name;
  if (base.toLowerCase().endsWith(WORKSPACE_EXT)) base = base.slice(0, -WORKSPACE_EXT.length);
  return { kind: "workspace", name: (base || s.name || fullPath) + WORKSPACE_SUFFIX, location: s.location, fullPath, uri };
}
function toEntries(recentlyOpened, options = {}) {
  const style = options.pathStyle ?? "win32";
  if (!isObj(recentlyOpened) || !Array.isArray(recentlyOpened.workspaces)) return [];
  const out = [];
  for (const item of recentlyOpened.workspaces) {
    if (!isObj(item)) continue;
    const label = typeof item.label === "string" ? item.label : void 0;
    if ("folderUri" in item) {
      if (isUriLike(item.folderUri)) out.push(folderEntry(item.folderUri, label, style));
    } else if ("workspace" in item) {
      const ws = item.workspace;
      if (isObj(ws) && isUriLike(ws.configPath)) out.push(workspaceEntry(ws.configPath, label, style));
    }
  }
  return out;
}

// src/html.mts
var INITIAL_COUNT = 5;
var TITLE = "\u6700\u8FD1\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8";
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === '"' ? "&quot;" : "&#39;");
}
function moreLabel(total) {
  return `\u3059\u3079\u3066\u8868\u793A\uFF08${total}\uFF09`;
}
function parseMessage(msg, generation, count) {
  if (typeof msg !== "object" || msg === null) return null;
  const m = msg;
  if (m.generation !== generation) return null;
  if (m.type === "expand") return { type: "expand" };
  if (m.type === "open" && typeof m.index === "number" && Number.isInteger(m.index) && m.index >= 0 && m.index < count) return { type: "open", index: m.index };
  return null;
}
function visibleEntries(entries, expanded, initialCount = INITIAL_COUNT) {
  if (expanded || entries.length <= initialCount) return { shown: entries, more: false };
  return { shown: entries.slice(0, initialCount), more: true };
}
var STYLE = `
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
var SCRIPT = `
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
function row(e, index) {
  const kind = e.kind === "workspace" ? "\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9" : "\u30D5\u30A9\u30EB\u30C0\u30FC";
  const full = typeof e.fullPath === "string" && e.fullPath !== "" ? e.fullPath : e.name;
  return `<li><a class="open" href="#" role="button" data-action="open" data-index="${index}" title="${escapeHtml(full)}" aria-label="${escapeHtml(`${e.name}\uFF08${kind}\uFF09\u3092\u958B\u304F`)}">${escapeHtml(e.name)}</a><span class="loc" title="${escapeHtml(e.location)}">${escapeHtml(e.location)}</span></li>`;
}
function renderHtml(entries, options) {
  const nonce = escapeHtml(String(options.nonce));
  const generation = Number.isInteger(options.generation) ? Number(options.generation) : 0;
  const list = Array.isArray(entries) ? entries : [];
  let body;
  if (typeof options.error === "string" && options.error !== "") {
    body = `<p class="error">${escapeHtml(options.error)}</p><p class="note">\u30E1\u30CB\u30E5\u30FC\u306E\u300C\u30D5\u30A1\u30A4\u30EB\u300D\u2192\u300C\u6700\u8FD1\u4F7F\u7528\u3057\u305F\u9805\u76EE\u3092\u958B\u304F\u300D\u304B\u3089\u3082\u958B\u3051\u307E\u3059\u3002</p>`;
  } else if (list.length === 0) {
    body = `<p class="note">\u6700\u8FD1\u958B\u3044\u305F\u30D5\u30A9\u30EB\u30C0\u30FC\u3068\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u306F\u3042\u308A\u307E\u305B\u3093\u3002</p><p class="note">\u30D5\u30A9\u30EB\u30C0\u30FC\u304B\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u3092\u958B\u304F\u3068\u3001\u3053\u3053\u306B\u65B0\u3057\u3044\u9806\u306B\u4E26\u3073\u307E\u3059\u3002</p>`;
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

// src/startup.mts
var VIEW_TYPE = "sukuna.recentProjects";

// src/panel.mts
var GET_RECENTLY_OPENED = "_workbench.getRecentlyOpened";
var OPEN_FOLDER = "vscode.openFolder";
var REFRESH_AFTER_OPEN_MS = 1e3;
var current;
function showRecentProjects() {
  if (current) {
    current.reveal();
    return;
  }
  current = new RecentProjectsPanel(() => {
    current = void 0;
  });
}
function disposeRecentProjects() {
  current?.dispose();
}
var RecentProjectsPanel = class {
  panel;
  disposables = [];
  entries = [];
  generation = 0;
  expanded = false;
  error;
  disposed = false;
  opening = false;
  visible = true;
  onDispose;
  constructor(onDispose) {
    this.onDispose = onDispose;
    this.panel = vscode.window.createWebviewPanel(
      VIEW_TYPE,
      TITLE,
      { viewColumn: vscode.ViewColumn.Active, preserveFocus: false },
      {
        enableScripts: true,
        enableCommandUris: false,
        enableForms: false,
        enableFindWidget: false,
        retainContextWhenHidden: false,
        localResourceRoots: []
      }
    );
    this.disposables.push(
      this.panel.onDidDispose(() => this.dispose()),
      this.panel.webview.onDidReceiveMessage((m) => void this.onMessage(m)),
      this.panel.onDidChangeViewState((e) => {
        const visible = e.webviewPanel.visible;
        if (visible && !this.visible) void this.refresh();
        this.visible = visible;
      })
    );
    void this.refresh();
  }
  reveal() {
    this.panel.reveal(void 0, false);
    void this.refresh();
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.onDispose();
    for (const d of this.disposables.splice(0)) d.dispose();
    this.panel.dispose();
  }
  async refresh() {
    try {
      const raw = await vscode.commands.executeCommand(GET_RECENTLY_OPENED);
      this.entries = toEntries(raw);
      this.error = void 0;
    } catch (e) {
      this.entries = [];
      this.error = `\u6700\u8FD1\u958B\u3044\u305F\u9805\u76EE\u306E\u4E00\u89A7\u3092\u8AAD\u3081\u307E\u305B\u3093\u3067\u3057\u305F\uFF08${e?.message ?? String(e)}\uFF09\u3002`;
    }
    this.render();
  }
  render() {
    if (this.disposed) return;
    this.generation += 1;
    this.panel.webview.html = renderHtml(this.entries, {
      expanded: this.expanded,
      nonce: (0, import_node_crypto.randomBytes)(16).toString("base64").replace(/[^A-Za-z0-9]/g, ""),
      generation: this.generation,
      error: this.error
    });
  }
  async onMessage(raw) {
    const m = parseMessage(raw, this.generation, this.entries.length);
    if (!m) return;
    if (m.type === "expand") {
      this.expanded = true;
      this.render();
      return;
    }
    if (this.opening) return;
    const e = this.entries[m.index];
    const uri = vscode.Uri.from({ scheme: e.uri.scheme, authority: e.uri.authority ?? "", path: e.uri.path, query: e.uri.query ?? "", fragment: e.uri.fragment ?? "" });
    this.opening = true;
    try {
      await vscode.commands.executeCommand(OPEN_FOLDER, uri, { forceReuseWindow: true });
    } catch (err) {
      void vscode.window.showErrorMessage(`\u6700\u8FD1\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8: ${e.name} \u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F\uFF08${err?.message ?? String(err)}\uFF09`);
    } finally {
      this.opening = false;
    }
    await new Promise((r) => setTimeout(r, REFRESH_AFTER_OPEN_MS));
    if (!this.disposed) await this.refresh();
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  disposeRecentProjects,
  showRecentProjects
});
