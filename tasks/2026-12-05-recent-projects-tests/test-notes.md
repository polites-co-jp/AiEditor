# 「最近のプロジェクト」の画面のテスト: テストの記録（曹参）

仕様: `tasks/2026-12-05-recent-projects/brief.md` の「仕様」1〜6（裁定 2026-12-05）。蒙恬の作りが先に無かったので、仕様から書いた。実装は読んでいない。

## 1. 足したもの

| ファイル | 内容 |
|---|---|
| `tests/recent-projects.test.mjs` | 単体テスト 52 件（manifest 9、通信 13、一覧の作り方 11、画面 HTML 13、組み込みの道 6）。`node --test tests/recent-projects.test.mjs` |
| `tests/recent-projects-selfcheck.mjs` | 上のテストそのものの確かめ。仮の作り（`ref-impl/`）に向けて走らせる。`node tests/recent-projects-selfcheck.mjs`。`*.test.mjs` でないので run-all に入らない |
| `tasks/2026-12-05-recent-projects-tests/ref-impl/` | 仮の作り（package.json・`src/recent.mts`・`src/extension.mts`）。仕様から最小で書いた。本物ではなく、テストが「仕様どおりの作りなら通る」ことの確かめにだけ使う |
| `tests/l10n-repo.test.mjs`（直し） | 既存の2件を更新: own の一覧に `recent-projects` を足した（元は3件に固定されていた）。自前の拡張の displayName・description が日本語の検査の対象に `recent-projects` を足した |

## 2. 想定した入口（蒙恬の作りと合わせる所）

拡張の純粋な部分は、`extensions-src/recent-projects/src/` のうち `vscode` を読まないファイルから、**名前で**探す（ファイル名には頼らない）。要るのは次の2つの export だけ。

1. `toEntries(recentlyOpened)`: 本家の `{ workspaces, files }`（`_workbench.getRecentlyOpened` の戻り。URI は `UriComponents` の `{ scheme, authority, path }`。フォルダーは `{ folderUri }`、ワークスペースは `{ workspace: { id, configPath } }`）を受け、`{ kind: 'folder'|'workspace', name, location }[]` を返す。
   - ファイルは除く。入力の順を保つ（本家の一覧が新しい順）。壊れた項目は捨てる。`undefined`・`null`・`{}` は `[]`。入力を書き換えない。
   - 名前は最後の部分、場所は親のパス。ワークスペースの名前は `.code-workspace` を付けない。
   - 区切り（`\` か `/`）と大文字小文字は仕様に無いので、テストは吸収する。
2. `renderHtml(entries, { expanded, nonce, cspSource })`: 画面の HTML（文字列）。
   - 初めは5件、6件以上なら「すべて表示（N）」（N は全件の数。全角の括弧）。`expanded: true` で全件・ボタン無し。
   - 空の一覧は、見出し「最近のプロジェクト」と日本語の案内の1文（「すべて表示」なし）。
   - `<html lang="ja">`。CSP は `default-src 'none'`、スクリプト・スタイルは nonce つきだけ、外の URL なし、`--vscode-*` の変数で色（直書きの色なし）。名前・場所は HTML として逃がす。

webview でなく別の画面（TreeView など）にした場合は、`renderHtml` の節（13件）を作りに合わせて書き直す。`toEntries` の節と manifest・通信・道の節はそのまま使える。

package.json は notion-sync と同じ型で想定した: `name: recent-projects`、`publisher: sukuna`、`main: ./dist/extension.js`、`engines.vscode` は notion-sync と同じ、`contributes.commands` に「最近のプロジェクトを表示」（category と title の合成でもよい）、`contributes.localizations` に `sukuna.recent-projects` の `ja`、`dependencies` なし。

## 3. 結果

| 相手 | 通った | 落ちた |
|---|---|---|
| 本物の作り（途中の流し直し。`src/recent.mts`・`html.mts`・`panel.mts`・`startup.mts` はあるが、package.json と extension.mts はまだ） | 35 | 17 |
| 本物の作り（最初の流し。何も無かったとき） | 11 | 41 |
| 仮の作り（`ref-impl/`） | 46 | 6 |

- 途中の流し直しで、`toEntries` の11件と `renderHtml` の13件は蒙恬の `src/` に対して**通った**（入口の名前が想定と合っていた）。落ちた17件は package.json（manifest 9、通信の package.json の1件）、`src/extension.mts` が無い（1件）、道（6件）で、どれも「まだ無い」。
- 最初の流しで本物に対して落ちた41件の切り分け: **作りが無い**ため（package.json が無い、`toEntries`・`renderHtml` が出ていない）。テストの誤りではない。通った11件は「禁止の API が無い」の網で、見るファイルが無いので空振りで通る。同じ節の「src にコードがあり、入口 extension.mts がある」の1件が落ちるので、空振りのままは合格にならない。
- 仮の作りで落ちた6件は、リポジトリの道（`scripts/build.mjs`・`classify.mjs` の OWN_EXTENSIONS、`builtin/keep.json`、`scripts/l10n-ja.mjs` の OWN_FOLDERS、`scripts/apply.mjs` の列、apply の dry-run）。蒙恬が道に足すまで落ちるのが正しい。
- `tests/l10n-repo.test.mjs`: 74 件中 72 通り、2 落ち（own が3件のまま、`recent-projects/package.json` が無い）。どちらも蒙恬の作りが入れば通る見込み。`tests/builtin-l10n.test.mjs` は全部通る（`extensions-src/*/package.json` に dependencies が無いことの網は、recent-projects が入っても守られる）。
- 変異の確かめ（禁止の API の網が本当に捕まえるか）は、まだしていない。作りが入ってから、`fetch(`・`node:https` を一時に足して落ちることを見る。

### 3b. 今の結果（2026-12-06。蒙恬の作りが入り、検証の T1〜T3 を直した後）

| ファイル | 件数 | 結果 |
|---|---|---|
| `tests/recent-projects.test.mjs` | 66 | すべて通った（本物の作りに対して） |
| `tests/recent-projects-panel.test.mjs`（T1。panel.mts を vscode の代役で動かす） | 15 | すべて通った |
| `tests/recent-projects-build.test.mjs`（T2。ビルドを一時の場所で流し、dist の3ファイルの SHA-256 をリポジトリの dist と比べる） | 2 | すべて通った |

- 上の 3 節の「仮の作り（ref-impl）で 46 通り・6 落ち」と「本物の作りで 35 通り・17 落ち」は、12-05 の途中の記録で、今は古い。`tests/recent-projects-selfcheck.mjs` と `ref-impl/` は**使わない**（12-06 の入口に合わせず、役目が終わった。コミットに入れない）。
- T1: `panel.mts` の単体テストは、`node:module` の `registerHooks` で `vscode` を代役に差し替えて読む（Node 22.15 以降。無ければ飛ばす）。見ているもの: 行を押すと `vscode.openFolder` を `{ forceReuseWindow: true }`（フォルダーもワークスペースも）、画面は2つ開かない、古い世代・範囲外・2度押しは無視、開けないとき名前つきの知らせと約1秒後の読み直し、一覧が読めないとき案内（理由と「最近使用した項目を開く」）、空の一覧の案内、隠れた画面が見えたときだけ読み直す。読み直しの待ち（1秒）は `panel.mts` の定数で、テストは最大4秒待って見る。
- T2: ビルドは拡張のフォルダを `tmp/tests/` の一時の場所へ写して行い（`node_modules`・`dist` は写さない。`build.mjs` が読む `../notion-sync/builtin-l10n.mjs` も同じ相対の位置に写す）、リポジトリの dist は書き換えない（流す前後の SHA-256 も比べる）。`pnpm install --frozen-lockfile --ignore-scripts` に、pnpm のキャッシュか npm の接続が要る（`P34_SKIP_BUILD=1` で飛ばせる。notion-sync のビルドの試しと同じ）。比べる相手は、検証が控えた値の決め打ちではなく、リポジトリの dist を今読んだ値。esbuild の出力に出る入力の相対パス（`// src/extension.mts`）は拡張のフォルダ基準で、一時の場所でも同じになる。

## 4. 書かなかったもの（作りが決まってから）

`extension.mts`（vscode を読む部分）の単体テスト。`vscode` の代役を差し込んで、次を見る。

- 起動の判断: フォルダーもワークスペースも開いていない窓（`workspaceFolders` が空・`workspaceFile` なし）のときだけ画面を出す。復元された窓（エディタが復元されている）では出さない。
- 一覧の取り方: 呼ぶコマンドが `_workbench.getRecentlyOpened` か、蒙恬が選んだ別の道か（brief 仕様6。根拠は `design-notes.md`）。取れなかった（コマンドが無い・例外）ときに空の一覧として画面を出し、落ちない。
- クリック: フォルダーは `vscode.openFolder` に URI を渡し、ワークスペースも同じ。**空の窓を置き換える**（`forceNewWindow` を付けない）。
- 場所が無い（ディスクに無い）とき: 本家と同じく知らせを出し、窓は変わらない。
- 画面を2つ開かない（コマンドを2回呼んでも1つ）。

蒙恬の `handoff-notes.md` に、vscode の代役を差し込める入口（`activate` の引数以外に何が要るか）があれば合わせる。

## 5. スモークの項目の案（既存の `tests/smoke/` の組に足す）

台本（`tests/smoke/lib/run.mjs`）は、いつも `wsRoot` のフォルダーを開いて起動する。**空の窓の起動は今の台本に無い**ので、2種類に分ける。

### 5.1 フォルダーを開いた起動（今の台本のまま。足すのは項目だけ）

| id | 見ること | 方法 | 期待 |
|---|---|---|---|
| `ext.recent-projects.builtin` | 組み込み拡張が版に入っている | 外から: `<build>\resources\app\extensions\recent-projects\package.json` と `dist\extension.js` と `dist\i18n\sukuna.recent-projects.ja.i18n.json` がある | 3つある |
| `ext.recent-projects.listed` | 拡張が登録されている | probe: `vscode.extensions.getExtension('sukuna.recent-projects')` | あり。`extensionPath` が `resources\app\extensions\recent-projects` で終わる |
| `ext.recent-projects.not-loaded` | フォルダーを開いた窓で読み込まれない（仕様5） | probe: `isActive` が false。外から: `exthost.log` に `_doActivateExtension sukuna.recent-projects` の行が無い（claude の `claude.exthost-log` と逆の見方） | 両方満たす |
| `ext.recent-projects.l10n` | 日本語の表示で束の誤りが出ない | `exthost.log` に `No bundle location found for extension sukuna.recent-projects` が無い | 無い |
| `ext.recent-projects.command` | コマンドが宣言されている | probe: `vscode.commands.getCommands(true)` ではなく、拡張の `packageJSON.contributes.commands` に「最近のプロジェクトを表示」 | ある（実行はしない。実行すると拡張が読み込まれて `not-loaded` の前提が崩れる。最後の項目にするなら可） |

`not-loaded` の注意: probe 自身が `getExtension` を呼ぶのは読み込みを起こさない。ただし probe が `vscode.commands.getCommands` を呼ぶのは、`onCommand` を起こさないので問題ない。

### 5.2 空の窓の起動（新しい形。`--empty-window` のような引数で、フォルダーを渡さずに起動する）

台本に足すもの: `runSmoke` の起動で `wsRoot` を引数に渡さない分岐、`probeConfig` の `emptyWindow: true`、`--extensionDevelopmentPath=probe` はそのまま。実行ごとの置き場所は別（`-empty` の接尾辞）。

| id | 見ること | 方法 | 期待 |
|---|---|---|---|
| `empty.no-folder` | 本当に空の窓か | probe: `vscode.workspace.workspaceFolders` が undefined、`workspaceFile` が undefined | 満たす |
| `empty.activated` | 空の窓で拡張が読み込まれる | probe: `isActive` が最大30秒で true。外から: `exthost.log` に `_doActivateExtension sukuna.recent-projects` | 両方 |
| `empty.panel-opens` | 画面が開く | probe: `vscode.window.tabGroups.all` の中に、`TabInputWebview` で、ラベルが「最近のプロジェクト」を含むタブが1つ | 1つ（2つ以上なら FAIL） |
| `empty.panel-ja` | 画面が日本語 | 上のタブのラベルが日本語（`vscode.env.language` が ja のとき）。中身の文言は単体テスト（`renderHtml`）が見る | 満たす |
| `empty.command` | コマンドで開き直せる | probe: コマンド実行の後もタブが1つ（開き直しても増えない作りなら）。または増えてよいなら2つ。**作りの決め事なので蒙恬の作りに合わせる** | 作りに合わせる |
| `empty.no-errors` | 空の窓の起動で新しい誤りが出ない | 既存の `errors.new`（基準との比べ）と同じ。基準は空の窓用に別に持つ | 新しい誤りなし |

### 5.3 台本の環境の見え方（最近の一覧が空のとき）

台本のデータは新しいので、最近の一覧は空。決めておくこと:

- 空の窓で起動したとき、画面は**開く**（一覧が空でも開く。開かないと、拡張が動いたのか動かなかったのかが外から見分けられず、ユーザーも初めの1回は何も出ずに戸惑う）。中身は見出し「最近のプロジェクト」と、案内の1文（日本語）。「すべて表示」は出さない。単体テストはこの形で書いてある（`renderHtml（空の一覧）`）。**これはリーダーの裁定が要る点**（仕様に「空のときは画面を出さない」とは書いていないが、「出す」とも書いていない）。
- 一覧が空でないときの項目は、台本では作れない見込み。最近の一覧は `state.vscdb` に入り（`history.recentlyOpenedPathsList`）、窓を開いたときに追加されるが、書き込みは終了時まで遅れることがある（台本は終了を強制の kill で行う）。**同じ実行の置き場所（user-data-dir）で、フォルダーを開いて起動 → 正しく閉じる → 空の窓で起動、の順にすれば一覧に1件入る**はずだが、「正しく閉じる」道具が台本に無い。試しの起動で確かめてから決める。決まるまでは、一覧が非空の見え方は**手の確認**とし、一覧の作り方・5件で切る・件数は単体テストで見る。

### 5.4 手の確認（台本にできないもの）

ポータブルの試しの起動で、リーダーまたは大岡越前守が見る。

1. 空の窓で起動すると、エディタの領域に画面が開く（フォルダーを開いた起動では開かない）。
2. 行をクリックすると、**その窓**でフォルダー・ワークスペースが開く（新しい窓にならない）。
3. 本家の「最近使用した項目を開く」の一覧のうち、フォルダー・ワークスペースだけが同じ順で出ている（ファイルは出ない）。6件以上あるとき、初めは5件と「すべて表示（N）」で、押すと全件になる。
4. 消したフォルダーの行をクリックすると、知らせが出る（窓は変わらない）。
5. ライトとダークのテーマで色が合う。
6. 日本語の表示。

## 6. メモリの計測の案

`scripts/measure.ps1` は**必ずフォルダーを開く**（`-Workspace` が無いと止まり、`Get-EditorArguments` が末尾にフォルダーを付ける。`.vscode\tasks.json` の folderOpen も要る）。空の窓の計測の道具は今無い。なので2段にする。

### 6.1 フォルダーを開いた窓: 増えないこと（今の道具のまま。主たる確かめ）

目的: 仕様5「フォルダーを開いた窓のメモリを増やさない」。
方法（docs/07 の3節。基準＝今の日常の版 r8、候補＝この拡張を入れた次の版）:

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/measure.ps1 -Exe <r8 の exe> -EnvDir <env> -Label r8-base -Runs 5 -Warmup 1 -OutDir <out>\base
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/measure.ps1 -Exe <新しい版の exe> -EnvDir <env> -Label recent-cand -Runs 5 -Warmup 1 -OutDir <out>\cand
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/measure.ps1 -Baseline <out>\base -Candidate <out>\cand
```

- 合否は docs/07 の3.4 の基準（`PrivateExclClaude`）。合否は大岡越前守が出す。
- 補助の根拠: 候補の実行ごとの `exthost.log` に `_doActivateExtension sukuna.recent-projects` が無いこと（読み込まれていないことを直に見る）。拡張ホストのプロセスの `PrivateExclClaude` の差は、拡張が1つ増える分の manifest の読み込み程度（小さい）に収まるはず。
- 注意: r8 → 次の版の差には、recent-projects 以外（直した件など）の差も入りうる。差が出たら、同じビルドで拡張のフォルダーだけを外して（apply 前の作業ツリー）測る切り分けが要る。

### 6.2 空の窓: 増え方（新しい。道具に足すか、手の計測にするかはリーダーが決める）

目的: 空の窓を開いて画面（webview）を出したときの増え方を、**参考の数字として**取る（合否の基準にしない。基準が無い。docs/07 は空の窓を測らない）。
方法の案:

- 案A（推奨）: `measure.ps1` に `-EmptyWindow` を足し、`Start-Editor` が `-Workspace` を付けず、`Open-EditorFiles` と folderOpen の確認を飛ばす。基準は「空の窓・拡張なし（r8）」対「空の窓・拡張あり」。曹参が書ける（`scripts/measure.ps1` は書き込みの許可の範囲。ただし Phase 0 で固定した道具なので、リーダーの承認の後に）。純粋な部分のテスト（`tests/measure.tests.ps1`）に引数の組み立てのテストを足す。
- 案B: 道具を変えず、手で: 空の窓で起動、30秒待ち、`Get-CimInstance Win32_Process` で木の PrivateWorkingSet の合計を取る。記録は手。再現性が低い。
- どちらでも、見る数字は「空の窓・拡張あり」の合計から「空の窓・拡張なし」の合計を引いた差と、拡張ホストのプロセス単体の差。webview は専用のレンダラプロセスを足さない（同じレンダラの iframe）が、確かめる。

### 6.3 通信の監査

`scripts/netaudit.ps1` を、空の窓の起動で1回走らせ、新しい外向きの通信先が増えていないこと（仕様5「外への通信を持たない」の外からの確かめ）。基準は今の台帳（`tasks/2026-11-13-p0-netaudit-hostnames/`）。合否は大岡越前守。

## 6b. リーダーの判断（2026-12-05）と、足した台本

判断: (1) 一覧が空のときも画面を開き、見出しと日本語の案内を出す（テストの書き方のまま）。(2) activationEvents のテストは緩めない（蒙恬が 1.146.0 で取れる手を調べ中。使えないと分かればリーダーが決める）。(3) スモークの `--empty-window` と measure.ps1 の `-EmptyWindow` は、既定の動き（フォルダーを開く）を変えずに足してよい。netaudit の空の窓での1回は台本に足さず、関門の手順に書く。

### スモークの台本（`--empty-window`）

- `tests/smoke/lib/run.mjs`: 旗 `--empty-window`（既定 false）。立てると、起動の引数にフォルダー（wsRoot）を付けず（`--prime` の起動も同じ）、試験用のフォルダーを作らず、組（base・claude-code・languages）と2つめのウィンドウは走らせない。ワークスペースを使う外からの検査（fixtures・ripgrep・localhistory・window2）は飛ばし、起動・ログ・日常の場所・プロセスの木・誤りの一覧は今までどおり見る。旗が無いときの動きは変えていない（引数の先頭は今までどおり wsRoot）。
- `tests/smoke/probe/extension.js`: `cfg.emptyWindow` のとき、フォルダーもワークスペースも無い窓の1回だけ動く（旗が無いときの守りの行は元のまま）。項目（group は `empty`）:
  - `empty.no-folder` 空の窓である。
  - `empty.activated` 30 秒以内に recent-projects が `isActive`。
  - `empty.panel-opens` 「最近のプロジェクト」のタブ（`TabInputWebview`）がちょうど1つ（開いて2秒後にも1つ）。
  - `empty.panel-ja` 表示の言語が ja のとき、タブの名前が日本語（ja でなければ skip。`--prime` で日本語にして見る）。
- 自作のビルド（`--mode built`）のときだけ足す項目: probe の `cfg.checkRecentProjects`。
  - フォルダーを開いた窓: `ext.recent-projects.listed`（組み込みの場所にある）、`ext.recent-projects.not-loaded`（`isActive` が false）。ほかの検査が拡張を起こす前の最初に見る。
  - 外から（run.mjs）: `ext.recent-projects.builtin`（`resources/app/extensions/recent-projects` に package.json・dist/extension.js・dist/i18n/sukuna.recent-projects.ja.i18n.json）、`ext.recent-projects.not-loaded-log`（フォルダーの窓の exthost.log に `_doActivateExtension sukuna.recent-projects` が無い）、`empty.activated-log`（空の窓ではある）、`ext.recent-projects.l10n`（`No bundle location found for extension sukuna.recent-projects` が無い）。
  - 公式の zip（upstream）には入っていないので、`--mode built` でなければ見ない。
- 使い方: `node tests/smoke-run.mjs --mode built --build <自作の版> --empty-window --label rp-empty --prime`。結果は `smoke-result.md` の `## empty` の表。
- 台本の環境は最近の一覧が空。画面は開いて、見出しと案内の1文を出す（判断1）。中身の文言は `renderHtml` の単体テストが見る。一覧が非空の見え方は手の確認のまま。
- まだ**走らせていない**（自作の版に recent-projects が入っていないため）。台本そのものの確かめは単体テストの範囲（下）。

### measure.ps1（`-EmptyWindow`）

- `-EmptyWindow`（スイッチ。既定 off）: フォルダーも `-r` のファイルも渡さず、folderOpen のタスクの確認も飛ばして、空の窓を測る。`-Workspace`・`-OpenFiles` と一緒に使うと、何も起動する前に止まる。既定（フォルダーを開く）の動きは変えていない。`Get-EditorArguments -EmptyWindow` が引数を作り、`Start-Editor` が渡す。summary.json に `EmptyWindow`、summary.md に `workspace: (none; empty window)`。
- 使い方（空の窓、基準＝今の版・候補＝拡張入りの版）:

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/measure.ps1 -EmptyWindow -Exe <r8 の exe> -EnvDir <env> -Label r8-empty -Runs 5 -Warmup 1 -OutDir <out>\base
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/measure.ps1 -EmptyWindow -Exe <新しい版の exe> -EnvDir <env> -Label rp-empty -Runs 5 -Warmup 1 -OutDir <out>\cand
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/measure.ps1 -Baseline <out>\base -Candidate <out>\cand
```

  空の窓の数字は参考で、合否の基準は無い（docs/07 は空の窓を測らない）。主たる確かめは 6.1 のフォルダーを開いた窓のまま。

### 関門の手順（台本に足さない）: netaudit を空の窓で1回

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/netaudit.ps1 <今の netaudit の引数>
```

netaudit.ps1 は今フォルダーを開いて起動する（`Get-EditorArguments -Workspace`）。空の窓での監査は、**今の手順のまま走らせたあと**、同じ版で空の窓の起動（`--empty-window` の台本、または手で引数なしの起動）の通信先を `tasks/2026-11-13-p0-netaudit-hostnames/` の台帳と照らし、新しい外向きの通信先が無いことを確かめる、と書く。netaudit.ps1 に `-EmptyWindow` を足すことは、今回はしていない（リーダーの指示は「台本に足さず手順に書く」）。大岡越前守が実施。

### 足したテスト（既存を含めて通り続けること）

- `tests/smoke.test.mjs`: 83 → 89 件（足した6件: parseArgs の旗と既定、USAGE、`recentProjectsLogState`、`recentProjectsMissingFiles`、formatMarkdown の empty の組、probe の構文と項目の id と守りの行・run.mjs の引数の組み立て）。**89 件すべて通った**。
- `tests/measure.tests.ps1`: 148 件中 147 通り、1 落ち。足した6件（`-EmptyWindow` の引数、無視、`$false` で既定と同じ、主プロセスの特定、パラメーターの存在、`-Workspace`/`-OpenFiles` との併用拒否）は通った。落ちた1件は既存の `portable env: ELECTRON_RUN_AS_NODE and VSCODE_* of the parent are hidden from the child and restored`（子プロセスの終了コード -1073741510 = STATUS_CONTROL_C_EXIT）。`Start-EditorProcess` は変えていない。この環境（Claude Code から起動）の子プロセスの扱いによる見込みだが、変更前に落ちていたかは**確かめていない**（元に戻して流せない）。大岡越前守が自分の環境で流して確かめる。
- 台本の確かめで直したもの: `recentProjectsLogState` の ID の終わりを `\b` にしていて `recent-projects-other` に当たった（私の誤り。`(?![\w.-])` に直した）。probe の守りの行は、既存テスト A（守りの行の位置）に合わせて元の形のまま残した。

## 7. 蒙恬の作りが入ってから、曹参がすること

1. `handoff-notes.md`（蒙恬）を読み、2節の入口を合わせる（名前が違えば、テストを直す。仕様を緩めない）。
2. `node --test tests/recent-projects.test.mjs tests/l10n-repo.test.mjs tests/builtin-l10n.test.mjs` を流す。
3. 禁止の API の網の変異の確かめ。
4. 4節の `extension.mts` のテストを書く。
5. 5節の項目を `tests/smoke/` に足す（リーダーが形を決めた後）。
