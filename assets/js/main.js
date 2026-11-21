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

  /* --- Tables --- */
  renderTable('tbl-crops', D.tblCrops);
  renderTable('tbl-gh-models-iran', D.tblGhModelsIran);
  renderTable('tbl-world-models', { cols: D.tblWorldModels.cols, rows: D.tblWorldModels.raw.map((r) => r.cells) });
  renderTable('tbl-flagship-mega', D.tblFlagshipMega);
  renderTable('tbl-flagship-micro', D.tblFlagshipMicro);
  renderTable('tbl-prov-plan', D.tblProvPlan);
  renderTable('tbl-financing', D.tblFinancing);
  renderTable('tbl-model-fit', D.tblModelFit);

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
}
