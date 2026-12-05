# 起動時の「最近のプロジェクト」の画面のテスト

- タグ: product（企画・開発）
- 担当: cao-shen（曹参）。検証は ooka-echizen（大岡越前守）
- 依頼日: 2026-12-05
- 状態: 完了（2026-12-06。大岡越前守の検証に合格）

## 目的

2026-12-05 の裁定（`docs/user-decisions.md` の末尾）で、自前の組み込み拡張 `extensions-src/recent-projects/` に、起動時の「最近のプロジェクト」の画面を作ることになった。蒙恬の作り（`tasks/2026-12-05-recent-projects/`）と並行して、同じ仕様からテストを書く。

## 仕様

`tasks/2026-12-05-recent-projects/brief.md` の「仕様」1〜6をそのまま使う（空の窓でだけ出る、フォルダーとワークスペースだけを新しい順に、名前と場所、初めは5件と「すべて表示（N）」、クリックでその窓で開く、日本語、通信なし、空の窓のときにだけ働く）。

## やること

1. 単体テスト: 一覧の作り方（ファイルを除く、新しい順、名前と場所の出し方、5件で切って件数を出す、空の一覧のときの表示、場所が無い項目の扱い）を、拡張の純粋な部分に対して書く。拡張の作りの細部（関数の名前）は蒙恬が決めるので、蒙恬の `handoff-notes.md` ができたら合わせる。先にできる部分（package.json の `activationEvents` が空の窓に絞られていること、`contributes` のコマンドと日本語の文言があること、外への通信の API を使っていないこと）から書く。
2. スモーク: 組み込み拡張が版に入っていること、空の窓で起動したときに画面が開くこと、フォルダーを開いて起動したときに拡張が読み込まれないこと、を見る項目の案（既存の `tests/smoke/` の組に足す形）。台本の環境は最近の一覧が空なので、そのときの見え方も決めておく。
3. メモリ: 空の窓とフォルダーを開いた窓で、増え方を見る計測の案（`scripts/measure.ps1` の使い方）。

## 入力

- `tasks/2026-12-05-recent-projects/brief.md`
- `docs/04-bundled-extensions.md`、`extensions-src/notion-sync/` の既存のテスト、`tests/smoke/`、`scripts/measure.ps1`

## 完了条件

- 1 のテストがあり、蒙恬の作りで通ることを確かめている（作りが先に無ければ、無いと落ちることと、通る見込みの根拠）
- 2・3 の項目か案が書かれている
- 自分で合格を出さない

## 成果物

- テストのコードは既存の置き場所に。記録は `tasks/2026-12-05-recent-projects-tests/test-notes.md` と `handoff-notes.md`

## 結果

`tests/recent-projects.test.mjs`（66件）・`tests/recent-projects-panel.test.mjs`（15件）・`tests/recent-projects-build.test.mjs`（2件。一時の場所でビルドと型検査を流し、dist が SHA-256 で一致）。スモークに `--empty-window` と recent-projects の項目、measure.ps1 に `-EmptyWindow`（既定の動きは変えない）。`l10n-repo`・`l10n-audit` を直した。検証は2回目で合格（`tasks/2026-12-06-recent-projects-verify/verification-recent-projects.md`）。

## 未解決

- `tests/recent-projects-selfcheck.mjs` と `ref-impl/` は使わない（コミットしない）。
- 禁止の API の網の変異の確かめは未実施。
- スモークの実走は r9 の関門で行う。

## 次の担当

大岡越前守（検証）
