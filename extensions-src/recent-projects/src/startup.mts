// 起動の入口が使う小さな部品。vscode に依存しない。入口（extension.mts）と一緒に dist/extension.js に入るので、小さく保つ。

/** コマンド「最近のプロジェクトを表示」の ID。 */
export const COMMAND_SHOW = "recentProjects.show";

/** 画面（webview のパネル）の種類の ID。 */
export const VIEW_TYPE = "sukuna.recentProjects";

export type WindowState = {
  /** vscode.workspace.workspaceFile（ワークスペースのファイルを開いた窓なら URI） */
  readonly workspaceFile?: unknown;
  /** vscode.workspace.workspaceFolders（フォルダーもワークスペースも開いていない窓では undefined） */
  readonly workspaceFolders?: readonly unknown[] | undefined;
  /** 開いているエディタ（タブ）の数（vscode.window.tabGroups.all の tabs の和） */
  readonly openTabCount?: number;
};

/** フォルダーもワークスペースも開いていない窓（本家の WorkbenchState.EMPTY）か。 */
export function isEmptyWindow(s: WindowState): boolean {
  return (s.workspaceFile === undefined || s.workspaceFile === null) && (s.workspaceFolders === undefined || s.workspaceFolders === null);
}

/**
 * 起動のときに画面を自動で開くか。空の窓で、復元されたエディタも無いときだけ開く
 * （空の窓でも、前の作業の無題のファイルなどが戻ってきたときは、その前に割り込まない）。
 */
export function shouldShowOnStartup(s: WindowState): boolean {
  return isEmptyWindow(s) && (s.openTabCount ?? 0) === 0;
}
