# 検証の記録: Remote Control の件（mydist の変数の撤去とテスト）

- 依頼書: `tasks/2026-12-04-remote-control-verify/brief.md`
- 検証: 大岡越前守（2026-12-04）
- 対象: 蒙恬の直し（`extensions-src/mydist/package.json`・`README.md`、`tasks/2026-12-04-remote-control/`）、曹参のテスト（`tests/mydist-defaults.test.mjs`・`tests/smoke/lib/claude-bridge.mjs`・`tests/smoke/lib/run.mjs`、`tasks/2026-12-04-remote-control-tests/`）
- 基準: `docs/user-decisions.md` の末尾2つ（778〜804 行目）。とくに「裁定（2026-12-04、Remote Control の件の続き。Claude Code の通信を止めない）」
- 範囲の外: 新しい版のビルド・実機のスモーク・通信の監査（依頼書どおり流していない）

## 判定: 合格

依頼書の1〜6をすべて満たす。合否に関わらない指摘が5つある（7節）。

## 1. package.json と README

打ったコマンド: `git diff -- extensions-src/mydist/package.json extensions-src/mydist/README.md`、`git show HEAD:extensions-src/mydist/package.json`、`git diff --stat -- extensions-src tests/smoke`

- package.json の差分は、`configurationDefaults` の末尾の `claudeCode.environmentVariables`（`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`・`CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL=1` の2件）をキーごと外し、直前の `terminal.integrated.suggest.enabled` の行の末尾のカンマを取っただけ（+1 / -11）。ほかの既定10件（`chat.disableAIFeatures` 〜 `terminal.integrated.suggest.enabled`）の値と順、`keybindings` は HEAD と同じ。裁定の表の 800 行目（変数を何も渡さない。マーケットプレイスの変数も外す）に合う。
- README の差分は `claudeCode.environmentVariables` の項だけ。「書かない」、根拠の裁定、前の既定と期間、本体（Code - OSS）の付帯の通信の止めはそのまま、の4点で、800・801 行目に合う。

結果: 満たす。

## 2. テストが裁定を正しく見ているか

`tests/mydist-defaults.test.mjs`（11 件）を読んだ。

- 1件目・2件目: `configurationDefaults` にキーが無い、package.json の全文に `claudeCode.environmentVariables`・`NONESSENTIAL_TRAFFIC` の文字が無い。裁定（キーごと外す）をそのまま見ている。空の配列でもキーがあれば落ちる（4件目の最後の行）ので、「空にして残す」ずらしも通さない。
- 直す前の形で落ちるか: 本物の直す前のファイルでは流していない（私の許可では package.json を戻せない）。`git show HEAD:` で直す前の中身を確かめた。キーがあるので、1件目の `hasOwnProperty` は真になり `assert.equal(true, false)` で落ちる。2件目も `includes` が真で落ちる。2件が必ず落ちる形で、曹参の申告「直しの前の実行で2件落ちた」と合う。加えて4件目が、直す前の形（キーあり）と後の形を同じ検査関数に渡して確かめている。
- 3件目（ほかの既定が残る）は10件のうち6件と keybindings の有無だけを見る。残りは1節の差分で確かめた（指摘 7.4）。
- 仕様を緩めていない。実装に合わせた書き方でもない（キーの有無という裁定の言葉から書かれている）。

結果: 満たす。

## 3. `claude.bridge` の判定とスモークの組

`tests/smoke/lib/claude-bridge.mjs` と `tests/smoke/lib/run.mjs` の差分（+4 行）を読んだ。

| リーダーの判断（804 行目）・依頼書の3 | 実装 | テスト |
|---|---|---|
| `essential-traffic-only` が出たら FAIL | `essentialTrafficOnly` が1以上で `fail` | 6・7・11件目 |
| `bridge not enabled`・`auto-enable failed` は合否に使わない（記録だけ） | 回数を `detail` に残し、`pass` のまま | 8・10件目 |
| claude.exe が起動しない回は INFO | `Launching Claude on channel` が無ければ `info` | 5件目 |

- 起動の印 `Launching Claude on channel` は、`records/phase1/smoke-built-1.146.0-p1-a1-r3.md` の66行目（実物のログで、claude.exe が起動した回にだけある）に根拠がある。
- run.mjs は claude-code の組の中で、既存の `claude.lock` の後・`claude.lock-foreign` の前に1項目を足しただけ。既存の項目の判定・順・後始末は変えていない。`info` は終了コードに数えない（`smoke.test.mjs` の「countStatuses / exitCodeFor」が通る）。
- 誤りの基準（3回の和）には触れていない（804 行目「基準はそのまま」に合う）。

結果: 満たす。

## 4. テストの実行

| コマンド | 結果 |
|---|---|
| `node --test tests/mydist-defaults.test.mjs tests/smoke.test.mjs` | 93 件、通る 93、落ちる 0 |
| `node --test tests/l10n-repo.test.mjs` | 55 件、通る 55、落ちる 0 |
| `node --test tests/l10n-audit-more.test.mjs` | 42 件、通る 41、飛ばす 1、落ちる 0（飛ばしたのは古い 1.131.0 のパックが無いときの既知の1件。この件と関係ない） |
| `node --test tests/apply-commits.test.mjs` | 25 件、通る 25、落ちる 0（「mydist の既定から2つを外し、extensions-src は変えない」「単位を当てないと既定を外さない」を含む） |
| `node --test tests/apply-commits.test.mjs tests/sublime-keys.test.mjs tests/build-parts.test.mjs tests/apply-parts.test.mjs tests/l10n-lib.test.mjs tests/build-env-branch.test.mjs tests/apply-prune.test.mjs` | 終了コード 0（mydist を読むほかのテストも含めて流した。180 秒を超えて裏に回ったため、件数の出力は私の許可で読めなかった。終了コード 0 は落ちる 0 を示す） |
| `node --test`（上の3つと残りの6つをまとめた1回目） | 終了コード 0（同じく件数は読めない） |

流した後に `git diff --stat -- extensions-src tests/smoke` で、テストが作業ツリーを変えていないことを確かめた（差分は1節・3節のものだけ）。

結果: 満たす。

## 5. env-vars-decision.md の引用と裁定の記録の食い違い

- 792 行目の引用 "Also disables feature-flag fetching, which makes Remote Control … unavailable" は、env-vars-decision.md の2.1の env-vars の頁の引用と一致する。
- 793 行目（`DISABLE_TELEMETRY` だけなら使える。既定の自動接続は効かない。Trusted Devices を求める組織では使えない）は、2.1の remote-control の頁の Requirements と2.3の引用に合う。
- 794 行目（個別の変数でも、起動のときの設定・モデルの目録・fast mode・公式の MCP の目録・PR の状態の確認は止まらない）は、5.1・5.2の表に合う。
- 803 行目（Trusted Devices を入れていない。プランは pro・max・team・enterprise）は、冒頭の段落と合う。変数を外したので、4節の `C()` の道（`ultra` が一覧に無い件）は今回の形では通らない。
- 冒頭の段落で、1節の6件の案を「採らなかった」と明記している。786 行目「同じ日の続きの裁定で置き換えた」と合う。
- コードの引用は、抜き出しの写し（`tmp/b/trial-rc/scan2.txt` の `Fpn`、`scan10.txt` の `CLAUDE_CONFIG_DIR` の除外）で、文字どおりあることを確かめた。
- 公式の頁そのものは開いていない（私の道具に Web が無い）。引用が頁と一致するかは確かめていない。上の確かめは、引用と裁定の記録の間に食い違いが無いことまで。

結果: 食い違い無し。満たす。

## 6. docs-changes.md の下書き

docs/ を `NONESSENTIAL`・`MARKETPLACE_AUTOINSTALL`・`environmentVariables`・`Remote Control`・`essential-traffic`・`CLI の付帯` で探した。当たったのは docs/04 の129行目、docs/05 の13行目、docs/install.md の263行目、docs/sources/research-extensions-services.md の38行目、docs/user-decisions.md だけで、下書きの5節の一覧と同じ。漏れは無い。

- docs/04 の129行目: 案A（行を消して下の箇条に1項目を足す）も案Bも、裁定と合う。案Aの文は README の直しと同じ中身で、一次の出典を残している。妥当。
- docs/05 の13行目: 置き換わりの注意を消す。既定の配列が無くなったので妥当。
- docs/install.md の263行目: 項目を消す。下書きは「節に残る項目が無くなるなら節ごと消すか」をリーダーに残しているが、262・264・265行目に別の項目があるので、263行目の1項目を消すだけでよい。
- docs/user-decisions.md の787行目に置き換えの注記を勧める点: 787行目の「マーケットプレイスの変数は残す」は、801行目で取り消された。786行目には注記があるのに787行目に無いので、注記を足すのは妥当（原本の扱いはリーダーの判断）。
- research-extensions-services.md は調べの記録なので直さない、で妥当。

結果: 妥当。満たす。

## 7. 指摘（合否に関わらない）

1. **曹参の `handoff-notes.md` が古い**（`tasks/2026-12-04-remote-control-tests/handoff-notes.md`）。5行目は「99 件すべて通る」とあるが、私の実行も `test-notes.md` も 93 件。7行目は「env-vars-decision.md の 1 節の表と package.json の一致を見る行を足した」とあるが、今のテストにその行は無い（`test-notes.md` の1.1は「外した」と書いている）。差し戻しの前の版の文が残っている。曹参が今の形に直す。
2. **`claude.bridge` は、起動の印が無いと `essential-traffic-only` があっても INFO になる**（`tests/smoke/lib/claude-bridge.mjs` の29〜34行目。起動の判定が先）。今の 2.1.322 では起動の印があるので問題は無い。ただし、Claude Code の版が上がってログの文言 `Launching Claude on channel` が変わると、この項目はいつも INFO になり、包括の変数が戻っても落ちなくなる。`essential-traffic-only` は CLI が動いた証拠でもあるので、先に `essentialTrafficOnly` を見て FAIL にし、起動の印の有無はその後で見る形を勧める（テストも1件足す）。リーダーの判断の文言（804行目）の範囲では今の形も合うので、直すかはリーダーが決める。直すなら曹参。
3. **スモークの設計書に `claude.bridge` が無い**。`tasks/2026-11-13-p1-smoke/smoke-design.md` の40行目・154〜155行目の claude-code の組の項目の一覧に載っていない。曹参が足すとよい。
4. **「ほかの既定が残る」テストは10件のうち6件だけを見る**（`tests/mydist-defaults.test.mjs` の36〜44行目。`breadcrumbs.enabled`・`typescript.disableAutomaticTypeAcquisition`・`workbench.settings.enableNaturalLanguageSearch`・`terminal.integrated.suggest.enabled` を見ない）。今回は1節の差分で全部を確かめたので合否には関わらない。
5. **蒙恬の `bridge-check.md` に、採らなかった案の記録だという注記が無い**。2節の表の「今回の6件」は採らなかった案のこと。`env-vars-decision.md` の冒頭と同じ1行を足すと読み違いが減る。

## 8. 残っているもの（申し送り）

- 片付け（リーダーの判断）: `scripts/trial-claude-env-scan.mjs`・`scripts/trial-claude-call-sites.mjs`、`tasks/2026-12-04-remote-control-tests/mydist-fixed-sample.json`、`tmp/b/trial-rc/`
- この件と関係の無い未コミットの差分が作業ツリーにある（例 `tests/probe-dns.ps1`）。コミットのときにこの件の分だけを選ぶ。
- 合格の後の確かめ（依頼書の「次の担当」）: 新しい版のビルド、スモークで `claude.bridge` が PASS（`essential-traffic-only` が0回）、claude.exe を起動した回の通信の監査（`bridge.claudeusercontent.com` などを許可に足す要否。曹参の `test-notes.md` の4節）、入れ替えの後にスマートフォンからの手の確かめ。
