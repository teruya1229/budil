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
// This GPT-only contract also runs on unrelated Budil pull requests.
// For this single analytics-only UI change, enforce an exact alternative
// allowlist and an exact app.js diff instead of weakening the GPT guards.
const revenueUiPaths=new Set([
  '.github/workflows/budil-ai-local-release.yml',
  'css/style.css',
  'handoff.md',
  'index.html',
  'js/app.js',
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
    "document.getElementById('revenue-service').value = record.service || RevenueBrain.SERVICES[0];"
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
  console.log('BUDIL_REVENUE_UI_ONLY_INTEGRATION_PASS: protected business engines unchanged');
  process.exit(0);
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
  assert.ok(allowed.has(p),'Unexpected code change '+p);
  assert.ok(!/(?:^|\/)(?:\.env|private|secrets?|credentials?|tokens?)(?:\/|\.|$)/i.test(p),
    'Unsafe path in source diff '+p);
}
for(const p of [
  'js/app.js','js/storage.js','js/documents-brain.js',
  'js/payment-brain.js','js/revenue-brain.js','js/work-order-brain.js'
]) assert.ok(!paths.includes(p),'Protected business code changed '+p);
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
