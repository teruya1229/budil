/**
 * BC Service revenue taxonomy and non-mutating classification.
 * Read-only analysis uses stable record IDs; never rewrites historical revenue.
 * A match from memo/work-order/document is a review candidate, not a confirmed classification.
 */
const RevenueServiceCatalog = (() => {
  'use strict';
  const GROUPS = [
    {id:'aircon',name:'空調・エアコン',items:[
      ['aircon-home-normal','家庭用エアコン通常洗浄'],
      ['aircon-home-auto','家庭用お掃除機能付き洗浄'],
      ['aircon-home-full','家庭用エアコン完全分解洗浄'],
      ['aircon-home-remove-full','取外し完全分解洗浄'],
      ['aircon-commercial-cassette','業務用エアコン天井カセット洗浄'],
      ['aircon-commercial-suspended','業務用エアコン天吊洗浄'],
      ['aircon-commercial-other','業務用エアコン洗浄（形式未区分）'],
      ['aircon-home-unspecified','エアコンクリーニング（機種未区分）'],
      ['aircon-sale-only','新品エアコン販売（商品）'],
      ['aircon-sale-install','新品エアコン販売＋取付工事'],
      ['aircon-commercial-sale-only','業務用エアコン販売（商品）'],
      ['aircon-commercial-sale','業務用エアコン販売・設置工事'],
      ['aircon-install','エアコン新規取付・交換'],
      ['aircon-move','エアコン取外し・移設'],
      ['aircon-repair','エアコン故障診断・修理'],
      ['aircon-maintenance','エアコン点検・メンテナンス']
    ]},
    {id:'washer',name:'洗濯機クリーニング',items:[
      ['washer-vertical','縦型洗濯機分解洗浄'],
      ['washer-drum','ドラム式洗濯機分解洗浄'],
      ['washer-unspecified','洗濯機クリーニング（方式未区分）']
    ]},
    {id:'cleaning',name:'住宅・建物清掃',items:[
      ['house-general','ハウスクリーニング'],
      ['house-vacant','空室クリーニング'],
      ['house-newbuild','新築・竣工クリーニング'],
      ['house-kitchen','キッチンクリーニング'],
      ['house-hood','レンジフードクリーニング'],
      ['house-bath','浴室クリーニング'],
      ['house-glass','ガラス・窓清掃'],
      ['floor-wash','床洗浄'],
      ['floor-wax','床洗浄・ワックス'],
      ['floor-strip','床剥離・ワックス'],
      ['commercial-store','店舗・事務所清掃'],
      ['commercial-kitchen','厨房清掃'],
      ['commercial-refrigerator','業務用冷蔵庫クリーニング'],
      ['commercial-facility','施設清掃']
    ]},
    {id:'electrical',name:'電気工事・照明',items:[
      ['electrical-light-install','照明器具取付・交換工事'],
      ['electrical-outlet','コンセント工事'],
      ['electrical-switch','スイッチ工事'],
      ['electrical-aircon-power','エアコン専用回路・電源工事'],
      ['electrical-inspection','電気設備点検・修繕相談']
    ]},
    {id:'appliance',name:'新品家電販売・配送設置',items:[
      ['appliance-washer-sale','新品洗濯機販売'],
      ['appliance-dryer-sale','衣類乾燥機販売'],
      ['appliance-dryer-stand','乾燥機スタンド・設置'],
      ['appliance-vacuum-sale','掃除機販売'],
      ['appliance-microwave-sale','電子レンジ販売'],
      ['appliance-light-sale','照明器具販売'],
      ['appliance-bundle','新品家電セット販売'],
      ['appliance-delivery','家電配送・設置'],
      ['appliance-recycle','家電取外し・回収手配'],
      ['appliance-other-sale','新品家電販売（品目要確認）']
    ]},
    {id:'housing',name:'住宅設備・リフォーム',items:[
      ['housing-toilet','トイレ・便器交換'],
      ['housing-washlet','ウォシュレット交換'],
      ['housing-heater','浴室・脱衣所暖房機'],
      ['housing-vent','換気扇・レンジフード交換'],
      ['housing-equipment','住宅設備販売・交換'],
      ['housing-remodel','住宅リフォーム・工事窓口'],
      ['housing-coordination','協力会社工事手配・案件管理']
    ]},
    {id:'digital',name:'AI・システム事業',items:[
      ['digital-systems','業務アプリ・システム開発'],
      ['digital-automation','AI業務自動化・導入支援'],
      ['digital-documents','帳票システム開発・提供'],
      ['digital-web','Web・LP制作・改善'],
      ['digital-product','AIソフトウェア販売・利用料'],
      ['digital-matching','事業者マッチング関連']
    ]}
  ];
  const RECORD_LABELS = Object.freeze({
    'エアコン通常':'aircon-home-normal',
    'エアコン完全分解':'aircon-home-full',
    'お掃除機能付きエアコン':'aircon-home-auto',
    '洗濯機クリーニング':'washer-unspecified',
    'レンジフード':'house-hood',
    'キッチン':'house-kitchen',
    '浴室':'house-bath'
  });
  const PENDING='内容未特定・要確認';
  const MIXED='複合案件・配分未確認';
  const GENERIC = new Set(['','その他','法人案件','不明','未設定','未分類','判定不可','判別不能','内容未記入',PENDING,MIXED]);
  const items = GROUPS.flatMap(group=>group.items.map(([id,name])=>Object.freeze({id,name,familyId:group.id,family:group.name})));
  const byId = new Map(items.map(it=>[it.id,it]));
  const byName = new Map(items.map(it=>[it.name,it]));
  const fallback = name=>({id:name,name,familyId:'unidentified',family:'内容未特定・要確認'});
  const byKey = id=>byId.get(id)||null;
  function lookup(label){
    const text=String(label??'').trim();
    if(!text||GENERIC.has(text))return null;
    return byName.get(text)||byId.get(RECORD_LABELS[text])||null;
  }
  const has=(t,r)=>r.test(t);
  function matchText(input){
    const text=String(input??'').trim();
    if(!text||GENERIC.has(text))return [];
    const hits=new Map();
    const add=id=>{const item=byKey(id);if(item)hits.set(id,item);};
    // Exact catalog labels are stronger than free-form notes.
    for(const item of items)if(text===item.name)return [item];
    for(const item of items)if(text.includes(item.name))add(item.id);
    // Most specific patterns are checked before generic phrases.
    const cleaning=/洗浄|清掃|クリーニング|洗い|分解|洗滌/;
    const aircon=/エアコン|空調|室内機|天カセ|天井カセット|天吊/;
    if(has(text,aircon)){
      const isClean=has(text,cleaning);
      if(isClean&&has(text,/天カセ|天井カセット|天井埋込|4方向カセット/))add('aircon-commercial-cassette');
      else if(isClean&&has(text,/天吊|天井吊/))add('aircon-commercial-suspended');
      else if(isClean&&has(text,/業務用|パッケージエアコン|ビル用マルチ/))add('aircon-commercial-other');
      else if(isClean&&has(text,/取り?外し.*完全分解|脱着.*完全分解|完全分解.*脱着/))add('aircon-home-remove-full');
      else if(isClean&&has(text,/完全分解|背抜き/))add('aircon-home-full');
      else if(isClean&&has(text,/お掃除機能|フィルター自動掃除/))add('aircon-home-auto');
      else if(isClean&&has(text,/通常洗浄|通常分解/))add('aircon-home-normal');
      else if(isClean&&has(text,/エアコン.*(?:洗浄|清掃|クリーニング)/))add('aircon-home-unspecified');
      const isSale=has(text,/新品|販売|購入|買替|買い替え/);
      const isCommercial=has(text,/業務用|パッケージエアコン|ビル用マルチ/);
      if(isSale&&isCommercial&&has(text,/取付|取付け|設置|工事/))add('aircon-commercial-sale');
      else if(isSale&&isCommercial)add('aircon-commercial-sale-only');
      else if(isSale&&has(text,/取付|取付け|設置/))add('aircon-sale-install');
      else if(isSale)add('aircon-sale-only');
      else if(has(text,/新規取付|取付工事|取替工事|交換取付|エアコン(?:の)?(?:取付|取り付け|設置|交換)/))add('aircon-install');
      if(has(text,/移設|移動取付|取外し|取り外し/)&&!has(text,/完全分解/))add('aircon-move');
      if(has(text,/故障|修理|水漏れ修理|基板交換|不冷|冷えない/))add('aircon-repair');
      if(has(text,/点検|メンテナンス|健康診断/)&&!has(text,/修理/))add('aircon-maintenance');
      // Voltage alone is an appliance specification, not evidence of electrical work.
      if(has(text,/専用回路|電源工事|(?:100V|200V)(?:へ|に|の)?(?:変更|切替|工事)|(?:電圧|電源)\s*(?:変更|切替|工事)/))add('electrical-aircon-power');
    }
    if(has(text,/洗濯機|洗濯槽|ドラム式|縦型/)){
      if(has(text,/新品|販売|購入|買替|買い替え/))add('appliance-washer-sale');
      if(has(text,cleaning)){
        if(has(text,/ドラム式/))add('washer-drum');
        else if(has(text,/縦型|タテ型|全自動/))add('washer-vertical');
        else if(has(text,/洗濯機|洗濯槽/))add('washer-unspecified');
      }
    }
    if(has(text,/レンジフード|換気扇/)){
      if(has(text,/交換|取替|取付工事/))add('housing-vent');
      else if(has(text,cleaning))add('house-hood');
    }
    if(has(text,/浴室暖房|脱衣所暖房|浴室乾燥機/))add('housing-heater');
    if(has(text,/ウォシュレット|温水洗浄便座/))add('housing-washlet');
    else if(has(text,/トイレ|便器/)&&has(text,/交換|取替|販売|取付/))add('housing-toilet');
    if(has(text,/床|フローリング|ワックス/)){
      if(has(text,/剥離|はく離|ハクリ/))add('floor-strip');
      else if(has(text,/ワックス|WAX/i))add('floor-wax');
      else if(has(text,/床洗浄|床清掃|床クリーニング/))add('floor-wash');
    }
    if(has(text,/照明|LED照明|蛍光灯/)){
      if(has(text,/販売|納品|商品代/)&&!has(text,/交換|取付|工事/))add('appliance-light-sale');
      if(has(text,/取付|取り付け|交換|取替|工事|施工/))add('electrical-light-install');
    }
    if(has(text,/コンセント/)&&has(text,/設置|増設|交換|工事|移設/))add('electrical-outlet');
    if(has(text,/スイッチ/)&&has(text,/交換|増設|工事/))add('electrical-switch');
    if(has(text,/窓ガラス|ガラス清掃|ガラス洗浄/))add('house-glass');
    if(has(text,/キッチン/)&&has(text,cleaning))add('house-kitchen');
    if(has(text,/浴室/)&&has(text,cleaning)&&!has(text,/浴室暖房|浴室乾燥機/))add('house-bath');
    if(has(text,/空室|退去後|入居前/)&&has(text,cleaning))add('house-vacant');
    else if(has(text,/新築|竣工|引渡前/)&&has(text,cleaning))add('house-newbuild');
    else if(has(text,/ハウスクリーニング|住宅内清掃/))add('house-general');
    if(has(text,/厨房清掃|厨房クリーニング/))add('commercial-kitchen');
    if(has(text,/業務用冷蔵庫|業務用冷凍冷蔵庫|業務用冷凍庫|コールドテーブル|厨房冷蔵庫/)&&has(text,cleaning))add('commercial-refrigerator');
    if(has(text,/店舗清掃|事務所清掃/))add('commercial-store');
    if(has(text,/施設清掃|施設内清掃/))add('commercial-facility');
    if(has(text,/電子レンジ/)&&has(text,/販売|納品|購入|商品/))add('appliance-microwave-sale');
    if(has(text,/掃除機/)&&has(text,/販売|納品|購入|商品/))add('appliance-vacuum-sale');
    if(has(text,/衣類乾燥機/)&&has(text,/販売|納品|商品|購入/))add('appliance-dryer-sale');
    if(has(text,/乾燥機スタンド/))add('appliance-dryer-stand');
    if(has(text,/家電配送|家電設置|配送設置/))add('appliance-delivery');
    if(has(text,/家電リサイクル|廃棄家電|収集運搬/))add('appliance-recycle');
    if(has(text,/リフォーム|改修工事/))add('housing-remodel');
    if(has(text,/住宅設備|設備交換/)&&has(text,/交換|販売|工事/))add('housing-equipment');
    if(has(text,/協力会社手配|協力業者手配|案件管理/))add('housing-coordination');
    if(has(text,/業務アプリ開発|システム開発/))add('digital-systems');
    if(has(text,/AI自動化|業務自動化|AI導入支援/))add('digital-automation');
    if(has(text,/帳票システム|PDF番頭/))add('digital-documents');
    if(has(text,/LP制作|Web制作|サイト制作/))add('digital-web');
    if(has(text,/AIソフトウェア|アプリ販売|利用料/))add('digital-product');
    if(has(text,/マッチング|職人スポット/))add('digital-matching');
    // Supersede generic matching only within the same specialization.
    const suppressed=[
      ['aircon-home-unspecified','aircon-home-full','aircon-home-normal','aircon-home-auto','aircon-home-remove-full','aircon-commercial-cassette','aircon-commercial-suspended','aircon-commercial-other'],
      ['washer-unspecified','washer-vertical','washer-drum'],
      ['house-general','house-vacant','house-newbuild']
    ];
    for(const [general,...specific] of suppressed)if(specific.some(id=>hits.has(id)))hits.delete(general);
    // When a specific commercial machine is present, do not imply home washing.
    if(hits.has('aircon-commercial-cassette')||hits.has('aircon-commercial-suspended')||hits.has('aircon-commercial-other')){
      for(const id of ['aircon-home-normal','aircon-home-auto','aircon-home-full','aircon-home-remove-full','aircon-home-unspecified'])hits.delete(id);
      if(hits.has('aircon-commercial-cassette')||hits.has('aircon-commercial-suspended'))hits.delete('aircon-commercial-other');
    }
    if(hits.has('aircon-home-remove-full'))hits.delete('aircon-home-full');
    if(hits.has('floor-strip')){hits.delete('floor-wax');hits.delete('floor-wash');}
    else if(hits.has('floor-wax'))hits.delete('floor-wash');
    if(hits.has('housing-vent'))hits.delete('house-hood');
    return [...hits.values()];
  }
  // Only a unique supported match becomes a new input suggestion.
  function classifyInput(...texts){
    const matches=new Map();
    for(const value of texts){
      const raw=String(value??'').trim();
      if(raw===MIXED)return {value:MIXED,status:'mixed'};
      const exact=lookup(raw);
      for(const item of exact?[exact]:matchText(raw))matches.set(item.id,item);
    }
    if(matches.size===1)return {value:[...matches.values()][0].name,status:'suggested'};
    return matches.size>1?{value:MIXED,status:'mixed'}:{value:PENDING,status:'unidentified'};
  }
  function groupOptions(){
    return GROUPS.map(group=>({id:group.id,name:group.name,items:group.items.map(([id])=>byKey(id))}));
  }
  function identify(record,workOrders=[],documents=[]){
    const rev=record&&typeof record==='object'?record:{};
    const srcId=String(rev.id||'');
    const orderIds=new Set([rev.sourceWorkOrderId,rev.workOrderId].map(x=>String(x||'').trim()).filter(Boolean));
    const orders=(Array.isArray(workOrders)?workOrders:[]).filter(w=>w&&
      (orderIds.has(String(w.id||''))||(srcId&&String(w.actualRevenueId||'')===srcId)));
    const explicitDocId=String(rev.linkedDocumentId||'');
    const docs=(Array.isArray(documents)?documents:[]).filter(d=>d&&
      (explicitDocId&&String(d.id||'')===explicitDocId)||
      (srcId&&String(d.linkedRevenueId||'')===srcId));
    const evidence=[];
    const add=(origin,text)=>{
      const value=String(text||'').trim();
      if(value&&!GENERIC.has(value))evidence.push({origin,text:value,matches:matchText(value)});
    };
    const recorded=lookup(rev.service);
    const rawStructured=String(rev.service||'').trim();
    if(!recorded)add('売上サービス欄',rawStructured);
    for(const text of [rev.actualService,rev.serviceText,rev.serviceDetail,rev.menu])add('売上明細',text);
    for(const w of orders)add('作業予定',w.serviceText||w.actualService);
    add('売上メモ',rev.memo);
    for(const d of docs)for(const it of Array.isArray(d.items)?d.items:[])add('請求・見積品目',it.name);
    const matches=new Map(evidence.flatMap(x=>x.matches).map(x=>[x.id,x]));
    // A legacy generic category such as 法人案件 is not a service; however,
    // a stored exact service is authoritative unless linked evidence conflicts.
    if(recorded){
      if(recorded.id==='washer-unspecified'&&[...matches.keys()].some(x=>x==='washer-drum'||x==='washer-vertical'))matches.delete(recorded.id);
      else matches.set(recorded.id,recorded);
    }
    const choices=[...matches.values()];
    let primary=null,status='unidentified',reason='';
    if(rawStructured===MIXED){
      status='mixed';reason='複合サービスとして登録。金額配分は未確認';
    }else if(recorded&&rev.serviceClassificationConfirmed===true){
      primary=recorded;status='recorded';reason='本人確認済みのサービス分類';
    }else if(choices.length===1){
      primary=choices[0];status=recorded&&recorded.id===primary.id&&rev.serviceClassificationStatus!=='suggested'?'recorded':'suggested';
      reason=status==='recorded'?'売上サービス欄':'関連する記録からの候補（確認待ち）';
    }else if(choices.length>1){
      status='mixed';reason='複数サービスを検出。金額配分は未確認';
    }else{
      reason='具体的なサービスを裏付ける記録がありません';
    }
    const detail=evidence.find(e=>e.matches.length>0)?.text||
      evidence[0]?.text||rawStructured||'具体的作業内容なし';
    const id=primary?.id||(status==='mixed'?'mixed':'unidentified');
    const name=primary?.name||(status==='mixed'?'複合案件・配分未確認':'内容未特定・要確認');
    const family=primary?.family||(status==='mixed'?'複合案件・配分未確認':'内容未特定・要確認');
    return {
      id,name,familyId:primary?.familyId||id,family,status,reason,detail,
      evidence:evidence.map(({origin,text})=>({origin,text})),
      candidateServices:choices.map(x=>x.name),
      sourceService:rawStructured||'未記録',
      customerSegment:String(rev.customerSegment||'未記録'),
      fulfillmentMode:String(rev.fulfillmentMode||'未記録')
    };
  }
  return Object.freeze({
    GROUPS:groupOptions(),
    LEGACY_LABELS:Object.freeze(['エアコン通常','エアコン完全分解','お掃除機能付きエアコン','洗濯機クリーニング','レンジフード','キッチン','浴室','法人案件','その他']),
    CUSTOMER_SEGMENTS:Object.freeze(['未記録','個人','法人','公共・官公庁']),
    FULFILLMENT_MODES:Object.freeze(['未記録','自社施工','協力会社施工','商品販売','商品販売＋取付工事','協力会社手配・案件管理','デジタルサービス']),
    lookup,matchText,identify,byKey,classifyInput,PENDING,MIXED
  });
})();
if(typeof module!=='undefined'&&module.exports)module.exports={RevenueServiceCatalog};
