// 「最近のプロジェクト」の画面（webview のパネル）。入口（extension.mts）が、画面を出すときにだけ読み込む（dist/panel.js）。
//
// 一覧の取り方: 本体の内部のコマンド _workbench.getRecentlyOpened（本家 1.146.0 の
//   src/vs/workbench/browser/actions/workspaceCommands.ts の 317 行。IWorkspacesService.getRecentlyOpened() をそのまま返す）。
//   本家の「最近使用した項目を開く」（workbench.action.openRecent）と同じサービスの同じ一覧。
// 開き方: 公開のコマンド vscode.openFolder（同じファイルの 166 行）。forceReuseWindow でその窓に開く（空の窓を置き換える）。
//   場所が無いときは、本体の主プロセスが本家と同じ知らせ（「パスが存在しません」）を出し、一覧からも外す
//   （src/vs/platform/windows/electron-main/windowsMainService.ts の doExtractPathsFromAPI・resolveOpenable）。
//   このため、開いた後（開けなかったときだけ、この窓が残る）に一覧を読み直す。

import * as vscode from "vscode";
import { randomBytes } from "node:crypto";
import { toEntries, type Entry } from "./recent.mts";
import { parseMessage, renderHtml, TITLE } from "./html.mts";
import { VIEW_TYPE } from "./startup.mts";

const GET_RECENTLY_OPENED = "_workbench.getRecentlyOpened";
const OPEN_FOLDER = "vscode.openFolder";
/** 開けなかった後に一覧を読み直すまでの待ち（ミリ秒） */
const REFRESH_AFTER_OPEN_MS = 1000;

let current: RecentProjectsPanel | undefined;

/** 画面を開く（開いていれば前に出して一覧を読み直す）。 */
export function showRecentProjects(): void {
  if (current) {
    current.reveal();
    return;
  }
  current = new RecentProjectsPanel(() => {
    current = undefined;
  });
}

/** 開いている画面を閉じる（拡張を止めるとき）。 */
export function disposeRecentProjects(): void {
  current?.dispose();
}

class RecentProjectsPanel {
  private readonly panel: vscode.WebviewPanel;
  private readonly disposables: vscode.Disposable[] = [];
  private entries: Entry[] = [];
  private generation = 0;
  private expanded = false;
  private error: string | undefined;
  private disposed = false;
  private opening = false;
  private visible = true;
  private readonly onDispose: () => void;

  constructor(onDispose: () => void) {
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
        localResourceRoots: [],
      },
    );
    this.disposables.push(
      this.panel.onDidDispose(() => this.dispose()),
      this.panel.webview.onDidReceiveMessage((m) => void this.onMessage(m)),
      this.panel.onDidChangeViewState((e) => {
        // 隠れていた画面が見えるようになったときだけ読み直す（ほかの窓で開いた・閉じた項目を映す）
        const visible = e.webviewPanel.visible;
        if (visible && !this.visible) void this.refresh();
        this.visible = visible;
      }),
    );
    void this.refresh();
  }

  reveal(): void {
    this.panel.reveal(undefined, false);
    void this.refresh();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.onDispose();
    for (const d of this.disposables.splice(0)) d.dispose();
    this.panel.dispose();
  }

  private async refresh(): Promise<void> {
    try {
      const raw = await vscode.commands.executeCommand<unknown>(GET_RECENTLY_OPENED);
      this.entries = toEntries(raw);
      this.error = undefined;
    } catch (e) {
      this.entries = [];
      this.error = `最近開いた項目の一覧を読めませんでした（${(e as Error)?.message ?? String(e)}）。`;
    }
    this.render();
  }

  private render(): void {
    if (this.disposed) return;
    this.generation += 1;
    this.panel.webview.html = renderHtml(this.entries, {
      expanded: this.expanded,
      nonce: randomBytes(16).toString("base64").replace(/[^A-Za-z0-9]/g, ""),
      generation: this.generation,
      error: this.error,
    });
  }

  private async onMessage(raw: unknown): Promise<void> {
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
      void vscode.window.showErrorMessage(`最近のプロジェクト: ${e.name} を開けませんでした（${(err as Error)?.message ?? String(err)}）`);
    } finally {
      this.opening = false;
    }
    // 開けたときはこの窓の拡張ホストが止まる。開けなかったとき（場所が無いなど）は本体が知らせを出して一覧から外すので、読み直す。
    // 主プロセスは一覧から外すのを待たずにコマンドを返す（windowsMainService.ts の doResolveFilePath は removeRecentlyOpened を
    // await しない）。すぐ読むと外す前の一覧になる（試しの起動で確かめた）ので、少し待ってから読む
    await new Promise((r) => setTimeout(r, REFRESH_AFTER_OPEN_MS));
    if (!this.disposed) await this.refresh();
  }
}
