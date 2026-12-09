/* רנטגן הרחוב: מנוע החתך, הכללים והתצוגה. */
(() => {
'use strict';

const KEY = 'street-xray-v1';
const $ = (s) => document.querySelector(s);
const clone = (o) => JSON.parse(JSON.stringify(o));
const f2 = (n) => (Math.round(n * 100) / 100).toFixed(2);
const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* כל מבט מגדיר טווח רוחב, את הטווח האנכי שחייב להיראות, ואת מיקום פני הקרקע בגובה החלון.
   בקנה מידה אמיתי, בלי עיוות: הגובה נגזר מהרוחב. במבטים המוגדלים, מעל החלון מוצגת מפת מיקום של הרחוב המלא. */
const VIEWS = {
  full:  { x0: -8,   x1: 33,   span: 24, ground: 0.62 },
  under: { x0: -0.8, x1: 25.8, span: 4.6, ground: 0.3 },
  top:   { x0: -0.6, x1: 12.6, span: 2.4, ground: 0.27 }
};
function layoutCanvas(v) {
  const wrap = document.querySelector('.canvas-wrap'), mini = document.querySelector('#mini');
  const cw = wrap.clientWidth || 900, ch = wrap.clientHeight || 500, V = VIEWS[v];
  if (v === 'full') { mini.style.display = 'none'; svg.style.height = ch + 'px'; return; }
  mini.style.display = 'block';
  const want = Math.round(cw * V.span / (V.x1 - V.x0));
  const h = Math.max(170, Math.round(ch * 0.58), Math.min(ch - 110, want));
  svg.style.height = h + 'px';
}
function viewBoxFor(v) {
  layoutCanvas(v);
  const r = svg.getBoundingClientRect(); const a = (r.height || 400) / (r.width || 900);
  const V = VIEWS[v], w = V.x1 - V.x0, h = w * a;
  return { x: V.x0, y: -h * V.ground, w, h };
}
const HORIZON = [ { y: 0, name: 'היום', mult: 1 }, { y: 10, name: 'בעוד 10 שנים', mult: 2.5 }, { y: 20, name: 'בעוד 20 שנים', mult: 4 } ];

/* ---------- מצב ---------- */
function freshState(preset = 'proposed') {
  const p = PRESETS[preset];
  const lines = clone(p.lines).map((l) => ({ ...l, x0: l.x, c0: l.crown }));
  return {
    v: 1, preset, lines, trees: clone(p.trees),
    rules: clone(RULES_DEFAULT),
    treeType: preset === 'web' ? 'ficus' : (preset === 'scattered' ? 'palm' : 'wide'),
    barriers: preset === 'proposed',
    units: 120, horizon: 0, spacing: 8,
    role: 'architect', lenses: ROLES.architect.lenses.slice(),
    view: 'under', vb: null,
    selected: null, tab: 'findings',
    log: (state && state.log) || [],
    seenCover: (state && state.seenCover) || false
  };
}
let state = null;
try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
if (!state || state.v !== 1) state = freshState();
// כללים חדשים שנוספו בגרסה מאוחרת יותר נכנסים בלי לדרוס תיקונים
for (const k in RULES_DEFAULT) if (!state.rules[k]) state.rules[k] = clone(RULES_DEFAULT[k]);

let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(state)), 150); }

/* ---------- גאומטריה ---------- */
const W = STREET.width, WL = STREET.workLevel;
const trench = (l) => ({ x0: l.x - l.tw / 2, x1: l.x + l.tw / 2, bot: l.crown + l.h + l.bed });
const pit = (t) => ({ x0: t.x - t.pitW / 2, x1: t.x + t.pitW / 2, bot: t.pitD });
const stripAt = (x) => STREET.strips.find((s) => x >= s.from && x < s.to) || STREET.strips[x < 0 ? 0 : STREET.strips.length - 1];
const isWalk = (x) => stripAt(x).kind === 'sidewalk';
const U = (l) => UTIL[l.type];
const lineName = (l) => U(l).name + (state.lines.filter((o) => o.type === l.type).length > 1 ? (l.x < W / 2 ? ' (שמאל)' : ' (ימין)') : '');
/* הערה: בחתך, שמאל המסך הוא גבול המגרש השמאלי (x=0). בכתיבה מימין לשמאל, צד x קטן מוצג משמאל. */
const sideName = (x) => (x < W / 2 ? 'שמאל' : 'ימין');
const tt = () => TREE_TYPES[state.treeType];
const rule = (k) => state.rules[k];
const fill = (k) => { const r = rule(k); return r.text.replace(/\{(\w+)\}/g, (m, p) => f2(r.p[p])); };

/* ---------- הערכה: הכללים ---------- */
function evaluate() {
  const F = [];
  const add = (k, sev, ids, short, text) => { if (rule(k).on) F.push({ k, sev, ids, short, text }); };
  const lines = state.lines, trees = state.trees;
  const byType = (t) => lines.filter((l) => l.type === t);

  // 1. מים מעל ביוב
  for (const w of byType('water')) for (const s of byType('sewer')) {
    const p = rule('waterOverSewer').p;
    if (w.crown > s.crown) add('waterOverSewer', 'err', [w.id, s.id], 'מים מתחת לביוב', `קודקוד המים ב-${f2(w.crown)}- והביוב ב-${f2(s.crown)}-. דליפת ביוב תזהם את מי השתייה.`);
    else if (w.crown + w.h > s.crown - p.dz) add('waterOverSewer', 'err', [w.id, s.id], 'מים צמודים לביוב', `המרווח האנכי ${f2(s.crown - w.crown - w.h)} מ', פחות מ-${f2(p.dz)}.`);
    const dx = Math.abs(w.x - s.x) - (w.w + s.w) / 2;
    if (dx < p.dx) add('waterOverSewer', 'err', [w.id, s.id], 'מים קרובים לביוב', `מרחק אופקי ${f2(dx)} מ', פחות מ-${f2(p.dx)}.`);
  }
  // 2. יבשים ורטובים
  for (const l of lines) {
    const k = U(l).kind;
    if (k === 'dry' && !isWalk(l.x)) add('dryWet', 'warn', [l.id], `${U(l).name} מתחת לכביש`, `קו יבש ב${stripAt(l.x).name}. כל חיבור לקוח יפתח את הכביש.`);
    if (k === 'wet' && isWalk(l.x)) add('dryWet', 'warn', [l.id], `${U(l).name} מתחת למדרכה`, `קו רטוב במדרכה תופס את רצועת העצים והחזית.`);
  }
  // 3. חשמל מול עץ
  for (const e of byType('elec')) for (const t of trees) {
    const a = trench(e), b = pit(t);
    const gap = Math.max(b.x0 - a.x1, a.x0 - b.x1);
    if (gap < rule('elecTree').p.dx - 1e-6) add('elecTree', state.barriers && gap >= 0 ? 'warn' : 'err', [e.id, t.id], 'חשמל צמוד לעץ', `מרווח ${f2(Math.max(gap, 0))} מ' בין הכבל לבית הגידול. ${state.barriers ? 'נשען על לוח בידוד וגובל שורשים.' : 'הכבל יתחמם, והשורשים יימשכו אליו.'}`);
  }
  // 4. גז מול מרתף
  for (const g of byType('gas')) {
    const d = Math.min(g.x, W - g.x);
    if (d < rule('gasBasement').p.dx) add('gasBasement', 'err', [g.id], 'גז צמוד למרתף', `${f2(d)} מ' מקיר המרתף. גז שדולף מצטבר בחלל סגור.`);
  }
  // 5. מרווח בין חפירות
  const ex = lines.map((l) => ({ id: l.id, name: lineName(l), ...trench(l) }))
    .concat(trees.map((t) => ({ id: t.id, name: 'בית גידול', ...pit(t) })))
    .sort((a, b) => a.x0 - b.x0);
  const gaps = [];
  for (let i = 0; i < ex.length - 1; i++) {
    const a = ex[i], b = ex[i + 1];
    const gap = b.x0 - a.x1, need = Math.max(rule('trenchGap').p.min, Math.abs(a.bot - b.bot));
    gaps.push({ a, b, gap, need, ok: gap >= need - 1e-6 });
    if (gap < 0) add('trenchGap', 'err', [a.id, b.id], 'חפירות חופפות', `${a.name} ו${b.name} באותה תעלה. אחת תערער את השנייה.`);
    else if (gap < need - 1e-6) add('trenchGap', 'warn', [a.id, b.id], 'פס אדמה צר מדי', `${f2(gap)} מ' בין ${a.name} ל${b.name}. נדרש ${f2(need)}: פס צר לא עומד.`);
  }
  // 6. כיסוי
  for (const l of lines) {
    const need = isWalk(l.x) ? rule('cover').p.walk : rule('cover').p.road;
    if (l.crown < need - 1e-6) add('cover', 'err', [l.id], `${U(l).name} רדוד מדי`, `כיסוי ${f2(l.crown)} מ', נדרש ${f2(need)} ב${stripAt(l.x).name}.`);
  }
  // 7. סדר העומקים
  for (const l of lines) {
    const [a, b] = U(l).band;
    if (l.crown < a - 1e-6 || l.crown > b + 1e-6) add('layers', 'err', [l.id], `${U(l).name} מחוץ לשכבה`, `קודקוד ב-${f2(l.crown)}-. השכבה הטיפוסית: ${f2(a)} עד ${f2(b)}.`);
  }
  // 8. הביוב הוא הרצפה
  for (const s of byType('sewer')) for (const l of lines) {
    if (l.type === 'sewer') continue;
    if (l.crown + l.h > s.crown + 1e-6) add('sewerDeepest', 'warn', [l.id, s.id], `${U(l).name} עמוק מהביוב`, `תחתית ${lineName(l)} ב-${f2(l.crown + l.h)}-, מתחת לקודקוד הביוב.`);
  }
  // 9. מרחב התמרון
  for (const l of lines) {
    if (Math.abs(l.x - l.x0) > l.fx + 1e-6 || Math.abs(l.crown - l.c0) > l.fy + 1e-6)
      add('envelope', 'warn', [l.id], `${U(l).name} מחוץ למעטפת`, `הוזז ${f2(l.x - l.x0)} לרוחב ו-${f2(l.crown - l.c0)} לעומק. המעטפת: ±${f2(l.fx)} ו-±${f2(l.fy)}.`);
  }
  // 10. עץ: נפח, גובה פנוי, חזית, שורשים
  const T = tt();
  for (const t of trees) {
    const vol = t.pitW * Math.max(t.pitD - WL, 0) * state.spacing;
    if (vol < rule('treeSoil').p.min) add('treeSoil', 'err', [t.id], 'עץ בלי אדמה', `${f1(vol)} מ"ק לעץ. נדרש ${rule('treeSoil').p.min} לפחות.`);
    const c0 = t.x - T.crown / 2, c1 = t.x + T.crown / 2;
    const overRoad = STREET.strips.some((s) => s.kind !== 'sidewalk' && s.kind !== 'green' && c1 > s.from && c0 < s.to);
    if (overRoad && T.clear < rule('clearance').p.road) add('clearance', 'err', [t.id], 'צמרת נמוכה מעל הכביש', `ענף תחתון ב-${f1(T.clear)} מ'. אוטובוס צריך ${f2(rule('clearance').p.road)}.`);
    else if (T.clear < rule('clearance').p.walk) add('clearance', 'err', [t.id], 'צמרת נמוכה מעל המדרכה', `ענף תחתון ב-${f1(T.clear)} מ'.`);
    const dF = Math.min(c0 + STREET.setback, W + STREET.setback - c1);
    if (dF < rule('facade').p.dx) add('facade', 'warn', [t.id], 'צמרת פוגשת חזית', `${dF < 0 ? 'הצמרת נכנסת לבניין' : f2(dF) + ' מ\' מהחזית'}. יידרש גיזום מעוות.`);
    if (T.aggressive || !state.barriers) {
      const rr = T.crown / 2 * 0.8;
      for (const l of lines) if (Math.abs(l.x - t.x) < rr && l.crown < 1.6)
        add('roots', T.aggressive ? 'err' : 'warn', [t.id, l.id], 'שורשים מגיעים לקו', `${lineName(l)} בטווח השורשים, ${f2(Math.abs(l.x - t.x))} מ' מהגזע${state.barriers ? '' : ', בלי גובל שורשים'}.`);
    }
  }
  // 11. מבחן הזעזוע
  const mult = HORIZON[state.horizon].mult, demand = state.units * mult;
  for (const l of lines) if (l.cap > 0) {
    const r = demand / l.cap;
    if (r > 1) add('load', 'err', [l.id], `${U(l).name} לא יעמוד בעומס`, `${Math.round(demand)} יח"ד ${HORIZON[state.horizon].name}, מול קיבולת ${l.cap} (לדוגמה).`);
  }
  // 12. קצב אורכי
  const rh = rhythm();
  for (const p of rh.poles) { const d = Math.min(...rh.trees.map((x) => Math.abs(x - p))); if (d < rule('rhythm').p.pole) add('rhythm', 'warn', ['rhythm'], 'עמוד תאורה בגזע', `${f2(d)} מ' בין עמוד לגזע.`); }
  { const d = Math.min(...rh.trees.map((x) => Math.abs(x - rh.bin))); if (d < T.crown / 2) add('rhythm', 'warn', ['rhythm'], 'טמון קרקע מתחת לצמרת', `${f1(d)} מ' מגזע, בתוך צמרת של ${T.crown} מ'. המנוף לא יעבור: צריך פער בשורת העצים.`); }

  return { F, gaps, ex };
}

function rhythm() {
  const L = 48, s = state.spacing, trees = [], poles = [];
  for (let x = s / 2; x < L; x += s) trees.push(x);
  for (let i = 0; i < trees.length - 1; i++) poles.push((trees[i] + trees[i + 1]) / 2);
  return { L, trees, poles, bin: 27, manholes: [2, 42], inlets: [12, 32] };
}

/* נגטיב ופוזיטיב: דגימה ברשת של 5 ס"מ ברוחב הרחוב, ממפלס התשתית עד רצפת התשתיות. */
function negpos() {
  const lines = state.lines, trees = state.trees, st = 0.05;
  const floor = Math.max(1.6, ...lines.map((l) => trench(l).bot));
  const T = lines.map(trench), P = trees.map(pit), buf = 0.5;
  let occ = 0, tree = 0, dead = 0, free = 0, n = 0;
  const colFree = [];
  for (let x = st / 2; x < W; x += st) {
    let colAllFree = true;
    for (let y = WL + st / 2; y < floor; y += st) {
      n++;
      if (T.some((t) => x >= t.x0 && x <= t.x1 && y <= t.bot)) { occ++; colAllFree = false; }
      else if (P.some((p) => x >= p.x0 && x <= p.x1 && y <= p.bot)) tree++;
      else if (T.some((t) => x >= t.x0 - buf && x <= t.x1 + buf && y <= t.bot + buf)) { dead++; colAllFree = false; }
      else free++;
    }
    colFree.push(colAllFree);
  }
  // הרצועה הפנויה הרציפה הרחבה ביותר (מכל העומק, כולל בתי גידול)
  let best = 0, cur = 0;
  for (const c of colFree) { cur = c ? cur + 1 : 0; best = Math.max(best, cur); }
  const pc = (v) => Math.round((v / n) * 100);
  return { floor, occ: pc(occ), dead: pc(dead), tree: pc(tree), free: pc(free), widest: best * st };
}

function digStats() {
  let tr = 0;
  for (const l of state.lines) { const t = trench(l); tr += l.tw * (t.bot - WL); }
  for (const t of state.trees) tr += t.pitW * (t.pitD - WL);
  const gen = W * WL;
  const shored = state.lines.filter((l) => trench(l).bot - WL > 1.2 + 1e-6).length;
  return { tr, gen, total: tr + gen, shored };
}

function shade() {
  const T = tt(); const segs = state.trees.map((t) => [Math.max(0, t.x - T.crown / 2), Math.min(W, t.x + T.crown / 2)]).sort((a, b) => a[0] - b[0]);
  let cov = 0, end = -1;
  for (const [a, b] of segs) { if (b <= end) continue; cov += b - Math.max(a, end); end = b; }
  return Math.round((cov / W) * 100);
}

/* ---------- תצוגה ---------- */
const svg = $('#section');
let EV = null;

function render() {
  EV = evaluate();
  renderTop();
  renderSVG();
  renderSide();
  renderLoad();
  renderRhythm();
  save();
}

function renderTop() {
  $('#roles').innerHTML = Object.entries(ROLES).map(([k, r]) => `<button data-role="${k}" class="${state.role === k ? 'on' : ''}" data-tip-t="עמדת ${r.name}" data-tip="אותו חתך, במסנן של ${r.name}: ${r.gain} מדליק את העדשות: ${r.lenses.map((id) => LENSES.find((l) => l.id === id).name).join(', ')}.">${r.name}</button>`).join('');
  $('#lensbar').innerHTML = `<span class="bar-lab">עדשות</span>` + LENSES.map((l) => `<button data-lens="${l.id}" class="${state.lenses.includes(l.id) ? 'on' : ''}" data-tip-t="${l.name}" data-tip="${esc(l.tip)}"><svg viewBox="0 0 24 24" width="17" height="17"><path d="${l.icon}" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>${l.name}</span></button>`).join('');
  const cur = LENSES.find((l) => l.id === state.lastLens && state.lenses.includes(l.id)) || LENSES.find((l) => state.lenses.includes(l.id));
  $('#lenscap').innerHTML = cur ? `<b>${cur.name}:</b> ${esc(cur.see)} <mark>${esc(cur.insight)}</mark>` : '<span class="muted">אין עדשה דלוקה: רואים רק את החתך והחריגות.</span>';
  $('#legend').innerHTML = Object.values(UTIL).map((u) => `<span><i style="background:${u.color}"></i>${u.name}</span>`).join('') + `<span><i class="lg-tree"></i>בית גידול</span><span class="lg-bad"><i></i>חריגה</span>`;
  document.querySelectorAll('#views button').forEach((b) => b.classList.toggle('on', b.dataset.view === state.view));
  const errs = EV.F.filter((f) => f.sev === 'err'), warns = EV.F.filter((f) => f.sev === 'warn');
  const np = negpos();
  let h;
  if (errs.length) h = `<span class="bad">${errs.length} ${errs.length === 1 ? 'חריגה' : 'חריגות'}</span>. הראשונה: ${errs[0].short}`;
  else if (warns.length) h = `החתך תקין. <span class="mark">${warns.length} ${warns.length === 1 ? 'נקודה' : 'נקודות'} לבדיקה</span>`;
  else h = `<span class="good">החתך עומד בכללים</span>`;
  $('#headline').innerHTML = h;
  $('#subline').innerHTML = `<b>${PRESETS[state.preset].title}</b>. ${ROLES[state.role].name}: ${ROLES[state.role].gain} <span class="muted">${np.free}% מתת-הקרקע פנוי, על סמך מספרים שחלקם לדוגמה.</span>`;
}

function px() { const r = svg.getBoundingClientRect(); return Math.min(r.width / state.vb.w, r.height / state.vb.h) || 30; }

let curK = 30;
function renderSVG() {
  if (!state.vb || !state.vb.w) state.vb = viewBoxFor(state.view || 'under');
  const vb = state.vb; const k = px(); curK = k; const fs = 11.5 / k, fsS = 10 / k; const on = (id) => state.lenses.includes(id);
  const bad = new Set(); EV.F.forEach((f) => { if (f.sev === 'err') f.ids.forEach((i) => bad.add(i)); });
  const warn = new Set(); EV.F.forEach((f) => { if (f.sev === 'warn') f.ids.forEach((i) => warn.add(i)); });
  const sel = state.selected;
  const T = tt();
  const o = [];
  svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  o.push(`<defs>
    <pattern id="soil" width="0.4" height="0.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="0.4" stroke="#cbbfa8" stroke-width="0.03"/></pattern>
    <pattern id="fillp" width="0.12" height="0.12" patternUnits="userSpaceOnUse"><circle cx="0.06" cy="0.06" r="0.012" fill="#b9ab90"/></pattern>
    <pattern id="treeSoil" width="0.25" height="0.25" patternUnits="userSpaceOnUse"><circle cx="0.12" cy="0.12" r="0.03" fill="#6aa86f"/></pattern>
    <pattern id="dead" width="0.15" height="0.15" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="0.15" stroke="#9aa0a6" stroke-width="0.02"/></pattern>
  </defs>`);
  // קרקע
  o.push(`<rect x="-80" y="0" width="200" height="40" fill="#f4efe6"/><rect x="-80" y="0" width="200" height="40" fill="url(#soil)"/>`);
  // מבנה כביש ומדרכה
  o.push(`<rect x="0" y="0" width="${W}" height="${WL}" fill="#e4e4e4"/>`);
  for (const s of STREET.strips) if (s.kind === 'sidewalk') o.push(`<rect x="${s.from}" y="-0.15" width="${s.to - s.from}" height="${0.15 + WL - 0.05}" fill="#d8d8d8"/>`);
  o.push(`<line x1="-80" y1="0" x2="120" y2="0" stroke="#222" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`);
  // בניינים, גינות ומרתפים
  const bl = STREET.basements.left, br = STREET.basements.right, sb = STREET.setback;
  o.push(`<rect x="-40" y="-15" width="${40 - sb}" height="15" fill="#f1f1f1" stroke="#999" vector-effect="non-scaling-stroke"/>`);
  o.push(`<rect x="${W + sb}" y="-15" width="40" height="15" fill="#f1f1f1" stroke="#999" vector-effect="non-scaling-stroke"/>`);
  const bFill = on('basement') ? '#e3e8ef' : '#eceff1';
  o.push(`<path d="M-40 0 H${-sb} V${bl.roof} H0 V${bl.floor} H-40 Z" fill="${bFill}" stroke="#555" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
  o.push(`<path d="M${W + 40} 0 H${W + sb} V${br.roof} H${W} V${br.floor} H${W + 40} Z" fill="${bFill}" stroke="#555" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
  o.push(`<line x1="${W}" y1="${br.floor / 2 + 0.3}" x2="${W + 40}" y2="${br.floor / 2 + 0.3}" stroke="#999" vector-effect="non-scaling-stroke"/>`);
  o.push(`<rect x="${W}" y="0" width="${br.wall}" height="${br.floor + 1.3}" fill="#bdbdbd"/>`);
  // עוגנים משוחררים
  for (const a of br.anchors) {
    const rad = a.ang * Math.PI / 180, x2 = W - a.len * Math.cos(rad), y2 = a.y + a.len * Math.sin(rad);
    o.push(`<line x1="${W}" y1="${a.y}" x2="${x2}" y2="${y2}" stroke="${on('basement') ? '#5f6b7a' : '#c7c7c7'}" stroke-width="${on('basement') ? 1.6 : 1}" stroke-dasharray="6 3" vector-effect="non-scaling-stroke"/>`);
    if (on('basement')) o.push(txt(x2 + 0.3, y2 - 0.15, 'עוגן משוחרר, נשאר בקרקע', fsS, '#5f6b7a', 'start'));
  }
  // נגטיב ופוזיטיב
  if (on('negpos')) {
    const np = negpos();
    o.push(`<rect x="0" y="${WL}" width="${W}" height="${np.floor - WL}" fill="#fff"/>`);
    for (const l of state.lines) { const t = trench(l); o.push(`<rect x="${t.x0 - 0.5}" y="${WL}" width="${t.x1 - t.x0 + 1}" height="${t.bot + 0.5 - WL}" fill="url(#dead)"/>`); }
    for (const l of state.lines) { const t = trench(l); o.push(`<rect x="${t.x0}" y="${WL}" width="${t.x1 - t.x0}" height="${t.bot - WL}" fill="#1b1b1b"/>`); }
    o.push(`<line x1="0" y1="${np.floor}" x2="${W}" y2="${np.floor}" stroke="#1b1b1b" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`);
    o.push(txt(W / 2, np.floor + 0.35 + fs, `רצפת התשתיות ${f2(np.floor)}-. מתחתיה: פוטנציאל בינוי ציבורי (חלופה ב')`, fsS, '#1b1b1b'));
    o.push(`<rect x="0.3" y="${np.floor + 0.6 + fs * 1.4}" width="${W - 0.6}" height="${Math.max(0.5, 7 - np.floor)}" fill="none" stroke="#1b1b1b" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>`);
  }
  // בתי גידול
  for (const t of state.trees) {
    const p = pit(t), c = bad.has(t.id) ? 'var(--bad)' : (sel === t.id ? '#111' : '#4c8b52');
    o.push(`<g data-drag="${t.id}" class="hit"><rect x="${p.x0}" y="${WL}" width="${t.pitW}" height="${p.bot - WL}" fill="url(#treeSoil)" stroke="${c}" stroke-width="${bad.has(t.id) || sel === t.id ? 2 : 1}" stroke-dasharray="${bad.has(t.id) ? '' : '5 3'}" vector-effect="non-scaling-stroke"/></g>`);
    if (state.barriers) for (const xb of [p.x0, p.x1]) o.push(`<line x1="${xb}" y1="${WL}" x2="${xb}" y2="${p.bot}" stroke="#333" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
  }
  // תעלות וקווים
  for (const l of state.lines) {
    const t = trench(l), u = U(l), isBad = bad.has(l.id), isWarn = warn.has(l.id), isSel = sel === l.id;
    const col = on('layers') || isSel ? u.color : '#8a8f94';
    const edge = isBad ? 'var(--bad)' : (isSel ? '#111' : '#9c9282');
    o.push(`<g data-drag="${l.id}" class="hit">`);
    if (!on('negpos')) o.push(`<rect x="${t.x0}" y="${WL}" width="${l.tw}" height="${t.bot - WL}" fill="#efe7d6"/><rect x="${t.x0}" y="${WL}" width="${l.tw}" height="${t.bot - WL}" fill="url(#fillp)"/>`);
    o.push(`<rect x="${t.x0}" y="${WL}" width="${l.tw}" height="${t.bot - WL}" fill="none" stroke="${edge}" stroke-width="${isBad || isSel ? 2.2 : (isWarn ? 1.6 : 1)}" stroke-dasharray="${isWarn && !isBad ? '4 2' : ''}" vector-effect="non-scaling-stroke"/>`);
    // מצע ועטיפת חול
    o.push(`<rect x="${t.x0}" y="${l.crown + l.h}" width="${l.tw}" height="${l.bed}" fill="#d9cfb8"/>`);
    o.push(`<rect x="${l.x - l.w / 2 - 0.08}" y="${l.crown - 0.1}" width="${l.w + 0.16}" height="${l.h + 0.1}" fill="#f6efd9"/>`);
    // סרט אזהרה
    const tape = l.crown - 0.3; if (tape > WL + 0.03) o.push(`<line x1="${t.x0 + 0.05}" y1="${tape}" x2="${t.x1 - 0.05}" y2="${tape}" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>`);
    // הצינור או המובל
    if (u.kind === 'dry') {
      o.push(`<rect x="${l.x - l.w / 2}" y="${l.crown}" width="${l.w}" height="${l.h}" fill="#fff" stroke="${col}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`);
      const n = Math.max(2, Math.round(l.w / 0.11)); const r = Math.min(l.h, l.w / n) * 0.36;
      for (let i = 0; i < n; i++) o.push(`<circle cx="${l.x - l.w / 2 + (i + 0.5) * l.w / n}" cy="${l.crown + l.h / 2}" r="${r}" fill="${col}"/>`);
    } else {
      o.push(`<circle cx="${l.x}" cy="${l.crown + l.h / 2}" r="${l.w / 2}" fill="${col}" stroke="${isBad ? 'var(--bad)' : '#333'}" stroke-width="${isBad ? 2 : 0.8}" vector-effect="non-scaling-stroke"/>`);
      if (l.type === 'water') o.push(`<circle cx="${l.x}" cy="${l.crown + l.h / 2}" r="${l.w * 0.3}" fill="#fff" opacity="0.85"/>`);
      else o.push(`<circle cx="${l.x}" cy="${l.crown + l.h / 2}" r="${l.w / 2 - 0.025}" fill="#fff" opacity="0.35"/>`);
    }
    o.push('</g>');
    // מרחב תמרון
    if (on('envelope')) {
      const out = Math.abs(l.x - l.x0) > l.fx + 1e-6 || Math.abs(l.crown - l.c0) > l.fy + 1e-6;
      o.push(`<rect x="${l.x0 - l.fx - l.w / 2}" y="${Math.max(WL, l.c0 - l.fy)}" width="${2 * l.fx + l.w}" height="${l.h + 2 * l.fy}" fill="${u.color}" fill-opacity="0.08" stroke="${out ? 'var(--bad)' : u.color}" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`);
      o.push(`<line x1="${l.x0 - l.fx - l.w / 2}" y1="${l.c0 + l.h / 2}" x2="${l.x0 + l.fx + l.w / 2}" y2="${l.c0 + l.h / 2}" stroke="${u.color}" stroke-opacity="0.5" vector-effect="non-scaling-stroke"/>`);
    }
    // תווית
    const lab = `${u.name}${on('cert') ? ' ' + CERT[l.cert].mark : ''}`;
    const ly = Math.min(-0.25 - fs * 0.2, -0.3);
    if (state.view !== 'full' && (k >= 26 || isBad || isSel)) o.push(txt(l.x, WL - 0.05 - fs * 0.3, lab, fs, isBad ? 'var(--bad)' : '#222', 'middle', isBad ? 700 : 600, 'tag'));
    else o.push(txt(l.x, ly + 0.6, '', fs));
    // ודאות: מידת עומק
    if (on('cert') || on('dig')) {
      o.push(`<line x1="${l.x + l.w / 2 + 0.06}" y1="0" x2="${l.x + l.w / 2 + 0.06}" y2="${l.crown}" stroke="#777" stroke-width="0.8" vector-effect="non-scaling-stroke"/>`);
      if (on('cert')) o.push(txt(l.x + l.w / 2 + 0.1, l.crown - 0.04, `${f2(l.crown)}- ${CERT[l.cert].mark}`, fsS, '#444', 'start'));
    }
    if (on('dig')) {
      const sh = t.bot - WL > 1.2 + 1e-6;
      o.push(txt(l.x, t.bot + fsS * 1.2, `${f2(t.bot)}-${sh ? ' דיפון' : ''}`, fsS, sh ? '#b25b00' : '#444'));
      if (l.status !== 'new') o.push(txt(l.x, WL + fsS * 2.4, STATUS[l.status].replace('קיים, ', ''), fsS, l.status === 'keep' ? 'var(--good)' : 'var(--bad)', 'middle', 700));
    }
  }
  // מרווחים חסרים בין חפירות
  for (const g of EV.gaps) if (!g.ok && rule('trenchGap').on) {
    const y = Math.min(g.a.bot, g.b.bot) - 0.15;
    o.push(`<line x1="${g.a.x1}" y1="${y}" x2="${g.b.x0}" y2="${y}" stroke="var(--bad)" stroke-width="3" vector-effect="non-scaling-stroke"/>`);
  }
  // חפירה: סף הדיפון ומפלס התשתית
  if (on('dig')) {
    o.push(`<line x1="-0.5" y1="${WL}" x2="${W + 0.5}" y2="${WL}" stroke="#7b3fa0" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`);
    o.push(`<line x1="-0.5" y1="${WL + 1.2}" x2="${W + 0.5}" y2="${WL + 1.2}" stroke="#d97706" stroke-dasharray="6 3" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`);
    o.push(txt(W + 0.45, WL + 1.2 - 0.05, 'סף דיפון 1.20 מ\'', fsS, '#b25b00', 'end'));
    o.push(txt(W + 0.45, WL - 0.05, 'מפלס התשתית', fsS, '#7b3fa0', 'end'));
  }
  // עצים בבגרות
  for (const t of state.trees) {
    const cx = t.x, top = -T.height, cl = -T.clear, isBad = bad.has(t.id);
    const strong = on('tree');
    o.push(`<line x1="${cx}" y1="0" x2="${cx}" y2="${cl}" stroke="#6d4c41" stroke-width="${strong ? 3 : 2}" vector-effect="non-scaling-stroke"/>`);
    o.push(`<ellipse cx="${cx}" cy="${(top + cl) / 2}" rx="${T.crown / 2}" ry="${(cl - top) / 2}" fill="${strong ? '#a5d6a7' : '#dcefdc'}" fill-opacity="${strong ? 0.55 : 0.6}" stroke="${isBad ? 'var(--bad)' : '#4c8b52'}" stroke-width="${isBad ? 2 : 1}" vector-effect="non-scaling-stroke"/>`);
    if (strong) {
      const rr = T.crown / 2 * 0.8;
      if (!state.barriers || T.aggressive) o.push(`<ellipse cx="${cx}" cy="${WL + 0.55}" rx="${rr}" ry="0.75" fill="none" stroke="${T.aggressive ? 'var(--bad)' : '#6d4c41'}" stroke-dasharray="2 3" vector-effect="non-scaling-stroke"/>`);
      o.push(txt(cx, top - 0.3, `גיל 30: צמרת ${T.crown} מ'`, fsS, '#2e5e33'));
    }
  }
  if (on('tree')) {
    for (const s of STREET.strips) {
      const h = s.kind === 'sidewalk' ? rule('clearance').p.walk : rule('clearance').p.road;
      o.push(`<line x1="${s.from}" y1="${-h}" x2="${s.to}" y2="${-h}" stroke="#d97706" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`);
    }
    o.push(txt(10, -rule('clearance').p.road - 0.15, `גובה פנוי ${f2(rule('clearance').p.road)} מעל הכביש`, fsS, '#b25b00'));
    o.push(`<line x1="${-sb}" y1="-15" x2="${-sb}" y2="0" stroke="#555" stroke-width="2" vector-effect="non-scaling-stroke"/><line x1="${W + sb}" y1="-15" x2="${W + sb}" y2="0" stroke="#555" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
  }
  // מרתף: חיץ, גבול פיתוח וקו ניתוק
  if (on('basement')) {
    o.push(`<line x1="${-sb}" y1="-0.6" x2="${W + sb}" y2="-0.6" stroke="#0b5394" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
    o.push(txt(W / 2, -0.7, `גבול פיתוח מקסימלי: ${W + 2 * sb} מ', מקו בניין לקו בניין`, fsS, '#0b5394', 'middle', 700));
    for (const [x, b] of [[-sb / 2, bl], [W + sb / 2, br]]) {
      const ok = b.roof >= rule('buffer').p.min;
      o.push(txt(x, b.roof / 2 + fsS * 0.4, `חיץ ${f2(b.roof)}`, fsS, ok ? 'var(--good)' : '#b25b00', 'middle', 700));
    }
    o.push(`<line x1="0" y1="-0.2" x2="0" y2="${bl.floor + 0.5}" stroke="#0b5394" stroke-width="2.5" vector-effect="non-scaling-stroke"/><line x1="${W}" y1="-0.2" x2="${W}" y2="${br.floor + 1.3}" stroke="#0b5394" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`);
    o.push(txt(0.15, bl.floor + 0.3, 'קו ניתוק: גבול המגרש', fsS, '#0b5394', 'start'));
  }
  // סרגל עומקים וממלכות
  if (on('layers')) {
    const rx = -1.05;
    o.push(`<rect x="${rx}" y="0" width="0.95" height="3.6" fill="#fff" fill-opacity="0.9"/>`);
    for (const [k, u] of Object.entries(UTIL)) {
      const off = { tel: 0, elec: 0.16, water: 0.32, gas: 0.48, drain: 0.64, sewer: 0.8 }[k];
      o.push(`<rect x="${rx + off}" y="${u.band[0]}" width="0.13" height="${u.band[1] - u.band[0]}" fill="${u.color}" opacity="0.75"><title>${u.name}: ${u.band[0]} עד ${u.band[1]} מ'</title></rect>`);
    }
    for (let d = 0; d <= 3.5; d += 0.5) o.push(txt(rx - 0.05, d + fsS * 0.35, f1(d), fsS * 0.9, '#666', 'end'));
  }
  // תוויות רצועות
  if (state.view !== 'top' || true) for (const s of STREET.strips) {
    if (s.to < vb.x || s.from > vb.x + vb.w) continue;
    o.push(txt((s.from + s.to) / 2, -0.18 - (state.view === 'full' ? 0.2 : 0), s.name, fsS, '#777'));
  }
  // מקרא קנה מידה
  const sx = vb.x + vb.w - 0.3, sy = vb.y + vb.h - 0.25, sl = state.view === 'full' ? 5 : 1;
  o.push(`<line x1="${sx - sl}" y1="${sy}" x2="${sx}" y2="${sy}" stroke="#111" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
  o.push(txt(sx - sl / 2, sy - 0.08 - fsS * 0.2, `${sl} מ', בלי עיוות אנכי`, fsS, '#111'));
  const markup = o.join('');
  svg.innerHTML = markup;
  const mini = $('#mini');
  if (state.view !== 'full') {
    const r = mini.getBoundingClientRect(), a = r.height / (r.width || 1), w = 41, h = Math.max(w * a, 24);
    const mw = h / a;
    mini.setAttribute('viewBox', `${12.5 - mw / 2} ${-h * 0.62} ${mw} ${h}`);
    mini.innerHTML = markup + `<rect x="${vb.x}" y="${vb.y}" width="${vb.w}" height="${vb.h}" fill="none" stroke="#111" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  }
}

function txt(x, y, s, size, color = '#222', anchor = 'middle', weight = 400, cls = '') {
  const st = cls === 'tag' ? ` stroke-width="${3 / curK}"` : '';
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}" class="${cls}"${st} direction="rtl">${esc(s)}</text>`;
}

function renderSide() {
  const np = negpos(), dg = digStats(), sh = shade();
  $('#metrics').innerHTML = `
    <div class="m-h" data-tip-t="נגטיב ופוזיטיב" data-tip="איך מתחלק תת-הקרקע ברוחב הרחוב, ממפלס התשתית עד רצפת התשתיות. מת: רצועה של 50 ס&quot;מ סביב תעלה, שאי אפשר לנצל.">נגטיב ופוזיטיב של תת-הקרקע</div>
    <div class="np-bar">
      <i style="width:${np.occ}%;background:#1b1b1b"></i><i style="width:${np.dead}%;background:#b8bcc0"></i><i style="width:${np.tree}%;background:#6aa86f"></i><i style="width:${np.free}%;background:#fff"></i>
    </div>
    <div class="np-leg"><span><b>${np.occ}%</b> תפוס</span><span><b>${np.dead}%</b> מת</span><span><b>${np.tree}%</b> לעצים</span><span><b>${np.free}%</b> פנוי</span></div>
    <div class="kpis">
      <div data-tip-t="מאזן העפר" data-tip="נפח החפירה לכל מטר אורך של רחוב: חפירה כללית עד מפלס התשתית, ועוד כל התעלות ובתי הגידול. השפה של הקבלן והיזם."><b>${f1(dg.total)}</b><span>מ"ק עפר למטר רחוב</span></div>
      <div data-tip-t="צל" data-tip="החלק מרוחב הרחוב שמתחת לצמרות בגיל 30. דקל נותן כמעט אפס, עץ רחב צמרת מכסה את הרחוב."><b>${sh}%</b><span>מרוחב הרחוב בצל</span></div>
      <div data-tip-t="הפוזיטיב של האדריכל" data-tip="הרצועה הרחבה ביותר שאין בה תעלה לכל העומק: המקום לבינוי תת-קרקעי, לחניון או למאגר השהיה."><b>${f1(np.widest)}</b><span>מ' רצועה פנויה רציפה</span></div>
    </div>`;
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === state.tab));
  const body = $('#tabbody');
  if (state.tab === 'findings') body.innerHTML = findingsHTML();
  else if (state.tab === 'item') body.innerHTML = itemHTML();
  else if (state.tab === 'rules') body.innerHTML = rulesHTML();
  else body.innerHTML = logHTML();
}

const KNOW = `<div class="know"><h4>מה ידוע, מה מוערך ומה פתוח</h4><ol>
  <li><b>עובדה:</b> סדר השכבות, חוקי השכנות ו-<b>8 מידות הברזל</b>, ממסמך המתודולוגיה ומהפרוטוקול.</li>
  <li><b>עובדה:</b> בסדרות הביוב והניקוז של רחוב 25 מ', רוב המספרים מסומנים "לדוגמה" וממתינים ליועץ.</li>
  <li><b>הערכה:</b> מבחן הזעזוע דורש מקדמי המרה רשמיים מיחידות דיור לספיקה. <mark>כאן הקיבולות להמחשה בלבד.</mark></li>
  <li><b>הנחה:</b> רחוב עירוני עם מרתפים פרטיים עד גבול המגרש, ובלי מי תהום בעומק התשתיות.</li>
  <li><b>שאלה פתוחה:</b> מי מאשר את ערכי מרחב התמרון לכל תשתית?</li></ol>
  <div class="ex-promo"><b>תרגיל מנהרת התשתיות</b><span>11 שלבים: שאלה, תשובה, הסבר והמחשה.</span><button class="primary" data-exopen>פתיחת התרגיל</button></div></div>`;
function findingsHTML() {
  if (!EV.F.length) return `<p class="empty"><b>אין חריגות.</b><br>הנורמלי שקט. גררו קו או החליפו חתך כדי לראות מה נשבר.</p><p class="note">${esc(PRESETS[state.preset].note)}</p>${KNOW}`;
  const order = { err: 0, warn: 1 };
  return `<p class="note">${esc(PRESETS[state.preset].note)}</p><ol class="findings">` + EV.F.slice().sort((a, b) => order[a.sev] - order[b.sev]).map((f) =>
    `<li class="${f.sev}" data-pick="${f.ids[0]}"><div class="f-h"><b>${esc(f.short)}</b><span class="cert" title="${CERT[rule(f.k).cert].note}">${CERT[rule(f.k).cert].mark} ${rule(f.k).name}</span></div><div class="f-t">${esc(f.text)}</div></li>`).join('') + '</ol>' + KNOW;
}

function itemHTML() {
  const id = state.selected;
  const l = state.lines.find((x) => x.id === id), t = state.trees.find((x) => x.id === id);
  if (!l && !t) return `<p class="empty">בוחרים קו או עץ בחתך כדי לראות את הפיזיקה, השכנים ומרחב התמרון שלו.</p>`;
  if (t) {
    const vol = t.pitW * (t.pitD - WL) * state.spacing;
    return `<h3>בית גידול, ${sideName(t.x)}</h3>
      <div class="form">
        <label>סוג העץ<select data-g="treeType">${Object.entries(TREE_TYPES).map(([k, v]) => `<option value="${k}" ${state.treeType === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
        <label>מיקום (מ')<input type="number" step="0.05" data-t="x" value="${f2(t.x)}"></label>
        <label>רוחב בית הגידול<input type="number" step="0.05" data-t="pitW" value="${f2(t.pitW)}"></label>
        <label>עומק<input type="number" step="0.05" data-t="pitD" value="${f2(t.pitD)}"></label>
        <label class="chk"><input type="checkbox" data-g="barriers" ${state.barriers ? 'checked' : ''}> גובל שורשים ולוח בידוד תרמי</label>
      </div>
      <p><b>${f1(vol)} מ"ק</b> אדמה לעץ, במרווח של ${state.spacing} מ' בין עצים. <span class="cert">${CERT[t.cert].mark} ${CERT[t.cert].label}</span></p>
      <p class="note">משולש העץ: הציבור רוצה יער, הרשות אפס תחזוקה, וחברת החשמל עץ שנראה כמו עמוד. הצמרת מצוירת בבגרות, לא כעיגול.</p>
      ${stopHTML(id)}`;
  }
  const u = U(l), tr = trench(l);
  const nb = EV.gaps.filter((g) => g.a.id === id || g.b.id === id).map((g) => { const o = g.a.id === id ? g.b : g.a; return `<li class="${g.ok ? '' : 'err'}">${esc(o.name)}: <b>${f2(g.gap)}</b> מ' (נדרש ${f2(g.need)})</li>`; }).join('');
  return `<h3><i class="dot" style="background:${u.color}"></i>${esc(lineName(l))}</h3>
    <p><b>הפיזיקה:</b> ${u.physics}<br><b>הפתרון:</b> ${u.solution}</p>
    <div class="form">
      <label>מיקום מגבול המגרש<input type="number" step="0.05" data-l="x" value="${f2(l.x)}"></label>
      <label>עומק קודקוד<input type="number" step="0.05" data-l="crown" value="${f2(l.crown)}"></label>
      <label>קוטר או רוחב<input type="number" step="0.01" data-l="w" value="${f2(l.w)}"></label>
      <label>רוחב תעלה<input type="number" step="0.05" data-l="tw" value="${f2(l.tw)}"></label>
      <label>תמרון לרוחב ±<input type="number" step="0.05" data-l="fx" value="${f2(l.fx)}"></label>
      <label>תמרון לעומק ±<input type="number" step="0.05" data-l="fy" value="${f2(l.fy)}"></label>
      <label>קיבולת, יח"ד<input type="number" step="10" data-l="cap" value="${l.cap}"></label>
      <label>מצב<select data-l="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${l.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>ודאות<select data-l="cert">${Object.entries(CERT).map(([k, v]) => `<option value="${k}" ${l.cert === k ? 'selected' : ''}>${v.mark} ${v.label}</option>`).join('')}</select></label>
    </div>
    <p class="muted">תחתית חפירה ${f2(tr.bot)}-, ${stripAt(l.x).name}. ${tr.bot - WL > 1.2 ? 'עמוק מ-1.20 ממשטח העבודה: דיפון.' : 'בלי דיפון.'}</p>
    <h4>השכנים בחתך</h4><ul class="nb">${nb || '<li>אין שכנים צמודים.</li>'}</ul>
    ${stopHTML(id)}`;
}

function stopHTML(id) {
  return `<div class="stop"><button data-stop="${id}" class="stopbtn">עצירה: זה לא נראה נכון</button>
    <div class="stopbox" hidden><textarea placeholder="מה לא נכון, ומה הנכון? למשל: המים מתחת לביוב, זה לא נראה נכון."></textarea><button data-stopsave="${id}" class="primary">רישום התיקון</button></div></div>`;
}

function rulesHTML() {
  return `<p class="note">כל כלל נושא את רמת הוודאות שלו. שינוי ערך נרשם ביומן התיקונים, והחתך נבדק מחדש מיד.</p><ul class="rules">` +
    Object.entries(state.rules).map(([k, r]) => `<li><label class="chk"><input type="checkbox" data-rule="${k}" ${r.on ? 'checked' : ''}><b>${r.name}</b> <span class="cert" title="${CERT[r.cert].note}">${CERT[r.cert].mark} ${CERT[r.cert].label}</span></label>
      <div class="rt">${esc(fill(k))}</div>
      ${Object.keys(r.p).length ? `<div class="rp">${Object.entries(r.p).map(([p, v]) => `<input type="number" step="0.05" data-rp="${k}.${p}" value="${v}" aria-label="${p}">`).join('')}</div>` : ''}</li>`).join('') +
    `</ul><div class="legend-cert">${Object.values(CERT).map((c) => `<span><b>${c.mark}</b> ${c.label}: ${c.note}</span>`).join('')}</div>`;
}

function logHTML() {
  if (!state.log.length) return `<p class="empty">עוד אין תיקונים.<br>כשעוצרים את הכלי, התיקון נרשם כאן ונשאר גם אחרי איפוס החתך.</p>`;
  return `<ol class="log">${state.log.slice().reverse().map((e) => `<li><span class="muted">${e.t}</span> <b>${esc(e.target)}</b><div>${esc(e.text)}</div></li>`).join('')}</ol>`;
}

function renderLoad() {
  const h = HORIZON[state.horizon], demand = state.units * h.mult;
  const rows = state.lines.filter((l) => l.cap > 0).map((l) => {
    const r = demand / l.cap, pct = Math.min(r, 1.6) / 1.6 * 100;
    return `<div class="g-row ${r > 1 ? 'over' : ''}" data-pick="${l.id}"><span class="g-n"><i class="dot" style="background:${U(l).color}"></i>${esc(lineName(l))}</span><span class="g-bar"><i style="width:${pct}%"></i><em style="right:${100 / 1.6}%"></em></span><span class="g-v">${Math.round(r * 100)}%</span></div>`;
  }).join('');
  $('#loadPanel').innerHTML = `<div class="p-h"><b data-tip-t="מבחן הזעזוע" data-tip="צינור ל-100 תושבים ברחוב של 5,000. כל מד משווה את מספר יחידות הדיור לקיבולת הקו. מעבר לקו השחור: הקו לא יעמוד. בוחרים אופק זמן ורואים את ההתחדשות העירונית.">מבחן הזעזוע</b><span class="cert" title="${CERT.ex.note}">○ קיבולות לדוגמה</span></div>
    <div class="load-ctl"><label>יח"ד ברחוב היום <input type="number" id="units" value="${state.units}" step="10" min="0"></label>
    <div class="seg">${HORIZON.map((x, i) => `<button data-h="${i}" class="${state.horizon === i ? 'on' : ''}">${x.name}</button>`).join('')}</div></div>
    <div class="g-sum">${Math.round(demand)} יח"ד ${h.name}${h.mult > 1 ? ` (פי ${h.mult}, התחדשות עירונית, הנחה)` : ''}</div>${rows}`;
}

function renderRhythm() {
  const rh = rhythm(), T = tt(), H = 8.4;
  const o = [`<svg viewBox="-1 -0.4 ${rh.L + 2} ${H}" preserveAspectRatio="xMidYMid meet" class="rh-svg">`];
  o.push(`<rect x="0" y="0" width="${rh.L}" height="7" fill="#fafafa"/><line x1="0" y1="2.4" x2="${rh.L}" y2="2.4" stroke="#bbb" stroke-width="0.06"/><line x1="0" y1="4.6" x2="${rh.L}" y2="4.6" stroke="#bbb" stroke-width="0.06"/>`);
  for (const x of rh.trees) o.push(`<circle cx="${x}" cy="1.2" r="${Math.min(T.crown / 2, 4)}" fill="#a5d6a7" fill-opacity="0.45" stroke="#4c8b52" stroke-width="0.06"/><circle cx="${x}" cy="1.2" r="0.25" fill="#6d4c41"/>`);
  for (const x of rh.poles) { const d = Math.min(...rh.trees.map((t) => Math.abs(t - x))); o.push(`<rect x="${x - 0.2}" y="0.95" width="0.4" height="0.5" fill="${d < rule('rhythm').p.pole ? 'var(--bad)' : '#333'}"/>`); }
  const dBin = Math.min(...rh.trees.map((t) => Math.abs(t - rh.bin)));
  o.push(`<rect x="${rh.bin - 0.6}" y="3" width="1.2" height="1.2" fill="none" stroke="${dBin < T.crown / 2 ? 'var(--bad)' : '#333'}" stroke-width="0.12"/>`);
  for (const x of rh.manholes) o.push(`<circle cx="${x}" cy="5.8" r="0.6" fill="none" stroke="${UTIL.sewer.color}" stroke-width="0.12"/>`);
  for (const x of rh.inlets) o.push(`<rect x="${x - 0.4}" y="3.3" width="0.8" height="0.5" fill="${UTIL.drain.color}"/>`);
  for (let x = 0; x <= rh.L; x += 8) o.push(`<text x="${x}" y="7.7" font-size="0.7" text-anchor="middle" fill="#888">${x}</text>`);
  o.push('</svg>');
  $('#rhythmPanel').innerHTML = `<div class="p-h"><b data-tip-t="קצב אורכי" data-tip="רצועה במבט על לאורך הרחוב: מה שחתך אחד לא מראה. עמוד תאורה ליד גזע, או טמון קרקע מתחת לצמרת, נצבעים באדום.">קצב אורכי</b><span class="muted">48 מ' של רחוב, במבט על</span>
    <label class="sp">מרווח בין עצים <input type="range" min="6" max="12" step="0.5" id="spacing" value="${state.spacing}"> <b>${state.spacing}</b> מ'</label></div>
    ${o.join('')}
    <div class="rh-leg"><span><i class="sw" style="background:#a5d6a7"></i>צמרת</span><span><i class="sw" style="background:#333"></i>עמוד תאורה</span><span><i class="sw sq"></i>טמון קרקע</span><span><i class="sw" style="background:${UTIL.drain.color}"></i>קולטן</span><span><i class="sw ring" style="border-color:${UTIL.sewer.color}"></i>שוחת ביוב בכביש</span></div>`;
}

/* ---------- אינטראקציה ---------- */
function setRole(k) { state.role = k; state.lenses = ROLES[k].lenses.slice(); render(); }
function toggleLens(id) { const i = state.lenses.indexOf(id); if (i >= 0) state.lenses.splice(i, 1); else { state.lenses.push(id); state.lastLens = id; } render(); }
function setView(v) { state.view = v; state.vb = viewBoxFor(v); render(); }
function select(id) { state.selected = id; state.tab = 'item'; render(); }
function logEntry(target, text) { state.log.push({ t: new Date().toLocaleString('he-IL'), target, text }); }
function toast(s) { const t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600); }
function loadPreset(p) { const keepLog = state.log, seen = state.seenCover; state = freshState(p); state.log = keepLog; state.seenCover = seen; render(); toast(PRESETS[p].title); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('button,[data-pick],li[data-pick]'); if (!b) { if (!e.target.closest('.ai-menu,#aiMenuBtn')) closeMenu(); return; }
  if (b.dataset.role) return setRole(b.dataset.role);
  if (b.dataset.lens) return toggleLens(b.dataset.lens);
  if (b.dataset.view) return setView(b.dataset.view);
  if (b.dataset.tab) { state.tab = b.dataset.tab; return render(); }
  if (b.dataset.h) { state.horizon = +b.dataset.h; return render(); }
  if (b.dataset.pick) { if (b.dataset.pick === 'rhythm') { if (!state.lenses.includes('rhythm')) state.lenses.push('rhythm'); return render(); } return select(b.dataset.pick); }
  if (b.dataset.stop) { const box = b.parentElement.querySelector('.stopbox'); box.hidden = !box.hidden; if (!box.hidden) box.querySelector('textarea').focus(); return; }
  if (b.dataset.stopsave) {
    const v = b.parentElement.querySelector('textarea').value.trim(); if (!v) return;
    const id = b.dataset.stopsave, l = state.lines.find((x) => x.id === id);
    logEntry(l ? lineName(l) : 'בית גידול', v);
    if (l) l.cert = 'ex';
    state.tab = 'log'; render(); toast('התיקון נרשם. הקו סומן "לדוגמה" עד שיועץ יאשר.'); return;
  }
  if (b.dataset.act) return menuAct(b.dataset.act);
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.l) {
    const l = state.lines.find((x) => x.id === state.selected); if (!l) return;
    const k = el.dataset.l; l[k] = (k === 'status' || k === 'cert') ? el.value : +el.value;
    if (k === 'w' && U(l).kind !== 'dry') l.h = l.w;
    return render();
  }
  if (el.dataset.t) { const t = state.trees.find((x) => x.id === state.selected); if (t) { t[el.dataset.t] = +el.value; render(); } return; }
  if (el.dataset.g === 'treeType') { state.treeType = el.value; return render(); }
  if (el.dataset.g === 'barriers') { state.barriers = el.checked; return render(); }
  if (el.dataset.rule) { const r = rule(el.dataset.rule); r.on = el.checked; logEntry('כלל: ' + r.name, el.checked ? 'הופעל' : 'כובה'); return render(); }
  if (el.dataset.rp) { const [k, p] = el.dataset.rp.split('.'); const r = rule(k); const old = r.p[p]; r.p[p] = +el.value; logEntry('כלל: ' + r.name, `${p}: ${old} שונה ל-${el.value}`); return render(); }
  if (el.id === 'units') { state.units = Math.max(0, +el.value); return render(); }
  if (el.id === 'importFile') return doImport(el.files[0]);
});
document.addEventListener('input', (e) => { if (e.target.id === 'spacing') { state.spacing = +e.target.value; render(); } });

/* גרירה, זום והזזה */
let drag = null;
function toM(ev) { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
svg.addEventListener('pointerdown', (ev) => {
  const g = ev.target.closest('[data-drag]'); const m = toM(ev);
  if (g) {
    const id = g.dataset.drag, l = state.lines.find((x) => x.id === id), t = state.trees.find((x) => x.id === id);
    drag = { id, obj: l || t, isLine: !!l, sx: m.x, sy: m.y, ox: (l || t).x, oc: l ? l.crown : 0, moved: false };
  } else drag = { pan: true, sx: ev.clientX, sy: ev.clientY, vb: { ...state.vb }, moved: false };
  svg.setPointerCapture(ev.pointerId);
});
svg.addEventListener('pointermove', (ev) => {
  if (!drag) return;
  if (drag.pan) {
    const k = px(), dx = (ev.clientX - drag.sx) / k, dy = (ev.clientY - drag.sy) / k;
    if (Math.abs(dx) + Math.abs(dy) > 0.02) drag.moved = true;
    state.vb.x = drag.vb.x - dx; state.vb.y = drag.vb.y - dy; renderSVG(); return;
  }
  const m = toM(ev), dx = m.x - drag.sx, dy = m.y - drag.sy;
  if (!drag.moved && Math.hypot(dx, dy) < 0.04) return;
  drag.moved = true;
  const snap = (v) => Math.round(v / 0.05) * 0.05;
  drag.obj.x = Math.min(W - 0.2, Math.max(0.2, snap(drag.ox + dx)));
  if (drag.isLine && !ev.shiftKey) drag.obj.crown = Math.max(0.3, Math.min(4.5, snap(drag.oc + dy)));
  EV = evaluate(); renderSVG(); renderTop();
});
svg.addEventListener('pointerup', () => {
  if (!drag) return;
  const d = drag; drag = null;
  if (d.pan) { if (!d.moved) { state.selected = null; } render(); return; }
  if (!d.moved) return select(d.id);
  state.selected = d.id; state.tab = 'item'; render();
});
svg.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  const m = toM(ev), f = ev.deltaY > 0 ? 1.15 : 1 / 1.15, vb = state.vb;
  const nw = Math.min(60, Math.max(2, vb.w * f)), r = nw / vb.w;
  state.vb = { x: m.x - (m.x - vb.x) * r, y: m.y - (m.y - vb.y) * r, w: nw, h: vb.h * r };
  renderSVG();
}, { passive: false });
window.addEventListener('resize', () => { state.vb = viewBoxFor(state.view); renderSVG(); });
$('#mini').addEventListener('click', (ev) => {
  const mini = $('#mini'), p = mini.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const m = p.matrixTransform(mini.getScreenCTM().inverse());
  state.vb.x = m.x - state.vb.w / 2; state.vb.y = m.y - state.vb.h * 0.4; renderSVG();
});

/* תפריט הלוגו */
const menu = $('#aiMenu'), menuBtn = $('#aiMenuBtn');
function closeMenu() { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
menuBtn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; menuBtn.setAttribute('aria-expanded', String(!menu.hidden)); });
function menuAct(a) {
  closeMenu();
  if (a === 'cover') return showCover();
  if (a === 'exercise') return window.Exercise.show();
  if (a.startsWith('preset:')) return loadPreset(a.slice(7));
  if (a === 'export') {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const u = URL.createObjectURL(blob), el = document.createElement('a'); el.href = u; el.download = 'street-xray.json'; el.click(); URL.revokeObjectURL(u); return;
  }
  if (a === 'import') return $('#importFile').click();
  if (a === 'print') return window.print();
  if (a === 'reset') { if (confirm('לאפס את החתך, הכללים ויומן התיקונים?')) { localStorage.removeItem(KEY); state = null; state = freshState(); state.seenCover = true; render(); } }
}
function doImport(file) {
  if (!file) return; const r = new FileReader();
  r.onload = () => { try { const s = JSON.parse(r.result); if (s.v !== 1 || !s.lines) throw 0; state = s; render(); toast('החתך נטען'); } catch (e) { toast('הקובץ לא נקרא כחתך'); } };
  r.readAsText(file);
}
$('#home').addEventListener('click', (e) => { e.preventDefault(); state.tab = 'findings'; setView('under'); });

/* הסברים צפים לכל כפתור */
const tip = $('#tip');
function showTip(el) {
  const body = el.dataset.tip; if (!body) return;
  tip.querySelector('b').textContent = el.dataset.tipT || '';
  tip.querySelector('span').textContent = body;
  tip.hidden = false;
  const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
  let x = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2));
  let y = r.bottom + 8; if (y + th > window.innerHeight - 8) y = r.top - th - 8;
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
document.addEventListener('mouseover', (e) => { const el = e.target.closest('[data-tip]'); if (el) showTip(el); else tip.hidden = true; });
document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-tip]'); if (el) showTip(el); });
document.addEventListener('scroll', () => (tip.hidden = true), true);

/* כריכה */
function coverArt() {
  const o = ['<rect x="0" y="0" width="400" height="160" fill="#fff"/><line x1="0" y1="40" x2="400" y2="40" stroke="#111" stroke-width="2"/>'];
  const items = [[40, 55, 6, '#6a4fb0'], [80, 62, 7, '#d9711c'], [150, 70, 9, '#1565c0'], [205, 95, 18, '#00838f'], [270, 130, 8, '#7b5a48'], [320, 66, 5, '#b38600'], [365, 58, 7, '#d9711c']];
  items.forEach(([x, y, r, c], i) => o.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"><animate attributeName="cy" values="${y};${y + 4};${y}" dur="${4 + i * 0.7}s" repeatCount="indefinite"/></circle><rect x="${x - r - 8}" y="40" width="${2 * r + 16}" height="${y + r + 6 - 40}" fill="none" stroke="#ccc" stroke-dasharray="3 3"/>`));
  o.push('<circle cx="150" cy="70" r="9" fill="none" stroke="#e0182d" stroke-width="2"><animate attributeName="r" values="9;15;9" dur="2.4s" repeatCount="indefinite"/></circle>');
  o.push('<ellipse cx="110" cy="10" rx="30" ry="14" fill="#a5d6a7" opacity="0.6"/><line x1="110" y1="22" x2="110" y2="40" stroke="#6d4c41" stroke-width="3"/>');
  $('#coverArt').innerHTML = o.join('');
}
function showCover() { coverArt(); $('#cover').hidden = false; }
$('#coverGo').addEventListener('click', () => { $('#cover').hidden = true; state.seenCover = true; state.vb = viewBoxFor(state.view); render(); });
$('#coverShare').addEventListener('click', async () => {
  const url = location.href.split('#')[0];
  try { if (navigator.share) await navigator.share({ title: 'רנטגן הרחוב', url }); else { await navigator.clipboard.writeText(url); toast('הקישור הועתק'); } } catch (e) { /* בוטל */ }
});

state.vb = viewBoxFor(state.view || 'under');
render();
requestAnimationFrame(() => { state.vb = viewBoxFor(state.view); renderSVG(); });
if (!state.seenCover) showCover();
})();
