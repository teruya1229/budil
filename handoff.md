# Budil handoff

## 2026-12-02｜BFC経由・業務用冷蔵庫クリーニング追加（開発候補）

- 本人指定：依頼元「BFC経由」を追加、案件単位で80%または100%を設定。厨房清掃の直下に「業務用冷蔵庫クリーニング」追加。
- BFCの既定率は空欄。未設定は要確認で、利益見込みに100%や他案件平均率を自動適用しない。既存の粗利率手入力方式を維持。既存データの一括変更なし。
- 依頼元の正規化、利益・売上分析、カレンダー候補、サービス分類に対応。追加23アサーションと6 JS構文を隔離確認。CIと本番検品は未実施。
- 基準本番：f28974217534115afb798b12676371f8a2cc1bfc（PR #39、Pages run 46420194436 SUCCESS）。

## 2026-11-30｜PR #39 その他の新規発生防止・入力経路統一（本番未反映）

- 本人決定：過去の「その他」は本人が手動分類。今後は具体サービスを優先し、内容不明は要確認・複合は配分未確認として原文を保持する。
- 開発：新規売上と作業完了の旧「その他」「法人案件」選択肢を除外。受付・作業予定・営業先・請求品目・当日簡易入力・過去分復元で共通分類候補。既存売上の旧分類は編集時のみ保持し、手動確認済み分類を優先する。
- 保護：売上額、経費、請求、入金、重複防止、確定確認、Storage、DB、Google・GPTの書込処理は変更しない。過去売上の一括再分類は行わない。
- 検証：分類の追加15アサーション・4 JSの構文を隔離確認。既存CIの厳密な変更検査に、承認済み分類変更だけを追加。最新HEADの9系統CI・隔離Chromeの結果は反映後に読み戻す。本番公開は未承認。本人データと物理端末は未検証。

## 2026-11-30｜接続再開チェックポイント｜PR #39

- GOAL：旧「その他」を本当のサービスへ根拠付き分類し、業務用エアコン等を7分野の4軸分析に載せる。売上二重計上と誤判定禁止
- CURRENT：`teruya1229/budil` Draft PR #39、branch `feat/service-revenue-insights-20261130`。main `def6ab94cf1427c0e885a75d9066281e92626b2d` のまま（本番未公開）。コードレビュー時点 HEAD `ea29372841fc80cde71f6366f3c44d09ecd95caf`
- CHANGE：200Vを製品仕様とする業務用エアコン洗浄メモを、電源工事との複合と誤判定しないよう最小修正。明確な200V切替工事は別候補として拾い、2サービスを同一売上で重複計上しない
- TEST：最終コード HEAD で Actions 9/9 SUCCESS、release candidate run `46413422310` SUCCESS。PRレビュー `6111691530`。単体テストに仕様電圧／電源工事を追加
- GAP：本番の「その他 395,330円」の実データ内訳は不明。Browser番頭の `bc_budil_read` は2026-09-12版 `STALE_SNAPSHOT` であり現在値ではない。共有Chrome caller-origin未認証（候補4件）を回避しない
- NEXT：開発レビューは終了。本人から本番公開の対象差分承認があればPR #39をmainへマージしGitHub Pagesデプロイ・PC/320/390px検品。現行本人データのREADで分類可能額/未特定額/複合額を別々に実測。本人の明示許可なしに顧客売上を書き換えない

## 2026-11-30｜PR #39 事業分類全面補強（本番未反映）

- GOAL：事業分野・具体サービスを全BC事業分野へ展開し、旧「その他」に隠れている実作業と未特定を区別する。法人は「サービス種別」ではなく顧客区分
- CURRENT：mainは着手時 `def6ab94cf1427c0e885a75d9066281e92626b2d`、Draft PR #39 branch `feat/service-revenue-insights-20261130`。本人は開発続行を承認、本番公開の承認なし
- IMPLEMENTATION：`js/revenue-service-catalog.js`新設（7事業分野、家庭用・業務用エアコン、清掃、電気、家電、設備、AI）、`js/revenue-service-analysis.js`改修（確定売上・同一IDリンク・分類状態・複合／未特定・経費／合計照合）、`js/app.js`のサービス選択＆任意顧客区分／提供形態＆documents READ、`index.html`の4軸表示、`css/style.css`。保存エンジン・旧9分類・売上/請求の正本・価格を変更しない
- TEST：`scripts/verify-v41320-service-revenue-insights.mjs`（天カセ、実メモ、請求書、未特定、複合、集計一致）、`scripts/verify-v41320-service-revenue-browser.mjs`（320/390・分類候補/未特定/複合の表示・月切替）。`scripts/verify-budil-gpt-main-integration.mjs`は対象UIの差分のみを承認し、Storage/API側のWRITEを拒否
- PROTECTION：既存実データのmigrationや強制サービス更新なし。売上1行＝1分類、商品/施工の重複配分なし。候補は確認待ちを明示。提供形態・顧客区分を過去データから勝手に決めない
- GAP：PR #39最終HEADでGitHub Actions9系統とChrome QAを読み戻し。本人現行ローカル売上を読めていないため「その他395,330円」の内訳結果は未知。本番公開／共有Chrome・物理iPhoneは別承認で未実施
- NEXT：最新PR HEADの全CIを合格させ差分レビューで保存。公開を求められた場合だけmainへ反映し、ライブUIで「その他」や業務用エアコンが実測できるか確認

## 2026-11-30｜売上分析サービス別詳細（PR #39／開発ブランチ）

- GOAL：「サービス別売上（今月）」がカテゴリ＋金額だけの状態を解消し、経営上の分析材料を増やす
- SOURCE：main着手時 `def6ab94cf1427c0e885a75d9066281e92626b2d`。branch `feat/service-revenue-insights-20261130`。PR: https://github.com/teruya1229/budil/pull/39
- 主要変更：`js/revenue-service-analysis.js` 新規、`js/app.js` は描画部1か所の最小差分、`index.html` 月選択と概要、`css/style.css` レスポンシブ表示、Unit/Chromeテスト、CIへの追加
- 規則：確定／完了の売上明細に限定。売上データや原価を変更しない。登録済み経費のみ表示し、粗利と断定しない。依頼元別内訳も同じ集計母集団
- 検証：GitHub Actions release candidateの `Unit and preserved PDF tests` と `Service revenue analysis isolated Chrome (320px / 390px)`、他8系統の既存回帰を最終HEADで全件確認。Chromeは架空データ・隔離プロファイルで実施、本人Chromeとは区別
- NEXT：落ちたテストがあれば原因に限定して修正し、CI全件成功後にPRレビュー。本番マージ／公開は別承認、公開後は公開URLの配信版・本人実データ・PC/スマホ実機を検品

## 2026-11-26｜PR #37 GPTアカウント安全改善（main未反映）

- GOAL：Budil GPTで通常の連続会話UXを維持しながら、別アカウントへの同意・応答混入と古いGoogle予定照合操作を防ぐ
- CURRENT：main=`093d9299f66a877bb0fcf74f3e66e6331471f0f1`、開発ブランチ=`fix/budil-safety-audit-20261126`、Draft PR #37
- CHANGE：GPT同意をJWT subject（ローカルのキャッシュ分離ヒント）のscope別に保存、旧v1同意は引き継がない。旧GPT応答／Google READ結果が切替後やプレビュー変更後に反映しないようrun識別子とreviewEpochで制御
- CONFIG：削除済みstaging環境の接続を無効化。本番Supabase/GPT Edge/Google連携/業務データは変更なし
- TEST：`scripts/verify-budil-gpt-chat-browser.mjs`に2アカウント同意・通信競合・古いGoogleボタン・再読込／明示リセットを追加。隔離Chromeの架空JWTのみ特別扱いし、本番アプリは変更しない
- MATERIAL GAP：PR最終HEADで全CI・ソース差分を読み戻すこと。mainへのマージ／公開／本人認証済みPC・iPhone実機は今回未実施。Google WRITEはHARD OFF
- NEXT ACTION：テスト全PASS→差分レビュー→本人へPR結果と未検証事項を報告。公開は別途承認後に実行


## 2026-11-19 GPT常駐の実測受入更新（旧「実POST未検証」を更新）

- **GOAL**: GPT常駐を本人のPC/スマホで安全に実用完走。現時点で本番v6のGPT API実接続とGoogle busy実読取まで実測済み
- **本番Windows実機の証拠**: 既存共有ChromeのBudilログイン済みタブ1件、ACCOUNT_MAPに登録あり。GPT readiness GET [44429044955](https://github.com/teruya1229/browser-bantou/actions/runs/44429044955) PASS。顧客情報を含まない挨拶1回だけのGPT POST [44429218641](https://github.com/teruya1229/browser-bantou/actions/runs/44429218641) PASS（返答あり、plan-only、保存/顧客送信なし）。Googleカレンダー2026-11-19のbusy GET相当操作 [44429381754](https://github.com/teruya1229/browser-bantou/actions/runs/44429381754) PASS（予定あり、readonly、Google write=false）。本文・個人情報・認証情報はログ非出力
- **実機UIの初回同意境界**: 本人環境で専用の一時Budilタブを作成し、ログイン済み・UI読込・GPT入力/送信ボタンを確認（[run44429845407](https://github.com/teruya1229/browser-bantou/actions/runs/44429845407)）。検証タブの初回外部送信同意が未承認のため、同意を自動付与せずモデル送信前に停止。元タブは完全保持。GPT画面内の返答表示/リロード復元・スマホ受入は未検証
- **MATERIAL GAP**: GPT画面内での送信・連続会話・再読込のPC/iPhone実機操作は未確認。PR#35の予約/変更プレビューはDraftで本番未反映。本番のGoogle書込みbindingはdisabled、`budil-calendar-write`はHARD OFF、`budil_snapshots=0`、`budil_calendar_write_slots=0`（最後のDB実測2026-11-18）。旧「実GPT POST未確認」「Google実読取未確認」は上記実測により解消。ただしGoogleの書込許可とは別
- **NEXT ACTION**: PR#35の安全性を最終確認して本番公開の明示承認を得た後にPages readbackと本人実UIを検品。Google WRITEを許可するにはクラウド正本/専用権限/atomic idempotency/Googleイベント再読取と本人承認を別途整備。Browser番頭の内蔵ChatGPT接続caller-originは未認証のまま（WindowsのBrowser番頭経路で実機検品可能）。認証をバイパスしない


## GPT常駐・最新開発引継ぎ（2026-11-18 PR #35）

- **CURRENT**: GitHub main `d88ff3c` / Pages本番、GPT Edge v6 ACTIVE/JWT true。PR#35 `feat/budil-gpt-google-preview-live-guard-20261118` はDraft・本番未反映
- **GOAL**: 本人がスマホで話し、顧客・日付・作業・金額を端末内で選択確認 → Budil／Google予定へ承認後だけ反映 → 同じGoogle Event IDで変更／GET検証までの完走
- **CURRENT EVIDENCE**: PR#35はPR#31のread-only pureパーサを最小移植。自然文の新規予約と日時変更を、登録済み顧客/既存WorkOrderの明示選択・終了時刻・端末内重複検査・別クリックGoogle busy照会へつなげた。追加のGPT API請求・WorkOrder書込・Google書込は0。Windows/Linux Chrome390/320pxと相対日付テストを含む最終CI9系列成功
- **MATERIAL GAP**: 本番のGoogle書込みbindingはdisabled、`budil-calendar-write` v5はHARD OFF。DBの`budil_snapshots`も`budil_calendar_write_slots`も0。Browser番頭エンジンREADYだがこのチャットのcaller origin未認証、GPT v6実本人POSTはログで未確認。既存ローカルバックアップも2026-09-12生成のSTALEで現行正本として使えない
- **NEXT ACTION**: 本番環境・資格情報・安全設定を無断変更しない。PR#35のコードレビューとmain/Pagesへの明示許可後に公開read-backを確認。現在のチャットoriginを正式認証して本人ログインGPTの実POSTをBrowser番頭で検品。Google WRITEを有効化する前にはowner承認、専用write用credential、サーバー正本、atomic ledger、GoogleイベントGET再読取・同一ID更新、明示テスト予約をすべて満たす


## 2026-11-18 GPT常駐100点化：最新引継ぎ（開発中／本番未反映）

- **本番** main `d411ec6`、Pages公開・GPT Edge `budil-gpt-chat` v5 ACTIVE/JWT true。PR #33の422安全復帰と匿名化会話再読込は前回承認により本番反映済み。下の「v4／未反映」記載は当時の古い作業履歴
- **新規** Draft PR [#34](https://github.com/teruya1229/budil/pull/34) ブランチ `fix/budil-gpt-privacy-identity-and-workflow-20261118`。未登録氏名の送信拒否（ブラウザ＋サーバー）、ログアウト／別アカウント会話キャッシュ隔離、自然文から既存ローカル予約・見積・金額修正・請求・入金照合画面への最短導線を実装。全ケース架空データで試験、本番書込なし
- **安全な次の作業** PR#34最終HEADの9系列CIを全件読み戻し → 具体差分への本番公開・安全強化承認 → main merge / Pages deploy / Edge v6をJWT維持でdeploy → 本番コードread-back → 既存Browser番頭による本人認証済み実会話検品。特に現在本番のv5は未登録氏名の追加拒否を未搭載で、個人情報入力を避ける必要あり
- **完成に残る本質的gap** Cloud `budil_snapshots` は0件、Google WRITE slotsは0件（本日実SQL）。PR #31はDraft/HARD OFF。既存実顧客localStorageを無断送信/復元せず、本人同意に基づく安全な顧客正本同期とGoogle専用権限、イベントID更新＋再読取、本番Windows/iPhone受入が必要。CI成功だけで100点認定不可


最終更新: 2026-11-18

## GPT常駐・本番422と会話再読込の継続対応（開発中）

- main SHA 645ee8e（PR #32）、GPT Edge Function budil-gpt-chat v4 ACTIVE
- 2026-11-18 Supabase function_edge_logs：GET 200、POST 200とPOST 422の両方を確認。v4サーバーの422はモデル出力の実行条件不一致（model_schema_invalid）。GPT接続成功だけで完成としない
- 開発ブランチ fix/budil-gpt-live-422-resume-20261118 に安全な確認質問フォールバック（追加API呼出し・WRITEなし）と、同一タブ再読込時の匿名化済み会話復元を実装。既存個人データは保存/再送信しない。明示リセット/サインアウト時破棄
- 追加した会話画面UI修正：既存read-onlyアダプターにあるcustomerTypeMajor/Minor、customerMemo、exact-ID紐づき作業・活動メモを、候補を本人選択した後だけ表示。本文はlocalのみ・モデル送信なし。顧客タイプ/環境の会話利用が未反映だった具体的不整合に対応
- 本番Supabase再デプロイ、mainマージ、実Google予約書込、実ユーザーの操作は未実施。CIと実機検品後に別途承認と反映が必要


## Budil GPT 連続会話UX（2026-11-18）

- 通常GPT会話は「初回同意 → 以後そのまま会話」を正規UXとする。毎送信の同意チェックは禁止
- BudilCloud認証はブラウザ内で維持し、ログアウトまたは認証失効時だけ再ログイン。パスワードは保存しない
- GPT画面を閉じても会話コンテキストを保持し、明示リセット時のみ破棄
- 従来の定型操作用チェック・診断ボタンは互換機能として折りたたみに残す
- 重要WRITE（予約確定、送信、売上確定、削除等）の本人確認境界は維持
- 実装PR: #32 は2026-11-18にmainへマージ済み（merge 645ee8e）。公開反映も別途確認済み。実アカウントの継続会話は未検証

## Supabase環境（2026/09/06確定）

- production alias: `ai-bantou-dev`（ref: `xvrrlwlgoxbrkhlfyznx` / Free保持 / ACTIVE_HEALTHY）
- staging: `bc-platform-staging` は削除済み（旧ref: `kocfoitzxrxjprxfcljy`。再利用禁止）
- 削除理由: Freeの2プロジェクト上限
- 削除前: DB・Auth・Storage定義・Edge Functionをバックアップ済み。業務データ0件 / Auth user 0件 / Storage 0件
- 再構築時は新規 Project ref を発行し、旧refへ接続しない
- `budil-backups` の正本は引き続き sibling `ai-bantou-app`（`ai-bantou-dev`）側

## 正本

- [README.md](README.md)
- [status.md](status.md)
- [rules.md](rules.md)
- [handoff.md](handoff.md)
- [decision-log.md](decision-log.md)
- 公開URL: https://teruya1229.github.io/budil/

## 正式な現行verify環境

- **正式環境**: Budil 単独 clone ではなく、親階層に sibling の `calendar-sync-worker` がある開発環境
- **必須**: `../calendar-sync-worker/run-budil-calendar-export.bat`
- **必須**: `hub/functions` の依存関係（googleapis 等）。依存は `hub/functions` で npm install
- **禁止**: Budil root での npm install
- **現行合格コマンド**: `node scripts/verify-current.mjs`（v4.13.20）
- **前提不足時**: 本体不具合ではなく「検証環境不足」と判定。runner 開始時に停止する

## 構造化請求書 CLI（Browser番頭接続済み・Gmail未接続）

- 入口: `node scripts/invoice-structured-cli.mjs prepare|apply --data-dir <tmp>`（stdin JSON 可。`--input-json` は拒否）
- 顧客解決: `node scripts/customer-resolve-cli.mjs resolve --leads-file <path>`（stdin JSON。leads が Canonical Data）
- Browser番頭: `invoice-customer-resolve` → 本人確認 → `invoice-prepare` / `approve-once` / `invoice-apply`
- ロジック正本: `js/customer-resolve-entrypoint.js` + `js/invoice-structured-entrypoint.js` + 既存 `DocumentsBrain` / `MapBrain`
- Canonical Data: Budil `leads`（`budil_leads`）。Browser番頭・共通 Memory・Handoff へ顧客PIIを複製しない
- 検索規則: `customerId` 完全一致のみ `matched`。氏名・電話・メールは1件でも `needs_confirmation`、複数は `ambiguous`（自動確定禁止）
- 検索と請求書生成は別工程。resolve から apply を自動実行しない
- 未接続: Gmail / Tunnel / スマホ経路
- 注意: apply は `--permit` と prepare の checksum / expiresAt / number が必要。本番 localStorage には書かない

## 現在の最新状態

| 項目 | 値 |
|------|-----|
| 最新バージョン | v4.13.20（Chrome 152 Local Network Access / カレンダー1ボタン） |
| v4.13.20 カレンダーLNA対応 | 公開Budil→`127.0.0.1:43821` に `targetAddressSpace: 'loopback'`。未起動と loopback permission を分離。worker変更なし。失敗時は既存データ非破壊 |
| v4.13.19 集客チェック高速READ | 「集客データを取得して保存」は Browser番頭 `/collect/all` 優先。個別3本は互換フォールバック。保存形式不変。共通Chrome最小化維持 |
| v4.13.18 AI確認用バックアップ | データ管理へ「AI確認用バックアップ」。payloadは既存exportPayloadと同一。ファイル名だけAI用。lastBackupAt非更新。通常バックアップ/復元は不変 |
| v4.13.17 実経費固定項目 | 売上確定に人件費・外注費・仕入れ値・材料費の固定欄。予定typeを合算初期値。0円は保存しない。全件成功/全件失敗維持。利益管理に予定利益率。確定済みは予定集計から除外 |
| v4.13.16 予定経費・予定利益 | カレンダー明示ラベルから予定経費を取得。予定と実績を分離。売上確定時は候補表示のみ。確定済み実績は再同期でも不変 |
| v4.13.15 PDF位置ズレ | 印刷はv4.13.14のまま。PDFのみiframe原点レンダリングへ変更。`left:-12000px` hostキャプチャを廃止 |
| v4.13.14 請求書印刷/PDF | 印刷は帳票だけの独立ウィンドウ。PDFダウンロードでブラウザ設定なしに `.pdf` 保存。旧ヘッダー/フッターOFF案内は廃止 |
| v4.13.13 複数経費の途中保存禁止 | 0〜3件を1回の経費配列書込みで全件成功または全件失敗。失敗時は今回の経費0件。「売上は保存済み、今回の経費N件は1件も保存されていない」と案内。既存経費・売上は変更しない |
| v4.13.12 売上確定の複数経費 | 経費名+金額を0〜3件。合計と利益を自動表示。経費レコードへ分割保存し、売上には `expenseLines` と `expenseTotal` を併記。過去単一経費は変換しない |
| v4.13.11 作業予定売上確定の自動入力復帰 | 「売上確定へ」は作業日・顧客・内訳・予定金額等を入力済みで開く。空欄再入力は緊急手入力のみ。確認画面と容量回復・二重登録防止は維持 |
| v4.13.10 確定売上前の容量回復＋入力内容確認 | 売上確定操作内だけで、100KiB以上かつ既存Googleカレンダー全件JSON形式と厳密確認できる`candidateMeta.originalText`を対象化。既存ローカルバックアップのダウンロード開始→本人確認→clone上で対象原文だけ空文字→件数/全ID/その他全項目不変検証→作業予定配列1回保存。対象日・内訳・実績金額は本人入力必須。保存payloadと確認表示は同一snapshot。古い選択/別対象/二重送信拒否。過去復元の対象不明直接確定は無効。キャンセル不変。売上保存前失敗と売上保存後リンク失敗を別文言で通知。同一作業予定の保存済み売上は再作成せずリンクだけ修復。新規verify-v41310 2本、verify-current 100/100合格、localhost別origin fixture実動作・Console error 0、実顧客データ未操作 |
| v4.13.7 hotfix カレンダーJSON保存容量 | JSON/API取込で rawText 全件を各WOの originalText へ入れず空文字に。QuotaExceeded による保存失敗を修正。`app.js` cache buster のみ `4.13.7.1`。verify-v4137-calendar-json-save-originaltext。verify-current **98/98**。表示バージョン据え置き |
| 構造化請求書正規入口 | prepare/apply CLI。DocumentsBrain再利用。verify-v4138。一時DB/PDF smoke済み。公開UI未変更 |
| v4.13.7 終日・複数日・裸金額取込 | Google終日複数日を1件で取り込み。exclusive end→inclusive。裸金額対応。v4.13.6前倒し同期維持 |
| v4.13.6 予定日編集＋カレンダー日程変更同期 | 保存済みカードへ「日付・時間を編集」。安定 `google_calendar|` キーの schedule-update / unchanged / update-blocked 分類。`Storage.syncWorkOrderScheduleFromCalendar()`。calendar-sync-worker は linkedDedupeKeys のみ再取得。verify-current 94本。物理スマホ実機確認は未完了 |
| v4.13.5 売上確定画面に直受け追加複製 | 売上確定モーダル（`#work-completion-modal`）へ「直受け追加で複製」を追加。通常作業予定のみ表示・有効、`past-recovery`は非表示。確認後に未保存draftへ遷移（Storage即保存なし）。既存の作業予定編集画面の複製ボタンは維持。共通ヘルパー分離。CSS変更なし。verify-current 93本。物理スマホ実機確認は未完了 |
| v4.13.4 月粗利率と経費保存失敗案内 | 表示用`monthGrossRate`を経費控除後利益÷売上へ修正。作業予定フォールバックは経費控除前率を内部維持。経費保存例外は部分保存案内へ変換（売上ロールバック/再登録/自動再試行なし）。CSS変更なし。verify-current 92本。物理スマホ実機確認は未完了 |
| v4.13.3 売上と経費の紐づけ・売上確定時の経費同時入力 | 毎日/利益管理の関連売上常時表示、売上確定時の経費1件同時登録、経費反映後利益率表示、売上削除時のrelatedRevenueId解除。grossMarginRate意味不変。自動紐づけなし。verify-current 91本。物理スマホ実機確認は未完了 |
| v4.13.2 お礼LINE文へGoogle口コミURL追加 | `generateThanksMessage()` のみ最小修正。既存 `getReviewUrl()` 経由で口コミURLを followUpMemo の後・事業者名の前に挿入。同一URLの二重表示なし。`generateReviewRequest()` 不変。自動送信なし。verify-current 90本。物理スマホ実機確認は未完了 |
| v4.13.1 売上確定待ち予定の直受け追加複製 | 元請け案件の当日追加作業用。受付・予定確認の作業予定フォームに「直受け追加で複製」を追加。複製ボタンは即保存しない（表示フォーム項目だけを引き継いだ未保存の新規draftへ切替）。元案件不変。依頼元を直受け・状態confirmed・関連受付/営業先空。intake/lead/calendar/candidate/revenueリンクはコピーしない。`RevenueBrain.SOURCES`に直受け追加（SOURCES[0]=LP維持）、直受け100%。Googleカレンダー正本維持、複製分の自動カレンダー登録なし、localStorage正本維持、新規localStorageキーなし。verify-current 89本。物理スマホ実機確認は未完了 |
| v4.13.0 クラウドバックアップ基盤 Phase 1（staging/production分離） | production alias=既存`ai-bantou-dev`（変更なし）、staging=新規`bc-platform-staging`（同組織・`ap-northeast-1`・Micro、Budil専用、本番データ非コピー）。Supabase migration/Edge Functionの正本は`C:\dev\ai-bantou-app`（Budilへ複製なし）。追加migration `public.budil_snapshots`（RLS有効、`service_role`にSELECT/INSERTのみGRANT、UNIQUE(tenant_id, idempotency_key)、更新/削除APIなし）。追加Edge Function `budil-backups`（`verify_jwt=true`、make-proxyと同じJWT/membership/tenant activeパターン再利用、tenant_idはサーバー確定、content_hashサーバー再計算、idempotency一致は既存返却・hash不一致409、CORS完全一致3origin限定）。frontendは`js/budil-cloud.js`新規追加、データ管理画面で「ローカルバックアップ」「クラウドバックアップ」を分離表示。接続先はホスト名で固定（`teruya1229.github.io`→production、`localhost`/`127.0.0.1`→staging、未知originはfail closed）。frontendはpublishable keyのみ保持、secret/service_role keyなし。`DataBackup.exportPayload()/validatePayload()`を再利用し保存のみ（自動同期・自動復元・クラウド復元・双方向同期なし）。localStorageは正本のまま不変、セッションは`sessionStorage`のみ。staging実通信11項目・localhost統合テスト（ログイン・保存・latest・同一tick二重クリック防止1回のみ・ログアウト・390px横スクロールなし・Consoleエラーなし・staging URL以外への通信なし）全合格。テストfixture（Auth user A/B/C・tenant A/B・snapshot）は完全削除・残存なし確認済み。新規`scripts/verify-v4130-cloud-backup-foundation.mjs`。既存verify（v4.10-v4.13系）を`v4.13.0`へバージョンassert更新、verify-current 88/88合格。production反映はstaging合格後のみ、`budil_snapshots` migrationと`budil-backups` Functionのみを対象（make-proxy再deploy・config全体push・secrets変更なし）。物理スマホ実機確認は未完了 |
| v4.12.27 フォロー：今日やるフォロー 一括「必要無し」「対応済み」 | 「今日やるフォロー」各行にチェックボックスを追加、一覧上部に一括操作欄（選択件数・全選択・選択解除・選択分を必要無し・選択分を対応済み）を追加。全選択は表示中の`buckets.todayAction`のみ対象、選択状態は`selectedFollowUpBulkIds`（`selectedFollowUpTargetId`とは別管理）でlocalStorageへ保存しない。状態変換は`FollowUpBrain.resolveBulkFollowUpDisposition()`（純粋関数、Storage書き込みなし）: pending/planned→skipped(必要無し)またはdone(対応済み)、done/skippedは維持、対応済みは変更時のみthanksSentAt/reviewRequestedAtを設定。保存は既存`Storage.updateWorkOrder` / `Storage.updateRevenueRecord`のみ・新規localStorageキーなし。保存後に再取得して確認し、成功/失敗を個別集計（失敗idは選択を残す）。LINE・口コミ依頼の自動送信、毎日やること・リピート候補の新規作成は行わない。既存個別ボタン・「今回はスルー」・フォロー済み一覧は維持。verify-current 87/87合格 / localhost別origin fixtureで「必要無し」「対応済み」実動作確認（未選択不変・linked followUp一致・リロード後保持） / PC・390px・横スクロールなし・Console errorなし / 公開版v4.12.27反映確認済み / 公開環境のスモーク用ダミー（`__budil_edit_smoke_temp__` / `rev_ms371at8jn9vx`）が一時skipped化されたがpending復元済み・実顧客データ未変更 / 今後本番の状態変更ボタンで自動化ツールによるconfirmキャンセル試験は行わない / 物理スマホ実機確認は未完了 |
| v4.12.26 集客チェック：薄色カード文字色修正 | `css/style.css` に `#view-analytics` 限定のスコープ付きルールを追加し、`.analytics-today-conclusion` / `.analytics-summary-item strong` / `.analytics-top-card` / `.analytics-action-card` / `.analytics-pickup-card`（と内部の`strong`・`p`・`.analytics-meta`）が白・薄紫背景でダークテーマ用の薄い文字色を継承していた不具合を修正、`.analytics-action-card .btn-secondary`にも明示的な文字色・背景・borderを指定。`.analytics-summary-priority`は親の`.card`ダーク背景に直接乗っていたため文字色だけでなく専用の薄色背景も追加。`body`・共通`.card`・共通`.btn-secondary`・集客データの計算/並び順/ボタン処理は変更なし。verify-current 86本 / ローカル（Browser番頭共通Chrome、localhost別origin、実データ未投入のため実際のapp.js出力と同じDOM構造の検証用静的HTMLで表示確認・確認後削除）でPC・390px・横スクロールなし・Consoleエラーなしを確認 / 実機スマホ確認未完了 |
| v4.12.25 作業予定削除の安全バックアップ容量超過対策 | `js/storage.js` deleteWorkOrder()の削除前安全バックアップを「予定一覧全体の複製」から「削除対象1件＋元位置」の最小情報に変更、`saveSafetyBackups()`に容量超過時の最小限リトライ（最も古いものから1件ずつ整理）を追加。verify-current 85本 / ローカル（容量逼迫を模擬したテストデータ）で削除成功・コンパクトバックアップ・部分更新なしを確認 / 公開実データ削除確認未実施・実機スマホ確認未完了 |
| v4.12.24 「Budilから予定を削除」例外安全化 | `js/storage.js` deleteWorkOrder()を本体保存優先＋各書込みtry/catch化、`js/app.js` deleteWorkOrderFromForm()をtry/catch化し保存失敗を明示通知。verify-current 84本 / ローカル（テストデータ）で確認→削除→再描画→トーストの完走を確認 / 公開実データ削除確認未実施・実機スマホ確認未完了 |
| v4.12.23 集客チェック：MI.BCS法人LP独立表示 | 正式合格 Budil `e951443`（実装）+ `67661d4`（CTR/掲載順位0表示hotfix） / Browser番頭変更なし（tracked clean、diag結果のみ利用） / verify-current 83本 / 公開 hard reload でMI.BCS法人LPカード独立表示・家庭向け上位に混在なし・CTR/掲載順位「データなし」表示・GA4「計測開始前」表示を確認 / 実機スマホ未完了 |
| v4.12.22 hotfix SC平均掲載順位（直近24時間・補足）明記 | 正式合格 Budil `cad488f` / バージョン番号変更なし / 表示ラベルのみ / 取得・集計・保存変更なし / verify-current 82本 / 公開 hard reload で新ラベル・対象期間直近24時間・数値維持確認 / 実機スマホ未完了 |
| v4.12.22 hotfix GA4 canonical path集約 | 正式合格 Budil `39e989c` / バージョン番号変更なし / verify-current 81本 / 公開 hard reload で `normalizePagePath` 反映確認 / ローカルfixtureで旧3+新4=1行7確認 / 実機スマホ未完了 |
| v4.12.22 スマホ実用化 | 正式合格 Budil `407d440` / 記録 `7037f28` / Browser番頭変更なし `f83b267` / verify-current 80本 / 公開URLで375・390・430・PC確認済み。端末間同期は既存どおり端末localStorage正本（新規同期なし） |
| v4.12.21 集客チェック表示（JST・件数ラベル） | 正式合格 Budil `524ae32` / Browser番頭変更なし `f83b267` / verify-current 79本 / 公開URLで JST表示・件数ラベル・同日upsert・375px確認済み |
| v4.12.20 集客チェック1ボタン自動起動修正 | 正式合格 Budil `89ae5d8` / Browser番頭 `06c0c2d` / verify-current 78本 / 公開URLで READY取得確認 / STOPPEDからcollect共通READY保証で復旧確認 |
| v4.12.19 全売上編集ボタン復旧 | 正式合格 commit `e62c687` / verify-current 77本合格 / 公開URLで v4.12.19・編集フォーム展開確認（保存せずキャンセル） |
| v4.12.18 集客KPI 12/15 実用化 | 公開済み `c94da67`／KPI 12/15・GBP3項目は未接続／全面完成扱いはしない |
| v4.12.17 集客チェック1ボタン取得 | 実装済み／Browser番頭ローカルcommit対象 |
| v4.12.16 広告番頭連携・最短MVP | 実装・受け入れA判定済み |
| v4.12.15 Googleカレンダーを更新（local API 1ボタン化） | 工程2公開PNA合格／工程3ログオン自動起動設定済み／PC再起動後の最終確認はユーザー待ち |
| v4.12.14 作業予定削除 + 売上確定入金日自動入力 | 正式合格本体 `2bbf0a6` / verify-current 73/73 / 公開URLで v4.12.14 確認済み / main push済み |
| v4.12.13 操作フィードバックの明確化 | 正式合格本体 `f3847f7` / 説明文最終修正 `a725f01` / verify-current 72/72 / 公開URLで v4.12.13 確認済み / main push済み |
| v4.12.12 売上一覧の単独依頼元ボタン廃止 | 正式合格 commit `a287b7d` / verify-current 71/71 / 公開URLで v4.12.12 確認済み / main push済み |
| v4.12.11 利益管理の対象月選択 | 正式合格 本体commit `d483339` / 記録commit `bdd4eaa` / verify-current 70/70 / 公開URLで v4.12.11 確認済み / main push済み |
| v4.12.10 利益管理の依頼元別表示整合 | 正式合格 commit `a233a2a` / verify-current 69本合格 / 公開URLで v4.12.10 確認済み / push済み |
| v4.12.9 依頼元分析表示と利益計算の整合 | 正式合格 commit `f10eaa7` / verify-current 68本合格 / 公開URLで v4.12.9 確認済み / push済み |
| v4.12.8 現行verify再現性 | commit `0aefe8e` / verify-current 前提チェック / push済み |
| v4.12.8 対象外候補の手動追加 | commit `dbefd67` / verify-v4128合格 / verify-current 67本合格 / push済み |
| v4.12.7 verify整理（本体機能追加なし） | current verify chain 確立 / legacy 分離 / 作業前失敗2件を修正・分類 / push予定 |
| v4.12.6 タッチ決済・入金サイクル表示 | commit `a61e34c` / verify-v4126合格 / verify-v4125合格 / ローカル・公開ブラウザ点検OK / push済み・Pages反映済み |
| v4.12.5 くらし支払方法追加 | commit `7c67272` / verify-v4125合格 / v4.10-v4.12 verify 64件合格 / ローカルブラウザ点検OK / push済み・Pages反映待ち |
| v4.12.4 顧客メモクイック編集 | 正式合格 commit `af9e502` / verify-v4124合格（102中100合格、既存2件はHEAD時点でも失敗） / ブラウザ点検OK / push済み |
| v4.12.3 予定取り込み 更新→取り込み導線 | 正式合格 commit `8313ccf` / verify-v4123合格 / ブラウザ点検OK（ローカル） / push済み・Pages反映待ち |
| v4.12.1 顧客資産メモ最小移植 | 正式合格 commit `3f27f02` / verify-v4121合格 / ブラウザ点検OK / 公開済み |
| v4.12.0 実運用リハーサル点検 | 正式合格 commit `1b3aaba` / 全96 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.15 v4.11系横断点検・安定化 | 正式合格 commit `4db7d44` / 全95 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.14 月次締め画面の月末チェックリスト整理 | 正式合格 commit `d9513c9` / 全94 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.12 受付一覧の次アクション整理 | 正式合格 commit `be59813` / 全56 verify合格 / ブラウザ点検OK（公開URL） / 公開済み |
| v4.11.11 作業予定画面の実務導線整理 | 正式合格 commit `f29951c` / 全56 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.10 経営ホーム処理優先導線 | 正式合格 commit `76dabac` / 全55 verify合格 / 公開済み |
| v4.11.9 コープ・ヤマダ月次請求管理 | 正式合格 commit `c3a3e1a` / 全54 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.8 売上管理画面の実務導線整理 | 正式合格 commit `107a2e6` / 全53 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.7 仲介料表示と利益管理レイアウト修正 | 正式合格 commit `edeab11` / 全52 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.6 利益管理画面の実務導線整理 | 正式合格 commit `efd3481` / 全51 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.5 依頼元別取り分率を反映した利益計算統一 | 正式合格 commit `62ef6de` / 全50 verify合格 / ブラウザ点検OK / 公開済み |
| v4.11.4 月次メトリクス表示名の全画面統一 | 正式合格 commit `7445ebf` / 全49 verify合格 / ブラウザ点検NGゼロ / 公開済み |
| v4.11.3 月次メトリクス表示名の意味整理 | 前回 |
| v4.11.2 経営ホーム・売上サマリー月次数字の共通定義統一 | 前回 |
| v4.11.1 予定取り込み結果画面に候補一覧表示 | commit `424a120` / 全45 verify合格 / 実データ確認済み |
| v4.11.0 受付一覧の売上確定済み表示同期 | 前回 |
| v4.10.42 未確定カレンダー予定の取り込み候補修正 | 前回 |
| v4.10.41 フォロー画面カード操作・視認性改善 | 前回 |
| v4.10.40 今日の最優先お礼LINE・営業アクション導線 | 前回 |
| v4.10.39 売上確定済み受付を今日の最優先から除外 | 前回 |
| v4.10.38 受付＝一人のお客様状態同期 | 前回 |
| v4.10.37 請求書・見積書A4余白調整小修正 | 前回 |
| v4.10.36 請求書・見積書A4固定帳票レイアウト緊急修正 | v4.10.37で余白調整 |
| v4.10.35 請求書・見積書レイアウト再調整緊急修正 | v4.10.36で再調整 |
| v4.10.34 請求書・見積書マネーフォワード風レイアウト | v4.10.35で再調整 |
| v4.10.33 請求書・見積書税表示方式整理 | 前回 |
| v4.10.32 請求書・見積書A4印刷レイアウト緊急修正 | 前回 |
| v4.10.31 請求書フォーム明細・税計算プレビュー整合緊急修正 | 前回 |
| v4.10.30 請求書出力サニタイズ・内税明細緊急修正 | 前回 |
| v4.10.29 今日の最優先から受付売上確定導線 UX修正 | d93605a 系 |
| v4.10.28 受付/フォロー例外売上明細導線緊急修正 | 前回 |
| v4.10.27 カレンダー重複判定・売上確定待ち表示緊急修正 | d8e84ac / f9ba7e9 |
| v4.10.26 今日判定・直近予定・今月数字緊急修正 | 実装済み・公開済み |
| v4.10.25 請求書・見積書視認性修正commit | 938f75b 系 |
| v4.10.24 利益ラベル整合性修正commit | 前回 |
| v4.10.23 確定売上定義統一commit | 9a6d161 |
| v4.10.22 本体修正commit | ee8eec3 |
| ブランチ | `main` push 済み |

## v4.12.17 集客チェック1ボタン取得（2026-07-24）

- **目的**: 集客チェックから1ボタンで Google広告・GA4・Search Console を取得し保存する
- **入口**: 集客チェック内「集客データを取得して保存」（手動取込は非常用）
- **取得**: Browser番頭 http://127.0.0.1:43822。対象キャンペーン完全一致のみ
- **表示**: 検索語句、GA4クリック内訳、Search Console、API READY、自動起動状態
- **保存**: 同日再取得は upsert。0 / 未取得 / 失敗を分離。売上・利益・受付・予定へ非干渉
- **起動**: Windowsログオン時タスク Budil Marketing Local API（PC再起動後の最終確認はユーザー待ち）
- **現行合格**: 
ode scripts/verify-current.mjs / 
ode scripts/verify-v41217-marketing-one-button.mjs

## v4.12.16 広告番頭連携・最短MVP（2026-07-24）

- **目的**: 広告番頭の日次実績を共通JSONでBudilへ取り込み、今月の広告集計まで最短でつなぐ
- **入口**: 集客チェック内「広告番頭連携」のみ（左メニュー新規追加なし）
- **取込**: クリップボード / JSONファイル → プレビュー → 確定保存
- **重複**: recordId で判定。更新は明示操作のみ
- **保存**: `budil_ad_performance`（売上・利益・GA4・解析履歴とは分離）。バックアップ／復元対応
- **月次**: JST基準
- **現行合格**: `node scripts/verify-current.mjs`

## v4.12.15 Googleカレンダーを更新（local API 1ボタン化）（2026-07-22）

- **目的**: 公開Budilから1回のボタン操作で、loopback API経由の取得→重複判定→非重複の作業予定保存まで完了させる
- **正本**: worker `http://127.0.0.1:43821`（`/health` `/sync`）。Google Calendarは読取専用
- **UI**: 既存 `#btn-calendar-export-latest` を「Googleカレンダーを更新」に配線。手動JSON取込は非常用として維持
- **保存**: 既存判定を `commitSavableCalendarCandidates` に共通化。複製しない。失敗時は既存データを変更しない
- **起動**: Windowsログオン時にタスク `Budil Calendar Local API` で自動起動（`127.0.0.1:43821`）。登録/解除は worker `scripts/register-budil-calendar-local-api-task.ps1` / `unregister-budil-calendar-local-api-task.ps1`。失敗時は `start-budil-calendar-local-api.bat` を手動起動
- **Browser番頭**: タスク `Browser Bantou Canonical Chrome` でログオン時自動起動（正本profile / `127.0.0.1:9222`）。集客API READYの前提
- **注意**: PC再起動後の最終確認はユーザー操作待ち（公開Budilで「Googleカレンダーを更新」／集客取得）
- **現行合格**: `node scripts/verify-current.mjs`
- **新規**: `node scripts/verify-v41215-calendar-local-api-one-button.mjs`

## v4.12.14 作業予定削除 + 売上確定入金日自動入力（2026-07-18）

- **目的**: Budil内の作業予定を安全に削除できるようにし、売上確定時の入金日を状態に応じて自動入力する
- **削除**: Budil内のみ。Googleカレンダーは削除しない。再取り込みで再表示され得る。売上確定済みは削除禁止
- **関連解除**: 受付・経費・毎日やることは削除せず参照のみ解除
- **入金日**: 入金待ち=作業日の翌月末、入金済み=操作日の今日。手入力可。`expectedPaymentDate`/`paidDate`へ保存
- **維持**: 利益率、PaymentBrain他画面サイクル、localStorageキー、Calendar正本、AI番頭、月次実績
- **現行合格**: `node scripts/verify-current.mjs`
- **新規**: `node scripts/verify-v41214-work-order-delete-payment-date.mjs`
- **正式合格**: commit `2bbf0a674f21db057ebeb15d11e34f76d5e6af4f` / verify-current 73/73 / 公開URLで v4.12.14 確認 / main push

## v4.12.12 売上一覧の単独依頼元ボタン廃止（2026-07-13）

- **目的**: 売上一覧の単独「依頼元」ボタン（編集と重複）を削除し、依頼元変更は編集フォームへ一本化
- **変更**: `data-revenue-check-source` / `openRevenueSourceCheck` / 専用listener を削除。編集・削除・入金・請求書・フォローは維持
- **維持**: `revenue-source` の表示・復元・保存、利益率、localStorage、売上確定、他画面
- **現行合格**: `node scripts/verify-current.mjs`
- **正式合格**: commit `a287b7da306b304abdeba419da4389e0db0e9e36` / verify-current 71/71 / 公開URLで v4.12.12 確認済み / main push 済み

## v4.12.11 利益管理の対象月選択（2026-07-11）

- **目的**: 利益管理だけで過去月・未来月を安全に確認できるようにする
- **変更**: 対象月UI、`getProfitContext({ useProfitTargetMonth: true })`、予定売上・月次締め・サマリー表示の月整合
- **維持**: 利益率、localStorage、他画面の当月固定、Googleカレンダー正本、v4.12.9/v4.12.10 依頼元表示
- **現行合格**: `node scripts/verify-current.mjs`
- **新規**: `node scripts/verify-v41211-profit-target-month.mjs`
- **正式合格**: 本体commit `d4833397396023482e9cb0bc6df5f5156c6eabff` / 記録commit `bdd4eaa78dc2ac0e0261c7ef4f9259179b816616` / verify-current 70/70 / 公開URLで v4.12.11 確認済み / main push 済み

## v4.12.10 利益管理の依頼元別表示整合（2026-07-11）

- **目的**: 利益管理の依頼元別表示を v4.12.9 売上分析の表示分類と一致させる
- **変更**: `ProfitBrain.buildSourceRows` の売上行のみ `resolveRevenueSourceLabel` → `RevenueSummaryBrain.getRevenueSource`
- **維持**: 経費 normalizeSource、利益率、粗利額、コメント判定、localStorage、record.source
- **現行合格**: `node scripts/verify-current.mjs`
- **新規**: `node scripts/verify-v41210-profit-source-display-alignment.mjs`
- **正式合格**: commit `a233a2afa72339591b72604e9762ece349e4900f` / main push 済み

## v4.12.9 依頼元分析表示と利益計算の整合（2026-07-11）

- **目的**: 売上分析の依頼元別表示を利益計算の正本（`RevenueBrain.getSourceProfitRate()`）と整合させ、100%経路を「その他」に潰さない
- **変更**: `RevenueSummaryBrain.SOURCE_ALIASES` / `getRevenueSource()` の表示分類のみ
- **維持**: `record.source`、localStorageキー、利益率、取り分、grossMarginRate、支払方法、既存フロー
- **現行合格**: `node scripts/verify-current.mjs`（68/68）
- **新規**: `node scripts/verify-v4129-source-analysis-alignment.mjs`
- **正式合格**: commit `f10eaa79d68a71b06e94e76670cf983a61824e20` / main push 済み / 公開URL `https://teruya1229.github.io/budil/?v=4.12.9` で v4.12.9 確認済み

## v4.12.8 現行verify再現性（2026-07-11）

- **目的**: 正式開発環境で `node scripts/verify-current.mjs` を迷わず再現可能にする
- **変更**: `scripts/verify-current.mjs` 開始時の前提チェックのみ（本体機能・画面・localStorage 変更なし）
- **正式環境**: sibling `calendar-sync-worker` + `hub/functions` 依存（googleapis 等）
- **禁止**: Budil root の npm install / verify 本数の削減・緩和
- **現行合格**: `node scripts/verify-current.mjs`

## v4.12.8 対象外候補の手動追加（2026-07-10）

- **目的**: 対象外判定の過剰除外を抑え、対象外候補でも手動で作業予定に追加できるようにする
- **維持**: Googleカレンダー正本、売上は作業後確定、v4.12.3〜v4.12.7、current verify 運用
- **現行合格**: `node scripts/verify-current.mjs`
- **新規**: `node scripts/verify-v4128-calendar-excluded-manual-include.mjs`

## v4.12.7 verify運用（2026-07-09）

- **本体**: 機能追加なし。表示バージョン v4.12.7 のみ
- **現行合格**: `node scripts/verify-current.mjs`（v4.10.0〜v4.10.42 + v4.11.x + v4.12.0〜v4.12.7、66本）
- **legacy参考**: `node scripts/verify-legacy-reference.mjs`（v4.8/v4.9系 + intake/reception/calendar-past。現行合否外）
- **作業前失敗2件**: verify-reception-actions（sandbox修正済）/ verify-calendar-past-recovery（スキャン範囲修正済）。legacy 枠へ移動
- **削除**: legacy verify は削除していない（旧仕様参考・手動回帰用）

## v4.11.10 経営ホーム処理優先導線（2026-07-06）

### 実装概要

- **目的**: 経営ホームを「見る画面」から「処理する入口」に整理。アプリ起動直後に処理順が分かるようにする
- **表示順**: 今日の最優先アクション → 今日やること → 今月の数字 → 直近の注意 → 分析系（折りたたみ）
- **最優先判定**: 売上確定待ち → 今日の作業 → 入金 → 月末請求 → フォロー → 経費 → 受付 → 分析
- **維持**: v4.11.5 利益計算、v4.11.7 仲介料、v4.11.8 売上管理、v4.11.9 月次請求導線
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.10
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.10

### 正式合格

- **状態**: 正式合格
- **commit**: `76dabacbf3c9a1618ff7343c0e0e09fd19382e1f`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.10
- **verify**: 全55本合格
- **公開確認**: v4.11.10表示、今日の最優先→今日やること→今月の数字の順を確認

## v4.11.9 コープ・ヤマダ月次請求管理（2026-07-06）

### 実装概要

- **目的**: コープ・ヤマダを1件ごと入金確認から分離し、入金予定画面内で月次請求グループとして管理
- **構成**: 月末請求確認 → 月次請求 → 1件ごと入金確認
- **補助フィールド**: `billingMonth` / `monthlyBillingStatus`（localStorageキー変更なし）
- **維持**: workDate・売上月・利益計算（コープ80%/ヤマダ60%）、v4.11.7仲介料、v4.11.8売上管理導線
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.9
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.9

### 正式合格

- **状態**: 正式合格
- **commit**: `c3a3e1aae3d517b006628038d1a40a94069de83c`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.9
- **verify**: 全54本合格
- **ブラウザ点検**: 公開URLで v4.11.9表示、入金予定に月次請求/1件ごと入金確認/月末請求確認、合計利益45,160円で画面間一致、仲介料維持

## v4.11.8 売上管理画面の実務導線整理（2026-07-06）

### 実装概要

- **目的**: 売上管理を作業後の短時間処理順に整理。売上確定・入金確認・請求書・フォローへの導線を強化
- **表示順**: 今月サマリー → 作業後の売上確定待ち → 売上登録 → 売上一覧 → 入金確認 → 詳細折りたたみ
- **行操作**: 入金予定へ / 入金済み / 請求書作成へ / フォローへ / 編集 / 依頼元（既存導線のみ）
- **維持**: v4.11.5 利益計算、v4.11.7 仲介料表示、正式表記、localStorageキー、受付・請求書・フォロー
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.8
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.8

### 正式合格

- **状態**: 正式合格
- **commit**: `107a2e64351d8a643a58c92a08b5c80185eed7d0`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.8
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.8 の全53本合格
- **ブラウザ点検**: v4.11.8表示、売上管理が今月サマリー→作業後確定待ち→手入力→売上一覧→入金確認→詳細折りたたみの順、行単位ボタン（請求書作成へ/フォローへ/編集/依頼元）、仲介料表示維持、合計利益45,160円で画面間一致

## v4.11.7 仲介料表示と利益管理レイアウト修正（2026-07-05）

### 実装概要

- **目的**: v4.11.6 で崩れた利益管理レイアウトを修正し、依頼元別取り分率による仲介料を画面上で見えるようにする
- **変更**: 今月の数字グリッド化、仲介料メトリクス追加、月別確定売上・費用内訳の復旧表示、売上サマリーへの仲介料追加
- **維持**: v4.11.5 利益計算、v4.11.6 売上予定編集・詳細分析折りたたみ、正式表記、localStorageキー
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.7
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.7

### 正式合格

- **状態**: 正式合格
- **commit**: `edeab11882630b0c97f8a537e2db8b90cfc93d78`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.7
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.7 の全52本合格
- **ブラウザ点検**: v4.11.7表示、利益状態に仲介料45,940円と計算式、今月の数字3段グリッド、月別確定売上（直近）・費用内訳の復旧表示、売上サマリーに仲介料表示

## v4.11.6 利益管理画面の実務導線整理（2026-07-05）

### 実装概要

- **目的**: 利益管理画面の縦スクロールを減らし、売上予定（未確定）・経費入力・利益確認へ素早く辿り着けるようにする
- **変更**: 表示順整理、売上予定各行への編集ボタン、詳細分析の折りたたみ化
- **維持**: v4.11.5 依頼元別取り分率利益計算、正式表記、localStorageキー
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.6
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.6

### 正式合格

- **状態**: 正式合格
- **commit**: `efd34816b56ea65bfaa06f6549978a1b9f3afb95`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.6
- **内容**: 利益管理画面の表示順整理、売上予定（未確定）編集ボタン、詳細分析折りたたみ
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.6 の全51本合格
- **ブラウザ点検**: v4.11.6表示、利益状態→今月の数字→売上予定の順、合計利益45,160円で経営ホーム・朝レポート一致、詳細分析折りたたみ確認
- **未変更**: 受付・請求書・フォロー・利益計算式

## v4.11.5 依頼元別取り分率を反映した利益計算統一（2026-07-05）

### 正式合格

- **状態**: 正式合格
- **commit**: `62ef6dee72eef8bd8096fafb69fed1f6646ff38c`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.5
- **内容**: 依頼元別取り分率を共通月次メトリクスに反映し、確定利益・予定利益・合計利益を全画面統一
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.5 の全50本合格
- **ブラウザ点検**: 合計利益 45,160円で経営ホーム・朝レポート・利益状態・売上サマリー一致、v4.11.5表示、NG表記なし
- **未変更**: CSS・受付・請求書・フォロー

## v4.11.4 月次メトリクス表示名の全画面統一（2026-07-05）

### 正式合格

- **状態**: 正式合格
- **commit**: `7445ebfcb89d5943717dc7e6074726ddf52bba14`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.4
- **内容**: 月次メトリクスの正式8表記（確定売上・予定売上・合計売上・今月経費・確定利益・合計利益・入金済み・入金待ち）を全画面統一
- **verify**: v4.10.0〜v4.10.42 + v4.11.0〜v4.11.4 の全49本合格
- **ブラウザ点検**: NG表記ゼロ
- **未変更**: CSS・受付・請求書・フォロー

## v4.10.26 今日判定・直近予定・今月数字 緊急修正（2026-07-03）

- TODAY() をローカル日付基準に修正（JST 08:16 時点で 2026-07-03 が「今日」になる）
- 今日の予定が売上確認待ちに落ちないよう >= 基準に修正
- 同日複数予定（伊地美千代様 R2・海老澤智貴様 R1）が直近予定に両方表示
- 経営ホーム今月数字を予定込み売上見込みに反映、曖昧ラベル排除
- v4.10.25 請求書・見積書UI修正は維持（CSS 4.10.25.1）
- 新規 verify-v41026-today-calendar-home-revenue.mjs 追加

## v4.10.25 請求書・見積書 視認性・入力しやすさ修正（2026-07-03）

- `#view-documents` 限定CSSで文字色・明細レイアウト・プレビュー視認性を修正
- 税・端数設定（白背景）のラベル/checkbox/input/select を濃色文字に
- 明細：列ヘッダー + モバイル用フィールドラベル + グリッド整理
- 新規 verify-v41025-documents-ui-readability.mjs 追加

## v4.10.23 確定売上定義統一（2026-07-02）

- RevenueBrain.summarize の `planned` を「予定売上見込み（明細内の未確定ステータス）」のみに変更
- RevenueBrain.summarize に `total`（合計売上 = confirmed + planned）フィールドを追加
- ProfitBrain.getPeriodProfitSummary の `confirmedRevenue` を確定ステータスのみに変更
- ProfitBrain.getPeriodProfitSummary の `confirmedProfit` を確定売上の粗利から算出に変更
- app.js: 「確定売上」ラベルには `summary.confirmed` を使用、合計は `summary.total`
- RevenueSummaryBrain との整合性確認（変更なし、元から正しい定義）
- 新規 verify-v41023-confirmed-revenue-definition.mjs 追加

## .gitignore 安全ガード（2026-07-02）

- `auth/` と `js/hub-import.js` を `.gitignore` に追加
- アプリ本体・バージョン・UI は変更なし（v4.10.22 維持）
- 次の課題候補：確定売上の定義不一致（RevenueBrain.summarize / ProfitBrain / RevenueSummaryBrain の集計ルール不一致）→ ChatGPT 判断後に実装

## Firebase / Functions 下書き（作業ツリー外・保留）

v4.10.2 Phase 1.5 の deploy 準備で試したが、**main には未マージ**。作業ツリーからは整理済み。

| 項目 | 内容 |
|------|------|
| 対象 | `hub/functions/api.js` の `onRequest` に `secrets: [BUDIL_HUB_API_KEY, GOOGLE_CALENDAR_SA_JSON, GOOGLE_CALENDAR_ID]` を追加する差分 |
| 下書き | `hub/.firebaserc`（`default: budil-reception`） |
| 状態 | いずれも commit なし。再開時は Secrets 設定・カレンダー共有・deploy から |

正本導線は v4.10.3 のローカル JSON 運用。`hub/functions` の API コード自体はリポジトリに残置。

## カレンダー予定の正本導線（v4.10.3）

```text
Googleカレンダー
  ↓ calendar-sync-worker（run-budil-calendar-export.bat）
output/budil-calendar-events.json
  ↓ Budil「カレンダーJSONを取り込む」
作業予定に保存
  ↓
売上予定に表示（未確定）
```

- Firebase / Functions API 案（`hub/functions`）は **一旦保留**。将来候補としてコードは残置
- v4.10.1 の JSON ファイル取り込み・貼り付け取り込みは維持

## v4.10.21で入ったもの

- 請求書・見積書 view の subtitle を「売上の正本は売上明細」と明示
- `documents-purpose-note` を追加（書類は補助、通常は作業予定から売上確定、入金確認は入金予定）
- プレビューボタン「売上明細に反映」→「既存売上に紐付け・補助作成」（linked時は「linked売上を開く」維持）
- 入金予定リンク切れボタン「売上明細に反映」→「既存売上に紐付け・補助作成」
- 売上フォームタイトル「売上明細を手入力（請求書から反映）」→「売上明細を手入力（請求書から補助入力）」
- トースト文言・alert文言を新規作成/紐付けが区別できる表現に整理
- v4.10.12 重複ガード・v4.10.19 入金整理・v4.10.20 月次整理は維持
- verify `scripts/verify-v41021-invoice-revenue-linking-hierarchy.mjs`
- cache buster を v4.10.21 に更新

## v4.10.20で入ったもの

- nav ラベル `月次実績入力` → `月次実績・照合`
- nav グループ hint を過去月照合用と明示
- `view-monthly-results` タイトル・subtitle を過去月合計・照合用として整理
- 月次実績フォームカードに `monthly-results-purpose-note` 追加
- 差額追加の月次調整扱い（`<details>` ・confirm 2段・重複警告）を維持確認
- verify `scripts/verify-v41020-monthly-results-hierarchy.mjs`
- cache buster を v4.10.20 に更新

## v4.10.19で入ったもの

- 入金予定 view のサブタイトルを「主入口」として明示
- 売上明細・請求書の入金管理を補助扱いとして注記（機能維持）
- 作業後確定モーダルの支払い状態を現場記録として注記（機能維持）
- 売上管理フロー注記に「入金確認：入金予定」を追加
- verify `scripts/verify-v41019-payment-entry-hierarchy.mjs`
- cache buster を v4.10.19 に更新

## v4.10.18で入ったもの

- はじめてガイドの主3ステップを予定取り込み・売上確定待ち・毎日やること中心に整理
- 初回導線・経営ホームクイック導線から売上手入力主ボタンを外し、例外操作 details へ退避（機能維持）
- verify `scripts/verify-v41018-calendar-first-onboarding.mjs`
- cache buster を v4.10.18 に更新

## v4.10.17で入ったもの

- 売上管理の主導線を作業予定からの売上確定に整理。手入力は details 初期 closed の例外操作
- 毎日クイック入力を例外操作として明示
- 作業後確定モーダルに重複疑いチェックを追加（actualRevenueId ロック維持）
- 月次差額追加を月次調整明細として明示し、同月・同額重複警告を追加
- verify `scripts/verify-v41017-revenue-entry-hierarchy.mjs`
- cache buster を v4.10.17 に更新

## v4.10.16で入ったもの

- 毎日やることの「今日のタスク」を前面表示。タスク追加・完了履歴は details 初期 closed
- ダッシュボード外部確認カードを details 初期 closed へ退避（集客チェック貼り付け入口は1つ維持）
- 毎日の流れストリップを calendar-first 主導線に整理（手入力は例外 details 側に維持）
- 改善リスト導線を旧 external-check からダッシュボード改善リストカードへ修正
- verify `scripts/verify-v41016-entry-simplification.mjs`
- cache buster を v4.10.16 に更新

## v4.10.15で入ったもの

- 集客レポート貼り付け入口を「集客チェック」（旧アクセス分析）1か所に統合
- 自由文章レポート・比較期間・SC・画像404・「今すぐやる」を解析し、改善リストと確認履歴へ接続
- 旧サイト確認記録の貼り付け入口は前面から外し、履歴・詳細側へ退避（既存データ維持）
- verify `scripts/verify-v41015-marketing-check-unified-entry.mjs`
- cache buster を v4.10.15 に更新

## v4.10.13で入ったもの

- 売上明細の粗利率（`grossMarginRate`）を利益計算に反映（経営ホーム・利益管理・見込み利益）
- 見込み利益が作業予定見込み売上を超えないよう計算式を修正
- 仲介料・控除（粗利率）の表示追加、「手数料」→「仲介料・手数料」表記
- verify `scripts/verify-v41013-profit-rate-calculation.mjs`
- cache buster を v4.10.13 に更新

## v4.10.12で入ったもの

- 売上明細手入力・毎日クイック入力の重複疑い確認（同日・同名・同額。作業予定/カレンダー/請求書linked は強警告）
- 請求書「売上明細に反映」で既存売上候補を先に検索。1件なら紐付け確認、複数なら売上一覧で確認を案内
- `CalendarCandidateBrain.findRevenueDuplicateMatches` / `findRevenueLinkCandidatesForDocument` を追加
- verify `scripts/verify-v41012-revenue-duplicate-guards.mjs`
- cache buster を v4.10.12 に更新

## v4.10.11で入ったもの

- 予定取り込み一覧（作業予定に追加済み）と経営ホーム直近予定／売上予定のデータ源を `budil_work_orders` で統一
- カレンダー由来予定は金額なしでも件数に含め、除外ワードは未来取り込み用ルールに限定（未確定ラベルで落とさない）
- `candidateMeta.estimatedAmount` を売上予定の金額解決に使用
- 直近予定リストは日付昇順の全候補を返し、表示件数は描画側で制御
- cache buster を v4.10.11 に更新

## v4.10.10で入ったもの

- ブラウザ検収残り（作業完了後・売上予定混同・白カード・MVP常時表示）を是正
- 売上管理の確定売上ラベルと未確定売上予定ブロックを分離
- データ管理の製品概要・おすすめ運用・開発チェックリストを折りたたみ化
- cache buster を v4.10.10 に更新

## v4.10.9で入ったもの

- 通常UIの「売上登録」文言整理・フォロー/診断の完了系文言修正
- 売上予定ヘッダとリストの件数/金額一致（displayCount/displayTotal）
- データ管理のはじめてガイド折りたたみ
- 予定取り込み済み一覧のボタン整理（主1つ＋詳細操作）
- 今週の作業予定に短い補足
- verify `scripts/verify-v4109-final-operational-polish.mjs`
- cache buster を v4.10.9 に更新
- v4.10.8 以降の既存機能は維持

## v4.10.8で入ったもの

- 売上確定待ちの主要画面上部表示・用語統一（売上確定 / 売上明細を手入力）
- 直近予定の常時表示・作業予定参照元の整合
- はじめてガイド・経営メモ・受付入力・受付一覧の初期折りたたみ
- 暗色UIの白カード・薄文字・ボタン優先度の調整
- verify `scripts/verify-v4108-operational-consistency.mjs`
- cache buster を v4.10.8 に更新
- v4.10.7 以降の既存機能は維持

## v4.10.7で入ったもの

- 日付系一覧（取り込み済み予定・今週/今日の作業予定・見込み利益・売上予定・売上確定待ち）を date → startTime → endTime → createdAt 昇順に統一
- `WorkOrderBrain.sortByScheduledDateTimeAsc` / `compareScheduledDateTimeAsc` を共通化
- verify `scripts/verify-v4107-date-sort-order.mjs`
- cache buster を v4.10.7 に更新
- v4.10.6 以降の既存機能は維持

## v4.10.6で入ったもの

- Googleカレンダー正本フローに合わせた受付・予定確認画面の整理
- 作業予定手入力の折りたたみ化、受付一覧簡潔化、売上見込みカードの画面分離
- 予定取り込みのJSON主入口化、貼り付けサブ化
- 暗色UIへのカード寄せ、重複CTA・説明の整理
- verify `scripts/verify-v4106-calendar-source-flow-simplification.mjs`
- cache buster を v4.10.6 に更新
- v4.10.5 売上分析分離・差額補正以降の既存機能は維持

## v4.10.5で入ったもの

- PC向けシンプル化・売上分析画面分離・月次差額補正ボタン
- 売上分析ナビ修正: `resolveViewElement` をナビ強調用エイリアスから分離し、`revenue-analysis` で `view-revenue-analysis` を開く
- verify `scripts/verify-v4105-simple-daily-and-analysis-split.mjs`（ナビ解決チェック含む）
- cache buster を v4.10.5 に更新
- v4.10.4 操作後導線・売上/営業切り離し以降の既存機能は維持

## v4.10.3で入ったもの

- ローカル `calendar-sync-worker` 運用を正本導線として文書化
- 予定取り込み画面のカレンダーJSON説明を bat 運用向けに最小更新
- Firebase / Functions API 案の保留を status / handoff / decision-log に明記
- verify `scripts/verify-v4103-local-calendar-json-workflow.mjs`
- cache buster を v4.10.3 に更新
- v4.10.1 JSON 取り込み以降の既存機能は維持

## v4.10.1で入ったもの

- 予定取り込み画面に「カレンダーJSONを取り込む」導線（calendar-sync-worker 出力用）
- worker 形式 `{ items: [...] }` の解析と既存プレビュー・作業予定保存フローへの接続
- `budilImport.dedupeKey` を `calendarDedupeKey` として優先利用
- verify `scripts/verify-v4101-calendar-json-file-import.mjs`
- cache buster を v4.10.1 に更新
- v4.10.0 実運用開始チェック以降の既存機能は維持

## v4.10.0で入ったもの

- 経営ホームに「実運用開始チェック」を追加
- バックアップ・売上予定・売上確定待ち・経費入力・月次実績・データ整合・テストデータらしき予定を1か所で確認
- 次アクション・ボタンは最大1件（既存画面へ遷移）
- テストデータ検出は読み取りのみ（自動削除なし）
- cache buster を v4.10.0 に更新

## v4.9.9で入ったもの

- 予定取り込み貼り付けパーサのラベル別名対応（件名/金額/時間 等）
- 時間レンジ・金額表記ゆれの読み取り
- verify `scripts/verify-v499-calendar-label-aliases.mjs`
- cache buster を v4.9.9 に更新
- v4.9.8 未来予定取り込みP0修正以降の既存機能は維持

## v4.9.8で入ったもの

- 未来予定取り込みP0修正（貼り付け入口の除外ルール・過去日付・重複・文言）
- 確度「未確定」等を未来取り込みで誤除外しない
- verify `scripts/verify-v498-future-schedule-import-ui.mjs`（UIフロー相当）
- cache buster を v4.9.8 に更新
- v4.9.7 データ整合チェック以降の既存機能は維持

## v4.9.7で入ったもの

- データ整合チェックMVP（入力漏れ・ズレの読み取り専用点検）
- データ管理画面と経営ホーム下部に軽量ブロックを追加
- 次にやること1件・ボタン最大1つ（既存画面へ遷移）
- cache buster を v4.9.7 に更新
- v4.9.6 データ保護以降の既存機能は維持

## v4.9.6で入ったもの

- データ保護・バックアップ導線の文言整理（対象データの明示）
- 復元・上書き・全データ初期化の注意文を強化
- cache buster を v4.9.6 に更新
- v4.9.5 経営ホーム情報整理以降の既存機能は維持

## v4.9.5で入ったもの

- 経営ホームの情報整理（表示順・短い説明・詳細の折りたたみ）
- 最優先アクション → 経営サマリー → 利益状態 → 月次締めチェック → 経費内訳の流れ
- 経営ホームの重複する次アクション表示を抑え、最優先アクションを強調
- cache buster を v4.9.5 に更新
- v4.9.4 最優先アクション以降の既存機能は維持

## v4.9.4で入ったもの

- 経営ホームに「今日の最優先アクション」を1件表示
- 売上確定待ち→経費入力→月次締め（月末月初）→売上予定の優先順位
- 既存診断（売上フロー・利益状態・月次締めチェック）を合成、新データ保存なし
- cache buster を v4.9.4 に更新
- v4.9.3 月次締めチェック以降の既存機能は維持

## v4.9.3で入ったもの

- 月次締めチェック（今月売上→経費→利益→未確定売上→整合→次アクション）
- 利益管理・売上管理・経営サマリーに軽量ブロックとして表示
- 次アクションは1件・ボタン1つ（売上確定待ち／経費入力／整合チェック／月次実績／売上予定）
- cache buster を v4.9.3 に更新
- v4.9.2 経費内訳・v4.9.1 表記統一・v4.9.0 利益運用MVP・v4.8.31 売上運用MVPは維持

## v4.9.2で入ったもの

- 今月の経費内訳（カテゴリ別）と利益改善の次アクション1件
- 経費入力0件時の案内、赤字・利益率低下・大きいカテゴリ向けの次アクション
- cache buster を v4.9.2 に更新
- v4.9.1 表記統一・v4.9.0 利益運用MVP・v4.8.31 売上運用MVPは維持

## v4.9.1で入ったもの

- 経費入力表記の統一（「支出登録」→「経費入力」／画面名は「利益管理」）
- cache buster を v4.9.1 に更新（app.js 文言変更の反映用）
- v4.9.0 利益運用MVP・v4.8.31 売上運用MVPは維持

## v4.9.0で入ったもの

- 利益運用MVP（利益状態表示・次アクション・経営サマリー整理）
- 売上確定→経費入力→利益集計の流れを通常画面で明示
- 機能名表記統一（売上管理・利益管理・経費入力・経営サマリー）
- cache buster を v4.9.0 に更新
- v4.8.31 売上運用MVPは維持

## v4.8.31で入ったもの

- 売上運用フローの説明文を通常画面で整理（予定取り込み→売上予定→売上確定待ち→確定売上→月次実績・整合チェック→診断アクション）
- 過去売上復元を想起させる文言を通常画面から除去（UI復活なし）
- 月次実績・売上明細の別管理と整合チェックの非自動同期を明記
- cache buster を v4.8.31 に更新
- v4.8.24〜v4.8.30 の既存機能・今日の経費入力は維持

## v4.8.30で入ったもの

- 売上フロー診断に次アクションボタンを1つ追加（既存画面へ遷移）
- 売上確定待ち・整合チェック・売上予定・予定取り込み・毎日やることへの導線
- cache buster を v4.8.30 に更新
- v4.8.29 売上フロー診断 / v4.8.28 予定取り込み結果表示は維持

## v4.8.29で入ったもの

- 売上集計画面に売上フロー診断（読み取り専用）を追加
- 月次実績・確定売上明細・作業予定・売上予定・売上確定待ち・整合チェックを画面上で確認可能に
- 状態判定と次にやることを1件表示
- cache buster を v4.8.29 に更新
- v4.8.28 予定取り込み結果表示 / v4.8.27 売上予定→売上確定導線は維持

## v4.8.28で入ったもの

- 予定取り込み後の結果サマリー（読み取り・保存・重複・対象外・売上明細未登録）
- 0件時の原因候補案内
- 次の導線（売上予定を見る / 毎日やることを見る）
- 対象外予定は保存しない（金額なし・キャンセル・見積等）
- cache buster を v4.8.28 に更新
- v4.8.27 売上予定→売上確定導線 / v4.8.26 売上予定サマリー / v4.8.25 近未来予定取り込みは維持

## v4.8.27で入ったもの

- 売上予定→売上確定待ち→確定売上の導線を安定化（重複表示防止・文言整理）
- 売上確定時に `calendarDedupeKey` / `sourceCandidateId` を維持
- 毎日やることのセクション順・説明文を最小調整
- cache buster を v4.8.27 に更新
- v4.8.26 売上予定サマリー / v4.8.25 近未来予定取り込み / v4.8.24 月次実績は維持

## v4.8.26で入ったもの

- 今日以降の作業予定から売上予定（未確定）サマリーを追加
- 今月の予定件数・予定金額・直近3件を経営ホーム・ダッシュボード・売上登録・毎日やることに表示
- 確定売上・月次実績とは合算しない（`budil_revenue_records` / `budil_monthly_results` へは書き込まない）
- cache buster を v4.8.26 に更新
- v4.8.25 近未来予定取り込み / v4.8.24 月次実績ベース表示 / v4.8.23 今日の経費入力 / v4.8.22 売上確定待ちは維持

## v4.8.25で入ったもの

- 近未来予定取り込み画面の文言整理（今日以降・作業予定保存・売上確定待ち接続を明示）
- 取り込み保存時の既定ステータスを「作業予定に追加済み」に変更（売上確定待ちへ自然接続）
- 過去日付予定はプレビューで注意表示（近未来取り込みを主対象に）
- cache buster を v4.8.25 に更新
- v4.8.24 月次実績ベース表示・整合チェック / v4.8.23 今日の経費入力 / v4.8.22 売上確定待ちは維持

## v4.8.24で入ったもの

- 過去売上復元UIを非表示（ロジック・データは維持、`PAST_RECOVERY_UI_ENABLED = false`）
- サイドバー導線を「予定取り込み」に変更（近未来のカレンダー予定貼り付けは維持）
- 月次実績（`budil_monthly_results`）を今月サマリー・売上集計に反映（二重計上なし）
- 売上明細と月次実績の整合チェック（読み取り専用）を売上集計・月次実績画面に追加
- cache buster を v4.8.24 に更新
- v4.8.23 今日の経費入力 / v4.8.22 売上確定待ちは維持

## v4.8.23で入ったもの

- 毎日やることに「今日の経費入力」（日付・カテゴリ・内容・金額・メモ、details初期開き）
- `budil_expense_records` へ `Storage.addExpenseRecord()` で保存（`source: daily-action-expense`）
- 日次カテゴリに人件費を追加。駐車場・高速は交通・燃料に含める
- 月次実績への自動反映なし。今日の最優先から支出登録 profit 候補を除外
- v4.8.22 売上確定フロー・v4.8.21 売上確定待ち・v4.8.20 外部確認サマリー・GA4/SC/GBP解析・安全ガード・過去売上復元は維持

## v4.8.22で入ったもの

- 売上未登録作業の二重表示防止（今日の最優先 → 売上確定待ちへ集約）
- 過去売上復元1件確定のモーダル入力反映強化
- 通常売上フォームの actualRevenueId 重複チェックを売上追加前に移動
- v4.8.21 売上確定待ちMVP・v4.8.20 外部確認サマリー・GA4/SC/GBP解析・安全ガード・過去売上復元は維持

## v4.8.21で入ったもの

- 毎日やることに「売上確定待ち」（最大3件、作業予定＋過去売上復元）
- 作業後確定モーダル再利用による売上確定、過去売上復元1件確定
- 手入力売上を details 初期閉じの補助扱いに変更
- 売上確定後の口コミ/フォロー/売上一覧導線
- v4.8.20 外部確認サマリー・GA4/SC/GBP解析・安全ガード・過去売上復元は維持

## v4.8.20で入ったもの

- ダッシュボード外部確認ブロックをサマリー表示 + details詳細（初期閉じ）に変更
- データ管理の `今日やること（タスク）` → `毎日やること（タスク）`
- 毎日やることの改善リストに「時間がある時の次の一手」説明を追加
- v4.8.19 毎日やること導線・GA4/SC/GBP解析・安全ガード・過去売上復元は維持

## v4.8.19で入ったもの

- `今日やること` → `毎日やること`（UI表示のみ、内部キーは維持）
- 毎日やること画面：最優先3件 / 簡易売上登録 / 直近予定3件 / 改善リスト今日分
- 導線ストリップ：カレンダー登録 → 毎日やること → 売上登録 → 売上一覧
- 経営ホーム整理、サイト確認記録1画面化、集客施策メモ概要カード
- 旧名称（受付・予約 / 作業予定を作成 / 需要ピックアップ 等）をダッシュボード周辺から排除

## v4.8.18で入ったもの

- 左メニューを具体名に整理（カレンダー登録 / 過去売上復元 / 月次実績入力 / 支出登録・計算 / サイト確認記録 / 集客施策メモ）
- 受付・作業予定を1画面に統合。確認履歴をサイト確認記録内に統合
- `外部確認プロンプト` など抽象名をUIから排除
- 改善リスト / 今日やること導線、GA4/SC/GBP解析、安全ガード、過去分復元モードは維持

## v4.8.17で入ったもの

- 左メニューとUI名称を整理（集客管理 / 記録 / 営業管理、施策メモ統合入口）
- 改善リスト追加後の導線、今日やることの出どころ表示、空状態説明を追加
- `〜候補` 系のUI名称を排除し、`改善リスト` / `外部確認` / `経営メモ` に統一
- 既存 localStorage キー・GA4/SC/GBP解析・安全ガード・過去分復元モードは維持

## v4.8.16で入ったもの

- 表示バージョンを v4.8.16 に更新
- 外部レポート貼り付けの Search Console / GBP / LP別アクセス上位の抽出精度を修正
- セクション見出し（`Search Console`、`Googleビジネスプロフィール`、`LP別アクセス上位` 等）配下の短いラベル（`表示回数`、`表示`、`クリック`、`電話`）を正しく読み取る
- 未確認項目は0扱いせず `未確認` / `null` のまま。既存 GA4・問い合わせ導線抽出は維持
- `budil_revenue_records` への書き込みなし。v4.8.8安全ガード、v4.8.12過去分復元、v4.8.14名称整理は維持

## v4.8.15で入ったもの

- 表示バージョンを v4.8.15 に更新
- `アクセス分析` の外部レポート取り込みで、GA4 / Search Console / GBP の総量KPIを保存前プレビューできるようにした
- 新規 localStorage キー `budil_analytics_snapshots` を追加。`budil_analytics_records` は既存どおりページ別記録として維持
- KPIカードは対象期間アクセス、検索流入、問い合わせ導線クリック、LP別上位、GBP電話タップ、異常あり/なしをスマホ向けに表示
- 未確認項目は0扱いせず `未確認` と表示。空欄はスナップショット上 `null` のまま保持
- 完全一致 `rawTextHash` + 対象期間で重複警告を出す。保存する場合も上書きせず新規保存
- 売上目標との目安は売上設定・売上記録を読み取り専用で参照し、平均単価/成約率の仮定を明示
- 分析結果は既存 `budil_action_candidates` へ行動候補化でき、`必要無し` / `対応済み` と共存
- GA4 API / Search Console API / GBP API / OAuth は追加していない
- `budil_revenue_records` への書き込みなし。v4.8.8安全ガード、v4.8.12過去分復元モード、v4.8.14名称整理は維持

## v4.8.14で入ったもの

- 表示バージョンを v4.8.14 に更新
- 経営ホームのクイックボタンに残っていた「集客・需要」を「集客・外部チェック」に変更
- 既存機能、localStorageキー、保存構造は変更なし
- v4.8.8安全ガードとv4.8.12過去分復元モードは維持

## v4.8.13で入ったもの

- 表示バージョンを v4.8.13 に更新
- 集客・需要グループを「集客・外部チェック」として整理
- 「ブラウザー番頭連携」を「外部レポート取り込み」に変更
- 「ブラウザー番頭プロンプト」を「外部確認プロンプト」に変更
- 広告系の画面表示を「広告・集客支援」「広告・集客メモ」へ寄せた
- 既存localStorageキー、保存構造、外部チェック保存、行動候補化、アナリティクス取り込み、広告費チェック、過去分復元モードは維持

## v4.8.12で入ったもの

- 表示バージョンを v4.8.12 に更新
- 過去分復元モードパネル内に安全説明を追加
- 安全バックアップ作成、既存売上を上書きしない、元候補を削除しないことを画面に明記
- 売上実績候補が0件のときは一括売上登録できないことを明記
- キャンセル、見積、日程調整中、金額なし、重複疑いは一括登録対象外であることを明記
- 一括売上登録ロジック、重複判定、バックアップ処理、operation log は変更しない

## v4.8.11で入ったもの

- 表示バージョンを v4.8.11 に更新
- カレンダー予定候補に `過去分復元モード` を追加
- 過去日付・金額あり・対象外ワードなし・重複なしの候補を `売上実績候補` に分類
- 期間指定は任意。初期値は 2026-04-01 〜 2026-06-30
- 一括売上登録時は既存売上を上書きせず、`calendarDedupeKey` / `sourceCandidateId` を売上側に保持
- 元のカレンダー候補は削除せず、候補状態を `converted` に更新
- 登録前に売上・作業予定の安全バックアップを作成
- operation log `calendar_past_candidates_bulk_converted_to_revenue` を記録
- 検証 `scripts/verify-calendar-past-recovery.mjs` を追加

## v4.8.10で入ったもの

- 今日やること候補のcompact表示にも「必要無し」ボタンを追加
- `not_needed` の同一候補を再処理しても `action_candidate_not_needed` ログが1件だけになるよう冪等化
- 最優先候補のクリックイベントに二重バインド防止を追加
- v4.8.8 のデータ保護・削除ガードは維持
- `scripts/verify-v4810-not-needed-fixes.mjs` を追加

## v4.8.9で入ったもの

- 最優先3つ、今日やること候補、行動候補に「必要無し」ボタンを追加
- 「必要無し」は削除ではなく `not_needed` 状態として保存し、通常候補一覧から外す
- 外部チェック由来の行動候補は `budil_action_candidates` の既存構造に `status: not_needed` を保存
- 経営ホームの最優先候補は新規キー `budil_action_candidate_states` に状態だけ保存
- 「対応済み」と「必要無し」は別状態。対応済みは完了、必要無しは今回はやらない判断
- 操作ログに `action_candidate_not_needed` / `action_candidate_state_changed` を記録
- 売上・請求書・受付・作業予定の削除や変更は行わず、v4.8.8 の安全ガードを維持
- `scripts/verify-v489-not-needed-action-candidates.mjs` を追加

## v4.8.8で入ったもの

- データ保護・削除事故再発防止ガードを追加
- `recovery/` は `.gitignore` でgit管理対象外。復元調査ファイルはcommitしない
- 削除前安全バックアップ `budil_safety_backups` と操作ログ `budil_operation_logs` を追加
- 売上削除は対象ID必須。存在しないID、最後の1件削除、件数不一致、`budil_revenue_records` の空配列上書きは保存前に停止
- テストデータ削除は `isTest: true` または `testRunId` の対象IDだけ。顧客名一致・全件削除は禁止
- データ診断に売上/請求書/受付/作業予定/安全バックアップ/操作ログ件数、売上0件警告、前回診断からの売上急減警告を追加
- `scripts/verify-v488-data-safety.mjs` を追加

## Cursor / Browser Automation 運用ルール

- Cursor / Browser Automation は実データ削除をしない
- テストデータ削除は `isTest` / `testRunId` の対象だけ
- localStorage直接操作は禁止
- 削除前に件数確認
- 削除前に安全バックアップ
- 売上・請求書・入金予定は全件削除禁止
- 公開URL確認後のクリーンアップで `budil_revenue_records` を直接 `[]` にしない
- `recovery/` はgit管理に入れない

## v4.8.7で入ったもの

- 依頼元別の粗利率初期値を追加（ヤマダ60%、くらしのマーケット80%、LP100%）
- 110番・コープ・その他は粗利率を自動入力せず、手入力済みの粗利率は保持
- 売上登録フォームに粗利率入力欄を追加し、受付/作業予定から売上登録へ進む時も依頼元に応じて初期値を反映
- 受付フォームに「入力をクリア」ボタンを追加し、AI貼り付け欄・入力中フォーム・ドラフト表示をまとめてクリア
- 受付保存後、作業予定作成後、受付から売上登録へ進んだ後に入力中フォームを自動クリア
- 独立した「受付からの次の一手」セクションを通常表示から外し、受付カードの主ボタンを正本として維持
- 受付→作業予定→売上フロー、依頼元6択、売上二重作成防止は維持
- `scripts/verify-v487-input-clear-and-margin.mjs` を追加
- localStorageキー・既存データ移行・backup/restore形式・linked/payment/taxSettings は非変更

## v4.8.6で入ったもの

- 受付→作業予定→作業完了→売上登録→売上を開く、の主導線を一本道化
- 依頼元6択（`LP` / `110番` / `くらしのマーケット` / `ヤマダ` / `コープ` / `その他`）を共通化
- 受付から作業予定作成時に受付へ `relatedWorkOrderId` / `relatedWorkOrderIds` を保存
- 作業予定側に受付由来ID（`intakeId` / `receptionIntakeId` / `sourceIntakeId`）を保持
- 売上保存・作業完了売上化時に受付へ `relatedRevenueId` を戻し、売上側にも受付IDを保持
- 受付カードの主ボタンを状態に応じて「作業予定を開く」「売上登録へ進む」「売上を開く」に変更
- 受付由来の売上二重作成を通常導線で防止
- `scripts/verify-v485-source-options.mjs` / `scripts/verify-v486-reception-flow.mjs` を追加
- localStorageキー・既存データ移行・backup/restore形式・linked/payment/taxSettings は非変更

## v4.8.4で入ったもの

- 受付保存カードの通常表示を、状態に応じた主ボタン1つへ整理
- 状態ラベル（受付保存済み、営業先あり/未案件化、作業予定あり/未作成、売上登録済み/未登録）を追加
- 「今日やることに追加」「編集」「完了」「保管」などは詳細操作へ移動
- 「売上候補にする」は通常UIから非表示化（関数・既存データは削除しない）
- 経営ホームの新規受付カードも同じ主導線に揃え、旧3ボタンは非表示化
- `ReceptionBrain.getWorkflowState()` と `scripts/verify-reception-actions.mjs` を追加
- 売上・請求書・入金予定・linked/payment/taxSettings・バックアップ形式は非変更

## v4.8.3で入ったもの

- 受付入力の視認性改善（白カード上の文字・ボタンコントラスト）
- AI番頭受付結果の日本語ラベルパース改善（氏名/住所複数行/日付時間結合/補足保持）
- 次の一手カードの不足項目表示・入力中ドラフト対応
- `scripts/verify-intake-parser.mjs` 追加
- 売上・請求書・入金・バックアップ・診断・linked/payment は非変更

## v4.8.2で入ったもの

- linked一対一安全修正
- `PaymentBrain.linkRevenueAndDocument()` で新リンク作成前に旧リンク・競合リンクを解除
- `Storage.deleteRevenueRecord()` / `Storage.deleteDocument()` で相手側 orphan linked ID を解除
- 既linked請求書の「売上登録に反映」は新規売上作成ではなく linked 売上を開く
- 売上→請求書再作成時は古い linked ID を残さず新しい請求書へ付け替え
- `scripts/verify-v482-linked.mjs` を追加
- 売上金額・請求書明細・payment fields・taxSettings・バックアップキーは非変更

**意思決定：** v4.8.1 実運用前調査で見つかった「linked済み請求書から売上を二重作成できる」「一対一リンクが崩れ得る」重大リスクだけを塞ぐ。DB移行・同期方式の大改造・新機能追加はしない。

## v4.8.1で入ったもの

- データ診断クラッシュ修正（`todayDiag is not defined`）
- スマホ幅のデータ管理横スクロール修正
- FollowUpBrain 診断の防御的 try/catch
- ローカル復元 E2E 確認スクリプト（`scripts/verify-v481.mjs`）
- バックアップメタ・復元プレビュー・既存 linked/payment 挙動は維持

**意思決定：** v4.8.0 公開URL確認で見つかった実運用前の危険箇所だけを塞ぐ。新機能追加・復元ロジック大改造はしない。公開URLの破壊的復元は手動承認時のみ。

**公開URL確認メモ（v4.8.0）：** Browser Automation 側 localStorage に v480 テストデータが残存。v4.8.1 公開後 Cursor 側で初期バックアップ復元または手動削除を推奨。

## v4.8.0で入ったもの

- データ管理・バックアップ復元チェックMVP
- バックアップメタ情報（backupVersion / appVersion / dataKeys）
- 復元前の整合性サマリー（売上・請求書・linked・payment fields・taxSettings）
- データ診断の入金/linked/payment 項目追加
- 復元後再描画の漏れ修正（入金予定・請求書など）
- 売上集計・linked同期・入金予定一覧は維持

**意思決定：** お金まわりデータ増加に伴い、実運用前にバックアップ/復元の欠落リスクだけを塞ぐ。保存方式の大改造はしない。

## v4.7.1で入ったもの

- 入金・請求書UX小修正
- 経営ホームに来月入金予定を追加（入金予定サマリーと同じロジック）
- linked切れデータのリンク解除 / 請求書再作成 / 売上登録に反映導線
- 売上→請求書作成時の件名初期値をメモ/内容優先へ変更
- 売上集計には影響しない
- linked同期維持

**意思決定：** v4.7.0 の入金予定改善を維持しつつ、実運用前の小さなUX穴（来月サマリー欠落・linked切れ修復・件名初期値）だけを塞ぐ。

## v4.7.0で入ったもの

- 入金予定一覧・回収管理の見やすさ改善MVP
- 入金待ちサマリー（合計 / 今月 / 来月 / 遅れ）
- 入金予定フィルター（すべて / 今月 / 来月 / 遅れ / 法人月末請求 / くらし / その他）
- 遅れ優先・予定日順の並び替え
- 元データラベル統一（売上＋請求書 / 請求書 / 売上）
- linked切れデータの警告表示（自動修復・自動削除はしない）
- 操作導線整理（入金済み / 詳細 / 請求書を開く / 売上を開く）
- 売上集計には影響しない
- 画面表示バージョンは v4.7.0 から3段階程度に整理

**意思決定：** v4.6.0 で完成した linked 導線を壊さず、入金予定画面の実運用見やすさだけを改善。新しい番頭は作らない。

## v4.6.0で入ったもの

- 売上から請求書作成・linked導線MVP
- 売上一覧/詳細から「請求書作成」（未linkedのみ）
- 請求書保存時に `linkedDocumentId` / `linkedRevenueId` を相互保存
- 請求書合計は売上金額を内税で初期維持
- 入金状態・支払方法・入金予定日を引き継ぎ、linked同期を維持
- 入金予定一覧では linked データを1件表示
- 売上集計には影響しない
- 画面表示バージョンは v4.6.0 から3段階程度に整理

**意思決定：** 作業完了→売上登録→後から請求書作成→linked→入金同期の実運用フローを完成。売上は増やさず、請求書は内税で金額一致を優先。

## v4.4.9.3.1で直したもの

- 入金予定日自動入力の軽微UX修正
- 現金は売上日/請求日を基準に、入金日・入金予定日を同日に設定
- 支払方法「その他」は自動計算時に入金予定日を空にし、手入力前提にする
- その他で手入力した予定日は支払方法を変えない限り維持
- 売上集計・linked同期・入金予定一覧重複防止は維持

## v4.4.9.3で入ったもの

- 支払方法別 入金予定日自動入力MVP
- 支払方法9種類: 現金 / 銀行振込 / タッチ決済 / オンライン決済 / Squareカード決済 / くらし後払い / くらしカード決済 / 法人月末請求 / その他
- 旧 `card` はカード決済（旧）として読み込み互換を維持
- 入金予定日ルール: 現金=当日、銀行振込/オンライン決済/くらし後払い/法人月末請求=翌月末、タッチ決済=毎月5日、Square=水曜締・金曜払
- くらしカード決済は毎月1日払・4営業日前締（土日のみ除外、祝日は未対応）
- 法人月末請求は初期値翌月末、翌々月末は手入力
- 売上/請求書フォームに予定日ルール表示と「自動計算」ボタンを追加
- 売上集計、請求書ステータス、linked同期、入金予定一覧重複防止には影響させない

## v4.4.9.2.2で直したもの

- 請求書→売上 linked入金同期修正
- 請求書側で入金済みにした時、linked売上側も入金済みに同期
- 請求書側で入金待ちに戻した時、linked売上側も入金待ちに同期
- 売上側から請求書側への同期も維持
- 同期時は請求書 `total`、売上 `amount` をそれぞれ基準に入金額/未入金額を補正
- 入金予定一覧の linked重複防止と請求書優先表示は維持
- 売上集計には影響しない

## v4.4.9.2.1で直したもの

- 入金待ち切替時の未入金額補正
- 現金以外の支払方法に変更した直後は「入金待ち」を自然な初期値として提案
- 入金待ち時は `paidAmount=0` / `unpaidAmount=total` / `paidDate=""`
- 入金済み時は `paidAmount=total` / `unpaidAmount=0`
- 一部入金時は入金額を 0〜total に丸めて差額を未入金額に反映
- 売上集計は入金状態で増減させない
- 請求書側にも同じ補正を適用
- linked同期・入金予定一覧の重複防止は維持

## v4.4.9.2で入ったもの

- 入金予定・支払方法管理MVP（整合性重視版）
- 支払方法7種類：現金 / 銀行振込 / カード決済 / くらし後払い / くらしカード決済 / 法人月末請求 / その他
- 入金状態：入金待ち / 入金済み / 一部入金 / 未回収 / 取消
- 請求書ステータスと入金状態を分離表示（例：請求済み・入金待ち）
- `linkedRevenueId` / `linkedDocumentId` による売上↔請求書の入金同期
- 入金予定一覧（リンク済みデータの重複防止、請求書優先表示）
- 経営ホーム入金カード（入金待ち合計 / 今月入金予定 / 入金遅れ件数）
- 売上登録・請求書フォームに支払方法・入金管理UI
- 入金状態は売上集計に影響しない（回収状況のみ）

**意思決定：** 売上＝作業完了ベースで確定、入金＝回収状況。お金に関わるため `PaymentBrain` で画面間の整合性を最優先。

**2026-06-25 Codexローカル点検：**

- 重大な二重計上・請求書作成だけでの売上確定・入金状態変更による売上増減はローカルロジック上なし
- 現金売上 / くらし後払い売上 / 法人月末請求売上 / 請求書単体 / 請求書→売上登録反映 / linked ID 同期 / 税計算を Node ローカル確認
- 修正済み: 一部入金の過大入金額を合計額で上限補正、取消時の回収済み残りを0補正、linked 請求書の入金待ちが片側不整合で一覧から隠れないよう防御
- Browser Automation確認は Cursor 側で実施する

## v4.4.9.1で入ったもの

- 請求書・見積書 税・端数設定対応（折りたたみ式）
- デフォルト外税、内税は特殊ケースとして選択可能
- `taxSettings` を `budil_documents` に追加（既存 `taxMode` 互換）
- 13,000円内税時は税抜11,819円 / 税1,181円（10%・切り捨て）
- 見積書→請求書変換で税設定を引き継ぎ

**意思決定：** 請求書・見積書の数字は信用に関わるため、書類ごとに税・端数を調整可能にする。売上確定は勝手にしない。

## v4.4.9で入ったもの

- 請求書・見積書MVP（売上・利益カテゴリ内）
- 請求書・見積書の作成・保存・一覧・プレビュー・印刷/PDF
- 印影画像 `assets/bc-service-seal.jpg` を使用
- localStorage `budil_documents` を追加
- 見積書→請求書変換、売上登録への手動反映ボタン
- 請求書作成だけでは売上確定扱いしない
- マネーフォワード連携はしない

**意思決定：** 新しい「請求書番頭」は作らず、売上・利益カテゴリ内の「請求書・見積書」として追加。既存 localStorage キーは変更しない。

## v4.4.8で入ったもの

- アナリティクス外部チェック運用MVP
- 外部チェック保存IDの画面表示（運用ログ・完了報告用）
- `注意・ノイズ候補` セクション対応
- GA4/SC → Budil保存プレイブック正式化（`playbooks.md`）
- 半自動運用（Browser Automation / 手動ログイン / 画面読み取り）を優先、API連携は将来

**意思決定：** 新しい番頭は増やさず、集客・需要カテゴリ内の外部チェックで運用する。localStorageキーは変更しない。

## v4.4.7で入ったもの

- 経営番頭 UI整理・番頭名統合MVP
- 左メニュー7大分類化（経営ホーム / 今日やること / 受付・予定 / 売上・利益 / 集客・需要 / レポート・記録 / 設定・バックアップ）
- ホームよく使うメニュー4本柱化＋補助3ボタン
- ユーザー向け「〇〇番頭」表記の整理（内部ファイル名・localStorageは維持）

**意思決定：** 新機能追加時も「〇〇番頭」を増やさず、既存の業務カテゴリへ入れる。Budil全体は「経営番頭」ひとつの業務OSとして見せる。

## 2026-06-25 実機検証（Cursor Browser Automation × 外部チェック）

GA4 / Search Console 読み取り → `【Budil貼り付け用】` 変換 → Budil 外部チェック保存の一連フローを公開ページ（v4.4.6）で確認済み。

| 項目 | 値 |
|------|-----|
| 保存 ID | `extchk-mqtb19j1amlq` |
| 保存日時 | 2026-06-25 18:33 |
| 確認対象 | GA4 / Search Console |
| 今日やること候補 | 3 件 |
| ダッシュボード反映 | OK |
| 売上集計影響 | なし |
| コンソールエラー | なし |

**役割分担（更新）：**

| 役割 | ツール |
|------|--------|
| 外部サービスを見る目 | Browser番頭 |
| その場の読み取り・検査員 | Cursor Browser Automation |
| 記録・判断・行動候補化 | Budil |

詳細は [status.md](status.md) の「2026-06-25 実機検証」節を参照。

## 現在の状態

- Budil v4.4.9.1 公開予定（請求書・見積書 税・端数設定）
- Budil v4.4.9 公開済み（請求書・見積書MVP）
- Budil v4.4.8 公開済み（アナリティクス外部チェック運用MVP）
- Budil v4.4.7 公開済み（経営番頭 UI整理・番頭名統合MVP）
- Budil v4.4.6 公開済み（月次実績→利益番頭反映）
- Budil v4.4.5 公開済み（月次実績・外注費追加）
- Budil v4.4.4 公開済み（月次実績一括取り込みMVP）
- Budil v4.4.3 公開済み（外部チェック→行動候補P5）
- Budil v4.4.2 公開済み（外部チェック受け皿MVP）
- Budil v4.4.1 公開済み（作業後確定・売上反映 安全検収）
- Budil v4.4 公開済み（作業後の確定処理番頭MVP）
- Budil v4.3.1 公開済み（サイドバー整理・番頭グループ化）
- Budil v4.3 公開済み（カレンダー/予定候補取り込み番頭MVP）
- Budil v4.2 公開済み（売上集計番頭MVP）
- Budil v4.1 公開済み（販売LP・無料体験導線MVP）
- Budil v4.0.1 公開済み（見やすさ・操作性改善）
- Budil v4.0 公開済み（毎朝5分・経営司令塔ホーム再統合MVP）
- Budil v3.9.1 公開済み（ブラウザー番頭連携アナリティクス取り込みMVP）
- Budil v3.9 公開済み（アナリティクス番頭MVP）
- Budil v3.8 公開済み（利益・原価・支出番頭MVP）
- Budil v3.7 公開済み（作業後フォロー・口コミ・リピート番頭MVP）
- Budil v3.6 公開済み（予約・作業予定番頭MVP）
- Budil v3.5 公開済み（Googleマップ軽連携・エリア番頭MVP）
- Budil v3.4 公開済み（AI番頭連携入口MVP）
- Budil v3.3 公開済み（販売・デモ準備MVP）
- Budil v3.2 公開済み（週次・月次レポート出力MVP）
- Budil v3.1 公開済み（実運用安定化・データ診断）
- Budil v3.0 公開済み（経営番頭ホーム統合）
- Budil v2.9 公開済み（施策判断・集中先スコアMVP）
- Budil v2.8 公開済み（施策成果・売上連携MVP）
- Budil v2.7 公開済み（投稿・広告カレンダーMVP）
- Budil v2.6 公開済み（週間作戦ボード）
- Budil v2.5 公開済み（効果メモから改善・勝ちパターン化）
- Budil v2.4 公開済み（投稿・広告アクションの実行管理）
- Budil v2.3 公開済み（需要から投稿・広告文案生成MVP）
- Budil v2.2 公開済み（クロクロ3件一括取り込み・毎朝運用強化）
- Budil v2.1 公開済み（需要ピックアップ受信箱MVP）
- Budil v2.0 公開済み（実運用MVP仕上げ）
- Budil v1.9.9 公開済み（営業先詳細の見やすさ整理）
- Budil v1.9.8 公開済み（活動履歴から次回アクション設定）
- Budil v1.9.7 公開済み（タスク完了を営業履歴に残す）
- Budil v1.9.6 公開済み（手動タスク追加・タスク調整）
- Budil v1.9.5 公開済み（今日やることリスト化）
- Budil v1.9.4 公開済み（経営番頭コメント）
- Budil v1.9.3.2 公開済み（入金注意を営業候補から除外・営業保留リスト）
- Budil v1.9.3.1 公開済み（未入金判定の現場向け修正・入金注意タグ）
- Budil v1.9.3 公開済み（次に売るべき営業先・リピート候補）
- 売上番頭 v1.8 実装済み
- 営業プリセット v1.6 実装済み
- 営業ステータス / 次アクション / 優先度判定 v1.7 実装済み
- スマホ写真アップロード修正（名刺登録UI）
- Budilの判断ロジック正本（brain/playbooks/KPI/検証ログ）整備済み
- localStorage互換維持
- GitHub Pages運用

## 重要ファイル

| ファイル | 役割 |
|---|---|
| `index.html` | メインSPA・画面構成・バージョン表示 |
| `css/style.css` | スタイル（優先度バッジ・営業ステータス等） |
| `js/app.js` | メインアプリケーションロジック・UI連携 |
| `js/storage.js` | localStorage管理・マイグレーション |
| `js/sales-brain.js` | 営業分析・優先度・ステータス正規化 |
| `js/messages.js` | 営業文面テンプレート・プリセット |
| `js/management-brain.js` | 朝レポート・今日の営業生成 |
| `js/demand-brain.js` | 需要分析・需要ピックアップパース・トップ3・施策成果判定 |
| `js/demand-radar.js` | 需要レーダー分析 |
| `js/data-backup.js` | バックアップ・復元 |
| `js/reception-brain.js` | AI番頭受付パース・営業/タスク/売上変換 |
| `js/map-brain.js` | 地図URL・エリア推定・エリア別集計 |
| `js/work-order-brain.js` | 作業予定正規化・カレンダーURL・売上見込み |

| `js/follow-up-brain.js` | 作業後フォロー抽出・文面生成・リピート提案 |
| `js/profit-brain.js` | 利益・支出・粗利集計・改善ヒント |
| `js/analytics-brain.js` | アナリティクス・需要スコア・LP診断・ブラウザー番頭パース |
| `js/executive-brain.js` | 経営司令塔ホーム・全番頭データ統合・優先順位 |
| `js/external-check-brain.js` | 外部チェック（Browser番頭貼り付け）パース・保存 |
| `js/action-brain.js` | 行動候補（外部チェック由来）管理 |
| `js/monthly-results-brain.js` | 月次実績・利益計算・CSV解析・利益番頭オーバーライド |

**意思決定：** Googleカレンダーやブラウザー番頭から得た予定情報は、売上確定ではなく作業予定候補として扱う。現場では予定変更・追加作業・キャンセル・金額変更が発生するため、カレンダー予定を売上集計に直接反映しない。売上正本は引き続き budil_revenue_records の確定売上のみとする。

## v4.4.6で入ったもの

- 対象月に月次実績がある場合、利益番頭サマリーで月次実績を優先表示
- `MonthlyResultsBrain.buildProfitSummaryFromMonthly` による利益番頭オーバーライド
- 二重計上防止（サマリーは月次実績のみ、明細テーブルは従来表示）
- 注記「月次実績を優先表示中（売上明細とは別管理）」
- 経営司令塔ホーム・朝レポートの売上/利益へ反映
- 月次実績保存・削除後の `renderProfitView()` 連携
- 広告費のみ支出明細を併用参照

**意思決定：** 月次実績は過去月・補正用の確定経営数字として、利益番頭では対象月に存在すれば優先する。売上番頭の「今月の売上状況」は引き続き売上明細（確定売上）ベースとする。

## v4.4.5で入ったもの

- 月次実績フィールド `outsourcingCost`（外注費）
- 利益計算式に外注費を追加
- CSV新9列 / 旧8列互換

## v4.4.4で入ったもの

- 月次実績一括取り込みMVP（`budil_monthly_results`）
- `js/monthly-results-brain.js`
- 月次実績画面・CSV取り込み・ダッシュボード最新月カード
- 売上詳細レコードとは別管理（自動分解しない）

## v4.4.3で入ったもの

- 行動候補（`budil_action_candidates`）・`js/action-brain.js`
- 外部チェック由来候補の保存・今日やること連携・対応済み管理
- 重複防止・一方向同期・監査修正（`8b25311`）

## v4.4.2で入ったもの

- 外部チェック受け皿（`budil_external_check_reports`）
- `js/external-check-brain.js`
- Browser番頭【Budil貼り付け用】手動取り込み・履歴・削除
- ダッシュボードカード・売上確定扱いしない注記

## v4.4で入ったもの

- 作業後確定フォーム（実績金額・作業内容・支払い状態の確認と確定売上登録）
- `js/work-completion-brain.js`（確定処理・キャンセル・診断・タスク連携）
- `budil_work_orders.completion` / `cancel` 任意フィールド
- 確定売上はユーザー操作時のみ `budil_revenue_records` に保存
- 作業後フォロー番頭・司令塔ホーム・朝レポート・データ診断連携

## v4.3.1で入ったもの

- サイドバーを6グループに整理（入口のみ・機能統合なし）
- サブ導線（司令塔・朝レポート・売上集計・バックアップ等）のスクロール連携
- 既存画面ID・data-view・localStorageは維持

## v4.3で入ったもの

- 予定候補取り込み番頭（貼り付け取り込み・プロンプト生成・候補一覧）
- `js/calendar-candidate-brain.js`（パース・重複検知・作業予定候補化）
- `budil_work_orders.candidateMeta` による候補管理（新規キーなし）
- 作業予定番頭・司令塔ホーム・朝レポート・売上番頭・データ診断連携

## v4.2で入ったもの

- 売上番頭「売上集計」ブロック（コンパクト表示＋折りたたみ詳細）
- `js/revenue-summary-brain.js`（月別・年別・依頼元別・サービス別・クロス集計）
- 年・月・依頼元・サービスフィルター
- 売上集計コピー（ChatGPT/経営レポート用）
- 経営司令塔ホーム・経営レポート・利益番頭・データ診断への反映
- デモデータに6月/7月売上サンプル追加

## v4.1で入ったもの

- 販売用LP `sales.html`（ヒーロー・悩み・機能・使い方・強み・料金・対象・導入・FAQ・CTA）
- 公開URL: https://teruya1229.github.io/budil/sales.html
- LINE無料体験CTA・デモ画面CTA
- Budil本体からの販売ページ導線
- デモ台本 `docs/budil-demo-script.md`

**意思決定：** Budil v4.1では、本体機能追加よりも販売・無料体験・デモ説明の導線を整える。Budilを自分用ツールから、現場業者に説明できる商品へ進める。

## v4.0.1で入ったもの

- 視認性改善（ダークテーマ統一・コントラスト強化）
- よく使うメニュー（主要6ボタン）＋その他メニュー折りたたみ
- 経営司令塔ホームの折りたたみ整理（フォロー・アクセス分析・確認完了）
- 注意・保留の段階表示（重大/注意先出し、確認は折りたたみ）
- 今日やることUI改善（5件表示・完了済み折りたたみ・番頭ラベル）
- 初見向け3ステップガイド（ホーム内）

**意思決定：** 機能追加より先に、見やすさ・操作性・初見の分かりやすさを改善する。Budilは高機能であることより、必要なものがすぐ取り出せることを優先する。

## v4.0で入ったもの

- 経営司令塔ホーム（今日の結論・最優先3つ・作業/受付/売上利益/フォロー/需要アナリティクス/注意）
- ExecutiveBrain による既存データ集約（新規キーなし）
- v4.0朝レポート順序・確認完了チェックリスト
- クイック導線12種（各番頭・経営レポート・データ診断・バックアップ）

**意思決定：** v3系で増えた各番頭を、毎朝5分で判断できる経営司令塔ホームに再統合する。Budilは単機能の集合ではなく、今日の優先順位を出す経営OSとして育てる。

## v3.9.1で入ったもの

- ブラウザー番頭連携（プロンプトコピー → レポート貼り付け → 複数ページ取り込み）
- `AnalyticsBrain.parseBrowserBantouReport` 等のパーサー
- 今日やること候補・需要番頭候補の取り込み
- 経営番頭ホーム・朝レポート・経営レポートへのブラウザー番頭判断反映

**意思決定：** ブラウザー番頭はGA4/Search Console/GBP等を見に行く調査員、Budilのアナリティクス番頭はその出力を読んで判断する分析官として分担する。API連携より先に、プロンプトコピー→出力貼り付け→Budil診断の運用を採用する。

## v3.9で入ったもの

- アナリティクス番頭画面（GA4手入力・ページ別診断・需要スコア）
- `budil_analytics_records`（ページ別アナリティクスデータ）
- 需要番頭への送付・今日やること連携
- 広告より先にLP/自然需要を読む方針表示

**意思決定：** 広告番頭より先に、アナリティクス番頭/需要番頭を優先する。広告は自然需要・LP改善・SNS/記事の勝ち筋が見えた後に乗せる。

## v3.8で入ったもの

- 利益番頭画面（支出登録・粗利分析・改善ヒント）
- `budil_expense_records`（支出データ保存）
- 売上別粗利・作業予定見込み利益・サービス/エリア/集客経路別利益
- 経営番頭ホーム・朝レポート・経営レポートへの利益反映

## v3.7で入ったもの

- 作業後フォロー番頭画面（お礼・口コミ・リピート）
- `followUp` 任意フィールド（作業予定・売上）
- 文面生成・コピー・フォロー状態管理
- 営業先活動履歴・今日やること・リピート候補連携
- 事業プロフィールに Google口コミURL

## v3.6で入ったもの

- 予約・作業予定番頭画面（作業予定登録・今日/今週・売上見込み）
- `budil_work_orders`（作業予定データ保存）
- 受付/営業先→作業予定、作業予定→今日やること/売上フォーム
- Googleカレンダー追加リンク（API不使用）
- 経営番頭ホーム・朝レポート・エリア番頭への作業予定反映

## v3.5で入ったもの

- エリア番頭画面（エリア別サマリー・売上・営業先・受付）
- Googleマップ検索リンク（API不使用）
- 住所からのエリア推定と遠方/住所未入力注意
- 営業先・受付の任意 `area` フィールド

## v3.4で入ったもの

- 受付・予約番頭画面（AI番頭結果の貼り付け入口）
- `budil_reception_intakes`（受付データ保存）
- 受付→営業先・今日やること・売上候補の変換
- 経営番頭ホーム・朝レポートへの受付反映

## v2.9で入ったもの

- 需要番頭「施策判断」「サービス別の勝ち筋」
- `DemandBrain.evaluateActionDecision` — 増やす/続ける/改善/停止候補/様子見 + focusScore
- `getFocusRecommendations` / `getServiceFocusInsights` / `getStopOrImproveCandidates`
- ダッシュボード「今週の集中先」「改善・停止候補」
- 判断タスクの今日やること連携（`createDecisionTaskPayload`）
- 朝レポート `mgmt-focus-today`
- 週間作戦への判断反映（grow加点・skip候補）
- 新規 localStorage キーなし（毎回計算）

## v2.8で入ったもの

- 需要番頭「施策成果」「成果が出た施策」「売上につながった施策」「改善が必要な施策」
- `DemandBrain.evaluatePerformanceResult` — 数値・メモ・売上紐付けのルールベース判定
- `normalizePerformanceMetrics` / `getPerformanceInsights` / `getTopPerformanceRanking`
- `getRevenueLinkedActions` / `getWeeklyPerformanceSummary` / `createPerformanceTaskPayload`
- 実行アクションへの metrics・relatedLeadIds・relatedRevenueIds（`executionStatus` 内）
- ダッシュボード「今週の施策成果」・朝レポート `mgmt-performance-today`
- 週間作戦への成果ありテーマ・改善広告・売上連携の反映
- 新規 localStorage キーなし

## v2.7で入ったもの

- ダッシュボード「投稿・広告カレンダー」（7日間日別カード）
- `DemandBrain.getActionCalendarItems` / `getSevenDayCalendar` / `getUnscheduledWeeklyCandidates`
- 予定化：executionStatus.scheduledDate / manualTasks.dueDate / 週間候補のタスク化
- 今日の予定ミニ表示・朝レポート統合（v2.4拡張）
- 新規 localStorage キーなし

## v2.6で入ったもの

- ダッシュボード「週間作戦ボード」
- `DemandBrain.buildWeeklyStrategy` — 重点サービス・投稿/広告/営業方針の週次集計
- 集計期間切り替え（7日 / 今月 / すべて）
- 今週やること候補と `Storage.addManualDailyTask` 連携
- 朝レポート `mgmt-weekly-strategy`
- 新規 localStorage キーなし（既存データから毎回生成）

## v2.5で入ったもの

- 需要番頭「効果ふり返り」・「勝ちパターン候補」・「改善が必要な投稿・広告」
- `DemandBrain.evaluateExecutionResult` — 効果メモのルールベース判定
- `getWinningPatterns` / `getImprovementCandidates` / `buildImprovementHints`
- 続編タスク（`sequel`）・改善タスク（`improve`）の今日やること連携
- ダッシュボード「今日の改善ヒント」・朝レポート `mgmt-improvement-today`
- 効果ふり返り集計バー・効果状態バッジ拡張

## v2.4で入ったもの

- 需要番頭「投稿・広告アクション管理」セクション
- `executionStatus` / `executionLogs`（`budil_demand_pickups` 内、任意フィールド）
- 文案ごとのステータス・予定日・実行メモ・効果メモ・次回改善
- 実行済み時の実行ログ自動記録
- ダッシュボード「今日の投稿・広告予定」
- 朝レポートに今日の投稿・広告予定
- 保存済み需要メモの状態バッジ
- `DemandBrain.normalizeExecutionStatus` / `getTodayExecutionActions` 等

## v2.3で入ったもの

- 需要ピックアップからの文案生成（リール / Instagram / LINE / GBP / 広告）
- `generatedOutputs` フィールド（`budil_demand_pickups` 内、任意）
- 文案コピー・保存・今日やること連携（`pickupDedupeKey` 拡張）
- 需要番頭「需要から作る投稿・広告文案」セクション

## v2.2で入ったもの

- クロクロ3件一括パース（`parseKurokuroBulkPaste` / `parseClocloPaste`）
- 一括取り込みプレビュー + `3件まとめて保存`
- 朝用需要トップ3カード（判断ラベル・個別/一括タスク化）
- 重複タスク防止（`pickupDedupeKey` on manualTasks）
- ステータス `archived`（保管）UI
- クロクロ毎朝調査プロンプト表示・コピー
- 朝レポート `mgmt-demand-top` に需要トップ表示

## v2.1で入ったもの

- 需要番頭画面（需要ピックアップ受信箱）
- `budil_demand_pickups` — クロクロ調査結果の保存
- 貼り付け簡易パース → フォーム反映
- 需要トップ3・投稿/営業/広告候補表示
- 今日やること連携・採用済み/無視
- 経営番頭コメントへの需要1行反映
- 需要テストデータ作成・削除
- バックアップキーに `budil_demand_pickups` を追加

## v2.0で入ったもの

- ダッシュボード初回スタートガイド（3ステップ + 導線ボタン）
- 空データ時の現場向け文言
- テストデータ作成・削除（`isTest` フラグ）
- バックアップ説明・復元注意文の強化
- データ管理に v2.0 動作確認チェックリスト
- バックアップキーに `budil_daily_action_tasks` を追加

## v1.9.9で入ったもの

- 営業先詳細のブロック整理（状態サマリー・次回アクション・累計売上・今日やること/次の一手・活動履歴・売上履歴・基本情報）
- `renderLeadStatusSummary()` / `renderLeadRevenueCompact()` / `renderLeadDailyTasks()` / `renderLeadDetailSubpanels()`
- 次回連絡日の期限状態ラベル（今日対応 / 期限超過 / 予定あり / 未設定）
- スマホ向け営業先詳細スタイル（`.lead-detail-block` 等）

## v1.9.8で入ったもの

- 活動履歴追加フォームに「次回アクション設定」項目を追加
- 活動追加時に営業先本体（次回アクション・次回連絡日・ステータス・優先度・最終連絡）へ反映
- 今日やること編集に「次回アクション / 次回連絡日」を追加（完了時反映）
- 営業先詳細に「次回アクション設定」サマリー表示（期限超過強調）
- 活動履歴に次回設定内容を表示
- `RevenueBrain.buildDailyActionTasks()` の理由文言を次回連絡日基準に調整

## v1.9.7で入ったもの

- 営業先 `activityLogs` — タスク完了・手動活動メモ
- `Storage.addLeadActivityLog()` / `getLeadActivityLogs()`
- 手動タスクの `leadId` / `leadName` 紐付け
- 営業先詳細「活動履歴」セクション（最新5件・手動追加）
- 朝レポート「最近の完了活動」（最大3件）

## v1.9.6で入ったもの

- 手動タスク追加フォーム・編集パネル
- `budil_daily_action_tasks.manualTasks` / 状態の `snoozedUntil`・`completedAt`
- 明日に回す・完了済み表示改善

## v1.9.5で入ったもの

- `RevenueBrain.buildDailyActionTasks()` — 優先度付き今日のタスク生成
- `budil_daily_action_tasks` — taskId / date / status / memo
- `#dash-daily-action-tasks` / `#mgmt-daily-tasks`

## v1.9.4で入ったもの

- `RevenueBrain.buildManagementComment()` — 売上・営業成果・候補・保留を統合した判断コメント
- `#dash-management-comment` / `#revenue-management-comment` / `#mgmt-management-comment`

## v1.9.3.2で入ったもの

- `RevenueBrain.getSalesHoldCandidates()` / `getLeadSalesHold()` / `evaluateLeadSalesHold()`
- 売上番頭「営業保留・入金確認」カード（`#revenue-sales-hold`）
- 入金注意あり営業先の営業候補除外・営業保留表示

## v1.9.3.1で入ったもの

- 売上レコード任意フィールド `paymentConcern`（入金注意チェック）
- `RevenueBrain.formatPaymentStatusLabel()` / `recordHasPaymentConcern()`
- 未入金の自動警告を廃止し、入金注意タグのみ注意対象に
- 表示ラベル「入金待ち」（保存値は従来どおり `未入金`）

## v1.9.3で入ったもの

- `RevenueBrain.getNextSalesCandidates()` / `getLeadNextSalesAction()`
- 売上番頭「次に売るべき営業先」カード
- 営業先詳細「次の一手」
- 朝レポート `mgmt-sales-candidate`

## v1.9.2で入ったもの

- 今月サマリー内の営業成果4指標
- `revenue-unlinked-banner` / 未紐付け売上スクロール導線
- `RevenueBrain.buildMorningSalesOutcomeLines()`
- 営業成果カードの強調表示・営業先名クリック導線

## v1.9.1で入ったもの

- 売上フォーム「＋営業先を作成して紐付け」「選択中の営業先を開く」
- 営業先詳細「この営業先の売上を登録」
- 売上一覧の営業先リンク・未紐付けからの営業先作成

## v1.9で入ったもの

- 売上レコードに `leadId` / `leadName`（任意・スナップショット）
- 売上登録フォームの営業先選択・成約更新チェック
- 営業先詳細の売上履歴パネル
- `RevenueBrain.normalizeRevenueRecord()` / `getLinkedRevenueSummary()` 等
- 既存レコードに leadId が無くてもエラーにならない（読み取り時正規化のみ）

## v1.8で入ったもの

- 売上番頭画面（`#view-revenue`）
- `budil_revenue_records` / `budil_revenue_settings`
- 月次集計・サービス別/依頼元別・朝レポート反映

## 脳みそドキュメント（v1.8以降の判断正本）

- `brain.md` — Budilが何を見てどう判断するか（脳みそ設計書）
- `playbooks.md` — 状況別の行動パターン（プレイブック）
- `kpi-rules.md` — 数値判断基準
- `decision-log.md` — 判断履歴（いつ・なぜ・結果）
- `experiments.md` — 仮説検証ログ（改善の根拠）

## v1.6で入ったもの

- 営業プリセットUI
- `sales-preset-select`
- `lead-sales-preset`
- `sales-detail-preset`
- `messages.js` の `PRESETS` / `generateAll(lead, product, presetKey)`
- 朝レポート「今日の営業」へのプリセット連携

## v1.7で入ったもの

- `salesStatus`
- `nextAction`
- `nextActionDate`
- `priorityScore`
- `priorityLabel`
- `priorityReason`
- `lastContactAt`
- `migrateV17()`
- `budil_migrated_v17`
- 営業管理UI（詳細パネル内）
- AI優先度判定（ルールベース）
- 今日営業すべき会社への反映
- 朝レポートへの営業ステータス・次アクション・優先理由表示

## v1.7.1で入ったもの

- 名刺登録の `card-file-input` を `hidden`（display:none相当）から解除し、`label[for="card-file-input"]` 方式に切り替えてスマホでのファイル選択を安定化
- 画像の読み込み〜プレビュー時にダウンサンプル/圧縮して、localStorage保存の失敗（容量不足）を減らす
- 画像読み込み・保存失敗を `#card-ocr-status` に表示して無言で止まらないようにした

## 重要なlocalStorageキー

| キー | 内容 |
|---|---|
| `budil_revenue_records` | 売上記録（確定売上の正本） |
| `budil_revenue_settings` | 月間目標など |
| `budil_analytics_snapshots` | アクセスKPIスナップショット（GA4/SC/GBP貼り付け総量） |
| `budil_external_check_reports` | 外部チェック（Browser番頭貼り付け）レポート |
| `budil_action_candidates` | 行動候補（外部チェック由来など） |
| `budil_daily_action_tasks` | 今日やることの完了・後回し・メモ・手動タスク |
| `budil_monthly_results` | 月次実績（過去月・補正用の確定経営数字） |
| `budil_leads` | 営業先（ステータス・次アクション・優先度含む） |
| `budil_settings` | ダッシュボード設定 |
| `budil_expense_records` | 支出記録（利益番頭・広告費参照等） |
| `budil_work_orders` | 作業予定（候補メタ含む） |

## 重要な設計判断

- **月次実績**は、過去月・補正用の確定経営数字。売上詳細レコードとは別管理
- **利益番頭**では、対象月（基本は今月）に月次実績がある場合は月次実績を優先表示
- **二重計上しない**：月次実績優先時は明細売上・明細支出をサマリーに加算しない
- **売上番頭**の「今月の売上状況」は引き続き売上明細（確定売上）ベース
- **外部チェック**やGBP反応は売上確定扱いしない
- **行動候補**と**今日やること**は意図的に二重管理（行動候補→今日やることへの一方向同期のみ実装済み）
- 月次実績は売上明細へ自動分解しない
- **Cursor Browser Automation** は GA4 / Search Console 読み取り補助と Budil 公開 URL 実機確認の両方に使える（2026-06-25 検証済み）
- **Browser番頭** = 外部サービスを見る目、**Cursor Browser Automation** = 読み取り・検査員、**Budil** = 記録・判断・行動候補化
- API 連携より先に、Browser Automation / Browser番頭 / Playwright による半自動フローを優先する
- Google API / OAuth / バックエンド連携は将来の Budil 本体ボタン化で検討する

## 現在の残課題

- 利益番頭の対象月選択（今月固定）
- 売上番頭カードに「明細ベース」注記、または月次実績との関係整理
- 手数料率の自動計算は一旦保留
- 外注費内訳のダッシュボード表示は未対応
- 会計ソフト/API連携は未対応
- GA4 の正確な日付範囲取得（Browser Automation）
- Search Console の 28 日間切り替え取得
- GA4/SC の URL 固定化
- ログイン済み Chrome プロファイルの運用整理
- Browser番頭と Cursor Browser Automation の役割分担整理
- Budil への `.md` ファイル取り込み
- 「アナリティクス番頭チェック」ワンコマンド化（PowerShell/bat）

## 次にやるなら

優先候補：

1. **アナリティクス番頭チェックのワンプロンプト化** — Cursor に GA4/SC 確認 → `【Budil貼り付け用】` 生成 → Budil 保存まで一括指示
2. **売上番頭と月次実績の関係整理** — 売上番頭は明細ベースと明記、または月次実績参照モードを追加
3. **利益番頭に対象月選択を追加**
4. **Browser番頭への統合** — 専用 Chrome/CDP でログイン維持、`reports/*.md` 生成

## localStorageキー（主要・旧一覧）

| キー | 内容 |
|---|---|
| `budil_generatedPosts` | 需要分析結果 |
| `budil_generatedMessages` | 生成済み営業文面 |
| `budil_followups` | 追客管理 |
| `budil_migrated_v17` | v1.7マイグレーション済みフラグ |
| `budil_demand_pickups` | 需要ピックアップ（クロクロ調査結果・アクション案） |
| `budil_analytics_records` | アナリティクス（GA4手入力） |
| `budil_analytics_snapshots` | アクセスKPIスナップショット |
| `budil_reception_intakes` | 受付・予約 |

## 次にやると良いこと（旧候補・v1.8以降）

- プリセットごとの次アクション初期値
- 営業履歴から自動で最終連絡日を更新
- 追客管理と営業番頭の統合強化
- 今日の営業ミッションをより具体化
- 成約 / 見送り理由の蓄積
- 1週間の営業予定ビュー
- 営業先のCSVインポート
- 名刺登録から営業ステータス初期値を自動設定
- 営業結果の振り返りレポート
- brain/playbooks/KPI/検証ログを使って「今日の最優先行動」を精度改善する

## 注意点

- 既存localStorageを壊さない
- v1.6プリセット機能を壊さない
- 朝レポートを壊さない
- データ管理を壊さない
- スマホ表示を壊さない
- GitHub Pagesで確認する
- 完了後は status.md と handoff.md を更新する

## 旧ドキュメント

`docs/handoff.md` には MVP v0.1 時代の公開準備メモが残っています。正本は本ファイルおよびルートの README.md / status.md / rules.md を参照してください。
