/* ============================================================
   ایران · آب و گلخانه — موتور رندر داشبورد
   خواندن از window.DATA (data.js) و ساخت KPI، جدول‌ها و چارت‌ها
   ============================================================ */

'use strict';

/* ---------- utils ---------- */
const fmt = (n, d = 0) =>
  Number(n).toLocaleString('fa-IR', { maximumFractionDigits: d, minimumFractionDigits: 0 });

const PALETTE = ['#38bdf8', '#2dd4bf', '#4ade80', '#a3e635', '#facc15', '#fb923c', '#f87171', '#a78bfa', '#f472b6', '#60a5fa', '#34d399', '#fbbf24'];

Chart.defaults.font.family = '"Vazirmatn", "Segoe UI", Tahoma, sans-serif';
Chart.defaults.font.size = 12;
Chart.defaults.color = '#9fb0cc';
Chart.defaults.borderColor = 'rgba(35,52,82,.6)';

function tooltipCfg(unit = '') {
  return {
    callbacks: {
      label: (ctx) => ` ${ctx.dataset.label || ctx.label}: ${fmt(ctx.parsed.y !== undefined ? ctx.parsed.y : ctx.parsed, 1)} ${unit}`,
    },
  };
}

/* ---------- KPIs ---------- */
function renderKpis(elId, kpis) {
  const el = document.getElementById(elId);
  el.innerHTML = kpis.map((k) => `
    <div class="kpi" style="--accent:${k.color || '#38bdf8'}">
      <div class="v">${k.v} <small>${k.u || ''}</small></div>
      <div class="l">${k.l}</div>
      ${k.src ? `<div class="src">منبع: ${k.src}</div>` : ''}
    </div>`).join('');
}

/* ---------- Tables ---------- */
function renderTable(elId, { cols, rows }) {
  const el = document.getElementById(elId);
  const head = `<thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>`;
  const body = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  el.innerHTML = head + body;
}

/* ---------- Simple bars (HTML) ---------- */
function renderBars(elId, items, max, unit = '') {
  const el = document.getElementById(elId);
  el.innerHTML = items.map((it) => `
    <div class="bar-row">
      <span class="lbl">${it.l}</span>
      <span class="bar"><i style="width:${(it.v / max) * 100}%;--accent:${it.c || '#38bdf8'}"></i></span>
      <span class="val">${fmt(it.v, 1)} ${unit}</span>
    </div>`).join('');
}

/* ---------- main ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const D = window.DATA;
  document.getElementById('build-date').textContent =
    'به‌روزرسانی: ' + new Date().toLocaleDateString('fa-IR', { year: 'numeric', month: 'long' });

  /* --- KPIs --- */
  renderKpis('kpi-grid', D.kpisMain);
  renderKpis('kpi-gh-iran', D.kpisGhIran);
  renderKpis('kpi-world', D.kpisWorld);
  renderKpis('kpi-invest', D.kpisInvest);
  renderKpis('kpi-yearly', D.kpiYearly);
  renderKpis('kpi-export', D.kpiExport);
  renderKpis('kpi-compare', D.kpiCompare);

  /* --- Tables --- */
  renderTable('tbl-crops', D.tblCrops);
  renderTable('tbl-gh-models-iran', D.tblGhModelsIran);
  renderTable('tbl-world-models', { cols: D.tblWorldModels.cols, rows: D.tblWorldModels.raw.map((r) => r.cells) });
  renderTable('tbl-flagship-mega', D.tblFlagshipMega);
  renderTable('tbl-flagship-micro', D.tblFlagshipMicro);
  renderTable('tbl-prov-plan', D.tblProvPlan);
  renderTable('tbl-financing', D.tblFinancing);
  renderTable('tbl-model-fit', D.tblModelFit);
  renderTable('tbl-neighbors', D.tblNeighbors);
  renderTable('tbl-export-items', D.tblExportItems);
  renderTable('tbl-factcheck', D.tblFactCheck);
  renderTable('tbl-sectors', D.tblSectors);

  /* --- yearly table --- */
  renderTable('tbl-yearly', {
    cols: ['سال', 'فاز', 'گلخانه جدید (ha)', 'گلخانه تجمعی (ha)', 'صرفه‌جویی آب (bcm/سال)', 'سرمایه سال ($B)', 'تولید گلخانه (M t)', 'صادرات گلخانه ($B)', 'صادرات کل کشاورزی ($B)'],
    rows: D.yearlyPlan.map((r) => [
      r.y,
      `<span class="tag ${r.phase === 1 ? 'info' : r.phase === 2 ? 'ok' : 'tech'}">فاز ${fmt(r.phase)}</span>`,
      fmt(r.ghNew * 1000),
      fmt(r.ghCum * 1000),
      fmt(r.water, 1),
      fmt(r.invest, 1),
      fmt(r.prod, 1),
      fmt(r.ghExp, 1),
      `<b>${fmt(r.agri, 1)}</b>`,
    ]),
  });

  /* --- strategy + prov crops + export cards --- */
  document.getElementById('strategy-cards').innerHTML = D.strategyCards.map((m) => `
    <div class="card">
      <h3>${m.icon} ${m.title}</h3>
      <p style="font-size:13.5px;color:#cdd8ec">${m.body}</p>
    </div>`).join('');
  document.getElementById('export-scen-cards').innerHTML = D.exportScenCards.map((s) => `
    <div class="scen ${s.opt ? 'opt' : ''}">
      <h4>${s.title}</h4>
      <div class="big" style="color:${s.color}">${s.big}</div>
      <p>${s.desc}</p>
    </div>`).join('');

  /* --- province crops filter --- */
  const provTbl = D.tblProvCrops;
  const applyProvFilter = () => {
    const q = document.getElementById('flt-prov').value.trim();
    const rows = provTbl.rows.filter((r) => !q || r.some((c) => c.includes(q)));
    renderTable('tbl-prov-crops', { cols: provTbl.cols, rows });
  };
  applyProvFilter();
  document.getElementById('flt-prov').addEventListener('input', applyProvFilter);

  /* --- Scenarios --- */
  document.getElementById('scen-grid').innerHTML = D.scenarios.map((s) => `
    <div class="scen ${s.opt ? 'opt' : ''}">
      <h4>${s.title}</h4>
      <div class="big" style="color:${s.color}">${s.big}</div>
      <p>${s.desc}</p>
    </div>`).join('');

  /* --- Phases --- */
  document.getElementById('phases-list').innerHTML = D.phases.map((p) => `
    <div class="phase ${p.cls}">
      <div class="ph-head">
        <span class="badge">${p.badge}</span>
        <span class="ph-title">${p.title}</span>
        <span class="ph-meta"><span>⏱ ${p.years}</span><span>💧 هدف: ${p.water}</span><span>💵 سرمایه: ${p.capex}</span></span>
      </div>
      <ul>${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('');

  /* --- Model cards --- */
  document.getElementById('model-cards').innerHTML = D.modelCards.map((m) => `
    <div class="card">
      <h3>${m.icon} ${m.title}</h3>
      <p class="hint">${m.from}</p>
      <p style="font-size:13.5px;color:#cdd8ec">${m.body}</p>
    </div>`).join('');

  /* --- Sources --- */
  document.getElementById('src-list').innerHTML = D.sources.map((s) => `<li>${s}</li>`).join('');

  /* --- Charts --- */
  buildCharts(D);

  /* --- model filter --- */
  const tbl = D.tblWorldModels;
  const applyFilter = () => {
    const q = document.getElementById('flt-models').value.trim();
    const tier = document.getElementById('flt-tier').value;
    const rows = tbl.raw.filter((r) =>
      (tier === 'all' || r.tier === tier) &&
      (!q || r.search.includes(q)));
    renderTable('tbl-world-models', { cols: tbl.cols, rows: rows.map((r) => r.cells) });
  };
  document.getElementById('flt-models').addEventListener('input', applyFilter);
  document.getElementById('flt-tier').addEventListener('change', applyFilter);

  /* --- nav active state --- */
  const links = document.querySelectorAll('nav.links a');
  const secs = [...links].map((a) => document.querySelector(a.getAttribute('href')));
  window.addEventListener('scroll', () => {
    const y = window.scrollY + 120;
    let idx = 0;
    secs.forEach((s, i) => { if (s && s.offsetTop <= y) idx = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === idx));
  }, { passive: true });
});

/* ============================================================
   CHARTS
   ============================================================ */
function buildCharts(D) {
  /* provinces cultivated area */
  new Chart(document.getElementById('ch-provinces'), {
    type: 'bar',
    data: {
      labels: D.provinces.map((p) => p.n),
      datasets: [
        { label: 'آبی', data: D.provinces.map((p) => p.irr), backgroundColor: '#38bdf8', stack: 's', borderRadius: 4 },
        { label: 'دیم', data: D.provinces.map((p) => p.rain), backgroundColor: '#facc15', stack: 's', borderRadius: 4 },
      ],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.x)} هکتار` } } },
      scales: {
        x: { stacked: true, ticks: { callback: (v) => fmt(v / 1000) + ' هزار' }, title: { display: true, text: 'هکتار' } },
        y: { stacked: true },
      },
    },
  });

  /* water split donut */
  new Chart(document.getElementById('ch-water-split'), {
    type: 'doughnut',
    data: {
      labels: D.waterSplit.map((w) => w.n),
      datasets: [{ data: D.waterSplit.map((w) => w.v), backgroundColor: D.waterSplit.map((w) => w.c), borderWidth: 0 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '58%',
      plugins: {
        tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt(c.parsed, 1)} میلیارد مترمکعب` } },
        legend: { position: 'bottom' },
      },
    },
  });

  /* greenhouse growth */
  new Chart(document.getElementById('ch-gh-growth'), {
    type: 'line',
    data: {
      labels: D.ghGrowth.map((g) => g.y),
      datasets: [{
        label: 'سطح گلخانه‌ای',
        data: D.ghGrowth.map((g) => g.v),
        borderColor: '#4ade80', backgroundColor: 'rgba(74,222,128,.15)',
        fill: true, tension: .35, pointRadius: 5, pointBackgroundColor: '#4ade80',
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.y)} هکتار` } } },
      scales: { y: { title: { display: true, text: 'هکتار' }, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* greenhouse provinces */
  new Chart(document.getElementById('ch-gh-provinces'), {
    type: 'bar',
    data: {
      labels: D.ghProvinces.map((p) => p.n),
      datasets: [{ label: 'هکتار', data: D.ghProvinces.map((p) => p.v), backgroundColor: '#2dd4bf', borderRadius: 6 }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} هکتار` } } },
      scales: { x: { title: { display: true, text: 'هکتار' }, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* greenhouse crops donut */
  new Chart(document.getElementById('ch-gh-crops'), {
    type: 'doughnut',
    data: {
      labels: D.ghCrops.map((c) => c.n),
      datasets: [{ data: D.ghCrops.map((c) => c.v), backgroundColor: PALETTE, borderWidth: 0 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '55%',
      plugins: { tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt(c.parsed, 1)}٪` } }, legend: { position: 'bottom' } },
    },
  });

  /* greenhouse cost bar */
  new Chart(document.getElementById('ch-gh-cost'), {
    type: 'bar',
    data: {
      labels: D.ghCost.map((c) => c.n),
      datasets: [{
        label: 'میلیون تومان / مترمربع',
        data: D.ghCost.map((c) => c.v),
        backgroundColor: D.ghCost.map((c) => c.c),
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.y, 1)} میلیون تومان` } } },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* world clusters (log scale) */
  new Chart(document.getElementById('ch-world-clusters'), {
    type: 'bar',
    data: {
      labels: D.worldClusters.map((c) => c.n),
      datasets: [{
        label: 'هکتار', data: D.worldClusters.map((c) => c.v),
        backgroundColor: D.worldClusters.map((c) => c.c || '#38bdf8'), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} هکتار` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'هکتار (لگاریتمی)' } } },
    },
  });

  /* levers stacked bar (scenario 40) */
  new Chart(document.getElementById('ch-levers'), {
    type: 'bar',
    data: {
      labels: D.levers.map((l) => l.n),
      datasets: [{
        label: 'میلیارد مترمکعب', data: D.levers.map((l) => l.v),
        backgroundColor: D.levers.map((l) => l.c), borderRadius: 5,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.y, 1)} میلیارد مترمکعب` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'میلیارد مترمکعب در سال' } } },
    },
  });

  /* province-group reduction */
  new Chart(document.getElementById('ch-prov-reduction'), {
    type: 'bar',
    data: {
      labels: D.provReduction.map((p) => p.n),
      datasets: [
        { label: 'اهرم‌های کشاورزی (صرفه‌جویی واقعی)', data: D.provReduction.map((p) => p.agri), backgroundColor: '#2dd4bf', stack: 's', borderRadius: 4 },
        { label: 'استراحت زمین/اصلاح الگو', data: D.provReduction.map((p) => p.retire), backgroundColor: '#fb923c', stack: 's', borderRadius: 4 },
        { label: 'بازچرخانی/پساب', data: D.provReduction.map((p) => p.reuse), backgroundColor: '#38bdf8', stack: 's', borderRadius: 4 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 2)} bcm` } } },
      scales: {
        x: { stacked: true, ticks: { maxRotation: 45, minRotation: 0 } },
        y: { stacked: true, title: { display: true, text: 'میلیارد مترمکعب در سال' } },
      },
    },
  });

  /* investment breakdown */
  new Chart(document.getElementById('ch-invest-breakdown'), {
    type: 'bar',
    data: {
      labels: D.investBreakdown.map((i) => i.n),
      datasets: [{
        label: 'میلیارد دلار', data: D.investBreakdown.map((i) => i.v),
        backgroundColor: D.investBreakdown.map((i) => i.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} میلیارد دلار` } } },
      scales: { x: { beginAtZero: true, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* cost per m3 */
  new Chart(document.getElementById('ch-cost-per-m3'), {
    type: 'bar',
    data: {
      labels: D.costPerM3.map((c) => c.n),
      datasets: [{
        label: 'دلار بر مترمکعب', data: D.costPerM3.map((c) => [c.lo, c.hi]),
        backgroundColor: 'rgba(56,189,248,.25)', borderColor: '#38bdf8', borderWidth: 2, borderSkipped: false, borderRadius: 5,
      },
      {
        label: 'میانه', data: D.costPerM3.map((c) => (c.lo + c.hi) / 2),
        backgroundColor: '#38bdf8', borderRadius: 4,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 2)} $/m³` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'دلار بر مترمکعب' } } },
    },
  });

  /* ---------- yearly plan combo ---------- */
  const yp = D.yearlyPlan;
  const phaseBg = yp.map((r) => (r.phase === 1 ? 'rgba(56,189,248,.75)' : r.phase === 2 ? 'rgba(74,222,128,.75)' : 'rgba(251,146,60,.75)'));
  new Chart(document.getElementById('ch-yearly'), {
    type: 'bar',
    data: {
      labels: yp.map((r) => r.y),
      datasets: [
        { type: 'bar', label: 'سرمایه سال ($B)', data: yp.map((r) => r.invest), backgroundColor: phaseBg, borderRadius: 4, yAxisID: 'y2', order: 2 },
        { type: 'line', label: 'گلخانه تجمعی (هزار ha)', data: yp.map((r) => r.ghCum), borderColor: '#4ade80', backgroundColor: '#4ade80', tension: .3, pointRadius: 3, yAxisID: 'y1', order: 1 },
        { type: 'line', label: 'صرفه‌جویی آب (bcm/سال)', data: yp.map((r) => r.water), borderColor: '#38bdf8', backgroundColor: '#38bdf8', tension: .3, pointRadius: 3, yAxisID: 'y1', order: 1 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { position: 'top' } },
      scales: {
        x: { ticks: { maxRotation: 60, minRotation: 45 } },
        y1: {
          position: 'right', title: { display: true, text: 'هزار ha / bcm' },
          grid: { drawOnChartArea: false },
        },
        y2: { position: 'left', beginAtZero: true, title: { display: true, text: 'میلیارد دلار' } },
      },
    },
  });

  /* ---------- export scenarios annual ---------- */
  const ES = D.exportSeries;
  new Chart(document.getElementById('ch-export-scen'), {
    type: 'line',
    data: {
      labels: ES.years,
      datasets: [
        { label: 'سناریو ۱ محافظه‌کار', data: ES.s1, borderColor: '#38bdf8', backgroundColor: '#38bdf8', tension: .3, pointRadius: 2 },
        { label: 'سناریو ۲ اصلی', data: ES.s2, borderColor: '#4ade80', backgroundColor: '#4ade80', borderWidth: 3, tension: .3, pointRadius: 2 },
        { label: 'سناریو ۳ تهاجمی', data: ES.s3, borderColor: '#fb923c', backgroundColor: '#fb923c', tension: .3, pointRadius: 2 },
        { label: `درآمد نفتی میانگین (${fmt(ES.oilAvg)} $B)`, data: ES.years.map(() => ES.oilAvg), borderColor: '#a78bfa', borderDash: [7, 5], borderWidth: 2.5, pointRadius: 0, fill: false },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top' },
        tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 1)} میلیارد دلار` } },
      },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'میلیارد دلار در سال' } } },
    },
  });

  /* ---------- export cumulative ---------- */
  new Chart(document.getElementById('ch-export-cum'), {
    type: 'line',
    data: {
      labels: ES.years,
      datasets: [
        { label: 'تجمعی سناریو ۱', data: ES.cum1, borderColor: '#38bdf8', tension: .3, pointRadius: 2 },
        { label: 'تجمعی سناریو ۲', data: ES.cum2, borderColor: '#4ade80', borderWidth: 3, tension: .3, pointRadius: 2 },
        { label: 'تجمعی سناریو ۳', data: ES.cum3, borderColor: '#fb923c', tension: .3, pointRadius: 2 },
        { label: 'تجمعی نفت (همان دوره)', data: ES.oilCum, borderColor: '#a78bfa', borderDash: [7, 5], borderWidth: 2.5, pointRadius: 0 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top' },
        tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 1)} میلیارد دلار` } },
      },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'میلیارد دلار تجمعی' } } },
    },
  });

  /* ---------- basket today ---------- */
  new Chart(document.getElementById('ch-basket-today'), {
    type: 'bar',
    data: {
      labels: D.basketToday.map((b) => b.n),
      datasets: [{
        label: 'میلیارد دلار (۱۴۰۳)', data: D.basketToday.map((b) => b.v),
        backgroundColor: D.basketToday.map((b) => b.c), borderRadius: 6,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} میلیارد دلار` } } },
      scales: { x: { beginAtZero: true, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* ---------- today vs target 1420 ---------- */
  new Chart(document.getElementById('ch-basket-target'), {
    type: 'bar',
    data: {
      labels: D.basketTarget.map((b) => b.n),
      datasets: [
        { label: 'امروز (۱۴۰۳)', data: D.basketTarget.map((b) => b.today), backgroundColor: 'rgba(251,146,60,.8)', borderRadius: 5 },
        { label: 'هدف ۱۴۲۰', data: D.basketTarget.map((b) => b.target), backgroundColor: 'rgba(74,222,128,.8)', borderRadius: 5 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 1)} $B` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'میلیارد دلار' } } },
    },
  });

  /* ---------- basket evolution (stacked) ---------- */
  const BE = D.basketEvolution;
  new Chart(document.getElementById('ch-basket-evolution'), {
    type: 'bar',
    data: {
      labels: BE.years,
      datasets: [
        { label: 'نفت', data: BE.oil, backgroundColor: '#fb923c', stack: 's' },
        { label: 'پتروشیمی', data: BE.petchem, backgroundColor: '#a78bfa', stack: 's' },
        { label: 'معادن/فولاد/مس', data: BE.mining, backgroundColor: '#f87171', stack: 's' },
        { label: 'گاز/برق', data: BE.gasElec, backgroundColor: '#38bdf8', stack: 's' },
        { label: 'کشاورزی', data: BE.agri, backgroundColor: '#4ade80', stack: 's' },
        { label: 'سایر غیرنفتی', data: BE.other, backgroundColor: '#94a3b8', stack: 's' },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top' },
        tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 1)} $B` } },
      },
      scales: {
        x: { stacked: true },
        y: { stacked: true, beginAtZero: true, title: { display: true, text: 'میلیارد دلار در سال' } },
      },
    },
  });

  /* ---------- jobs per billion ---------- */
  new Chart(document.getElementById('ch-jobs'), {
    type: 'bar',
    data: {
      labels: D.jobsPerB.map((j) => j.n),
      datasets: [{
        label: 'نفر به‌ازای هر میلیارد دلار صادرات', data: D.jobsPerB.map((j) => j.v),
        backgroundColor: D.jobsPerB.map((j) => j.c), borderRadius: 6,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} نفر` } } },
      scales: { x: { beginAtZero: true, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* ---------- agri share of non-oil ---------- */
  new Chart(document.getElementById('ch-agri-share'), {
    type: 'line',
    data: {
      labels: D.agriShare.years,
      datasets: [
        { label: 'سناریوی اصلی', data: D.agriShare.v, borderColor: '#4ade80', backgroundColor: 'rgba(74,222,128,.12)', fill: true, borderWidth: 3, tension: .3, pointRadius: 2 },
        { label: 'سناریوی تهاجمی', data: D.agriShare.vAgg, borderColor: '#fb923c', borderWidth: 2.5, tension: .3, pointRadius: 2 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 1)}٪` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: '٪ صادرات غیرنفتی' } } },
    },
  });
}
