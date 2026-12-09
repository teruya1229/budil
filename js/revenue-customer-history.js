/** Read-only historical revenue context. Never links records by name or writes data. */
const RevenueCustomerHistory = (() => {
  'use strict';
  const str = value => typeof value === 'string' ? value.trim() : '';
  const id = value => String(value == null ? '' : value).trim();
  const list = value => Array.isArray(value) ? value.filter(x => x && typeof x === 'object') : [];
  const uniqueIds = values => [...new Set(values.map(id).filter(Boolean))];
  const normalizeName = value => str(value).normalize('NFKC').replace(/\s+/gu, '').replace(/(?:様|さん|御中)$/u, '');
  const labels = Object.freeze({ A:'A：安心重視型', B:'B：仕上がり重視型', C:'C：効率重視型', D:'D：防御型合理モード', E:'E：監査型', F:'F：確認安心型' });
  const typeLabel = value => str(value) ? labels[value] || str(value) : '未登録';
  const customerName = lead => str(lead.company) || str(lead.name) || str(lead.contact) || '名称未登録';
  const receptionIds = record => [record.intakeId, record.receptionIntakeId, record.sourceIntakeId];
  const workIds = record => [record.sourceWorkOrderId, record.workOrderId];
  function notesOf(entries) {
    const seen = new Set();
    return entries.flatMap(([label, value]) => {
      const text = str(value);
      if (!text || seen.has(text)) return [];
      seen.add(text);
      return [{label, text}];
    });
  }
  function resolve(record, data) {
    if (!record || !id(record.id)) return null;
    const leads = list(data.leads), allWorks = list(data.workOrders), allIntakes = list(data.intakes);
    const rid = id(record.id), wids = uniqueIds(workIds(record));
    const works = allWorks.filter(w => id(w.id) && (wids.includes(id(w.id)) || id(w.actualRevenueId) === rid));
    const iids = uniqueIds([...receptionIds(record), ...works.flatMap(receptionIds)]);
    const intakes = allIntakes.filter(i => id(i.id) && (iids.includes(id(i.id)) || id(i.relatedRevenueId) === rid));
    const leadIds = uniqueIds([record.leadId, ...works.map(w => w.leadId), ...intakes.map(i => i.relatedLeadId)]);
    const exact = leadIds.length === 1 ? leads.filter(l => id(l.id) === leadIds[0]) : [];
    // Fail closed on contradictory exact IDs. Do not display another customer's linked memo.
    const conflict = leadIds.length > 1 || wids.length > 1 ||
      works.some(w => wids.includes(id(w.id)) && id(w.actualRevenueId) && id(w.actualRevenueId) !== rid) ||
      exact.length > 1;
    const lead = !conflict && exact.length === 1 ? exact[0] : null;
    const name = normalizeName(record.customerName);
    // Matching names are suggestions only. A human must select an actual record.
    // No automatic customer link, even if there is only one same-name candidate.
    const candidates = !lead && !conflict && name ? leads.filter(l => id(l.id) &&
      [l.company, l.name, l.contact].some(v => normalizeName(v) === name)) : [];
    const entries = [['売上メモ（当時）', record.memo], ['作業完了メモ（当時）', record.actualMemo]];
    if (!conflict) {
      for (const w of works) entries.push(['作業予定の現場メモ', w.memo], ['作業完了時のメモ', w.completion && w.completion.memo]);
      for (const i of intakes) entries.push(['受付時のメモ', i.memo]);
    }
    return {lead, candidates, conflict, missingLink: leadIds.length > 0 && !lead && !conflict,
      historicalNotes: notesOf(entries), historicalCustomer: {
        customerTypeMajor: str(record.customerTypeMajor), customerTypeMinor: str(record.customerTypeMinor),
        customerMemo: str(record.customerMemo)
      }};
  }
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function field(parent, title, value) {
    const row = node('p', null, 'customer-asset-ref-line');
    row.append(node('strong', title + '：'), node('span', str(value) || '未登録'));
    row.style.whiteSpace = 'pre-wrap';
    row.style.overflowWrap = 'anywhere';
    parent.append(row);
  }
  function customerFields(parent, customer) {
    field(parent, '顧客タイプ大分類', typeLabel(customer.customerTypeMajor));
    field(parent, '顧客タイプ小分類', typeLabel(customer.customerTypeMinor));
    field(parent, '現場環境・対応メモ', customer.customerMemo);
  }
  function render(panel, record, data, onEdit) {
    if (!panel) return;
    panel.replaceChildren();
    panel.classList.toggle('hidden', !record || !id(record.id));
    if (!record || !id(record.id)) return;
    const ctx = resolve(record, data);
    panel.append(node('h3', '顧客タイプ・現場メモ'),
      node('p', 'この売上に関連する保存済み情報です。売上金額・入金状態は変更しません。', 'field-hint'));
    panel.append(node('h4', '顧客台帳（現在の登録情報）'));
    if (ctx.lead) {
      field(panel, '登録顧客', customerName(ctx.lead));
      customerFields(panel, ctx.lead);
      if (typeof onEdit === 'function') {
        const edit = node('button', '顧客メモ編集', 'btn btn-sm btn-secondary');
        edit.type = 'button';
        edit.addEventListener('click', () => onEdit(id(ctx.lead.id)));
        panel.append(edit);
      }
    } else if (ctx.conflict) {
      panel.append(node('p', '顧客・作業の紐付けに不一致があります。誤表示防止のため関連情報は表示せず、売上自身の記録だけを表示します。', 'field-hint'));
    } else {
      panel.append(node('p', ctx.missingLink ? '紐付け先の顧客台帳が見つかりません。' : 'この売上には確認済みの顧客紐付けがありません。', 'field-hint'));
      if (ctx.candidates.length) {
        const label = node('label', '同名の登録顧客候補（閲覧のみ・自動紐付けなし）');
        const select = node('select');
        const blank = node('option', '顧客を選択してください'); blank.value = ''; select.append(blank);
        for (const [index, lead] of ctx.candidates.entries()) {
          const detail = [str(lead.region), str(lead.address), str(lead.contact) !== customerName(lead) ? str(lead.contact) : ''].filter(Boolean).join(' / ');
          const option = node('option', customerName(lead) + (detail ? ' / ' + detail : '') + (ctx.candidates.length > 1 ? ' （候補' + (index+1) + '）' : ''));
          option.value = String(index); select.append(option);
        }
        const selected = node('div');
        label.append(select); panel.append(label, selected);
        select.addEventListener('change', () => {
          selected.replaceChildren();
          if (select.value === '') return;
          const index = Number(select.value);
          if (!Number.isInteger(index) || !ctx.candidates[index]) return;
          const lead = ctx.candidates[index];
          field(selected, '選択した顧客（未紐付け）', customerName(lead));
          customerFields(selected, lead);
        });
      } else panel.append(node('p', '同名の登録顧客候補がありません。顧客タイプ・顧客メモは確認できません。', 'field-hint'));
    }
    if (ctx.historicalCustomer.customerTypeMajor || ctx.historicalCustomer.customerTypeMinor || ctx.historicalCustomer.customerMemo) {
      panel.append(node('h4', '売上に保存されている顧客情報（当時の記録）'));
      customerFields(panel, ctx.historicalCustomer);
    }
    panel.append(node('h4', '売上・作業当時のメモ'));
    if (!ctx.historicalNotes.length) panel.append(node('p', '参照できるメモは未登録です。', 'field-hint'));
    for (const note of ctx.historicalNotes) field(panel, note.label, note.text);
  }
  return Object.freeze({resolve, render});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = RevenueCustomerHistory;
