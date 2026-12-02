/**
 * Budil v4.8.13 - 売上番頭（経営判断用）・営業先連携
 */
const RevenueBrain = {
  SERVICES: [
    'エアコン通常', 'エアコン完全分解', 'お掃除機能付きエアコン',
    '洗濯機クリーニング', 'レンジフード', 'キッチン', '浴室', '法人案件', 'その他'
  ],
  SOURCES: [
    'LP', '直受け', '110番', 'くらしのマーケット', 'ヤマダ', 'コープ', 'ユニマット', 'BFC経由', 'リピート', 'その他'
  ],

  DEFAULT_GROSS_MARGIN_RATES: {
    'LP': 100,
    '直受け': 100,
    '110番': 80,
    'くらしのマーケット': 80,
    'コープ': 80,
    'ヤマダ': 60,
    'ユニマット': 100
  },

  normalizeRevenueSource(sourceText) {
    const s = String(sourceText || '').trim();
    if (!s || /^(未設定|不明|判定不能)$/.test(s)) return 'unknown';
    if (s === 'その他') return 'unknown';
    if (/^BFC(?:\s*経由)?$/i.test(s)) return 'bfc';
    if (s === 'LP' || s === 'リピート') return 'direct';
    if (s === '110番') return 'coop';
    if (s === 'くらしのマーケット') return 'market';
    if (s === 'コープ') return 'coop';
    if (s === 'ヤマダ') return 'yamada';
    if (/ユニマット/.test(s)) return 'unimat';
    if (/直請|直受|自社|^line$|電話|既存客|自社line|airリザーブ|air/i.test(s)) return 'direct';
    if (/紹介直|手数料なし/.test(s)) return 'referralDirect';
    if (/^(紹介)$/.test(s)) return 'referralDirect';
    if (/\blp\b|google|google検索|自社導線|ホームページ|\bhp\b|\bweb\b|サイト/i.test(s)) return 'direct';
    if (/コープ|生協|\bcoop\b/i.test(s)) return 'coop';
    if (/110番|片付け110|エアコン110番|生活110番/.test(s)) return 'coop';
    if (/くらしのマーケット|くらマ|くらし/.test(s)) return 'market';
    if (/ヤマダ|yamada/i.test(s)) return 'yamada';
    return 'unknown';
  },

  getSourceProfitRate(sourceText) {
    const category = this.normalizeRevenueSource(sourceText);
    const rates = {
      direct: 100,
      referralDirect: 100,
      coop: 80,
      market: 80,
      yamada: 60,
      unimat: 100
    };
    if (category === 'bfc') return { rate: 0, reviewRequired: true, category };
    if (category === 'unknown') {
      return { rate: 0, reviewRequired: true, category: 'unknown' };
    }
    return { rate: rates[category], reviewRequired: false, category };
  },

  calculateNetRevenueBySource(amount, sourceText) {
    const info = this.getSourceProfitRate(sourceText);
    return this.computeMarginProfit(amount, info.rate);
  },

  resolveRecordSourceText(record) {
    const item = record && typeof record === 'object' ? record : {};
    return String(
      item.source || item.requestSource || item.clientSource || item.candidateMeta?.source || ''
    ).trim();
  },

  computeRecordGrossShare(record) {
    const item = record && typeof record === 'object' ? record : {};
    const amount = Number(item.amount || item.estimateAmount || 0);
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    const raw = item.grossMarginRate;
    if (raw !== '' && raw != null && !Number.isNaN(Number(raw))) {
      const rate = Number(raw);
      if (rate >= 0 && rate <= 100) return this.computeMarginProfit(amount, rate);
    }
    return this.calculateNetRevenueBySource(amount, this.resolveRecordSourceText(item));
  },

  getDefaultGrossProfitRateBySource(source) {
    const normalized = this.normalizeSourceForForm(source);
    if (Object.prototype.hasOwnProperty.call(this.DEFAULT_GROSS_MARGIN_RATES, normalized)) {
      return this.DEFAULT_GROSS_MARGIN_RATES[normalized];
    }
    const fromMaster = this.getSourceProfitRate(source);
    if (!fromMaster.reviewRequired) return fromMaster.rate;
    return null;
  },

  normalizeSourceForForm(source) {
    const s = String(source || '').trim();
    if (!s || s === '不明') return 'その他';
    if (this.SOURCES.includes(s)) return s;
    if (this.normalizeRevenueSource(s) === 'bfc') return 'BFC経由';
    if (/ユニマット/.test(s)) return 'ユニマット';
    if (/ヤマダ電機|ヤマダ|YAMADA/i.test(s)) return 'ヤマダ';
    if (/コープ|生協|\bcoop\b|COOP/i.test(s)) return 'コープ';
    if (/くらしのマーケット|くらし|ココナラ|おてがる/.test(s)) return 'くらしのマーケット';
    if (/エアコン110番|生活110番|110番/.test(s)) return '110番';
    if (/\bLP\b|ホームページ|\bHP\b|\bWeb\b|\bWEB\b|サイト/i.test(s)) return 'LP';
    return 'その他';
  },
  STATUSES: ['予定', '確定', 'キャンセル'],

  displayRevenueStatus(status) {
    if (status === '完了') return '確定';
    return status || '予定';
  },

  normalizeRevenueStatusForSave(status) {
    const s = String(status || '').trim();
    if (s === '完了') return '確定';
    if (this.STATUSES.includes(s)) return s;
    return '予定';
  },

  isConfirmedRevenueStatus(status) {
    return status === '確定' || status === '完了';
  },
  PAYMENT_STATUSES: ['pending', 'paid', 'partial', 'uncollected', 'cancelled'],

  formatYen(amount) {
    return Number(amount || 0).toLocaleString('ja-JP') + '円';
  },

  formatPaymentStatusLabel(status) {
    if (typeof PaymentBrain !== 'undefined') {
      return PaymentBrain.getPaymentStatusLabel({ paymentStatus: status });
    }
    if (status === '未入金' || status === 'pending') return '入金待ち';
    if (status === '入金済み' || status === 'paid') return '入金済み';
    return status || '—';
  },

  isPaidPaymentStatus(status) {
    const s = typeof PaymentBrain !== 'undefined'
      ? PaymentBrain.migratePaymentStatus(status, 'pending')
      : status;
    return s === 'paid';
  },

  isUnpaidPaymentStatus(status) {
    const s = typeof PaymentBrain !== 'undefined'
      ? PaymentBrain.migratePaymentStatus(status, 'pending')
      : status;
    return s === 'pending' || s === 'partial' || s === 'uncollected' || s === '未入金';
  },

  recordHasPaymentConcern(record) {
    return !!(record && record.paymentConcern === true);
  },

  monthKeyFromDate(dateStr) {
    return (dateStr || '').slice(0, 7);
  },

  currentMonthKey(today) {
    return (today || new Date().toISOString().slice(0, 10)).slice(0, 7);
  },

  filterMonthRecords(records, monthKey) {
    return (records || []).filter(r => r.workDate && r.workDate.startsWith(monthKey));
  },

  activeRecords(records) {
    return (records || []).filter(r => r.status !== 'キャンセル');
  },

  normalizeRevenueRecord(record) {
    if (!record) return record;
    const normalized = { ...record };
    if (normalized.leadId) {
      normalized.leadId = String(normalized.leadId);
      normalized.leadName = normalized.leadName || '';
    }
    if (record.followUp != null && typeof record.followUp === 'object') {
      normalized.followUp = typeof FollowUpBrain !== 'undefined'
        ? FollowUpBrain.normalizeFollowUp(record.followUp)
        : record.followUp;
    }
    if (typeof PaymentBrain !== 'undefined') {
      const payment = PaymentBrain.normalizeRevenuePayment(normalized, {
        total: normalized.amount,
        defaultDate: normalized.workDate
      });
      Object.assign(normalized, payment);
    }
    if (Array.isArray(record.expenseLines)) {
      normalized.expenseLines = record.expenseLines;
    }
    if (record.expenseTotal != null && record.expenseTotal !== '') {
      const expenseTotal = Number(record.expenseTotal);
      if (Number.isFinite(expenseTotal)) normalized.expenseTotal = expenseTotal;
    }
    return normalized;
  },

  normalizeRevenueRecords(records) {
    return (records || []).map(r => this.normalizeRevenueRecord(r));
  },

  resolveGrossMarginRate(record) {
    const item = record && typeof record === 'object' ? record : {};
    const raw = item.grossMarginRate;
    if (raw !== '' && raw != null && !Number.isNaN(Number(raw))) {
      const rate = Number(raw);
      if (rate >= 0 && rate <= 100) return rate;
    }
    const fromSource = this.getDefaultGrossProfitRateBySource(this.resolveRecordSourceText(item));
    return fromSource != null ? fromSource : null;
  },

  computeMarginProfit(amount, rate) {
    const amt = Number(amount) || 0;
    const r = Number(rate);
    if (!Number.isFinite(r) || r < 0 || amt <= 0) return 0;
    return Math.round(amt * Math.min(r, 100) / 100);
  },

  computeDeductionAmount(amount, rate) {
    const amt = Number(amount) || 0;
    if (amt <= 0 || rate == null) return 0;
    const r = Number(rate);
    if (!Number.isFinite(r) || r < 0) return 0;
    return Math.max(0, amt - this.computeMarginProfit(amt, r));
  },

  getRevenueRecordsByLeadId(leadId, records) {
    if (!leadId) return [];
    return this.normalizeRevenueRecords(records).filter(r => r.leadId === leadId);
  },

  resolveLeadLabel(record, leads) {
    if (!record || !record.leadId) return '未紐付け';
    const lead = (leads || []).find(l => l.id === record.leadId);
    if (lead) return lead.company || record.leadName || '未紐付け';
    return record.leadName || '削除済み営業先';
  },

  getLeadRevenueSummary(leadId, records) {
    const linked = this.getRevenueRecordsByLeadId(leadId, records);
    const active = this.activeRecords(linked);
    const paid = active.reduce((sum, r) => {
      if (typeof PaymentBrain !== 'undefined') return sum + PaymentBrain.getPaidAmount(r);
      return sum + (this.isPaidPaymentStatus(r.paymentStatus) ? Number(r.amount || 0) : 0);
    }, 0);
    const unpaid = active.reduce((sum, r) => {
      if (typeof PaymentBrain !== 'undefined') {
        return sum + PaymentBrain.getUnpaidAmount(r);
      }
      return sum + (this.isUnpaidPaymentStatus(r.paymentStatus) ? Number(r.amount || 0) : 0);
    }, 0);
    const concernRecords = active.filter(r => this.recordHasPaymentConcern(r));
    const dates = active.map(r => r.workDate).filter(Boolean).sort();
    return {
      total: this.sumAmount(active),
      paid,
      unpaid,
      paymentConcern: concernRecords.length > 0,
      paymentConcernCount: concernRecords.length,
      paymentConcernAmount: this.sumAmount(concernRecords),
      latestDate: dates.length ? dates[dates.length - 1] : null,
      records: linked.slice().sort((a, b) => (b.workDate || '').localeCompare(a.workDate || '')),
      count: active.length
    };
  },

  summarizeRevenueByLead(records, leads) {
    const active = this.activeRecords(this.normalizeRevenueRecords(records));
    const groups = {};
    active.forEach(r => {
      if (!r.leadId) return;
      if (!groups[r.leadId]) {
        groups[r.leadId] = {
          leadId: r.leadId, total: 0, paid: 0, unpaid: 0,
          paymentConcern: false, paymentConcernAmount: 0,
          latestDate: null, count: 0, leadName: ''
        };
      }
      const g = groups[r.leadId];
      const amt = Number(r.amount || 0);
      g.total += amt;
      g.count += 1;
      if (this.isPaidPaymentStatus(r.paymentStatus)) g.paid += amt;
      else g.unpaid += typeof PaymentBrain !== 'undefined' ? PaymentBrain.getUnpaidAmount(r) : amt;
      if (this.recordHasPaymentConcern(r)) {
        g.paymentConcern = true;
        g.paymentConcernAmount += amt;
      }
      if (r.leadName) g.leadName = r.leadName;
      if (r.workDate && (!g.latestDate || r.workDate > g.latestDate)) g.latestDate = r.workDate;
    });

    const leadMap = {};
    (leads || []).forEach(l => { leadMap[l.id] = l; });

    return Object.values(groups)
      .map(g => {
        const lead = leadMap[g.leadId];
        const salesStatus = lead
          ? (lead.salesStatus || (typeof SalesBrain !== 'undefined' ? SalesBrain.mapLegacyStatus(lead.status) : lead.status))
          : null;
        return {
          ...g,
          leadName: lead ? lead.company : (g.leadName || '削除済み営業先'),
          salesStatus
        };
      })
      .sort((a, b) => b.total - a.total);
  },

  getLinkedRevenueSummary(records, leads, monthKey) {
    const monthRecords = monthKey ? this.filterMonthRecords(records, monthKey) : (records || []);
    const active = this.activeRecords(this.normalizeRevenueRecords(monthRecords));
    let linkedTotal = 0;
    let unlinkedTotal = 0;
    const leadIdsWithRevenue = new Set();

    active.forEach(r => {
      const amount = Number(r.amount || 0);
      if (r.leadId) {
        linkedTotal += amount;
        leadIdsWithRevenue.add(r.leadId);
      } else {
        unlinkedTotal += amount;
      }
    });

    const byLead = this.summarizeRevenueByLead(active, leads);
    const contractedCount = (leads || []).filter(l => {
      const ss = l.salesStatus || (typeof SalesBrain !== 'undefined' ? SalesBrain.mapLegacyStatus(l.status) : l.status);
      return ss === '成約' && leadIdsWithRevenue.has(l.id);
    }).length;

    return {
      linkedTotal,
      unlinkedTotal,
      leadCount: leadIdsWithRevenue.size,
      contractedCount,
      topLeads: byLead.slice(0, 3),
      unpaidLeads: byLead.filter(l => l.unpaid > 0).slice(0, 5),
      paymentConcernLeads: byLead.filter(l => l.paymentConcern).slice(0, 5)
    };
  },

  buildSalesOutcomeComment() {
    return [];
  },

  buildMorningSalesOutcomeLines() {
    return [];
  },

  daysSince(dateStr, today) {
    if (!dateStr) return null;
    return Math.floor((new Date(today) - new Date(dateStr)) / 86400000);
  },

  evaluateLeadSalesCandidate(lead, revSummary, today) {
    if (!lead || !revSummary || !revSummary.count) return null;

    const activeRecords = revSummary.records.filter(r => r.status !== 'キャンセル');
    const hasPaymentConcern = activeRecords.some(r => this.recordHasPaymentConcern(r));
    if (hasPaymentConcern) return null;

    const normalized = typeof SalesBrain !== 'undefined'
      ? SalesBrain.normalizeLead(lead)
      : lead;
    const services = activeRecords.map(r => r.service);
    const hasService = name => services.includes(name);
    const candidates = [];

    if (!normalized.nextAction && !normalized.nextActionDate) {
      candidates.push({
        priority: 'high', priorityScore: 3, rule: 2,
        reason: '売上後の次アクション未設定',
        action: 'お礼連絡・次回提案を設定',
        actionTitle: 'お礼連絡・次回提案を設定',
        shortTag: '次回提案候補'
      });
    }
    if (revSummary.latestDate) {
      const days = this.daysSince(revSummary.latestDate, today);
      if (days !== null && days >= 30) {
        candidates.push({
          priority: 'high', priorityScore: 3, rule: 3,
          reason: '前回売上から30日以上',
          action: 'お礼＋次回提案',
          actionTitle: 'お礼＋次回提案',
          shortTag: 'リピート候補'
        });
      }
    }
    if (hasService('エアコン通常')) {
      candidates.push({
        priority: 'mid', priorityScore: 2, rule: 4,
        reason: '通常洗浄から追加提案余地あり',
        action: '完全分解・洗濯機クリーニング提案',
        actionTitle: '完全分解・洗濯機提案',
        shortTag: '次回提案候補'
      });
    }
    if (hasService('法人案件')) {
      candidates.push({
        priority: 'mid', priorityScore: 2, rule: 5,
        reason: '法人案件は継続提案向き',
        action: '定期清掃・複数台提案',
        actionTitle: '定期清掃・複数台提案',
        shortTag: '法人定期提案候補'
      });
    }
    if (hasService('洗濯機クリーニング')) {
      candidates.push({
        priority: 'mid', priorityScore: 2, rule: 6,
        reason: '水回り・エアコン提案余地あり',
        action: 'エアコン・浴室・レンジフード提案',
        actionTitle: 'エアコン・浴室・レンジフード提案',
        shortTag: '次回提案候補'
      });
    }
    if (normalized.nextAction || normalized.nextActionDate) {
      candidates.push({
        priority: 'low', priorityScore: 1, rule: 7,
        reason: '良好な既存営業先',
        action: '定期的に関係維持',
        actionTitle: '関係維持',
        shortTag: 'リピート候補'
      });
    }

    if (!candidates.length) return null;
    candidates.sort((a, b) => b.priorityScore - a.priorityScore || a.rule - b.rule);
    const best = candidates[0];
    return {
      leadId: lead.id,
      leadName: lead.company,
      reason: best.reason,
      action: best.action,
      actionTitle: best.actionTitle,
      shortTag: best.shortTag,
      priority: best.priority,
      priorityLabel: best.priority === 'high' ? '高' : best.priority === 'mid' ? '中' : '低',
      total: revSummary.total,
      unpaid: revSummary.unpaid,
      latestDate: revSummary.latestDate,
      nextActionUnset: !normalized.nextAction && !normalized.nextActionDate
    };
  },

  evaluateLeadSalesHold(lead, revSummary) {
    if (!lead || !revSummary || !revSummary.paymentConcern) return null;
    const activeRecords = revSummary.records.filter(r => r.status !== 'キャンセル');
    const concernRecords = activeRecords.filter(r => this.recordHasPaymentConcern(r));
    if (!concernRecords.length) return null;
    return {
      leadId: lead.id,
      leadName: lead.company,
      reason: '入金注意タグあり',
      action: '入金予定を確認。確認できるまで追加営業は保留',
      concernAmount: revSummary.paymentConcernAmount,
      concernCount: revSummary.paymentConcernCount,
      latestDate: revSummary.latestDate
    };
  },

  getLeadSalesHold(leadId, records, leads) {
    const lead = (leads || []).find(l => l.id === leadId);
    if (!lead) return null;
    const revSummary = this.getLeadRevenueSummary(leadId, this.normalizeRevenueRecords(records));
    return this.evaluateLeadSalesHold(lead, revSummary);
  },

  getSalesHoldCandidates(records, leads, today) {
    const normalizedRecords = this.normalizeRevenueRecords(records);
    const leadMap = {};
    (leads || []).forEach(l => { leadMap[l.id] = l; });

    const byLead = this.summarizeRevenueByLead(normalizedRecords, leads);
    const holds = [];

    byLead.forEach(item => {
      if (!item.paymentConcern) return;
      const lead = leadMap[item.leadId];
      if (!lead) return;
      const revSummary = this.getLeadRevenueSummary(item.leadId, normalizedRecords);
      const hold = this.evaluateLeadSalesHold(lead, revSummary);
      if (hold) holds.push(hold);
    });

    holds.sort((a, b) => (b.concernAmount || 0) - (a.concernAmount || 0));
    return holds;
  },

  getLeadNextSalesAction(leadId, records, leads, today) {
    const lead = (leads || []).find(l => l.id === leadId);
    if (!lead) return null;
    const revSummary = this.getLeadRevenueSummary(leadId, this.normalizeRevenueRecords(records));
    return this.evaluateLeadSalesCandidate(lead, revSummary, today || new Date().toISOString().slice(0, 10));
  },

  getNextSalesCandidates(records, leads, today) {
    const normalizedRecords = this.normalizeRevenueRecords(records);
    const leadMap = {};
    (leads || []).forEach(l => { leadMap[l.id] = l; });

    const byLead = this.summarizeRevenueByLead(normalizedRecords, leads);
    const candidates = [];

    byLead.forEach(item => {
      const lead = leadMap[item.leadId];
      if (!lead) return;
      const revSummary = this.getLeadRevenueSummary(item.leadId, normalizedRecords);
      if (revSummary.paymentConcern) return;
      const candidate = this.evaluateLeadSalesCandidate(lead, revSummary, today);
      if (candidate) candidates.push(candidate);
    });

    const priorityOrder = { high: 0, mid: 1, low: 2 };
    candidates.sort((a, b) => {
      const po = (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2);
      if (po !== 0) return po;
      return (b.total || 0) - (a.total || 0);
    });

    return candidates;
  },

  sumAmount(list) {
    return list.reduce((sum, r) => sum + Number(r.amount || 0), 0);
  },

  groupByField(records, field) {
    const groups = {};
    records.forEach(r => {
      const key = r[field] || 'その他';
      groups[key] = (groups[key] || 0) + Number(r.amount || 0);
    });
    return Object.entries(groups)
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount]) => ({ name, amount }));
  },

  getWorkOrderPlannedAmount(workOrder) {
    if (typeof ProfitBrain !== 'undefined') {
      return ProfitBrain.getWorkOrderEstimateAmount(workOrder);
    }
    const wo = workOrder && typeof workOrder === 'object' ? workOrder : {};
    const top = Number(wo.estimateAmount || 0);
    if (Number.isFinite(top) && top > 0) return top;
    const meta = wo.candidateMeta;
    if (meta && meta.estimatedAmount != null && meta.estimatedAmount !== '') {
      const parsed = parseInt(String(meta.estimatedAmount).replace(/[^\d]/g, ''), 10);
      return Number.isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  },

  isPlannedAdditionalWorkOrder(workOrder, monthKey) {
    if (!workOrder) return false;
    const wo = typeof WorkOrderBrain !== 'undefined'
      ? WorkOrderBrain.normalizeWorkOrder(workOrder)
      : workOrder;
    const scheduledDate = String(wo.scheduledDate || '').slice(0, 10);
    if (!scheduledDate || !scheduledDate.startsWith(monthKey)) return false;
    if (wo.actualRevenueId) return false;
    if (wo.status === 'cancelled' || wo.status === 'archived' || wo.status === 'completed') return false;
    const amt = this.getWorkOrderPlannedAmount(wo);
    return Number.isFinite(amt) && amt > 0;
  },

  buildSharedMonthlyMetrics(ctx) {
    const today = (ctx && ctx.today) || new Date().toISOString().slice(0, 10);
    const monthKey = (ctx && ctx.monthKey) || this.currentMonthKey(today);
    const records = this.normalizeRevenueRecords((ctx && ctx.records) || []);
    const settings = (ctx && ctx.settings) || {};
    const workOrders = (ctx && ctx.workOrders) || [];
    const expenses = (ctx && ctx.expenses) || [];

    const monthAll = this.filterMonthRecords(records, monthKey);
    const active = this.activeRecords(monthAll);
    const confirmedList = active.filter(r => this.isConfirmedRevenueStatus(r.status));
    const confirmedRevenue = this.sumAmount(confirmedList);

    const plannedWorkOrders = workOrders.filter(w => this.isPlannedAdditionalWorkOrder(w, monthKey));
    const plannedAdditionalRevenue = plannedWorkOrders.reduce(
      (sum, w) => sum + this.getWorkOrderPlannedAmount(w), 0
    );
    const scheduledRevenue = plannedAdditionalRevenue;
    const totalRevenue = confirmedRevenue + plannedAdditionalRevenue;
    const plannedRevenue = totalRevenue;
    const plannedExpenseEstimate = plannedWorkOrders.reduce((sum, w) => {
      if (typeof WorkOrderBrain !== 'undefined' && typeof WorkOrderBrain.getPlannedExpenseTotal === 'function') {
        return sum + WorkOrderBrain.getPlannedExpenseTotal(w);
      }
      const wo = w && typeof w === 'object' ? w : {};
      if (Array.isArray(wo.plannedExpenseLines) && wo.plannedExpenseLines.length) {
        return sum + wo.plannedExpenseLines.reduce((n, line) => n + (Number(line && line.amount) || 0), 0);
      }
      return sum + (Number(wo.plannedExpenseTotal) || 0);
    }, 0);
    const plannedNetProfit = scheduledRevenue - plannedExpenseEstimate;
    const plannedNetProfitRate = scheduledRevenue > 0
      ? (plannedNetProfit / scheduledRevenue) * 100
      : null;

    const monthExpense = typeof ProfitBrain !== 'undefined'
      ? ProfitBrain.sumAmount(ProfitBrain.filterMonthExpenses(expenses, monthKey))
      : (expenses || []).filter(e => e.date && e.date.startsWith(monthKey))
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);

    const confirmedGrossProfit = confirmedList.reduce(
      (sum, r) => sum + this.computeRecordGrossShare(r), 0
    );
    const scheduledGrossProfit = plannedWorkOrders.reduce((sum, w) => {
      const amt = this.getWorkOrderPlannedAmount(w);
      return sum + this.computeRecordGrossShare({ ...w, amount: amt });
    }, 0);
    const totalGrossProfit = confirmedGrossProfit + scheduledGrossProfit;
    const confirmedFeeAmount = confirmedRevenue - confirmedGrossProfit;
    const scheduledFeeAmount = scheduledRevenue - scheduledGrossProfit;
    const totalFeeAmount = confirmedFeeAmount + scheduledFeeAmount;
    const requiresRateReview = item => {
      const sourceRate = this.getSourceProfitRate(this.resolveRecordSourceText(item));
      return sourceRate.category === 'bfc' ? this.resolveGrossMarginRate(item) == null : sourceRate.reviewRequired;
    };
    const profitReviewRequiredRevenue = [
      ...confirmedList.filter(requiresRateReview),
      ...plannedWorkOrders.filter(requiresRateReview)
    ].reduce((sum, item) => sum + Number(item.amount || this.getWorkOrderPlannedAmount(item) || 0), 0);

    const confirmedProfit = confirmedGrossProfit - monthExpense;
    const scheduledProfit = scheduledGrossProfit;
    const totalProfit = confirmedGrossProfit + scheduledGrossProfit - monthExpense;
    const plannedProfit = totalProfit;

    const paidAmount = confirmedList.reduce((sum, r) => {
      if (typeof PaymentBrain !== 'undefined') return sum + PaymentBrain.getPaidAmount(r);
      return sum + (this.isPaidPaymentStatus(r.paymentStatus) ? Number(r.amount || 0) : 0);
    }, 0);
    const unpaidAmount = Math.max(0, confirmedRevenue - paidAmount);

    const monthlyTarget = Number(settings.monthlyTarget) || 0;
    const remainingToTarget = Math.max(0, monthlyTarget - totalRevenue);
    const achievementRate = monthlyTarget > 0 ? Math.round((totalRevenue / monthlyTarget) * 100) : 0;

    const parts = monthKey.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const isCurrentMonth = monthKey === this.currentMonthKey(today);
    const todayDay = new Date(today).getDate();
    const remainingDays = isCurrentMonth ? Math.max(1, lastDay - todayDay + 1) : lastDay;
    const dailyNeeded = remainingDays > 0 ? Math.ceil(remainingToTarget / remainingDays) : 0;

    return {
      monthKey,
      confirmedRevenue,
      plannedAdditionalRevenue,
      scheduledRevenue,
      totalRevenue,
      confirmedGrossProfit,
      scheduledGrossProfit,
      totalGrossProfit,
      confirmedFeeAmount,
      scheduledFeeAmount,
      totalFeeAmount,
      totalProfit,
      plannedRevenue,
      plannedExpenseEstimate,
      plannedNetProfit,
      plannedNetProfitRate,
      monthExpense,
      confirmedProfit,
      scheduledProfit,
      plannedProfit,
      profitReviewRequiredRevenue,
      paidAmount,
      unpaidAmount,
      monthlyTarget,
      remainingToTarget,
      achievementRate,
      remainingDays,
      dailyNeeded
    };
  },

  summarize(records, settings, targetMonth) {
    const monthKey = targetMonth || this.currentMonthKey();
    const monthAll = this.filterMonthRecords(records, monthKey);
    const active = this.activeRecords(monthAll);

    const confirmedList = active.filter(r => this.isConfirmedRevenueStatus(r.status));
    const plannedList = active.filter(r => !this.isConfirmedRevenueStatus(r.status));
    const confirmed = this.sumAmount(confirmedList);
    const planned = this.sumAmount(plannedList);
    const total = confirmed + planned;
    const completed = 0;
    const paid = active.reduce((sum, r) => {
      if (typeof PaymentBrain !== 'undefined') return sum + PaymentBrain.getPaidAmount(r);
      return sum + (this.isPaidPaymentStatus(r.paymentStatus) ? Number(r.amount || 0) : 0);
    }, 0);
    const unpaid = active.reduce((sum, r) => {
      if (typeof PaymentBrain !== 'undefined') {
        return sum + PaymentBrain.getUnpaidAmount(r);
      }
      return sum + (this.isUnpaidPaymentStatus(r.paymentStatus) ? Number(r.amount || 0) : 0);
    }, 0);
    const paymentConcernCount = active.filter(r => this.recordHasPaymentConcern(r)).length;

    const monthlyTarget = Number(settings && settings.monthlyTarget) || 0;
    const remainingToTarget = Math.max(0, monthlyTarget - total);
    const achievementRate = monthlyTarget > 0 ? Math.round((total / monthlyTarget) * 100) : 0;

    const now = new Date();
    const parts = monthKey.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const isCurrentMonth = monthKey === this.currentMonthKey();
    const todayDay = now.getDate();
    const daysLeft = isCurrentMonth ? Math.max(1, lastDay - todayDay + 1) : lastDay;
    const dailyNeeded = remainingToTarget > 0 ? Math.ceil(remainingToTarget / daysLeft) : 0;

    return {
      monthKey,
      planned,
      confirmed,
      total,
      completed,
      paid,
      unpaid,
      paymentConcernCount,
      monthlyTarget,
      remainingToTarget,
      achievementRate,
      daysLeft,
      dailyNeeded,
      byService: this.groupByField(active, 'service'),
      bySource: this.groupByField(active, 'source'),
      recordCount: active.length
    };
  },

  buildManagementComment(context) {
    const summary = (context && context.summary) || {};
    const lines = [];
    const hasTarget = summary.monthlyTarget > 0;
    const targetMet = hasTarget && summary.achievementRate >= 100;
    const targetNotMet = hasTarget && summary.remainingToTarget > 0 && summary.achievementRate < 100;

    if (summary.recordCount === 0) {
      const line = '今月の確定売上がまだありません。売上明細を確認し、直近の作業・予約から売上確定してください。';
      return { lines: [line], brief: line };
    }

    lines.push(`今月の確定売上は${this.formatYen(summary.confirmed)}です。`);

    if (targetNotMet) {
      lines.push(`目標まであと${this.formatYen(summary.remainingToTarget)}です。確定売上と売上予定（未確定）を確認してください。`);
    } else if (targetMet) {
      lines.push('今月の目標を達成しています。確定売上明細を確認してください。');
    } else if (summary.confirmed > 0) {
      lines.push('確定売上明細を確認してください。');
    }

    if (summary.paymentConcernCount > 0) {
      lines.push('入金注意タグの案件があります。入金予定を確認してください。');
    }

    const finalLines = lines.slice(0, 3);
    return {
      lines: finalLines,
      brief: finalLines.slice(0, 2).join(' ')
    };
  },

  buildDailyActionTasks(context) {
    const today = (context && context.today) || new Date().toISOString().slice(0, 10);
    const summary = (context && context.summary) || {};
    const holdCandidates = (context && context.salesHoldCandidates) || [];
    const nextCandidates = (context && context.nextSalesCandidates) || [];
    const records = (context && context.records) || [];
    const leads = (context && context.leads) || [];
    const enrichedLeads = (context && context.enrichedLeads) || leads;
    const tasks = [];
    const addedLeadIds = new Set();
    const priorityOrder = { '高': 0, '中': 1, '低': 2 };

    holdCandidates.forEach(h => {
      tasks.push({
        id: `sales-hold:${h.leadId}`,
        priority: '高',
        type: 'sales-hold',
        title: '入金予定を確認',
        targetName: h.leadName,
        reason: '入金注意タグがあります',
        action: h.action,
        leadId: h.leadId,
        openTarget: 'lead'
      });
      addedLeadIds.add(h.leadId);
    });

    enrichedLeads.forEach(lead => {
      if (addedLeadIds.has(lead.id)) return;
      const normalized = typeof SalesBrain !== 'undefined' ? SalesBrain.normalizeLead(lead) : lead;
      const ss = normalized.salesStatus || normalized.status;
      if (['成約', '見送り', 'NG'].includes(ss)) return;
      if (normalized.nextActionDate && normalized.nextActionDate <= today) {
        const dateReason = normalized.nextActionDate === today
          ? '次回連絡日が今日です'
          : `次回連絡日が過ぎています（${normalized.nextActionDate}）`;
        tasks.push({
          id: `next-action:${lead.id}`,
          priority: '高',
          type: 'next-action',
          title: '予定していた営業アクションを実行',
          targetName: lead.company,
          reason: normalized.nextAction || dateReason,
          action: normalized.nextAction || '予定していた営業アクションを実行',
          leadId: lead.id,
          openTarget: 'lead'
        });
        addedLeadIds.add(lead.id);
      }
    });

    nextCandidates.forEach(c => {
      if (addedLeadIds.has(c.leadId)) return;
      tasks.push({
        id: `next-sales:${c.leadId}`,
        priority: '中',
        type: 'next-sales',
        title: 'お礼連絡・次回提案',
        targetName: c.leadName,
        reason: c.reason,
        action: c.action,
        leadId: c.leadId,
        openTarget: 'lead'
      });
      addedLeadIds.add(c.leadId);
    });

    if (summary.monthlyTarget > 0 && summary.remainingToTarget > 0) {
      tasks.push({
        id: 'target-remaining',
        priority: '中',
        type: 'target-remaining',
        title: '売上候補を増やす',
        targetName: this.formatYen(summary.remainingToTarget),
        reason: `目標まで残り${this.formatYen(summary.remainingToTarget)}`,
        action: '営業先への追加提案または売上明細を手入力する',
        openTarget: 'sales'
      });
    }

    const normalizedRecords = this.normalizeRevenueRecords(records);
    const byLead = this.summarizeRevenueByLead(normalizedRecords, leads);
    byLead.forEach(item => {
      if (addedLeadIds.has(item.leadId)) return;
      if (!item.latestDate) return;
      const days = this.daysSince(item.latestDate, today);
      if (days === null || days < 30) return;
      const lead = leads.find(l => l.id === item.leadId);
      tasks.push({
        id: `repeat:${item.leadId}`,
        priority: '中',
        type: 'repeat',
        title: 'リピート提案',
        targetName: lead ? lead.company : item.leadName,
        reason: `前回売上から${days}日以上`,
        action: 'お礼＋次回提案',
        leadId: item.leadId,
        openTarget: 'lead'
      });
      addedLeadIds.add(item.leadId);
    });

    if (summary.recordCount === 0) {
      tasks.push({
        id: 'register-revenue',
        priority: '低',
        type: 'register-revenue',
        title: '直近の作業・予約・見込み客を登録',
        targetName: '売上番頭',
        reason: '今月の確定売上がまだありません',
        action: '売上確定から状況を見える化する',
        openTarget: 'revenue'
      });
    }

    tasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    return tasks;
  },

  buildBantouComment(summary) {
    const comments = [];
    if (!summary.monthlyTarget) {
      comments.push('月間目標を設定してください。');
    }
    if (summary.recordCount === 0) {
      comments.push('今月の確定売上がありません。予定取り込みから始めてください。');
    } else if (summary.monthlyTarget && summary.achievementRate < 30) {
      comments.push('売上強化が必要です。営業・追客を優先してください。');
    } else if (summary.monthlyTarget && summary.achievementRate < 60) {
      comments.push('まだ目標まで差があります。高単価メニューを意識してください。');
    }
    if (summary.paymentConcernCount > 0) {
      comments.push('入金注意タグの案件があります。入金予定を確認してください。');
    }
    const highTicket = (summary.byService || [])
      .filter(s => ['エアコン完全分解', '法人案件'].includes(s.name))
      .reduce((sum, s) => sum + s.amount, 0);
    const totalForRate = summary.total || (summary.confirmed + summary.planned) || 0;
    if (totalForRate > 0 && highTicket / totalForRate < 0.2) {
      comments.push('高単価メニューの提案余地があります。');
    }
    if (summary.monthlyTarget && summary.achievementRate >= 80) {
      comments.push('目標達成率が高いです。無理な低単価案件より高単価・リピーター案件を優先してください。');
    }
    return comments.length
      ? comments.join(' ')
      : '今月の売上ペースは安定しています。高単価提案を継続してください。';
  },

  buildSummaryText(summary, comment) {
    const lines = [
      `確定売上：${this.formatYen(summary.confirmed)}`,
      `入金済み：${this.formatYen(summary.paid)}`,
      `入金待ち：${this.formatYen(summary.unpaid)}`,
      `月間目標：${this.formatYen(summary.monthlyTarget)}`,
      `目標まで残り：${this.formatYen(summary.remainingToTarget)}`,
      `達成率：${summary.achievementRate}%`
    ];
    if (comment) lines.push('', comment);
    return lines.join('\n');
  },

  // v4.10.28: 受付/フォローからの例外補助入力用
  buildExceptionRevenueFormFromIntake(intake) {
    const candidate = typeof ReceptionBrain !== 'undefined'
      ? ReceptionBrain.buildRevenueCandidate(intake)
      : {};
    const workDate = typeof ReceptionBrain !== 'undefined'
      ? ReceptionBrain.extractWorkDate(intake)
      : '';
    return {
      workDate: workDate || '',
      customerName: candidate.customerName || '',
      service: candidate.service || '',
      source: candidate.source || '',
      amount: candidate.amount || 0,
      memo: candidate.memo || '',
      leadId: candidate.leadId || '',
      intakeId: candidate.intakeId || ''
    };
  },

  warnExceptionRevenueDuplicate(formData, revenues) {
    if (typeof CalendarCandidateBrain === 'undefined') {
      return { hasDuplicate: false, matches: [] };
    }
    const matches = CalendarCandidateBrain.findRevenueDuplicateMatches(
      formData,
      revenues || [],
      {}
    );
    return { hasDuplicate: matches.length > 0, matches };
  },

  // v4.10.38: 受付と既存売上の近似解決（表示・導線のみ。localStorage は書き換えない）
  normalizeCustomerForReceptionMatch(name) {
    return String(name || '')
      .trim()
      .replace(/\s*(様|御中|さん)$/i, '')
      .replace(/\s+/g, '')
      .toLowerCase();
  },

  isCustomerNameStrongMatch(a, b) {
    const na = this.normalizeCustomerForReceptionMatch(a);
    const nb = this.normalizeCustomerForReceptionMatch(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    if (na.includes(nb) || nb.includes(na)) return true;
    if (typeof CalendarCandidateBrain !== 'undefined') {
      const ka = CalendarCandidateBrain.normalizeCustomerForLink(a);
      const kb = CalendarCandidateBrain.normalizeCustomerForLink(b);
      if (ka && kb && ka === kb) return true;
    }
    return false;
  },

  isServiceOrSourceNearForIntake(intake, record) {
    const service = String(intake.serviceText || '').trim();
    const source = String(intake.source || '').trim();
    const recService = String(record.service || record.actualService || record.serviceText || '').trim();
    const recSource = String(record.source || '').trim();
    if (!service && !source) return true;
    if (typeof CalendarCandidateBrain !== 'undefined') {
      const ns = CalendarCandidateBrain.normalizeDedupeText(service);
      const nss = CalendarCandidateBrain.normalizeDedupeText(recService);
      const nsrc = CalendarCandidateBrain.normalizeDedupeText(source);
      const nrsrc = CalendarCandidateBrain.normalizeDedupeText(recSource);
      if (ns && nss && ns === nss) return true;
      if (nsrc && nrsrc && nsrc === nrsrc) return true;
    }
    if (service && recService && (recService.includes(service) || service.includes(recService))) return true;
    if (source && recSource && (recSource.includes(source) || source.includes(recSource))) return true;
    return false;
  },

  findStrongRevenueMatchForIntake(intake, revenues) {
    const normalized = typeof ReceptionBrain !== 'undefined'
      ? ReceptionBrain.normalizeIntake(intake)
      : (intake || {});
    const workDate = typeof ReceptionBrain !== 'undefined'
      ? ReceptionBrain.extractWorkDate(normalized)
      : String(normalized.scheduledDate || normalized.workDate || '').slice(0, 10);
    const amount = Number(normalized.estimateAmount || 0);
    if (!workDate || !amount || !normalized.customerName) return null;

    let best = null;
    (revenues || []).forEach(record => {
      if (!record || record.status === 'キャンセル') return;
      if (Number(record.amount || 0) !== amount) return;
      const recWorkDate = String(record.workDate || record.date || '').slice(0, 10);
      if (recWorkDate !== workDate) return;
      if (!this.isCustomerNameStrongMatch(normalized.customerName, record.customerName)) return;
      if (!this.isServiceOrSourceNearForIntake(normalized, record)) return;
      if (!best) best = record;
    });
    return best;
  },

  resolveRevenueForIntake(intake, context) {
    const ctx = context || {};
    const normalized = typeof ReceptionBrain !== 'undefined'
      ? ReceptionBrain.normalizeIntake(intake)
      : (intake || {});
    const revenues = Array.isArray(ctx.revenues) ? ctx.revenues : [];
    const workOrders = Array.isArray(ctx.workOrders) ? ctx.workOrders : [];

    if (normalized.relatedRevenueId) {
      const linked = revenues.find(r => r && r.id === normalized.relatedRevenueId);
      if (linked) {
        return { revenue: linked, resolvedRevenue: null, linkSource: 'relatedRevenueId' };
      }
    }

    const workIds = [
      normalized.relatedWorkOrderId,
      ...(Array.isArray(normalized.relatedWorkOrderIds) ? normalized.relatedWorkOrderIds : [])
    ].filter(Boolean);
    for (let i = 0; i < workIds.length; i++) {
      const wo = workOrders.find(w => w && w.id === workIds[i]);
      if (wo && wo.actualRevenueId) {
        const linked = revenues.find(r => r && r.id === wo.actualRevenueId);
        if (linked) {
          return { revenue: linked, resolvedRevenue: null, linkSource: 'workOrder' };
        }
      }
    }

    const byIntakeLink = revenues.find(r => {
      if (!r) return false;
      const ids = [r.intakeId, r.receptionIntakeId, r.sourceIntakeId].map(v => String(v || '').trim());
      return normalized.id && ids.includes(normalized.id);
    });
    if (byIntakeLink) {
      return { revenue: byIntakeLink, resolvedRevenue: null, linkSource: 'intakeLink' };
    }

    const strong = this.findStrongRevenueMatchForIntake(normalized, revenues);
    if (strong) {
      return { revenue: strong, resolvedRevenue: strong, linkSource: 'strongMatch' };
    }

    if (typeof CalendarCandidateBrain !== 'undefined' && typeof ReceptionBrain !== 'undefined') {
      const form = this.buildExceptionRevenueFormFromIntake(normalized);
      const dupes = CalendarCandidateBrain.findRevenueDuplicateMatches(form, revenues);
      const matched = dupes.length ? dupes[0].revenue : null;
      if (matched) {
        return { revenue: matched, resolvedRevenue: matched, linkSource: 'duplicateMatch' };
      }
    }

    return { revenue: null, resolvedRevenue: null, linkSource: null };
  },

  getCustomerFacingServiceLabel(record) {
    const rec = record && typeof record === 'object' ? record : {};
    return String(rec.service || rec.serviceName || rec.serviceText || '').trim();
  },

  isMonthlyBillingSource(sourceText) {
    return this.getMonthlyBillingSourceGroup(sourceText) != null;
  },

  getMonthlyBillingSourceGroup(sourceText) {
    const s = String(sourceText || '').trim();
    if (!s) return null;
    if (/110番|片付け110|エアコン110番|生活110番/.test(s)) return null;
    if (s === 'くらしのマーケット' || /くらしのマーケット|くらマ|くらし/.test(s)) return null;
    if (s === 'コープ' || s === 'コープハウジング') return 'coop';
    if (/コープハウジング/i.test(s)) return 'coop';
    if (/^コープ$|生協|\bcoop\b|COOP/i.test(s)) return 'coop';
    if (s === 'ヤマダ' || s === 'ヤマダ電機' || s === 'YAMADA') return 'yamada';
    if (/ヤマダ電機|ヤマダ|YAMADA/i.test(s)) return 'yamada';
    return null;
  },

  getMonthlyBillingSourceLabel(group) {
    if (group === 'coop') return 'コープ';
    if (group === 'yamada') return 'ヤマダ';
    return '—';
  },

  resolveBillingMonth(record) {
    const item = record && typeof record === 'object' ? record : {};
    const explicit = String(item.billingMonth || '').trim();
    if (/^\d{4}-\d{2}$/.test(explicit)) return explicit;
    const workDate = String(item.workDate || '').trim();
    if (workDate.length >= 7) return workDate.slice(0, 7);
    return '';
  },

  addMonthToMonthKey(monthKey) {
    const m = String(monthKey || '').trim();
    if (!/^\d{4}-\d{2}$/.test(m)) return '';
    const [y, mo] = m.split('-').map(Number);
    const date = new Date(y, mo - 1, 1);
    date.setMonth(date.getMonth() + 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  },

  formatBillingMonthLabel(monthKey) {
    const m = String(monthKey || '').trim();
    if (!/^\d{4}-\d{2}$/.test(m)) return '—';
    const [y, mo] = m.split('-').map(Number);
    return `${y}年${mo}月請求分`;
  },

  isMonthlyBillingRevenueRecord(record) {
    const item = this.normalizeRevenueRecord(record);
    if (!item || item.status === 'キャンセル') return false;
    return this.isMonthlyBillingSource(this.resolveRecordSourceText(item));
  },

  isMonthlyBillingPaymentOpen(record) {
    if (!record || typeof PaymentBrain === 'undefined') return false;
    const status = PaymentBrain.migratePaymentStatus(record.paymentStatus, 'pending');
    return status === 'pending' || status === 'partial' || status === 'uncollected';
  },

  isMonthEndBillingReviewCandidate(record, today) {
    if (!this.isMonthlyBillingRevenueRecord(record)) return false;
    if (!this.isMonthlyBillingPaymentOpen(record)) return false;
    const item = record && typeof record === 'object' ? record : {};
    if (String(item.billingMonth || '').trim()) return false;
    const workDate = String(item.workDate || '').trim();
    if (!workDate || workDate.length < 10) return false;
    const day = parseInt(workDate.slice(8, 10), 10);
    if (!Number.isFinite(day)) return false;
    const year = parseInt(workDate.slice(0, 4), 10);
    const month = parseInt(workDate.slice(5, 7), 10);
    const lastDay = new Date(year, month, 0).getDate();
    const daysToEnd = lastDay - day;
    return day >= 25 || daysToEnd < 5;
  },

  collectMonthEndBillingReviewRecords(records, today) {
    return this.normalizeRevenueRecords(records)
      .filter(r => this.isMonthEndBillingReviewCandidate(r, today))
      .sort((a, b) => String(a.workDate || '').localeCompare(String(b.workDate || '')));
  },

  collectMonthlyBillingRecords(records) {
    return this.normalizeRevenueRecords(records).filter(r => {
      if (!this.isMonthlyBillingRevenueRecord(r)) return false;
      return this.isMonthlyBillingPaymentOpen(r);
    });
  },

  buildMonthlyBillingGroupKey(sourceGroup, billingMonth) {
    return `${String(sourceGroup || '')}|${String(billingMonth || '')}`;
  },

  parseMonthlyBillingGroupKey(key) {
    const parts = String(key || '').split('|');
    return { sourceGroup: parts[0] || '', billingMonth: parts[1] || '' };
  },

  resolveMonthlyBillingGroupStatus(group) {
    const records = group.records || [];
    if (!records.length) return '未請求';
    const paymentStatuses = records.map(r => PaymentBrain.migratePaymentStatus(r.paymentStatus, 'pending'));
    const allPaid = paymentStatuses.every(s => s === 'paid');
    if (allPaid) return '入金済み';
    const somePaid = paymentStatuses.some(s => s === 'paid' || s === 'partial');
    if (somePaid) return '一部入金';
    const billedCount = records.filter(r => r.monthlyBillingStatus === 'billed' || r.monthlyBillingStatus === 'paid').length;
    if (billedCount > 0) return '請求済み';
    return '未請求';
  },

  buildMonthlyBillingGroups(records) {
    const groups = new Map();
    this.collectMonthlyBillingRecords(records).forEach(record => {
      const sourceGroup = this.getMonthlyBillingSourceGroup(this.resolveRecordSourceText(record));
      const billingMonth = this.resolveBillingMonth(record);
      if (!sourceGroup || !billingMonth) return;
      const key = this.buildMonthlyBillingGroupKey(sourceGroup, billingMonth);
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          sourceGroup,
          billingMonth,
          records: [],
          count: 0,
          totalRevenue: 0,
          totalProfit: 0,
          paidAmount: 0,
          unpaidAmount: 0,
          status: '未請求'
        });
      }
      const group = groups.get(key);
      const amount = Number(record.amount) || 0;
      const paymentStatus = PaymentBrain.migratePaymentStatus(record.paymentStatus, 'pending');
      const paidPart = paymentStatus === 'paid'
        ? amount
        : Math.max(0, Number(record.paidAmount) || 0);
      group.records.push(record);
      group.count += 1;
      group.totalRevenue += amount;
      group.totalProfit += this.computeRecordGrossShare(record);
      group.paidAmount += paidPart;
    });
    return [...groups.values()].map(group => {
      group.unpaidAmount = Math.max(0, group.totalRevenue - group.paidAmount);
      group.status = this.resolveMonthlyBillingGroupStatus(group);
      return group;
    }).sort((a, b) => {
      if (a.billingMonth !== b.billingMonth) return b.billingMonth.localeCompare(a.billingMonth);
      return a.sourceGroup.localeCompare(b.sourceGroup);
    });
  },

  filterReceivableItemsForIndividualBilling(items) {
    return (items || []).filter(item => {
      const rev = item.revenue || (item.primaryKind === 'revenue' ? item.record : null);
      if (!rev) return true;
      return !this.isMonthlyBillingSource(this.resolveRecordSourceText(rev));
    });
  },

  isCuramaOnlineCardPayment(paymentMethod) {
    const m = String(paymentMethod || '').trim();
    if (!m) return false;
    if (m === 'curama_online_card' || m === 'kurashi_card') return true;
    if (/^くらしカード決済$/.test(m)) return true;
    if (/くらしのマーケット[：:]\s*オンラインカード|くらしオンラインカード/.test(m)) return true;
    if (/オンラインカード/.test(m) && /くらし|くらマ/.test(m)) return true;
    return false;
  },

  isCuramaDeferredPayment(paymentMethod) {
    const m = String(paymentMethod || '').trim();
    if (!m) return false;
    if (m === 'curama_deferred' || m === 'kurashi_deferred') return true;
    if (/^くらし後払い$/.test(m)) return true;
    if (/くらしのマーケット[：:]\s*後払い|くらし後払い/.test(m)) return true;
    return false;
  },

  getPaymentMethodLabel(paymentMethod) {
    const m = String(paymentMethod || '').trim();
    if (!m) return '—';
    if (typeof PaymentBrain !== 'undefined' && PaymentBrain.PAYMENT_METHOD_LABELS[m]) {
      return PaymentBrain.PAYMENT_METHOD_LABELS[m];
    }
    if (this.isCuramaOnlineCardPayment(m)) return 'くらしのマーケット：オンラインカード決済';
    if (this.isCuramaDeferredPayment(m)) return 'くらしのマーケット：後払い';
    return m;
  },

  getPaymentMethodDisplayHint(paymentMethod) {
    if (typeof PaymentBrain !== 'undefined') {
      const cycle = PaymentBrain.getPaymentCycleLabel(paymentMethod, '');
      if (cycle && cycle !== '入金方法を確認') return cycle;
    }
    return '';
  },

  getPaymentCycleLabel(paymentMethod, sourceText) {
    if (typeof PaymentBrain !== 'undefined') {
      return PaymentBrain.getPaymentCycleLabel(paymentMethod, sourceText);
    }
    return '';
  },

  getPaymentCycleNote(paymentMethod, sourceText) {
    if (typeof PaymentBrain !== 'undefined') {
      return PaymentBrain.getPaymentCycleNote(paymentMethod, sourceText);
    }
    return '';
  },

  collectCuramaDeferredOpenRecords(records) {
    return this.normalizeRevenueRecords(records).filter(r => {
      if (!r || r.status === 'キャンセル') return false;
      if (!this.isCuramaDeferredPayment(r.paymentMethod)) return false;
      if (typeof PaymentBrain === 'undefined') return true;
      return PaymentBrain.isReceivablePending(r);
    });
  },

  buildCuramaDeferredSummary(records) {
    const items = this.collectCuramaDeferredOpenRecords(records);
    const total = items.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    return { count: items.length, total, items };
  }
};
