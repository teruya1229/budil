/** BC Service taxonomy and read-only revenue analysis: fictional-only regression. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const load=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const sandbox=vm.createContext({console});
for(const filename of ['js/revenue-brain.js','js/revenue-summary-brain.js','js/revenue-service-catalog.js','js/revenue-service-analysis.js'])
  vm.runInContext(load(filename),sandbox);
const Catalog=vm.runInContext('RevenueServiceCatalog',sandbox);
const Analysis=vm.runInContext('RevenueServiceAnalysis',sandbox);
const leaves=Catalog.GROUPS.flatMap(g=>g.items);
assert.ok(leaves.length>=45,'new catalog covers the business service range');
assert.ok(leaves.some(x=>x.name.includes('天井カセット')),'commercial aircon must not be omitted');
assert.ok(leaves.some(x=>x.name.includes('家電')||x.name.includes('洗濯機販売')));
assert.ok(leaves.some(x=>x.name.includes('照明器具取付')));
assert.ok(Catalog.GROUPS.some(g=>g.name.includes('AI')));
assert.equal(Catalog.lookup('法人案件'),null,'corporate customer is not a service');
assert.equal(Catalog.lookup('その他'),null,'generic Other is not a service');
for(const [text,value] of [
 ['天カセ洗浄 200V','業務用エアコン天井カセット洗浄'],
 ['エアコン取付','エアコン新規取付・交換'],
 ['エアコン修理','エアコン故障診断・修理'],
 ['照明交換工事','照明器具取付・交換工事'],
 ['新品洗濯機販売','新品洗濯機販売'],
 ['法人案件',Catalog.PENDING],['その他',Catalog.PENDING],
 ['不明な作業',Catalog.PENDING],['床剥離ワックス','床剥離・ワックス'],
 ['業務用天カセ洗浄・照明交換工事',Catalog.MIXED]
])assert.equal(Catalog.classifyInput(text).value,value);
const old={id:'old',service:'その他',memo:'照明交換工事',amount:395330};
const beforeOld=JSON.stringify(old);
assert.equal(Catalog.identify(old).status,'suggested');
assert.equal(JSON.stringify(old),beforeOld);
assert.equal(Catalog.identify({...old,service:'床洗浄・ワックス',serviceClassificationConfirmed:true}).name,'床洗浄・ワックス');
assert.equal(Catalog.identify({...old,service:Catalog.MIXED}).status,'mixed');
assert.equal(Catalog.identify({service:'照明器具取付・交換工事',serviceClassificationStatus:'suggested'}).status,'suggested');

const records=[
 {id:'a',status:'確定',workDate:'2026-11-03',service:'その他',
  serviceText:'<img src=x onerror=alert(1)> 照明工事',source:'LP',customerName:'架空A',amount:10000,
  customerSegment:'法人',fulfillmentMode:'自社施工'},
 {id:'b',status:'完了',workDate:'2026-11-08',service:'その他',source:'直受け',customerName:'架空B',amount:25000},
 {id:'c',status:'確定',workDate:'2026-11-12',service:'エアコン通常',source:'LP',customerName:'架空C',amount:15000,
  customerSegment:'個人'},
 {id:'d',status:'確定',workDate:'2026-11-13',service:'その他',memo:'照明工事と床ワックス',amount:7000,
  source:'直受け'},
 {id:'e',status:'確定',workDate:'2026-11-15',service:'その他',memo:'振込を確認',amount:9000,source:'直受け'},
 {id:'f',status:'確定',workDate:'2026-11-18',service:'法人案件',linkedDocumentId:'doc1',
  amount:8000,source:'直受け',customerName:'架空F'},
 {id:'prev',status:'確定',workDate:'2026-10-20',service:'エアコン通常',amount:20000,source:'LP'},
 {id:'plan',status:'予定',workDate:'2026-11-20',service:'その他',amount:999999},
 {id:'cancel',status:'キャンセル',workDate:'2026-11-22',service:'その他',amount:100000},
 {id:'candidate',status:'確定',isCandidate:true,workDate:'2026-11-15',service:'その他',amount:90000}
];
const workOrders=[{id:'w-b',actualRevenueId:'b',serviceText:'業務用エアコン 天カセ洗浄'}];
const documents=[{id:'doc1',type:'invoice',items:[{name:'トイレ便器交換'}]}];
const expenses=[
 {id:'exp1',amount:1500,relatedRevenueId:'a'},
 {id:'exp2',amount:3000,relatedWorkOrderId:'w-b'},
 {id:'exp3',amount:700,relatedRevenueId:'plan'},
 {id:'exp4',amount:1900}
];
const original=JSON.stringify({records,workOrders,documents,expenses});
const input={records,workOrders,documents,expenses,today:'2026-11-30',monthKey:'2026-11'};
const model=Analysis.build(input);
assert.equal(model.ok,true);
assert.equal(model.count,6);
assert.equal(model.total,74000);
assert.equal(model.previousTotal,20000);
assert.equal(model.costTotal,4500);
assert.equal(model.costCovered,2);
for(const key of ['services','families','sources','customerSegments','fulfillmentModes'])
  assert.equal(model[key].reduce((sum,row)=>sum+row.total,0),model.total,'reconcile axis '+key);
const byName=name=>model.services.find(x=>x.name===name);
assert.equal(byName('照明器具取付・交換工事').total,10000,'unclassified revenue can use saved serviceText');
assert.equal(byName('業務用エアコン天井カセット洗浄').total,25000,'linked workOrder identifies commercial cassette');
assert.equal(byName('家庭用エアコン通常洗浄').total,15000);
assert.equal(byName('トイレ・便器交換').total,8000,'linked invoice item, ID match only');
assert.equal(byName('複合案件・配分未確認').total,7000,'never split full composite amount into two groups');
assert.equal(byName('内容未特定・要確認').total,9000,'no false classification for memo without evidence');
assert.equal(model.statusCounts.mixed.amount,7000);
assert.equal(model.statusCounts.unidentified.amount,9000);
assert.equal(model.statusCounts.suggested.count,3);
assert.equal(model.statusCounts.recorded.count,1);
assert.equal(model.services.find(x=>x.name==='照明器具取付・交換工事').details[0].status,'suggested');
assert.equal(JSON.stringify({records,workOrders,documents,expenses}),original,'classification must never modify source data');
assert.equal(Analysis.previousMonth('2026-01'),'2025-12');
assert.equal(Catalog.identify({id:'z',service:'その他',memo:'連絡済'}).status,'unidentified');
const safeMix=Catalog.identify({id:'m',service:'その他',linkedDocumentId:'b'},
 [],[{id:'b',items:[{name:'新品洗濯機販売'},{name:'照明器具取付'}]}]);
assert.equal(safeMix.status,'mixed');
assert.equal(Catalog.identify({id:'w',service:'業務用エアコン天吊洗浄'}).status,'recorded');
// A model's voltage is a specification, not evidence of electrical installation.
const commercial200v=Catalog.identify({id:'ac200',service:'その他',memo:'業務用エアコン 天カセ洗浄 200V'});
assert.equal(commercial200v.status,'suggested','voltage alone must not imply a second service');
assert.equal(commercial200v.name,'業務用エアコン天井カセット洗浄');
const actualWiring=Catalog.identify({id:'acwire',service:'その他',memo:'業務用エアコン 天カセ洗浄と200V切替工事'});
assert.equal(actualWiring.status,'mixed','explicit power conversion remains a separate service');
assert.ok(actualWiring.candidateServices.includes('エアコン専用回路・電源工事'));
assert.equal(Catalog.identify({id:'sale1',service:'エアコン新品販売'}).name,'新品エアコン販売（商品）',
 'custom legacy revenue text must identify product-only without assuming installation');
assert.equal(Catalog.identify({id:'sale2',service:'業務用エアコン販売'}).name,'業務用エアコン販売（商品）');
assert.equal(Catalog.identify({id:'sale3',service:'新品エアコン販売＋取付工事'}).name,'新品エアコン販売＋取付工事');
const falseLink=Catalog.identify({id:'k',service:'その他',customerName:'架空A',workDate:'2026-11-08'},workOrders,documents);
assert.equal(falseLink.status,'unidentified','no fuzzy same-day/customer association');

const nodes=Object.fromEntries([
 'revenue-by-service','revenue-by-source','revenue-service-overview','revenue-service-month',
 'revenue-by-family','revenue-by-customer-segment','revenue-by-fulfillment'
].map(id=>[id,{innerHTML:'',textContent:'',onchange:null,value:''}]));
sandbox.document={getElementById:id=>nodes[id]||null};
Analysis.render(input);
const html=nodes['revenue-by-service'].innerHTML;
assert.ok(html.includes('業務用エアコン天井カセット洗浄'));
assert.ok(html.includes('内容未特定・要確認'));
assert.ok(html.includes('複合案件・配分未確認'));
assert.ok(html.includes('記録からの候補・要確認'));
assert.ok(html.includes('明細 1件を見る'));
assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
assert.ok(!html.includes('<img src=x'));
assert.ok(!html.includes('999,999円'));
assert.ok(nodes['revenue-by-family'].innerHTML.includes('空調・エアコン'));
assert.ok(nodes['revenue-by-customer-segment'].innerHTML.includes('法人'));
assert.ok(nodes['revenue-by-fulfillment'].innerHTML.includes('自社施工'));
assert.ok(nodes['revenue-service-overview'].innerHTML.includes('74,000円'));
assert.equal(typeof nodes['revenue-service-month'].onchange,'function');
nodes['revenue-service-month'].value='2026-10';
nodes['revenue-service-month'].onchange();
assert.ok(nodes['revenue-service-overview'].innerHTML.includes('20,000円'));
assert.ok(!nodes['revenue-by-service'].innerHTML.includes('業務用エアコン天井カセット洗浄'));
assert.equal(Analysis.build({records:[],monthKey:'2026-11',today:'2026-11-30'}).total,0);

const index=load('index.html'),app=load('js/app.js'),css=load('css/style.css'),cat=load('js/revenue-service-catalog.js'),ui=load('js/revenue-service-analysis.js');
for(const id of ['revenue-by-family','revenue-by-customer-segment','revenue-by-fulfillment',
 'revenue-customer-segment','revenue-fulfillment-mode'])assert.ok(index.includes('id="'+id+'"'),'HTML missing '+id);
assert.ok(index.indexOf('js/revenue-service-catalog.js?')<index.indexOf('js/revenue-service-analysis.js?'));
assert.ok(index.indexOf('js/revenue-service-analysis.js?')<index.indexOf('js/app.js?'));
assert.ok(app.includes('function fillRevenueServiceOptions('));
assert.ok(app.includes('documents: Storage.getDocuments()'));
assert.ok(app.includes("customerSegment: document.getElementById('revenue-customer-segment')"));
assert.ok(css.includes('.revenue-service-table-scroll'));
for(const content of [cat,ui]){
 assert.ok(!/localStorage\.|sessionStorage\.|Storage\.(?:save|update|add|delete)/.test(content),'read-only classifier');
 assert.ok(!/\b(?:fetch|XMLHttpRequest|WebSocket)\s*\(/.test(content),'no network in classifier');
}
console.log('PASS service taxonomy: commercial AC, house, electricity, appliances, AI, source/client/fulfillment separated; evidence-only and mixed/no-evidence safeguards; read-only reconciliation');

{

 // BFC variable share and commercial refrigerator service: fictional records only.
 for(const name of ['js/reception-brain.js','js/profit-brain.js','js/calendar-candidate-brain.js'])
   vm.runInContext(load(name),sandbox);
 const {R,Rec,C,S,P,Cal}=vm.runInContext('({R:RevenueBrain,Rec:ReceptionBrain,C:RevenueServiceCatalog,S:RevenueSummaryBrain,P:ProfitBrain,Cal:CalendarCandidateBrain})',sandbox);
 assert.equal(R.SOURCES.filter(x=>x==='BFC経由').length,1);
 assert.equal(R.SOURCES[0],'LP');
 assert.equal(R.getDefaultGrossProfitRateBySource('BFC経由'),null);
 assert.equal(R.getDefaultGrossProfitRateBySource('BFC'),null);
 assert.equal(R.getSourceProfitRate('BFC経由').reviewRequired,true);
 assert.equal(R.getDefaultGrossProfitRateBySource('ユニマット'),100);
 assert.equal(R.getDefaultGrossProfitRateBySource('ヤマダ'),60);
 assert.equal(R.normalizeSourceForForm('BFC'),'BFC経由');
 assert.equal(Rec.matchRevenueSource('BFC'),'BFC経由');
 assert.equal(S.getRevenueSource({source:'BFC'}),'BFC経由');
 assert.equal(P.resolveRevenueSourceLabel('BFC経由'),'BFC経由');
 assert.equal(R.computeRecordGrossShare({source:'BFC経由',amount:10000,grossMarginRate:80}),8000);
 assert.equal(R.computeRecordGrossShare({source:'BFC経由',amount:10000,grossMarginRate:100}),10000);
 assert.equal(P.computeRevenueRowProfit({source:'BFC経由',amount:10000,grossMarginRate:80},1000).grossProfit,7000);
 assert.equal(P.computeRevenueRowProfit({source:'BFC経由',amount:10000,grossMarginRate:100},1000).grossProfit,9000);
 assert.equal(P.computeRevenueRowProfit({source:'BFC経由',amount:10000},1000).marginUnset,true);
 assert.equal(P.computeRevenueRowProfit({source:'BFC経由',amount:10000},1000).grossProfit,-1000);
 assert.equal(P.computeWorkOrderForecastProfit({source:'BFC経由',estimateAmount:10000},1000).marginUnset,true);
 assert.equal(C.classifyInput('業務用冷蔵庫洗浄').value,'業務用冷蔵庫クリーニング');
 assert.equal(C.classifyInput('厨房清掃と業務用冷蔵庫洗浄').value,C.MIXED);
 assert.equal(C.classifyInput('業務用冷蔵庫販売').value,C.PENDING);
 const cleaningItems=C.GROUPS.find(g=>g.id==='cleaning').items;
 assert.equal(cleaningItems[cleaningItems.findIndex(x=>x.name==='厨房清掃')+1].name,'業務用冷蔵庫クリーニング');
 assert.equal(Cal.BUSINESS_SOURCE_PATTERN.test('BFC経由'),true);
 console.log('BFC_VARIABLE_RATE_AND_REFRIGERATOR_PASS');

}
