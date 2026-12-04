# mydist の直しを入れた本体の作り直し（1.146.0-p5-c-all-r8）

- タグ: product（企画・開発）
- 担当: meng-tian（蒙恬）
- 依頼日: 2026-12-04
- 状態: 完了（2026-12-04）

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

ビルド1回で ok（45分05秒。install・package が r7 の約2〜4倍遅かったが、取得0件・再試行0件で、機械の混み具合と見る）。zip `tmp\dist.146.0-p5-c-all-r8.zip`、SHA-256 `984d931cd03327d082caf1f11688a4816718842078a65bbee95ac37b47a8d2ac`、版の commit `8fd71c85`（枝 `builds/1.146.0-p5-c-all-r8`）。r7 との違いは mydist の package.json・README の2ファイルで、zip の mydist に `claudeCode.environmentVariables` は無い。`bridge-check.md` の注記（指摘5）も足した。関門は条件付きの合格（`records/take-in/1.146.0-p5-c-all-r8/gate-p5-c-all-r8.md`）。

## 未解決

- `extensions-src/notion-sync/README.md` の23行目に、mydist の既定の古い説明が残る（r8 の zip にも入っている。関門の D1）。次の版で蒙恬が直す。
- 使い捨ての `scripts/trial-r8-verify.mjs`・`trial-asar-diff.mjs` はコミットしない。

## 次の担当

大岡越前守の関門（適用後の検査、スモーク（`claude.bridge` を含む）、外向き通信の監査、起動の確かめ）
