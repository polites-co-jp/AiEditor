# 申し送り（Remote Control の件、蒙恬 → 大岡越前守・曹参）

- 2026-12-04 蒙恬。同じ日の続きの裁定「Remote Control の件の続き。Claude Code の通信を止めない」（`docs/user-decisions.md` の末尾）に合わせて書き直した。

## 1. 変えたファイル

| ファイル | 変えたこと |
|---|---|
| `extensions-src/mydist/package.json` | `contributes.configurationDefaults` から `claudeCode.environmentVariables` をキーごと外した（Claude Code の CLI へ変数を何も渡さない。`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`・`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL` も無い）。ほかの既定とキー割り当ては触っていない |
| `extensions-src/mydist/README.md` | `claudeCode.environmentVariables` の項を「書かない」と、その裁定・前の既定・調べの場所に書き直した |
| `tasks/2026-12-04-remote-control/env-vars-decision.md` | 冒頭に「この文書の案（6件の個別の変数）は採らなかった」の段落を足し、題と1節を採らなかった案の記録にした。2〜5節の調べは残した |
| `tasks/2026-12-04-remote-control/docs-changes.md` | 続きの裁定に合わせて書き直した（docs/04 の129行目・docs/05 の13行目・install.md の263行目、ほかの箇所の一覧） |
| `tasks/2026-12-04-remote-control/bridge-check.md` | 変えていない（手順3は続きの裁定で要らなくなった。調べの記録として残す） |
| `scripts/trial-claude-env-scan.mjs`・`scripts/trial-claude-call-sites.mjs` | 試しの台本（読むだけ）。消していない（3節） |

## 2. 大岡越前守へ（検証してほしい点）

1. `extensions-src/mydist/package.json` のどこにも `claudeCode.environmentVariables` が無く、ほかの `configurationDefaults`（10件）とキー割り当てが前のままであること。`node --test tests/mydist-defaults.test.mjs` は 11 件とも通った（曹参の直しが先に入っていた）。
2. Remote Control の実物の確かめは、ビルドと入れ替えの後の手の確かめで見る（依頼書の「次の担当」）。CLI を起動しての確かめはしていない（続きの裁定で要らなくなった）。
3. 変数を外すと、Claude Code の CLI のテレメトリ・エラーの報告・自動更新・フィードバック・公式のマーケットプレイスの自動登録の通信が出るようになる。裁定どおりなので、通信の監査（`scripts/netaudit.ps1`）の許可の一覧で、これらの宛先が「Claude 関連」として許される扱いになっているかは、曹参と見てほしい（宛先の名前は `records/phase0/network-inventory.md` の3節では観測が無い）。

## 3. 消せなかったもの

- `scripts/trial-claude-env-scan.mjs`・`scripts/trial-claude-call-sites.mjs`: 蒙恬の削除の許可（`delete_paths`）に `scripts/` は無く、Bash の許可にも消すコマンドが無いので消せない。`bridge-check.md`・`env-vars-decision.md` の4節のコードの引用を確かめ直すのに使えるので、残してもよい。要らなければリーダーが消す。
- `tasks/2026-12-04-remote-control-tests/mydist-fixed-sample.json`（曹参の分）: 同じく削除の許可の外なので消していない。
- `tmp/b/trial-rc/`（抜き出しの写し）は削除の許可の内（`tmp/b/trial-*`）だが、Bash の許可に消すコマンドが無いので残っている。git 管理外。

## 4. 未解決

- docs/ の直し（`docs-changes.md`）はリーダーが行う。
- `records/phase1/smoke-built-1.146.0-p1-a1-r3.md` の4節などの推定（`bridge not enabled` を包括の変数のためとした）は、未ログインでも同じ行が出るので、記録の直しが要るか（`docs-changes.md` の6節）。
