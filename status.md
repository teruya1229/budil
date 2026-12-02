# Budil status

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

## 2026-11-30｜接続再開後の再監査（PR #39／本番未反映）

- 最新コード監査：2026-11-30、7事業分野・同一ID根拠照合・4軸売上・複合／未特定分類を検証。PR #39 は Draft のまま、main へのマージなし
- 発見・修正：業務用天カセ洗浄の作業メモに「200V」とあるだけで電気工事も認定される誤判定を除去（`js/revenue-service-catalog.js`）。仕様としての200Vと明記された電圧切替工事を回帰試験で区別
- 直近のコードコミット：`ea29372841fc80cde71f6366f3c44d09ecd95caf`。GitHub Actions 9 系統 completed/success、release candidate run `46413422310` SUCCESS（320/390px Chrome / Unit / 既存 PDF 等）
- 照合上の制約：Browser番頭 READ の最終スナップショットは 2026-09-12、`STALE_SNAPSHOT`。画像の「その他」395,330円の現行明細・分類可能額は未取得。古いバックアップを現在の実績として使わない
- 保護：過去売上・顧客・請求・経費の自動再分類／WRITE なし。main・Pages・DB・外部送信未変更。最新の本人アカウント実機・現行ローカル売上内訳は未検証
- 最後のPRレビュー：レビューID `6111691530`。次は公開の個別承認後、配信版・本人PC/スマホと実売上READの検品

## 2026-11-30｜PR #39 事業・サービス分類の全面補強（本人承認後の追加修正／本番未反映）

- **本人最新決定**：サービス別売上の「その他」内訳が追えない現行分類を修正。法人案件は業務内容の分類ではなく顧客区分。事業分野・具体サービス・顧客区分／依頼元・提供形態を分けて表示・入力する
- **SOURCE**：`teruya1229/budil` main起点 `def6ab94cf1427c0e885a75d9066281e92626b2d`、既存 Draft PR #39、開発ブランチ `feat/service-revenue-insights-20261130`。本番main・公開ページ・実売上データ未変更
- **分類正本（新設）**：`js/revenue-service-catalog.js`。空調（天カセ・天吊含む）／洗濯機洗浄／住宅・建物清掃／電気・照明／新品家電販売・設置／住宅設備・協力会社／AI・システム事業。顧客区分（個人・法人・公共）と提供形態は売上サービス・依頼元から独立した任意入力
- **旧データ互換**：`RevenueBrain.SERVICES` の既存9分類と既存売上を移行・改変しない。新しい手入力と作業完了のサービス選択に分類別option groupを追加。旧値は互換用に残し、任意の顧客区分・提供形態を手入力売上へ追加
- **分類推定**：既存`service`と`serviceText/actualService/memo`、同一work_order ID、同一invoice/estimateのlinked IDと品目を**読取だけ**で照合。確定記録／関連記録からの候補（本人確認必要）／複合・配分未確認／未特定・要確認の4状態。名前・金額・日付が似ているだけで別案件へ紐付けない
- **計上保証**：確定売上明細1件を1分類にのみ計上。複合案件で内訳額が未確定なら全文を複数カテゴリへ割り振らず「複合・配分未確認」へまとめる。サービス・事業分野・依頼元・顧客区分・提供形態の各合計＝同じ確定売上合計。実際の登録原価があるものだけ表示し「確定粗利」と断定しない
- **テスト追加**：単体検証では「業務用天カセ」「照明工事」「トイレ交換」「その他で作業名なし」「複合作業」「商品販売と取付の区別」「関連ID以外の照合拒否」「スクリプト注入のエスケープ」を明示。隔離Chrome 320/390pxも同内容を確認。PRの最終HEADのCIは完了後に確定判断
- **残課題**：本人のブラウザ内の実売上にアクセスしていないため、画像の「その他 395,330円」のうち何円を分類できるかは**未実測**。実データの復元・再分類書込みは禁止。PR公開と本番検品は別承認

## 2026-11-30｜売上分析「サービス別売上」詳細化（開発 PR #39／本番未反映）

- GOAL：旧「サービス別売上（今月）」はサービス名と金額のみで分析困難。特に「その他」の内訳が不透明。本人の改善依頼を受けて読み取り専用の分析UIを増強
- CURRENT：着手時main `def6ab94cf1427c0e885a75d9066281e92626b2d`、開発ブランチ `feat/service-revenue-insights-20261130`、[PR #39](https://github.com/teruya1229/budil/pull/39)（Draft）。本番公開・業務データWRITEなし
- CHANGE：サービス別の確定売上合計・確定明細件数・平均明細単価・構成比・選択月／前月比較、依頼元別の同基準集計、詳細明細（作業日・顧客・作業内容・依頼元・金額）、登録済み売上紐づき経費と紐づき率を可視化。「その他」を再分類せず明細確認を促す
- BOUNDARY：`RevenueSummaryBrain.confirmedRecords`の確定／完了のみを元データとする。未確定・キャンセル・候補・月次実績の差額は含めず、既存の料金・売上・経費・帳票・Googleの処理を変更しない。登録経費との差引は確定粗利として表示しない
- TEST：`scripts/verify-v41320-service-revenue-insights.mjs`で月次・件数・総額照合・経費紐づき・HTML escapingを検証。`scripts/verify-v41320-service-revenue-browser.mjs`で実HTML・架空データChrome 390px/320px、月変更・明細展開・横はみ出しを検証。GitHub Actions `budil-ai-local-release.yml`に追加
- REMAINING：PR最終HEADのCI9系統・モーダル/フェードイン終了後の画面スクリーンショット確認、最終PRレビュー。本番公開・本人の実データによる集計品質／PC・iPhone実機は未実施。本人の別途公開承認までmain変更しない

## 2026-11-26｜GPT安全監査・限定修正（PR #37／開発ブランチのみ）
 
- **本番main不変更**：`093d9299f66a877bb0fcf74f3e66e6331471f0f1` が最新の本番正本。修正は `fix/budil-safety-audit-20261126` のPR #37（Draft）に隔離。本番公開・DB/Edge WRITEなし
- **GPTアカウント別同意**：`budil-gpt.chat-consent.v2.<env:sub>` として認証スコープ別に保存。従来のブラウザ共通v1同意は自動移行しない。別アカウントで初回のみ本人再同意、同一アカウントの通常会話では再確認不要
- **非同期応答の隔離**：アカウント切替／ログアウト／会話リセット時に旧GPT/Google応答を無効化し、旧処理の終了が新しい会話の送信ロックを解除しない
- **Google READプレビュー**：終了時刻を変更・新しいプレビューを作ると古い照合ボタンを無効化。古い通信結果・finallyが現在のレビュー状態を変更しない。Google WRITEはHARD OFFのまま
- **開発staging**：削除済みSupabase接続先を無効化し、localhostの本番環境への代替接続なし。隔離Chromeのテスト専用偽JWTは本番コードに含めない
- **回帰検証**：架空データのChrome 390/320px、Ubuntu/Windows二重実行、既存GPT/P0/クラウド復元/カレンダー/帳票関連CIを最終HEADで再確認する。本人PC/iPhone実機は未検証、100点完成宣言はしない
- **影響境界**：売上・経費・請求・顧客・作業予定の本体保存処理を変更しない。重要WRITEの本人確認を維持。PRレビュー後のmainマージ／Pages公開は本人の別承認を要する


## 2026-11-19 本番実機検品：GPT通信・Google予定読取（公開版v6）

- **実機経路**: Browser番頭の既存Windows Runner `bc-bantou-dev` + 承認済みACCOUNT_MAP + 共有Chrome CDP。Budil本番URLの一致タブ1件、v6 JavaScript / GPT画面の存在を本人のログイン済みChromeで実測。顧客レコード・Cookie・パスワード・JWT・Google予定本文はログ出力していない
- **GPT GET readiness**: [run 44429044955](https://github.com/teruya1229/browser-bantou/actions/runs/44429044955) SUCCESS。`ok=true,ready=true,enabled=true,keyConfigured=true,modelSupported=true,externalRequestSent=false`
- **GPT POST 実送信**: [run 44429218641](https://github.com/teruya1229/browser-bantou/actions/runs/44429218641) SUCCESS。架空/顧客情報なしの固定挨拶「こんにちは」1回だけを本人ログインのBudilCloudから送信。`ok=true`, 応答本文あり、`phase=chat_plan_only`, `action=none`, `persisted=false`, `customerRecordsSent=false`, `canExecute=false`。回答本文の内容はログに出していない
- **Google実読取**: [run 44429381754](https://github.com/teruya1229/browser-bantou/actions/runs/44429381754) SUCCESS。既存 `schedule_blocks_list` 操作で2026-11-19のbusy枠をGoogleクラウド側から実取得（該当イベントあり）。`ok=true,readOnly=true,calendarWritePerformed=false,customerRecordsSent=false`。日時・タイトル・場所等のイベント詳細は非出力。PCローカルフォールバックは必要なく未使用
- **GPT本番UI隔離実機**: [run 44429845407](https://github.com/teruya1229/browser-bantou/actions/runs/44429845407) SUCCESS（検証ジョブ実行）。本番共有Chromeの元タブを保存し、一時バックグラウンドBudilタブを作成、DOM/認証済み/GPTボタン等は正常。ただし一時タブで初回GPT送信同意が未承認だったため、送信・有料POST・同意設定変更なしで停止。検証用タブは正常に閉じ、元のBudilタブを保持。**UI連続会話/再読込の本番PASSではない**
- **残る検品**: GPT画面の送信ボタンクリック→会話描画/再読込の本人実機UI、PR#35の新規予約・日時変更プレビューの本番公開・実機、Google予約確定/同一イベントID変更/再読取、iPhone。ChatGPT内蔵Browser接続のcaller-originは依然未認証だが、Browser番頭独立Windows経路で実通信を確認できた。PR#35はDraft/本番未反映。100点完成判定は禁止


## GPT常駐・予約プレビュー導線の検品（2026-11-18 PR #35、開発版）

- 本番正本: main `d88ff3c31a6e58cf4befcc757e92abbfbfa8dfbd`、GPT Edge `budil-gpt-chat` v6 ACTIVE/JWT=true。PR #35 はDraftで本番未反映
- 旧PR #31を全体マージせず、PR#31の独立端末内予約パーサ `js/budil-gpt-calendar-preview.js` を再利用し、`js/budil-gpt-calendar-chat-preview.js` でGPT会話欄と接続
- 「明日○時に予約」「○○さんの予約を明後日○時に変更」→ユーザーによる登録済み顧客IDまたはWorkOrder ID選択→終了時刻指定→Budil端末内重複チェック。Googleのbusy読取は別の本人クリックだけ。重複・読取失敗はfail-closedで、予約済み・空き確定を宣言しない
- 履歴/アカウント切替・ログアウト・会話リセット時には進行中のプレビューを破棄。無断Google events POST/PATCH・Budil WorkOrder保存・GPTへの顧客個人情報送信はなし
- 最終差分の独立CIは9系列すべてSUCCESS。Windows/LinuxのChrome390/320pxでは、通常の予約、顧客ID選択、重複阻止、日時変更対象選択、Google busy読取OK/重複/失敗、未登録顧客阻止、書込み0件を架空データで検証
- 本番DB照会: `budil_snapshots=0`、`budil_calendar_write_slots=0`。Google read binding ACTIVE、`calendar_event_write` binding DISABLED、Edge `budil-calendar-write` v5は`writeEnabled:false,backend:null`。これらは変更しない
- Browser番頭の稼働はREADY、ただし現在のChatGPTチャットoriginは未認証・共有Chrome候補2件。本人アカウントのGPT v6 POST・iPhone動作・Googleイベントの実登録/再読取/変更は未検証。継続して100点と称しない


## 2026-11-18 GPT常駐100点化：PR #34（開発・本番未反映）

- **本番正本**: main `d411ec660740a5d09ba4957bc767ad4495992779`、GitHub Pagesデプロイ済み、Supabase `budil-gpt-chat` v5 ACTIVE/JWT=true。前段PR #33は本番反映済みであり、旧節の「開発ブランチ／本番未反映」はPR #33当時の履歴として読むこと
- **開発PR**: [#34](https://github.com/teruya1229/budil/pull/34) DRAFT。未登録の漢字・かな顧客名や不明文言は端末＋Edgeの同一許可語彙で外部GPT送信前に拒否。顧客ID正本は端末のまま。セッションのJWT subjectを*キャッシュ分離ヒント*として使い、会話v2キャッシュをユーザーごとに分離。ログアウト／別アカウント切替時に破棄（JWT subjectを権限判定には使わない）
- **既存機能の再利用**: GPTの同じ入力欄から厳格な予約・日時変更・見積・金額訂正・顧客登録プレビュー・請求・銀行明細照合の端末内画面へ一回の送信で接続。対応文はGPT APIを呼ばず、保存・発行・入金確定・Google予定WRITEを自動実行しない。顧客候補はexact IDの本人選択を要求。未完の予約などで後続が拒否されたときは「準備完了」と表示しない
- **CI検証**: 最新HEAD単位の9系列、Deno check、Windows/Linuxの単体2回・Chrome 390/320px 2回、架空顧客/見積修正/予約衝突/銀行プレビューで確認。過去のCI成功は最新HEADに流用しない
- **本番前の残り**: PR #34はmain未マージ、PagesとEdge未更新。実GPT v5/v6 POST・本人ログインPC/iPhoneの業務完走未確認。2026-11-18のSupabase実DB読取で`budil_snapshots=0`、`budil_calendar_write_slots=0`。PR #31 Google WRITEはDraft/HARD OFF。顧客クラウド移送・Google予定登録/変更・本番重要安全設定は詳細承認なしに実行しない。CIだけで100点や完成とは呼ばない


## GPT常駐・実機422回復＋安全な会話復元（2026-11-18 開発ブランチ／本番未反映）

- 実通信ログで budil-gpt-chat v4 の POST 200 と POST 422（model_schema_invalid）を確認。422はGPT出力のアクション/日付/確認フラグなどがサーバーの追加条件に不一致の場合に発生
- 開発修正：不整合モデル応答は2度目の有料GPT呼び出しなし、READ/WRITEなし、具体的な確認質問のみ返す。通常の正常応答は従来どおり厳格検証
- 開発修正：匿名化済みの会話履歴最大8メッセージを同じタブのsessionStorageへ24時間以内のみ保存。再読込復元時に顧客実名/端末内作業明細/Google予定を再読込・外部送信しない。未ログインなら破棄。明示リセットでも破棄
- GPT UIのcache busterのみ更新。料金/元請け/帳票/予約/認証・顧客正本/Google書込/本番Supabase/本番Pagesは不変更
- 既存の顧客ローカル読取結果にはタイプ（A〜F）と現場環境メモが含まれるのに、GPT会話側では表示されない不整合を修正。本人が候補から顧客IDを明示選択した後だけ、お客様タイプ・現場環境・紐づく履歴メモを画面に表示。別顧客の未紐づきメモや外部GPT送信は無し
- 合格条件：単体・隔離Chrome 390/320px・既存CI、実アカウントのGPT API応答、公開再読込を分けて確認する。CI・公開・本人実機は現時点で未検証、完成判定は禁止


## v4.13.20 hotfix：Budil GPTを連続会話UXへ変更（2026-11-18）

- GPT会話は初回同意をこのブラウザに保存し、通常の送信ごとのチェックを廃止
- Budilログインはブラウザ内で維持し、タブ変更・再読込のたびの再ログインを減らす。パスワードは保存しない
- GPT画面を閉じても会話履歴を保持。明示的な「GPT会話をリセット」でのみ会話を消す
- Enter送信 / Shift+Enter改行。従来の定型・診断ツールは折りたたみに退避
- 予約・送信・売上確定・削除など既存の重要WRITE承認は変更しない
- 主要PR CI（real GPT chat / 20自然文 / P0 / cloud restore / calendar / secure readiness / release candidate）で回帰確認

## v4.13.20 Googleカレンダー1ボタン連携を Chrome 152 Local Network Access に対応

- 公開HTTPS版Budilから `127.0.0.1:43821` へ接続するとき、Chrome 145+/152 の loopback permission を区別する
- `/health` と `/sync` は既存 `fetchCalendarLocalApi` を共通利用し、対応ブラウザでは `targetAddressSpace: 'loopback'` を付ける
- 権限確認は「Googleカレンダーを更新」クリック後の接続失敗時のみ。ページロードでは要求しない
- worker未起動 / permission denied / prompt / timeout / API HTTPエラーを誤って同一文言にしない
- calendar-sync-worker の bind（`127.0.0.1:43821`）と CORS/PNA ヘッダは変更なし。LAN公開なし
- Google Calendar は読取専用のまま。失敗時は既存Budilデータを変更しない
- 新規 `scripts/verify-v41320-calendar-lna-loopback.mjs`
- 公開表示、`BUDIL_VERSION`、バックアップ版、全JS/CSS cache buster、現行verify期待値をv4.13.20へ統一

## v4.13.19 集客チェックを Browser番頭高速READへ統合

- 「集客データを取得して保存」は Browser番頭 `/collect/all` を優先。個別3本APIは互換フォールバック
- 保存形式（広告records / GA4 records / Search Console snapshot）は変更なし
- 共通Chromeは最小化維持（restore/maximize/focus_steal=0）。Ads/GA4/SC write=0
- 公開表示、`BUDIL_VERSION`、バックアップ版、全JS/CSS cache buster、現行verify期待値をv4.13.19へ統一
- 新規 `scripts/verify-v41319-marketing-fast-read.mjs`

## v4.13.18 AI確認用バックアップ

- データ管理のローカルバックアップへ「AI確認用バックアップ」ボタンを追加。中身は既存 `DataBackup.exportPayload()` と同一
- ファイル名のみ `budil-ai-snapshot-YYYY-MM-DD-HHmmss.json`。Downloads保存。復元なし。`lastBackupAt` は更新しない
- 通常の「バックアップを保存」と復元は既存動作のまま
- 公開表示、`BUDIL_VERSION`、バックアップ版、全JS/CSS cache buster、現行verify期待値をv4.13.18へ統一
- 新規 `scripts/verify-v41318-ai-confirm-snapshot.mjs`

## v4.13.17 実経費入力の固定項目化＋予定利益集計整理

- 売上確定モーダルへ人件費・外注費・仕入れ値・材料費の固定入力欄を追加。実績売上金額は既存欄を「実績売上金額」として表示
- `plannedExpenseLines.type`（labor/outsourcing/purchase/materials）を対応項目へ合算して初期値候補にする。同一type複数は合算。本人確認前はexpense保存しない
- 0円項目はexpenseレコードを作らない。固定4項目＋その他経費（最大3件）を既存expense形式で一括保存。v4.13.13の全件成功/全件失敗を維持
- 予定値（plannedExpenseLines / plannedExpenseTotal）は実績保存後も変更しない。予定と実績のフィールドは分離のまま
- 利益管理の予定欄に予定売上・予定経費・予定利益・予定利益率を表示。予定売上0は利益率「—」。赤字も表示。確定済み（completed / actualRevenueId）は既存完了判定で予定集計から除外
- 公開表示、`BUDIL_VERSION`、バックアップ版、変更JS/CSS cache buster、現行verify期待値をv4.13.17へ統一
- 新規 `scripts/verify-v41317-fixed-actual-cost.mjs`

## v4.13.16 予定経費・予定利益連携

- Googleカレンダー説明欄の明示ラベル（予定人件費／予定外注費／予定仕入／予定材料費）から予定経費を取得する
- 作業予定へ `plannedExpenseLines` / `plannedExpenseTotal` を保存。既存予定金額は従来どおり `estimateAmount`
- 予定利益＝予定売上−予定経費、予定利益率＝予定利益÷予定売上（売上0は—）。赤字予定もエラーにしない
- 作業予定カード・売上確定画面・利益管理の予定欄へ最小表示。予定経費は実経費へ自動保存しない
- 売上確定時は予定経費を確認候補／最大3件の初期値として表示し、本人確認後のみ実経費保存
- カレンダー再同期は既存同期ブロック条件を維持。確定済み実績・実経費は変更しない
- 公開表示、`BUDIL_VERSION`、バックアップ版、変更JS/CSS cache buster、現行verify期待値をv4.13.16へ統一
- 新規 `scripts/verify-v41316-planned-expense-profit.mjs`

## v4.13.15 PDFダウンロード位置ズレ緊急修正

- v4.13.14の印刷経路は実機合格のため変更しない（`printDocumentStandalone()` 不変）
- PDFのみ不合格だった。原因は `left:-12000px` の画面外hostをhtml2canvasがそのまま拾い、帳票が左へずれてクリップされること
- PDF生成は独立iframe内へstandalone帳票HTMLを書き、`.doc-sheet` を原点(0,0)・794×1123pxへ正規化してからhtml2pdfする
- 生成前に `getBoundingClientRect().left` が巨大な負数でないこと・幅がA4相当であることを検証する
- ファイル名仕様・帳票デザイン・税計算・印影・振込先・備考は維持
- 公開表示、`BUDIL_VERSION`、バックアップ版、変更JS/CSS cache buster、現行verify期待値をv4.13.15へ統一
- 新規 `scripts/verify-v41315-pdf-origin-alignment.mjs`（`verify-v41314-document-print-pdf-export.mjs` は維持）

## v4.13.14 請求書・見積書：独立印刷とPDFダウンロード

- 印刷はBudil画面内の `window.print()` をやめ、帳票（`.doc-sheet`）だけの独立HTMLを別ウィンドウで開いて印刷する
- 原因だったモバイル上部バー（メニュー / Budil / 請求書・見積書）は独立帳票に含まれない。印刷CSSでも `.mobile-topbar` を非表示に防御
- 「PDFダウンロード」ボタンを追加。ブラウザのヘッダー/フッター設定に依存せず `.pdf` を直接保存
- ファイル名例：`請求書_儀間祐太朗_493_2026-07-05.pdf`（見積書も同形式）
- 既存のA4帳票デザイン・税計算・印影・振込先・備考は維持。旧「ヘッダーとフッターOFF推奨」案内は廃止
- 公開表示、`BUDIL_VERSION`、バックアップ版、変更JS/CSS cache buster、現行verify期待値をv4.13.14へ統一
- 新規 `scripts/verify-v41314-document-print-pdf-export.mjs` / `js/doc-export.js` / `js/vendor/html2pdf.bundle.min.js`

## Supabase Free整理・staging削除（2026/09/06）

- 組織プラン: Free（2プロジェクト上限）
- production alias（既存 `ai-bantou-dev` / ref: `xvrrlwlgoxbrkhlfyznx`）は Free で継続保持。`budil-backups` も同プロジェクトに保持
- `bc-platform-staging`（旧ref: `kocfoitzxrxjprxfcljy`）は Free 上限のため 2026-09-06 削除済み
- 削除前バックアップ済み（DB・Auth・Storage定義・Edge Function）。削除前の業務データ0件・Auth user 0件・Storage 0件
- 必要時はバックアップから **新規 Project ref** で再構築する。旧refを接続先として再利用しない
- localhost の staging 接続（旧ref）は無効。実装コードは今回変更していないため、staging再構築まではクラウド検証を production／ローカルバックアップ側で扱う
- `ai-bantou-dev` は販売中本番ではない。Free自動停止の可能性あり。常時稼働が必要になる約1週間前に Pro 再契約を検討

## v4.13.13 hotfix：複数経費の途中保存を禁止（一括・全件成功）

- 売上確定時の0〜3件経費を `Storage.addExpenseRecords()` で一括保存する。localStorageの経費配列書込みは1回
- 書込み失敗時は今回の経費を1件も追加しない。1件目だけ残る部分保存を禁止
- 売上保存済み・経費保存失敗時は「売上は保存済み、今回の経費N件は1件も保存されていない」と案内する
- 既存経費・既存売上は変更・削除しない。経費合計・利益・`expenseLines` / `expenseTotal`・既存集計は維持
- 容量回復、売上二重登録防止、作業予定リンク修復は維持
- 公開表示、`BUDIL_VERSION`、バックアップ版、変更JS/CSS cache buster、現行verify期待値をv4.13.13へ統一
- 新規 `scripts/verify-v41313-atomic-inline-expenses.mjs`

## v4.13.12 売上確定時の経費明細を最大3件

- 売上確定（作業予定経路・手入力経路）で、1件の売上に経費明細を0〜3件入力できる
- 各明細は経費名（自由入力）と金額。空欄明細は保存しない。マイナス・非整数・不正数字は保存しない
- 「経費を追加」で最大3件、「削除」で明細を減らせる。経費合計と利益（売上金額−経費合計）を自動表示
- 保存は従来どおり `expense` レコードへ1明細=1件で紐づけ。新規に売上へ `expenseLines` と既存合計項目 `expenseTotal` を併記。過去の単一経費データは変換しない
- 日次・月次・利益集計は従来の経費レコード合計を参照したまま
- 容量回復・部分保存修復・二重登録防止・確認snapshotは維持
- 公開表示、`BUDIL_VERSION`、バックアップ版、変更JS/CSS cache buster、現行verify期待値をv4.13.12へ統一
- 新規 `scripts/verify-v41312-multiple-revenue-expenses.mjs`

## v4.13.11 緊急修正：作業予定の売上確定へは予定内容を自動入力

- 症状: v4.13.10が作業予定「売上確定へ」を空欄の緊急入力画面として開いた。対象日・内訳・金額を再入力させ、確認・修正して確定する仕様を悪化させた
- 正しい仕様: 作業予定の「売上確定へ」は、その作業予定の作業日・顧客名・作業内容・予定金額・サービス分類・依頼元など既存売上項目をフォームへ自動入力する。本人は表示内容を確認し、実績と違う箇所だけ修正してから「入力内容を確認して確定」→確認OKする
- 「本人入力必須」は空欄再入力ではない。最終確認ボタンと具体確認画面のOKが本人確認
- 明示的な緊急/手入力（毎日やることの売上明細手入力など）は従来どおり空欄の新規入力。作業予定経路と混ぜない
- 維持: 作業予定ID・署名照合、確認表示と保存payload一致、具体確認画面、二重登録防止、容量回復、自動保存禁止
- 公開表示、`BUDIL_VERSION`、バックアップ版、全JS/CSS cache buster、現行verify期待値をv4.13.11へ統一
- 新規 `scripts/verify-v41311-work-order-prefill.mjs`

## v4.13.10 緊急修正：確定売上前のlocalStorage容量回復

- 追加判明した根本原因: 作業予定から日付・内訳・金額を自動入力したまま、確認文が「確定売上として登録します」という固定文で、本人入力の有無・対象日・金額・内訳を確認していなかった。隔離fixtureでも入力なしで汎用確認まで進める状態だった
- 売上確定モーダルの対象日・実際の作業内容（内訳）・実績金額は空欄で開き、3項目すべてに本人の入力イベントがあった現在セッションだけを受理する。モーダル対象IDと作業予定の重要項目signatureも保存直前に再照合し、古い選択・別対象へのすり替えを拒否する
- `WorkCompletionBrain.createRevenueConfirmationSnapshot()`で保存payload・完了入力・同時経費を1回だけ固定し、同じsnapshotから対象日、顧客、売上金額、入力内訳、サービス分類、依頼元、粗利率、支払い状態、入金日/予定日、支払い方法、入金注意、売上メモ、同時経費を確認表示する。OK時は表示した`confirmationSnapshot.payload`だけを1回保存する
- 未入力は確認画面を出さず保存しない。キャンセル時は売上件数・集計・作業予定・容量整理を変更しない。二重送信guardと作業予定IDに紐づく既存売上再利用を併用し、再送しても1件のまま。保存境界でもpayloadの作業予定ID・日付・顧客・内訳・金額を検証する
- 対象内容を表示せず変換する過去売上復元モーダル経路は無効化。今日の簡易手入力と売上明細手入力/編集も、同じ詳細確認formatterから作ったsnapshotだけを保存する
- 根本原因: v4.13.7以前のGoogleカレンダーJSON/API取込で、全件JSON（`rawEvent`含む）が複数の作業予定の`candidateMeta.originalText`へ複製済みであり、売上配列または作業予定リンクの`localStorage.setItem()`が`QuotaExceededError`になる状態が残っていた
- 容量回復はページ読込時に行わず、本人が売上確定を押した操作内だけで実行する。対象がある場合は既存`DataBackup.exportPayload()`によるローカルバックアップのダウンロードを先に開始し、専用確認後だけ縮小する。キャンセル時はlocalStorage不変
- 縮小対象は100KiB以上の文字列で、`importSource === 'calendar-json-file'`、安定`google_calendar|`キー、JSON解析成功、`source: google_calendar`、schemaVersion 1、取得日時・対象期間・GoogleイベントID・安定dedupe keyを持つ全件形式（または`/sync` wrapper）をすべて満たす`candidateMeta.originalText`のみ。手入力・通常貼付け・小さいJSON・一般JSONは維持
- 作業予定配列をcloneし、件数・全ID・全レコードが`candidateMeta.originalText`以外完全一致することを検証してから、縮小済み配列を1回だけ保存する。顧客、住所、電話、日時、金額、status、stable key、作業予定/売上/受付/経費リンク、candidateMetaの他項目は変更しない
- 売上保存と予定リンク更新を段階判定する。売上保存前失敗は「保存容量を回復できなかったため、売上は登録していません」、売上保存後の予定リンク失敗は「売上は保存済みです。再登録せず、予定リンクの修復が必要です」と表示する
- 同一作業予定を参照する既存売上があれば新規売上を作らず、`completed`・`actualRevenueId`リンクだけ修復する。再実行でも売上は1件のまま
- 新規`scripts/verify-v41310-revenue-storage-recovery.mjs`でQuotaExceeded再現、対象限定、cancel不変、バックアップ順序、1回保存、売上1件、completed/link、再実行重複なし、部分保存修復、失敗文言、終日・複数日・320,000円を隔離fixtureで検証
- 公開表示、`BUDIL_VERSION`、バックアップ版、全JS/CSS cache buster、現行verify期待値をv4.13.10へ統一。実顧客localStorageは未操作
- 新規`scripts/verify-v41310-revenue-input-confirmation.mjs`で未入力拒否、詳細表示、cancel不変、表示payload完全一致、今日集計、二重送信、対象すり替え、他の手入力経路を隔離fixture検証
- `node scripts/verify-current.mjs` は **100/100** 合格（省略・除外なし）。localhost別origin隔離ブラウザでも未入力確認0/保存0、cancel保存0、OK売上1・completed/link・原文縮小、部分保存再送1件維持、Console error 0を確認。実顧客データ未接触

## v4.13.7 hotfix：カレンダーJSON/API保存の originalText 容量超過（表示バージョン据え置き）

- 症状: Googleカレンダー予定は表示されるが、「作業予定として保存」「すべて保存」「Googleカレンダーを更新」後の保存が反映されない。更新ボタンは worker sync success でも「カレンダーを更新できませんでした。既存データは変更していません。」
- 原因: `resolveCalendarCandidateSaveExtras()` が `preview.rawText`（`/sync` 全件JSON。各 item の `rawEvent` 含む）を、保存する**各**作業予定の `candidateMeta.originalText` へ複製していた。件数が増えると localStorage `QuotaExceededError` で `Storage.addWorkOrder` が失敗。更新経路は catch して上記文言、個別/一括は未捕捉で無反応に見える
- 修正（最小）: `js/app.js`（`sourceFormat === 'budil-calendar-json'` のとき `originalText` を空文字。説明は既存どおり `memo`。貼り付け取込は従来どおり `rawText` 保持）+ `index.html` の `app.js` cache buster のみ
- 新規 `scripts/verify-v4137-calendar-json-save-originaltext.mjs`。現行合格は `node scripts/verify-current.mjs`（**98/98** 実測）
- 表示バージョンは v4.13.7 据え置き。公開後の旧 `app.js` 残存防止のため `index.html` の `js/app.js` cache buster のみ `4.13.7` → `4.13.7.1`（他 JS/CSS は変更なし）
- 既存の巨大 originalText を持つ過去レコードの自動削除・圧縮はしない（データ削除禁止）。新規保存から再発防止
- 物理スマートフォン実機確認は未完了。本hotfixで commit/push・公開反映確認を実施

## 構造化請求書正規入口 + 顧客解決 + Browser番頭橋渡し（表示バージョン据え置き v4.13.7）

- Budil: `js/invoice-structured-entrypoint.js` / `scripts/invoice-structured-cli.mjs`（stdin JSON、`--input-json` 拒否）
- 顧客解決: `js/customer-resolve-entrypoint.js` / `scripts/customer-resolve-cli.mjs`（leads Canonical Data・read-only）
- Browser番頭: `budil_invoice_bridge.py` + `invoice-customer-resolve` / `invoice-prepare` / `invoice-apply`
- Canonical Data は Budil `leads`。顧客情報を Memory / Handoff へ複製しない。customerId 以外は本人確認必須
- 検索と請求書生成は別工程。resolve から apply 自動実行なし。Gmail・スマホ・Tunnel・共通Chrome未接続
- prepare 副作用なし / apply は checksum+permit+idempotency / 税・採番・PDFは DocumentsBrain 再利用
- 現行合格: Budil `verify-current.mjs`（含 verify-v4139）、Browser番頭 targeted customer-resolve / invoice bridge

## v4.13.6 実装内容（予定日編集＋Googleカレンダー日程変更同期）

- 背景: 保存済みカレンダー候補カードに編集導線がなく、同一 `google_calendar|{calendarId}|{eventId}` の日程変更が重複扱いで破棄されていた
- 実装A（手動編集）:
  - `renderCalendarCandidateSavedList()` の各カードへ常時「日付・時間を編集」ボタンを追加
  - 押下で受付・予定確認へ移動し、既存 `openWorkOrderFormPanel()` / `setWorkOrderFormData()` を再利用。編集時は summary を「作業予定を編集」に変更
  - 保存時は同一ID更新。`calendarDedupeKey` / `candidateMeta` / intake / lead / status / actualRevenueId / completion / createdAt 等を維持
  - 保存後に作業予定・カレンダー取込済み一覧・売上確定待ち・売上管理・経営ホーム・朝レポートを再描画。「作業予定を更新しました」
- 実装B（同一Google event ID同期）:
  - 安定キー一致かつ日時変更あり → `schedule-update`（重複スキップより優先、過去日付でも既存ID更新）
  - 変更なし → `unchanged`、売上確定済み等 → `update-blocked`
  - `Storage.syncWorkOrderScheduleFromCalendar()` で scheduledDate/startTime/endTime のみ更新。対象1件の安全バックアップ・operation log 付き
  - 取込結果UIに取得/新規/日程更新/変更なし/重複/対象外/更新保留/更新失敗を表示
- calendar-sync-worker: `/sync` は任意 body `{ linkedDedupeKeys }` のみ受理。既存作業予定の安定キーに紐づく event を period 外でも個別再取得して payload にマージ（新規過去予定の大量追加なし）
- 新規 `scripts/verify-v4136-calendar-reschedule-sync.mjs`。現行合格は `node scripts/verify-current.mjs`（94本）
- CSS変更なし・新localStorageキーなし・localStorage.clear()未使用。物理スマートフォン実機確認は未完了

## v4.13.5 実装内容（売上確定画面に直受け追加複製）

- 背景: v4.13.1/4では「直受け追加で複製」が受付・予定確認の作業予定編集フォームにしかなく、実務で必要な売上確定モーダルからは使えなかった
- 実装（最小差分）:
  - `index.html` の `#work-completion-form` → `.work-completion-modal-actions` に「直受け追加で複製」ボタン（`#btn-work-completion-duplicate-direct`）を追加。初期は `hidden`＋`disabled`
  - 表示条件: `work-completion-queue-source === "work-order"` かつ対象作業予定がStorageに存在しモーダルが開いているときのみ。`past-recovery`・対象なし・モーダル閉鎖後は非表示・無効
  - 押下時は確認ダイアログ後、売上確定モーダルを閉じ `navigateToView('calendar-registration')` → `openWorkOrderFormPanel()` で作業予定入力へ移動。Storage上の元予定から表示10項目だけを引き継いだ未保存draftを表示（即保存しない）
  - 共通ヘルパー `applyDirectReceiveDuplicateDraftToForm()` を分離。既存の作業予定編集フォーム複製はフォーム値引き継ぎのまま維持
  - 引き継がない: 元ID、createdAt/updatedAt、actualRevenueId、completion、candidateMeta、calendar類、売上/経費/受付/営業先リンク、モーダル上の実績入力
- 新規 `scripts/verify-v4135-work-completion-direct-duplicate.mjs`。現行合格は`node scripts/verify-current.mjs`（93本）
- CSS変更なし・新localStorageキーなし・`localStorage.clear()`未使用。物理スマートフォン実機確認は未完了

## v4.13.4 実装内容（月粗利率と経費保存失敗案内）

- 背景: v4.13.3では売上別の経費反映後利益率は正しかったが、月全体の`monthGrossRate`だけ経費控除前だった。また経費同時保存で`Storage.addExpenseRecord()`が例外throwした場合、部分保存案内が出ない可能性があった
- 実装（最小差分）:
  - `ProfitBrain.getPeriodProfitSummary()`の表示用`monthGrossRate`を`monthGrossProfit ÷ monthRevenue × 100`へ修正（売上0は0、赤字は負の率、内部丸めなし）
  - 作業予定フォールバックは経費控除前率（`monthMarginGrossRate`）を内部利用し、予定利益を変えない
  - `saveInlineExpenseForRevenue()`で`addExpenseRecord`例外を捕捉し`{ ok:false, error:'expense_save_failed' }`へ変換。固定タグ`[Budil][inline-expense-save-failed]`で`console.error`。売上ロールバック・再登録・自動再試行なし
- 新規 `scripts/verify-v4134-month-rate-and-inline-expense-failure.mjs`。現行合格は`node scripts/verify-current.mjs`（92本）
- CSS変更なし・UI構造変更なし・山城美穂様データ未変更。物理スマートフォン実機確認は未完了

## v4.13.3 実装内容（売上と経費の紐づけ・売上確定時の経費同時入力）

- 背景: 毎日の経費入力に売上紐づけがなく未紐づけ経費が増えていた。売上確定時に経費を同時入力し、売上別利益へ正しく反映したい
- 実装:
  - 毎日の経費入力に常時表示の「紐づけ売上（任意）」を追加（`#daily-expense-revenue`）
  - 利益管理の`#profit-expense-revenue`を詳細設定外の常時表示へ移動（作業予定・営業先は詳細設定維持）
  - 主売上確定モーダル／売上手入力・編集に「この売上の経費（任意）」を追加し、金額入力時のみ1件を同時登録
  - `ProfitBrain.computeRevenueRowProfit()`の表示粗利率を経費反映後に変更（保存済み`grossMarginRate`＝依頼元取り分率の意味は不変）
  - 売上削除時は経費を残し`relatedRevenueId`のみ解除（安全バックアップ・operation log付き）
- 新規 `scripts/verify-v4133-revenue-linked-expense-flow.mjs`。`verify-v4105`の関連売上詳細設定assertのみ新方針へ更新。現行合格は`node scripts/verify-current.mjs`（91本）
- 既存経費の自動紐づけ・一括変換なし。山城美穂様の予定消失は別件
- 物理スマートフォン実機確認は未完了

## v4.13.2 実装内容（お礼LINE文へGoogle口コミURL追加）

- 背景: 作業後フォローの「お礼LINE文」に、既存のGoogle口コミURLを表示・コピーできるようにする
- 実装（最小差分）:
  - `js/follow-up-brain.js` の `generateThanksMessage()` のみ修正
  - 口コミURLは直書きせず既存 `getReviewUrl(businessProfile)` を使用（`googleReviewUrl` 設定時は設定値優先、未設定時は `DEFAULT_REVIEW_URL`）
  - 文面順: 既存お礼本文 → `followUpMemo` → Google口コミURL → 事業者名
  - `followUpMemo` 内に同一URLがある場合は二重表示しない
  - `generateReviewRequest()` の文面・URL処理は変更なし。自動送信は追加なし
- お礼文の表示・コピー経路（`getFollowUpMessageText` / `copyExecutiveFollowMessage` 等）は既存どおり `generateThanksMessage()` を使用するため、全経路へ反映
- 新規 `scripts/verify-v4132-thanks-message-review-url.mjs`。既存verifyのバージョンassertを`v4.13.2`へ整合。現行合格は`node scripts/verify-current.mjs`（90本、省略・除外・緩和なし）
- 山城美穂様の予定消失は別件。本件では実データ復旧・再取込・予定手入力は行わない
- 物理スマートフォン実機確認は未完了

## v4.13.1 実装内容（売上確定待ち予定の直受け追加複製）

- 背景: 元請け案件の作業当日、お客様から直接追加作業を受ける場合がある。元請け分は既存の依頼元別利益率を維持し、追加作業分だけを別売上として「直受け・利益率100%」で確定できるようにする
- 実装（最小差分）:
  - `index.html` の `#work-order-form` → `.pickup-form-actions` に「直受け追加で複製」ボタン（`#btn-work-order-duplicate-direct`）を追加。新規入力中は `hidden`＋`disabled`、既存作業予定の編集中だけ表示・有効
  - `js/app.js`: 複製ボタン押下時は `Storage.addWorkOrder()` / `Storage.updateWorkOrder()` を呼ばず、表示フォーム項目だけを引き継いだ未保存の新規作業予定フォームへ切り替える。`work-order-edit-id` を空、依頼元を`直受け`、状態を`confirmed`、関連受付・関連営業先を空にする。元の作業予定は一切変更しない
  - 引き継ぐ表示項目: お客様名・電話番号・住所・エリア・作業内容・予定日・開始/終了時間・予定売上・メモ
  - 引き継がない: 元レコードID、createdAt/updatedAt、actualRevenueId、completion、completedAt、candidateMeta、calendarDedupeKey、calendar event ID類、sourceCandidateId、売上ID、請求書リンク、受付リンク、その他の非表示連携情報
  - `RevenueBrain.SOURCES` に`直受け`を追加（先頭`LP`＝`SOURCES[0]`は維持）。`DEFAULT_GROSS_MARGIN_RATES` の直受けは100%
  - 売上手入力欄の説明に「直受け100%」を追記
- 維持: Googleカレンダー正本フロー変更なし、複製分の自動カレンダー登録なし、localStorage正本維持、新規localStorageキーなし、既存重複警告を迂回しない、各作業予定と確定売上は1対1
- 新規 `scripts/verify-v4131-work-order-direct-duplicate.mjs`。既存verifyのバージョンassertを`v4.13.1`へ整合。現行合格は`node scripts/verify-current.mjs`（89本、省略・除外・緩和なし）
- 物理スマートフォン実機確認は未完了

## v4.13.0 実装内容（クラウドバックアップ基盤 Phase 1・staging/production分離）

- 背景: Budilは現在localStorageのみに保存しており、機種変更・端末故障・ブラウザデータ消失で全データを失うリスクがある。Phase 1として、既存の`DataBackup.exportPayload()` / `validatePayload()`をそのまま再利用し、Supabase Edge Function経由でimmutable snapshotを保存するだけの薄いクラウドバックアップ（保存のみ）を追加した
- **環境定義**（今後の全backend変更もこの順で進める：staging → production）:
  - production alias = 既存 `ai-bantou-dev`（表示名・project ref・既存Auth/tenant/membership/make-proxyは変更していない）
  - staging = 新規 `bc-platform-staging`（同じPro組織・`ap-northeast-1`・Micro。Budilのmigration/Edge Function/Auth/tenant分離/クラウド保存試験専用。本番データ・本番Auth user・本番tenant/membership/snapshotはコピーしていない）
  - production と staging は別Supabase project ref（project ref自体は本ドキュメントに記載しない）
  - local（`localhost`/`127.0.0.1`）は staging へ、GitHub Pages公開版（`teruya1229.github.io`）は production へ、ホスト名から固定接続する。query/hash/localStorage/画面入力による切替は不可。未知originはクラウド機能をfail closedにする
- **Supabase migration／Edge Functionの正本は `C:\dev\ai-bantou-app`**。BudilリポジトリへSupabase backend一式は複製していない
  - 追加migration: `public.budil_snapshots`（tenant_id/created_by/app_version/backup_version/exported_at/payload/content_hash/idempotency_key/is_test/created_at。`UNIQUE(tenant_id, idempotency_key)`、RLS有効、`REVOKE ALL`後に`service_role`へ`SELECT, INSERT`のみ`GRANT`。更新・削除用APIなし）
  - 追加Edge Function `budil-backups`（`POST /functions/v1/budil-backups`、`GET /functions/v1/budil-backups/latest`。`verify_jwt = true`。既存make-proxyと同じ`createSupabaseContext(request, { auth: "user" })` → active tenant_membership厳密1件 → tenant active確認のパターンを再利用。tenant_idはクライアントから受け取らずサーバー側で確定。content_hashはサーバー側で再計算。idempotency_keyが同一かつ同一hashなら既存snapshotを返し、hash不一致は409。CORSは`https://teruya1229.github.io` / `http://localhost:5500` / `http://127.0.0.1:5500`のみ完全一致許可。payload本文・PII・JWT・API keyはログに出さない）
- **Budil frontend**は「データ管理」画面内の既存バックアップ領域を「ローカルバックアップ」「クラウドバックアップ」に分離。新規`js/budil-cloud.js`が接続先判定（ホスト名固定）・ログイン/ログアウト（既存Supabase Auth、publishable keyのみ・secret/service_role keyは一切保持しない）・`backupNow()`（`DataBackup.exportPayload()`→`validatePayload()`→content hash計算→同一操作内は同一idempotency key→二重押下防止→Edge Functionへ1回POST）・`fetchLatest()`（メタデータのみ表示）を実装。セッショントークンは`sessionStorage`のみに保持し`localStorage`は一切変更しない。自動同期・自動復元・クラウドからの復元・双方向同期は実装していない。既存localStorageキー・ローカルJSONバックアップ/復元・既存業務画面は変更なし
- staging（`bc-platform-staging`）で実通信テスト11項目（未認証401・非許可origin 403・membershipなし403・正常保存・idempotency二重送信で1件・hash不一致409・tenant分離・latestメタデータのみ・payload/PII非ログ・tenant_idクライアント指定不可・is_test=false本番相当データ不存在）を実施し全合格。テストfixture（Auth user A/B/C・tenant A/B・snapshot）は検証完了後に記録済み完全一致IDのみを対象として完全削除・残存なしを確認済み
- localhost（staging接続）でBrowser番頭共通Chrome・Chrome DevTools MCPにより、ログイン・接続先表示・クラウド保存成功・snapshot ID表示・latest取得・同一tick二重クリックでの二重POST防止（1回のみ）・ログイン失敗時のパスワード非ログ・ログアウト時のセッション破棄・PC幅/390px幅とも横スクロールなし・Consoleエラーなし・staging URL以外への通信なしを確認済み
- 新規 `scripts/verify-v4130-cloud-backup-foundation.mjs`（未認証保存不可・JWT検証・membership厳密1件・tenant active・tenant越境不可・RLS/GRANT・frontend直接DB操作なし・service_role/secret keyなし・snapshot更新削除APIなし・idempotency/409・`DataBackup.exportPayload/validatePayload`再利用・localStorageキー不変・自動同期/自動復元なし・二重押下防止・ログ安全性・新規会員登録UIなし・ローカルバックアップ/復元維持・origin固定・既存verify削除緩和なしを検証）
- 既存verify（v4.10-v4.13系、87ファイル）のバージョンassertを`v4.13.0`へ一括更新。現行合格は`node scripts/verify-current.mjs`（88本、省略・除外・緩和なし）
- production（`ai-bantou-dev`）反映はstaging合格後のみ実施する方針。反映時も`budil_snapshots` migrationと`budil-backups` Functionのみを対象とし、make-proxy再deploy・config全体push・secrets変更は行わない。productionへテストデータ・実顧客payloadは作成・送信しない
- 物理スマートフォン実機確認は未完了

## 正式な現行verify環境（v4.12.27）

- **正式環境**: Budil 単独 clone ではなく、親階層に sibling の calendar-sync-worker がある開発環境
- **必須**: ../calendar-sync-worker/run-budil-calendar-export.bat
- **必須**: hub/functions 側の依存関係（googleapis 等）。hub/functions で npm install
- **禁止**: Budil root での npm install
- **現行合格コマンド**: `node scripts/verify-current.mjs`（87本。省略・除外・緩和なし）
- **前提不足時の判定**: 本体不具合ではなく「検証環境不足」。runner 開始時に日本語で停止する

## v4.12.27 実装内容（フォロー：今日やるフォロー 一括「必要無し」「対応済み」）

- 背景: 「今日やるフォロー」には日数が経過して今さらフォローしない案件や元請け案件など、フォロー自体が不要な案件が多数表示されており、1件ずつの個別処理では整理に時間がかかっていた
- 実装（既存保存形式利用、フォロー抽出ロジック・自動送信は変更なし）:
  - `index.html`: 「今日やるフォロー」カードの一覧上部に一括操作欄コンテナ（`#follow-up-today-bulk-bar`）を追加
  - `js/app.js`:
    - 新規状態 `selectedFollowUpBulkIds`（`Set`、`selectedFollowUpTargetId`とは別管理、localStorageへ保存しない）
    - `renderFollowUpListRow()` に `bulkSelect` オプションを追加し、「今日やるフォロー」の各行左側にチェックボックス（`aria-label`に顧客名を含む）を表示。チェックボックスのクリック/change は`stopPropagation`し、既存のカード展開・文面表示ボタンの動作に影響しない
    - `renderFollowUpTodayBulkBar()`：選択件数・全選択・選択解除・「選択分を必要無し」・「選択分を対応済み」を表示。全選択は現在の`buckets.todayAction`（表示中の項目）だけを対象にする。0件選択時は一括処理ボタンを`disabled`にする
    - `renderFollowUpTodayList()`：再描画のたびに、表示から外れたIDを`selectedFollowUpBulkIds`から自動的に除外（表示中の項目だけを選択対象に保つ）
    - `runFollowUpBulkDisposition(disposition)`：確認ダイアログ後、選択された各対象について`FollowUpBrain.resolveBulkFollowUpDisposition()`で次のfollowUp状態を計算し、既存の`Storage.updateWorkOrder` / `Storage.updateRevenueRecord`だけで保存（workOrderId・revenueIdの両方がある場合は両方へ同じ状態を保存）。保存後に`verifyFollowUpBulkSaved()`で該当レコードを再取得し、実際に反映されたものだけを成功として選択解除、失敗したIDは選択状態を残す。成功/失敗を個別に集計し、失敗がある場合は「成功N件／失敗N件」、全件成功時は「N件を必要無しにしました」「N件を対応済みにしました」を表示。処理後は`renderFollowUpView` / `renderDashboard` / `renderExecutiveHome` / `renderMorningExecutiveSections` / `renderDailyActionTasks` / `renderRevenueView`のみ再描画
  - `js/follow-up-brain.js`: 純粋関数 `resolveBulkFollowUpDisposition(followUp, disposition, now)` を追加（Storageへは書き込まない）。
    - `disposition: 'not_needed'` → `thanksStatus`/`reviewStatus`が`pending`、`repeatStatus`が`pending`または`planned`のものだけを`skipped`へ変更。既に`done`のものは`done`のまま、既に`skipped`のものは`skipped`のまま維持。`thanksSentAt` / `reviewRequestedAt`などの既存履歴は変更しない
    - `disposition: 'completed'` → 同条件で`done`へ変更。`thanksStatus`を`done`に変更した場合のみ`thanksSentAt`を、`reviewStatus`を`done`に変更した場合のみ`reviewRequestedAt`を現在時刻に設定（既にdoneだったものは上書きしない）。LINE・口コミ依頼等の自動送信、リピート候補・毎日やることの新規作成は一切行わない
  - `css/style.css`: `.follow-up-bulk-bar` / `.follow-up-bulk-bar-inner` / `.follow-up-bulk-bar-buttons` / `.follow-up-row-with-select` / `.follow-up-bulk-checkbox-label` を追加。一括操作欄は`flex-wrap: wrap`で390pxでも自然に折り返し、チェックボックスは20×20pxでタップしやすいサイズ。共通テーマ・既存の`.btn-primary` / `.btn-secondary` / `.btn-not-needed`の配色は変更なし（「必要無し」は既存`.btn-not-needed`、「対応済み」は既存`.btn-primary`を流用）
  - 既存の個別「お礼LINE文を開く」「口コミ依頼文を開く」「リピート案内文を開く」「今回はスルー」「売上を見る」「フォロー済み / 対応不要」一覧、`saveFollowUpForTarget()` / `markFollowUpDone()`は変更なし。新しいlocalStorageキーは追加していない
- 新規 `scripts/verify-v41227-follow-up-bulk-resolution.mjs`（一括UIの存在、選択状態の分離・非永続化・現在表示中項目への限定、`resolveBulkFollowUpDisposition`の純粋性と状態変換（pending/planned→skipped or done、done/skipped維持、必要時のみ日時設定）、保存後の再取得確認、部分失敗時の集計・トースト文言、自動送信なし、既存個別操作の維持、390px横スクロールなしを検証）
- 既存verify（v4.10-v4.12系、82ファイル）のバージョンassertを`v4.12.27`へ一括更新。現行合格は`node scripts/verify-current.mjs`（87本、省略・除外・緩和なし）
- verify-current 87/87 合格
- ローカル（Browser番頭共通Chrome、Chrome DevTools MCP、localhost別origin専用テストfixture）で一括「必要無し」「対応済み」の実動作を確認。未選択レコードは不変、linked work_order / revenue の followUp 一致、リロード後も保持を確認。PC幅・390px幅ともに表示可、横スクロールなし、Console errorなし
- 公開版 v4.12.27 反映確認済み
- 公開環境で既存スモークテスト用ダミーレコード（`__budil_edit_smoke_temp__` / `rev_ms371at8jn9vx`）が意図せず一時的に skipped 化されたが、pending へ復元済み。実顧客データは変更していないことを確認
- 今後、本番環境の状態変更ボタンで自動化ツールによる confirm キャンセル試験は行わない
- 物理スマートフォン実機確認は未完了

## v4.12.26 修正内容（集客チェック：薄色カード文字色修正）

- 症状: 「集客チェック」画面（`#view-analytics`）の白・薄紫背景カード（今日のページ需要サマリー / 次の打ち手 / 需要ピックアップへの反映 / 需要スコア上位）内の文字が、ダークテーマ用の薄い文字色（`body { color: var(--text) }` / `--text: #e6edf3`）を継承し、白・薄紫背景上でほぼ読めなかった
- 確定した原因: `.analytics-today-conclusion`（背景`#eef2ff`）、`.analytics-summary-item`の`strong`、`.analytics-top-card` / `.analytics-action-card` / `.analytics-pickup-card`（背景`#fff`）のいずれも文字色が明示されておらず、`body`のダークテーマ用文字色を継承していた。`.analytics-action-card`内の`.btn-secondary`もダーク背景用の透明背景・薄い border を継承していた。加えて`.analytics-summary-priority`（下部の優先判断文）は他の項目のような専用の薄色背景を持たず、親の`.card`のダーク背景に直接乗っていたため、既存の`#334155`（薄背景向けの暗色）指定だけでは逆にダーク背景上で低コントラストになり読みにくい状態だった
- 修正（CSSのみ、`#view-analytics`配下に限定、`body`・共通`.card`・共通`.btn-secondary`は変更なし）:
  - `css/style.css` に `#view-analytics` 限定のスコープ付きルールを追加し、`.analytics-today-conclusion`（`#111827`）、`.analytics-summary-item strong`（`#111827`）、`.analytics-top-card` / `.analytics-action-card` / `.analytics-pickup-card`とその`strong`（`#111827`）・`p`・`.analytics-meta`（`#334155`）に明示的な文字色を指定
  - `.analytics-summary-priority`はダーク背景に直接乗っているため、文字色（`#334155`）だけでなく専用の薄色背景（`#eef2ff`、border `#c7d2fe`）も追加し、他の項目と同様の「薄色カード」として読める状態にした
  - `.analytics-action-card .btn-secondary`に明示的な文字色（`#1e293b`）・背景（`#fff`）・border（`#94a3b8`）を指定し、hover・disabled状態も文字が消えないよう明示（opacityのみでの対応はしていない）
  - 集客データの計算・保存・並び順・ボタン処理・広告判断ロジックは変更なし（`js/app.js` / `js/analytics-brain.js`のロジック変更なし）
- 新規 `scripts/verify-v41226-analytics-light-card-contrast.mjs`（修正が`#view-analytics`配下に限定されていること、対象カードに明示的な暗色文字・薄色背景が指定されていること、`body`・共通`.card`・共通`.btn-secondary`が未変更であること、集客データ計算・並び順・ボタン処理が未変更であることを検証）
- 既存verify（v4.10-v4.12系）のバージョンassertを`v4.12.26`へ更新。現行合格は`node scripts/verify-current.mjs`（86本、省略・除外・緩和なし）
- ローカル（Browser番頭共通Chrome、Chrome DevTools MCP、localhost別origin）で確認。実アプリのローカル起動画面はデータ未投入のため空表示だったため、`js/app.js`が実際に出力するのと同じDOM構造・CSSクラスを持つ検証用の静的HTML（アプリ本体・localStorage・実データには一切触れていない、確認後に削除）を`css/style.css`に読み込ませて表示確認。今日の結論・件数サマリー・優先判断文・次の打ち手・需要スコア上位・需要ピックアップの全ブロックがPC幅・390px幅ともに読める、横スクロールなし、Consoleエラーなしを確認。データ変更は行っていない
- 実機スマートフォンでの表示確認は未完了

## v4.12.25 修正内容（作業予定削除の安全バックアップ容量超過対策）

- 症状: 公開v4.12.24で「Budilから予定を削除」を実行すると「保存に失敗したため、作業予定を削除できませんでした...」のアラートが表示され、予定が削除されない（v4.12.24で追加した例外捕捉自体は正常動作。保存失敗そのものが未解消）
- 実データ診断（公開URL、Browser番頭共通Chrome、キー名・概算バイト数のみ確認・内容は見ない）:
  - localStorage全体は約870KB（`budil_work_orders`が約840KBで大半を占める）
  - `budil_work_orders`は11件、平均約76KB/件。うち`candidateMeta`フィールド1つで全体の98.5%（約827KB）を占める
  - `budil_safety_backups`は現時点で1件・約837バイトのみ（無関係な売上削除時のもの）。`budil_operation_logs`にも`delete_work_order`関連ログは0件で、このブラウザプロファイル上では実際の失敗時の例外名・メッセージを再現できなかった
  - 上記より、実データを変更せずに実際の例外名を確定することはできなかったため、確定原因として断定せず、localhost別originの再現データで容量上限を模擬して構造的欠陥を検証した
- コードレビューで確認した実際の欠陥: `Storage.deleteWorkOrder()`の削除前安全バックアップが、削除対象1件だけでなく`beforeWorkOrders`（作業予定一覧全体）を毎回複製して`budil_safety_backups`へ追加していた。`candidateMeta`のように1件が大きいレコード構成では、削除操作を繰り返すたびに大きな複製が`SAFETY_BACKUP_LIMIT`（30件）まで積み重なり得る構造で、origin全体のlocalStorage容量を圧迫し得ることを確認した
- 修正（最小差分）:
  - `js/storage.js` `deleteWorkOrder()`: 削除前安全バックアップのdataを「作業予定一覧全体の複製」から「削除対象1件＋元の配列位置（index）」だけの最小情報に変更（他の予定の情報は含まれない。削除対象1件の復元に必要な情報は保持）
  - `js/storage.js` `saveSafetyBackups()`: 保存が失敗した場合、新しいバックアップを保持したまま最も古いバックアップから1件ずつ外して再試行するよう変更（SAFETY_BACKUP_LIMIT=30の方針は維持、全件を一度に削除しない）。新しいバックアップ1件だけでも保存できない場合は例外を再送出し、呼び出し元（`deleteWorkOrder`）の既存の`save_failed`処理で作業予定を削除せず失敗を明示する（v4.12.24で導入済みのtry/catch構造を活用、追加のUI変更なし）
  - 売上確定済み予定の削除禁止（revenue_locked）、Googleカレンダー削除なし、再取込による再表示の既存仕様、localStorageキー・SAFETY_BACKUP_LIMIT方針は変更なし
- 新規 `scripts/verify-v41225-work-order-delete-storage-capacity.mjs`（安全バックアップの単一予定化・容量超過時の最小限整理・単一バックアップも保存不可時の失敗表示・部分更新防止・売上確定ロック・関連解除の非削除を検証）
- 既存verify（v4.10-v4.12系）のバージョンassertを`v4.12.25`へ更新。現行合格は`node scripts/verify-current.mjs`（85本、省略・除外・緩和なし）
- ローカル（localhost、テストデータのみ、容量逼迫を模擬）で実際の削除操作を実行し、対象1件のみ削除・コンパクトな安全バックアップ作成・残す予定の維持・Consoleエラーなしを確認
- 公開環境での実データ削除確認は未実施。実機スマートフォン確認も未完了

## v4.12.24 修正内容（「Budilから予定を削除」の例外安全化）

- 症状: 作業予定を編集状態で開いた際の赤い「Budilから予定を削除」ボタンが、環境によっては押しても反応がないように見える
- 非破壊診断（公開URL v4.12.23、Browser番頭共通Chrome）: `confirm()`確認ダイアログはクリックで正しく発火（切り分けA「確認ダイアログが出ない」は否定）。Consoleエラーなし
- ローカル診断（localhost、テスト予定2件・isTest付き）: 通常データでは確認→削除→一覧再描画→フォーム解除→成功トースト表示までConsoleエラーなく完走することを確認。実データ環境固有の状態は再現できていない
- コードレビューで確定した実際の欠陥: `Storage.deleteWorkOrder()`内の複数回のlocalStorage書き込み（安全バックアップ・受付/経費/タスクの解除・本体保存）に例外処理がなく、`js/app.js`の`deleteWorkOrderFromForm()`も`Storage.deleteWorkOrder()`呼び出しをtry/catchで囲んでいなかった。書き込み例外（容量超過等）が発生すると、無反応に見えるまま失敗し、かつ本体削除より前に関連データの解除保存が先行していたため「関連データだけ解除され、本体の作業予定は消えない」部分更新が起こり得る構造だった
- 修正（最小差分）:
  - `js/storage.js` `deleteWorkOrder()`: 安全バックアップ＋本体保存（`saveWorkOrders`）を最初にtry/catchで実行し、失敗時は何も変更せず`{ ok:false, error:'save_failed' }`を返す。受付・経費・タスクの解除は本体削除が確定した後に個別try/catchで実行し、失敗しても本体削除の成功を取り消さない（`unlinkErrors`に記録するのみ）
  - `js/app.js` `deleteWorkOrderFromForm()`: `Storage.deleteWorkOrder(id)`呼び出しをtry/catchで囲み、例外時・`save_failed`時に「保存に失敗したため、作業予定を削除できませんでした」を明示。保存失敗時に「削除しました」を表示しない
  - 売上確定済み予定の削除禁止（revenue_locked）、Googleカレンダー削除なし、再取込による再表示の既存仕様、localStorageキーは変更なし
- 新規 `scripts/verify-v41224-work-order-delete-ui.mjs`（QuotaExceededError相当の書込み失敗を模擬し、本体保存失敗時の無変更・部分更新防止・利用者通知を検証）
- 既存verify（v4.10-v4.12系）のバージョンassertを`v4.12.24`へ更新。現行合格は`node scripts/verify-current.mjs`（84本、省略・除外・緩和なし）
- ローカル（localhost、テストデータのみ）で実際の削除操作（確認→OK→削除）を実行し、対象1件のみ削除・残す予定は維持・フォーム解除・成功トースト表示・Consoleエラーなしを確認
- 公開環境での実データ削除確認は未実施（確認ダイアログはキャンセルのみ）。実機スマートフォン確認も未完了

## v4.12.23 実装内容（集客チェック：MI.BCS法人LP独立表示）

- 対象: 「集客チェック」の取得後の集客サマリーに、MI.BCS法人LP（https://teruya1229.github.io/mi-bcs/）専用の独立カードを追加
- 事前診断（保存なしdiag）で確認した実データ：
  - GA4ページ別レポートには既に `/mi-bcs/`（views/activeUsers/eventCount）が存在（既存GA4プロパティ内の同一ページ別レポートに反映されていた）
  - LINE/電話イベントはページ別内訳をBrowser番頭が保持しない仕様（`eventDetails.categories.line/phone.pagePath` は常にnull）。追加ナビゲーションはcollect_ga4の75秒タイムアウトに抵触するリスクがあるため見送り
  - Search Console `pages` は `page`（完全URL）フィールドで、直近24時間に `/mi-bcs/` の行は未確認（取得件数は上限未満で取得漏れの疑いなし）
  - 上記診断により **Browser番頭（marketing_local_api.py）は無変更** で実装
- `js/analytics-brain.js`: `AnalyticsBrain.isCorporateLpIdentifier`を新設（page_type=mi_bcs_lp、またはcanonical pathname=/mi-bcs/の完全一致のみ）。`filterActive`で法人LPを除外し、家庭向け需要判断（topDemand/highBounce/todayConclusion等）へ混ぜない
- `js/app.js`:
  - `buildCorporateLpMetrics`: GA4ページ別レコード・Search Consoleページ別レコードを法人LP識別子でフィルタし、法人PV・SC表示回数/クリック数/CTR/加重平均掲載順位を集計
  - LINE・電話・問い合わせ合計はページ別内訳が確立できないため常に「未確認」（推測配分・全体値流用・0への変換をしない）
  - メールCTAはcta_typeがLP別に保持されていないため非表示
  - `renderKpiTopPages` / `buildMarketingInsights` / `renderMarketingOperationalSummary`のGA4ページ需要から法人LPを除外し、家庭向け上位・次に見るべきページ・CTAが弱いページ判定へ混ざらないようにした
  - GA4計測開始注記（06d186e、2026-08-02 21:13:18 JST公開反映）を明記し、確実に前と判断できる期間だけ「計測開始前」を使用
- `css/style.css`: `.corporate-lp-card`等、法人LPカード専用の最小スタイルを追加（既存レイアウト・表示順は変更なし）
- 既存localStorageキー・保存構造・売上/予定/受付系は変更なし。保存済み法人GA4レコードも削除していない（表示・集計対象を分けるだけ）
- 新規 `scripts/verify-v41223-mi-bcs-corporate-lp.mjs`
- 現行合格は引き続き `node scripts/verify-current.mjs`（83本）
- 実装commit `e951443` push・公開確認後、法人LPに一致するSearch Console行が0件の期間でCTR・平均掲載順位が「0%」「0」と表示される不具合を公開URLの実確認で発見
  - `corporateLpMetricValue`がstatus='ok'のnull値（算出元データなしのctr/position）をkpiMetricValueへそのまま渡し、`Number(null)=0`で丸め込まれていたのが原因
  - hotfix `67661d4` で、status='ok'かつvalueがnull/undefinedの場合は「データなし」を返すよう修正（impressions/clicksなど実際の0は「0」のまま維持）。verify-v41223へ該当ケースの検証を追加（現行83本、緩和なし）
  - 公開URL hard reload再確認でCTR・平均掲載順位が「データなし」表示に修正されたことを確認
- 実機スマートフォン確認は未完了

## v4.12.22 hotfix：SC平均掲載順位に直近24時間を明記（2026-08-02）

- バージョン番号・index.html cache buster・CSSは変更なし（v4.12.22のまま）
- 表示ラベルのみ変更。Search Console取得・集計・保存処理は変更なし
- KPI補足行: `SC平均掲載順位（補足）` → `SC平均掲載順位（直近24時間・補足）`
- 取得後の集客サマリー: `SC平均掲載順位` → `SC平均掲載順位（直近24時間・補足）`
- Search Console詳細の「対象期間：直近24時間」・表示回数・クリック数・詳細欄の平均掲載順位ラベルは維持
- 新規 `scripts/verify-v41222-sc-avg-position-24h-label.mjs`
- 実装commit: `cad488f` / verify-current 82本合格 / 公開URL `?v=cad488f` で hard reload 確認済み
- 実機スマートフォン確認は未完了

## v4.12.22 hotfix：GA4ページ canonical path 集約（2026-08-02）

- バージョン番号・index.html cache buster・CSSは変更なし（v4.12.22のまま）
- 保存済みレコードは変更せず、読み込み・集計・表示レイヤーのみ
- `AnalyticsBrain.normalizePagePath` / `resolveCanonicalPagePath` / `aggregatePageRecordsByCanonicalPath` を追加
- 同一 date + canonical path を1行に合算（query/hash/末尾スラッシュ差・旧新タイトル差を吸収）
- 適用: `getAnalyticsContext` / `renderKpiTopPages` / `buildMarketingInsights` / `renderMarketingOperationalSummary` / `renderAnalyticsRecordsList`
- 新規 `scripts/verify-v41222-ga4-canonical-page-path.mjs`
- 実装commit: `39e989c` / verify-current 81本合格 / 公開URL `?v=39e989c` で hard reload 確認済み
- 実機スマートフォン確認は未完了

## v4.12.22 実装内容（スマホ実用化）

- 表示バージョンを v4.12.22 に更新
- index.html の主要 JS/CSS cache buster を v4.12.22 に統一
- 旧≤768pxの60pxアイコンレールを廃止し、ドロワー型モバイルメニューへ変更（既存ナビ項目は維持）
- モバイル時: 入力16px以上、主要ボタン44px以上、フォーム1列、テーブルは内側横スクロール
- safe-area（viewport-fit=cover）を考慮
- PC表示のサイドバー幅・情報量は維持
- 業務ロジック・localStorageキー・保存形式は変更なし
- 新規 verify-v41222-mobile-practical.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- 公開URLで v4.12.22 確認済み（375/390/430/PC・ドロワーナビ・body横スクロールなし）

## v4.12.21 実装内容（集客チェック表示：JST統一・件数ラベル明確化）

- 表示バージョンを v4.12.21 に更新
- index.html の主要 JS/CSS cache buster を v4.12.21 に統一
- 9時間差の最初の発生箇所: アクセスKPIの取得日時が `importedAt`（UTC `Z`）を `.slice(0,16).replace('T',' ')` で壁時計表示していた
- Browser番頭 `now_iso()` は初回から `datetime.now(JST).isoformat`（`+09:00`）。Browser番頭は変更なし
- 取得日時表示を `formatMarketingDateTime`（Asia/Tokyo）へ統一。単純+9時間加算なし
- 「保存データ行数」→「今回取得したデータ行数」（ads+GA4+SC queries+SC pages）
- 「保存前→保存後」→「保存済みレコード合計：保存前→保存後」（広告実績+解析レコード+スナップショット）
- 新規 verify-v41221-marketing-display-timezone-counts.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- 公開URLで v4.12.21 確認済み（取得日時JST統一・件数ラベル・同日upsert・375px横スクロールなし）

## v4.12.20 実装内容（集客チェック1ボタン取得の自動起動修正）

- 表示バージョンを v4.12.20 に更新
- index.html の主要 JS/CSS cache buster を v4.12.20 に統一
- `/health` の `cdpReady=false` だけで取得終了しないよう変更
- health接続を最大45秒再試行。Browser停止時はcollect側のREADY保証へ進む
- 集客API稼働 / API自動起動設定 / Browser番頭状態 / CDP / Browser自動起動設定を分離表示
- 失敗時は保存済みデータを消さず、「前回取得値」と失敗理由を表示
- 新規 verify-v41220-marketing-auto-start.mjs 追加
- Browser番頭側: collect共通READY保証（status→必要時のみ start→最大30秒待機）と構造化エラー
- 現行合格は引き続き `node scripts/verify-current.mjs`

## v4.12.19 実装内容（全売上編集ボタン復旧）

- 表示バージョンを v4.12.19 に更新
- index.html の主要 JS/CSS cache buster を v4.12.19 に統一
- 根本原因: 売上編集フォームが閉じた `<details id="revenue-manual-input-details">` 内にあり、`openRevenueEdit` が開いていなかった
- 修正: 既存 `openRevenueEdit` で売上画面へ遷移し、details を開いて既存値を投入、同一売上IDを更新
- 確定済み・入金済みも編集可。関連ID維持。新規画面・新モーダルなし
- 新規 verify-v41219-revenue-edit-all-entries.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`

## v4.12.18 実装内容（集客KPI 12/15 実用化）

- 表示バージョンを v4.12.18 に更新
- index.html の主要 JS/CSS cache buster を v4.12.18 に統一
- GA4追加3指標：新規ユーザー（newUsers）／セッション（sessions）／自然検索流入セッション（sessionDefaultChannelGrouping=Organic Search）
- 既存イベント写像：LINE／電話／予約フォーム（cta_click+air_reserve）／問い合わせ導線合計
- metricStatus（ok / not_connected / error / unknown）をsnapshotへ追加。GBP3項目は未接続
- KPI取得数と保存データ行数を分離表示。SC平均掲載順位は補足表示（15項目外）
- データ対象期間（GA4ページ／GA4イベント／SC／広告）と取得日時を区別表示
- 新規 verify-v41218-marketing-kpi-12-of-15.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- 12/15でも全面完成・完全合格とは扱わない（GBP未接続3項目あり）

## v4.12.17 実装内容（集客チェック1ボタン取得）

- 表示バージョンを v4.12.17 に更新
- index.html の主要 JS/CSS cache buster を v4.12.17 に統一
- 集客チェックに「集客データを取得して保存」1ボタンを追加（Browser番頭ローカルAPI連携）
- Google広告・GA4・Search Consoleを取得（対象キャンペーンは完全一致照合）
- Google広告検索語句、GA4 CTA・LINE・予約・電話クリック内訳を表示
- 同日再取得は upsert（重複防止）。0 / 未取得 / 失敗を分離表示
- 集客APIのログオン時自動起動状態と API READY を表示
- スマホ表示・コントラスト改善。手動取込は非常用として維持
- 新規 verify-v41217-marketing-one-button.mjs 追加
- 現行合格は引き続き 
ode scripts/verify-current.mjs

## v4.12.16 実装内容（広告番頭連携・最短MVP）

- 表示バージョンを v4.12.16 に更新
- index.html の主要 JS/CSS cache buster を v4.12.16 に統一
- 集客チェック内に「広告番頭連携」を追加（左メニュー新規追加なし）
- クリップボード取込・JSONファイル取込・保存前プレビュー
- recordId による重複防止・明示更新
- 今月の広告集計（JST基準の月次判定）
- 保存先は `budil_ad_performance`（売上・利益・GA4・解析履歴とは分離）
- バックアップ・復元キーに `budil_ad_performance` を追加
- 現行合格は引き続き `node scripts/verify-current.mjs`

## v4.12.15 実装内容（Googleカレンダー更新1ボタン化・Budil接続）

- 表示バージョンを v4.12.15 に更新
- index.html の主要 JS/CSS cache buster を v4.12.15 に統一
- 既存 `#btn-calendar-export-latest` を「Googleカレンダーを更新」として配線
- 固定API `http://127.0.0.1:43821` の `/health` → `/sync` で取得
- レスポンス payload を既存 `parseBudilCalendarEventsJson` へ渡し、既存重複判定のうえ非重複のみ自動保存
- 保存判定は `commitSavableCalendarCandidates` に共通化し、手動「すべて保存」も同経路を再利用（複製しない）
- 取得件数／新規／重複／対象外／最終取得日時を表示。失敗時は既存データを変更しない
- 手動JSON取込は非常用として維持
- worker loopback APIを正本とし、Google Calendarは読取専用
- worker自動起動: Windowsタスク `Budil Calendar Local API`（現在ユーザーのログオン時、`127.0.0.1:43821` 限定）。登録/解除は worker の `scripts/register-budil-calendar-local-api-task.ps1` / `unregister-...`。失敗時は `start-budil-calendar-local-api.bat` を手動起動
- Browser番頭自動起動: Windowsタスク `Browser Bantou Canonical Chrome`（ログオン時、正本profile / CDP `127.0.0.1:9222`）。集客API READYの前提。登録は browser-bantou の `scripts/register-browser-bantou-at-logon-task.ps1`
- PC再起動後の最終確認（公開Budilの「Googleカレンダーを更新」／集客1ボタン）はユーザー操作待ち
- 新規 verify-v41215-calendar-local-api-one-button.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`

## v4.12.14 実装内容（作業予定削除 + 売上確定入金日自動入力）

- 表示バージョンを v4.12.14 に更新
- index.html の主要 JS/CSS cache buster を v4.12.14 に統一
- 作業予定編集に「Budilから予定を削除」を追加（Budil内のみ。Googleカレンダーは削除しない）
- 「クリア」を新規「入力をクリア」／編集中「編集をやめる」に明確化（Storageは変更しない）
- 売上確定済み予定（`actualRevenueId` または売上の `sourceWorkOrderId`/`workOrderId` 参照）は削除禁止
- 受付・経費・毎日やることは削除せず、対象予定ID参照だけ安全解除
- 売上確定モーダル：入金待ちは作業日の翌月末、入金済みは操作日の今日を自動入力（手入力可）
- 保存時は `expectedPaymentDate` / `paidDate` 等の正規フィールドへ反映
- PaymentBrain の他画面向け支払サイクル・利益率・localStorageキー・Calendar正本・AI番頭・月次実績は変更なし
- 新規 verify-v41214-work-order-delete-payment-date.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- verify-current 73/73 合格
- 正式合格: commit `2bbf0a674f21db057ebeb15d11e34f76d5e6af4f` / main push 済み / 公開URLで v4.12.14 確認済み

## v4.12.13 実装内容（操作フィードバックの明確化）

- 表示バージョンを v4.12.13 に更新
- index.html の主要 JS/CSS cache buster を v4.12.13 に統一
- フォロー一覧上段の重複「文面コピー／済みにする」（`data-follow-row-copy` / `data-follow-row-mark`）を削除
- 行操作は「お礼LINE文を開く／口コミ依頼文を開く／リピート案内文を開く／売上を見る」に整理し、開くとカード内文面へスクロール
- カード内・文面プレビューのコピー／完了文言と成功toastを対象別に明記
- 経営ホームのフォローコピー成功表示を対象別に具体化（内容・配置・自動送信なしは変更なし）
- 需要ピックアップ / カレンダー候補 / 受付の状態変更に成功toastを追加。カレンダー候補の「このまま保持」を「今回は取り込まない」に改名
- 利益率正本・localStorageキー・Googleカレンダー正本フロー・フォロー保存仕様は変更なし
- verify-v41113 を新仕様へ更新、新規 verify-v41213-operational-action-feedback.mjs を追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- verify-current 72/72 合格
- 正式合格: commit `f3847f70be913cd9fdd2aa5a473bfe0c02f77fe5` / main push 済み / 公開URLで v4.12.13 確認済み
- 最終修正: フォロー画面の旧説明「済みにする」を実際の操作名へ整合（index.html 説明文のみ / バージョン据え置き）
- 最終修正commit: `a725f010ecc3779fcc0bae9777e98970cd1b0054` / verify-current 72/72 / main push 済み

## v4.12.12 実装内容（売上一覧の単独依頼元ボタン廃止）

- 表示バージョンを v4.12.12 に更新
- index.html の主要 JS/CSS cache buster を v4.12.12 に統一
- 売上一覧行の単独「依頼元」ボタン（`data-revenue-check-source` / `openRevenueSourceCheck`）を削除
- 依頼元の確認・変更は従来どおり「編集」→ `revenue-source` で行う一本化
- 編集・削除・入金予定／入金済み／請求書／フォロー等の既存行操作は維持
- 利益率・`record.source`・localStorageキー・売上確定フロー・他画面は変更なし
- 新規 verify-v41212-remove-revenue-source-row-action.mjs 追加
- verify-v4118 の旧「依頼元ボタン必須」assert を削除後仕様へ更新
- 現行合格は引き続き `node scripts/verify-current.mjs`
- verify-current 71/71 合格
- 正式合格: commit `a287b7da306b304abdeba419da4389e0db0e9e36` / main push 済み / 公開URLで v4.12.12 確認済み

## v4.12.11 実装内容（利益管理の対象月選択）

- 表示バージョンを v4.12.11 に更新
- index.html の主要 JS/CSS cache buster を v4.12.11 に統一
- 利益管理に対象月（`input type="month"`）と「今月に戻す」を追加
- 対象月は画面表示中の JS 状態のみ（localStorage / URL / 設定へ保存しない。再読込で当月）
- 当月・過去月・未来月で売上・経費・作業予定・予定売上・月次整合を同じ monthKey に揃える
- 過去月は予定売上を合計に混ぜない。月次実績ありはサマリー優先・詳細は明細のみ
- 未来月は予定確認用。月次実績未入力を締め警告・差額追加導線にしない
- 経営ホーム等の他画面は当月固定のまま
- 利益率・localStorageキー・Googleカレンダー正本は変更なし
- 新規 verify-v41211-profit-target-month.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- 正式合格: 本体commit `d4833397396023482e9cb0bc6df5f5156c6eabff` / 記録commit `bdd4eaa78dc2ac0e0261c7ef4f9259179b816616` / verify-current 70/70 / 公開URLで v4.12.11 確認済み / main push 済み

## v4.12.10 実装内容（利益管理の依頼元別表示整合）

- 表示バージョンを v4.12.10 に更新
- index.html の主要 JS/CSS cache buster を v4.12.10 に統一
- 利益管理の依頼元別「売上行」表示分類を `RevenueSummaryBrain.getRevenueSource()` と一致（`ProfitBrain.resolveRevenueSourceLabel`）
- 経費 vendor/memo の振り分けは既存 `normalizeSource()` を維持
- 利益率・粗利額・判定ロジック・保存値は変更なし（表示グループのみ）
- Google広告 / 直受け / くらしのマーケットの既存コメント判定を維持
- 新規 verify-v41210-profit-source-display-alignment.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- 正式合格: commit `a233a2afa72339591b72604e9762ece349e4900f` / main push 済み

## v4.12.9 実装内容（依頼元分析表示と利益計算の整合）

- 表示バージョンを v4.12.9 に更新
- index.html の主要 JS/CSS cache buster を v4.12.9 に統一
- `RevenueSummaryBrain.SOURCE_ALIASES` / `getRevenueSource()` の表示分類のみ修正（100%経路を「その他」に潰さない）
- Google系は記録されている元の依頼元名を分析表示で維持
- 未設定・不明・判定不能は「不明」、その他は「その他」のまま
- 利益計算の正本は `RevenueBrain.getSourceProfitRate()` のまま（率・正規化・grossMarginRate 変更なし）
- `record.source` / localStorageキー / 既存レコードは変更なし
- 新規 verify-v4129-source-analysis-alignment.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`（68/68）
- 正式合格: commit `f10eaa79d68a71b06e94e76670cf983a61824e20` / main push 済み / 公開URLで v4.12.9 確認済み

## v4.12.8 実装内容（対象外候補の手動追加）

- 表示バージョンを v4.12.8 に更新
- index.html の主要 JS/CSS cache buster を v4.12.8 に統一（calendar-candidate-brain.js も v4.12.8 に更新）
- 対象外判定を hard（キャンセル等）/ soft（見積・休み等）に整理
- 金額・確定Status・業務依頼元・作業台数・作業系キーワードがある予定は soft 理由だけでは自動保存候補に残す
- 対象外カードに「この予定を作業予定に追加」ボタンを追加（売上確定には入れない）
- 「作業予定として保存されます」と「保存対象外」の矛盾表示を解消
- 手動追加は candidateMeta.importOverride / calendarImportDecision に記録（新localStorageキーなし）
- 二重保存は既存 duplicate 判定で防止
- Googleカレンダー正本フロー・v4.12.3〜v4.12.7 維持
- 新規 verify-v4128-calendar-excluded-manual-include.mjs 追加
- 現行合格は引き続き `node scripts/verify-current.mjs`
- 現行verify再現性: `verify-current.mjs` 開始時に sibling worker / hub/functions 依存の前提チェックを追加（本体機能変更なし）

## v4.12.7 実装内容（verify整理）

- **本体機能追加なし**（verify整理・現行/legacy分類のみ）
- 表示バージョンを v4.12.7 に更新
- index.html の主要 JS/CSS cache buster を v4.12.7 に統一（calendar-candidate-brain.js は v4.11.1 のまま維持）
- 現行合格判定用 current verify chain `scripts/verify-current.mjs` を追加（v4.10.0〜v4.10.42 + v4.11.x + v4.12.0〜v4.12.7）
- legacy参考用 legacy verify `scripts/verify-legacy-reference.mjs` を追加（v4.8/v4.9系 + 補助verify。現行合否には含めない）
- 新規 `scripts/verify-v4127-verify-chain-cleanup.mjs` 追加
- `verify-calendar-past-recovery.mjs`：検索対象を js/ と index.html に限定（.cursor/rules 誤検知を解消）
- `verify-reception-actions.mjs`：sandbox に revenue-brain.js を読み込み（openRevenue 期待値の誤失敗を解消）
- v4.12.6 支払方法/入金サイクル・v4.12.5 くらし支払・v4.12.4 顧客メモ・v4.12.3 予定取り込みは維持
- localStorageキー変更なし

### verify分類（v4.12.7）

| 分類 | 内容 | 実行コマンド |
|------|------|-------------|
| **A. current** | 現行v4.12.7で必ず通す verify（v4.10〜v4.12系 66本 + runner） | `node scripts/verify-current.mjs` |
| **B. versioned-current** | 上記に含まれる版別仕様維持 verify（削除せず current チェーン内で維持） | 同上 |
| **C. legacy-reference** | v4.8/v4.9 旧前提参考 verify（37本 + 補助3本）。現行合否に含めない | `node scripts/verify-legacy-reference.mjs` |
| **D. broken-legacy（解消済）** | 作業前HEADでも失敗していた verify-reception-actions / verify-calendar-past-recovery。修正済み・legacy 参考実行に移動 | legacy runner 参照 |
| **E. needs-decision** | なし（本体仕様判断が必要な verify は今回未検出） | — |

**現行合格判定コマンド**: `node scripts/verify-current.mjs`

## v4.12.6 実装内容（タッチ決済・入金サイクル表示）

- 表示バージョンを v4.12.6 に更新
- index.html の主要 JS/CSS cache buster を v4.12.6 に統一（calendar-candidate-brain.js は v4.11.1 のまま維持）
- 支払方法に「カード：タッチ決済」（card_touch）を追加（既存 touch_payment・くらし支払方法は維持）
- 支払方法ごとの入金サイクル表示を追加（getPaymentCycleLabel / getPaymentCycleNote）
- 売上確定モーダル・売上手入力/編集フォームの支払方法select直下に入金サイクルを表示
- 売上一覧・入金予定・月次締めで支払方法と入金サイクルを表示
- カード：タッチ決済は5日払い表示のみ（自動入金済みにしない）
- v4.12.5 くらし支払方法・v4.12.4 顧客メモ・v4.12.3 予定取り込み・コープ/ヤマダ月次請求は維持
- localStorageキー変更なし
- 新規 verify-v4126-touch-card-payment-cycle.mjs 追加

## v4.12.5 実装内容（くらし支払方法追加）

- 表示バージョンを v4.12.5 に更新
- index.html の主要 JS/CSS cache buster を v4.12.5 に統一（calendar-candidate-brain.js は v4.11.1 のまま維持）
- 支払方法に「くらしのマーケット：オンラインカード決済」「くらしのマーケット：後払い」を追加（既存支払方法は維持）
- 売上確定モーダル・売上手入力/編集フォームで選択可能
- 売上一覧・入金予定で支払方法を区別表示（後払いは月末締め・翌月末入金の注意文）
- 入金予定にくらし後払い注意カードを追加（コープ/ヤマダ月次請求とは別枠）
- 月次締めチェックリスト・詳細にくらし後払い確認を追加
- RevenueBrain に支払方法判定関数を追加（依頼元別利益計算は v4.11.5 のまま維持）
- localStorageキー変更なし・既存データの paymentMethod 未設定でも壊れない
- v4.12.4 顧客メモクイック編集・v4.12.3 予定取り込み導線は維持
- 新規 verify-v4125-curama-payment-methods.mjs 追加

## v4.12.4 実装内容（顧客メモクイック編集）

- 表示バージョンを v4.12.4 に更新
- index.html の主要 JS/CSS cache buster を v4.12.4 に統一（calendar-candidate-brain.js は v4.11.1 のまま維持）
- 既存画面から営業先/顧客レコードの顧客タイプ大分類・小分類・顧客メモをすぐ編集できる共通モーダル「顧客メモ編集」を追加
- フォロー画面・売上管理売上一覧・受付一覧/詳細・作業予定に「顧客メモ編集」導線を追加
- 保存先は営業先/顧客レコードのみ（customerTypeMajor / customerTypeMinor / customerMemo）。売上明細・受付・作業予定へ重複保存しない
- 営業先未紐づき時はボタン非表示または保存不可メッセージ（新規営業先は勝手に作らない）
- v4.12.1 売上確定モーダル・営業先編集フォームの顧客資産メモ入力は維持
- v4.12.3 予定取り込み 更新→取り込み導線は維持
- 新CRM画面・顧客分析・自動判定AIは追加しない
- 新規 verify-v4124-customer-memo-quick-edit.mjs 追加

## v4.12.3 実装内容（予定取り込み 更新→取り込み導線）

- 表示バージョンを v4.12.3 に更新
- index.html の主要 JS/CSS cache buster を v4.12.3 に統一（calendar-candidate-brain.js は v4.11.1 のまま維持）
- 予定取り込み画面に「最新予定を書き出す → JSONを取り込む → 作業予定に保存」の3ステップ導線を追加
- ローカルAPIがないため、書き出しボタンは手動実行案内（bat/jsonパス表示・コピー）に接続（bat直接実行なし）
- ファイル選択後にファイル名・更新日時（File.lastModified）・件数・対象期間を表示
- 6時間/24時間以上古いJSONの注意表示（取り込みは止めない）
- Googleカレンダー正本フロー・確定売上非反映の文言を維持
- 既存のJSON取り込み・作業予定保存フローは維持
- 新規 verify-v4123-calendar-export-import-workflow.mjs 追加

## v4.12.1 実装内容（顧客資産メモ最小移植）

- 表示バージョンを v4.12.1 に更新
- index.html の主要 JS/CSS cache buster を v4.12.1 に統一（calendar-candidate-brain.js は v4.11.1 のまま維持）
- 営業先/顧客編集フォームに「顧客資産メモ」セクション追加（顧客タイプ大分類・小分類・顧客メモ）
- 売上確定モーダルに「顧客資産メモ（今のうちに記録）」を追加し、営業先レコードへ保存
- 受付一覧/詳細・フォロー・作業予定で顧客タイプ/メモを参照表示
- 家メモ/エアコンメモ等の別フィールドは追加しない
- CRM画面・顧客分析・自動分類AI・スコアリングは追加しない
- localStorageキー変更なし
- v4.12.0 実務導線・v4.11.5〜v4.11.15 仕様は維持
- 新規 verify-v4121-customer-asset-memo.mjs 追加

## v4.12.0 実装内容（実運用リハーサル点検版）

- 表示バージョンを v4.12.0 に更新
- index.html の主要 JS/CSS cache buster を v4.12.0 に統一（calendar-candidate-brain.js は v4.11.1 のまま維持）
- 受付→Googleカレンダー→作業予定→売上確定→入金確認→フォロー→月次締めの実務導線を横断点検
- 明確な導線切れ・表記ズレ・空src・cache buster漏れは最小修正方針（今回は calendar-candidate cache buster 維持のみ）
- v4.11.5〜v4.11.15 の実務導線・画面順・計算仕様は維持
- 新機能・自動化・localStorageキー変更なし
- 新規 verify-v4120-operational-workflow-rehearsal.mjs 追加

## v4.11.15 実装内容（v4.11系横断点検・安定化）

- 表示バージョンを v4.11.15 に更新
- index.html の主要 JS/CSS cache buster を v4.11.15 に統一
- 請求書プレビューの印影画像で sealImage 未設定時の空 src を除去（app.js）
- work-order-brain の「見込み売上」表記を「予定売上」へ修正
- 利益管理の「支出一覧」見出しを「経費一覧」へ修正（NG表記「支出」回避）
- v4.11.5〜v4.11.14 の実務導線・画面順・計算仕様は維持
- 新機能・自動化・localStorageキー変更なし
- 新規 verify-v41115-cross-screen-workflow-stability.mjs 追加

## v4.11.14 実装内容（月次締め画面の月末チェックリスト整理）

- 表示バージョンを v4.11.14 に更新
- 月次締め画面を「月末チェックリスト → 売上確定漏れ → 入金待ち → 月次請求 → 経費入力 → 請求書補助 → 月次実績 → 利益確認 → 詳細」の順に整理
- 作業月・売上月・請求月・入金月を混ぜず、各セクションに区分ヒントを表示
- 売上確定漏れは scheduleMode（今日以前・金額あり・売上未確定）で上部表示
- コープ・ヤマダ月次請求は v4.11.9 導線（請求月表示のみ、workDate/売上月は変更しない）
- 月次実績入力は削除せず、チェックリストより下に配置（補助入力として維持）
- 詳細分析・履歴（月別サマリー・CSV・整合チェック・一覧）は下部折りたたみ
- 自動月次締め・自動請求書・CSV出力・会計連携は追加しない
- v4.11.5 利益計算・v4.11.8 売上管理・v4.11.9 月次請求・v4.11.10 経営ホーム・v4.11.11 作業予定・v4.11.13 フォロー導線は維持
- 受付・請求書・フォロー・作業予定は変更なし
- 新規 verify-v41114-monthly-close-checklist-workflow.mjs 追加

## v4.11.13 実装内容（フォロー画面の実務処理順整理）

- 表示バージョンを v4.11.13 に更新
- フォロー画面を「今日やるフォロー → 未対応フォロー → 文面プレビュー → フォロー済み/対応不要 → 詳細・履歴」の順に整理
- 行単位でお礼LINE / 口コミ依頼 / リピート案内 / 文面コピー / 済みにする / 売上を見る を配置
- 文面コピーと済みにするを近接配置（自動送信は追加しない）
- 売上確定済み案件もフォロー対象として扱い、フォロー済みは下部折りたたみへ移動（削除なし）
- v4.11.5 利益計算・v4.11.8 売上管理・v4.11.10 経営ホーム・v4.11.12 受付一覧導線は維持
- 受付・請求書・作業予定は変更なし
- 新規 verify-v41113-follow-up-page-workflow.mjs 追加

## v4.11.12 実装内容（受付一覧の次アクション整理）

- 表示バージョンを v4.11.12 に更新
- 受付一覧を「未処理・要対応 → 今日確認 → 売上確定済み → 完了/古い受付」の4区分に整理
- 受付ごとに次アクション（Googleカレンダー確認 / 予定確認 / 売上管理へ / 関連売上を見る / 受付詳細）を表示
- 売上確定済み受付（relatedRevenueId あり / 既存売上強一致）は完了扱いで下部へ移動
- 受付から直接作業予定を作る導線は前面から外し、Googleカレンダー正本フローを維持
- v4.11.0 強一致同期・v4.11.10 経営ホーム・v4.11.11 作業予定導線は維持
- 請求書・フォローは変更なし
- 新規 verify-v41112-reception-list-next-action.mjs 追加

## v4.11.11 実装内容（作業予定画面の実務導線整理）

- 表示バージョンを v4.11.11 に更新
- 受付・予定確認画面の表示順を「作業後の売上確定待ち → 今日の作業予定 → 直近の作業予定 → 予定取り込み → 登録/編集フォーム → 過去・完了・詳細」に整理
- 作業後の売上確定待ちは今日以前・金額あり・売上未確定のみ（完了済み/キャンセル/売上確定済みは除外）
- 各行に売上確定へ / Googleカレンダー確認 / 編集の既存導線を配置
- 予定取り込み・受付・今週一覧は折りたたみ下部へ移動（削除なし）
- v4.11.5〜v4.11.10 の計算・導線は維持
- 受付・請求書・フォローは変更なし
- 新規 verify-v41111-schedule-page-workflow.mjs 追加

## v4.11.10 実装内容（経営ホーム処理優先導線）

- 表示バージョンを v4.11.10 に更新
- 経営ホームの表示順を「今日の最優先 → 今日やること → 今月の数字 → 直近の注意 → 分析系（折りたたみ）」に整理
- `ExecutiveBrain.buildTodayPriorityAction` で処理優先順を統一（売上確定待ち → 今日の作業 → 入金 → 月末請求 → フォロー → 経費 → 受付 → 分析）
- 今日やることをカテゴリ別に表示し、各カテゴリに処理先ボタンを配置
- 今月の数字を最小6項目表示（合計売上/利益・確定売上・予定売上・入金待ち・今月経費）
- 分析・需要・営業系は下部折りたたみのまま維持（削除なし）
- v4.11.5〜v4.11.9 の計算・導線は維持
- 受付・請求書・フォローは変更なし
- 新規 verify-v41110-executive-home-action-workflow.mjs 追加

## v4.11.9 実装内容（コープ・ヤマダ月次請求管理）

- 表示バージョンを v4.11.9 に更新
- `RevenueBrain` に月次請求対象判定（`isMonthlyBillingSource` / `getMonthlyBillingSourceGroup`）とグループ集計を追加
- 売上明細に補助フィールド `billingMonth` / `monthlyBillingStatus` を利用（localStorageキー変更なし）
- 入金予定画面を「月末請求確認」「月次請求」「1件ごと入金確認」に分割
- コープ・ヤマダは月次請求グループで表示、直請け等は1件ごと入金確認に残す
- 月末近いコープ・ヤマダ案件に「今月請求」「翌月請求」ボタンを追加（workDate・売上月は変更しない）
- 請求済み / 入金済み をグループ単位で分離（請求済みは入金済みにしない）
- v4.11.5 利益計算・v4.11.7 仲介料表示・v4.11.8 売上管理導線は維持
- 受付・請求書・フォローは変更なし
- 新規 verify-v4119-monthly-billing-workflow.mjs 追加

## v4.11.8 実装内容（売上管理画面の実務導線整理）

- 表示バージョンを v4.11.8 に更新
- 売上管理の表示順を実務優先順に整理（今月サマリー → 作業後の売上確定待ち → 売上登録 → 売上一覧 → 入金確認 → 詳細折りたたみ）
- 作業後の売上確定待ちに依頼元表示と売上確定へ / Googleカレンダー確認 / 編集ボタンを追加（既存導線のみ）
- 売上一覧に行単位操作ボタン（入金予定へ / 入金済み / 請求書作成へ / フォローへ / 編集 / 依頼元）を追加
- 売上集計・営業成果・目標設定を下部折りたたみへ移動（削除なし）
- v4.11.5 依頼元別利益計算・v4.11.7 仲介料表示は維持
- 受付・請求書・フォローは変更なし
- 新規 verify-v4118-revenue-page-workflow.mjs 追加

## v4.11.7 実装内容（仲介料表示と利益管理レイアウト修正）

- 表示バージョンを v4.11.7 に更新
- `buildSharedMonthlyMetrics()` に仲介料メトリクス（確定仲介料 / 予定仲介料 / 合計仲介料）を追加
- 利益管理「今月の数字」を合計・確定・予定の3段グリッドに修正（PCで縦1列・右空白を解消）
- 利益状態に仲介料と計算式（合計売上 − 仲介料 − 今月経費 = 合計利益）を表示
- 月別確定売上（直近）・費用内訳カード（仲介料・控除/広告費/手数料/外注費/未紐付け）を詳細分析の外に復旧表示
- 売上サマリー・経営ホーム（最小）・朝レポートに仲介料を追加
- v4.11.5 依頼元別利益計算・v4.11.6 売上予定編集ボタン・詳細分析折りたたみは維持
- 受付・請求書・フォローは変更なし
- 新規 verify-v4117-profit-broker-fees-layout.mjs 追加

## v4.11.6 実装内容（利益管理画面の実務導線整理）

- 表示バージョンを v4.11.6 に更新
- 利益管理画面の表示順を実務優先順に整理（利益状態→今月の数字→売上予定（未確定）→経費入力→支出一覧/売上別明細→詳細分析）
- 売上予定（未確定）の各行に「編集」ボタンを追加（既存の作業予定編集導線を使用。売上確定・二重登録は走らない）
- 詳細分析（作業予定別・サービス別・エリア別・依頼元別・ヒント・月次締め・経費内訳）を折りたたみ下部へ移動
- 上部に経費入力クイックボタンを配置
- v4.11.5 の依頼元別取り分率を反映した利益計算は維持（revenue-brain / profit-brain / executive-brain の計算式は変更なし）
- 受付・請求書・フォローは変更なし
- 新規 verify-v4116-profit-page-workflow.mjs 追加

## v4.11.5 実装内容（依頼元別取り分率を反映した利益計算統一）

- 表示バージョンを v4.11.5 に更新
- `RevenueBrain` に依頼元別取り分率マスター（`getSourceProfitRate` / `normalizeRevenueSource` / `calculateNetRevenueBySource`）を追加
- 共通月次メトリクスで確定粗利・予定粗利・合計粗利を算出し、確定利益 = 確定粗利 − 今月経費、予定利益 = 予定粗利、合計利益 = 確定粗利 + 予定粗利 − 今月経費 に統一
- 不明依頼元（空欄 / 未設定 / 不明 / 判定不能 / その他）は 100% 利益扱いにせず、要確認（取り分 0%）として集計
- 経営ホーム・朝レポート・売上サマリー・利益管理・利益状態で合計利益を共通メトリクス参照に統一
- 予定利益を正式表示項目として追加（v4.11.4 表記統一を維持）
- CSS・受付・請求書・フォローは変更なし
- 新規 verify-v4115-source-profit-rates.mjs 追加

## v4.11.4 実装内容（月次メトリクス表示名の全画面統一）

- 表示バージョンを v4.11.4 に更新
- 正式8表記（確定売上 / 予定売上 / 合計売上 / 今月経費 / 確定利益 / 合計利益 / 入金済み / 入金待ち）へユーザー向け表示を統一
- 経営ホーム：今月合計売上・今月合計利益 → 合計売上・合計利益
- 朝レポート：合計売上 / 合計利益 / 今月経費（支出表記を廃止）
- 利益管理：粗利率ベースの「今月利益」KPI表示を廃止し、共通月次メトリクス6項目を表示
- 予定取り込み：見込み金額（円）→ 予定売上（円）
- 月次実績入力フォーム：売上→合計売上、利益→合計利益（localStorageキーは変更なし）
- v4.11.3 の計算ロジック・二重計上防止・月次実績分離は維持
- CSS・受付・請求書・フォローは変更なし
- 新規 verify-v4114-unify-monthly-metric-labels.mjs 追加

## v4.11.3 実装内容（月次メトリクス表示名の意味整理）

- 表示バージョンを v4.11.3 に更新
- `RevenueBrain.buildSharedMonthlyMetrics()` に `scheduledRevenue` / `totalRevenue` / `totalProfit` を追加
- `plannedRevenue` / `plannedProfit` は legacy alias として互換維持（totalRevenue / totalProfit と同値）
- 売上サマリー：確定売上・予定売上・合計売上・確定利益・合計利益・今月経費を明確表示。「予定利益」表示を廃止
- 経営ホーム：今月合計売上・今月合計利益・確定売上・予定売上・確定利益・今月経費を共通メトリクス参照
- 目標まで残り / 達成率 / 1日あたり必要 は totalRevenue ベース
- v4.11.2 の二重計上防止・月次実績分離は維持
- CSS・受付・請求書・フォロー・Googleカレンダー保存処理は変更なし
- 新規 verify-v4113-clarify-monthly-total-scheduled-metrics.mjs 追加

## v4.11.2 実装内容（経営ホーム・売上サマリー月次数字の共通定義統一）

- 表示バージョンを v4.11.2 に更新
- `RevenueBrain.buildSharedMonthlyMetrics()` を追加し、確定売上・予定売上・確定利益・予定利益・入金・目標系を共通計算
- 売上サマリー：「確定」単独ラベルを廃止し「確定利益」に変更。予定売上 / 予定利益を表示
- 経営ホーム：今月予定売上 / 今月予定利益 / 今月確定売上 / 今月確定利益を共通メトリクス参照に統一
- 月次実績 `budil_monthly_results` は共通月次数字に混ぜない（照合UIは維持）
- 作業予定由来の予定追加売上と売上明細由来の確定売上を二重計上しない
- CSS・受付・請求書・フォロー・Googleカレンダー保存処理は変更なし
- 新規 verify-v4112-unified-monthly-metrics.mjs 追加

## v4.11.1 実装内容（予定取り込み結果画面に候補一覧表示 緊急）

### 正式合格（2026-07-05）

- **状態**: 正式合格
- **commit**: `424a12089c407890c49ed7aac7595aea609b5b5d`
- **公開URL**: https://teruya1229.github.io/budil/?v=4.11.1
- **verify**: v4.10.0〜v4.10.42 + v4.11.0 + v4.11.1 の全45本合格
- **公開反映**: 画面 v4.11.1 / `app.js?v=4.11.1` / `calendar-candidate-brain.js?v=4.11.1` 確認済み
- **実データ確認**:
  - 「コープ 玉澤 真理子様 R2」が `budil-calendar-events.json` から予定取り込み結果画面に表示されることを確認済み
  - 作業予定として保存できることを確認済み
  - 二重追加防止が維持されていることを確認済み
- **不要変更なし**: 受付・売上・請求書・フォロー・CSS・localStorageキーは変更なし

- 表示バージョンを v4.11.1 に更新
- 予定取り込み結果画面に「保存予定 / 重複 / 対象外」の内訳と候補一覧を表示
- 保存予定候補に、顧客名・日付・時間・金額・作業内容・確認Status・保存ボタンを表示
- 一括保存ボタンも結果画面に配置
- JSON取り込み後、折りたたみ内プレビューだけで候補が見えない問題を修正
- 玉澤真理子様のような eligible / savable 候補を結果画面から確認・保存可能に
- 確認Status：未確定は除外理由にしない（v4.10.42 維持）
- 重複は二重追加ボタン無効、追加済みは取り込み済み一覧に表示
- v4.11.0 受付一覧同期 / v4.10.42 未確定取り込み方針維持
- CSS変更なし
- 新規 verify-v4111-calendar-import-result-shows-tamazawa.mjs 追加

## v4.11.0 実装内容（受付一覧の売上確定済み表示同期）

- 表示バージョンを v4.11.0 に更新
- 受付一覧で relatedRevenueId が無くても、v4.10.38〜39 の `resolveRevenueForIntake` 強一致結果を売上確定済み扱いに反映
- 強一致受付は「売上未確定」ラベルと「この受付から売上確定する」を出さず「関連売上を見る」のみ
- `reception-brain.js` / `revenue-brain.js` の cache buster を v4.11.0 に更新（旧 v4.10.22 キャッシュで一覧が未同期になる問題を修正）
- relatedRevenueId 自動保存なし / localStorage キー変更なし / データ削除なし
- v4.10.39 今日の最優先除外 / v4.10.41 フォロー導線 / v4.10.42 予定取り込みロジック維持
- CSS変更なし
- 新規 verify-v4110-reception-list-revenue-resolved.mjs 追加

## v4.10.42 実装内容（未確定カレンダー予定の取り込み候補修正 緊急）

- 表示バージョンを v4.10.42 に更新
- `confirmationStatus: 未確定` を候補除外理由にしない（状態ラベルとして表示のみ）
- JSON `extracted.confirmationStatus` を `confidence` / 確認Status 表示へマップ
- 未来取り込み候補は日付・時間・金額・作業内容が揃えば eligible（未確定でも落とさない）
- memo 内の「確認Status：未確定」等を除外ワード判定から除外
- 休み・仮予定・金額なし・作業内容なし・時間なしは従来通り excluded
- v4.10.27 重複判定（calendarDedupeKey + startTime/endTime）維持
- v4.10.39 受付状態同期 / v4.10.41 フォロー導線維持
- CSS変更なし
- 新規 verify-v41042-calendar-unconfirmed-candidate-import.mjs 追加

## v4.10.41 実装内容（フォロー画面カード操作・視認性改善）

- 表示バージョンを v4.10.41 に更新
- フォロー画面の各カード内にお礼LINE/口コミ/リピートの操作ボタンを配置
- 「作る/確認」でカード内に文面表示・コピー・対応済み操作（LINE自動送信なし）
- 「今回はスルー」は既存 ACTION_CANDIDATE_STATES + 毎日やること後回しのみ使用
- 今日の最優先から遷移した対象を強調表示・上寄せ
- フォロー画面CSSのみで顧客名・状態文字の視認性を改善
- v4.10.40 今日の最優先導線を維持
- 新規 verify-v41041-follow-card-actions.mjs 追加

## v4.10.40 実装内容（今日の最優先からお礼LINE・営業アクション対応）

- 表示バージョンを v4.10.40 に更新
- 今日の最優先の「お礼LINE：〇〇」に「お礼LINEを作る/確認」「今回はスルー」ボタンを追加
- お礼LINEボタンは既存の作業後フォロー画面へ遷移（対象顧客を選択した状態で表示）
- スルーは既存 ACTION_CANDIDATE_STATES / 毎日やること後回しを使用（新規 localStorage キーなし）
- スルーしても受付・売上・顧客データは削除せず、お礼LINE送信済みにもしない
- 「予定していた営業アクションを実行」にも「営業アクションを確認」「今回はスルー」を追加
- v4.10.39 売上確定済み受付除外を維持
- 新規 verify-v41040-priority-follow-actions.mjs 追加

## v4.10.39 実装内容（売上確定済み受付を今日の最優先から除外 緊急修正）

- 表示バージョンを v4.10.39 に更新
- `isIntakeRevenueResolved` で relatedRevenueId / resolvedRevenue / 強一致 / 重複一致の受付を売上確定済み扱いに統一（表示のみ、localStorage 書き換えなし）
- 今日の最優先・毎日やること・pending受付から resolved 受付を除外
- 売上確定済み受付に「この受付から売上確定する」ボタンを出さない（二重作成導線を遮断）
- 既存の毎日やることタスクは完了済み details 側に「売上確定済み」として表示（データ削除・localStorage 変更なし）
- 売上レコードの `date` フィールドでも強一致解決できるようフォールバック追加
- 新規 verify-v41039-priority-excludes-resolved-reception.mjs 追加

## v4.10.38 実装内容（受付＝一人のお客様 状態同期）

- 表示バージョンを v4.10.38 に更新
- relatedRevenueId が無くても同日・同名・同額・作業/依頼元一致の既存売上を resolvedRevenue として扱う（表示のみ、localStorage 書き換えなし）
- 売上確定済み受付は「この受付から売上確定する」ではなく「関連売上を見る」に切り替え
- 今日の最優先・受付一覧・売上未確定カウントから resolved 受付を除外
- 新規 verify-v41038-reception-customer-state-sync.mjs 追加

## v4.10.37 実装内容（請求書・見積書 A4余白調整 小修正）

- 表示バージョンを v4.10.37 に更新（app.js / style.css / documents-brain.js キャッシュバスターも v4.10.37）
- v4.10.36 A4固定レイアウトを維持し、ヘッダー/請求情報/金額帯/明細/振込先/備考の縦方向余白のみ調整
- 上詰まり感を減らし、A4 1ページ内で自然なゆとりを確保
- 税計算・サニタイズ・印影表示・列幅は変更なし
- 新規 verify-v41037-invoice-layout-spacing.mjs 追加

## v4.10.36 実装内容（請求書・見積書 A4固定帳票レイアウト 緊急修正 ※v4.10.37で余白調整）

- 表示バージョンを v4.10.36 に更新（app.js / style.css / documents-brain.js キャッシュバスターも v4.10.36）
- `.doc-sheet` を width:210mm / min-height:297mm / padding:16mm 18mm の A4固定設計に変更
- 画面プレビューと印刷のサイズ差を縮小（印刷時の過剰縮小CSSを除去）
- 明細表・ご請求金額・印影・振込先/備考枠の視認性を実務サイズに調整
- v4.10.30 サニタイズ・v4.10.31 内税整合・v4.10.33 税表示・v4.10.35 印影表示維持
- 新規 verify-v41036-invoice-a4-fixed-layout.mjs 追加

## v4.10.35 実装内容（請求書・見積書レイアウト再調整 緊急修正 ※v4.10.36で再調整）

- 表示バージョンを v4.10.35 に更新（app.js / style.css / documents-brain.js キャッシュバスターも v4.10.35）
- v4.10.34 で崩れたレイアウトを v4.10.33 基準に戻し、印影を復旧（absolute配置・72px）
- 発行元情報は右上、振込先・備考のみ枠付きブロックを維持
- v4.10.30 サニタイズ・v4.10.31 内税整合・v4.10.33 税表示・v4.10.32 A4印刷維持
- 新規 verify-v41035-invoice-layout-redo.mjs 追加

## v4.10.34 実装内容（請求書・見積書 マネーフォワード風レイアウト ※v4.10.35で再調整）

- 表示バージョンを v4.10.34 に更新（app.js / style.css キャッシュバスターも v4.10.34）
- 請求書・見積書ヘッダーを整理（左：タイトル・宛名 / 右：印影・発行元情報）
- 請求情報（番号・日付・期限・件名）を読みやすく整列
- 振込先・備考を枠付きブロック化（印刷時も枠維持）
- v4.10.30 サニタイズ・v4.10.31 内税整合・v4.10.32 A4印刷・v4.10.33 税表示維持
- 新規 verify-v41034-invoice-moneyforward-like-layout.mjs 追加

## v4.10.33 実装内容（請求書・見積書 税表示方式整理）

- 表示バージョンを v4.10.33 に更新（app.js / style.css キャッシュバスターも v4.10.33）
- 請求書・見積書プレビュー/印刷から「税率別内訳」の別表を非表示（小計・消費税・合計は維持）
- 作成画面で内税 / 外税 / 非課税を分かりやすく選択可能に（税表示方式セレクト）
- 内税は「うち消費税額」、外税・非課税は「消費税」ラベルで表示
- v4.10.30 サニタイズ・v4.10.31 内税整合・v4.10.32 A4印刷レイアウト維持
- 新規 verify-v41033-invoice-tax-display-mode.mjs 追加

## v4.10.32 実装内容（請求書・見積書 A4印刷レイアウト 緊急修正）

- 表示バージョンを v4.10.32 に更新（app.js / style.css キャッシュバスターも v4.10.32）
- `@media print` + `body.doc-printing` で請求書・見積書本文のみ印刷（サイドバー/説明/青枠/点線枠/操作UI非表示）
- A4 1ページ優先の余白・フォント・行間・印影サイズ調整、振込先の改ページ回避
- 印刷ボタン付近にブラウザヘッダー/フッターOFF案内（印刷物には出さない）
- v4.10.30 サニタイズ・v4.10.31 内税整合・v4.10.25 通常画面UI維持
- 新規 verify-v41032-invoice-print-layout.mjs 追加

## v4.10.31 実装内容（請求書フォーム明細・税計算プレビュー整合 緊急修正）

- 表示バージョンを v4.10.31 に更新（app.js キャッシュバスターも v4.10.31）
- 内税時のフォーム明細単価/金額を税抜表示に揃え、税計算プレビュー・請求書プレビューと一致
- 売上から請求書作成時も内税明細を税抜化（22,000円→単価/金額20,000円、合計22,000円維持）
- 保存済み内税データの税込/税抜を自動判定し、再編集時の二重変換（20,000→18,182）を防止
- v4.10.30 請求書サニタイズ・外税/非課税既存挙動維持、CSS変更なし
- 新規 verify-v41031-invoice-tax-form-consistency.mjs 追加

## v4.10.30 実装内容（請求書出力サニタイズ・内税明細 緊急修正）

- 表示バージョンを v4.10.30 に更新（app.js キャッシュバスターも v4.10.30）
- 請求書件名・品目から受付原文・内部メモ・Drive URL・ダミー電話番号を除外
- 売上から請求書作成時は service ベースの短文件名/品目を使用（memo/description 優先を廃止）
- 内税時の明細単価/価格を税抜表示に修正（合計22,000円→単価/価格20,000円・税2,000円）
- 外税/非課税の既存挙動維持、v4.10.25 請求書UI・v4.10.29 受付売上確定導線維持
- CSS変更なし
- 新規 verify-v41030-invoice-output-sanitizing-tax.mjs 追加

## v4.10.29 実装内容（今日の最優先から受付売上確定導線 UX修正）

- 表示バージョンを v4.10.29 に更新（app.js キャッシュバスターも v4.10.29）
- 今日の最優先（毎日やること・経営ホーム最優先3つ）に「この受付から売上確定する」ボタンを追加
- 「受付対応：名前」を「◯◯様の受付内容を確認・売上確定」に具体化（依頼元/サービス/金額を補足表示）
- 受付一覧・詳細操作のボタン文言を「この受付から売上確定する」に統一
- 売上明細フォーム見出しを「受付内容から売上確定」に変更、補足文と保存ボタン文言を明確化
- v4.10.28 例外補助導線・重複警告・作業予定/カレンダー自動作成なし方針を維持
- CSS変更なし
- 新規 verify-v41029-today-priority-revenue-action.mjs 追加

## v4.10.28 実装内容（受付/フォローから売上明細例外補助導線 緊急修正）

- 表示バージョンを v4.10.28 に更新（app.js キャッシュバスターも v4.10.28）
- 今日の最優先・受付一覧から「売上確定へ（例外）」で売上明細フォームを開ける導線を追加
- 作業予定・カレンダー予定が無い受付案件でも、受付情報を売上明細フォームに補助入力可能
- 海老澤智貴様ケース（直受/R1/22,000円/2026-07-03）の例外補助入力に対応
- 既存重複ガード（日付・顧客名・金額）で二重作成を警告（勝手に上書きしない）
- Googleカレンダー正本・作業予定自動作成なしの方針を維持
- CSS変更なし
- 新規 verify-v41028-follow-to-revenue-exception.mjs 追加
- 既存 verify v4.10.0〜v4.10.27 全件実行

## v4.10.27 実装内容（カレンダー重複判定・売上確定待ち表示 緊急修正）

- 表示バージョンを v4.10.27 に更新（app.js キャッシュバスターも v4.10.27）
- 【Bug A 修正】classifyFutureImportCandidate: 過去日付でも金額があれば eligible（保存可能）に変更
  - 翌日にカレンダーJSONをインポートした場合も昨日・今日の作業予定が保存できるようになった
  - 金額なし + 過去日付のみ excluded とする安全な絞り込みを維持
- 【Bug B 修正】isFutureImportSavable: 過去日付 + 金額あり は一括保存可能に変更
- 【Bug C 修正】collectRevenueConfirmationQueue: 候補ステータスのカレンダー予定でも今日・過去日付 + 金額あり なら売上確定待ちに表示
- buildCalendarDedupeKey: startTime/endTime を追加して同日・同金額・別時間の別予定を正確に区別
- 重複混在分析: 儀間祐太朗(07-02)と海老澤智貴様(07-03)は日付が違うためnear-matchは絶対にfalse（混在なし確認）
- CSSキャッシュバスターは v4.10.25.1 を維持（CSS変更なし）
- 新規 verify-v41027-calendar-dedupe-revenue-queue.mjs 追加
- 既存 verify v4.10.0〜v4.10.26 全件実行

## v4.10.26 実装内容（今日判定・直近予定・今月数字 緊急修正）

- 表示バージョンを v4.10.26 に更新（app.js キャッシュバスターも v4.10.26）
- CSSキャッシュバスターは v4.10.25.1 を維持（v4.10.25 請求書・見積書UI修正のCSS変更なし）
- TODAY() をローカル日付基準に修正（UTC toISOString による日付ずれ解消）
- 今日の予定が売上確認待ちキューに落ちないよう isRevenueConfirmationQueueCandidate を >= 基準に修正
- 同日複数予定が直近予定に両方表示されるよう修正
- 金額パース（35,090円・22,000円（税込））の確認
- 経営ホームの今月数字を予定込み売上見込み（totalRevenue）に反映
- 「今月売上」曖昧ラベルを排除し monthRevenueLabel で明示
- 新規 verify-v41026-today-calendar-home-revenue.mjs 追加（旧 verify-v41025-today-calendar-home-revenue.mjs を整理）
- 既存 verify v4.10.0〜v4.10.25 全件実行・合格確認

## v4.10.25 実装内容（請求書・見積書 視認性・入力しやすさ修正）

- 表示バージョンを v4.10.25 に更新（CSS/JSキャッシュバスターも揃え）
- `#view-documents` 限定のCSS追加：税・端数設定（白背景パネル）の文字色・入力色を濃色に修正
- 税計算プレビュー・書類プレビューを確認用エリアとして視認性改善
- 明細入力欄：列ヘッダー・フィールドラベル・2段/1列グリッドで日付/内容/単価/数量/金額を識別可能に
- 件名欄の長文表示改善（min-height / word-break）
- 375px幅の横スクロール対策（#view-documents 限定）
- 新規 verify-v41025-documents-ui-readability.mjs 追加
- 既存 verify v4.10.0〜v4.10.24 全件実行・合格確認

## v4.10.24 実装内容（利益ラベル整合性修正）

- 表示バージョンを v4.10.24 に更新
- ProfitBrain.getPeriodProfitSummary の `plannedForecastProfit` 計算を修正
  - 作業予定に個別粗利率が設定されていない場合（marginUnset=true）、当月確定売上から算出した `monthGrossRate` をフォールバックとして適用
  - これにより「見込み利益 = 予定売上見込みと同額」の誤表示が解消
- app.js の利益管理画面「今月売上」ラベルを「今月の確定売上」に変更
  - 値も `s.confirmedRevenue`（確定/完了のみ）を使用（月次実績ベース時は `s.monthRevenue` を維持）
- 新規 verify-v41024-profit-label-consistency.mjs を追加（全確認項目合格）
- 既存 verify v4.10.0〜v4.10.23 全件実行・合格確認

## v4.10.23 実装内容（確定売上定義統一）

- 表示バージョンを v4.10.23 に更新（CSS/JSキャッシュバスターも揃え）
- RevenueBrain.summarize の `planned` を「予定売上見込み（明細内の未確定ステータス）」のみに変更
- RevenueBrain.summarize に `total`（合計売上 = confirmed + planned）フィールドを追加
- RevenueBrain.summarize の `achievementRate` / `remainingToTarget` を `total`（合計売上）ベースに変更
- RevenueBrain.buildManagementComment / buildSummaryText で「確定売上」は `summary.confirmed` を使用
- ProfitBrain.getPeriodProfitSummary の `confirmedRevenue` を確定ステータス（'確定','完了'）のレコードのみに変更
- ProfitBrain.getPeriodProfitSummary の `confirmedProfit` を確定売上の粗利率ベース粗利（紐付け経費引き）に変更
- app.js: `applyMonthlyResultToRevenueSummary` に `total: monthRevenue` を追加
- app.js: 「今月売上」表示を `summary.total`（合計売上）に統一
- app.js: `renderRevenueSummaryHtml` で月次実績なし時は `summary.confirmed`（確定売上）を表示
- app.js: 売上サマリーパネルで月次実績なし時は `summary.confirmed` を表示
- RevenueSummaryBrain の `CONFIRMED_STATUSES` / `isConfirmedRevenueRecord` は変更なし（元から正しい定義）
- 新規 verify-v41023-confirmed-revenue-definition.mjs を追加（全確認項目合格）
- 既存 verify v4.10.0〜v4.10.22 全件実行・合格確認

## .gitignore 安全ガード追加（2026-07-02）

- `.gitignore` に `auth/` と `js/hub-import.js` を追加
- 包括レビューで「.gitignore が recovery/ の1行のみで commit 禁止対象が未保護」と判明したため最小修正
- アプリ本体・バージョン・UI は一切変更なし（v4.10.22 維持）

## v4.10.22 実装内容（主導線・主従整理 最終監査）

- 表示バージョンを v4.10.22 に更新（CSS/JSキャッシュバスターも揃え）
- 通常UI全体の NG文言最終監査：executive-brain.js 朝レポートのセクションタイトル「作業後確定」→「売上確定待ち確認」に修正
- storage.js 診断メッセージ「作業後確定待ち」→「売上確定待ち」に修正
- storage.js デモデータの「作業後確定待ち」→「売上確定待ち」に修正（customerName・memo 3箇所）
- CSS に v4.10.22 バージョンマーカーコメント追加（最小変更）
- v4.10.14〜v4.10.21 の主従整理が全て維持されていることを verify で確認
- 新規 verify-v41022-main-flow-regression.mjs を追加（全16項目合格）
- 既存 verify v4.10.0〜v4.10.21 全件実行・合格確認

## v4.10.21 実装内容（請求書・見積書・売上明細 文言・導線整理）

- 表示バージョンを v4.10.21 に更新（CSS/JSキャッシュバスターも揃え）
- 請求書・見積書 view の subtitle を「売上の正本は売上明細」と明示
- documents-purpose-note を追加（書類は補助、通常は作業予定から売上確定、入金確認は入金予定）
- プレビューの「売上明細に反映」ボタン文言 → 「既存売上に紐付け・補助作成」（linked時は「linked売上を開く」維持）
- 入金予定リンク切れボタン「売上明細に反映」→「既存売上に紐付け・補助作成」
- 売上フォームタイトル「売上明細を手入力（請求書から反映）」→「売上明細を手入力（請求書から補助入力）」
- トースト文言「売上明細フォームに反映しました」→「売上明細フォームに補助入力しました。既存売上があれば紐付けを優先してください。」
- linked売上が見つからない alert 文言も「既存売上への紐付けまたは補助作成」と整理
- v4.10.12 重複ガード・v4.10.19 入金整理・v4.10.20 月次整理は維持

## v4.10.20 実装内容（月次実績階層整理）

- 表示バージョンを v4.10.20 に更新（CSS/JSキャッシュバスターも揃え）
- nav ラベル `月次実績入力` → `月次実績・照合` に変更
- nav グループ hint を `月次実績・照合（過去月用）` に更新
- `view-monthly-results` のページタイトルを `月次実績・照合` に変更
- view subtitle を「過去月合計・照合用」として明確化、通常売上は売上確定待ちを案内
- 月次実績フォームカードに `monthly-results-purpose-note` を追加
- 差額追加は既に `<details>` クローズ・confirm 2段・重複警告で月次調整扱いになっていることを確認・維持
- v4.10.19 入金入口整理・v4.10.18 初回導線整理・v4.10.12 二重計上ガードは維持

## v4.10.19 実装内容（入金入口整理）

- 表示バージョンを v4.10.19 に更新（CSS/JSキャッシュバスターも揃え）
- 入金予定 view のサブタイトルを「主入口」として明示
- 売上明細の入金管理 details を「補助」として明示し、入金予定が主入口であることを注記
- 請求書の入金管理 details を「書類・補助」として明示し、売上正本との関係を注記
- 作業後確定モーダルの支払い状態を「現場記録」として明示し、入金予定が主入口であることを注記
- 売上管理のフロー注記に「入金確認：入金予定」を追加
- v4.10.18 初回導線整理・v4.10.17 売上入口整理・v4.10.12 二重計上ガードは維持

## v4.10.18 実装内容（はじめてガイド calendar-first）

- 表示バージョンを v4.10.18 に更新（CSS/JSキャッシュバスターも揃え）
- はじめてガイドの主3ステップを「予定取り込み → 売上確定待ち → 毎日やること」に整理
- 初回導線・経営ホームクイック導線から売上手入力の主ボタンを外し、例外操作 details へ退避（機能は維持）
- 経営ホームのよく使うメニューを予定取り込み・売上確定待ち・毎日やること・売上管理中心に整理
- v4.10.17 売上入口主従整理・v4.10.16 毎日やること整理・v4.10.15 集客チェック統合は維持

## v4.10.17 実装内容（売上入口主従整理）

- 表示バージョンを v4.10.17 に更新（CSS/JSキャッシュバスターも揃え）
- 売上管理の主導線を「作業予定→売上確定待ち→売上確定→売上一覧」に整理
- 「売上明細を手入力」を details 初期 closed の例外操作へ退避（機能は維持）
- 毎日クイック入力を「予定にない売上を手入力（例外）」として明示
- 作業後確定モーダルにも v4.10.12 相当の重複疑いチェックを追加
- 月次差額追加を月次調整明細として明示し、同月・同額の重複警告を追加
- v4.10.16 入口整理・v4.10.15 集客チェック統合・v4.10.14 利益3段・v4.10.13 粗利率・v4.10.12 二重計上ガードは維持

## v4.10.16 実装内容（入口整理）

- 表示バージョンを v4.10.16 に更新（CSS/JSキャッシュバスターも揃え）
- 毎日やることの「今日のタスク」を前面表示（タスク追加・完了履歴は details 初期 closed）
- ダッシュボードの外部確認カードを details 初期 closed へ退避（集客チェック貼り付け入口は1つのまま）
- 毎日の流れストリップから「売上明細を手入力」を外し、予定取り込み→売上確定待ち→売上一覧の主導線に整理
- 改善リスト導線を旧 external-check からダッシュボード改善リストカードへ修正
- v4.10.15 集客チェック統合・v4.10.14 利益3段表示・v4.10.13 粗利率・v4.10.12 二重計上ガードは維持

## v4.10.15 実装内容（集客チェック貼り付け入口統合）

- 表示バージョンを v4.10.15 に更新（CSS/JSキャッシュバスターも揃え）
- 通常UIの集客レポート貼り付け入口を「集客チェック」（旧アクセス分析）1か所に統合
- 自由文章レポート・数字整理版・比較期間・Search Console・画像404・「今すぐやる」を解析
- 保存時に改善リスト追加と確認履歴保存まで一気につなげる
- 旧サイト確認記録の貼り付け入口は前面から外し、履歴・詳細側へ退避（既存データは維持）
- v4.10.14 利益3段表示・v4.10.13 粗利率利益計算・v4.10.12 二重計上ガードは維持

## v4.10.13 実装内容（粗利率を利益計算に反映）

- 表示バージョンを v4.10.13 に更新（CSS/JSキャッシュバスターも揃え）
- 売上明細の粗利率（`grossMarginRate`）を経営ホーム・利益管理・見込み利益の計算に反映
- 利益 = 売上 × 粗利率 / 100、控除額 = 売上 − 利益（仲介料・控除として表示）
- 見込み利益が作業予定見込み売上を超えないよう、売上額の加算ミスを修正
- 粗利率未設定データは「粗利率未設定」ラベルで既存互換を維持
- 利益管理の「手数料」表示を「仲介料・手数料」へ、粗利率控除を「仲介料・控除（粗利率）」として表示
- v4.10.12 二重計上ガード・v4.10.11 予定整合は維持

## v4.10.12 実装内容（売上明細 二重計上ガード）

- 表示バージョンを v4.10.12 に更新（CSS/JSキャッシュバスターも揃え）
- 売上明細手入力・毎日クイック入力の保存前に、同日・同名・同額の重複疑いを確認ダイアログで警告
- 請求書「売上明細に反映」で既存売上候補を先に検索。1件なら紐付け確認、複数なら新規作成せず売上一覧へ案内
- `CalendarCandidateBrain.detectRevenueDuplicate` を手入力・請求書候補検索で再利用（過去分復元ガードは維持）
- v4.10.11 カレンダー予定整合・売上確定フロー・NG文言整理は維持

## v4.10.11 実装内容（直近予定／売上予定 整合修正）

- 表示バージョンを v4.10.11 に更新（CSS/JSキャッシュバスターも揃え）
- 予定取り込み済み（カレンダー由来）作業予定と経営ホーム直近予定／売上予定の抽出条件を統一
- `hasPastRecoveryExcludedWord`（未確定ワード除外）を直近予定側から外し、未来取り込み用の除外ルールに揃える
- カレンダー由来予定は金額0・見込みのみでも件数に含め、金額集計は正の見込みのみ合算
- `candidateMeta.estimatedAmount` を売上予定金額の解決元に追加
- 直近予定リストの件数上限を描画側に委ね、日付昇順の全候補を返すよう修正
- v4.10.10 以前の売上確定待ち上部・JSON主導線・日付昇順・NG文言整理は維持

## v4.10.10 実装内容（実運用前 最終是正）

- 表示バージョンを v4.10.10 に更新（CSS/JSキャッシュバスターも揃え）
- フォロー画面の「作業完了後」を「売上確定後」へ修正
- 売上管理の今月サマリー「売上予定」を「確定売上」へ分離（未確定ブロックとの混同解消）
- データ管理の product-overview-card・おすすめ運用・MVPチェックリストを折りたたみ退避
- product-overview-card の白背景を暗色UIへ統一
- はじめてガイド・毎日やること内の「売上を登録」系を「売上明細を手入力/追加」へ
- 売上一覧の「+ 新規登録」を「+ 明細を追加」へ
- v4.10.9 以前の売上予定件数一致・売上確定待ち上部・JSON主導線・日付昇順は維持

## v4.10.9 実装内容（実運用前 最終仕上げ）

- 表示バージョンを v4.10.9 に更新（CSS/JSキャッシュバスターも揃え）
- 通常UIの「売上登録」文言を「売上確定」「売上明細を手入力」等へ整理
- 売上予定ヘッダの件数/金額を表示リストと同じ条件（displayCount/displayTotal）で一致
- データ管理のはじめてガイドを初期折りたたみ化
- 予定取り込み済み一覧の主ボタンを1つに整理（補助は詳細操作内）
- フォロー/診断の「作業完了」「売上登録済み」系文言を実態に合わせて修正
- 今週の作業予定に短い補足を追加
- v4.10.8 売上確定待ち上部表示・折りたたみ・暗色UI・日付昇順は維持

## v4.10.8 実装内容（実運用前 横断整合修正）

- 表示バージョンを v4.10.8 に更新（CSS/JSキャッシュバスターも揃え）
- 売上確定待ちを経営ホーム・毎日やること・売上管理・受付・予定確認の上部に統一表示
- 用語を「売上確定」「売上確定待ち」「売上明細を手入力」に統一（作業後確定・売上登録等の表記を整理）
- 直近予定を経営ホーム常時表示へ。カレンダー取り込み済み予定を作業予定一覧の参照元に含める
- はじめてガイド・経営メモ・受付入力・受付一覧を初期折りたたみ化
- 白カード・薄い文字・ボタン優先度を暗色UIに合わせて調整
- v4.10.7 日付昇順ソート・v4.10.6 以降の既存機能は維持

## v4.10.7 実装内容（日付順ソート修正）

- 表示バージョンを v4.10.7 に更新（CSS/JSキャッシュバスターも揃え）
- 予定取り込み・作業予定・売上予定など日付系一覧を date → startTime → endTime → createdAt の昇順で統一
- `WorkOrderBrain.sortByScheduledDateTimeAsc` を共通化し、取り込み済み予定一覧・今週/今日の作業予定・見込み利益・売上予定・売上確定待ちに適用
- v4.10.6 Googleカレンダー正本フロー・v4.10.5 売上分析分離・差額補正・v4.10.4 操作後導線・v4.10.3 JSON運用は維持

## v4.10.6 実装内容（Googleカレンダー正本フロー整理）

- 表示バージョンを v4.10.6 に更新（CSS/JSキャッシュバスターも揃え）
- 「カレンダー登録」を「受付・予定確認」に改称し、Googleカレンダー正本フローに合う副文へ
- 作業予定登録フォームを「緊急手入力」折りたたみへ（初期 closed）
- 受付一覧を簡潔化し、詳細・作業予定化導線は折りたたみ内へ
- 売上見込みカード群を受付・予定確認画面から外し、売上管理への導線1本に
- 今週の作業予定を主一覧、今日は折りたたみ。作業予定カードを暗色UIに
- 予定取り込みでカレンダーJSONを主入口、貼り付けはサブ折りたたみ
- 経営ホーム・利益管理・データ管理の重複CTA・説明を整理
- v4.10.5 売上分析分離・差額補正・v4.10.4 操作後導線・v4.10.3 JSON運用は維持

## v4.10.5 実装内容（PC向けシンプル化・分析分離）

- 表示バージョンを v4.10.5 に更新（CSS/JSキャッシュバスターも揃え）
- 経営ホームの常時表示を「今日の最優先アクション」「今月の数字」「次にやること」に集約。詳細チェック・運用状況は折りたたみへ
- 売上管理を日常操作中心に整理（予定・確定待ち・登録・一覧・差額補正）。分析・集計は「売上分析」画面へ分離
- 売上分析ナビ修正: `resolveViewElement` が `NAV_VIEW_ALIASES` で `revenue-analysis` を `revenue` に潰していた不具合を修正（DOM表示は `view-revenue-analysis`、ナビ強調は売上グループのまま）
- 説明文・コメント・月次締め補足は原則 `<details>` 折りたたみ
- 月次実績と売上明細の差額（プラス）に「＋差額を売上明細に追加」ボタンを追加（ユーザー操作時のみ、月次調整レコードを1件追加）
- マイナス差額は自動売上追加せず「月次実績を編集」導線
- 経費入力の関連売上・関連作業予定・関連営業先を「詳細設定（紐づけ）」折りたたみへ
- v4.10.4 の売上/営業切り離し・営業紐づけ促し除去・操作後導線・v4.10.3 JSON運用・v4.10.1 取り込みは維持

## v4.10.4 実装内容（操作導線・売上管理簡素化）

- 表示バージョンを v4.10.4 に更新（CSS/JSキャッシュバスターも揃え）
- 売上ステータスを「予定 / 確定 / キャンセル」に整理（UIから「完了」を削除、既存「完了」は表示・集計上「確定」扱い、破壊的マイグレーションなし）
- 売上管理と営業画面の紐づけUIを通常表示から外し、新規売上保存時に leadId/leadName を付与しない
- 経営ホーム・売上管理の管理コメント、今日の最優先、朝レポートから未紐付け売上の営業紐づけ促しを除去（`unlinked-revenue` タスク生成停止）
- 予定取り込み・売上確定・売上保存・経費入力・月次実績保存後に、次に見るべき画面へ自動遷移（共通ヘルパー `navigateAfterAction`）
- v4.10.3 ローカルカレンダーJSON運用・v4.10.1 JSON取り込み・貼り付け取り込み・売上明細への自動追加なしは維持

## v4.10.3 実装内容（ローカルカレンダーJSON運用）

- 表示バージョンを v4.10.3 に更新（CSS/JSキャッシュバスターも揃え）
- Firebase / Functions API 案は一旦保留（ユーザー環境に Firebase 運用前提がないため）
- 当面は `calendar-sync-worker` のローカル JSON 運用を正本導線とする（v4.10.1 JSON 取り込みを継続利用）
- 予定取り込み画面のカレンダーJSON説明を、`run-budil-calendar-export.bat` 運用に合わせて最小更新
- `hub/functions` の API 案は将来候補として残置（今回 deploy なし）
- 検証 `scripts/verify-v4103-local-calendar-json-workflow.mjs` を追加
- v4.10.1 カレンダーJSON取り込み・貼り付け取り込み・売上明細への自動追加なしは維持

## v4.10.1 実装内容（カレンダーJSON取り込みMVP）

- 表示バージョンを v4.10.1 に更新（CSS/JSキャッシュバスターも揃え）
- 予定取り込み画面に「カレンダーJSONを取り込む」導線を追加（calendar-sync-worker 出力 JSON 用）
- `calendar-candidate-brain.js` に worker 形式 `{ items: [...] }` の解析・候補変換を追加
- `budilImport.dedupeKey` を `calendarDedupeKey` として優先利用（再取り込み重複防止）
- 既存の貼り付け取り込み・プレビュー・作業予定保存フローへ接続（売上明細への自動追加なし）
- 検証 `scripts/verify-v4101-calendar-json-file-import.mjs` を追加
- v4.10.0 実運用開始チェック以降の既存機能は維持

## v4.10.0 実装内容（実運用開始チェック）

- 表示バージョンを v4.10.0 に更新（CSS/JSキャッシュバスターも揃え）
- 経営ホームに「実運用開始チェック」を追加（最優先アクションの下）
- バックアップ・売上予定・売上確定待ち・経費入力・月次実績・データ整合・テストデータらしき予定を1か所で表示
- 次にやることを最大1件、ボタンも最大1件（既存画面へ遷移）
- テストデータ検出は読み取りのみ（自動削除なし）
- 検証 `scripts/verify-v4100-operations-start-check.mjs` を追加
- v4.9.9 予定取り込みラベル別名対応以降の既存機能は維持

## v4.9.9 実装内容（予定取り込みラベル別名対応）

- 表示バージョンを v4.9.9 に更新（CSS/JSキャッシュバスターも揃え）
- 貼り付けパーサにラベル別名対応（件名/金額/時間 等）
- 時間レンジ（10:00-12:00、10:00〜12:00）の開始/終了分解
- 金額表記（12,000円、￥12000 等）の読み取り維持
- 検証 `scripts/verify-v499-calendar-label-aliases.mjs` を追加
- v4.9.8 未来予定取り込みP0修正以降の既存機能は維持

## v4.9.8 実装内容（未来予定取り込みP0修正）

- 表示バージョンを v4.9.8 に更新（CSS/JSキャッシュバスターも揃え）
- 未来予定取り込みの除外ルールを過去復元用から分離（確度「未確定」等を誤除外しない）
- 今日より前の予定は未来取り込みでは保存対象外に変更
- `calendarDedupeKey` ベースの重複検知を強化
- 貼り付け取り込み前提の文言に整理（Googleカレンダー直接接続なしを明示）
- 0件・保存0件時の確認案内を強化
- 検証 `scripts/verify-v498-future-schedule-import-ui.mjs` を追加（UIフロー相当）
- v4.9.7 データ整合チェック以降の既存機能は維持

## v4.9.7 実装内容（データ整合チェックMVP）

- 表示バージョンを v4.9.7 に更新（CSS/JSキャッシュバスターも揃え）
- データ管理画面・経営ホーム下部に「データ整合チェック」ブロックを追加
- 売上明細・経費入力・作業予定・月次実績の入力漏れとズレを読み取り専用で点検
- 確認が必要な件数と次にやることを1件表示（ボタン最大1つ、既存画面へ遷移）
- 検証 `scripts/verify-v497-data-consistency-check.mjs` を追加
- v4.9.6 データ保護・バックアップ確認以降の既存機能は維持

## v4.9.6 実装内容（データ保護・バックアップ確認）

- 表示バージョンを v4.9.6 に更新（CSS/JSキャッシュバスターも揃え）
- バックアップ対象に売上明細・月次実績・作業予定・経費入力・設定が含まれることを画面で明示
- 復元・上書き・全データ初期化の注意文を整理（実行前バックアップを促す）
- データ概要の表記を「売上明細」「経費入力」に統一
- 検証 `scripts/verify-v496-data-backup-hardening.mjs` を追加
- v4.9.5 経営ホーム情報整理以降の既存機能は維持

## v4.9.5 実装内容（経営ホーム情報整理）

- 表示バージョンを v4.9.5 に更新（CSS/JSキャッシュバスターも揃え）
- 経営ホームの表示順を整理（最優先アクション → 経営サマリー → 利益状態 → 月次締めチェック → 経費内訳）
- 経営ホーム上の重複案内を抑え、最優先アクションを最も目立たせる
- 経費内訳・ダッシュボード詳細カードは初期折りたたみ
- 検証 `scripts/verify-v495-executive-home-hierarchy.mjs` を追加
- v4.9.4 最優先アクション以降の既存機能は維持

## v4.9.4 実装内容（経営ホーム最優先アクション）

- 表示バージョンを v4.9.4 に更新（CSS/JSキャッシュバスターも揃え）
- 経営ホーム上部に「今日の最優先アクション」を1件表示
- 売上フロー診断・利益状態・月次締めチェックの判定を合成し、優先順位で1件だけ案内
- 月次締め系は月末（25日以降）・月初（5日まで）のみ優先
- ボタンは最大1つ。既存診断ブロックは維持
- 検証 `scripts/verify-v494-executive-priority-action.mjs` を追加
- v4.9.3 月次締めチェック以降の既存機能は維持

## v4.9.3 実装内容（月次締めチェックMVP）

- 表示バージョンを v4.9.3 に更新（CSS/JSキャッシュバスターも揃え）
- 利益管理・売上管理・経営サマリーに「月次締めチェック」ブロックを追加
- 今月売上・今月経費・今月利益・売上確定待ち・売上予定・月次実績・整合チェックを1か所で表示
- 次にやることを優先順位で1件表示（ボタン1つ、既存画面へ遷移）
- 検証 `scripts/verify-v493-monthly-closing-check.mjs` を追加
- v4.9.2 経費内訳・v4.9.1 表記統一・v4.9.0 利益運用MVP・v4.8.31 売上運用MVPは維持

## v4.9.2 実装内容（経費内訳・利益改善アクション）

- 表示バージョンを v4.9.2 に更新（CSS/JSキャッシュバスターも揃え）
- 利益管理に「今月の経費内訳」（カテゴリ別集計）を追加
- 経費入力0件時の案内を追加
- 利益状態に応じた次アクションを1件表示（経費入力／赤字／利益率低下／大きいカテゴリ／問題なし）
- 次アクションボタンは1つのみ。経費入力導線は毎日やることへ維持
- 検証 `scripts/verify-v492-expense-breakdown-actions.mjs` を追加
- v4.9.1 表記統一・v4.9.0 利益運用MVP・v4.8.31 売上運用MVPは維持

## v4.9.1 実装内容（経費入力表記統一）

- 表示バージョンを v4.9.1 に更新（CSS/JSキャッシュバスターも揃え）
- 通常画面に残っていた「支出登録」を「経費入力」または「利益管理」に統一
- 利益改善ヒント・オンボーディング・経営ホーム優先候補の表記を整理
- 検証 `scripts/verify-v491-expense-wording.mjs` を追加
- v4.9.0 利益運用MVP・v4.8.31 売上運用MVPは維持

## v4.9.0 実装内容（利益運用MVP）

- 表示バージョンを v4.9.0 に更新（CSS/JSキャッシュバスターも揃え）
- 利益管理画面に「利益状態」診断ブロックを追加（売上・経費・利益・利益率・経費入力件数・次アクション）
- 経営サマリー（今月）の文言整理（売上確定→経費入力→利益集計の流れを明記）
- 経費入力と利益管理の接続を明確化（`budil_expense_records` 保存・月次実績は変更しない）
- 機能名表記を統一（売上管理・利益管理・経費入力・経営サマリー）
- 検証 `scripts/verify-v490-profit-operations-mvp.mjs` を追加
- v4.8.31 売上運用MVP・今日の経費入力・月次実績・整合チェックは維持

## v4.8.31 実装内容（売上運用MVP最終仕上げ）

- 表示バージョンを v4.8.31 に更新（CSS/JSキャッシュバスターも揃え）
- 通常画面の説明文を整理（予定取り込み・売上予定・売上確定待ち・月次実績・整合チェック・売上フロー診断）
- 過去売上復元を想起させる文言を通常画面から除去（hidden パネル・非表示UIは維持、機能は復活させない）
- 月次実績と売上明細の別管理、整合チェックの非自動同期を明記
- 検証 `scripts/verify-v4831-sales-operations-mvp.mjs` を追加
- v4.8.24〜v4.8.30 の既存機能・今日の経費入力は維持

## v4.8.30 実装内容（売上フロー診断アクション導線）

- 表示バージョンを v4.8.30 に更新（CSS/JSキャッシュバスターも揃え）
- 売上フロー診断の「次にやること」に既存画面へ移動するボタンを1つ追加
- 診断結果に応じて売上確定待ち・整合チェック・売上予定・予定取り込み・毎日やることへ遷移
- 読み取り専用のまま（データ変更なし）
- 検証 `scripts/verify-v4830-sales-diagnostics-actions.mjs` を追加
- v4.8.29 売上フロー診断 / v4.8.28 予定取り込み結果表示は維持

## v4.8.29 実装内容（売上フロー診断）

- 表示バージョンを v4.8.29 に更新（CSS/JSキャッシュバスターも揃え）
- 売上集計画面に「売上フロー診断」ブロックを追加（読み取り専用）
- 月次実績・確定売上明細・作業予定・売上予定・売上確定待ち・整合チェックを件数表示
- 状態判定と次にやることを1件だけ表示
- 予定取り込み→売上確定の運用方針を明記
- 検証 `scripts/verify-v4829-sales-flow-diagnostics.mjs` を追加
- v4.8.28 予定取り込み結果表示 / v4.8.27 売上予定→売上確定導線は維持

## v4.8.28 実装内容（予定取り込み結果見える化）

- 表示バージョンを v4.8.28 に更新（CSS/JSキャッシュバスターも揃え）
- 予定取り込み後に読み取り・保存・重複・対象外件数の結果サマリーを表示
- 0件時は原因候補（貼り付け・今日以降・金額・対象外ワード）を案内
- 売上明細未登録・次の確認先（売上予定）を明記し、導線ボタンを追加
- 金額なし・キャンセル・見積等は対象外として保存しない（売上予定にも含めない）
- 検証 `scripts/verify-v4828-future-schedule-import-results.mjs` を追加
- v4.8.27 売上予定→売上確定導線 / v4.8.26 売上予定サマリー / v4.8.25 近未来予定取り込みは維持

## v4.8.27 実装内容（売上予定→売上確定導線）

- 表示バージョンを v4.8.27 に更新（CSS/JSキャッシュバスターも揃え）
- 売上予定と売上確定待ちの重複表示を防止（作業日当日以降は確定待ちへ、未来のみ売上予定）
- 作業確定時に `calendarDedupeKey` / `sourceCandidateId` を売上側へ引き継ぎ
- 毎日やることの文言・セクション順を最小整理（売上予定を経費入力の後・手入力売上の前）
- 検証 `scripts/verify-v4827-schedule-revenue-flow.mjs` を追加
- v4.8.26 売上予定サマリー / v4.8.25 近未来予定取り込み / v4.8.24 月次実績は維持

## v4.8.26 実装内容（売上予定見える化）

- 表示バージョンを v4.8.26 に更新（CSS/JSキャッシュバスターも揃え）
- 今日以降の `budil_work_orders` から売上予定（未確定）を集計・表示
- 経営ホーム・ダッシュボード・売上登録・毎日やることに売上予定サマリーを追加
- 今月の予定件数・予定金額・直近3件を表示（確定売上・月次実績とは合算しない）
- 金額なし・対象外ワード・売上確定済み・過去日付は除外
- 検証 `scripts/verify-v4826-upcoming-revenue-schedule.mjs` を追加
- v4.8.25 近未来予定取り込み / v4.8.24 月次実績ベース表示 / v4.8.23 経費入力 / v4.8.22 売上確定待ちは維持

## v4.8.25 実装内容（近未来予定取り込み）

- 表示バージョンを v4.8.25 に更新（CSS/JSキャッシュバスターも揃え）
- 「予定取り込み」画面を近未来予定取り込みとして文言整理（過去売上復元を想起させない）
- 今日以降の予定取り込みを主対象にし、過去日付はプレビューで注意表示
- 取り込み時は `budil_work_orders` に作業予定として保存（`candidateStatus: 作業予定に追加済み`）
- 予定取り込みだけでは `budil_revenue_records` に入れない（作業日後は売上確定待ちへ）
- `calendarDedupeKey` による重複防止は維持
- 検証 `scripts/verify-v4825-future-schedule-import.mjs` を追加
- v4.8.24 月次実績ベース表示・整合チェック / v4.8.23 今日の経費入力 / v4.8.22 売上確定待ちは維持

## v4.8.24 実装内容（売上正本整理・予定取り込み）

- 表示バージョンを v4.8.24 に更新（CSS/JSキャッシュバスターも揃え）
- 過去売上復元のユーザー入口を非表示（過去分復元モードパネル hidden、朝レポート該当セクション hidden）
- 「予定取り込み」導線で近未来カレンダー予定の貼り付け・作業予定保存は維持
- `RevenueSummaryBrain` / `MonthlyResultsBrain` で月次実績がある月は集計・今月サマリーに月次実績ベース表示
- 売上明細合計との差額・状態（一致/差額あり/月次実績のみ/明細のみ）を整合チェックで表示
- `budil_revenue_records` への月次実績由来仮レコード追加なし。既存データ削除なし
- 検証 `scripts/verify-v4824-sales-monthly-reconciliation.mjs` を追加
- v4.8.23 今日の経費入力 / v4.8.22 売上確定待ちは維持

## v4.8.23 実装内容（毎日やることに今日の経費入力）

- 表示バージョンを v4.8.23 に更新（CSS/JSキャッシュバスターも揃え）
- 毎日やることに「今日の経費入力」を追加（売上確定待ちの下、手入力売上の上）
- 日次カテゴリ7種（人件費・薬剤・材料・交通・燃料・外注費・広告費・消耗品・その他）で最小入力
- `Storage.addExpenseRecord()` / `budil_expense_records` に保存（`source: daily-action-expense`）
- 月次実績への自動反映なし。利益サマリー優先ロジックは維持
- 今日の最優先から支出登録系 profit 候補を除外（経費入力欄を主導線に）
- `budil_expense_records` を PROTECTED_DELETE_KEYS に追加
- 検証 `scripts/verify-v4823-daily-expense-input.mjs` を追加
- v4.8.22 売上確定フロー / v4.8.21 売上確定待ち / v4.8.20 外部確認サマリー / v4.8.16 GA4/SC/GBP解析 / v4.8.8安全ガード / v4.8.12過去売上復元は維持

## v4.8.22 実装内容（売上確定フロー軽微修正）

- 表示バージョンを v4.8.22 に更新（CSS/JSキャッシュバスターも揃え）
- 毎日やることで売上未登録作業を「売上確定待ち」に集約し「今日の最優先」から除外
- 過去売上復元1件確定でモーダル入力値（日付・顧客名・作業内容・金額・メモ・支払い等）をpayloadに確実反映
- 通常売上フォームで actualRevenueId 既存時は売上追加前にブロック
- 検証 `scripts/verify-v4822-revenue-confirmation-hardening.mjs` を追加
- v4.8.21 売上確定待ちMVP / v4.8.20 外部確認サマリー / v4.8.16 GA4/SC/GBP解析 / v4.8.8安全ガード / v4.8.12過去売上復元は維持

## v4.8.21 実装内容（売上確定待ちMVP）

- 表示バージョンを v4.8.21 に更新（CSS/JSキャッシュバスターも揃え）
- 毎日やることに「売上確定待ち」を追加（作業完了済み / 過去予定 / 過去売上復元、合計最大3件）
- 作業予定から既存作業後確定モーダルで売上確定（sourceWorkOrderId / actualRevenueId 連携）
- 過去売上復元の1件確定を追加（一括登録と同じ安全判定・バックアップを共有）
- 手入力売上フォームを `<details>` 初期閉じの補助扱いに変更
- 今日の最優先から売上未登録作業の重複表示を除外
- 売上確定後に口コミ/フォロー/売上一覧導線を表示
- v4.8.20 外部確認サマリー / v4.8.16 GA4/SC/GBP解析 / v4.8.8安全ガード / v4.8.12過去売上復元は維持
- 検証 `scripts/verify-v4821-revenue-confirmation-queue.mjs` を追加

## v4.8.20 実装内容（ダッシュボード外部確認の軽量化）

- 表示バージョンを v4.8.20 に更新（CSS/JSキャッシュバスターも揃え）
- ダッシュボード下部の外部確認ブロックを初期表示サマリー化（保存済み / 未確認 / 改善リスト件数 + サイト確認記録導線）
- 外部確認の詳細（保存済みレポート・未確認項目・改善リスト・最新レポート詳細）は `<details>` で初期閉じ
- データ管理バックアップ説明の `今日やること（タスク）` → `毎日やること（タスク）`
- 毎日やることの改善リスト周辺に「時間がある時の次の一手」説明を追加
- v4.8.19 毎日やること導線 / v4.8.16 GA4/SC/GBP解析 / v4.8.8安全ガード / v4.8.12過去売上復元は維持
- 検証 `scripts/verify-v4820-dashboard-compact.mjs` を追加

## v4.8.19 実装内容（導線整理・毎日やること再設計）

- 表示バージョンを v4.8.19 に更新（CSS/JSキャッシュバスターも揃え）
- UI名称 `今日やること` → `毎日やること`（内部キー・localStorageは互換維持）
- 毎日やること画面を再設計（最優先 / 売上登録 / 直近予定 / 改善リスト / 折りたたみ履歴）
- 経営ホームを整理（毎日やること導線・直近予定・集客管理導線、初回ガイド・重複クイックを折りたたみ）
- ダッシュボード・ガイド・クイックボタンの旧名称を具体名に置換
- サイト確認記録を1画面内に整理（保存→改善リスト→確認履歴）
- 集客施策メモハブに各セクション概要を表示
- v4.8.18具体名整理 / v4.8.16 GA4/SC/GBP解析 / v4.8.8安全ガード / v4.8.12過去売上復元は維持
- 検証 `scripts/verify-v4819-navigation-labels.mjs` を追加

## v4.8.18 実装内容（具体名ナビ整理）

- 表示バージョンを v4.8.18 に更新（CSS/JSキャッシュバスターも揃え）
- 受付・予約 + 作業予定を左メニュー `カレンダー登録` 1入口に統合（画面内は受付入力 → 作業予定登録の流れ）
- `予定作成` / `予定候補` を `過去売上復元` / `復元対象` など具体名に変更
- `月次実績` → `月次実績入力`、`利益サマリー` → `支出登録・計算`
- `外部確認` → `サイト確認記録`（確認履歴は画面内に統合、独立メニュー削除）
- `施策メモ` → `集客施策メモ`（検索需要 / 投稿・集客ネタ / 調査メモ / 広告メモ）
- UI上から `外部確認プロンプト` を排除（アクセス確認用の文をコピー / カレンダー確認用の文をコピー）
- 改善リスト / 今日やること導線、空状態説明を維持・更新
- localStorageキー・既存機能・v4.8.16 GA4/SC/GBP解析・v4.8.8安全ガード・v4.8.12過去分復元モードは維持
- 検証 `scripts/verify-v4818-navigation-labels.mjs` を追加

## v4.8.17 実装内容（ナビ整理・名称統一・導線改善）

- 表示バージョンを v4.8.17 に更新（CSS/JSキャッシュバスターも揃え）
- 左メニューを `集客管理` / `記録` / `営業管理` に整理。需要レーダー・需要ピックアップ・需要リサーチ・広告・集客支援は `施策メモ` 入口に統合
- UI名称を統一：`改善リスト`、`外部確認`、`確認履歴`、`経営メモ`、`予定作成`
- `行動候補` / `改善アクション候補` / `今日やること候補` などの似た `〜候補` 名称をUIから排除
- アクセス分析から改善リスト追加後に、保存先と次の行動（今日やることへ / 改善リストを見る / この画面に残る）を表示
- 改善リスト各項目に `今日やることへ追加` / `対応済み` / `必要無し` を整理。今日やること側に `出どころ` を表示
- 改善リスト・作業予定・今日やることの空状態説明を追加
- localStorageキー・既存機能・v4.8.16 GA4/SC/GBP解析・v4.8.14名称整理・v4.8.8安全ガード・v4.8.12過去分復元モードは維持
- 検証 `scripts/verify-v4817-navigation-labels.mjs` を追加

## v4.8.16 実装内容（アクセスKPIセクション別抽出精度修正）

- 表示バージョンを v4.8.16 に更新（CSS/JSキャッシュバスターも揃え）
- `Search Console` / `Googleビジネスプロフィール` / `GA4` / `問い合わせ導線` / `LP別アクセス上位` セクション単位のKPI抽出を追加
- Search Console の `表示回数` / `クリック数` / `検索CTR` を GA4・GBP と混同しないようセクション内で抽出
- GBP の `表示` / `クリック` / `電話` をセクション内で抽出。空欄は0ではなく `null` / 未確認のまま
- `LP別アクセス上位` の番号付きリスト（例: `1. 完全分解LP：140`）から上位LPを抽出し、プレビュー/KPIカードに表示
- GA4総量の `accessCount` ラベルから `表示回数` を除外し、Search Console 表示回数の誤抽出を防止
- 既存の GA4 / 問い合わせ導線 / インライン形式（`Search Console 表示回数：` 等）の抽出は維持
- v4.8.8安全ガード、v4.8.12過去分復元モード、v4.8.14名称整理は維持
- 検証 `scripts/verify-v4816-analytics-section-parsing.mjs` を追加

## v4.8.15 実装内容（アクセスKPIスナップショット取り込みMVP）

- 表示バージョンを v4.8.15 に更新（CSS/JSキャッシュバスターも揃え）
- `集客・外部チェック > アクセス分析` の外部レポート取り込みに、日次KPIプレビューを追加
- GA4 / Search Console / Googleビジネスプロフィール貼り付け結果から、アクセス数、ユーザー数、新規ユーザー、セッション数、検索流入、問い合わせ導線クリック、LINEクリック、電話タップ、フォームクリック、Search Console表示/クリック/CTR、GBP表示/クリック/電話を抽出
- 新規 localStorage キー `budil_analytics_snapshots` を追加（既存 `budil_analytics_records` はページ別記録として維持）
- 保存前プレビュー、完全一致 `rawTextHash` + 対象期間による重複警告、保存後KPIカード、簡易分析、行動候補化を追加
- 売上目標との連動は `budil_revenue_settings` / `budil_revenue_records` の読み取り専用参照のみ。売上データには書き込まない
- 外部確認プロンプトに、対象期間・総量KPI・Search Console・GBP項目を追加
- v4.8.8安全ガード、v4.8.12過去分復元モード、v4.8.14名称整理は維持
- 検証 `scripts/verify-v4815-analytics-kpi-snapshots.mjs` を追加

## v4.8.14 実装内容（集客クイックボタン旧名称修正）

- 表示バージョンを v4.8.14 に更新（CSS/JSキャッシュバスターも揃え）
- 経営ホームのクイックボタンに残っていた「集客・需要」を「集客・外部チェック」に変更
- 既存機能、localStorageキー、保存構造は変更なし
- v4.8.8安全ガードとv4.8.12過去分復元モードは維持

## v4.8.13 実装内容（集客・外部チェックの名称・配置整理）

- 表示バージョンを v4.8.13 に更新（CSS/JSキャッシュバスターも揃え）
- 集客・需要グループを「集客・外部チェック」として整理
- 画面上の「ブラウザー番頭連携」を「外部レポート取り込み」に変更
- 画面上の「ブラウザー番頭プロンプト」を「外部確認プロンプト」に変更
- 広告系の表示を「広告・集客支援」「広告・集客メモ」へ寄せた
- 外部チェック保存・一覧・行動候補化、アナリティクス取り込み、広告費チェック、過去分復元モードの保存ロジックは変更なし
- 既存localStorageキーと保存構造は変更なし
- 検証 `scripts/verify-v4813-marketing-external-check-labels.mjs` を追加

## v4.8.12 実装内容（過去分復元モードの安全説明追加）

- 表示バージョンを v4.8.12 に更新（CSS/JSキャッシュバスターも揃え）
- 予定候補画面の `過去分復元モード` パネル内に安全説明を追加
- 一括売上登録前に安全バックアップを作成することを画面上に明記
- 既存売上は上書きせず、新規分だけ追加することを明記
- 元のカレンダー候補は削除しないことを明記
- 売上実績候補が0件のときは一括売上登録できないことを明記
- キャンセル、見積、日程調整中、金額なし、重複疑いは一括登録対象外であることを明記
- 一括売上登録ロジック、重複判定、バックアップ処理、operation log は変更しない

## v4.8.11 実装内容（Googleカレンダー過去分復元モード）

- 表示バージョンを v4.8.11 に更新（CSS/JSキャッシュバスターも揃え）
- カレンダー予定候補に `過去分復元モード` を追加
- 2026年4月〜6月など任意の過去期間を指定し、過去日付・金額あり・対象外ワードなし・既存売上重複なしの候補を `売上実績候補` として分類
- 対象外候補・重複疑い・売上実績候補の件数と合計金額を表示
- 一括売上登録は既存売上を上書きせず、`calendarDedupeKey` / `sourceCandidateId` を売上側へ保持
- 登録前に売上・作業予定の安全バックアップを作成し、候補状態を `converted` に更新
- operation log `calendar_past_candidates_bulk_converted_to_revenue` を記録
- 検証 `scripts/verify-calendar-past-recovery.mjs` を追加

## v4.8.10 実装内容（必要無し候補の表示・ログ重複修正）

- 表示バージョンを v4.8.10 に更新（CSS/JSキャッシュバスターも揃え）
- 経営ホームの今日やること候補（外部チェックcompact表示）にも「必要無し」ボタンを表示
- 既に `not_needed` の候補を再処理しても `action_candidate_not_needed` を重複記録しないように保存処理を冪等化
- 最優先候補のイベントバインドに二重発火防止ガードを追加
- 売上・請求書・受付・作業予定は変更せず、v4.8.8 の削除ガードと空配列上書き防止を維持
- 検証 `scripts/verify-v4810-not-needed-fixes.mjs` を追加

## v4.8.9 実装内容（必要無しアクション候補）

- 表示バージョンを v4.8.9 に更新（CSS/JSキャッシュバスターも揃え）
- 最優先3つ、今日やること候補、行動候補に「必要無し」ボタンを追加
- 「必要無し」は削除ではなく `not_needed` 状態として保存し、通常候補一覧からだけ外す
- 外部チェック由来の候補は `budil_action_candidates.status = not_needed` で永続化
- 経営ホームの最優先候補は `budil_action_candidate_states` に `not_needed` 状態を保存
- `Storage.recordOperationLog` で `action_candidate_not_needed` / `action_candidate_state_changed` を記録
- 売上・請求書・受付・作業予定は変更せず、v4.8.8 の削除ガードと空配列上書き防止を維持
- 検証 `scripts/verify-v489-not-needed-action-candidates.mjs` を追加

## v4.8.8 実装内容（データ保護・削除事故再発防止ガード）

- 表示バージョンを v4.8.8 に更新（CSS/JSキャッシュバスターも揃え）
- `recovery/` を `.gitignore` に追加し、復元調査ファイルをgit管理対象外に固定
- 重要データ削除前の安全バックアップ `budil_safety_backups` と操作ログ `budil_operation_logs` を追加
- 売上削除は対象ID必須、存在しないID・最後の1件削除・件数不一致・空配列上書きを保存前に停止
- テストデータ削除は `isTest: true` または `testRunId` 対象だけに限定し、顧客名一致や全件削除を禁止
- 受付の「入力をクリア」はAI貼り付け欄・フォーム・ドラフト表示のみを消し、保存済み売上/請求書/受付/作業予定には触らない方針をverifyで確認
- データ診断に売上・請求書・受付・作業予定・安全バックアップ・操作ログ件数と、売上0件警告/前回診断からの売上減少警告を追加
- Cursor / Browser Automation は実データ削除禁止、localStorage直接操作禁止、公開URL確認後も `budil_revenue_records` を直接 `[]` にしない
- 検証 `scripts/verify-v488-data-safety.mjs` を追加

## v4.8.7 実装内容（受付入力クリア・依頼元別粗利率自動入力・次の一手画面整理）

- 表示バージョンを v4.8.7 に更新（CSS/JSキャッシュバスターも揃え）
- 依頼元別の粗利率初期値を追加（ヤマダ60%、くらしのマーケット80%、LP100%）
- 110番・コープ・その他は粗利率を自動入力せず、手入力値を尊重
- 売上登録フォームに粗利率入力欄を追加し、受付/作業予定からの売上反映時も初期値を自動入力
- 受付フォームのボタンを「入力をクリア」に変更し、AI貼り付け欄・入力中フォーム・ドラフト表示をまとめてクリア
- 受付保存後、作業予定作成後、受付から売上登録へ進んだ後に入力中フォームを自動クリア
- 「受付からの次の一手」セクションを通常表示から外し、受付カード主導線を正本として維持
- 受付→作業予定→売上フロー、依頼元6択、売上二重作成防止は維持
- 検証 `scripts/verify-v487-input-clear-and-margin.mjs` を追加

## v4.8.6 実装内容（受付→作業予定→売上の一本道化）

- 表示バージョンを v4.8.6 に更新（CSS/JSキャッシュバスターも揃え）
- 依頼元マスターを `LP` / `110番` / `くらしのマーケット` / `ヤマダ` / `コープ` / `その他` に統一
- 受付・作業予定・売上・作業完了の依頼元選択を共通化し、既存値も表示できるように維持
- 受付から作業予定作成時に `relatedWorkOrderId` / `relatedWorkOrderIds` を受付へ保存
- 作業予定側に `intakeId` / `receptionIntakeId` / `sourceIntakeId` を保持
- 作業完了後・売上保存後に受付へ `relatedRevenueId` を戻し、売上側にも受付IDを保持
- 受付カードの主ボタンを、作業予定あり・作業完了・売上登録済みに応じて「作業予定を開く」「売上登録へ進む」「売上を開く」に遷移
- 受付由来の売上二重作成を通常導線で防止
- 検証 `scripts/verify-v485-source-options.mjs` / `scripts/verify-v486-reception-flow.mjs` を追加
- localStorageキー・既存データ移行・backup/restore形式・linked/payment/taxSettings は非変更

## v4.8.4 実装内容（受付カード主導線整理・重複ボタン削減）

- 表示バージョンを v4.8.4 に更新（CSS/JSキャッシュバスターも揃え）
- 受付保存カードの通常表示を「状態に応じた主ボタン1つ + 状態ラベル + 詳細操作」に整理
- 「売上候補にする」は通常UIから非表示化し、既存関数・既存データ構造は削除しない方針を維持
- 「今日やることに追加」「編集」「完了」「保管」などの補助操作は詳細操作へ移動
- 経営ホームの新規受付カードも同じ主導線に揃え、重複ボタンを非表示化
- 受付の workflow 状態判定 `ReceptionBrain.getWorkflowState()` を追加
- 受付主導線の簡易検証 `scripts/verify-reception-actions.mjs` を追加
- 売上・請求書・入金予定・linked/payment/taxSettings・バックアップ形式は非変更

最終更新: 2026-06-27

## v4.8.3 実装内容（受付入力の視認性・AI結果反映改善）

- 表示バージョンを v4.8.3 に更新（CSS/JSキャッシュバスターも揃え）
- 受付画面（次の一手カード・入力フォーム・保存一覧）のライトカード上文字色を濃くし、disabledボタンも読めるコントラストに改善
- AI番頭受付結果パーサーを日本語ラベル形式（氏名/住所/日付/時間/補足など）に対応
- 住所の複数行結合（郵便番号＋続き行）に対応
- 日付＋時間を希望日フィールドへ結合（AI貼り付け値を優先）
- 補足箇条書きを受付メモへ保持（箇条書き記号は整理して保存）
- 次の一手カードに不足項目表示・入力中ドラフトからの地図/コピー導線を追加
- パーサー簡易検証 `scripts/verify-intake-parser.mjs` を追加
- 売上・請求書・入金予定・バックアップ・データ診断・linked/payment/taxSettings は非変更

## v4.8.2 実装内容（linked一対一安全修正）

- 表示バージョンを v4.8.2 に更新（CSS/JSキャッシュバスターも揃え）
- `PaymentBrain.linkRevenueAndDocument()` で `linkedDocumentId` / `linkedRevenueId` の一対一を保証
- 新しい linked 作成時に、同じ請求書/売上を指す古い相手側リンクを解除
- 売上削除・請求書削除時に、相手側の orphan linked ID を自動解除
- 既に linked 済みの請求書から「売上登録に反映」しても新規売上を作らず、linked 売上を開く
- 売上→請求書再作成時は古い請求書リンクを残さず、新しい請求書へ一対一で付け替え
- 売上金額・請求書明細・payment fields・taxSettings・バックアップキーは変更しない
- linked安全検証スクリプト `scripts/verify-v482-linked.mjs` を追加

## v4.8.1 実装内容（データ診断クラッシュ修正・バックアップ安全確認）

- 表示バージョンを v4.8.1 に更新（CSS/JSキャッシュバスターも揃え）
- `Storage.runDataDiagnostics()` の `todayDiag is not defined` クラッシュを修正（関数先頭で共通定義）
- FollowUpBrain 診断ブロックに try/catch を追加し、部分失敗でも診断全体が落ちないよう防御
- データ管理・診断・復元プレビュー周りのスマホ横スクロールを CSS で抑制
- バックアップ/復元 E2E はローカル `scripts/verify-v481.mjs` で確認（公開URLでは破壊的復元は手動承認時のみ）
- v4.8.0 公開URL確認で残った v480 テストデータは Cursor 側 Browser Automation localStorage に残存の可能性あり（クリーンアップ注意）

## v4.8.0 実装内容（データ管理・バックアップ復元チェックMVP）

- 表示バージョンを v4.8.0 に更新（CSS/JSキャッシュバスターも揃え）
- バックアップJSONに `backupVersion` / `appVersion` / `dataKeys` メタ情報を追加
- 復元前プレビュー・コンソールで linked / payment fields / taxSettings の整合性を確認可能に
- 復元前確認メッセージを「現在データ上書き・先にバックアップ推奨」文言へ統一
- データ診断に請求書/見積書・月次実績・外部チェック・入金待ち・linked・payment欠落を追加
- 復元後の再描画に入金予定・請求書・利益・月次実績・外部チェックを追加
- 既存 localStorage キー・バックアップ形式は維持（売上集計・linked同期・入金予定一覧は非変更）

## v4.7.1 実装内容（入金・請求書UX小修正）

- 表示バージョンを v4.7.1 に更新（CSS/JSキャッシュバスターも揃え）
- 経営ホーム回収状況カードに「来月入金予定」を追加（`PaymentBrain.summarizeReceivables()` 共通ロジック）
- linked切れデータに安全な操作導線を追加（リンク解除 / 請求書を再作成 / 売上登録に反映）
- リンク解除は元データを削除せず、売上・請求書金額も変更しない
- 売上→請求書作成時の件名初期値をメモ/内容優先に変更（`DocumentsBrain.buildInvoiceFromRevenue()`）
- 売上集計・linked同期・入金済み操作・請求書作成/売上反映の既存挙動は維持

## v4.7.0 実装内容（入金予定一覧・回収管理の見やすさ改善MVP）

- 表示バージョンを v4.7.0 に更新（画面表示は今後 v4.7.x の3段階程度で管理）
- 入金予定画面上部にサマリーカードを追加（入金待ち合計 / 今月入金予定 / 来月入金予定 / 入金遅れ）
- 入金予定一覧にフィルターを追加（すべて / 今月 / 来月 / 遅れ / 法人月末請求 / くらし / その他）
- 並び順を改善（入金遅れ優先 → 入金予定日が近い順 → 日付なしは最後）
- 一覧カードの情報整理（相手先・件名・未入金額・支払方法・予定日・入金状態・元データ・経過表示・操作ボタン）
- 操作ボタンを整理（入金済み / 詳細 / 請求書を開く / 売上を開く）
- 元データラベルを統一（`元データ：売上＋請求書` / `元データ：請求書` / `元データ：売上`）
- linked切れデータの表示（`linked元の売上が見つかりません` / `linked先の請求書が見つかりません`）
- 売上集計・linked同期・入金済み操作・請求書作成/売上反映の既存挙動は維持

## v4.6.0 実装内容（売上から請求書作成・linked導線MVP）

- 表示バージョンを v4.6.0 に更新（画面表示は今後 v4.6.x の3段階程度で管理）
- 売上一覧に「請求書作成」ボタンを追加（未linked売上のみ）
- linked済み売上は「請求書を開く」「請求書 linked済み」表示（二重作成防止）
- linked請求書が削除済みの場合は「linked請求書が見つかりません」を表示（画面は壊れない）
- `DocumentsBrain.buildInvoiceFromRevenue()` で売上データから請求書フォームを自動入力
- 請求書合計は売上金額を内税で初期維持（外税に変更した場合は金額差異警告）
- 保存時に `linkedDocumentId` / `linkedRevenueId` を相互保存
- 入金状態・支払方法・入金予定日・入金額を引き継ぎ、以後は `PaymentBrain.syncLinkedPayment()` で同期
- 入金予定一覧では linked 売上＋請求書を1件表示（請求書優先）
- 売上レコードは増やさず、売上金額・売上集計にも影響しない
- 請求書→売上登録反映の既存導線は維持

## v4.4.9.3.1 実装内容（入金予定日自動入力の軽微UX修正）

- 表示バージョンを v4.4.9.3.1 に更新
- CSS/JS のキャッシュバスターを `v4.4.9.3.1` に更新
- 現金選択時の入金日・入金予定日は、売上日または請求日/発行日を基準に設定
- 売上日・請求日/発行日が空の場合のみ今日を使用
- 支払方法「その他」または旧 `card` の自動計算時は入金予定日を空にし、手入力を前提にする
- 「その他」選択後に手入力した入金予定日は保存・維持
- 売上集計、linked同期、入金予定一覧の重複防止には影響しない

## v4.4.9.3 実装内容（支払方法別 入金予定日自動入力MVP）

- 表示バージョンを v4.4.9.3 に更新
- CSS/JS のキャッシュバスターを `v4.4.9.3` に更新
- 支払方法を実運用ベースの9種類に更新（現金 / 銀行振込 / タッチ決済 / オンライン決済 / Squareカード決済 / くらし後払い / くらしカード決済 / 法人月末請求 / その他）
- 旧 `card` は「カード決済（旧）」として読み込み互換を維持
- 支払方法変更時に入金予定日を自動入力し、手入力後は「自動計算」ボタンで再計算可能
- 入金予定日ルール: 現金=当日、銀行振込/オンライン決済/くらし後払い/法人月末請求=翌月末、タッチ決済=1〜4日は当月5日/5日以降は翌月5日、Square=水曜以前は同週金曜/木曜以降は翌週金曜
- くらしカード決済は毎月1日払・4営業日前締として計算（営業日は月〜金、土日のみ除外、祝日は未対応）
- 法人月末請求は初期値を翌月末にし、翌々月末払いは手入力で変更
- 入金予定日の自動入力は売上集計・請求書ステータス・入金済み判定を変更しない
- linked同期、入金予定一覧の重複防止、入金待ち補正は維持

## v4.4.9.2.2 実装内容（請求書→売上 linked入金同期修正）

- 表示バージョンを v4.4.9.2.2 に更新
- CSS/JS のキャッシュバスターを `v4.4.9.2.2` に更新
- `PaymentBrain.syncLinkedPayment()` を強化し、請求書側で入金済み/入金待ちにした時に linked売上側へ確実に同期
- 売上側で入金済み/入金待ちにした時の linked請求書側同期も維持
- linked先の探索を `document.linkedRevenueId` と `revenue.linkedDocumentId` の両方から行うよう防御
- 同期時の `paidAmount` / `unpaidAmount` は各レコード自身の `total` / `amount` で補正
- 入金予定一覧の linked重複防止、請求書優先表示、売上集計非影響は維持

## v4.4.9.2.1 実装内容（入金待ち切替時の未入金額補正）

- 表示バージョンを v4.4.9.2.1 に更新
- CSS/JS のキャッシュバスターを `v4.4.9.2.1` に更新
- 現金以外の支払方法へ変更した直後は、自然な初期値として入金状態を「入金待ち」に補正
- 入金待ち時は `paidAmount=0` / `unpaidAmount=total` / `paidDate=""` に補正
- 入金済み時は `paidAmount=total` / `unpaidAmount=0` / `paidDate=売上日または発行日` に補正
- 一部入金時は `paidAmount` を 0〜total に丸め、`unpaidAmount=total-paidAmount` に補正
- 請求書フォームにも同じ補正を適用
- 売上金額そのものは変更せず、売上集計には影響させない
- linked同期・入金予定一覧の重複防止は維持

## v4.4.9.2 実装内容（入金予定・支払方法管理MVP）

- 表示バージョンを v4.4.9.2 に更新
- 売上・請求書に支払方法（7種類）・入金状態・入金予定日・入金額を追加
- 売上は作業完了ベースで確定、入金管理は回収状況の見える化（仮売上は作らない）
- `linkedDocumentId` / `linkedRevenueId` で売上と請求書の入金状態を同期
- 「売上・利益」カテゴリ内に「入金予定」一覧を追加（リンク済みは重複表示しない）
- 経営ホームに入金待ち合計・今月入金予定・入金遅れ件数カードを追加
- 入金状態は売上集計（確定売上）に影響しない
- コープ・ヤマダ/エソラは法人月末請求、くらし系は後払い/カード決済で入金予定管理
- `PaymentBrain` 共通モジュールで画面間の表示・同期を統一
- バックアップ/復元で payment fields と linked ID を保持

### v4.4.9.2 お金まわり点検結果（2026-06-25 / Codexローカル確認）

- 重大な売上二重計上・請求書作成だけでの売上確定・入金状態変更による売上増減はローカルロジック上なし
- 現金売上、くらし後払い売上、法人月末請求売上、請求書単体、請求書→売上登録反映の主要シナリオを `PaymentBrain` / `DocumentsBrain` / `RevenueBrain` で確認
- linked ID 付き売上＋請求書は入金予定一覧で1件に集約され、請求書優先表示になることを確認
- 入金済み変更・入金待ち戻しの linked ID 同期をローカルモックで確認
- 売上集計（作業完了ベース）と入金管理（回収状況）は分離され、入金済み化で売上予定額が増えないことを確認
- 税・端数設定は外税13,000円→税1,300円/合計14,300円、内税13,000円→税抜11,819円/税1,181円を確認
- バックアップ対象に `budil_revenue_records` / `budil_documents` が含まれ、payment fields / linked ID / `taxSettings` は保持対象
- 修正: 一部入金の入金額が合計を超える旧/手入力データを合計額で上限補正
- 修正: 入金状態「取消」で以前の入金額が回収済み集計に残らないよう補正
- 修正: linked 請求書が入金待ちで、売上側だけ入金済みになっている不整合データでも入金予定一覧から隠れないよう防御
- Browser Automation確認は Cursor 側で実施予定

## v4.4.9.1 実装内容（請求書・見積書 税・端数設定対応）

- 表示バージョンを v4.4.9.1 に更新
- 請求書・見積書フォームに折りたたみ式「税・端数設定」を追加
- 書類ごとに消費税表示方式（外税/内税）、税率、端数処理、単位欄、内訳表示を保存
- 請求書・見積書のデフォルトは外税（内税は特殊ケースとして選択可能）
- `budil_documents` に `taxSettings` を追加（既存 `taxMode` から互換補完）
- 内税13,000円・10%・切り捨て → 税抜11,819円 / 税1,181円
- 印影表示・印刷/PDF・売上登録反映ボタンは維持（自動売上確定なし）
- 見積書→請求書変換時に税設定を引き継ぎ

## v4.4.9 実装内容（請求書・見積書MVP）

- 表示バージョンを v4.4.9 に更新
- 「売上・利益」カテゴリ内に「請求書・見積書」を追加（新しい番頭は作らない）
- 請求書・見積書の作成・保存・一覧・編集・削除・プレビュー・印刷/PDF
- 印影画像 `assets/bc-service-seal.jpg`（BCサービス南城）を請求書・見積書に表示
- localStorage キー `budil_documents` を追加（既存キーは変更なし）
- 請求書：税込入力 / 見積書：税抜入力（10%固定）
- 見積書から請求書への変換（元見積は「請求書へ変換済み」）
- 請求書詳細に「売上登録に反映」ボタン（手動反映、自動売上確定なし）
- データバックアップ/復元に `budil_documents` を追加
- マネーフォワード連携・Google API / 会計API連携は今回含めない
- 将来的には売上登録・入金管理・月次実績連携を検討

## v4.4.8 実装内容（アナリティクス外部チェック運用MVP）

- 表示バージョンを v4.4.8 に更新
- 外部チェック保存データの **保存ID** を画面表示（最新レポート・履歴・経営ホームカード）
- `## 注意・ノイズ候補` セクションのパース・表示に対応（既存 `## 注意・未確認` も維持）
- 今日やること候補の注記を「外部チェック由来の候補です。売上確定ではありません。」に整理
- 外部チェック画面の説明文を追加（GA4・Search Console・GBP → 今日やること候補）
- `playbooks.md` にアナリティクス外部チェック運用プレイブックを正式化
- 原則期間を直近28日間と明記（画面上の表示期間フォールバックあり）
- Google API / OAuth / バックエンド連携は将来検討として記録
- 既存 localStorage キー・既存保存レポート互換を維持

## v4.4.7 実装内容（経営番頭 UI整理・番頭名統合MVP）

- 表示バージョンを v4.4.7 に更新
- 左メニューを業務カテゴリ単位に再整理（経営ホーム / 今日やること / 受付・予定 / 売上・利益 / 集客・需要 / レポート・記録 / 設定・バックアップ）
- ユーザー向け表示名から「〇〇番頭」を基本廃止（アプリ全体名「経営番頭」は維持）
- ホームの「よく使うメニュー」を4本柱に整理（受付・予定 / 売上・利益 / 集客・需要 / 今日やること）
- 補助導線（月次実績を入れる / 外部チェックを保存 / 朝レポートを見る）を小さめボタンで配置
- 各画面の見出しを整理（例：売上番頭→売上登録、利益番頭→利益サマリー、需要番頭→需要ピックアップ）
- 内部コード構造・localStorageキー・data-view ID は変更なし
- 既存機能は削除せずメニュー上で統合

## v4.4.6 実装内容（月次実績→利益番頭反映）

- commit: `493b14b`
- 対象月（基本は今月 `YYYY-MM`）に `budil_monthly_results` がある場合、利益番頭サマリーで月次実績を優先表示
- 二重計上防止（月次実績優先時は売上明細・支出明細をサマリーに加算しない）
- 集計元注記「月次実績を優先表示中（売上明細とは別管理）」
- 経営司令塔ホームの売上/利益グリッドへ反映
- 朝レポートの売上/利益セクションへ反映
- 月次実績の保存・編集・削除後に利益番頭を再描画（`renderProfitView`）
- 月次実績を削除すると従来の明細集計へ戻る
- 広告費のみ、支出明細（`budil_expense_records` の広告費カテゴリ）を併用参照

## v4.4.5 実装内容（月次実績・外注費追加）

- 月次実績に「外注費」フィールド `outsourcingCost` を追加
- 利益計算式：
  `利益 = 売上 - 手数料 - 材料費 - 人件費 - 外注費 - その他費用`
- フォーム・一覧・編集復元・利益自動計算に外注費を反映
- CSV新9列形式（外注費列あり）に対応
- CSV旧8列形式も互換（外注費は `0` 扱い）
- 既存データに `outsourcingCost` がなくても `0` 扱いで動作

## v4.4.4 実装内容（月次実績一括取り込みMVP）

- 新規 localStorage キー: `budil_monthly_results`
- `js/monthly-results-brain.js` 新規追加（利益計算・CSV解析）
- 月次実績画面（サイドバー「月次実績」）
- 1ヶ月ずつ入力（対象月・売上・手数料・材料費・人件費・その他費用・利益・メモ）
- CSV一括取り込み（ヘッダーあり/なし）
- 利益自動計算ボタン
- 編集 / 削除 / upsert（同一月の重複防止・上書き確認）
- 月次サマリー（登録月数・累計売上/利益/利益率）
- ダッシュボード「月次実績（まとめ入力）」最新月カード
- バックアップ対象に追加
- `budil_revenue_records` とは独立（売上詳細へ自動分解しない）

## v4.4.3 実装内容（外部チェック → 行動候補P5）

- 新規 localStorage キー: `budil_action_candidates`
- `js/action-brain.js` 新規追加
- 外部チェック由来の「今日やること候補」を行動候補として保存
- 行動候補に追加 / 今日やることに追加 / 対応済みにする
- 重複防止（`reportId` + `title`）
- ダッシュボード「今日の行動候補」カード
- 売上確定扱いしない
- 監査修正 commit `8b25311`（v4.4.3 表記統一）
- 対応済み時の一方向同期（行動候補 → 今日やること）
- 元レポート削除済みバッジ表示

## v4.4.2 実装内容（外部チェック受け皿MVP）

- 新規 localStorage キー: `budil_external_check_reports`
- `js/external-check-brain.js` 新規追加（Browser番頭【Budil貼り付け用】簡易パース）
- 外部チェック画面（手動貼り付けで保存）
- 最新レポート表示
- 保存履歴表示
- 削除
- ダッシュボードカード
- 予定候補・GBP反応は売上確定扱いしない注記

## 現在の公開状態

- 公開URL: https://teruya1229.github.io/budil/
- 現在バージョン: v4.4.9.1
- 最新commit: `03d135f`
- main push 済み
- GitHub Pages 反映確認済み（v4.4.9.1 表示・税・端数設定）

## 2026-06-25 実機検証（Cursor Browser Automation × アナリティクス外部チェック）

Cursor Browser Automation を使い、公開ページ上で GA4 / Search Console 読み取り → Budil 外部チェック保存の一連フローを確認済み。

### 確認した流れ

1. GA4 を開く（ログイン済み Chrome タブ）
2. Search Console を開く
3. 画面上の数値を読み取る
4. `【Budil貼り付け用】` 形式に変換する
5. Budil 公開 URL を開く
6. 外部チェック画面へ貼り付ける
7. 保存する
8. 最新レポート・履歴・ダッシュボードに反映される
9. 今日やること候補が表示される
10. 行動候補追加ボタンが表示される
11. 売上集計には影響しない
12. コンソールエラーなし
13. 表示崩れなし

### 検証結果

| 項目 | 結果 |
|------|------|
| 公開 URL | https://teruya1229.github.io/budil/ |
| Budil バージョン | v4.4.6 |
| 保存 ID | `extchk-mqtb19j1amlq` |
| 保存日時 | 2026-06-25 18:33 |
| 確認対象 | GA4（BCサービス LP）/ Search Console（https://teruya1229.github.io/） |
| 今日やること候補 | 3 件 |
| 外部チェック履歴 | 1 件保存確認 |
| ダッシュボード反映 | OK |
| 売上集計影響 | なし（確定売上 0 円のまま） |
| コンソールエラー | なし |

### 設計判断（追記）

- Cursor Browser Automation は Budil 公開 URL の実機確認だけでなく、GA4 / Search Console の読み取り補助にも使える
- **Browser番頭** = 外部サービスを見る目
- **Cursor Browser Automation** = その場の読み取り・検査員
- **Budil** = 記録・判断・行動候補化する脳みそ
- まずは API 連携より、Browser Automation / Browser番頭 / Playwright を使った半自動フローを優先する
- Google API / OAuth / バックエンド連携は将来の本格ボタン化で検討する

### 今後の自動化段階

1. **ワンプロンプト化** — Cursor に GA4/SC 確認 → Budil 保存まで一括指示
2. **Browser番頭への統合** — 専用 Chrome/CDP でログイン状態を維持、GA4/SC/GBP/Calendar を読み取り、`reports/*.md` 生成
3. **ローカル 1 コマンド化** — PowerShell または bat で「アナリティクス番頭チェック開始」
4. **Budil 本体ボタン化** — Google API / OAuth / バックエンド連携（将来検討）

### 残課題（アナリティクス自動化）

- GA4 の正確な日付範囲取得
- Search Console の 28 日間切り替え取得
- GA4/SC の URL 固定化
- ログイン済み Chrome プロファイルの運用整理
- Browser番頭と Cursor Browser Automation の役割分担整理
- Budil への `.md` ファイル取り込み
- 将来的な「アナリティクス番頭チェック」ワンコマンド化

## v4.4.1 実装内容（作業後確定・売上反映 安全検収）

- v4.4作業後確定処理の安全検収（売上集計ルール維持）
- 二重登録防止・売上確定済みキャンセル防止・旧売上フォーム上書き防止

## v4.4 実装内容（作業後の確定処理番頭MVP）

- 作業予定から「作業後確定」フォームで実績金額・作業内容・支払い状態を確認し、確定売上として登録
- `js/work-completion-brain.js` 新規追加
- `budil_work_orders.completion` / `cancel` 任意フィールドで状態管理
- 確定時のみ `budil_revenue_records` に保存（status: 確定, isConfirmedRevenue: true）
- キャンセル処理・要確認・今日やること連携・作業後フォロー番頭連携
- 経営司令塔ホーム・朝レポート・データ診断へ反映
- v4.2確定売上のみ集計は維持（未確定予定・候補は集計対象外）

## v4.3.1 実装内容（サイドバー整理・番頭グループ化）

- 左サイドバーを6グループに整理（ホーム / 集客・需要 / 受付・予定 / 売上・利益 / 営業・顧客 / 管理）
- 既存メニュー項目・画面ID・data-view は維持（機能削除なし）
- サブ導線（経営司令塔・今日やること・朝レポート・売上集計・バックアップ等）をスクロール連携
- 機能ロジック・localStorage・売上集計は変更なし

## v4.3 実装内容（カレンダー/予定候補取り込み番頭MVP）

- 予定候補取り込み番頭を新設（GoogleカレンダーAPIなし・貼り付け取り込み）
- `js/calendar-candidate-brain.js` 新規追加（パース・重複検知・作業予定候補化）
- ブラウザー番頭用カレンダー確認プロンプト生成・コピー
- 複数予定の貼り付け解析（【カレンダー予定】形式）
- 候補一覧・作業予定へ反映・今日やること連携
- 経営司令塔ホーム・朝レポート・作業予定番頭・売上番頭・データ診断へ反映
- カレンダー予定は作業予定候補として扱い、売上集計（確定売上のみ）には混ぜない
- 新規 localStorage キーなし（`budil_work_orders` の `candidateMeta` を利用）

## v4.2 実装内容（売上集計番頭MVP）

- 売上番頭に「売上集計」ブロック追加（コンパクト表示＋折りたたみ詳細）
- `js/revenue-summary-brain.js` 新規追加（月別・年別・依頼元別・サービス別集計）
- 年・月・依頼元・サービスフィルター
- 売上集計コピー（ChatGPT/経営レポート用）
- 経営司令塔ホームに売上集計要約（先月比・今年売上・主力依頼元/サービス）
- 経営レポートに月別・年別・依頼元別・サービス別を反映
- データ診断に売上集計系の注意項目を追加
- 利益番頭に月別売上（直近）を軽く反映
- デモデータに6月/7月の売上サンプルを追加
- GoogleカレンダーAPI連携は行わず、売上正本はBudil売上番頭とする方針を記録
- 新規 localStorage キーなし

## v4.1 実装内容（販売LP・無料体験導線MVP）

- 販売用LP `sales.html` 新規作成（10セクション・FAQ・SEO/OG）
- LINE無料体験CTA（https://lin.ee/t5eDoCU）
- デモ画面CTA（index.html）
- Budil本体から販売ページへの導線（ヘッダー・サイドバー・その他メニュー・データ管理）
- はじめてガイドにデモ確認順・販売ページリンクを追加
- デモ台本 `docs/budil-demo-script.md` 追加

## v4.1+ 安定化ループ（診断・修正）

- データ診断クイック導線のID不一致を修正（`btn-run-diagnostics`）
- はじめてガイド・経営レポート等ライトカード上の文字色を修正
- デモデータ作成後のおすすめ確認順を9ステップに整理
- バックアップ対象キー表示件数の修正

## v4.0.1 実装内容（見やすさ・操作性改善）

- 文字コントラスト改善（経営司令塔ホーム・今日やること・補足文字）
- クイック導線を主要6ボタン＋その他メニューに整理
- フォロー・アクセス分析・確認完了・その他メニューを初期折りたたみ
- 注意・保留は重大/注意のみ先出し、確認は折りたたみ内
- 今日やることを5件表示＋完了済み折りたたみ
- 初見向け3ステップガイドをホームに統合
- モバイル向けボタンサイズ・1カラムレイアウト調整

## v4.0 実装内容（毎朝5分・経営司令塔ホーム再統合MVP）

- ダッシュボード最上部を「経営司令塔ホーム」に再整理（v4.0）
- 今日の結論・最優先3つ・作業予定・受付・売上/利益・フォロー・需要/アナリティクス・注意を一画面統合
- `js/executive-brain.js` 新規追加（全番頭データの集約ロジック）
- 今日の確認完了チェックリスト（7項目、`dailyChecks.items` に保存）
- 朝レポートをv4.0順に再整理（詳細は折りたたみ）
- 経営レポートChatGPT分析用にv4.0観点を追加
- モバイル向けレイアウト最適化
- 新規 localStorage キーなし

## v3.9.1 実装内容（ブラウザー番頭連携アナリティクス取り込みMVP）

- アナリティクス番頭に「ブラウザー番頭連携」ブロック追加
- ブラウザー番頭用確認プロンプト生成・コピー（事業プロフィール反映）
- ブラウザー番頭レポート貼り付け・解析プレビュー・まとめて保存
- 構造化テキスト / JSON / 崩れたテキストの3形式パース
- `budil_analytics_records` に `importSource: browser-bantou` 等の任意フィールドで保存
- 今日やること候補・需要番頭候補の取り込み（重複防止付き）
- 今日の結論・経営番頭ホーム・朝レポート・経営レポートへのブラウザー番頭判断反映
- データ診断にブラウザー番頭取り込み注意項目を追加
- v3.9手入力アナリティクス機能は維持
- 新規 localStorage キーなし

## v3.9 実装内容（アナリティクス番頭MVP）

- 新セクション「アナリティクス番頭」（GA4/Search Console手入力・ページ別診断）
- 新規 localStorage キー `budil_analytics_records`
- 需要スコア・次の打ち手提案・今日やること・需要番頭連携
- 経営番頭ホーム・朝レポート・経営レポートへの反映
- 広告番頭より先に自然需要を読む方針（広告番頭は削除しない）
- データ診断・バックアップ・デモデータ対応

## v3.8 実装内容（利益・原価・支出番頭MVP）

- 新セクション「利益番頭」（今月利益サマリー・支出登録・粗利分析）
- 新規 localStorage キー `budil_expense_records`
- 売上別粗利・作業予定別見込み利益・サービス別・エリア別・集客経路別利益
- 利益改善ヒントと今日やること連携
- 経営番頭ホーム・朝レポート・経営レポートへの利益反映
- データ診断・バックアップに `budil_expense_records` を追加
- デモデータに支出5件追加

## v3.7 実装内容（作業後フォロー・口コミ・リピート番頭MVP）

- 新セクション「作業後フォロー番頭」（お礼・口コミ・リピート提案）
- 作業予定・売上の任意フィールド `followUp` でフォロー状態管理
- お礼LINE文・口コミ依頼文・次回メンテナンス提案文の生成とコピー
- お礼済み・口コミ依頼済み・リピート予定の状態更新
- 営業先活動履歴・今日やること・リピート候補への連携
- 経営番頭ホーム・朝レポートへのフォロー注意反映
- 売上番頭・営業先詳細へのフォロー状態表示
- 事業プロフィールに Google口コミURL・フォロー文面メモを追加
- データ診断にフォロー注意項目を追加
- デモデータにフォロー状態を追加
- 新規 localStorage キーなし

## v3.6 実装内容（予約・作業予定番頭MVP）

- 新セクション「予約・作業予定番頭」（作業予定登録・今日/今週表示・売上見込み）
- 新規 localStorage キー `budil_work_orders`
- 受付・営業先から作業予定を作成
- Googleカレンダー追加リンク（API不使用）
- 作業予定→今日やること・売上フォーム反映
- 経営番頭ホーム・朝レポート・エリア番頭への作業予定反映
- データ診断・バックアップに `budil_work_orders` を追加
- デモデータに作業予定2件追加
- はじめてガイド・商品説明に作業予定フローを追加

## v3.5 実装内容（Googleマップ軽連携・エリア番頭MVP）

- 住所からGoogleマップ検索URLを生成（API不使用）
- `Googleマップで開く` / `住所コピー` ボタン（営業先・受付・ホーム等）
- `MapBrain.detectAreaFromAddress` によるエリア推定
- 営業先・受付の任意フィールド `area`（手動補正可）
- 売上のエリア判定（紐付け営業先優先）
- 新セクション「エリア番頭」（エリア別サマリー・売上・営業先・受付）
- 遠方案件・住所未入力の簡易注意表示
- 経営番頭ホーム・朝レポートへのエリア注意反映
- データ診断に住所/エリア注意項目を追加
- デモデータに住所・エリアを追加
- 新規 localStorage キーなし（既存キー内の任意フィールドのみ）

## v3.4 実装内容（AI番頭連携入口MVP）

- 「受付・予約番頭」セクション追加（サイドバー・専用画面）
- AI番頭受付結果の貼り付け欄（テキスト / JSON簡易パース）
- 受付データ保存（新規キー `budil_reception_intakes`）
- 受付データ入力フォーム・一覧表示
- 受付から営業先作成（活動履歴に受付メモを残す）
- 受付から今日やること作成（重複防止：日付+受付ID+タイトル）
- 受付から売上フォーム反映・売上候補マーク
- 経営番頭ホームへの受付状況反映（今日の結論・注意・保留）
- 朝レポートへの受付状況表示
- データ診断・バックアップに `budil_reception_intakes` を追加
- デモデータに受付1〜2件追加（削除は isDemo/isTest のみ）
- はじめてガイド・商品説明に受付フローを追加
- v3.4 動作確認チェックリスト
- 新規 localStorage キー: `budil_reception_intakes` のみ

## v3.3 実装内容（販売・デモ準備MVP）

- 「はじめてガイド」セクション（ダッシュボード簡易版・データ管理詳細版）
- 事業プロフィール設定（`budil_settings.businessProfile` に保存）
- デモデータ作成・削除（`isDemo` / `isTest` フラグのみ削除対象）
- デモデータ作成後の導線案内
- 「Budilでできること」商品説明カード
- 「おすすめ運用」（毎朝5分 / 週1回 / 月1回）
- データ安全説明（localStorage・バックアップ・デモ削除方針）
- 事業プロフィールをクロクロプロンプト・ChatGPT分析用・経営レポートに反映
- 初期設定チェック（既存データから完了判定）
- v3.3 動作確認チェックリスト
- 新規 localStorage キーなし

## v3.2 実装内容（週次・月次レポート出力MVP）

- ダッシュボード簡易版・データ管理詳細版に「経営レポート」セクション追加
- 期間選択（今日 / 直近7日 / 今月 / すべて）デフォルト直近7日
- 既存データからレポート本文を毎回生成（保存なし）
- 簡易サマリーカード（期間内売上・達成率・需要数・施策数・タスク数）
- 次の一手を3〜5件自動生成（ホーム・週間作戦・施策判断等から集約）
- コピー（レポート / ChatGPT分析用 / 次の一手のみ）
- 次の一手を今日やることへ追加（重複防止：日付+期間+タイトル）
- v3.1データ診断結果を注意欄に軽く反映
- `budil_settings.lastReportGeneratedAt` のみ任意保存
- v3.2 動作確認チェックリスト
- 新規 localStorage キーなし

## v3.1 実装内容（実運用安定化・データ診断）

- データ管理画面に「データ診断」セクション追加
- 営業先・売上・今日やること・需要ピックアップ・バックアップの診断
- 診断結果を正常 / 注意 / 要確認 / 重大 で分類表示
- 診断結果コピー（ChatGPT/Cursor報告用）
- localStorage使用量目安表示
- 安全な形式補正（削除なし・不足項目のみ補完）
- 主要render関数にtry/catch（セクション単位でエラー表示）
- getLeads / getRevenueRecords / getDemandPickups の配列ガード
- v3.1 動作確認チェックリスト
- 新規 localStorage キーなし

## v3.0 実装内容（経営番頭ホーム統合）

- ダッシュボード最上部に「経営番頭ホーム」を追加
- 今日の結論（需要・施策判断・売上・タスクを統合した1〜3行）
- 今日やること上位5件（優先順ソート・完了/明日に回す/詳細へ）
- 今週の集中先（最大3件・需要番頭導線・タスク追加）
- 売上・目標状況（コンパクト表示）
- 投稿・広告予定（今日のみ）
- 営業の次の一手（最大3件・保留除外）
- 注意・保留（営業保留・未紐付け・改善停止・成果未入力・予定超過・バックアップ）
- 今日の確認完了（`budil_daily_action_tasks.dailyChecks` に保存）
- クイック導線（クロクロ・需要番頭・売上・営業先・タスク・バックアップ）
- 朝レポートをホームと同じ考え方で整理
- 詳細ダッシュボードは折りたたみ風に下部へ移動
- 新規 localStorage キーなし・既存形式互換維持
- v3.0 動作確認チェックリスト

## v2.9 実装内容（施策判断・集中先スコアMVP）

- 需要番頭「施策判断」セクション（増やす / 続ける / 改善 / 停止候補 / 様子見）
- `evaluateActionDecision` — ルールベース施策判断と `focusScore` 計算
- 「サービス別の勝ち筋」集計表示
- ダッシュボード「今週の集中先」（最大3件）
- ダッシュボード「改善・停止候補」
- 判断結果から今日やること連携（重複防止）
- 朝レポート今週の集中先サマリー
- 週間作戦ボードへの施策判断反映（重点サービス加点・今週やらない候補）
- 判断結果は毎回計算（新規 localStorage キーなし）
- v2.9 動作確認チェックリスト

## v2.8 実装内容（施策成果・売上連携MVP）

- 需要番頭「施策成果」セクション（実行済み・予定日超過・効果メモ・成果入力対象）
- 実行アクションへの数値成果入力（表示数・反応数・クリック・LINE相談・予約・売上金額）
- 営業先・売上の紐付け（`relatedLeadIds` / `relatedRevenueIds`）
- ルールベース成果判定（`evaluatePerformanceResult`：成果あり / 反応あり / 改善必要 / 成果未入力）
- 「成果が出た施策」ランキング（最大5件）
- 「売上につながった施策」「改善が必要な施策」
- 続編・改善タスクの今日やること連携（重複防止）
- ダッシュボード「今週の施策成果」
- 朝レポート施策成果サマリー
- 週間作戦ボードへの成果情報反映
- `executionStatus` 内に `metrics` 等を保存（新規 localStorage キーなし）
- v2.8 動作確認チェックリスト

## v2.7 実装内容（投稿・広告カレンダーMVP）

- ダッシュボード「投稿・広告カレンダー」（今日を含む7日間）
- 需要アクション（executionStatus.scheduledDate）・手動タスク（dueDate）の日別表示
- 未予定の今週候補（週間作戦から）
- 今日/明日/日付指定での予定化
- ステータス表示（下書き・予定・済・期限超過など）
- 今日のカード強調表示
- 今日やること連携（個別追加・今日の予定を全部追加、重複防止）
- ダッシュボード・朝レポートの今日の予定（v2.4統合拡張）
- 新規 localStorage キーなし
- v2.7 動作確認チェックリスト

## v2.6 実装内容（週間作戦ボード）

- ダッシュボード「週間作戦ボード」
- 今週の重点サービス・投稿方針・広告方針・営業方針（ルールベース集計）
- 勝ちパターン候補・改善が必要なものの週次表示
- 週間作戦コメント（1〜3行）
- 今週やること候補 → 今日やること連携（重複防止）
- 朝レポートに週間作戦サマリー
- 集計期間切り替え（直近7日 / 今月 / すべて）
- 既存データから毎回生成（新規 localStorage キーなし）
- v2.6 動作確認チェックリスト

## v2.5 実装内容（効果メモから改善・勝ちパターン化）

- 需要番頭「効果ふり返り」セクション（実行済み・効果メモ・改善メモ・実行ログ対象）
- ルールベース効果判定（`evaluateExecutionResult`：良い反応 / 様子見 / 改善必要）
- 勝ちパターン候補・改善が必要な投稿・広告の一覧
- 続編タスク・改善タスクの今日やること連携（重複防止）
- ダッシュボード「今日の改善ヒント」（最大2件）
- 朝レポートに今日の改善ヒント
- 効果ふり返り集計（良い反応 / 改善必要 / 効果メモあり件数）
- 保存済み需要メモの効果状態バッジ拡張
- v2.5 動作確認チェックリスト

## v2.4 実装内容（投稿・広告アクションの実行管理）

- 需要番頭セクション「投稿・広告アクション管理」
- `executionStatus` を `budil_demand_pickups` に任意フィールドとして追加（reel / instagram / line / gbp / ad）
- 各文案のステータス管理（下書き / 予定 / 済 / 見送り、LINE・広告は文言差し替え）
- 投稿予定日・配信予定日・反映予定日の設定
- 実行済み時に `executionLogs` を需要ピックアップ内に記録
- 効果メモ・次回改善メモの保存
- 今日やること連携（`Storage.addManualDailyTask`、重複防止）
- ダッシュボード「今日の投稿・広告予定」
- 朝レポートに今日の投稿・広告予定を表示
- 保存済み需要メモに状態バッジ（文案あり / 投稿予定 / 投稿済み 等）
- v2.4 動作確認チェックリスト

## v2.3 実装内容（需要から投稿・広告文案生成MVP）

- 需要トップ3・保存済みメモから文案生成ボタン（リール / 投稿文 / LINE / GBP / 広告 / 全部作る）
- ルールベース生成（`DemandBrain.generateReelPlan` 等、外部APIなし）
- `generatedOutputs` を `budil_demand_pickups` に保存（既存データ互換）
- 生成文案のコピー・今日やること連携（重複防止）
- 需要番頭セクション「需要から作る投稿・広告文案」
- v2.3 動作確認チェックリスト

## v2.2 実装内容（クロクロ3件一括取り込み・毎朝運用強化）

- クロクロ3件形式（【需要ピックアップ1】…）の一括パース・プレビュー・まとめて保存
- 一括取り込みプレビュー（保存対象チェックボックス）
- 今日の需要トップ3を朝用カード表示（今日優先 / 候補 / 様子見）
- 投稿・営業・広告の個別タスク追加・一括タスク化・トップ3全部タスク化
- 重複タスク防止（`pickupDedupeKey`）
- ステータス管理強化（採用済み / 無視 / 保管）
- 需要番頭コメント・クロクロ毎朝調査プロンプト（コピー）
- 朝レポートに今日の需要トップ1〜3を表示
- v2.2 動作確認チェックリスト

## v2.1 実装内容（需要ピックアップ受信箱MVP）

- 新画面「需要番頭」— クロクロ調査結果の入力・保存・行動化
- localStorage 新規キー `budil_demand_pickups`（既存キーは変更なし）
- クロクロ貼り付け欄＋簡易パース（テーマ・要約・スコア・関連サービス・投稿/営業/広告案）
- 今日の需要トップ3表示（需要スコア順）
- 投稿ネタ・営業・広告アクション候補カード
- 今日やること連携（`Storage.addManualDailyTask` 既存処理を利用）
- 採用済み / 無視 のステータス管理（open / used / ignored / archived）
- 経営番頭コメントに需要ピックアップ1行を反映
- 需要テストデータ作成・削除（`isTest` フラグ）
- バックアップ対象に `budil_demand_pickups` を追加
- v2.1 動作確認チェックリスト（データ管理画面）

## v2.0 実装内容（実運用MVP仕上げ）

- 初回スタートガイド（営業先・売上・今日やることが空のとき）
- 空データ時の文言改善（営業先・売上・活動履歴・今日やること等）
- テストデータ作成・削除（`isTest` のみ対象、本番データ保護）
- バックアップ・復元導線の説明強化（タスク・活動履歴を含む）
- v2.0 動作確認チェックリスト（データ管理画面）
- バックアップ対象に `budil_daily_action_tasks` を追加

## v1.9.9 実装内容（営業先詳細の見やすさ整理）

- 営業先詳細をブロック整理（状態サマリー → 次回アクション → 累計売上 → 今日やること/次の一手 → 活動履歴 → 売上履歴 → 基本情報）
- 状態サマリーカード追加（営業先名・ステータス・優先度・最終/次回連絡・累計売上・営業保留）
- 次回アクションを上部に固定表示（今日対応 / 期限超過 / 予定あり / 未設定）
- 累計売上を2列コンパクトカードで表示
- 活動履歴を売上履歴より上に配置（最新5件・直近3件を強調）
- その営業先に関係する「今日やること」を表示
- スマホ向けレイアウト調整

## v1.9.8 実装内容（活動履歴から次回アクション設定）

- 活動履歴追加フォームに「次回アクション / 次回連絡日 / 営業ステータス / 優先度」を追加
- 活動追加時に営業先本体へ反映（`nextAction` / `nextContact` / `salesStatus` / `status` / `priority` / `lastContact` / `lastContactAt`）
- 営業先詳細に「次回アクション設定」サマリーを追加（期限超過時は強調表示）
- タスク編集に「次回アクション / 次回連絡日」を追加し、完了時に営業先へ反映
- 活動履歴に次回設定内容を表示（次回アクション + 次回連絡日）
- 次回連絡日が今日以前の営業先が「今日やること」に出る理由表示を改善

## v1.9.7 実装内容（タスク完了を営業履歴に残す）

- 営業先に `activityLogs` 任意フィールドを追加
- タスク完了時に営業先の活動履歴へ自動記録（`leadId` ありの自動・手動タスク）
- 手動タスク追加フォームに「関連営業先」select
- 営業先詳細に活動履歴表示（最新5件）・手動追加フォーム
- タスク完了の重複防止（`taskId + date`）
- 朝レポートに最近の完了活動（最大3件）

## v1.9.6 実装内容（手動タスク追加・タスク調整）

- 今日やることに手動タスク追加フォーム
- タスク編集（自動生成タスクは上書き情報として保存）
- 明日に回す / 後回し（`snoozedUntil` 対応）
- 完了済み表示改善（完了時刻・最大3件）
- `budil_daily_action_tasks` に `manualTasks` を追加（既存配列形式も互換）

## v1.9.5 実装内容（今日やることリスト化）

- `RevenueBrain.buildDailyActionTasks()` — 売上・営業・保留から今日のタスクを自動生成
- `budil_daily_action_tasks` — 完了・後回し・メモの保存
- ダッシュボード「今日やること」カード（完了/後回し/開く/メモ）
- 朝レポートに今日やること上位1〜3件

## v1.9.4 実装内容（経営番頭コメント）

- `RevenueBrain.buildManagementComment()` — 今月状況・優先アクション・注意点を1〜3行で生成
- ダッシュボード・売上番頭・朝レポートに「経営番頭コメント」表示

## v1.9.3.2 実装内容（入金注意を営業候補から除外）

- `paymentConcern === true` の営業先を「次に売るべき営業先」から除外
- `RevenueBrain.getSalesHoldCandidates()` — 営業保留・入金確認リスト
- 売上番頭に「営業保留・入金確認」カードを追加
- 朝レポートで営業候補と営業保留を分離表示
- 営業先詳細・一覧で入金注意ありは「営業保留」表示を優先

## v1.9.3.1 実装内容（未入金判定の現場向け修正）

- 未入金だけでは「次に売るべき営業先」優先度高にしない
- 手動 `入金注意` タグ（`paymentConcern`）を売上登録フォームに追加
- `paymentConcern === true` の案件だけ注意表示（一覧・カード・営業先詳細・成果サマリー・朝レポート）
- 未入金表示を「入金待ち」に柔らかく変更（localStorage値 `未入金` / `入金済み` は維持）
- `RevenueBrain.getNextSalesCandidates()` の優先順位を入金注意タグ基準に変更

## v1.9.3 実装内容（次に売るべき営業先・リピート候補）

- `RevenueBrain.getNextSalesCandidates()` — 未入金・次アクション未設定・リピート等の判定
- 売上番頭「次に売るべき営業先」カード
- 営業先詳細「次の一手」表示
- 朝レポートに最優先営業候補1件
- 営業先一覧に売上由来の提案タグ

## v1.9.2 実装内容（営業成果サマリー強化）

- 今月サマリーに紐付け売上・未紐付け売上・売上発生営業先・成約営業先を追加
- 未紐付け売上がある時だけ注意バナー表示
- 営業成果（今月）カードの視認性改善（上位・未入金・クリック導線）
- 営業先詳細に累計価値（件数・最終売上日含む）
- 営業先一覧の売上ヒント強化（未入金あり表示）
- 朝レポート・ダッシュボードに営業成果の一言表示

## v1.9.1 実装内容（売上×営業先の実用導線改善）

- 売上登録フォームから営業先を作成して紐付け
- 選択中の営業先を営業番頭で開く
- 営業先詳細から売上登録フォームへジャンプ
- 売上一覧の営業先名クリックで詳細へ移動
- 未紐付け売上から営業先作成・紐付け

## v1.9 実装内容（売上×営業先連携MVP）

- 売上登録時に営業先を選択して紐付け（`leadId` / `leadName`）
- 売上一覧・カードに紐付け営業先表示
- 売上編集で営業先変更可
- 営業先詳細に売上履歴（合計・入金・未入金・一覧）
- 営業先一覧に売上合計・最新売上日
- 売上登録時「成約に更新」チェック（見送り・成約済みは上書きしない）
- 売上番頭に営業成果サマリー
- 朝レポート・ダッシュボードに営業成果を反映
- 既存 `budil_revenue_records` 互換（leadId無しレコードも安全に処理）

## v1.8 実装内容（売上番頭MVP）

- 売上登録 / 一覧 / 編集 / 削除
- 月間目標設定（`budil_revenue_settings`）
- 今月の売上予定・入金済み・未入金・達成率を集計
- サービス別 / 依頼元別売上
- 朝レポート・ダッシュボードへ売上サマリー反映
- 新規キー: `budil_revenue_records`, `budil_revenue_settings`
- データエクスポート/インポート対象に追加

## v1.7 実装内容

### 変更ファイル

- `js/sales-brain.js`
- `js/storage.js`
- `js/app.js`
- `js/management-brain.js`
- `index.html`
- `css/style.css`

### 実装内容

**営業ステータス追加（`salesStatus`）**

- 未営業
- 初回連絡済み
- 興味あり
- 見積り・提案中
- 日程調整中
- 成約
- 見送り

**新規フィールド**

- `nextAction` — 次アクションメモ
- `nextActionDate` — 次アクション日
- `priorityScore` — 優先度スコア（ルールベース算出）
- `priorityLabel` — 優先度ラベル（高 / 中 / 低）
- `priorityReason` — 優先理由
- `lastContactAt` — 最終連絡日

**マイグレーション**

- `migrateV17()` / `budil_migrated_v17` フラグで既存リードに安全な初期値を付与

**UI・連携**

- 営業詳細パネルに営業管理UI追加（ステータス・次アクション・日付・優先度表示）
- 営業先一覧に優先度・営業ステータス・次アクション日を表示
- 今日営業すべき会社へ優先度反映
- 朝レポート「今日の営業」へv1.7情報反映（優先度・理由・次アクション・プリセット・ステータス）
- 画面上のバージョン表示を v1.7 に更新

**優先度ロジック（ルールベース）**

- 次アクション日が今日以前 → 優先度高
- 興味あり / 見積り・提案中 / 日程調整中 → 優先度高
- 未営業 → 優先度中
- 成約 / 見送り → 今日の営業から除外
- 営業プリセット設定済み → 優先度を少し上げる
- 次アクション未設定 → 注意表示

## 互換確認

- localStorageキーは変更なし
- 既存リードに安全な初期値を付与（旧 `status` から `salesStatus` へマッピング）
- v1.6営業プリセット維持
- 文面生成維持
- 朝レポート維持
- 詳細パネル維持

## v1.7.1 修正内容（スマホ写真アップロード）

### 変更ファイル

- `index.html`
- `css/style.css`
- `js/app.js`

### 実装内容（要点）

- 名刺登録UIの `input[type=file]` を `hidden`（display:none相当）から解除し、`label[for="card-file-input"]` 方式に切替（スマホで選択ダイアログを開きやすくする）
- 画像読み込み時にダウンサンプル/圧縮（JPEGへ変換・最大幅1200px程度）して、localStorage保存の失敗（容量過多）を減らす
- 画像読み込み・保存失敗を `#card-ocr-status` に表示し、無言で止まらないようにする
- 同一ファイルを再選択できるように `input.value` をリセットする

### 互換確認

- 既存の `budil_card_draft`（画像のdataURL）形式は維持
- localStorageキーを破壊的に変更しない

## 動作確認

- `node --check` 成功（変更JSファイル）
- 公開URLで v1.7 表示確認対象
- 営業先追加
- 詳細パネルで営業ステータス編集
- 次アクション保存
- 朝レポート反映
- スマホ表示確認

## 残課題

- 実機での営業先追加 → 詳細編集 → 朝レポート反映の通し確認
- プリセットごとの次アクション初期値テンプレート
- 営業履歴の分析強化
- 今日の営業ミッションの精度向上
- status.md / rules.md / README.md / handoff.md を正本として継続更新

## v1.7後のドキュメント整備

- brain.md 作成（Budilの判断設計）
- playbooks.md 作成（状況別の行動パターン）
- kpi-rules.md 作成（数字の判断基準）
- decision-log.md 作成（判断履歴）
- experiments.md 作成（仮説検証ログ）

## バージョン履歴（概要）

| バージョン | commit | 主な内容 |
|---|---|---|
| v1.7 | 1ce1259 | 営業ステータス・次アクション・優先度管理 |
| v1.6 | 8eb2c9f | 営業プリセット |
| v1.5 | d1a8890 | 営業自動準備 |


## v4.13.7 実装内容（終日・複数日カレンダー取込＋裸金額）

- 背景: Google終日複数日（end.date翌日排他）が startTime 空で「時間なし」除外され、説明の `320,000円` もラベル無しで金額0扱いになり取り込まれなかった
- 実装:
  - 終日は `isAllDay` / `scheduledEndDate`（inclusive）を保持。架空の 09:00〜11:00 を入れない
  - Google exclusive end.date を inclusive に変換（例: 8/25〜8/29 → 8/25〜8/28）
  - 説明の裸金額 `320,000円` / `￥320,000` / `¥320000` を取得（電話・住所の誤認回避）。ラベル付き金額は維持
  - 終日は「時間なし」除外せず、金額ありまたは明確な業務シグナル時のみ自動保存
  - schedule-update は scheduledDate/scheduledEndDate/isAllDay/startTime/endTime を同期。売上紐付け済み等は update-blocked
- Hub / calendar-sync-worker も同仕様に揃え
- 新規 `scripts/verify-v4137-allday-multiday-amount.mjs`。CSS変更なし
