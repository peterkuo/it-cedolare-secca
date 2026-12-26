'use strict';

// Italian Landlord Tax Engine: Cedolare Secca vs Ordinary IRPEF (2025-2026)
// Supports:
//   - Canone Libero (4+4): Cedolare 21% | IRPEF 95% base | Registro 2% (50% landlord, min €67)
//   - Canone Concordato (3+2 / Studenti / Transitorio): Cedolare 10% | IRPEF 66.5% base (5% + 30%) | Registro 2% on 70% (50% landlord, min €67)
//   - Locazione Breve 2nd+ property (<30 days): Cedolare 26% | IRPEF 95% base | Registro €0
// IRPEF Schedules:
//   - 2026 Legge di Bilancio: 23% <= €28k, 33% (€28k-€50k], 43% > €50k
//   - 2025 Baseline:          23% <= €28k, 35% (€28k-€50k], 43% > €50k

const CHART_MIN_INCOME = 0;
const CHART_MAX_INCOME = 70000;
const CHART_STEP = 1000;

const CONTRACT_SPECS = Object.freeze({
  libero: Object.freeze({
    csRate: 0.21,
    irpefTaxableFactor: 0.95,
    registroBaseFactor: 1.0,
    hasRegistro: true
  }),
  concordato: Object.freeze({
    csRate: 0.10,
    irpefTaxableFactor: 0.665,
    registroBaseFactor: 0.70,
    hasRegistro: true
  }),
  breve2: Object.freeze({
    csRate: 0.26,
    irpefTaxableFactor: 0.95,
    registroBaseFactor: 0,
    hasRegistro: false
  })
});

const IRPEF_SCHEDULES = Object.freeze({
  '2026': Object.freeze([
    { upTo: 28000, rate: 0.23 },
    { upTo: 50000, rate: 0.33 },
    { upTo: Infinity, rate: 0.43 }
  ]),
  '2025': Object.freeze([
    { upTo: 28000, rate: 0.23 },
    { upTo: 50000, rate: 0.35 },
    { upTo: Infinity, rate: 0.43 }
  ])
});

function clamp(n, min, max, fallback) {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const contractType = Object.hasOwn(CONTRACT_SPECS, raw.contractType) ? raw.contractType : 'libero';
  const irpefSchedule = raw.irpefSchedule === '2025' ? '2025' : '2026';
  const addizionaliRate = clamp(raw.addizionaliRate, 0, 0.05, 0.02);
  const monthlyRent = Math.round(clamp(raw.monthlyRent, 100, 20000, 800));
  const otherIncome = Math.round(clamp(raw.otherIncome, 0, 300000, 28000));
  const includeBollo = raw.includeBollo !== false;
  return {
    schemaVersion: 1,
    monthlyRent,
    otherIncome,
    contractType,
    irpefSchedule,
    addizionaliRate: Math.round(addizionaliRate * 1000) / 1000,
    includeBollo
  };
}

function computeProgressiveIrpef(income, scheduleKey = '2026') {
  const taxable = Math.max(0, Number(income) || 0);
  const brackets = IRPEF_SCHEDULES[scheduleKey] || IRPEF_SCHEDULES['2026'];
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    if (taxable <= prev) break;
    const span = Math.min(taxable, b.upTo) - prev;
    tax += span * b.rate;
    prev = b.upTo;
  }
  return tax;
}

function marginalBracketRate(income, scheduleKey = '2026') {
  const val = Math.max(0, Number(income) || 0);
  const brackets = IRPEF_SCHEDULES[scheduleKey] || IRPEF_SCHEDULES['2026'];
  for (const b of brackets) {
    if (val < b.upTo) return b.rate;
  }
  return brackets[brackets.length - 1].rate;
}

function evaluateScenario(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const spec = CONTRACT_SPECS[cfg.contractType];
  const grossAnnual = cfg.monthlyRent * 12;

  // 1. Cedolare Secca: flat tax on 100% gross rent; exempts addizionali, registro, bollo.
  const csTax = grossAnnual * spec.csRate;
  const csNet = grossAnnual - csTax;
  const csEffectiveRate = grossAnnual > 0 ? csTax / grossAnnual : 0;

  // 2. Ordinary IRPEF: marginal tax on reduced taxable base + regional/municipal surtax + 50% registro (+ bollo share).
  const rentalTaxable = grossAnnual * spec.irpefTaxableFactor;
  const irpefBefore = computeProgressiveIrpef(cfg.otherIncome, cfg.irpefSchedule);
  const irpefAfter = computeProgressiveIrpef(cfg.otherIncome + rentalTaxable, cfg.irpefSchedule);
  const marginalIrpef = irpefAfter - irpefBefore;
  const addizionali = rentalTaxable * cfg.addizionaliRate;

  const registroTotal = spec.hasRegistro
    ? Math.max(67, Math.round(grossAnnual * spec.registroBaseFactor * 0.02))
    : 0;
  const registroLandlord = registroTotal * 0.5;
  // Standard €16 imposta di bollo (split 50/50 -> €8 landlord share, or €16 minimum contract stamp).
  const bolloLandlord = spec.hasRegistro && cfg.includeBollo ? 16 : 0;

  const irpefTotalCost = marginalIrpef + addizionali + registroLandlord + bolloLandlord;
  const irpefNet = grossAnnual - irpefTotalCost;
  const irpefEffectiveRate = grossAnnual > 0 ? irpefTotalCost / grossAnnual : 0;

  const annualSavings = irpefTotalCost - csTax; // > 0 means Cedolare Secca saves money
  const monthlySavings = annualSavings / 12;
  const winner = Math.abs(annualSavings) < 30
    ? 'tie'
    : annualSavings > 0 ? 'cedolare' : 'irpef';

  // Effective IRPEF marginal bracket covering this rent
  const startBracket = marginalBracketRate(cfg.otherIncome, cfg.irpefSchedule);
  const endBracket = marginalBracketRate(cfg.otherIncome + rentalTaxable, cfg.irpefSchedule);

  // Incapienza IRPEF trap warning: €0 other IRPEF income cannot utilize renovation/medical IRPEF deductions under Cedolare
  const incapienzaWarning = cfg.otherIncome === 0 && winner === 'cedolare';

  return {
    config: cfg,
    grossAnnual,
    cs: {
      rate: spec.csRate,
      tax: csTax,
      net: csNet,
      effectiveRate: csEffectiveRate
    },
    irpef: {
      taxableFactor: spec.irpefTaxableFactor,
      taxableBase: rentalTaxable,
      marginalIrpef,
      addizionali,
      registroTotal,
      registroLandlord,
      bolloLandlord,
      totalCost: irpefTotalCost,
      net: irpefNet,
      effectiveRate: irpefEffectiveRate,
      startBracket,
      endBracket
    },
    annualSavings,
    monthlySavings,
    winner,
    incapienzaWarning
  };
}

function buildComparisonCurve(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const points = [];
  for (let inc = CHART_MIN_INCOME; inc <= CHART_MAX_INCOME; inc += CHART_STEP) {
    const res = evaluateScenario({ ...cfg, otherIncome: inc });
    points.push({
      otherIncome: inc,
      csTax: res.cs.tax,
      irpefCost: res.irpef.totalCost,
      csNet: res.cs.net,
      irpefNet: res.irpef.net
    });
  }
  return points;
}

if (typeof module !== 'undefined') {
  module.exports = {
    CHART_MIN_INCOME,
    CHART_MAX_INCOME,
    CHART_STEP,
    CONTRACT_SPECS,
    IRPEF_SCHEDULES,
    normalizeConfig,
    computeProgressiveIrpef,
    marginalBracketRate,
    evaluateScenario,
    buildComparisonCurve
  };
}
