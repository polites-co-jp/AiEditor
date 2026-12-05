// 最近開いた項目の一覧（_workbench.getRecentlyOpened の返り値）を、画面に出す行にする。vscode に依存しない純粋な部品。
//
// 入力の形（本家 1.146.0 の src/vs/platform/workspaces/common/workspaces.ts の IRecentlyOpened）:
//   { workspaces: Array<IRecentWorkspace | IRecentFolder>, files: IRecentFile[] }
//   IRecentFolder    = { folderUri: URI, label?, remoteAuthority? }
//   IRecentWorkspace = { workspace: { id, configPath: URI }, label?, remoteAuthority? }
//   IRecentFile      = { fileUri: URI, label?, remoteAuthority? }
// workspaces は新しい順（本家の「最近使用した項目を開く」も、この順のまま並べる。src/vs/workbench/browser/actions/windowActions.ts）。
// URI はコマンドを渡ると拡張ホストで vscode.Uri に戻る（extHostCommands.ts の executeCommand が revive する）。
// テストでは UriComponents（{ scheme, authority, path }）を渡すので、どちらでも読めるようにする。
//
// 名前と場所の出し方は、本家の「最近使用した項目を開く」（windowActions.ts の toQuickPick）にならう:
//   フォルダー:       フルパス → 名前は最後の部分、場所は親のパス（src/vs/base/common/labels.ts の splitRecentLabel）
//   ワークスペース:   「<名前> (Workspace)」（labelService.ts の doGetWorkspaceLabel）。名前は .code-workspace を除いたファイル名、場所は設定ファイルの親
//   label があれば、それを分ける（本家と同じ）
// Windows のドライブ文字は大文字にする（本家の file の表示の規則 normalizeDriveLetter）。

import * as path from "node:path";

/** URI の形（vscode.Uri でも UriComponents でもよい）。 */
export type UriLike = {
  readonly scheme: string;
  readonly authority?: string;
  readonly path: string;
  readonly query?: string;
  readonly fragment?: string;
};

export type EntryKind = "folder" | "workspace";

/** 画面の1行。 */
export type Entry = {
  readonly kind: EntryKind;
  /** 名前（フォルダー名・ワークスペース名）。空にしない */
  readonly name: string;
  /** 場所（親のパス）。無ければ空の文字列 */
  readonly location: string;
  /** フルパス（行のツールチップに出す）。file 以外は scheme://authority/path */
  readonly fullPath: string;
  /** 開くときに使う URI（入力のまま。書き換えない） */
  readonly uri: UriLike;
};

export type PathStyle = "win32" | "posix";

const WORKSPACE_EXT = ".code-workspace";
const WORKSPACE_SUFFIX = " (ワークスペース)";
const UNTITLED_WORKSPACE = "無題 (ワークスペース)";

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** URI の形として読めるか（scheme と path が文字列）。 */
export function isUriLike(v: unknown): v is UriLike {
  return isObj(v) && typeof v.scheme === "string" && v.scheme !== "" && typeof v.path === "string";
}

/**
 * file の URI のパスを、OS のパスの文字列にする（本家の src/vs/base/common/uri.ts の uriToFsPath と同じ規則に、
 * ドライブ文字を大文字にする表示の規則を足す）。
 */
export function fsPathOf(uri: UriLike, style: PathStyle = "win32"): string {
  const p = uri.path;
  const authority = uri.authority ?? "";
  let value: string;
  if (authority && p.length > 1 && uri.scheme === "file") {
    value = `//${authority}${p}`; // UNC
  } else if (p.length >= 3 && p.charCodeAt(0) === 47 /* / */ && /[A-Za-z]/.test(p[1]) && p[2] === ":") {
    value = p[1].toUpperCase() + p.slice(2); // /c:/x → C:/x
  } else {
    value = p;
  }
  return style === "win32" ? value.replace(/\//g, "\\") : value;
}

/** 表示に使うフルパス。file 以外は scheme://authority/path の形にする。 */
export function displayPathOf(uri: UriLike, style: PathStyle = "win32"): string {
  if (uri.scheme === "file") return fsPathOf(uri, style);
  return `${uri.scheme}://${uri.authority ?? ""}${uri.path}`;
}

/**
 * フルパスを名前と親に分ける（本家の splitRecentLabel・splitName と同じ）。
 * 末尾の「 [..]」（リモートなどの印）は名前の側に付ける。区切りの無い文字列（"Agents Window" など）は、名前だけにする。
 */
export function splitLabel(label: string): { name: string; location: string } {
  if (label.endsWith("]")) {
    const i = label.lastIndexOf(" [", label.length - 2);
    if (i !== -1) {
      const s = splitName(label.substring(0, i));
      return { name: s.name + label.substring(i), location: s.location };
    }
  }
  return splitName(label);
}

function splitName(full: string): { name: string; location: string } {
  if (!/[\\/]/.test(full)) return { name: full, location: "" };
  const p = full.includes("/") && !full.includes("\\") ? path.posix : path.win32;
  const name = p.basename(full);
  const parent = p.dirname(full);
  if (name.length) return { name, location: parent === "." ? "" : parent };
  // ドライブの直下・ルートだけのとき（C:\、/）
  return { name: parent, location: "" };
}

/** 本家の「無題のワークスペース」（ユーザーのデータの Workspaces/<id>/workspace.json）に見えるか。 */
function isUntitledWorkspacePath(p: string): boolean {
  const parts = p.split("/").filter(Boolean);
  return parts.length >= 3 && parts[parts.length - 1] === "workspace.json" && parts[parts.length - 3] === "Workspaces";
}

function folderEntry(uri: UriLike, label: string | undefined, style: PathStyle): Entry {
  const fullPath = displayPathOf(uri, style);
  const full = typeof label === "string" && label !== "" ? label : fullPath;
  const s = splitLabel(full);
  return { kind: "folder", name: s.name || full || "/", location: s.location, fullPath, uri };
}

function workspaceEntry(uri: UriLike, label: string | undefined, style: PathStyle): Entry {
  const fullPath = displayPathOf(uri, style);
  if (typeof label === "string" && label !== "") {
    const s = splitLabel(label);
    return { kind: "workspace", name: s.name || label, location: s.location, fullPath, uri };
  }
  if (isUntitledWorkspacePath(uri.path)) return { kind: "workspace", name: UNTITLED_WORKSPACE, location: "", fullPath, uri };
  const s = splitName(fullPath);
  let base = s.name;
  if (base.toLowerCase().endsWith(WORKSPACE_EXT)) base = base.slice(0, -WORKSPACE_EXT.length);
  return { kind: "workspace", name: (base || s.name || fullPath) + WORKSPACE_SUFFIX, location: s.location, fullPath, uri };
}

/**
 * _workbench.getRecentlyOpened の返り値から、フォルダーとワークスペースの行を新しい順（入力の順）に作る。
 * ファイル（files と、workspaces に紛れた fileUri の項目）は除く。読めない項目は捨てる。入力は書き換えない。
 */
export function toEntries(recentlyOpened: unknown, options: { pathStyle?: PathStyle } = {}): Entry[] {
  const style: PathStyle = options.pathStyle ?? "win32";
  if (!isObj(recentlyOpened) || !Array.isArray(recentlyOpened.workspaces)) return [];
  const out: Entry[] = [];
  for (const item of recentlyOpened.workspaces as unknown[]) {
    if (!isObj(item)) continue;
    const label = typeof item.label === "string" ? item.label : undefined;
    if ("folderUri" in item) {
      if (isUriLike(item.folderUri)) out.push(folderEntry(item.folderUri, label, style));
    } else if ("workspace" in item) {
      const ws = item.workspace;
      if (isObj(ws) && isUriLike(ws.configPath)) out.push(workspaceEntry(ws.configPath, label, style));
    }
  }
  return out;
}
