// 拡張の入口（dist/extension.js）。小さく保つ。
//
// 本家 1.146.0 には「空の窓でだけ」起こす activationEvents が無い（下の注）。このため onStartupFinished で起き、
// 空の窓で、復元されたエディタも無いときにだけ画面を開く。フォルダーを開いた窓では、コマンドを1つ登録するだけで、
// 画面の部品（dist/panel.js。一覧の作り・HTML・webview）は読み込まない。
//
// 注: 1.146.0 の起動の条件の一覧（src/vs/workbench/services/extensions/common/extensionsRegistry.ts の activationEvents の
// 補完の候補）に、窓の状態（WorkbenchState.EMPTY）で絞るものは無い。workspaceContains はフォルダーが0個だと何もしない
// （src/vs/workbench/api/common/extHostExtensionService.ts の _handleWorkspaceContainsEagerExtensions）。

import * as vscode from "vscode";
import { COMMAND_SHOW, shouldShowOnStartup } from "./startup.mts";

type PanelModule = typeof import("./panel.mts");

let panelModule: PanelModule | undefined;

function panel(): PanelModule {
  // esbuild は ./panel.js を束ねずに外のファイルとして残す（build.mjs）。dist/extension.js の隣の dist/panel.js を読む
  panelModule ??= require("./panel.js") as PanelModule;
  return panelModule;
}

function openTabCount(): number {
  let n = 0;
  for (const g of vscode.window.tabGroups.all) n += g.tabs.length;
  return n;
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(vscode.commands.registerCommand(COMMAND_SHOW, () => panel().showRecentProjects()));
  const state = {
    workspaceFile: vscode.workspace.workspaceFile,
    workspaceFolders: vscode.workspace.workspaceFolders,
    openTabCount: openTabCount(),
  };
  if (shouldShowOnStartup(state)) panel().showRecentProjects();
}

export function deactivate(): void {
  panelModule?.disposeRecentProjects();
}
