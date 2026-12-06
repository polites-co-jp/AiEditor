# r9 への入れ替えの記録（1.146.0-2）

- 担当: 蒙恬（meng-tian）
- 日時: 2026-12-06 21:51（+09:00）
- 結果: 成功。`current` は `versions\1.146.0-2`（r9。`tmp\b\dist\1.146.0-p5-c-all-r9.zip` を展開したもの）を指す。
- 入れ替えの後に Sukuna は起動していない（起動はユーザーが行う）。

## 打ったコマンド

許可の形（`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/*.ps1`）で打った。zip のパスは Git Bash で打つため `/` 区切りにした（`tmp\b\dist\...` と同じファイル）。作業場所はリポジトリの直下。

1. 入れ替えの前の確かめ: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/switch.ps1 -List`
2. 入れ替え: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/switch.ps1 1.146.0-2 -Zip tmp/b/dist/1.146.0-p5-c-all-r9.zip -Sha256 382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`
3. 入れ替えの後の確かめ: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/switch.ps1 -List`

3つとも終了コードは 0（`result: ok`）。

## 入れ替えの前と後

| | 前 | 後 |
|---|---|---|
| `versions` | `1.146.0-1` | `1.146.0-1`、`1.146.0-2` |
| `current` | `1.146.0-1` | `1.146.0-2` |
| `history.txt` の最後の行 | `2026-11-24T21:37:16.9595714+09:00	-	1.146.0-1` | `2026-12-06T21:51:51.9700897+09:00	1.146.0-1	1.146.0-2` |
| `removable`（keepVersions=3 を超える版） | なし | なし |

入れ替えの要点（2 の出力から）:

- zip の SHA-256 は依頼の値と一致（`382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018`）。
- 展開先は `C:\Users\kou_z\AppData\Local\Programs\Sukuna\versions\1.146.0-2`（zip の一番上のフォルダー `Sukuna-win32-x64-1.146.0-p5-c-all-r9` の中身）。
- 版は 1.146.0、commit は `4066665a18de0a0afaa99526dbd4409bd9ad9f86`。exe・CLI（`Sukuna.exe`、`bin\sukuna.cmd`）があった。
- 台帳（`extensions.lock.json`）の 7 件の engines はすべて 1.146.0 を受け入れた。
- `current` から動いているエディタは無く、止まらなかった。
- ユーザーデータのバックアップ: `C:\Users\kou_z\AppData\Local\Programs\Sukuna\backups\20261206-215151`。写したのは `User\settings.json`・`User\keybindings.json`・`User\snippets`・`User\globalStorage\state.vscdb`。`User\tasks.json` はもとから無い（エラーではない）。

## 警告（止まる理由ではない）

3 回とも、標準エラーに次の1行が出た。

```
[switch] WARNING: no update watch record (C:\Users\kou_z\AppData\Local\Sukuna\watch\state.json); the update watch may not be running
```

更新の検知の記録（`state.json`）がまだ無い。タスクスケジューラの初めの設定はユーザーの担当で、この警告は入れ替えを止めない（docs/06 の 2.3）。

## 出力（そのまま）

### 1. 入れ替えの前（`-List`）

```
[switch] WARNING: no update watch record (C:\Users\kou_z\AppData\Local\Sukuna\watch\state.json); the update watch may not be running
{
    "result":  "ok",
    "watch":  {
                  "statePath":  "C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\watch\\state.json",
                  "found":  false,
                  "lastSuccessAt":  null,
                  "ageDays":  null,
                  "warn":  true,
                  "message":  "no update watch record (C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\watch\\state.json); the update watch may not be running"
              },
    "installRoot":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna",
    "configPath":  "C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\local.json",
    "from":  "1.146.0-1",
    "current":  "1.146.0-1",
    "keepVersions":  3,
    "versions":  [
                     {
                         "label":  "1.146.0-1",
                         "version":  "1.146.0",
                         "current":  true
                     }
                 ],
    "history":  [
                    {
                        "time":  "2026-11-24T21:37:16.9595714+09:00",
                        "from":  "-",
                        "to":  "1.146.0-1"
                    }
                ],
    "removable":  [

                  ]
}
```

### 2. 入れ替え

```
[switch] WARNING: no update watch record (C:\Users\kou_z\AppData\Local\Sukuna\watch\state.json); the update watch may not be running
{
    "result":  "ok",
    "watch":  {
                  "statePath":  "C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\watch\\state.json",
                  "found":  false,
                  "lastSuccessAt":  null,
                  "ageDays":  null,
                  "warn":  true,
                  "message":  "no update watch record (C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\watch\\state.json); the update watch may not be running"
              },
    "installRoot":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna",
    "configPath":  "C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\local.json",
    "from":  "1.146.0-1",
    "to":  "1.146.0-2",
    "zipSha256":  "382caabd4e16a9985b537ebe62999d2349c04431399874c0f4b8d914ac28e018",
    "expanded":  {
                     "zip":  "tmp/b/dist/1.146.0-p5-c-all-r9.zip",
                     "topFolder":  "Sukuna-win32-x64-1.146.0-p5-c-all-r9",
                     "dest":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna\\versions\\1.146.0-2"
                 },
    "target":  {
                   "dir":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna\\versions\\1.146.0-2",
                   "version":  "1.146.0",
                   "commit":  "4066665a18de0a0afaa99526dbd4409bd9ad9f86",
                   "exe":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna\\versions\\1.146.0-2\\Sukuna.exe",
                   "cli":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna\\versions\\1.146.0-2\\bin\\sukuna.cmd",
                   "versionedFolder":  null
               },
    "engines":  {
                    "ledger":  "E:\\develop\\self\\Team\\projects\\ai-editor\\extensions.lock.json",
                    "editorVersion":  "1.146.0",
                    "checked":  7,
                    "unsatisfied":  [

                                    ]
                },
    "backup":  {
                   "createdAt":  "2026-12-06T21:51:51.9300736+09:00",
                   "from":  "1.146.0-1",
                   "to":  "1.146.0-2",
                   "userDataDir":  "C:\\Users\\kou_z\\AppData\\Roaming\\Sukuna",
                   "copied":  [
                                  "User\\settings.json",
                                  "User\\keybindings.json",
                                  "User\\snippets",
                                  "User\\globalStorage\\state.vscdb"
                              ],
                   "missing":  [
                                   "User\\tasks.json"
                               ],
                   "dir":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna\\backups\\20261206-215151"
               },
    "history":  "2026-12-06T21:51:51.9700897+09:00\t1.146.0-1\t1.146.0-2",
    "keepVersions":  3,
    "removable":  [

                  ]
}
```

### 3. 入れ替えの後（`-List`）

```
[switch] WARNING: no update watch record (C:\Users\kou_z\AppData\Local\Sukuna\watch\state.json); the update watch may not be running
{
    "result":  "ok",
    "watch":  {
                  "statePath":  "C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\watch\\state.json",
                  "found":  false,
                  "lastSuccessAt":  null,
                  "ageDays":  null,
                  "warn":  true,
                  "message":  "no update watch record (C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\watch\\state.json); the update watch may not be running"
              },
    "installRoot":  "C:\\Users\\kou_z\\AppData\\Local\\Programs\\Sukuna",
    "configPath":  "C:\\Users\\kou_z\\AppData\\Local\\Sukuna\\local.json",
    "from":  "1.146.0-2",
    "current":  "1.146.0-2",
    "keepVersions":  3,
    "versions":  [
                     {
                         "label":  "1.146.0-1",
                         "version":  "1.146.0",
                         "current":  false
                     },
                     {
                         "label":  "1.146.0-2",
                         "version":  "1.146.0",
                         "current":  true
                     }
                 ],
    "history":  [
                    {
                        "time":  "2026-11-24T21:37:16.9595714+09:00",
                        "from":  "-",
                        "to":  "1.146.0-1"
                    },
                    {
                        "time":  "2026-12-06T21:51:51.9700897+09:00",
                        "from":  "1.146.0-1",
                        "to":  "1.146.0-2"
                    }
                ],
    "removable":  [

                  ]
}
```

## 戻すとき

`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/switch.ps1 -Previous` で `1.146.0-1`（r7）へ戻る（history の最後の行の from）。
