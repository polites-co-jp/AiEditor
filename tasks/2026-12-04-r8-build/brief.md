# mydist の直しを入れた本体の作り直し（1.146.0-p5-c-all-r8）

- タグ: product（企画・開発）
- 担当: meng-tian（蒙恬）
- 依頼日: 2026-12-04
- 状態: 依頼中

## 目的

2026-12-04 の裁定（`docs/user-decisions.md` の末尾。Sukuna の Claude Code に変数を渡さない）で直した mydist（コミット `d0a7c28`）を入れた本体を作り直し、版の入れ替えに使う zip を作る。関門は大岡越前守に別に依頼する。

## 入力

- 前の版 r7 の作り方: `tasks/2026-11-19-r7-build/brief.md`・`build-notes-r7.md`
- `docs/02-repository-and-build.md`（ビルドの手順、zip の作り方と SHA-256）
- `tasks/2026-12-04-remote-control/`（直しの中身）

## 完了条件

- 今のコミットから、全部の削除の単位を当てた本体を作った。版のラベルは `1.146.0-p5-c-all-r8`。
- zip と SHA-256 がある。zip の中の組み込みの mydist の package.json に `claudeCode.environmentVariables` が無いことを読んで確かめた。ほかは r7 と同じ（実行ファイル `Sukuna.exe`、CLI `bin\sukuna.cmd`、組み込み拡張 `sukuna.*` の3つ）。
- 版のフォルダへの展開（`switch.ps1`）はまだしない（関門の合格の後、ユーザーが Sukuna を閉じてから行う）。
- 手順ごとの時間と、警告・失敗の有無を記録した。
- あわせて: `tasks/2026-12-04-remote-control/bridge-check.md` の冒頭に、続きの裁定で採らなかった案（6件の変数）の記録だという注記を足す（検証の指摘5）。

## 成果物

このディレクトリに保存する。

- `build-notes-r8.md`: 打ったコマンド、時間、zip の場所と SHA-256、確かめた中身、警告、関門で見てほしい点

## 結果

（完了後にリーダーが記入する）

## 未解決

（完了後に記入する）

## 次の担当

大岡越前守の関門（適用後の検査、スモーク（`claude.bridge` を含む）、外向き通信の監査、起動の確かめ）
