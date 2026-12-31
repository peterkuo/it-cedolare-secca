'use strict';

const el = id => document.getElementById(id);
const storageKey = 'it-cedolare-secca.language';
const stateKey = 'it-cedolare-secca.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  monthlyRent: 800,
  otherIncome: 28000,
  contractType: 'libero',
  irpefSchedule: '2026',
  addizionaliRate: 0.02,
  includeBollo: true
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  return '€' + Math.round(amount).toLocaleString('en-US');
}

function formatPct(rate) {
  return (rate * 100).toFixed(1) + '%';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const more = el('moreApps');
  if (more && t.moreAppsAria) more.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'it-cedolare-secca', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('compareSvg');
  if (!svg) return;
  const W = 640;
  const H = 222;
  const pad = { top: 26, right: 20, bottom: 28, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const curve = buildComparisonCurve(state);
  const maxYRaw = Math.max(
    1000,
    ...curve.map(p => Math.max(p.csTax, p.irpefCost))
  );
  const yStep = maxYRaw > 12000 ? 4000 : maxYRaw > 5000 ? 2000 : 1000;
  const maxY = Math.ceil((maxYRaw * 1.12) / yStep) * yStep;

  const xOf = inc => pad.left + ((Math.min(CHART_MAX_INCOME, Math.max(CHART_MIN_INCOME, inc)) - CHART_MIN_INCOME) / (CHART_MAX_INCOME - CHART_MIN_INCOME)) * plotW;
  const yOf = val => pad.top + (1 - Math.min(maxY, Math.max(0, val)) / maxY) * plotH;

  const nodes = [];

  // Horizontal gridlines
  for (let yVal = 0; yVal <= maxY; yVal += yStep) {
    const y = yOf(yVal);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    const label = yVal === 0 ? '€0' : '€' + (yVal >= 1000 ? (yVal / 1000) + 'k' : yVal);
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, label));
  }

  // X-axis ticks (0k .. 70k)
  for (let inc = 0; inc <= CHART_MAX_INCOME; inc += 10000) {
    const x = xOf(inc);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, '€' + (inc / 1000) + 'k'));
  }

  // Bracket markers (€28k and €50k)
  for (const bVal of [28000, 50000]) {
    const x = xOf(bVal);
    nodes.push(svgEl('line', {
      x1: x, y1: pad.top, x2: x, y2: H - pad.bottom,
      stroke: '#c6c3b6', 'stroke-width': 1, 'stroke-dasharray': '3 3'
    }));
    nodes.push(svgEl('text', {
      x, y: 16, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5, 'font-weight': 600
    }, '€' + (bVal / 1000) + 'k'));
  }

  // Cedolare Secca flat line
  const csPts = curve.map(p => `${xOf(p.otherIncome).toFixed(1)},${yOf(p.csTax).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: csPts
  }));

  // Ordinary IRPEF stepped curve
  const irpefPts = curve.map(p => `${xOf(p.otherIncome).toFixed(1)},${yOf(p.irpefCost).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#9b4827', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: irpefPts
  }));

  // Active otherIncome cursor (clamped to chart max for dot display)
  const clampedX = Math.min(CHART_MAX_INCOME, Math.max(CHART_MIN_INCOME, state.otherIncome));
  const cx = xOf(clampedX);
  nodes.push(svgEl('line', {
    x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx, cy: yOf(result.cs.tax), r: 5,
    fill: '#2f5746', stroke: '#fffef9', 'stroke-width': 2
  }));
  nodes.push(svgEl('circle', {
    cx, cy: yOf(result.irpef.totalCost), r: 5,
    fill: '#9b4827', stroke: '#fffef9', 'stroke-width': 2
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = evaluateScenario(state);
  state = result.config;

  // Hero status & metrics
  const pill = el('statusPill');
  const statusMap = {
    cedolare: t.statusCedolare,
    irpef: t.statusIrpef,
    tie: t.statusTie
  };
  pill.dataset.status = result.winner;
  pill.textContent = statusMap[result.winner];

  const absSave = Math.abs(result.annualSavings);
  const absMonthly = Math.abs(result.monthlySavings);
  el('heroSaving').textContent = (result.winner === 'tie' ? '±' : '+') + formatEur(absSave) + ' ' + t.perYear;

  if (result.winner === 'tie') {
    el('heroSub').textContent = t.subTie;
  } else {
    const winnerName = result.winner === 'cedolare' ? t.winnerCs : t.winnerIrpef;
    const rateDiff = Math.abs(result.irpef.effectiveRate - result.cs.effectiveRate);
    el('heroSub').textContent = t.subSaving
      .replace('{winner}', winnerName)
      .replace('{mo}', formatEur(absMonthly))
      .replace('{rateDiff}', formatPct(rateDiff));
  }

  // Comparison pair
  el('csBox').dataset.active = String(result.winner === 'cedolare');
  el('irpefBox').dataset.active = String(result.winner === 'irpef');

  el('csRateBadge').textContent = Math.round(result.cs.rate * 100) + '%';
  el('csTaxVal').textContent = formatEur(result.cs.tax);
  el('csNetVal').textContent = formatEur(result.cs.net);
  el('csEffVal').textContent = formatPct(result.cs.effectiveRate);

  const startPct = Math.round(result.irpef.startBracket * 100);
  const endPct = Math.round(result.irpef.endBracket * 100);
  el('irpefRateBadge').textContent = startPct === endPct ? `${startPct}%` : `${startPct}–${endPct}%`;
  el('irpefTaxVal').textContent = formatEur(result.irpef.totalCost);
  el('irpefNetVal').textContent = formatEur(result.irpef.net);
  el('irpefEffVal').textContent = formatPct(result.irpef.effectiveRate);

  el('incapienzaBanner').hidden = !result.incapienzaWarning;

  // Segmented active states
  for (const btn of document.querySelectorAll('[data-contract]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.contract === state.contractType));
  }
  for (const btn of document.querySelectorAll('[data-schedule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.schedule === state.irpefSchedule));
  }
  for (const btn of document.querySelectorAll('[data-addiz]')) {
    btn.setAttribute('aria-pressed', String(Math.abs(Number(btn.dataset.addiz) - state.addizionaliRate) < 0.0005));
  }
  const bolloToggle = el('bolloToggle');
  if (bolloToggle) bolloToggle.checked = state.includeBollo;

  // Inputs sync
  const rentInput = el('rent');
  if (document.activeElement !== rentInput) rentInput.value = String(state.monthlyRent);
  el('rentRange').value = String(Math.min(3500, Math.max(200, state.monthlyRent)));
  el('rentEquiv').textContent = t.rentAnnualEquiv.replace('{yr}', Math.round(result.grossAnnual).toLocaleString('en-US'));

  const incInput = el('income');
  if (document.activeElement !== incInput) incInput.value = String(state.otherIncome);
  el('incomeRange').value = String(Math.min(70000, Math.max(0, state.otherIncome)));
  el('incomeBracket').textContent = t.otherIncomeBracket
    .replace('{start}', String(startPct))
    .replace('{end}', String(endPct));

  // Breakdown grid
  const taxablePct = +(result.irpef.taxableFactor * 100).toFixed(1);
  const addizPct = +(state.addizionaliRate * 100).toFixed(1);
  const csPct = Math.round(result.cs.rate * 100);
  el('bdGross').textContent = formatEur(result.grossAnnual);
  el('bdTaxableLabel').textContent = t.bdTaxable.replace('{pct}', String(taxablePct));
  el('bdTaxable').textContent = formatEur(result.irpef.taxableBase);
  el('bdIrpef').textContent = formatEur(result.irpef.marginalIrpef);
  el('bdAddizLabel').textContent = t.bdAddizionali.replace('{pct}', String(addizPct));
  el('bdAddiz').textContent = formatEur(result.irpef.addizionali);
  el('bdRegistro').textContent = formatEur(result.irpef.registroLandlord + result.irpef.bolloLandlord);
  el('bdCsLabel').textContent = t.bdCsTax.replace('{pct}', String(csPct));
  el('bdCs').textContent = formatEur(result.cs.tax);

  renderChart(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-contract]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, contractType: btn.dataset.contract });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-schedule]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, irpefSchedule: btn.dataset.schedule });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-addiz]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, addizionaliRate: Number(btn.dataset.addiz) });
    saveState();
    render();
  };
}

el('bolloToggle').onchange = () => {
  state = normalizeConfig({ ...state, includeBollo: el('bolloToggle').checked });
  saveState();
  render();
};

function updateRent(next) {
  state = normalizeConfig({ ...state, monthlyRent: next });
  saveState();
  render();
}

el('rentDown').onclick = () => updateRent(state.monthlyRent - 50);
el('rentUp').onclick = () => updateRent(state.monthlyRent + 50);
el('rent').oninput = () => {
  const v = Number(el('rent').value);
  if (Number.isFinite(v) && v >= 100) updateRent(v);
};
el('rent').onblur = () => { el('rent').value = String(state.monthlyRent); };
el('rentRange').oninput = () => updateRent(Number(el('rentRange').value));

function updateIncome(next) {
  state = normalizeConfig({ ...state, otherIncome: next });
  saveState();
  render();
}

el('incomeDown').onclick = () => updateIncome(Math.max(0, state.otherIncome - 2000));
el('incomeUp').onclick = () => updateIncome(Math.min(300000, state.otherIncome + 2000));
el('income').oninput = () => {
  const v = Number(el('income').value);
  if (Number.isFinite(v) && v >= 0) updateIncome(v);
};
el('income').onblur = () => { el('income').value = String(state.otherIncome); };
el('incomeRange').oninput = () => updateIncome(Number(el('incomeRange').value));

// Scrub SVG chart directly to inspect other income
function scrubSvg(clientX) {
  const svg = el('compareSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const t = Math.max(0, Math.min(1, (svgX - 56) / (640 - 56 - 20)));
  const inc = Math.round((t * CHART_MAX_INCOME) / 1000) * 1000;
  updateIncome(inc);
}

el('compareSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

el('shareResult').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateScenario(state);
  const contractNames = {
    libero: t.contractLibero,
    concordato: t.contractConcordato,
    breve2: t.contractBreve2
  };
  const outcome = res.winner === 'tie'
    ? t.statusTie
    : (res.winner === 'cedolare' ? t.statusCedolare : t.statusIrpef) +
      ' ' + formatEur(Math.abs(res.annualSavings)) + ' ' + t.perYear;
  const summary = t.shareTemplate
    .replace('{schedule}', state.irpefSchedule)
    .replace('{contract}', contractNames[state.contractType])
    .replace('{rent}', state.monthlyRent.toLocaleString('en-US'))
    .replace('{gross}', Math.round(res.grossAnnual).toLocaleString('en-US'))
    .replace('{other}', state.otherIncome.toLocaleString('en-US'))
    .replace('{csRate}', String(Math.round(res.cs.rate * 100)))
    .replace('{csTax}', Math.round(res.cs.tax).toLocaleString('en-US'))
    .replace('{csNet}', Math.round(res.cs.net).toLocaleString('en-US'))
    .replace('{irpefTax}', Math.round(res.irpef.totalCost).toLocaleString('en-US'))
    .replace('{irpefNet}', Math.round(res.irpef.net).toLocaleString('en-US'))
    .replace('{outcome}', outcome);

  if (navigator.share) {
    try {
      await navigator.share({ title: t.shareTitle, text: summary });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(summary);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
