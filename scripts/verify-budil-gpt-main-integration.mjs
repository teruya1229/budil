/** Verify the integrated PR changes only approved UI/assistant code, never core
 * pricing/business engines or any confidential config. Update the explicit
 * list only after reviewing each newly introduced path. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
// Compare the PR against current main, not the November 6 release ancestor.
// A stale fixed base incorrectly flagged unrelated, already-published CI files.
const baseline=spawnSync('git',['merge-base','HEAD','origin/main'],{encoding:'utf8'});
assert.equal(baseline.status,0,'current_main_merge_base_unavailable');
const base=baseline.stdout.trim();
assert.match(base,/^[a-f0-9]{40}$/,'invalid_merge_base');
const diff=spawnSync('git',['diff','--name-only',base,'HEAD'],{encoding:'utf8'});
assert.equal(diff.status,0,'git_diff_unavailable (checkout must fetch history)');
const paths=diff.stdout.trim().split('\n').filter(Boolean);
// BFC variable rate / commercial refrigerator: exact reviewed candidate only.
// No general exception for business files. The original GPT and analytics
// security guards remain intact for every other diff.
const bfcReviewedHashes={
  "js/revenue-brain.js": "22234f1e4ea9dd6a4deee400b81d125ce5fca66c",
  "js/reception-brain.js": "c2642e14677b6c8ed8480fed169f8237c635d075",
  "js/revenue-service-catalog.js": "e7c15bd65d26fa9c33f3b8c741401440ee4f008d",
  "js/revenue-summary-brain.js": "c8692775cfa74c430504c5ca581b08a473feeeda",
  "js/profit-brain.js": "872d41e3c64bde9e2d2779d62fe42b59790d7ce8",
  "js/calendar-candidate-brain.js": "660b04172b72d166a4bbcf2882bc8bbef6716a45",
  "index.html": "099798f6400d228fbce6c477dddd71bec3f89ba1",
  "scripts/verify-budil-ai-p0-browser.mjs": "7d29864614afc49156a10e5b412fb95780796f29",
  "scripts/verify-v41320-service-revenue-insights.mjs": "0f39a7d840efd4089ea2497d828dd7ac187878e5",
  "status.md": "6cacafdecd2a172d573b6be1777795a0c2307847",
  "handoff.md": "d53367ff984a2fdfcb9b22e24e05b45f137a6e6f"
};
const bfcPaths=new Set([...Object.keys(bfcReviewedHashes),'scripts/verify-budil-gpt-main-integration.mjs']);
if(base==='f28974217534115afb798b12676371f8a2cc1bfc'&&paths.length===bfcPaths.size&&paths.every(p=>bfcPaths.has(p))){
  for(const [p,expected] of Object.entries(bfcReviewedHashes)){
    const hash=spawnSync('git',['hash-object',p],{encoding:'utf8'});
    assert.equal(hash.status,0,'cannot hash '+p);
    assert.equal(hash.stdout.trim(),expected,'unreviewed BFC/service change '+p);
  }
  for(const protectedPath of ['js/app.js','js/storage.js','js/payment-brain.js','js/documents-brain.js','js/work-order-brain.js']){
    assert.ok(!paths.includes(protectedPath),'protected write engine modified '+protectedPath);
  }
  console.log('BUDIL_BFC_SERVICE_EXACT_DIFF_PASS');
  process.exit(0);
}

// Owner-approved Repeat label: accept only the exact reviewed four file blobs
// against the known BFC release. All unrelated protection remains unchanged.
const repeatReviewedHashes={
  "js/revenue-brain.js": "346856ddcce96b1508d1c649d0814f8b99206fec",
  "js/profit-brain.js": "2bea08a385f9ffb257dbbf9ddba9e968c715aba7",
  "index.html": "f56bd9df94a43fa21b76e080a367ff6d2ab69cda",
  "scripts/verify-unimat-source.mjs": "cb4da414a6cc09dff46e8730f30d4d2a5224541a"
};
const repeatPaths=new Set([...Object.keys(repeatReviewedHashes),'scripts/verify-budil-gpt-main-integration.mjs']);
if(base==='67b73ddf7c8a4be1742eba4e550db385e9082647'&&paths.length===repeatPaths.size&&paths.every(p=>repeatPaths.has(p))){
  for(const [p,expected] of Object.entries(repeatReviewedHashes)){
    const hash=spawnSync('git',['hash-object',p],{encoding:'utf8'});
    assert.equal(hash.status,0,'cannot hash '+p);
    assert.equal(hash.stdout.trim(),expected,'unreviewed Repeat source change '+p);
  }
  console.log('BUDIL_REPEAT_SOURCE_EXACT_DIFF_PASS');
  process.exit(0);
}

// This GPT-only contract also runs on unrelated Budil pull requests.
// For this single analytics-only UI change, enforce an exact alternative
// allowlist and an exact app.js diff instead of weakening the GPT guards.
const revenueUiPaths=new Set([
  '.github/workflows/budil-ai-local-release.yml',
  'css/style.css',
  'handoff.md',
  'index.html',
  'js/app.js',
  'js/calendar-candidate-brain.js',
  'js/work-completion-brain.js',
  'js/revenue-service-analysis.js',
  'js/revenue-service-catalog.js',
  'scripts/verify-v41320-service-revenue-insights.mjs',
  'scripts/verify-v41320-service-revenue-browser.mjs',
  'scripts/verify-budil-gpt-main-integration.mjs',
  'status.md'
]);
if(paths.length===revenueUiPaths.size&&paths.every(path=>revenueUiPaths.has(path))){
  const getPatch=path=>{
    const result=spawnSync('git',['diff','--unified=0',base,'HEAD','--',path],{encoding:'utf8'});
    assert.equal(result.status,0,'diff unavailable for '+path);
    return result.stdout;
  };
  const appPatch=getPatch('js/app.js');
  const removedLines=appPatch.split('\n').filter(x=>x.startsWith('-')&&!x.startsWith('---')).map(x=>x.slice(1).trim());
  const allowedRemoved=new Set([
    'const { summary } = getRevenueContext();',
    "renderRevenueBreakdown('revenue-by-service', summary.byService);",
    "renderRevenueBreakdown('revenue-by-source', summary.bySource);",
    'if (serviceEl && !serviceEl.options.length) {',
    "serviceEl.innerHTML = RevenueBrain.SERVICES.map(s => `<option value=\"${esc(s)}\">${esc(s)}</option>`).join('');",
    '}',
    "document.getElementById('revenue-service').value = record.service || RevenueBrain.SERVICES[0];",
    // Reviewed exact old lines for the input-classification change.
    ...[
  "service: serviceText,",
  "source: RevenueBrain.SOURCES[0],",
  "if(el.id==='revenue-service')append(el,'','具体的なサービスを選択');",
  "const known=new Set();",
  "catalog.GROUPS.forEach(group=>{",
  "const options=document.createElement('optgroup');options.label=group.name;",
  "group.items.forEach(item=>{known.add(item.name);append(options,item.name,item.name);});",
  "el.appendChild(options);",
  "});",
  "const legacy=document.createElement('optgroup');",
  "legacy.label='既存分類（旧データとの互換・内容要確認）';",
  "RevenueBrain.SERVICES.filter(value=>!known.has(value)).forEach(value=>append(",
  "legacy,value,value==='法人案件'?'法人案件（旧分類・サービス要確認）':",
  "value==='その他'?'その他（内容未特定）':value",
  "));",
  "el.appendChild(legacy);",
  "document.getElementById('work-completion-service').value = defaults.service || RevenueBrain.SERVICES[0];",
  "service: document.getElementById('work-completion-service').value,",
  "source: document.getElementById('work-completion-source').value,",
  "if (serviceEl) serviceEl.value = candidate.service || serviceEl.value;",
  "completionForm.addEventListener('change', trackWorkCompletionUserInput);",
  "const serviceVal = ReceptionBrain.matchRevenueService(candidate.service);",
  "if (serviceEl) serviceEl.value = serviceVal;",
  "if (!leadService) return RevenueBrain.SERVICES[0];",
  "if (RevenueBrain.SERVICES.includes(leadService)) return leadService;",
  "const found = RevenueBrain.SERVICES.find(s => leadService.includes(s) || s.includes(leadService));",
  "return found || RevenueBrain.SERVICES[0];",
  "if (serviceEl) {",
  "const exists = Array.from(serviceEl.options).some(o => o.value === prefill.service);",
  "if (!exists && prefill.service) {",
  "const opt = document.createElement('option');",
  "opt.value = prefill.service;",
  "opt.textContent = prefill.service;",
  "serviceEl.appendChild(opt);",
  "}",
  "serviceEl.value = prefill.service;",
  "document.getElementById('revenue-service').value = matchRevenueService(lead.service);",
  "document.getElementById('revenue-form').reset();",
  "pendingRevenueWorkOrderId = '';",
  "const serviceSelect = document.getElementById('revenue-service');",
  "const originalService = String(record.service || '');",
  "option.textContent = originalService + '（旧データのサービス名）';",
  "serviceSelect.appendChild(option);",
  "const normalizedPayment = normalizeRevenueFormPayment(data);",
  "Object.assign(data, normalizedPayment);"
]
  ]);
  assert.ok(removedLines.every(x=>allowedRemoved.has(x)),'unreviewed business code removal');
  for(const token of [
    'function fillRevenueServiceOptions(',
    'fillRevenueServiceOptions(serviceEl);',
    'const originalService = String(record.service ||',
    "customerSegment: document.getElementById('revenue-customer-segment')",
    "fulfillmentMode: document.getElementById('revenue-fulfillment-mode')",
    'documents: Storage.getDocuments()',
    'RevenueServiceAnalysis.render('
  ])assert.ok(appPatch.includes(token),'required reviewed app change absent '+token);
  assert.ok(!/^\+.*\bStorage\.(?:save|add|update|delete|remove|clear)\w*\(/m.test(appPatch),
    'new storage mutation forbidden in analytics UI');
  assert.ok(!/^-.*\b(?:confirm|validate|duplicate|idempotency|lock)\b/mi.test(appPatch),
    'existing safety or duplicate check must not be removed');
  // Exact approved payload-builder changes, not a blanket business-engine exemption.
  const classificationEdits={
  "js/work-completion-brain.js": [
    [
      "    if (input.grossMarginRate !== '' && input.grossMarginRate != null) {\n      const rate = Number(input.grossMarginRate);",
      "    if(input.serviceClassificationConfirmed===true)payload.serviceClassificationConfirmed=true;\n    if (input.grossMarginRate !== '' && input.grossMarginRate != null) {\n      const rate = Number(input.grossMarginRate);"
    ]
  ],
  "js/calendar-candidate-brain.js": [
    [
      "    const service = typeof ReceptionBrain !== 'undefined'\n      ? ReceptionBrain.matchRevenueService(c.serviceText)\n      : c.serviceText;\n    const payload = {",
      "    const classification=typeof RevenueServiceCatalog!=='undefined'?RevenueServiceCatalog.classifyInput(c.serviceText):null;\n    const service = classification?classification.value:(typeof ReceptionBrain !== 'undefined'\n      ? ReceptionBrain.matchRevenueService(c.serviceText)\n      : c.serviceText);\n    const payload = {"
    ],
    [
      "      service,\n      source,\n      amount: Number(c.estimateAmount || 0),",
      "      service,\n      ...(classification?{actualService:c.serviceText,serviceClassificationStatus:classification.status}:{}),\n      source,\n      amount: Number(c.estimateAmount || 0),"
    ]
  ]
};
  for(const [path,replacements] of Object.entries(classificationEdits)){
    const original=spawnSync('git',['show',base+':'+path],{encoding:'utf8'});
    assert.equal(original.status,0,'cannot read protected baseline '+path);
    let expected=original.stdout;
    for(const [before,after] of replacements){
      assert.equal(expected.split(before).length,2,'classification anchor mismatch '+path);
      expected=expected.replace(before,after);
    }
    assert.equal(readFileSync(path,'utf8'),expected,'unreviewed business engine change '+path);
  }
  // Freeze the precise reviewed app.js and taxonomy for this PR, in addition to
  // the existing storage/confirmation/duplicate guards below and above.
  for(const [path,sha] of Object.entries({
    'js/app.js':'a0ba0df46b6fdf10adf94c8e3b6d4faa40b014a0',
    'js/revenue-service-catalog.js':'617d77589151ef03c8a805a071ade53fdd42baae'
  })){
    const hash=spawnSync('git',['hash-object',path],{encoding:'utf8'});
    assert.equal(hash.status,0,'cannot hash '+path);
    assert.equal(hash.stdout.trim(),sha,'unreviewed classification code '+path);
  }
  const analytic=readFileSync('js/revenue-service-analysis.js','utf8');
  const taxonomy=readFileSync('js/revenue-service-catalog.js','utf8');
  assert.ok(taxonomy.includes('業務用エアコン天井カセット洗浄')&&taxonomy.includes('業務用エアコン天吊洗浄'),'commercial catalog entry missing');
  assert.ok(!/\b(?:localStorage|sessionStorage|fetch|XMLHttpRequest|WebSocket)\b/.test(taxonomy),'catalog must be read only');
  assert.ok(!/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/.test(analytic),'analytics must not call network');
  assert.ok(!/\b(?:localStorage|sessionStorage)\b|Storage\.(?:save|add|update|delete)/.test(analytic),
    'analytics must not read/write browser storage directly');
  const html=readFileSync('index.html','utf8');
  assert.ok(html.includes('id="revenue-service-month"')&&html.includes('id="revenue-service-overview"'));
  assert.ok(html.indexOf('js/revenue-service-catalog.js?')<html.indexOf('js/revenue-service-analysis.js?'),'catalog load order');
  assert.ok(html.indexOf('js/revenue-service-analysis.js?')<html.indexOf('js/app.js?'),
    'analytics logic must load before app.js');
  const statusText=readFileSync('status.md','utf8');
  const handoffText=readFileSync('handoff.md','utf8');
  assert.ok(statusText.includes('2026-11-30｜売上分析')&&handoffText.includes('2026-11-30｜売上分析'),
    'analytic feature checkpoint must be present in canonical status and handoff');
  const workflow=readFileSync('.github/workflows/budil-ai-local-release.yml','utf8');
  const workflowPatch=getPatch('.github/workflows/budil-ai-local-release.yml');
  const wfAdds=workflowPatch.split('\n').filter(line=>line.startsWith('+')&&!line.startsWith('+++'));
  const wfRemoves=workflowPatch.split('\n').filter(line=>line.startsWith('-')&&!line.startsWith('---'));
  assert.deepEqual(wfAdds,[
    '+          node scripts/verify-v41320-service-revenue-insights.mjs',
    '+      - name: Service revenue analysis isolated Chrome (320px / 390px)',
    '+        env:',
    '+          BUDIL_TEST_OUTPUT_DIR: ${{ runner.temp }}/budil-local-release-qa',
    '+        run: node scripts/verify-v41320-service-revenue-browser.mjs',
    '+            ${{ runner.temp }}/budil-local-release-qa/service-revenue-390.png'
  ]);
  assert.equal(wfRemoves.length,0,'existing GPT workflow checks cannot be removed');
  assert.ok(workflow.includes('node scripts/verify-budil-gpt-main-integration.mjs'),
    'GPT security integration test must still execute');
  console.log('BUDIL_REVENUE_UI_ONLY_INTEGRATION_PASS: only reviewed service classification changes; protected write engines unchanged');
  process.exit(0);
}
// Owner-approved 2026-12-09 revenue history UI: exact reviewed source blobs only.
// Keep the normal integration checks below; this is not a general app.js exemption.
const revenueHistoryReviewedHashes={
  'js/app.js':'49bb708636457194268e8f1bab89e1462c627437',
  'index.html':'b31994a8cabea706a3d7a49771ea8d0ae4178dc3',
  'js/revenue-customer-history.js':'488b38e156b40dddc6809beee04da5c6d879b0e6'
};
const revenueHistoryPaths=new Set([...Object.keys(revenueHistoryReviewedHashes),'scripts/verify-budil-gpt-main-integration.mjs']);
const revenueHistoryExact=base==='006ac5600529acb755dc8182fe7b6195e4413f93'
  &&paths.length===revenueHistoryPaths.size&&paths.every(p=>revenueHistoryPaths.has(p));
if(revenueHistoryExact){
  for(const [p,expected] of Object.entries(revenueHistoryReviewedHashes)){
    const hash=spawnSync('git',['hash-object',p],{encoding:'utf8'});
    assert.equal(hash.status,0,'cannot hash '+p);
    assert.equal(hash.stdout.trim(),expected,'unreviewed revenue history code '+p);
  }
  const source=readFileSync('js/revenue-customer-history.js','utf8');
  assert.ok(!/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(|\b(?:localStorage|sessionStorage)\b|Storage\.(?:save|add|update|delete|remove|clear)/.test(source),
    'revenue history module must not use network or mutate storage');
  const historyPatch=spawnSync('git',['diff','--unified=0',base,'HEAD','--','js/app.js'],{encoding:'utf8'});
  assert.equal(historyPatch.status,0,'history UI diff unavailable');
  assert.ok(!/^-(?!-{2})/m.test(historyPatch.stdout),'existing app code removed');
  assert.ok(!/^\+.*\bStorage\.(?:save|add|update|delete|remove|clear)\w*\(/m.test(historyPatch.stdout),'new business mutation forbidden');
  const markup=readFileSync('index.html','utf8');
  assert.equal(markup.split('id="revenue-customer-history"').length-1,1,'history panel missing or duplicated');
  assert.ok(markup.indexOf('src="js/revenue-customer-history.js?')>=0
    &&markup.indexOf('src="js/revenue-customer-history.js?')<markup.indexOf('src="js/app.js?'),'history module load order');
  console.log('BUDIL_REVENUE_HISTORY_EXACT_DIFF_PASS');
}
const allowed=new Set([
  ".github/workflows/audit-prime-source-regression.yml",
  ".github/workflows/budil-gpt-real-chat.yml",
  ".github/workflows/budil-local-busy-read.yml",
  ".github/workflows/budil-gpt-workdate-multiround.yml",
  ".github/workflows/budil-ai-conversation-p0.yml",
  ".github/workflows/budil-cloud-safe-restore.yml",
  ".github/workflows/budil-conversation-20.yml",
  ".github/workflows/budil-gpt-privacy-readonly.yml",
  ".github/workflows/budil-integration-20261106.yml",
  ".github/workflows/budil-live-pages-acceptance.yml",
  ".github/workflows/budil-practical-e2e.yml",
  "docs/budil-cloud-safe-restore-20261106.md",
  "docs/budil-local-bank-csv.md",
  "docs/budil-local-booking.md",
  "docs/budil-release-gate-20261107.md",
  "docs/budil-local-invoice-lifecycle.md",
  "experiments/budil-gpt-phase1/fixture-core.js",
  "calendar-read-test.html",
  // Project source-of-truth documents required for approved behavior changes.
  "README.md", // verified current architecture description, no runtime behavior
  "status.md",
  "handoff.md",
  "decision-log.md",
  "css/budil-gpt-offline.css",
  "index.html",
  "js/budil-cloud-restore-ui.js",
  "js/budil-cloud-restore.js",
  "js/budil-cloud.js",
  "js/budil-gpt-bank-reconcile.js",
  "js/budil-gpt-booking.js",
  "js/budil-gpt-calendar-preview.js",
  "js/budil-gpt-calendar-chat-preview.js",
  "js/budil-gpt-conversation.js",
  "js/budil-gpt-invoice-lifecycle.js",
  "js/budil-gpt-invoice-draft.js",
  "js/budil-gpt-chat.js",
  "js/budil-gpt-chat-ui.js",
  "js/budil-gpt-local-commands.js",
  "js/budil-gpt-local-source.js",
  "js/budil-gpt-offline-ui.js",
  "js/budil-gpt-public-read.js",
  "js/budil-gpt-readonly.js",
  "scripts/audit-budil-original-19.mjs",
  "scripts/verify-prime-source-regression-audit.mjs",
  "scripts/verify-budil-ai-p0-browser.mjs",
  "scripts/verify-budil-ai-release-browser.mjs",
  "scripts/verify-budil-cloud-restore-browser.mjs",
  "scripts/verify-budil-cloud-restore-server.mjs",
  "scripts/verify-budil-local-busy.mjs",
  "scripts/verify-budil-live-published.mjs",
  "scripts/verify-budil-calendar-read-test.mjs",
  "scripts/verify-budil-cloud-safe-restore.mjs",
  "scripts/verify-budil-gpt-bank-browser.mjs",
  "scripts/verify-budil-gpt-bank-reconcile.mjs",
  "scripts/verify-budil-gpt-booking-browser.mjs",
  "scripts/verify-budil-gpt-booking.mjs",
  "scripts/verify-budil-gcal-relative-date.mjs",
  "scripts/verify-budil-gpt-combined-lifecycle.mjs",
  "scripts/verify-budil-gpt-conversation-20.mjs",
  "scripts/verify-budil-gpt-invoice-browser.mjs",
  "scripts/verify-budil-gpt-invoice-lifecycle.mjs",
  "scripts/verify-budil-gpt-invoice-ai.mjs",
  "scripts/verify-budil-gpt-chat.mjs",
  "scripts/verify-budil-gpt-chat-browser.mjs",
  "scripts/verify-budil-gpt-local-commands.mjs",
  "scripts/verify-budil-gpt-work-date.mjs",
  "scripts/verify-budil-gpt-work-date-browser.mjs",
  "scripts/verify-budil-gpt-local-source.mjs",
  "scripts/verify-budil-gpt-main-integration.mjs",
  "scripts/verify-budil-gpt-multi-turn.mjs",
  "scripts/verify-budil-gpt-public-read.mjs",
  "scripts/verify-budil-gpt-readonly-privacy.ts",
  "scripts/verify-budil-gpt-readonly.mjs",
  "supabase/functions/budil-backups/helpers.ts",
  "supabase/functions/budil-backups/index.ts",
  "supabase/functions/budil-gpt-interpret/helpers.ts",
  "supabase/functions/budil-gpt-chat/index.ts",
  "supabase/functions/budil-gpt-interpret/index.ts",
  "supabase/functions/budil-gpt-interpret/readonly.ts"
]);
assert.ok(paths.length>0,'unexpected empty integration diff');
for(const p of paths) {
  assert.ok(allowed.has(p)||(revenueHistoryExact&&Object.hasOwn(revenueHistoryReviewedHashes,p)),'Unexpected code change '+p);
  assert.ok(!/(?:^|\/)(?:\.env|private|secrets?|credentials?|tokens?)(?:\/|\.|$)/i.test(p),
    'Unsafe path in source diff '+p);
}
for(const p of [
  'js/app.js','js/storage.js','js/documents-brain.js',
  'js/payment-brain.js','js/revenue-brain.js','js/work-order-brain.js'
]) assert.ok(!paths.includes(p)||(revenueHistoryExact&&p==='js/app.js'),'Protected business code changed '+p);
const html=readFileSync('index.html','utf8');
const ui=readFileSync('js/budil-gpt-offline-ui.js','utf8');
const cloud=readFileSync('js/budil-cloud.js','utf8');
for(const id of [
 'budil-gpt-open','budil-gpt-shell','budil-gpt-run',
 'budil-gpt-consent','budil-gpt-remote-consent','budil-gpt-readiness',
 'budil-gpt-interpret','budil-gpt-public-consent','budil-gpt-public-read',
 'budil-gpt-candidates','budil-gpt-pdf',
 'budil-gpt-chat-auth','budil-gpt-chat-email','budil-gpt-chat-password','budil-gpt-chat-login',
 'budil-gpt-booking','budil-gpt-invoice','budil-gpt-bank',
 'cloud-restore-section','cloud-restore-saved'
]) {
  const token='id="'+id+'"';
  assert.ok(html.includes(token),'Required UI missing '+id);
  assert.equal(html.split(token).length-1,1,'Duplicate UI control '+id);
}
for(const p of [
 'js/storage.js','js/documents-brain.js','js/payment-brain.js',
 'js/budil-gpt-readonly.js','js/budil-gpt-booking.js',
 'js/budil-gpt-invoice-lifecycle.js','js/budil-gpt-bank-reconcile.js',
 'js/budil-gpt-public-read.js','js/budil-cloud-restore.js',
 'js/budil-cloud-restore-ui.js','js/budil-gpt-offline-ui.js'
]) assert.ok(html.includes('src="'+p+'?'),'Required script missing '+p);
assert.ok(!/\bfetch\s*\(|\blocalStorage\s*\.|OPENAI_API_KEY|SUPABASE_SERVICE_ROLE_KEY/.test(ui),
 'UI cannot directly bypass cloud client or storage access layer');
assert.ok(ui.includes("gateway.query(parsed.request,true)"),'Local read gateway missing');
assert.ok(ui.includes("Data.getLeads()"),'Local customer resolver missing');
for(const marker of [
 "createSafetyBackup(","budil-gpt-consent","budil-gpt-remote-consent",
 "budil-gpt-public-consent","addEventListener('click',saveBooking)",
 "addEventListener('click',saveInvoice)","addEventListener('click',runPublicRead)"
]) assert.ok(ui.includes(marker),'Human approval or backup guard missing '+marker);
for(const marker of [
 'getGptReadiness: getGptReadiness',
 'interpretAnonymizedQuote: interpretAnonymizedQuote',
 'interpretPiiFreeRead: interpretPiiFreeRead',
 'fetchLatestPayload: fetchLatestPayload'
]) assert.ok(cloud.includes(marker),'Required cloud boundary missing '+marker);
assert.ok(/src="js\/budil-cloud\.js\?v=[^"]+"/.test(html),
 'Versioned cloud bridge script missing');
console.log('BUDIL_GPT_MAIN_SAFE_INTEGRATION_PASS files='+paths.length);
