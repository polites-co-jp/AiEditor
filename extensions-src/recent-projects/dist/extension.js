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

// src/extension.mts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"), 1);

// src/startup.mts
var COMMAND_SHOW = "recentProjects.show";
function isEmptyWindow(s) {
  return (s.workspaceFile === void 0 || s.workspaceFile === null) && (s.workspaceFolders === void 0 || s.workspaceFolders === null);
}
function shouldShowOnStartup(s) {
  return isEmptyWindow(s) && (s.openTabCount ?? 0) === 0;
}

// src/extension.mts
var panelModule;
function panel() {
  panelModule ??= require("./panel.js");
  return panelModule;
}
function openTabCount() {
  let n = 0;
  for (const g of vscode.window.tabGroups.all) n += g.tabs.length;
  return n;
}
function activate(context) {
  context.subscriptions.push(vscode.commands.registerCommand(COMMAND_SHOW, () => panel().showRecentProjects()));
  const state = {
    workspaceFile: vscode.workspace.workspaceFile,
    workspaceFolders: vscode.workspace.workspaceFolders,
    openTabCount: openTabCount()
  };
  if (shouldShowOnStartup(state)) panel().showRecentProjects();
}
function deactivate() {
  panelModule?.disposeRecentProjects();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
