/* Pricing Engine tests — run: node --test tests/pricing.test.js */
const test = require('node:test');
const assert = require('node:assert');
const E = require('../admin/pricing-engine');
const { defaultState } = require('../lib/pricing-seed');

function state() {
  const s = defaultState();
  s.settings.ownerHourRate = 25; s.settings.monthlyCapacityHours = 100;
  s.settings.paymentFeePct = 0; s.settings.taxPct = 0;
  s.costItems = s.costItems.map(c => ({ ...c, unknown: false, amount: c.scope === 'shared' ? 300 : null }));
  return s;
}
const line = (serviceId, inputs = {}, extra = {}) => ({ serviceId, qty: 1, inputs, addons: [], directCosts: [], ...extra });

test('formula: cost 100, margin 30% => 142.86 (margin on price, not markup)', () => {
  assert.strictEqual(E.priceFromCost(100, 30, 0), 142.86);
  assert.strictEqual(E.markupToMargin(30), 23.08); // +30% markup != 30% margin
});

test('1) general + specialist training, two departments', () => {
  const s = state();
  const r = E.calculate(s, { lines: [
    line('training-foundation-20', { employees: 20, batches: 1, sessions: 6, sessionHours: 2, prepHours: 4 }),
    line('training-specialist-dept', { employees: 15, departments: 2, batches: 2, sessions: 4, sessionHours: 2, prepHours: 6 })
  ]});
  assert.strictEqual(r.lines[0].lineTotal, 750);
  assert.strictEqual(r.lines[1].lineTotal, 2000); // 1000 x 2 departments
  assert.strictEqual(r.subtotal, 2750);
  assert.ok(r.totalHours > 0 && r.suggestedPrice > r.loadedCost);
});

test('2) automation workflow', () => {
  const s = state();
  const r = E.calculate(s, { lines: [line('automation-medium',
    { workflows: 1, systems: 3, analysisHours: 4, devHours: 16, testHours: 4, docHours: 2 })] });
  assert.strictEqual(r.subtotal, 1750);
  assert.strictEqual(r.totalHours, 26);
  assert.ok(r.marginPct !== null);
});

test('3) training + automation combined', () => {
  const s = state();
  const r = E.calculate(s, { lines: [
    line('training-foundation-20', { employees: 18, batches: 1, sessions: 6, sessionHours: 2 }),
    line('automation-medium', { workflows: 1, devHours: 10 })
  ]});
  assert.strictEqual(r.subtotal, 2500);
});

test('4) institute with commission (no default rate; explicit 20% of contract)', () => {
  const s = state();
  const r = E.calculate(s, { client: { type: 'معهد' },
    lines: [line('training-institutes', { employees: 30, batches: 1, sessions: 6, sessionHours: 2 })],
    commissions: [{ type: 'institute', basis: 'contract', pct: 20 }] });
  assert.ok(r.warnings.some(w => w.includes('غير مُدخل'))); // institute price unknown, not zero
  assert.strictEqual(r.commissionPctOfPrice, 20);
});

test('5) recorded course (product economics)', () => {
  const s = state();
  s.services.find(x => x.id === 'course-teachers').basePrice = 22;
  const r = E.calculate(s, { lines: [line('course-teachers',
    { productionHours: 40, designHours: 10, marketingCost: 200, expectedSales: 100, hostingMonthly: 10 },
    { qty: 100 })] });
  assert.strictEqual(r.subtotal, 2200);
  assert.ok(r.directCost >= 320); // marketing + 12mo hosting
});

test('6) software project, cost-plus pricing', () => {
  const s = state();
  const svc = s.services.find(x => x.id === 'systems-dev'); svc.pricingMethod = 'cost_plus';
  const r = E.calculate(s, { lines: [line('systems-dev', { analysisHours: 10, devHours: 60, testHours: 10 })] });
  assert.ok(r.lines[0].basePrice > r.loadedCost);
  assert.ok(Math.abs(r.marginPct - 30) < 1.5, 'margin near target 30%, got ' + r.marginPct);
});

test('7) monthly maintenance subscription', () => {
  const s = state();
  s.services.find(x => x.id === 'maintenance').basePrice = 150;
  const r = E.calculate(s, { lines: [line('maintenance', { months: 6, supportHoursMonthly: 4 })] });
  assert.strictEqual(r.subtotal, 900);
  assert.strictEqual(r.totalHours, 24);
});

test('8) multi-service, multi-currency, discount + commission; installments sum exactly', () => {
  const s = state();
  s.currencies.find(c => c.code === 'SAR').ratePerUsd = 3.75;
  const q = { currency: 'SAR', discountPct: 10,
    lines: [line('training-foundation-specialist', { employees: 20, sessions: 8, sessionHours: 2 }),
            line('automation-medium', { workflows: 1, devHours: 12 })],
    commissions: [{ type: 'sales', basis: 'contract', pct: 5 }] };
  const r = E.calculate(s, q);
  assert.strictEqual(r.subtotal, 3500);
  assert.strictEqual(r.finalPrice, 3150);
  assert.strictEqual(r.commissionAmount, 157.5);
  const conv = E.convert(r.finalPrice, 'SAR', s);
  assert.strictEqual(conv.amount, 11812.5); assert.strictEqual(conv.rate, 3.75);
  const plan = E.installmentPlan(r.finalPrice, { type: 'three' });
  assert.strictEqual(Math.round(plan.reduce((a, p) => a + p.amount, 0) * 100) / 100, 3150);
  const scen = E.scenarios(s, q); assert.strictEqual(scen.length, 3);
  const sims = E.simulations(s, q); assert.ok(sims.length >= 7);
});

test('9) hours exceeding monthly capacity warns; below-minimum warns', () => {
  const s = state(); s.settings.monthlyCapacityHours = 20;
  const r = E.calculate(s, { discountPct: 90,
    lines: [line('automation-medium', { workflows: 1, devHours: 60 })] });
  assert.ok(r.capacityUsePct > 100);
  assert.ok(r.warnings.some(w => w.includes('السعة')));
  assert.ok(r.warnings.some(w => w.includes('الحد الأدنى')));
});

test('10) unauthorized role cannot access profit/costs/commissions', () => {
  const s = state();
  assert.strictEqual(E.canAccess(s, 'owner', 'profit'), true);
  assert.strictEqual(E.canAccess(s, 'team', 'profit'), false);
  assert.strictEqual(E.canAccess(s, 'team', 'costs'), false);
  assert.strictEqual(E.canAccess(s, 'team', 'commissions'), false);
  s.settings.permissions = { team: ['calculator'] };
  assert.strictEqual(E.canAccess(s, 'team', 'calculator'), true);
  assert.strictEqual(E.canAccess(s, 'team', 'profit'), false);
});

test('unknowns are not zero: no owner rate => warning + estimated-profit label', () => {
  const s = defaultState();
  const r = E.calculate(s, { lines: [line('training-foundation-20', { sessions: 6, sessionHours: 2 })] });
  assert.strictEqual(r.timeCost, null);
  assert.ok(r.profitLabel.includes('ليس صافي ربح'));
  assert.ok(r.warnings.length >= 2);
});

test('complexity hours-mode does not also raise price (no double count)', () => {
  const s = state();
  const a = E.calculate(s, { lines: [line('automation-medium', { workflows: 1 }, { complexityLevel: 4, complexityMode: 'price' })] });
  const b = E.calculate(s, { lines: [line('automation-medium', { workflows: 1 }, { complexityLevel: 4, complexityMode: 'hours' })] });
  assert.ok(a.subtotal > 1750); assert.strictEqual(b.subtotal, 1750);
});

test('reports + quote numbering + actual profitability', () => {
  const s = state();
  s.quotes = [{ number: E.nextQuoteNumber(s, new Date(2026, 11, 15)), status: 'accepted',
    client: { country: 'السعودية' }, discountPct: 0, createdAt: '2026-12-15',
    totals: { finalPrice: 1000, operatingProfit: 300, totalHours: 20, lineSummary: [{ name: 'تدريب', lineTotal: 1000 }] },
    payments: [{ amount: 1000, paidAmount: 600 }], actual: { hours: 24, costs: 400, expenses: 0, commissions: 0, fees: 0 } }];
  assert.strictEqual(s.quotes[0].number, 'MD-202612-001');
  const rep = E.reports(s);
  assert.strictEqual(rep.contracted, 1000); assert.strictEqual(rep.collected, 600); assert.strictEqual(rep.due, 400);
  const act = E.actualProfitability(s.quotes[0]);
  assert.strictEqual(act.actualProfit, 200); assert.strictEqual(act.hoursVariance, 4);
});
