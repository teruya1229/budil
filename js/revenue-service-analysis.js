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
    const Catalog=typeof RevenueServiceCatalog!=='undefined'?RevenueServiceCatalog:null;
    if(!Catalog||!Brain||typeof Brain.confirmedRecords!=='function'||typeof Brain.buildSourceSummary!=='function')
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
    const docs=Array.isArray(args.documents)?args.documents:[];
    const orders=Array.isArray(args.workOrders)?args.workOrders:[];
    const classified=(records)=>records.map(record=>({
      record,classification:Catalog.identify(record,orders,docs),amount:getAmt(record)
    }));
    const currentItems=classified(current);
    const previousItems=classified(preceding);
    const total=currentItems.reduce((sum,x)=>sum+x.amount,0);
    const prevTotal=previousItems.reduce((sum,x)=>sum+x.amount,0);
    const collect=(items,keyFn)=> {
      const map=new Map();
      for(const entry of items){
        const key=keyFn(entry);
        if(!map.has(key))map.set(key,{name:key,total:0,count:0,details:[]});
        const row=map.get(key);
        row.total+=entry.amount;row.count++;row.details.push(entry);
      }
      return map;
    };
    const previousService=collect(previousItems,x=>x.classification.id);
    const currentService=collect(currentItems,x=>x.classification.id);
    const prevFamily=collect(previousItems,x=>x.classification.family);
    const familyGroups=collect(currentItems,x=>x.classification.family);
    const statusCounts={recorded:{count:0,amount:0},suggested:{count:0,amount:0},
      mixed:{count:0,amount:0},unidentified:{count:0,amount:0}};
    for(const x of currentItems){
      const target=statusCounts[x.classification.status]||statusCounts.unidentified;
      target.count++;target.amount+=x.amount;
    }
    const services=[...currentService].map(([key,row])=>{
      const list=row.details.slice().sort((a,b)=>
        String(Brain.getRevenueDate(b.record)||'').localeCompare(String(Brain.getRevenueDate(a.record)||'')));
      const sample=list[0]?.classification||{};
      const previous=numeric(previousService.get(key)?.total);
      const cost=list.reduce((sum,x)=>sum+numeric(linkedCosts.get(String(x.record.id))?.amount),0);
      const costCovered=list.filter(x=>(linkedCosts.get(String(x.record.id))?.count||0)>0).length;
      return {
        id:key,name:sample.name||'内容未特定・要確認',
        family:sample.family||'内容未特定・要確認',
        count:row.count,total:row.total,avg:row.count?Math.round(row.total/row.count):0,
        share:total?100*row.total/total:0,previousTotal:previous,
        difference:row.total-previous,cost,costCovered,costMissing:row.count-costCovered,
        recordedCount:list.filter(x=>x.classification.status==='recorded').length,
        suggestedCount:list.filter(x=>x.classification.status==='suggested').length,
        mixedCount:list.filter(x=>x.classification.status==='mixed').length,
        unknownCount:list.filter(x=>x.classification.status==='unidentified').length,
        details:list.map(({record:r,classification:c,amount})=>({
          id:String(r.id||''),date:String(Brain.getRevenueDate(r)||'—'),
          customer:String(r.customerName||r.leadName||'—'),
          source:String(Brain.getRevenueSource(r)),amount,
          detail:c.detail,status:c.status,reason:c.reason,
          origin:c.evidence[0]?.origin||'記録不足',
          candidates:c.candidateServices,sourceService:c.sourceService,
          customerSegment:c.customerSegment,fulfillmentMode:c.fulfillmentMode,
          linkedCost:linkedCosts.get(String(r.id))?.amount??null
        }))
      };
    }).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'ja'));
    const families=[...familyGroups].map(([name,row])=>({
      name,count:row.count,total:row.total,share:total?100*row.total/total:0,
      previousTotal:numeric(prevFamily.get(name)?.total)
    })).sort((a,b)=>b.total-a.total);
    const facet=(field)=>[...collect(currentItems,x=>x.classification[field])].map(([name,row])=>
      ({name,count:row.count,total:row.total,share:total?100*row.total/total:0})
    ).sort((a,b)=>b.total-a.total);
    const customerSegments=facet('customerSegment');
    const fulfillmentModes=facet('fulfillmentMode');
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
      noLinkedCosts:current.length-costCovered,skippedAmbiguous,services,families,
      customerSegments,fulfillmentModes,statusCounts,sources
    };
  }
  function render(args={}){
    const doc=typeof document!=='undefined'?document:null;
    const list=doc?.getElementById('revenue-by-service');
    const source=doc?.getElementById('revenue-by-source');
    const overview=doc?.getElementById('revenue-service-overview');
    const picker=doc?.getElementById('revenue-service-month');
    const familyEl=doc?.getElementById('revenue-by-family');
    const segmentEl=doc?.getElementById('revenue-by-customer-segment');
    const modeEl=doc?.getElementById('revenue-by-fulfillment');
    if(!list||!source||!overview||!picker||!familyEl||!segmentEl||!modeEl)return;
    const month=selectedMonth||String(args.today||'').slice(0,7);
    const model=build({...args,monthKey:month});
    if(!model.ok){
      overview.textContent=model.error;
      list.replaceChildren();
      source.replaceChildren();familyEl.replaceChildren();segmentEl.replaceChildren();modeEl.replaceChildren();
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
      ['紐づき経費（登録分）',money(model.costTotal)],
      ['明細のサービス未特定',money(model.statusCounts.unidentified.amount)],
      ['複合案件・配分未確認',money(model.statusCounts.mixed.amount)]
    ];
    overview.innerHTML='<div class="revenue-service-overview-grid">'+tiles.map(([label,value])=>
      '<div class="revenue-service-overview-tile"><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong></div>'
    ).join('')+'</div>'
      +'<p class="revenue-service-note">分類確定 '+model.statusCounts.recorded.count+'件／記録からの候補 '+model.statusCounts.suggested.count+'件／複合 '+model.statusCounts.mixed.count+'件／未特定 '+model.statusCounts.unidentified.count+'件。候補は人の確認が必要です。</p>'
      +'<details class="revenue-service-method-note"><summary>集計条件・原価の注意点</summary>'
      +'<p class="revenue-service-note">対象は'+escapeHtml(monthLabel(model.month))+'の確定・完了売上明細のみ。予定・候補・キャンセル・月次実績差額は含みません。件数は案件数ではなく売上明細数です。上の売上集計とは別の月選択です。</p>'
      +'<p class="revenue-service-note">分類は読み取り計算のみで、既存売上は変更しません。紐づき経費あり：'+model.costCovered+'/'+model.count+'件。<strong>登録経費との差引は確定粗利ではありません。</strong> 未登録の材料費・外注費・手数料・共通経費がある場合は含まれません。'+(model.skippedAmbiguous?' 紐づきが曖昧な経費：'+model.skippedAmbiguous+'件（集計対象外）。':'')+'</p></details>';
    function compactBreakdown(element,rows,emptyText){
      if(!rows?.length){element.innerHTML='<li class="placeholder-text">'+escapeHtml(emptyText)+'</li>';return;}
      element.innerHTML=rows.map(row=>'<li class="revenue-source-insight">'
       +'<div class="revenue-service-heading"><strong>'+escapeHtml(row.name)+'</strong><strong>'+escapeHtml(money(row.total))+'</strong></div>'
       +'<div class="revenue-service-bar"><span style="width:'+Math.min(100,Math.max(0,row.share)).toFixed(1)+'%"></span></div>'
       +'<div class="revenue-service-stats"><span>'+row.count+'件</span><span>構成比 '+row.share.toFixed(1)+'%</span>'+(row.avg!==undefined?'<span>平均 '+escapeHtml(money(row.avg))+'</span>':'')+(row.previousTotal!==undefined?'<span>'+escapeHtml(changeLabel(row.total,row.previousTotal))+'</span>':'')+'</div>'
       +'</li>').join('');
    }
    compactBreakdown(familyEl,model.families,'この月の事業分野別確定売上はありません');
    compactBreakdown(segmentEl,model.customerSegments,'顧客区分は未記録です');
    compactBreakdown(modeEl,model.fulfillmentModes,'提供形態は未記録です');
    if(!model.services.length){
      list.innerHTML='<li class="placeholder-text">この月の確定売上明細はありません。対象月を変更するか、売上管理を確認してください。</li>';
    }else{
      list.innerHTML=model.services.map(row=>{
        const share=row.share.toFixed(1)+'%';
        const bar=Math.min(100,Math.max(0,row.share)).toFixed(1);
        const review=row.id==='unidentified'||row.id==='mixed'||row.suggestedCount>0;
        const statusLabel={recorded:'売上欄で指定',suggested:'記録からの候補・要確認',
          mixed:'複合・金額配分未確認',unidentified:'具体的サービス未特定'};
        const rows=row.details.map(d=>{
          const state=(statusLabel[d.status]||'要確認');
          const candidates=d.candidates.length>1?'候補：'+d.candidates.join('／')+'。金額は配分していません。':'';
          const details=escapeHtml(d.detail)+'<small class="revenue-service-proof">'+escapeHtml(d.origin)+'（元の分類：'+escapeHtml(d.sourceService)+'）</small>';
          const explanation=escapeHtml(state)+(candidates?'<small class="revenue-service-proof">'+escapeHtml(candidates)+'</small>':'');
          const cells=[
            escapeHtml(d.date),escapeHtml(d.customer),details,explanation,
            escapeHtml(d.customerSegment),escapeHtml(d.fulfillmentMode),escapeHtml(d.source),
            escapeHtml(money(d.amount)),escapeHtml(d.linkedCost==null?'未紐づき':money(d.linkedCost))
          ];
          return '<tr>'+cells.map((value,index)=>'<td'+(index>6?' class="revenue-service-money"':'')+'>'+value+'</td>').join('')+'</tr>';
        }).join('');
        const reviewCount=row.suggestedCount+row.unknownCount+row.mixedCount;
        const mark=review?'<span class="revenue-service-warning">要確認 '+reviewCount+'件</span>':'';
        return [
          '<li class="revenue-service-item">',
          '<div class="revenue-service-heading"><div><strong>',escapeHtml(row.name),'</strong>',mark,'</div><strong class="revenue-service-amount">',escapeHtml(money(row.total)),'</strong></div>',
          '<div class="revenue-service-bar"><span style="width:',bar,'%"></span></div>',
          '<div class="revenue-service-stats"><span>事業分野 ',escapeHtml(row.family),'</span><span>構成比 ',escapeHtml(share),'</span><span>',row.count,'件</span><span>平均 ',escapeHtml(money(row.avg)),'</span></div>',
          '<div class="revenue-service-substats"><span>',escapeHtml(changeLabel(row.total,row.previousTotal)),'</span><span>登録経費 ',escapeHtml(money(row.cost)),'（紐づき ',row.costCovered,'/',row.count,'件）</span><span>登録分差引 ',escapeHtml(money(row.total-row.cost)),' ※暫定</span></div>',
          '<details class="revenue-service-details"><summary>明細 ',row.count,'件を見る',review?'（分類根拠を確認）':'','</summary>',
          '<div class="revenue-service-table-scroll"><table><thead><tr><th>作業日</th><th>顧客</th><th>記録された作業・品目</th><th>分類根拠・状態</th><th>顧客区分</th><th>提供形態</th><th>依頼元</th><th>確定売上</th><th>登録経費</th></tr></thead><tbody>',rows,'</tbody></table></div>',
          '</details></li>'
        ].join('');
      }).join('');
    }
    compactBreakdown(source,model.sources,'この月の確定売上明細はありません。');
  }
  return Object.freeze({build,render,previousMonth});
})();
if(typeof module!=='undefined'&&module.exports)module.exports={RevenueServiceAnalysis};
