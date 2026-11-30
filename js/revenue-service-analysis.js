/**
 * Budil service revenue insights: read-only confirmed-detail breakdown.
 * Never changes records; monthly-result overlays and planned sales stay separate.
 */
const RevenueServiceAnalysis = (function factory(){
  'use strict';
  let selectedMonth='';
  const money=n=>Number(n||0).toLocaleString('ja-JP',{maximumFractionDigits:0})+'円';
  const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const validMonth=value=>/^\d{4}-(0[1-9]|1[0-2])$/.test(String(value||''));
  function previousMonth(month){
    if(!validMonth(month))return '';
    const year=Number(month.slice(0,4)),m=Number(month.slice(5));
    return m===1?(year-1)+'-12':year+'-'+String(m-1).padStart(2,'0');
  }
  function monthLabel(month){return Number(month.slice(0,4))+'年'+Number(month.slice(5))+'月';}
  const numeric=value=>{const n=Number(value);return Number.isFinite(n)?n:0;};
  const changeLabel=(now,previous)=>{
    if(!previous)return '前月実績なし（比較率なし）';
    const diff=now-previous;
    const amount=(diff>=0?'+':'−')+money(Math.abs(diff));
    const pct=(diff>=0?'+':'−')+(Math.abs(diff)/previous*100).toFixed(1)+'%';
    return '前月比 '+amount+'（'+pct+'）';
  };
  function build(args={},brain){
    const Brain=brain||(typeof RevenueSummaryBrain!=='undefined'?RevenueSummaryBrain:null);
    if(!Brain||typeof Brain.confirmedRecords!=='function'||typeof Brain.buildServiceSummary!=='function')
      return {ok:false,error:'売上集計の読み取り機能を使用できません'};
    const month=validMonth(args.monthKey)?args.monthKey:
      (validMonth(String(args.today||'').slice(0,7))?String(args.today).slice(0,7):'');
    if(!month)return {ok:false,error:'対象月が正しくありません'};
    const prev=previousMonth(month);
    const confirmed=Brain.confirmedRecords(Array.isArray(args.records)?args.records:[]);
    const current=confirmed.filter(r=>Brain.getMonthKey(r)===month);
    const preceding=confirmed.filter(r=>Brain.getMonthKey(r)===prev);
    const rowsById=new Map(current.filter(r=>r&&r.id).map(r=>[String(r.id),r]));
    const workOrderRevenueIds=new Map();
    for(const w of Array.isArray(args.workOrders)?args.workOrders:[]){
      if(!w||!w.id||!w.actualRevenueId||!rowsById.has(String(w.actualRevenueId)))continue;
      const wid=String(w.id),rid=String(w.actualRevenueId);
      if(!workOrderRevenueIds.has(wid))workOrderRevenueIds.set(wid,new Set());
      workOrderRevenueIds.get(wid).add(rid);
    }
    const linkedCosts=new Map();
    let skippedAmbiguous=0;
    for(const exp of Array.isArray(args.expenses)?args.expenses:[]){
      if(!exp||typeof exp!=='object'||exp.amount==null||exp.amount==='')continue;
      const amount=Number(exp.amount);
      if(!Number.isFinite(amount))continue;
      const explicit=String(exp.relatedRevenueId||'');
      let revenueId='';
      if(explicit){
        if(rowsById.has(explicit))revenueId=explicit;
      }else{
        const ids=workOrderRevenueIds.get(String(exp.relatedWorkOrderId||''));
        if(ids&&ids.size===1)revenueId=[...ids][0];
        else if(ids&&ids.size>1)skippedAmbiguous++;
      }
      if(!revenueId)continue;
      if(!linkedCosts.has(revenueId))linkedCosts.set(revenueId,{amount:0,count:0});
      const cost=linkedCosts.get(revenueId);
      cost.amount+=amount;
      cost.count++;
    }
    const getAmt=r=>numeric(Brain.getRevenueAmount(r));
    const total=current.reduce((sum,r)=>sum+getAmt(r),0);
    const prevTotal=preceding.reduce((sum,r)=>sum+getAmt(r),0);
    const prevSvc=new Map(Brain.buildServiceSummary(preceding).map(r=>[r.name,r.total]));
    const serviceRows=Brain.buildServiceSummary(current);
    const serviceNames=new Map();
    for(const r of current){
      const name=Brain.getRevenueService(r);
      if(!serviceNames.has(name))serviceNames.set(name,[]);
      serviceNames.get(name).push(r);
    }
    const services=serviceRows.map(row=>{
      const list=(serviceNames.get(row.name)||[]).slice().sort((a,b)=>String(Brain.getRevenueDate(b)||'').localeCompare(String(Brain.getRevenueDate(a)||'')));
      const previous=numeric(prevSvc.get(row.name));
      const cost=list.reduce((sum,r)=>sum+numeric(linkedCosts.get(String(r.id))?.amount),0);
      const costCovered=list.filter(r=>(linkedCosts.get(String(r.id))?.count||0)>0).length;
      return {
        name:row.name,count:row.count,total:row.total,avg:row.avg,
        share:total?100*row.total/total:0,previousTotal:previous,
        difference:row.total-previous,cost,costCovered,costMissing:row.count-costCovered,
        details:list.map(r=>({
          id:String(r.id||''),date:String(Brain.getRevenueDate(r)||'—'),
          customer:String(r.customerName||r.leadName||'—'),
          detail:String(r.serviceText||r.actualService||r.serviceDetail||r.service||'内容未記入'),
          source:String(Brain.getRevenueSource(r)),amount:getAmt(r),
          linkedCost:linkedCosts.get(String(r.id))?.amount??null
        }))
      };
    });
    const sources=Brain.buildSourceSummary(current).map(row=>({
      name:row.name,total:row.total,count:row.count,avg:row.avg,
      share:total?100*row.total/total:0
    }));
    const available=[...new Set([month,String(args.today||'').slice(0,7),...confirmed.map(r=>Brain.getMonthKey(r))].filter(validMonth))]
      .sort((a,b)=>b.localeCompare(a));
    const costTotal=services.reduce((sum,row)=>sum+row.cost,0);
    const costCovered=services.reduce((sum,row)=>sum+row.costCovered,0);
    return {
      ok:true,month,previousMonth:prev,months:available,
      count:current.length,total,average:current.length?Math.round(total/current.length):0,
      previousTotal:prevTotal,difference:total-prevTotal,costTotal,costCovered,
      noLinkedCosts:current.length-costCovered,skippedAmbiguous,services,sources
    };
  }
  function render(args={}){
    const doc=typeof document!=='undefined'?document:null;
    const list=doc?.getElementById('revenue-by-service');
    const source=doc?.getElementById('revenue-by-source');
    const overview=doc?.getElementById('revenue-service-overview');
    const picker=doc?.getElementById('revenue-service-month');
    if(!list||!source||!overview||!picker)return;
    const month=selectedMonth||String(args.today||'').slice(0,7);
    const model=build({...args,monthKey:month});
    if(!model.ok){
      overview.textContent=model.error;
      list.replaceChildren();
      source.replaceChildren();
      return;
    }
    selectedMonth=model.month;
    picker.innerHTML=model.months.map(m=>'<option value="'+escapeHtml(m)+'"'+(m===model.month?' selected':'')+'>'+escapeHtml(monthLabel(m))+'</option>').join('');
    picker.onchange=()=>{if(validMonth(picker.value)){selectedMonth=picker.value;render(args);}};
    const tiles=[
      ['確定売上明細',money(model.total)],
      ['売上明細件数',model.count+'件'],
      ['平均明細単価',money(model.average)],
      ['前月比',changeLabel(model.total,model.previousTotal)],
      ['紐づき経費（登録分）',money(model.costTotal)]
    ];
    overview.innerHTML='<div class="revenue-service-overview-grid">'+tiles.map(([label,value])=>
      '<div class="revenue-service-overview-tile"><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong></div>'
    ).join('')+'</div>'
      +'<p class="revenue-service-note">対象は'+escapeHtml(monthLabel(model.month))+'の確定・完了売上明細のみ。予定・候補・キャンセル・月次実績差額は含みません。件数は案件数ではなく売上明細数です。上の売上集計とは別の月選択です。</p>'
      +'<p class="revenue-service-note">紐づき経費あり：'+model.costCovered+'/'+model.count+'件。<strong>登録経費との差引は確定粗利ではありません。</strong> 未登録の材料費・外注費・手数料・共通経費がある場合は含まれません。'+(model.skippedAmbiguous?' 経費の紐づけが曖昧なもの：'+model.skippedAmbiguous+'件（集計対象外）。':'')+'</p>';
    if(!model.services.length){
      list.innerHTML='<li class="placeholder-text">この月の確定売上明細はありません。対象月を変更するか、売上管理を確認してください。</li>';
    }else{
      list.innerHTML=model.services.map(row=>{
        const share=row.share.toFixed(1)+'%';
        const bar=Math.min(100,Math.max(0,row.share)).toFixed(1);
        const unclassified=row.name==='その他'||row.name==='不明'||row.name==='未分類';
        const rows=row.details.map(d=>'<tr><td>'+escapeHtml(d.date)+'</td><td>'+escapeHtml(d.customer)+'</td><td>'+escapeHtml(d.detail)+'</td><td>'+escapeHtml(d.source)+'</td><td class="revenue-service-money">'+escapeHtml(money(d.amount))+'</td><td class="revenue-service-money">'+escapeHtml(d.linkedCost==null?'未紐づき':money(d.linkedCost))+'</td></tr>').join('');
        return '<li class="revenue-service-item">'
          +'<div class="revenue-service-heading"><div><strong>'+escapeHtml(row.name)+'</strong>'+(unclassified?'<span class="revenue-service-warning">分類内容を確認</span>':'')+'</div><strong class="revenue-service-amount">'+escapeHtml(money(row.total))+'</strong></div>'
          +'<div class="revenue-service-bar" role="img" aria-label="'+escapeHtml(row.name+'の売上構成比'+share)+'"><span style="width:'+bar+'%"></span></div>'
          +'<div class="revenue-service-stats"><span>構成比 '+escapeHtml(share)+'</span><span>'+row.count+'件</span><span>平均 '+escapeHtml(money(row.avg))+'</span></div>'
          +'<div class="revenue-service-substats"><span>'+escapeHtml(changeLabel(row.total,row.previousTotal))+'</span><span>登録経費 '+escapeHtml(money(row.cost))+'（紐づき '+row.costCovered+'/'+row.count+'件）</span><span>登録分差引 '+escapeHtml(money(row.total-row.cost))+' ※暫定</span></div>'
          +'<details class="revenue-service-details"><summary>明細 '+row.count+'件を見る'+(unclassified?'（「その他」の内容確認）':'')+'</summary>'
          +'<div class="revenue-service-table-scroll"><table><thead><tr><th>作業日</th><th>顧客</th><th>記録された作業内容</th><th>依頼元</th><th>確定売上</th><th>紐づき経費</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
          +'</details></li>';
      }).join('');
    }
    if(!model.sources.length){
      source.innerHTML='<li class="placeholder-text">この月の確定売上明細はありません。</li>';
    }else{
      source.innerHTML=model.sources.map(row=>'<li class="revenue-source-insight">'
        +'<div class="revenue-service-heading"><strong>'+escapeHtml(row.name)+'</strong><strong>'+escapeHtml(money(row.total))+'</strong></div>'
        +'<div class="revenue-service-bar"><span style="width:'+Math.min(100,Math.max(0,row.share)).toFixed(1)+'%"></span></div>'
        +'<div class="revenue-service-stats"><span>'+row.count+'件</span><span>構成比 '+row.share.toFixed(1)+'%</span><span>平均 '+escapeHtml(money(row.avg))+'</span></div>'
        +'</li>').join('');
    }
  }
  return Object.freeze({build,render,previousMonth});
})();
if(typeof module!=='undefined'&&module.exports)module.exports={RevenueServiceAnalysis};
