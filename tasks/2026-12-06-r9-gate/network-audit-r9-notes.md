# 通信の監査（r9 の関門）: 流したもの・結果・空の窓の監査を打てなかった理由

- 担当: 大岡越前守、2026-12-06
- 記録（台本が書いた）: `records/network-audits/2026-12-06-p5r9/`、`records/network-audits/2026-12-06-p5r9-panel/`

## 1. フォルダーを開いた窓（r8 と同じ形）

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/netaudit.ps1 -Exe <展開し直した r9>/Sukuna.exe -EnvDir tasks/2026-11-14-p2-gates/netaudit-env -Label p5r9 -DurationSeconds 600 -Previous records/network-audits/2026-12-04-p5r8
```

| 項目 | r9（`2026-12-06-p5r9`） | r8（`2026-12-04-p5r8`） |
|---|---|---|
| エディタの宛先 | 0 | 0 |
| claude の宛先 | 0 | 0 |
| 許可の外 | 0 | 0 |
| 前の一覧に無い | 0（r8 と比べて） | 0（r7 と比べて） |
| 名前で見えたもの | `wpad` の解決2回（答えも接続も無い）だけ | 同じ |
| net log | 76 件、完全 | 76 件、完全 |
| サンプル | 268（2秒ごとの取得が機械の混みで遅れた。600 秒は同じ） | 300 |
| `DailyArgvTouched`・`RunDataLeftOver` | 空・空 | 空・空 |
| `NetLogFilesRemoved` | true | true |

→ **エディタの宛先は r8 から変わらない。**

## 2. 空の窓での監査（依頼書の完了条件・docs/06 の5節）: 打てなかった

- `scripts/netaudit.ps1` には空の窓で起動する形が無い。起動の引数は `Get-EditorArguments -Workspace`（`netaudit.ps1` の 977 行）で、必ずフォルダーを渡す。`-Workspace` が無ければ `tmp\ws` が入る（916 行）。`measure.ps1` の `-EmptyWindow` は netaudit には渡らない。
- 曹参の `test-notes.md` の 6b は「netaudit.ps1 に `-EmptyWindow` は足していない。今の手順のまま走らせたあと、同じ版の空の窓の起動（`--empty-window` の台本、または手で引数なしの起動）の通信先を台帳と照らす」と書くが、スモークの台本は通信を記録しないので、照らす材料が無い。手での起動と通信の記録は、私の許可の外（許可の形の起動は `measure.ps1`・`netaudit.ps1`・`p1-launch-check.ps1`・`smoke-run.mjs` だけ）。
- 打たずに報告する（指摘 P1）。

## 3. 代わりに打ったもの: 画面を開かせたフォルダーの窓（完了条件の代わりにはしない）

空の窓は作れないので、フォルダーを開いた窓で「最近のプロジェクト」の画面（webview）を開かせ、10 分の監査を流した。

- 環境のひな形 `tasks/2026-12-06-r9-gate/netaudit-env-panel/`: `netaudit-env` の写しに、`task.allowAutomaticTasks: on`（フォルダーを開いたときのタスクを動かす）と `git.enabled: false`（試しのフォルダーがこのリポジトリの中にあるので、エディタの git を近づけない）を足した。
- 試しのフォルダー `tasks/2026-12-06-r9-gate/ws-panel/`: `.vscode/tasks.json` に、フォルダーを開いたときに動くタスクを置き、その引数の `${command:recentProjects.show}` でコマンドを走らせる。`a.txt`・`b.txt` は `-r` で開くファイル。

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/netaudit.ps1 -Exe <展開し直した r9>/Sukuna.exe -EnvDir tasks/2026-12-06-r9-gate/netaudit-env-panel -Workspace <リポジトリ>/tasks/2026-12-06-r9-gate/ws-panel -OpenFiles "<同>/a.txt,<同>/b.txt" -Label p5r9-panel -DurationSeconds 600 -Previous records/network-audits/2026-12-06-p5r9 -KeepData
```

| 項目 | 結果 |
|---|---|
| エディタの宛先・claude の宛先・許可の外・前の一覧（p5r9）に無い | 0・0・0・0 |
| 名前で見えたもの | `wpad` だけ（p5r9 と同じ） |
| net log | 76 件、完全。サンプル 300 |

**限り（大事）**: この回で画面が本当に開いたかは、確かめられなかった。残したデータ（`-KeepData`）の `exthost.log` には `sukuna.recent-projects` の起動が `onStartupFinished` で出るだけで、タスクの出力のログも無く、画面が開いた印が残らなかった。本家は `${command:…}` のコマンドを走らせた後、値が文字列でなければ結果を空のままにし（`baseConfigurationResolverService.ts` の 166〜175 行）、結果が空なら置き換え全体を打ち切る（同 194〜197 行）ので、タスクは走らず、コマンドが走ったかの印も残らない。したがって、この回は「画面を開いても宛先が増えない」の根拠にはしない。残したデータは読んだ後に `measure.ps1 -CleanStale -StaleFilter p5r9-panel*` で消した。

## 4. 画面の通信について、ほかに確かめたこと（静的・スモーク）

- 展開し直した版の `extensions/recent-projects/` を Grep `https?://|fetch\(|require\("(http|https|net|child_process)"\)` → 0。
- `dist/panel.js` の CSP は `default-src 'none'; style-src 'nonce-…'; script-src 'nonce-…';`（253 行）、`localResourceRoots: []`・`enableCommandUris: false`・`enableForms: false`（312〜317 行）。外のものを読む道が無い。
- 空の窓のスモーク3回（`p5r9-e-*`）の `chromium.log` に、recent-projects の webview の行は `Unrecognized feature: 'local-network-access'`（INFO。PDF の webview にも出る Chromium の知らせ）だけで、`net::` の誤りや読み込みの失敗は無い。
- 空の窓の計測（`measure.ps1 -EmptyWindow`）で、画面の webview は別のレンダラーのプロセスとして動くことを確かめた（プロセスが 7 → 8）。webview のプロセスは Chromium の側なので、もし外を読めば net log に名前が出るはず。空の窓の net log を取る道具が無いことが、この件の穴。
