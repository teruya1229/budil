/** Read-only fictional Chrome acceptance for the service analysis card. */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtempSync,existsSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const profile=mkdtempSync(join(tmpdir(),'budil-service-qa-'));
const browser=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(p=>p&&existsSync(p));
if(!browser)throw Error('CHROME_NOT_FOUND');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
  try{
    const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(root+'/')||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(readFileSync(file));
  }catch(_){res.writeHead(500);res.end();}
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let chrome,ws;
try{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  chrome=spawn(browser,['--headless=new','--disable-gpu','--disable-dev-shm-usage','--no-sandbox','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
  let remotePort=0;
  for(let i=0;i<250;i++){
    try{remotePort=Number(readFileSync(join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);}
    catch(e){if(!['ENOENT','EBUSY','EACCES','EPERM'].includes(e.code))throw e;}
    if(remotePort)break;
    if(chrome.exitCode!==null)throw Error('CHROME_EXITED');
    await sleep(100);
  }
  if(!remotePort)throw Error('CHROME_DEBUG_PORT_UNAVAILABLE');
  const targets=await (await fetch('http://127.0.0.1:'+remotePort+'/json')).json();
  const tab=targets.find(t=>t.type==='page');
  if(!tab?.webSocketDebuggerUrl)throw Error('CHROME_PAGE_UNAVAILABLE');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let seq=0;const pending=new Map();
  ws.addEventListener('message',event=>{
    const m=JSON.parse(event.data);const p=pending.get(m.id);if(!p)return;
    pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result||{});
  });
  const cmd=(method,params={})=>new Promise((ok,fail)=>{
    const id=++seq;pending.set(id,{resolve:ok,reject:fail});
    ws.send(JSON.stringify({id,method,params}));
  });
  const ev=async expression=>{
    const response=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(response.exceptionDetails)throw Error('RUNTIME_EVAL '+response.exceptionDetails.text);
    return response.result?.value;
  };
  await cmd('Page.enable');await cmd('Runtime.enable');
  for(const width of [390,320]){
    await cmd('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
    await cmd('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/index.html'});
    for(let i=0;i<150;i++){
      if(await ev("document.readyState==='complete' && typeof RevenueServiceAnalysis!=='undefined' && !!document.getElementById('revenue-service-month')"))break;
      await sleep(100);
    }
    assert.equal(await ev("typeof RevenueServiceAnalysis"),'object','real analytics bundle loaded');
    for(const id of ['revenue-service','work-completion-service']){
      const choices=await ev("Array.from(document.getElementById("+JSON.stringify(id)+").options).map(x=>x.value)");
      assert.ok(choices.includes('業務用エアコン天井カセット洗浄')&&choices.includes('内容未特定・要確認'),'new service options loaded '+id);
      assert.ok(!choices.includes('その他')&&!choices.includes('法人案件'),'legacy generic categories unavailable on new input '+id);
    }
    // Another QA initializes the GPT dialog; close it via the real button so
    // screenshots cannot accidentally prove a darkened modal backdrop.
    await ev("document.getElementById('budil-gpt-close').click()");
    assert.equal(await ev("document.getElementById('budil-gpt-shell').hidden"),true,'analytics QA must not be obscured by GPT modal');
    await ev("document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));document.getElementById('view-revenue-analysis').classList.add('active')");
    await ev("window.__revenueFixture=[{id:'r1',workDate:'2026-11-05',status:'確定',service:'その他',memo:'照明器具取付',source:'直受け',customerName:'架空A',amount:25000},{id:'r2',workDate:'2026-11-18',status:'完了',service:'法人案件',source:'LP',customerName:'架空B',amount:10000},{id:'r3',workDate:'2026-11-19',status:'予定',service:'その他',amount:999999},{id:'r4',workDate:'2026-10-07',status:'確定',service:'その他',source:'直受け',customerName:'架空C',amount:6000},{id:'r5',workDate:'2026-11-20',status:'確定',service:'その他',memo:'入金確認済み',source:'直受け',amount:5000},{id:'r6',workDate:'2026-11-21',status:'確定',service:'その他',memo:'照明工事と床ワックス',source:'LP',amount:3000}];RevenueServiceAnalysis.render({records:window.__revenueFixture,expenses:[{id:'e1',amount:2000,relatedRevenueId:'r1'}],workOrders:[{id:'w2',actualRevenueId:'r2',serviceText:'業務用エアコン 天カセ洗浄'}],today:'2026-11-30'})");
    const summary=await ev("document.getElementById('revenue-service-overview').textContent");
    assert.ok(summary.includes('43,000円')&&summary.includes('4件'),'confirmed sales only');
    assert.ok(summary.includes('2,000円'),'registered cost visible');
    const list=await ev("document.getElementById('revenue-by-service').textContent");
    assert.ok(list.includes('照明器具取付・交換工事')&&list.includes('業務用エアコン天井カセット洗浄')&&list.includes('明細 1件を見る'),'specific service drilldown from memo and work order');
    assert.ok(list.includes('内容未特定・要確認')&&list.includes('複合案件・配分未確認'),'unknown and mixed stay identifiable with no double allocation');
    const reconciled=await ev("(()=>{const b=RevenueServiceAnalysis.build({records:window.__revenueFixture,expenses:[{id:'e1',amount:2000,relatedRevenueId:'r1'}],workOrders:[{id:'w2',actualRevenueId:'r2',serviceText:'業務用エアコン 天カセ洗浄'}],today:'2026-11-30'});return {total:b.total,service:b.services.reduce((sum,x)=>sum+x.total,0),family:b.families.reduce((sum,x)=>sum+x.total,0),source:b.sources.reduce((sum,x)=>sum+x.total,0),unknown:b.statusCounts.unidentified.amount,mixed:b.statusCounts.mixed.amount}})()");
    assert.equal(reconciled.total,43000);
    assert.equal(reconciled.service,43000);assert.equal(reconciled.family,43000);assert.equal(reconciled.source,43000);
    assert.equal(reconciled.unknown,5000);assert.equal(reconciled.mixed,3000);
    assert.ok(list.includes('記録からの候補・要確認'),'inferred classifications require human verification');
    assert.ok((await ev("document.getElementById('revenue-by-family').textContent")).includes('空調・エアコン'),'commercial AC family exists');
    assert.ok((await ev("document.getElementById('revenue-by-customer-segment').textContent")).includes('未記録'),'missing customer segment never guessed');
    assert.ok(!list.includes('999,999円'),'planned sales excluded');
    assert.ok((await ev("document.getElementById('revenue-by-source').textContent")).includes('平均'),'source and service share identical confirmed base');
    await ev("document.querySelector('.revenue-service-details').open=true;document.querySelector('.revenue-service-analysis-card').scrollIntoView({block:'start'})");
    assert.ok((await ev("document.getElementById('revenue-by-service').textContent")).includes('照明器具取付'));
    assert.equal(await ev("document.documentElement.scrollWidth<=innerWidth+2"),true,'no page horizontal overflow at '+width+'px');
    // Active views fade in for 300ms; capture the stable, fully readable UI,
    // not the first semi-transparent animation frame.
    await sleep(450);
    assert.equal(await ev("Number(getComputedStyle(document.getElementById('view-revenue-analysis')).opacity)"),1,
      'analytics view fully visible before screenshot');
    if(width===390){
      const screenshot=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
      const dir=process.env.BUDIL_TEST_OUTPUT_DIR||profile;
      try{writeFileSync(join(dir,'service-revenue-390.png'),Buffer.from(screenshot.data,'base64'));}catch(_){}
    }
    await ev("document.getElementById('revenue-service-month').value='2026-10';document.getElementById('revenue-service-month').dispatchEvent(new Event('change',{bubbles:true}))");
    assert.ok((await ev("document.getElementById('revenue-service-overview').textContent")).includes('6,000円'),'month selector updates detail');
    assert.equal(await ev("document.documentElement.scrollWidth<=innerWidth+2"),true,'no overflow after changing month');
    console.log('PASS '+width+'px: rendered service insights, confirmed-only totals, drilldown, linked cost, period switch, no overflow');
  }
  console.log('BUDIL_SERVICE_REVENUE_CHROME_PASS');
}finally{
  try{ws?.close();}catch(_){}
  try{chrome?.kill();}catch(_){}
  await new Promise(ok=>server.close(ok));
  await sleep(150);
  try{rmSync(profile,{recursive:true,force:true});}catch(_){}
}
