# 入れ替えの後に見る項目（版 `1.146.0-p5-c-all-r9`）

- 作成: 大岡越前守、2026-12-06（関門の記録 `gate-p5-c-all-r9.md` の付け）
- 前提: ユーザーが Sukuna を閉じた後に、課が `switch.ps1` で r9 に入れ替えた後（ラベルは関門の記録の7節の1。r8 を先に入れたかどうかで `1.146.0-2` か `1.146.0-3` になる）。
- 自動の関門では見られなかった所だけを挙げる。r8 の手の項目（`../1.146.0-p5-c-all-r8/manual-checks-p5-c-all-r8.md` の K1〜K4・U1〜U3）は、r8 を入れ替えずに r9 を入れるなら、r9 でそのまま見る（r9 は r8 の直しを含む）。K1 の版の commit だけを読み替える。

## 課が見ること

| # | 何を | 合格の形 |
|---|---|---|
| K1 | `%LOCALAPPDATA%\Programs\Sukuna\current\bin\sukuna.cmd --version`（`switch.ps1` の出力でもよい） | `1.146.0`・`4066665a18de0a0afaa99526dbd4409bd9ad9f86`・`x64`。`current` が入れたラベルの版のフォルダを指す |
| K2 | ユーザーが Claude Code のビューを開いて会話を1回した後の、その起動の `%APPDATA%\Sukuna\logs\<時刻>\window*\exthost\Anthropic.claude-code\Claude VSCode.log` | r8 の K2 と同じ。`Launching Claude on channel` がある。`essential-traffic-only` が 0 回。`Failed to fetch Grove notice config` が無い |
| K3 | CLI の宛先の実測（`claude.exe` が起動している間の通信） | r8 の K3 と同じ（関門では測れない）。宛先を「Claude 関連」と「それ以外」に分け、それ以外が出たらリーダーに挙げる |
| K4 | `switch.ps1` の後の `%APPDATA%\Sukuna\User` | `backups\<時刻>\User\` に `settings.json` などの写しがある。ユーザー設定は入れ替えの前と同じ |
| K5 | 入れ替えの後に Sukuna を1回起動した後の `%APPDATA%\Sukuna\languagepacks.json` の `ja` | `extensions` に `sukuna.recent-projects`（0.0.1）が加わり、`translations["sukuna.recent-projects"]` が入れた版の `extensions\recent-projects\dist\i18n\sukuna.recent-projects.ja.i18n.json` を指す。`sukuna.language-pack-ja`・`sukuna.notion-sync` は前と同じ形で残る |
| K6 | フォルダーを開いた日常の窓の `%APPDATA%\Sukuna\logs\<時刻>\window1\exthost\exthost.log` | `_doActivateExtension sukuna.recent-projects, startup: false, activationEvent: 'onStartupFinished'` が出てよい（入口だけ。2026-12-06 の裁定）。`No bundle location found for extension sukuna.recent-projects` が無い。recent-projects の誤りの行が無い |

## ユーザーが見ること

| # | 見る所 | 合格の形 |
|---|---|---|
| U1 | ヘルプ → バージョン情報 | コミットが `4066665a…` |
| U2 | r8 の U2・U3（Remote Control とスマートフォンの Claude アプリ） | r8 を入れずに r9 を入れたなら、r8 の手の項目のとおりに見る |
| R1 | フォルダーを開いて起動する（スタートメニュー、またはフォルダーを指定した起動） | 「最近のプロジェクト」の画面が開かない。窓のタイトルが「<フォルダー名> - Sukuna」 |
| R2 | フォルダーを開かずに起動する（新しい窓、または前の作業が空の窓） | エディタの領域に「最近のプロジェクト」の画面がちょうど1つ開く。窓のタイトルが「最近のプロジェクト - Sukuna」。表示が日本語。色がテーマ（Light Modern）に合う |
| R3 | 画面の中身（日常のデータは最近の一覧が空でない） | フォルダーとワークスペースだけが新しい順に出る（ファイルは出ない）。「ファイル > 最近使用した項目を開く」の一覧の、フォルダーとワークスペースの順と同じ。6件以上あれば初めは5件と「すべて表示（N）」で、N は全件の数。押すと同じ画面で全件になる |
| R4 | 行の名前を押す | その窓で、そのフォルダー・ワークスペースが開く（新しい窓にならない）。画面は閉じる |
| R5 | 場所の無い項目を押す（あれば。無ければ見なくてよい） | 本体の知らせ「パスが存在しません」が出て、約1秒後に画面の一覧からその行が消える |
| R6 | コマンドパレットの「最近のプロジェクトを表示」 | どの窓でも画面が開く。2回押しても画面は1つ |
| R7 | 前の作業の無題のファイルが戻る空の窓（あれば） | 画面が先に開くことがある（2026-12-06 の裁定で受け入れた）。無題のファイルは失われない |

## 戻すとき

`switch.ps1 -Previous` で、入れ替える前の版（r7 の `1.146.0-1`、または r8 を先に入れたなら r8 の `1.146.0-2`）に戻る。版のフォルダは消さない。
