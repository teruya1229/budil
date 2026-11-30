/**
 * Revenue breakdown read-only regression. Full business storage is intentionally
 * NOT loaded: only fictional records and the production RevenueSummaryBrain API.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const load = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const sandbox = vm.createContext({console});
vm.runInContext(load('js/revenue-brain.js'), sandbox);
vm.runInContext(load('js/revenue-summary-brain.js'), sandbox);
vm.runInContext(load('js/revenue-service-analysis.js'), sandbox);
const Analysis = vm.runInContext('RevenueServiceAnalysis',sandbox);

const revenues = [
  {id:'a',status:'確定',workDate:'2026-11-03',service:'その他',serviceText:'<img src=x onerror=alert(1)> 照明工事',source:'LP',customerName:'架空一郎',amount:10000},
  {id:'b',status:'完了',workDate:'2026-11-08',service:'その他',serviceText:'機器取付',source:'直受け',customerName:'架空二郎',amount:25000},
  {id:'c',status:'確定',workDate:'2026-11-12',service:'エアコン通常',source:'LP',customerName:'架空三郎',amount:15000},
  {id:'prev',status:'確定',workDate:'2026-10-20',service:'その他',source:'直受け',customerName:'架空四郎',amount:20000},
  {id:'plan',status:'予定',workDate:'2026-11-20',service:'その他',source:'LP',amount:990000},
  {id:'cancel',status:'キャンセル',workDate:'2026-11-22',service:'その他',amount:100000},
  {id:'candidate',status:'確定',isCandidate:true,workDate:'2026-11-15',service:'その他',amount:90000},
  {id:'unknown',status:'確定',workDate:'',service:'その他',amount:12345}
];
const expenses = [
  {id:'e1',amount:1500,relatedRevenueId:'a'},
  {id:'e2',amount:3000,relatedWorkOrderId:'w-b'},
  {id:'e3',amount:700,relatedRevenueId:'outside-month'},
  {id:'e4',amount:1900},
  {id:'e5',amount:800,relatedRevenueId:'plan'}
];
const workOrders = [{id:'w-b',actualRevenueId:'b'}];
const data={records:revenues,expenses,workOrders,today:'2026-11-30',monthKey:'2026-11'};
const before=JSON.stringify({revenues,expenses,workOrders});
const result=Analysis.build(data);
assert.equal(result.ok,true);
assert.equal(result.count,3,'count only confirmed/complete detail records');
assert.equal(result.total,50000,'exclude planned, cancelled, candidate, unknown date');
assert.equal(result.average,16667);
assert.equal(result.previousTotal,20000);
assert.equal(result.costTotal,4500,'count only linked costs, never unlinked');
assert.equal(result.costCovered,2);
assert.equal(result.noLinkedCosts,1);
assert.equal(result.services.reduce((s,r)=>s+r.total,0),result.total);
assert.equal(result.sources.reduce((s,r)=>s+r.total,0),result.total);
const other=result.services.find(r=>r.name==='その他');
assert.equal(other.total,35000);
assert.equal(other.count,2);
assert.equal(other.avg,17500);
assert.equal(other.previousTotal,20000);
assert.equal(other.cost,4500);
assert.equal(other.share,70);
assert.equal(other.details.length,2);
assert.equal(Analysis.previousMonth('2026-01'),'2025-12');
assert.equal(JSON.stringify({revenues,expenses,workOrders}),before,'all analytics are read-only');

const nodes=Object.fromEntries(
  ['revenue-by-service','revenue-by-source','revenue-service-overview','revenue-service-month']
    .map(id=>[id,{innerHTML:'',textContent:'',onchange:null,value:''}])
);
sandbox.document={getElementById:id=>nodes[id]||null};
Analysis.render(data);
assert.ok(nodes['revenue-by-service'].innerHTML.includes('構成比 70.0%'));
assert.ok(nodes['revenue-by-service'].innerHTML.includes('明細 2件を見る'));
assert.ok(nodes['revenue-by-service'].innerHTML.includes('&lt;img src=x onerror=alert(1)&gt;'));
assert.ok(!nodes['revenue-by-service'].innerHTML.includes('<img src=x'));
assert.ok(nodes['revenue-service-overview'].innerHTML.includes('50,000円'));
assert.ok(nodes['revenue-service-overview'].innerHTML.includes('経費'));
assert.equal(typeof nodes['revenue-service-month'].onchange,'function');
nodes['revenue-service-month'].value='2026-10';
nodes['revenue-service-month'].onchange();
assert.ok(nodes['revenue-service-overview'].innerHTML.includes('20,000円'),'month switch uses prior confirmed data');
assert.ok(!nodes['revenue-by-service'].innerHTML.includes('照明工事'),'other-month detail excluded');

const empty=Analysis.build({records:[],monthKey:'2026-11',today:'2026-11-30'});
assert.equal(empty.ok,true);
assert.equal(empty.total,0);
assert.equal(empty.services.length,0);
const zeroPrevious=Analysis.build({records:[revenues[2]],monthKey:'2026-11',today:'2026-11-30'});
assert.equal(zeroPrevious.previousTotal,0);

const index=load('index.html');
const app=load('js/app.js');
const css=load('css/style.css');
assert.ok(index.includes('id="revenue-service-overview"'));
assert.ok(index.includes('id="revenue-service-month"'));
assert.ok(index.includes('js/revenue-service-analysis.js?v=20261130details1'));
assert.ok(index.indexOf('js/revenue-service-analysis.js?')<index.indexOf('js/app.js?'));
assert.ok(app.includes('RevenueServiceAnalysis.render('));
assert.ok(css.includes('.revenue-service-table-scroll'));
assert.ok(!load('js/revenue-service-analysis.js').includes('localStorage.'));
assert.ok(!load('js/revenue-service-analysis.js').includes('fetch('));
console.log('PASS service revenue insights: month switch, confirmed only, per-source reconciliation, average, mix, trend, linked expenses, detail escaping, no writes');
