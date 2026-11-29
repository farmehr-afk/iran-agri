/* ============================================================
   ایران · آب و گلخانه — موتور رندر داشبورد + سیستم تم
   ============================================================ */

'use strict';

/* ---------- utils ---------- */
const fmt = (n, d = 0) =>
  Number(n).toLocaleString('fa-IR', { maximumFractionDigits: d, minimumFractionDigits: 0 });

/* ---------- theme system ---------- */
const DATA_ORIGINAL = JSON.parse(JSON.stringify(window.DATA));

const THEMES = {
  dark: {
    text: '#9db0d0',
    grid: 'rgba(36,55,90,.65)',
    map: {}, /* تیره: رنگ‌های اصلی زنده می‌مانند */
    palette: ['#38bdf8', '#2dd4bf', '#4ade80', '#a3e635', '#fde047', '#fb923c', '#f87171', '#a78bfa', '#f472b6', '#60a5fa', '#34d399', '#fbbf24'],
  },
  light: {
    text: '#4e607e',
    grid: 'rgba(213,224,239,.95)',
    map: {
      '#38bdf8': '#0ea5e9', '#2dd4bf': '#0d9488', '#4ade80': '#22c55e', '#a3e635': '#65a30d',
      '#facc15': '#ca8a04', '#fde047': '#ca8a04', '#fb923c': '#ea580c', '#f87171': '#dc2626',
      '#a78bfa': '#7c3aed', '#f472b6': '#db2777', '#fbbf24': '#d97706', '#60a5fa': '#2563eb',
      '#34d399': '#059669', '#94a3b8': '#64748b',
    },
    palette: ['#0ea5e9', '#0d9488', '#22c55e', '#65a30d', '#ca8a04', '#ea580c', '#dc2626', '#7c3aed', '#db2777', '#2563eb', '#059669', '#d97706'],
  },
};

function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}

function recolor(obj, map) {
  if (!map || !Object.keys(map).length) return obj;
  for (const k in obj) {
    const v = obj[k];
    if (typeof v === 'string') { if (map[v]) obj[k] = map[v]; }
    else if (Array.isArray(v)) {
      v.forEach((el, i) => {
        if (typeof el === 'string') { if (map[el]) v[i] = map[el]; }
        else if (el && typeof el === 'object') recolor(el, map);
      });
    } else if (v && typeof v === 'object') recolor(v, map);
  }
  return obj;
}

const col = (c) => (getTheme() === 'light' ? (THEMES.light.map[c] || c) : c);
const palette = () => THEMES[getTheme()].palette;

function updateThemeBtn() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const t = getTheme();
  btn.textContent = t === 'dark' ? '☀️ روز' : '🌙 شب';
  btn.title = t === 'dark' ? 'رفتن به تم روشن' : 'رفتن به تم تیره';
}

function setTheme(t, persist = true) {
  document.documentElement.setAttribute('data-theme', t);
  if (persist) { try { localStorage.setItem('ia-theme', t); } catch (e) { /* ignore */ } }
  updateThemeBtn();
  renderAll();
}

function initTheme() {
  updateThemeBtn();
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.addEventListener('click', () => setTheme(getTheme() === 'dark' ? 'light' : 'dark'));
  /* اگر کاربر انتخابی ذخیره نکرده، تم سیستم را دنبال کن */
  try {
    if (!localStorage.getItem('ia-theme') && window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
        if (!localStorage.getItem('ia-theme')) setTheme(e.matches ? 'light' : 'dark', false);
      });
    }
  } catch (e) { /* ignore */ }
}

/* ---------- quiz / comparator / shock ---------- */
function renderQuiz() {
  const D = window.DATA;
  const box = document.getElementById('quiz-box');
  if (!box) return;
  let idx = 0, score = 0;
  const render = () => {
    if (idx >= D.quizQuestions.length) {
      const rank = score <= 4 ? '🌱 نوچه آب' : score <= 7 ? '💧 آب‌یار' : score <= 10 ? '🌊 آب‌شناس' : '👑 وزیر آبِ تو!';
      box.innerHTML = `
        <div style="text-align:center;padding:10px">
          <div style="font-size:38px;font-weight:900;color:var(--blue)">${fmt(score)}/${fmt(D.quizQuestions.length)}</div>
          <div style="font-size:20px;font-weight:800;color:var(--green);margin:6px 0">${rank}</div>
          <p class="hint">${score >= 9 ? 'تو می‌توانی مدیر آب باشی — شبیه‌ساز بالا منتظر توست!' : 'همه جواب‌ها در همین داشبورد است — بگرد و دوباره امتحان بده!'}</p>
          <button class="theme-btn" id="quiz-retry" type="button">🔄 از اول</button>
          <button class="theme-btn" id="quiz-share" type="button">📋 کپی نتیجه</button>
        </div>`;
      document.getElementById('quiz-retry').onclick = () => { idx = 0; score = 0; render(); };
      document.getElementById('quiz-share').onclick = () => {
        navigator.clipboard?.writeText('تو کوییز «چقدر آب‌شناسی؟» امتیازم شد ' + fmt(score) + ' از ' + fmt(D.quizQuestions.length) + ' — رتبه: ' + rank);
      };
      return;
    }
    const q = D.quizQuestions[idx];
    box.innerHTML = `
      <div style="font-size:12px;color:var(--muted)">سؤال ${fmt(idx + 1)} از ${fmt(D.quizQuestions.length)} · امتیاز: ${fmt(score)}</div>
      <div style="font-weight:700;margin:8px 0">${q.q}</div>
      ${q.o.map((o, i) => `<button class="theme-btn quiz-opt" data-i="${i}" style="display:block;width:100%;text-align:right;margin-bottom:6px">${o}</button>`).join('')}
      <div id="quiz-exp" class="hint"></div>`;
    box.querySelectorAll('.quiz-opt').forEach((b) => b.onclick = () => {
      const ok = +b.dataset.i === q.a;
      if (ok) score++;
      b.style.borderColor = ok ? 'var(--green)' : 'var(--red)';
      document.getElementById('quiz-exp').innerHTML =
        (ok ? '✅ درست! ' : '❌ جواب درست: ' + q.o[q.a] + ' — ') + q.e;
      box.querySelectorAll('.quiz-opt').forEach((x) => (x.disabled = true));
      setTimeout(() => { idx++; render(); }, ok ? 1200 : 2200);
    });
  };
  render();
}

function renderComparator() {
  const D = window.DATA;
  const a = document.getElementById('cmp-a'), b = document.getElementById('cmp-b');
  if (!a || !b) return;
  const names = D.provinces.map((p) => p.n);
  [a, b].forEach((sel, k) => {
    sel.innerHTML = names.map((n) => `<option>${n}</option>`).join('');
    sel.value = names[k === 0 ? 0 : 4];
  });
  const ghMap = Object.fromEntries(D.ghProvinces.map((p) => [p.n.replace(/<[^>]+>/g, ''), p.v]));
  const waterMap = { 'خوزستان': 16.9, 'فارس': 9.7, 'کرمان': 7.9, 'خراسان رضوی': 7.7, 'اصفهان': 5.8 };
  const upd = () => {
    const pa = D.provinces.find((p) => p.n === a.value);
    const pb = D.provinces.find((p) => p.n === b.value);
    const row = (label, va, vb, unit) => `
      <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin-bottom:8px">
        <b style="text-align:left;color:var(--blue)">${va}${unit}</b><span class="hint">${label}</span><b style="color:var(--orange)">${vb}${unit}</b>
      </div>`;
    const gh = (n) => ghMap[n] ? fmt(ghMap[n]) + ' ha' : '—';
    document.getElementById('cmp-result').innerHTML = `
      <div style="display:flex;justify-content:space-between;font-weight:800;margin-bottom:8px">
        <span style="color:var(--blue)">${a.value}</span><span style="color:var(--orange)">${b.value}</span>
      </div>
      ${row('سطح کل زیر کشت', fmt((pa.irr + pa.rain) / 1000, 1) + 'k', fmt((pb.irr + pb.rain) / 1000, 1) + 'k', '')}
      ${row('گلخانه', gh(a.value), gh(b.value), '')}
      ${row('سهم آب کشاورزی', waterMap[a.value] ? fmt(waterMap[a.value], 1) + '٪' : '—', waterMap[b.value] ? fmt(waterMap[b.value], 1) + '٪' : '—', '')}
      <div class="hint">سهم آب فقط برای ۵ استانِ برتر مستند است — بقیه «—»</div>`;
  };
  a.addEventListener('change', upd);
  b.addEventListener('change', upd);
  upd();
}

function initShock() {
  const btn = document.getElementById('shock-btn');
  const out = document.getElementById('shock-out');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = window.DATA.shockFacts[Math.floor(Math.random() * window.DATA.shockFacts.length)];
    out.style.opacity = 0;
    setTimeout(() => { out.textContent = f; out.style.transition = 'opacity .4s'; out.style.opacity = 1; }, 150);
  });
}

/* ---------- crop details accordion ---------- */
function renderCropDetails() {
  const list = window.CROP_DETAILS || [];
  const el = document.getElementById('crop-details-list');
  if (!el || !list.length) return;
  el.innerHTML = list.map((c) => `
    <details class="faq-item crop-detail">
      <summary>${c.icon} ${c.t} <span class="hint" style="display:inline">· ${c.loc} · ${c.h} ساعت</span></summary>
      <div class="phases-grid">
        ${c.phases.map((ph) => `
          <div class="phase-mini">
            <b>${ph.p}</b> <span class="hint">(${ph.h}h)</span>
            <ul>${ph.it.map((i) => `<li>${i}</li>`).join('')}</ul>
          </div>`).join('')}
      </div>
      <div class="crop-exam">🎓 معیار قبولی: <b>${c.exam}</b></div>
    </details>`).join('');
}

/* ---------- year travel slider (خانه) ---------- */
function renderYearTravel() {
  const D = window.DATA;
  const slider = document.getElementById('year-slider');
  const yearEl = document.getElementById('yt-year');
  const statsEl = document.getElementById('yt-stats');
  const barEl = document.getElementById('yt-bar');
  const barVal = document.getElementById('yt-bar-val');
  if (!slider) return;
  const cum = (arr, i) => { let t = 0; for (let k = 0; k <= i; k++) t += arr[k]; return t; };
  const upd = () => {
    const i = +slider.value;
    const y = D.yearlyPlan[i];
    yearEl.textContent = y.y;
    const inv = cum(D.yearlyPlan.map((r) => r.invest), i);
    const tiles = [
      { v: fmt(y.ghCum * 1000), l: 'گلخانه تجمعی (ha)', c: '#4ade80' },
      { v: fmt(y.water, 1), l: 'صرفه‌جویی آب (bcm/سال)', c: '#38bdf8' },
      { v: fmt(inv, 1), l: 'سرمایه تاکنون ($B)', c: '#fb923c' },
      { v: fmt(y.prod, 1), l: 'تولید گلخانه (M t)', c: '#a3e635' },
      { v: fmt(y.agri, 1), l: 'صادرات کشاورزی ($B)', c: '#2dd4bf' },
    ];
    statsEl.innerHTML = tiles.map((t) => `
      <div class="kpi" style="--accent:${t.c};padding:10px 12px">
        <div class="v" style="font-size:20px">${t.v}</div>
        <div class="l">${t.l}</div>
      </div>`).join('');
    const pct = Math.round((y.water / 40) * 100);
    barEl.style.width = Math.min(pct, 100) + '%';
    barVal.textContent = fmt(pct) + '٪';
  };
  slider.addEventListener('input', upd);
  upd();
}

/* ---------- playground (مدیر آب + سفر قطره) ---------- */
function renderPlayground() {
  const D = window.DATA;
  /* journey */
  const jEl = document.getElementById('journey-list');
  if (jEl) jEl.innerHTML = D.journeyStations.map((st, i) => `
    <div class="jstation ${i === D.journeyStations.length - 1 ? 'last' : ''}">
      <div class="jicon">${st.icon}</div>
      <div class="jbody">
        <b>${st.t}</b>
        <p>${st.body}</p>
        <span class="jstat">${st.stat}</span>
      </div>
    </div>`).join('');
  /* scenario builder */
  const wrap = document.getElementById('levers-play');
  if (!wrap) return;
  wrap.innerHTML = D.leverPlay.map((l, i) => `
    <label class="play-lever">
      <input type="checkbox" data-i="${i}" />
      <span><b>${l.n}</b> — <span class="hint">${l.bcm} bcm · ~${l.cost} میلیارد دلار${l.note ? ' · ' + l.note : ''}</span></span>
    </label>`).join('');
  const upd = () => {
    let bcm = 0, cost = 0, ghOn = false, dripNoCtrl = false, anyCtrl = false;
    wrap.querySelectorAll('input:checked').forEach((cb) => {
      const l = D.leverPlay[+cb.dataset.i];
      bcm += l.bcm; cost += l.cost;
      if (l.n.includes('گلخانه')) ghOn = true;
      if (l.n.includes('قطره‌ای')) dripNoCtrl = true;
      if (l.n.includes('کنتور')) anyCtrl = true;
    });
    const pct = Math.min(Math.round((bcm / 40) * 100), 100);
    document.getElementById('play-bar').style.width = pct + '%';
    document.getElementById('play-bar-val').textContent = fmt(bcm, 1) + ' bcm';
    document.getElementById('play-cost').style.width = Math.min(Math.round((cost / 40) * 100), 100) + '%';
    document.getElementById('play-cost-val').textContent = fmt(cost, 1);
    const vEl = document.getElementById('play-verdict');
    let verdict;
    if (bcm === 0) verdict = 'حداقل یک اهرم را انتخاب کن...';
    else if (bcm < 25) verdict = '🔴 بحران ادامه دارد! فقط ' + fmt(bcm, 1) + ' bcm — به ۴۰ نمی‌رسی؛ اهرم‌های بزرگ‌تر (اصلاح الگو، گلخانه) را هم بزن.';
    else if (bcm < 35) verdict = '🟡 مسیر درست است ولی هنوز کافی نیست: ' + fmt(bcm, 1) + ' bcm. یک اهرم بزرگ دیگر اضافه کن.';
    else if (bcm <= 45) verdict = '🟢 آفرین! ' + fmt(bcm, 1) + ' bcm — برنامه‌ات بحران را مهار می‌کند. بودجه ' + fmt(cost, 1) + ' میلیارد دلار.' + (ghOn ? ' + ' + fmt(Math.round((D.leverPlay[2].bcm / 5) * 600)) + ' شغل مستقیم از گلخانه.' : '');
    else verdict = '🚀 فراتر از هدف! ' + fmt(bcm, 1) + ' bcm — سناریوی تهاجمی خودِ توست. فقط چک کن بودجه و اجتماعی‌پذیری‌اش...';
    if (dripNoCtrl && !anyCtrl) verdict += ' ⚠️ و یادت نرفت: قطره‌ای بدون کنترل چاه = اثر جهش!';
    vEl.innerHTML = verdict;
    vEl.style.borderColor = bcm >= 35 ? 'color-mix(in srgb, var(--green) 40%, transparent)' : bcm >= 25 ? 'color-mix(in srgb, var(--yellow) 40%, transparent)' : 'color-mix(in srgb, var(--red) 40%, transparent)';
  };
  wrap.addEventListener('change', upd);
  upd();
}

/* ---------- iran interactive map (خانه) ---------- */
function renderIranMap() {
  const svg = document.getElementById('iran-map');
  const info = document.getElementById('map-info');
  if (!svg || !window.DATA.iranMap) return;
  const stressColor = (s) => (s >= 5 ? '#f87171' : s >= 4 ? '#facc15' : '#4ade80');
  const radius = (gh) => 1.8 + Math.log2(gh / 200 + 1) * 1.6;
  const NS = 'http://www.w3.org/2000/svg';
  window.DATA.iranMap.forEach((p) => {
    const g = document.createElementNS(NS, 'g');
    const r = radius(p.gh);
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', p.g[0]); c.setAttribute('cy', p.g[1]);
    c.setAttribute('r', r);
    c.setAttribute('fill', stressColor(p.stress));
    c.setAttribute('fill-opacity', '0.45');
    c.setAttribute('stroke', stressColor(p.stress));
    c.setAttribute('stroke-width', '0.5');
    c.style.cursor = 'pointer';
    const label = document.createElementNS(NS, 'text');
    label.setAttribute('x', p.g[0]); label.setAttribute('y', p.g[1] + r + 2.2);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('font-size', '2.1');
    label.setAttribute('fill', '#9fb0cc');
    label.textContent = p.n;
    const title = document.createElementNS(NS, 'title');
    title.textContent = p.n + ' — گلخانه ' + fmt(p.gh) + ' ha';
    g.appendChild(c); g.appendChild(label); g.appendChild(title);
    g.addEventListener('click', () => {
      svg.querySelectorAll('circle').forEach((x) => x.setAttribute('stroke-width', '0.5'));
      c.setAttribute('stroke-width', '1');
      info.innerHTML = `<b>${p.icon || ''}${p.n}</b> — ${p.zone}<br />
        <span class="hint">گلخانه: <b>${fmt(p.gh)} ha</b> · تنش آبی: <b>${fmt(p.stress)}/۵</b> · کشت شاخص: ${p.tag}</span><br />
        <span style="font-size:12.5px;color:var(--muted)">${p.note}</span>`;
    });
    g.addEventListener('mouseenter', () => { c.setAttribute('fill-opacity', '0.7'); });
    g.addEventListener('mouseleave', () => { c.setAttribute('fill-opacity', '0.45'); });
    svg.appendChild(g);
  });
}

/* ---------- quick nav (خانه) ---------- */
function renderQuickNav() {
  const el = document.getElementById('quick-nav');
  if (!el) return;
  el.innerHTML = window.DATA.quickNav.map((q) => `
    <a href="#/${q.sec}" data-sec="${q.sec}" class="qcard">
      <span class="qicon">${q.icon}</span>
      <span class="qtitle">${q.t}</span>
      <span class="qdesc">${q.d}</span>
    </a>`).join('');
}

/* ---------- scroll to top ---------- */
function initToTop() {
  const btn = document.getElementById('to-top');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
}

/* ---------- render helpers ---------- */
function renderKpis(elId, kpis) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.innerHTML = kpis.map((k) => `
    <div class="kpi" style="--accent:${k.color || '#38bdf8'}">
      <div class="v">${k.v} <small>${k.u || ''}</small></div>
      <div class="l">${k.l}</div>
      ${k.src ? `<div class="src">منبع: ${k.src}</div>` : ''}
    </div>`).join('');
}

function renderTable(elId, { cols, rows }) {
  const el = document.getElementById(elId);
  if (!el) return;
  const head = `<thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>`;
  const body = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  el.innerHTML = head + body;
}

/* ============================================================
   RENDER ALL — با هر تغییر تم از نو اجرا می‌شود
   ============================================================ */
function renderAll() {
  /* رنگ‌ها را با تم جدید بازترکیب کن */
  const restored = JSON.parse(JSON.stringify(DATA_ORIGINAL));
  recolor(restored, THEMES[getTheme()].map);
  window.DATA = restored;
  const D = window.DATA;

  /* Chart defaults per theme */
  const T = THEMES[getTheme()];
  Chart.defaults.font.family = '"Vazirmatn", "Segoe UI", Tahoma, sans-serif';
  Chart.defaults.font.size = 12;
  Chart.defaults.color = T.text;
  Chart.defaults.borderColor = T.grid;

  /* چارت‌های قبلی را نابود کن */
  Object.values(Chart.instances).forEach((c) => c.destroy());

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
  renderKpis('kpi-global-farm', D.kpiGlobalFarm);
  renderKpis('kpi-census', D.kpiCensus);
  renderKpis('kpi-roi', D.kpiRoi);
  renderKpis('kpi-capacity', D.kpiCapacity);
  renderKpis('kpi-urmia', D.kpiUrmia);
  renderKpis('kpi-dev-models', D.kpiDevModels);
  renderKpis('kpi-training', D.kpiTraining);
  renderKpis('kpi-water-market', D.kpiWaterMarket);
  renderTable('tbl-water-steps', D.tblWaterMarketSteps);
  renderTable('tbl-water-pilot', D.tblWaterMarketPilot);
  renderTable('tbl-water-risks', D.tblWaterMarketRisks);
  renderKpis('kpi-sukuk', D.kpiSukuk);
  renderKpis('kpi-feeding', D.kpiFeeding);
  renderTable('tbl-feeding', D.tblFeeding);
  renderTable('tbl-feeding-strategy', D.tblFeedingStrategy);
  renderKpis('kpi-transformation', D.kpiTransformation);
  renderTable('tbl-transformations', D.tblTransformations);
  renderTable('tbl-principles', D.tblPrinciples);
  document.getElementById('synthesis-layers').innerHTML = D.synthesisLayers.map((l) => `
    <div class="phase p${l.badge.slice(-1)}">
      <div class="ph-head">
        <span class="badge">${l.badge}</span>
        <span class="ph-title">${l.t}</span>
      </div>
      <ul>${l.items.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('');
  renderTable('tbl-sukuk-flow', D.tblSukukFlow);
  renderTable('tbl-sukuk-legal', D.tblSukukLegal);
  renderTable('tbl-sukuk-risks', D.tblSukukRisks);
  document.getElementById('sukuk-pilot').innerHTML = D.sukukPilot.map((p) => `
    <div class="phase p2">
      <div class="ph-head">
        <span class="badge">${p.badge}</span>
        <span class="ph-title">${p.t}</span>
      </div>
      <ul>${p.it.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('');
  renderKpis('kpi-zones', D.kpiZones);
  renderTable('tbl-no-cultivate', D.tblNoCultivate);
  renderTable('tbl-gh-nogo', D.tblGhNoGo);
  renderTable('tbl-institutions', D.tblInstitutions);
  renderTable('tbl-universities', D.tblUniversities);
  renderTable('tbl-training-levels', D.tblTrainingLevels);
  renderTable('tbl-training-tracks', D.tblTrainingTracks);
  renderTable('tbl-training-delivery', D.tblTrainingDelivery);
  renderTable('tbl-crop-curricula', D.tblCropCurricula);
  renderKpis('kpi-waste-files', D.kpiWasteFiles);
  renderKpis('kpi-doctor', D.kpiDoctorPlant);
  renderTable('tbl-doctor-arch', D.tblDoctorArch);
  document.getElementById('doctor-phases').innerHTML = D.tblDoctorPhases.map((p) => `
    <div class="phase p1">
      <div class="ph-head">
        <span class="badge">${p.badge}</span>
        <span class="ph-title">${p.title}</span>
      </div>
      <ul>${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('');
  renderTable('tbl-doctor-risks', D.tblDoctorRisks);
  renderKpis('kpi-food-sec', D.kpiFoodSec);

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
  renderTable('tbl-global-farm', D.tblGlobalFarm);
  renderTable('tbl-archetypes', D.tblArchetypes);
  renderTable('tbl-dev-models', D.tblDevModels);
  renderTable('tbl-inflation-impact', D.tblInflationImpact);
  renderTable('tbl-census-iran', D.tblCensusIran);
  renderTable('tbl-tech-iran', D.tblTechIran);
  renderTable('tbl-roi-assumptions', D.tblRoiAssumptions);
  renderTable('tbl-crop-portfolio', D.tblCropPortfolio);
  renderTable('tbl-verdicts', D.tblVerdicts);
  renderTable('tbl-urmia-story', D.tblUrmiaStory);
  renderTable('tbl-solar-vs-apple', D.tblSolarVsApple);
  renderTable('tbl-waste-files', D.tblWasteFiles);
  renderTable('tbl-staples', D.tblStaples);
  renderTable('tbl-methodology', { cols: ['قاعده', 'شرح'], rows: D.methodology.rules });

  document.getElementById('faq-list').innerHTML = D.faqs.map((f) => `
    <details class="faq-item">
      <summary>❓ ${f.q}</summary>
      <div class="faq-a">${f.a}</div>
      ${f.fun ? `<div class="faq-fun">😄 ${f.fun}</div>` : ''}
    </details>`).join('');

  document.getElementById('capacity-phases').innerHTML = D.capacityPhases.map((p) => `
    <div class="phase p2">
      <div class="ph-head">
        <span class="badge">${p.badge}</span>
        <span class="ph-title">${p.title}</span>
        <span class="ph-meta"><span>⏱ ${p.years}</span><span>💧 ${p.water}</span><span>💵 ${p.capex}</span></span>
      </div>
      <ul>${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('');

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

  /* --- filtered tables --- */
  applyWorldFilter();
  applyProvFilter();

  /* --- card groups --- */
  document.getElementById('scen-grid').innerHTML = D.scenarios.map((s) => `
    <div class="scen ${s.opt ? 'opt' : ''}">
      <h4>${s.title}</h4>
      <div class="big" style="color:${s.color}">${s.big}</div>
      <p>${s.desc}</p>
    </div>`).join('');

  document.getElementById('phases-list').innerHTML = D.phases.map((p) => `
    <div class="phase ${p.cls}">
      <div class="ph-head">
        <span class="badge">${p.badge}</span>
        <span class="ph-title">${p.title}</span>
        <span class="ph-meta"><span>⏱ ${p.years}</span><span>💧 هدف: ${p.water}</span><span>💵 سرمایه: ${p.capex}</span></span>
      </div>
      <ul>${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('');

  document.getElementById('model-cards').innerHTML = D.modelCards.map((m) => `
    <div class="card">
      <h3>${m.icon} ${m.title}</h3>
      <p class="hint">${m.from}</p>
      <p style="font-size:13.5px;color:var(--muted)">${m.body}</p>
    </div>`).join('');

  document.getElementById('strategy-cards').innerHTML = D.strategyCards.map((m) => `
    <div class="card">
      <h3>${m.icon} ${m.title}</h3>
      <p style="font-size:13.5px;color:var(--muted)">${m.body}</p>
    </div>`).join('');

  document.getElementById('export-scen-cards').innerHTML = D.exportScenCards.map((s) => `
    <div class="scen ${s.opt ? 'opt' : ''}">
      <h4>${s.title}</h4>
      <div class="big" style="color:${s.color}">${s.big}</div>
      <p>${s.desc}</p>
    </div>`).join('');

  document.getElementById('src-list').innerHTML = D.sources.map((s) => `<li>${s}</li>`).join('');

  renderCropDetails();
  renderYearTravel();
  renderIranMap();
  renderPlayground();
  renderQuiz();
  renderComparator();
  initShock();
  renderQuickNav();
  renderIdeas();
  buildCharts(D);
  renderRelated();
  document.querySelectorAll('canvas').forEach((cv) => {
    const card = cv.closest('.card');
    const h = card && card.querySelector('h3');
    if (h) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', h.textContent.trim()); }
  });
}

/* ---------- ideas lab ---------- */
let ideaFilter = 'همه';

function renderIdeas() {
  const D = window.DATA;
  const impactStars = (n) => '▲'.repeat(n) + '<span style="opacity:.25">' + '▲'.repeat(5 - n) + '</span>';
  const feasDots = (n) => '●'.repeat(n) + '<span style="opacity:.25">' + '●'.repeat(5 - n) + '</span>';

  /* filter chips — یک‌بار می‌سازیم */
  const chips = document.getElementById('idea-filters');
  if (chips && !chips.dataset.built) {
    chips.dataset.built = '1';
    chips.innerHTML = D.ideaCats.map((c) =>
      `<button type="button" class="theme-btn idea-chip" data-cat="${c}" style="${c === 'همه' ? 'border-color:var(--blue);color:var(--blue)' : ''}">${c}</button>`).join('');
    chips.querySelectorAll('.idea-chip').forEach((b) => b.addEventListener('click', () => {
      ideaFilter = b.dataset.cat;
      chips.querySelectorAll('.idea-chip').forEach((x) => { x.style.borderColor = ''; x.style.color = ''; });
      b.style.borderColor = 'var(--blue)'; b.style.color = 'var(--blue)';
      renderIdeas();
    }));
  }

  const el = document.getElementById('idea-cards');
  if (!el) return;
  const list = D.ideas.filter((i) => ideaFilter === 'همه' || i.cat === ideaFilter);
  el.innerHTML = list.map((i) => `
    <div class="card">
      <h3>${i.icon} ${i.title}</h3>
      <p class="hint">${i.cat} · افق: ${i.horizon}</p>
      <p style="font-size:13px;color:var(--muted)">${i.body}</p>
      <p style="font-size:12px;margin:8px 0 0;color:var(--text)">
        اثر: <b style="color:var(--green)">${impactStars(i.impact)}</b>
        &nbsp;·&nbsp; شدنی: <b style="color:var(--blue)">${feasDots(i.feas)}</b>
      </p>
    </div>`).join('');
}

/* ---------- filters (یک‌بار نصب می‌شوند) ---------- */
function normFa(s) {
  return String(s)
    .replace(/[\u064A]/g, 'ی').replace(/[\u0643]/g, 'ک')
    .replace(/[\u200c]/g, ' ')
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .trim();
}
function applyWorldFilter() {
  const D = window.DATA;
  const qEl = document.getElementById('flt-models');
  const tierEl = document.getElementById('flt-tier');
  if (!qEl || !tierEl) return;
  const q = normFa(qEl.value);
  const tier = tierEl.value;
  const rows = D.tblWorldModels.raw.filter((r) =>
    (tier === 'all' || r.tier === tier) &&
    (!q || normFa(r.search).includes(q)));
  renderTable('tbl-world-models', { cols: D.tblWorldModels.cols, rows: rows.map((r) => r.cells) });
}

function applyProvFilter() {
  const D = window.DATA;
  const qEl = document.getElementById('flt-prov');
  if (!qEl) return;
  const q = normFa(qEl.value);
  const rows = D.tblProvCrops.rows.filter((r) => !q || r.some((c) => normFa(c).includes(q)));
  renderTable('tbl-prov-crops', { cols: D.tblProvCrops.cols, rows });
}

/* ============================================================
   CHARTS
   ============================================================ */
function buildCharts(D) {
  /* 1 — provinces cultivated area */
  new Chart(document.getElementById('ch-provinces'), {
    type: 'bar',
    data: {
      labels: D.provinces.map((p) => p.n),
      datasets: [
        { label: 'آبی', data: D.provinces.map((p) => p.irr), backgroundColor: col('#38bdf8'), stack: 's', borderRadius: 4 },
        { label: 'دیم', data: D.provinces.map((p) => p.rain), backgroundColor: col('#facc15'), stack: 's', borderRadius: 4 },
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

  /* 2 — water split donut */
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

  /* 3 — greenhouse growth */
  new Chart(document.getElementById('ch-gh-growth'), {
    type: 'line',
    data: {
      labels: D.ghGrowth.map((g) => g.y),
      datasets: [{
        label: 'سطح گلخانه‌ای',
        data: D.ghGrowth.map((g) => g.v),
        borderColor: col('#4ade80'), backgroundColor: getTheme() === 'light' ? 'rgba(34,197,94,.12)' : 'rgba(74,222,128,.15)',
        fill: true, tension: .35, pointRadius: 5, pointBackgroundColor: col('#4ade80'),
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.y)} هکتار` } } },
      scales: { y: { title: { display: true, text: 'هکتار' }, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* 4 — greenhouse provinces */
  new Chart(document.getElementById('ch-gh-provinces'), {
    type: 'bar',
    data: {
      labels: D.ghProvinces.map((p) => p.n),
      datasets: [{ label: 'هکتار', data: D.ghProvinces.map((p) => p.v), backgroundColor: col('#2dd4bf'), borderRadius: 6 }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} هکتار` } } },
      scales: { x: { title: { display: true, text: 'هکتار' }, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* 5 — greenhouse crops donut */
  new Chart(document.getElementById('ch-gh-crops'), {
    type: 'doughnut',
    data: {
      labels: D.ghCrops.map((c) => c.n),
      datasets: [{ data: D.ghCrops.map((c) => c.v), backgroundColor: D.ghCrops.map((c) => c.c), borderWidth: 0 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '55%',
      plugins: { tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt(c.parsed, 1)}٪` } }, legend: { position: 'bottom' } },
    },
  });

  /* 6 — greenhouse cost bar */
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

  /* 7 — world clusters (log scale) */
  new Chart(document.getElementById('ch-world-clusters'), {
    type: 'bar',
    data: {
      labels: D.worldClusters.map((c) => c.n),
      datasets: [{
        label: 'هکتار', data: D.worldClusters.map((c) => c.v),
        backgroundColor: D.worldClusters.map((c) => c.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} هکتار` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'هکتار (لگاریتمی)' } } },
    },
  });

  /* 8 — levers */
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

  /* 9 — province-group reduction */
  new Chart(document.getElementById('ch-prov-reduction'), {
    type: 'bar',
    data: {
      labels: D.provReduction.map((p) => p.n),
      datasets: [
        { label: 'اهرم‌های کشاورزی (صرفه‌جویی واقعی)', data: D.provReduction.map((p) => p.agri), backgroundColor: col('#2dd4bf'), stack: 's', borderRadius: 4 },
        { label: 'استراحت زمین/اصلاح الگو', data: D.provReduction.map((p) => p.retire), backgroundColor: col('#fb923c'), stack: 's', borderRadius: 4 },
        { label: 'بازچرخانی/پساب', data: D.provReduction.map((p) => p.reuse), backgroundColor: col('#38bdf8'), stack: 's', borderRadius: 4 },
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

  /* 10 — investment breakdown */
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

  /* 11 — cost per m3 */
  new Chart(document.getElementById('ch-cost-per-m3'), {
    type: 'bar',
    data: {
      labels: D.costPerM3.map((c) => c.n),
      datasets: [{
        label: 'دلار بر مترمکعب', data: D.costPerM3.map((c) => [c.lo, c.hi]),
        backgroundColor: 'rgba(56,189,248,.25)', borderColor: col('#38bdf8'), borderWidth: 2, borderSkipped: false, borderRadius: 5,
      },
      {
        label: 'میانه', data: D.costPerM3.map((c) => (c.lo + c.hi) / 2),
        backgroundColor: col('#38bdf8'), borderRadius: 4,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 2)} $/m³` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'دلار بر مترمکعب' } } },
    },
  });

  /* 12 — yearly plan combo */
  const yp = D.yearlyPlan;
  const phaseBg = yp.map((r) => (r.phase === 1 ? col('#38bdf8') : r.phase === 2 ? col('#4ade80') : col('#fb923c')));
  new Chart(document.getElementById('ch-yearly'), {
    type: 'bar',
    data: {
      labels: yp.map((r) => r.y),
      datasets: [
        { type: 'bar', label: 'سرمایه سال ($B)', data: yp.map((r) => r.invest), backgroundColor: phaseBg, borderRadius: 4, yAxisID: 'y2', order: 2 },
        { type: 'line', label: 'گلخانه تجمعی (هزار ha)', data: yp.map((r) => r.ghCum), borderColor: col('#4ade80'), backgroundColor: col('#4ade80'), tension: .3, pointRadius: 3, yAxisID: 'y1', order: 1 },
        { type: 'line', label: 'صرفه‌جویی آب (bcm/سال)', data: yp.map((r) => r.water), borderColor: col('#2dd4bf'), backgroundColor: col('#2dd4bf'), tension: .3, pointRadius: 3, yAxisID: 'y1', order: 1 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { position: 'top' } },
      scales: {
        x: { ticks: { maxRotation: 60, minRotation: 45 } },
        y1: { position: 'right', title: { display: true, text: 'هزار ha / bcm' }, grid: { drawOnChartArea: false } },
        y2: { position: 'left', beginAtZero: true, title: { display: true, text: 'میلیارد دلار' } },
      },
    },
  });

  /* 13 — export scenarios annual */
  const ES = D.exportSeries;
  new Chart(document.getElementById('ch-export-scen'), {
    type: 'line',
    data: {
      labels: ES.years,
      datasets: [
        { label: 'سناریو ۱ محافظه‌کار', data: ES.s1, borderColor: col('#38bdf8'), backgroundColor: col('#38bdf8'), tension: .3, pointRadius: 2 },
        { label: 'سناریو ۲ اصلی', data: ES.s2, borderColor: col('#4ade80'), backgroundColor: col('#4ade80'), borderWidth: 3, tension: .3, pointRadius: 2 },
        { label: 'سناریو ۳ تهاجمی', data: ES.s3, borderColor: col('#fb923c'), backgroundColor: col('#fb923c'), tension: .3, pointRadius: 2 },
        { label: `درآمد نفتی میانگین (${fmt(ES.oilAvg)} $B)`, data: ES.years.map(() => ES.oilAvg), borderColor: col('#a78bfa'), borderDash: [7, 5], borderWidth: 2.5, pointRadius: 0, fill: false },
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

  /* 14 — export cumulative */
  new Chart(document.getElementById('ch-export-cum'), {
    type: 'line',
    data: {
      labels: ES.years,
      datasets: [
        { label: 'تجمعی سناریو ۱', data: ES.cum1, borderColor: col('#38bdf8'), tension: .3, pointRadius: 2 },
        { label: 'تجمعی سناریو ۲', data: ES.cum2, borderColor: col('#4ade80'), borderWidth: 3, tension: .3, pointRadius: 2 },
        { label: 'تجمعی سناریو ۳', data: ES.cum3, borderColor: col('#fb923c'), tension: .3, pointRadius: 2 },
        { label: 'تجمعی نفت (همان دوره)', data: ES.oilCum, borderColor: col('#a78bfa'), borderDash: [7, 5], borderWidth: 2.5, pointRadius: 0 },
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

  /* 15 — basket today */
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

  /* 16 — today vs target 1420 */
  new Chart(document.getElementById('ch-basket-target'), {
    type: 'bar',
    data: {
      labels: D.basketTarget.map((b) => b.n),
      datasets: [
        { label: 'امروز (۱۴۰۳)', data: D.basketTarget.map((b) => b.today), backgroundColor: getTheme() === 'light' ? '#94a3b8' : 'rgba(251,146,60,.8)', borderRadius: 5 },
        { label: 'هدف ۱۴۲۰', data: D.basketTarget.map((b) => b.target), backgroundColor: col('#4ade80'), borderRadius: 5 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 1)} $B` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'میلیارد دلار' } } },
    },
  });

  /* 17 — basket evolution (stacked) */
  const BE = D.basketEvolution;
  new Chart(document.getElementById('ch-basket-evolution'), {
    type: 'bar',
    data: {
      labels: BE.years,
      datasets: [
        { label: 'نفت', data: BE.oil, backgroundColor: col('#fb923c'), stack: 's' },
        { label: 'پتروشیمی', data: BE.petchem, backgroundColor: col('#a78bfa'), stack: 's' },
        { label: 'معادن/فولاد/مس', data: BE.mining, backgroundColor: col('#f87171'), stack: 's' },
        { label: 'گاز/برق', data: BE.gasElec, backgroundColor: col('#38bdf8'), stack: 's' },
        { label: 'کشاورزی', data: BE.agri, backgroundColor: col('#4ade80'), stack: 's' },
        { label: 'سایر غیرنفتی', data: BE.other, backgroundColor: col('#94a3b8'), stack: 's' },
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

  /* 18 — jobs per billion */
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

  /* 19 — agri share of non-oil */
  new Chart(document.getElementById('ch-agri-share'), {
    type: 'line',
    data: {
      labels: D.agriShare.years,
      datasets: [
        { label: 'سناریوی اصلی', data: D.agriShare.v, borderColor: col('#4ade80'), backgroundColor: getTheme() === 'light' ? 'rgba(34,197,94,.12)' : 'rgba(74,222,128,.12)', fill: true, borderWidth: 3, tension: .3, pointRadius: 2 },
        { label: 'سناریوی تهاجمی', data: D.agriShare.vAgg, borderColor: col('#fb923c'), borderWidth: 2.5, tension: .3, pointRadius: 2 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y, 1)}٪` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: '٪ صادرات غیرنفتی' } } },
    },
  });

  /* 20 — farm size */
  new Chart(document.getElementById('ch-farm-size'), {
    type: 'bar',
    data: {
      labels: D.farmSize.map((f) => f.n),
      datasets: [{
        label: 'هکتار', data: D.farmSize.map((f) => f.v),
        backgroundColor: D.farmSize.map((f) => f.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} هکتار` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'هکتار (لگاریتمی)' } } },
    },
  });

  /* 21 — productivity per worker */
  new Chart(document.getElementById('ch-prod-worker'), {
    type: 'bar',
    data: {
      labels: D.prodPerWorker.map((p) => p.n),
      datasets: [{
        label: 'هزار دلار / کارگر', data: D.prodPerWorker.map((p) => p.v),
        backgroundColor: D.prodPerWorker.map((p) => p.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} هزار دلار` } } },
      scales: { x: { beginAtZero: true, ticks: { callback: (v) => fmt(v) } } },
    },
  });

  /* 22 — farmer age */
  new Chart(document.getElementById('ch-farmer-age'), {
    type: 'bar',
    data: {
      labels: D.farmerAge.map((f) => f.n),
      datasets: [{
        label: 'سال', data: D.farmerAge.map((f) => f.v),
        backgroundColor: D.farmerAge.map((f) => f.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} سال` } } },
      scales: { x: { min: 40, max: 72, title: { display: true, text: 'میانگین سن (سال)' } } },
    },
  });

  /* 23 — tech adoption */
  new Chart(document.getElementById('ch-tech'), {
    type: 'bar',
    data: {
      labels: D.techAdoption.map((t) => t.n),
      datasets: [{
        label: '٪ مزارع/سطح', data: D.techAdoption.map((t) => t.v),
        backgroundColor: D.techAdoption.map((t) => t.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)}٪` } } },
      scales: { x: { beginAtZero: true, max: 100, title: { display: true, text: 'درصد' } } },
    },
  });

  /* 24 — census holdings trend */
  new Chart(document.getElementById('ch-census'), {
    type: 'bar',
    data: {
      labels: ['۱۳۹۳ (۲۰۱۴)', '۱۴۰۳ (۲۰۲۴–۲۵)'],
      datasets: [{
        label: 'میلیون بهره‌بردار', data: [4.04, 4.29],
        backgroundColor: [col('#38bdf8'), col('#4ade80')], borderRadius: 8,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.y, 2)} میلیون` } } },
      scales: { y: { min: 3.8, max: 4.5, title: { display: true, text: 'میلیون بهره‌بردار' } } },
    },
  });

  /* 25 — farmer literacy comparison */
  const literacy = [
    { n: 'هلند/آلمان/آمریکا/کره', v: 99, c: col('#a78bfa') },
    { n: 'ترکیه', v: 96, c: col('#facc15') },
    { n: 'چین (روستایی)', v: 95, c: col('#f87171') },
    { n: '<b>ایران — کشاورزان (سرشماری)</b>', v: 77, c: col('#4ade80') },
  ];
  new Chart(document.getElementById('ch-literacy'), {
    type: 'bar',
    data: {
      labels: literacy.map((l) => l.n),
      datasets: [{
        label: '٪ سواد', data: literacy.map((l) => l.v),
        backgroundColor: literacy.map((l) => l.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)}٪` } } },
      scales: { x: { min: 60, max: 100, title: { display: true, text: 'درصد باسوادی' } } },
    },
  });

  /* 26 — ROI breakeven (تجمعی محاسبه پویا) */
  const R = D.roiSeries;
  const cum = (arr) => { let s = 0; return arr.map((v) => (s += v)); };
  const cumCost = cum(R.years.map((_, i) => R.capex[i] + R.om[i]));
  const cumBenefits = cum(R.benefits);
  new Chart(document.getElementById('ch-roi-breakeven'), {
    type: 'line',
    data: {
      labels: R.years,
      datasets: [
        { label: 'هزینه تجمعی (سرمایه + بهره‌برداری)', data: cumCost, borderColor: col('#f87171'), backgroundColor: getTheme() === 'light' ? 'rgba(220,38,38,.08)' : 'rgba(248,113,113,.10)', fill: true, borderWidth: 3, tension: .3, pointRadius: 2 },
        { label: 'فایده تجمعی (صادرات افزایشی + آب + واردات)', data: cumBenefits, borderColor: col('#4ade80'), borderWidth: 3, tension: .3, pointRadius: 2 },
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

  /* 27 — ROI net cash flow */
  const net = R.years.map((_, i) => +(R.benefits[i] - R.capex[i] - R.om[i]).toFixed(2));
  new Chart(document.getElementById('ch-roi-cashflow'), {
    type: 'bar',
    data: {
      labels: R.years,
      datasets: [{
        label: 'جریان نقدی خالص ($B)', data: net,
        backgroundColor: net.map((v) => (v >= 0 ? col('#4ade80') : col('#f87171'))), borderRadius: 4,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.y, 2)} میلیارد دلار` } } },
      scales: { y: { title: { display: true, text: 'میلیارد دلار' } } },
    },
  });

  /* 28 — ROI sensitivity */
  new Chart(document.getElementById('ch-roi-sensitivity'), {
    type: 'bar',
    data: {
      labels: D.roiSensitivity.map((s) => s.n),
      datasets: [{
        label: 'نسبت فایده/هزینه تا ۱۴۳۰', data: D.roiSensitivity.map((s) => s.v),
        backgroundColor: D.roiSensitivity.map((s) => s.c), borderRadius: 6,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 2)}×` } } },
      scales: { x: { beginAtZero: true, title: { display: true, text: 'B/C ratio' }, ticks: { callback: (v) => fmt(v, 1) } } },
    },
  });

  /* 29 — ecological capacity zones */
  const EC = D.ecoCapacity;
  new Chart(document.getElementById('ch-eco-capacity'), {
    type: 'bar',
    data: {
      labels: EC.map((z) => z.n),
      datasets: [{
        label: 'هزار هکتار', data: EC.map((z) => z.v),
        backgroundColor: EC.map((z, i) => (i === EC.length - 1 ? col('#4ade80') : z.c)), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} هزار هکتار` } } },
      scales: { x: { beginAtZero: true, title: { display: true, text: 'هزار هکتار (سقف)' } } },
    },
  });

  /* 30 — jobs per hectare */
  new Chart(document.getElementById('ch-jobs-ha'), {
    type: 'bar',
    data: {
      labels: D.jobsPerHa.map((j) => j.n),
      datasets: [{
        label: 'نفر در هکتار', data: D.jobsPerHa.map((j) => j.v),
        backgroundColor: D.jobsPerHa.map((j) => j.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 2)} نفر/هکتار` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'نفر/هکتار (لگاریتمی)' } } },
    },
  });

  /* 31 — GHI regions */
  new Chart(document.getElementById('ch-ghi'), {
    type: 'bar',
    data: {
      labels: D.ghiRegions.map((g) => g.n),
      datasets: [{
        label: 'kWh/m² در روز', data: D.ghiRegions.map((g) => g.v),
        backgroundColor: D.ghiRegions.map((g) => g.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} kWh/m² در روز` } } },
      scales: { x: { min: 4, max: 6.5, title: { display: true, text: 'kWh/m² در روز' } } },
    },
  });

  /* 35 — agri exports champions */
  new Chart(document.getElementById('ch-agri-exports'), {
    type: 'bar',
    data: {
      labels: D.agriExports.map((c) => c.n),
      datasets: [{
        label: 'میلیارد دلار', data: D.agriExports.map((c) => c.v),
        backgroundColor: D.agriExports.map((c) => c.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} میلیارد دلار` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'میلیارد دلار (لگاریتمی)' } } },
    },
  });

  /* 36 — growth speed comparison */
  new Chart(document.getElementById('ch-growth-speed'), {
    type: 'bar',
    data: {
      labels: D.growthSpeed.map((g) => g.n),
      datasets: [{
        label: 'هکتار در سال', data: D.growthSpeed.map((g) => g.v),
        backgroundColor: D.growthSpeed.map((g) => g.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} هکتار در سال` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'هکتار/سال (لگاریتمی)' } } },
    },
  });

  /* 37 — Iran inflation trend */
  new Chart(document.getElementById('ch-inflation'), {
    type: 'bar',
    data: {
      labels: D.inflationTrend.years,
      datasets: [{
        label: '٪ تورم سالانه', data: D.inflationTrend.v,
        backgroundColor: D.inflationTrend.v.map((v) => (v > 45 ? col('#f87171') : col('#facc15'))), borderRadius: 5,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.y, 1)}٪` } } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'درصد تورم سالانه' } } },
    },
  });

  /* 38 — heating cost by zone */
  new Chart(document.getElementById('ch-heating'), {
    type: 'bar',
    data: {
      labels: D.chHeatingCost.map((c) => c.n),
      datasets: [{
        label: 'میلیون تومان/ha/سال (برآورد)', data: D.chHeatingCost.map((c) => c.v),
        backgroundColor: D.chHeatingCost.map((c) => c.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x)} میلیون تومان` } } },
      scales: { x: { beginAtZero: true, title: { display: true, text: 'هزینه گرمایش زمستانه (برآورد)' } } },
    },
  });

  /* 39 — feeding 100M: greenhouse area per crop */
  new Chart(document.getElementById('ch-feeding'), {
    type: 'bar',
    data: {
      labels: D.feedingChart.map((f) => f.n),
      datasets: [{
        label: 'هزار ha', data: D.feedingChart.map((f) => f.v),
        backgroundColor: D.feedingChart.map((f) => f.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 2)} هزار هکتار` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'هزار هکتار (لگاریتمی)' } } },
    },
  });

  /* 32 — water per ha: apple vs solar */
  new Chart(document.getElementById('ch-urmia-water'), {
    type: 'bar',
    data: {
      labels: ['باغ سیب', 'نیروگاه خورشیدی'],
      datasets: [{
        label: 'هزار m³ آب در سال', data: [10, 0.1],
        backgroundColor: [col('#f87171'), col('#4ade80')], borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} هزار m³` } } },
      scales: { x: { type: 'logarithmic', title: { display: true, text: 'هزار m³/ha (لگاریتمی)' } } },
    },
  });

  /* 33 — self-sufficiency now vs smart target */
  const SS = D.selfSuffChart;
  new Chart(document.getElementById('ch-self-suff'), {
    type: 'bar',
    data: {
      labels: SS.labels,
      datasets: [
        { label: 'خودکفایی فعلی', data: SS.now, backgroundColor: getTheme() === 'light' ? '#94a3b8' : 'rgba(148,163,184,.85)', borderRadius: 5 },
        { label: 'هدف هوشمند (+۳ bcm)', data: SS.smart, backgroundColor: col('#4ade80'), borderRadius: 5 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y)}٪` } } },
      scales: { y: { beginAtZero: true, max: 110, title: { display: true, text: 'درصد خودکفایی' }, ticks: { callback: (v) => fmt(v) + '٪' } } },
    },
  });

  /* 34 — water needed for full self-sufficiency */
  const wn = [
    { n: 'گندم', v: 0.75, c: '#4ade80' },
    { n: 'برنج (SRI)', v: 1.35, c: '#2dd4bf' },
    { n: 'شکر (چغندر)', v: 0.75, c: '#a78bfa' },
    { n: 'روغن (کلزا دیم)', v: 0.65, c: '#facc15' },
    { n: 'ذرت/خوراک دام', v: 12, c: '#f87171' },
    { n: '<b>جمع «مطلق»</b>', v: 18, c: '#fb923c' },
    { n: '<b>جمع «هوشمند»</b>', v: 3, c: '#4ade80' },
    { n: 'کسری موجود آب', v: 24, c: '#f87171' },
  ];
  new Chart(document.getElementById('ch-water-need'), {
    type: 'bar',
    data: {
      labels: wn.map((w) => w.n),
      datasets: [{
        label: 'bcm اضافه لازم', data: wn.map((w) => w.v),
        backgroundColor: wn.map((w) => w.c), borderRadius: 5,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.parsed.x, 1)} bcm` } } },
      scales: { x: { beginAtZero: true, title: { display: true, text: 'میلیارد مترمکعب در سال' } } },
    },
  });
}

/* ---------- related links (مِش داخلی سئو) ---------- */
function renderRelated() {
  const D = window.DATA;
  document.querySelectorAll('.page-section').forEach((sec) => {
    const rel = D.relatedMap[sec.id];
    if (!rel) return;
    sec.querySelector('.related')?.remove();
    const div = document.createElement('div');
    div.className = 'related';
    div.innerHTML = '<b>مطالب مرتبط:</b> ' + rel.map((r) =>
      `<a href="#/${r}" data-sec="${r}">${SECTION_TITLES[r] || r}</a>`).join(' · ');
    sec.appendChild(div);
  });
}

/* ============================================================
   ROUTER — ناوبری درختی (یک سکشن در هر لحظه) + Back/Forward
   ============================================================ */
const SECTION_TITLES = {
  zones: 'نقشه منع کشت و بازیگران',
  'feeding-100m': 'تغذیه ۱۰۰ میلیون نفر',
  'crop-curricula': 'مفاد آموزشی تک‌محصولی',
  'dev-models': 'مدل‌های توسعه جهان + تورم',
  training: 'نظام ملی آموزش کشاورزان',
  'water-market': 'بورس حق آب دیجیتال',
  'doctor-plant': 'برگه طراحی دکتر گیاه',
  sukuk: 'برگه طراحی صکوق گلخانه',
  transformation: 'سنتز تحول‌های جهانی',
  playground: 'آزمایشگاه تعاملی — مدیر آب، کوییز، مقایسه‌گر استان‌ها، عدد شوک',
  dashboard: 'داشبورد',
  'iran-agri': 'کشاورزی ایران',
  'greenhouse-iran': 'گلخانه در ایران',
  'iran-census': 'سرشماری و سواد کشاورز',
  world: 'پروژه‌ها و شکست‌های جهانی',
  'global-farm': 'مدل‌های کشورها و تکنولوژی',
  plan: 'نقشه راه کاهش ۳۰–۵۰ bcm',
  yearly: 'پلن سال‌به‌سال ۱۴۰۴–۱۴۲۰',
  investment: 'سرمایه‌گذاری',
  roi: 'مدل مالی ROI',
  capacity: '۴۰۰ هزار هکتار؟',
  urmia: 'مطالعه ارومیه',
  'waste-files': 'پرونده‌های هدررفت',
  'food-security': 'امنیت غذایی و خودکفایی',
  'prov-crops': 'نقشه کشت استانی',
  exports: 'صادرات و همسایه‌ها',
  compare: 'چشم‌انداز ارزی',
  ideas: 'آزمایشگاه ایده‌ها',
  'models-iran': 'مدل پیشنهادی برای ایران',
  faq: 'سؤالات پرتکرار',
  sources: 'منابع و دبل‌چک',
};

const SECTION_DESCS = {
  'water-market': 'برگه طراحی بورس حق آب دیجیتال: کنتور هوشمند، سند دیجیتال، بازار داخل حوضه و خرید آب برای محیط زیست — الگوی موری-دارلینگ',
  'feeding-100m': 'محاسبه دقیق: هر محصول برای ۱۰۰ میلیون نفر چقدر گلخانه می‌خواهد — گوجه ۱۷٫۵k، قارچ فقط ۴۸ ha، بازمانده‌ها سیب‌زمینی/پیاز',
  transformation: '۱۴ تحول بزرگ کشاورزی بشریت (ویتنام، هند، کره، برزیل، دانمارک، Zespri، OTOP…) و ۱۲ اصل طلایی استخراج‌شده برای مدل ایران',
  'doctor-plant': 'برگه طراحی اپ «دکتر گیاه»: تشخیص آفلاین بیماری با عکس و پاسخ صوتی برای ۴٫۲۹ میلیون کشاورز',
  sukuk: 'برگه طراحی صکوق گلخانه: $۱۰B از ۸۵ میلیون سهامدار، جریان پول ۶ قدمی، گام‌های حقوقی، ریسک‌ها و پایلوت چابهار',
  playground: 'شبیه‌ساز تعاملی مدیر آب: اهرم‌ها را انتخاب کن، bcm و بودجه ببین + سفر شش ایستگاهی قطره آب',
  zones: 'کجاها نباید کشت کرد، گلخانه کجا توجیه ندارد (گرمایش گاز) و نقش هر وزارتخانه و دانشگاه در نقشه راه',
  training: 'نظام ملی آموزش کشاورزان و باغداران: ۴ سطح مدرک، ۷ رشته، ~۲۰k مربی، بودجه ~$۴۰۰M/۵ سال، اهداف عددی تا ۱۴۲۰',
  'dev-models': '۴ موتور توسعه جهانی (آلمریا، چین، کره، ژاپن) و معادله تورم ~۵۰٪ ایران با راه‌حل‌های ضدتورمی',
  dashboard: 'داشبورد تحلیلی کشاورزی، آب و گلخانه ایران — ۳۴ چارت، ۲۳ جدول، منابع مستند',
  'greenhouse-iran': 'گلخانه ایران: روند رشد، توزیع استانی، ترکیب محصول، هزینه ساخت و ۱۱ مدل ممکن',
  'food-security': 'آیا با آب فعلی خودکفا می‌شویم؟ خودکفایی مطلق +۱۶–۲۰ bcm غیرممکن؛ هوشمند ~+۳ bcm شدنی',
  plan: 'نقشه راه فازبندی‌شده کاهش ۳۰–۵۰ bcm آب کشاورزی با ۷ اهرم و ۹ گروه استانی',
  capacity: '۴۰۰ هزار هکتار گلخانه شدنی است؟ سقف اکولوژیک ~۴۰۰–۴۵۰ هزار ha، سبد محصول و ۳–۵ میلیون شغل',
  urmia: 'مغالطه توسعه در حوضه ارومیه: +۱۳۹ هزار ha کشت، ۸۰۰ هزار تن سیب نابودی، طوفان نمک و ضدواقعیت خورشیدی',
  'waste-files': '۸ پرونده مستند هدررفت آب: نیشکر خوزستان، شبکه فرسوده، برنج نابجا، پسته رفسنجان…',
  compare: 'کشاورزی در برابر کل سبد درآمد ارزی ایران: نفت، پتروشیمی، فولاد، مس، گاز',
  ideas: '۱۹ ایده عملیاتی برای ساختن آینده: agrivoltaics، صکوق گلخانه، بورس حق آب دیجیتال، دکتر گیاه',
  exports: '۳ سناریوی صادراتی و بازار ۱۱ گروه همسایه — عراق، روسیه، خلیج فارس، آسیای مرکزی',
  'global-farm': 'مقایسه ۹ کشور: هلند، آمریکا، چین، ترکیه، کره، اسرائیل — بهره‌وری، سواد، تکنولوژی',
  'iran-census': 'سرشماری کشاورزی ۱۴۰۳: ۴٫۲۹M بهره‌بردار، سواد ۷۷٪، فقط ~۲٪ تحصیلات کشاورزی',
  roi: 'مدل مالی نقشه راه: سربه‌سر ~۱۴۱۴، فایده/هزینه ~۲٫۷×، تحلیل حساسیت',
  yearly: 'سال‌به‌سال ۱۴۰۴–۱۴۲۰: گلخانه، سرمایه، صرفه‌جویی آب، تولید و صادرات',
  world: 'بزرگ‌ترین خوشه‌ها و پروژه‌های جهان + درس شکست‌های ۲۰۲۳–۲۰۲۶',
  sources: '۳۱ منبع + جدول دبل‌چک ۱۲ ادعا + روش‌شناسی',
  investment: 'تفکیک ۳۵ میلیارد دلار سرمایه و هزینه هر m³ آب صرفه‌جویی‌شده',
  'prov-crops': 'کدام استان، چه کشتی، به چه دلیل — نقشه جابجایی هوشمند کشت',
  faq: '۸ سؤال پرتکرار با جواب مستند: خودکفایی، ۴۰۰ هزار هکتار، شغل، سرمایه، تحریم، طنز علمی مجاز',
  'models-iran': '۶ الگوی جهانی بومی‌شده: هلند، آلمریا، اسرائیل، ترکیه، خلیج فارس، چین',
};

function updateMeta(id) {
  const desc = SECTION_DESCS[id] || SECTION_DESCS.dashboard;
  let m = document.querySelector('meta[name="description"]');
  if (m) m.setAttribute('content', desc);
  const og = document.querySelector('meta[property="og:description"]');
  if (og) og.setAttribute('content', desc);
}

function renderCrumbs(id) {
  let crumbs = document.getElementById('crumbs');
  if (!crumbs) {
    crumbs = document.createElement('nav');
    crumbs.id = 'crumbs';
    crumbs.setAttribute('aria-label', 'مسیر صفحه');
    const page = document.getElementById('page');
    page.prepend(crumbs);
  }
  const group = {
    'iran-agri': 'پایه داده‌ای ایران', 'greenhouse-iran': 'پایه داده‌ای ایران', 'iran-census': 'پایه داده‌ای ایران',
    world: 'تجربه جهانی', 'global-farm': 'تجربه جهانی',
    plan: 'آب و اقتصاد', yearly: 'آب و اقتصاد', investment: 'آب و اقتصاد', roi: 'آب و اقتصاد',
    'food-security': 'امنیت غذایی و تأمین', 'feeding-100m': 'امنیت غذایی و تأمین', 'prov-crops': 'امنیت غذایی و تأمین', 'crop-curricula': 'امنیت غذایی و تأمین', 'water-market': 'آب و اقتصاد',
    capacity: 'توسعه و پرونده‌ها', urmia: 'توسعه و پرونده‌ها', 'dev-models': 'توسعه و پرونده‌ها', 'waste-files': 'توسعه و پرونده‌ها',
    'prov-crops': 'توسعه و پرونده‌ها', exports: 'توسعه و پرونده‌ها', compare: 'توسعه و پرونده‌ها',
    ideas: 'ایده‌ها و مدل', 'models-iran': 'ایده‌ها و مدل', training: 'ایده‌ها و مدل', 'crop-curricula': 'ایده‌ها و مدل', zones: 'ایده‌ها و مدل',
    sukuk: 'ایده‌ها و مدل', 'doctor-plant': 'ایده‌ها و مدل', playground: 'ایده‌ها و مدل',
  };
  const t = SECTION_TITLES[id] || id;
  crumbs.innerHTML = id === 'dashboard'
    ? `<a href="#/dashboard" data-sec="dashboard">🏠 خانه</a>`
    : `<a href="#/dashboard" data-sec="dashboard">🏠 خانه</a> › <span class="hint">${group[id] || ''}</span> › <b>${t}</b>`;
  crumbs.style.display = id === 'dashboard' ? 'none' : 'flex';
}

function updateBreadcrumbLD(id) {
  const t = SECTION_TITLES[id] || id;
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'خانه', item: 'http://127.0.0.1:8081/' },
      { '@type': 'ListItem', position: 2, name: t, item: 'http://127.0.0.1:8081/#/' + id },
    ],
  };
  let el = document.getElementById('ld-breadcrumb');
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'ld-breadcrumb';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(ld);
}

function showSection(id, skipHash = false) {
  const ids = [...document.querySelectorAll('.page-section')].map((s) => s.id);
  if (!ids.includes(id)) id = 'dashboard';
  document.querySelectorAll('.page-section').forEach((s) => { s.style.display = (s.id === id ? '' : 'none'); });
  document.querySelectorAll('.tree a').forEach((a) => {
    const active = a.dataset.sec === id;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  /* فقط گروهِ والدِ صفحه فعال باز بماند؛ در داشبورد وضعیت کاربر دست‌نخورده می‌ماند */
  document.querySelectorAll('.tree details').forEach((d) => {
    const has = d.querySelector(`a[data-sec="${id}"]`);
    if (has) d.open = true;
    else if (id !== 'dashboard') d.open = false;
  });
  document.title = `${SECTION_TITLES[id] || id} | ایران · آب و گلخانه`;
  updateMeta(id);
  renderCrumbs(id);
  updateBreadcrumbLD(id);
  window.scrollTo({ top: 0, behavior: 'instant' });
  setTimeout(() => Object.values(Chart.instances).forEach((c) => c.resize()), 60);
  closeSidebar();
}

function closeSidebar() {
  document.body.classList.remove('sidebar-open');
  const ov = document.getElementById('overlay');
  if (ov) ov.classList.remove('show');
}

function initRouter() {
  document.querySelectorAll('.tree a, a.home-link').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const id = a.dataset.sec;
      /* location.hash history می‌سازد → Back/Forward کار می‌کند؛ hashchange خودش showSection را می‌زند */
      if (location.hash !== '#/' + id) location.hash = '#/' + id; else showSection(id, true);
    }));
  /* quick-nav با delegation — چون renderQuickNav در هر تغییر تم innerHTML را عوض می‌کند و listenerها می‌میرند */
  const qn = document.getElementById('quick-nav');
  if (qn) qn.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-sec]');
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.sec;
    if (location.hash !== '#/' + id) location.hash = '#/' + id; else showSection(id, true);
  });
  const mb = document.getElementById('menu-btn');
  if (mb) mb.addEventListener('click', () => {
    const open = document.body.classList.toggle('sidebar-open');
    const ov = document.getElementById('overlay');
    if (ov) ov.classList.toggle('show', open);
  });
  const ov = document.getElementById('overlay');
  if (ov) ov.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSidebar(); });
  window.addEventListener('hashchange', () => {
    showSection(location.hash.replace('#/', '') || 'dashboard', true);
  });
  showSection(location.hash.replace('#/', '') || 'dashboard', true);
}

/* ============================================================
   BOOT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  renderAll();
  initTheme();
  initRouter();
  initToTop();

  /* filter listeners — یک‌بار */
  const qEl = document.getElementById('flt-models');
  const tierEl = document.getElementById('flt-tier');
  if (qEl) qEl.addEventListener('input', applyWorldFilter);
  if (tierEl) tierEl.addEventListener('change', applyWorldFilter);
  const provEl = document.getElementById('flt-prov');
  if (provEl) provEl.addEventListener('input', applyProvFilter);
});
