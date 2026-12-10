/* תרגיל מנהרת תשתיות: שאלה, תשובה, הסבר והמחשה לכל שלב.
   מקורות: "תבנית ריקה מנהרת תשתיות", "מהו המונח התכנוני הרשמי", ומצגות מנהרת התשתיות שלבים 1 עד 5 שבריפו.
   כל מידה בהמחשות מסומנת: עובדה ממסמך, הערכה, או לדוגמה. */
(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const KEY = 'street-xray-exercise-v1';
let ex = { step: 0, open: {}, notes: {}, ctl: {}, quiz: {}, self: {}, cloud: '', name: '' };
try { ex = Object.assign(ex, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* ריק */ }
const save = () => { localStorage.setItem(KEY, JSON.stringify(ex)); if (typeof cloudSave === 'function') cloudSave(); };
const C = { sewer: '#7b5a48', drain: '#00838f', water: '#1565c0', elec: '#d9711c', tel: '#6a4fb0', gas: '#b38600', bad: '#e0182d', good: '#1e8e3e', ink: '#141414', mute: '#8a8f94', soil: '#f4efe6' };

/* ---------- כלי שרטוט, ביחידות מטר ---------- */
const t = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${o.c || C.ink}" text-anchor="${o.a || 'middle'}" font-weight="${o.w || 400}" direction="rtl"${o.halo ? ` paint-order="stroke" stroke="#fff" stroke-width="${size * 0.35}"` : ''}>${s}</text>`;
const line = (x1, y1, x2, y2, c = C.ink, w = 1.2, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} vector-effect="non-scaling-stroke"/>`;
const rect = (x, y, w, h, f = 'none', s = C.ink, sw = 1, dash = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''} vector-effect="non-scaling-stroke"/>`;
const pipe = (x, y, d, c) => `<circle cx="${x}" cy="${y}" r="${d / 2}" fill="${c}" stroke="#333" stroke-width="0.8" vector-effect="non-scaling-stroke"/>`;
const arrowDef = `<defs><marker id="exA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>
  <pattern id="exSoil" width="0.6" height="0.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="0.6" stroke="#d8ccb4" stroke-width="0.05"/></pattern></defs>`;
const arrow = (x1, y1, x2, y2, c = C.ink, w = 1.6, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} marker-end="url(#exA)" vector-effect="non-scaling-stroke"/>`;
const ground = (x0, x1, depth) => `<rect x="${x0}" y="0" width="${x1 - x0}" height="${depth}" fill="${C.soil}"/><rect x="${x0}" y="0" width="${x1 - x0}" height="${depth}" fill="url(#exSoil)"/>${line(x0, 0, x1, 0, C.ink, 1.6)}`;
function person(x, s = 1) { // אדם בגובה 1.75 מ'
  const h = 1.75 * s;
  return `<g stroke="${C.ink}" stroke-width="1.3" fill="none" vector-effect="non-scaling-stroke"><circle cx="${x}" cy="${-h + 0.13 * s}" r="${0.13 * s}" fill="${C.ink}"/><line x1="${x}" y1="${-h + 0.28 * s}" x2="${x}" y2="${-0.85 * s}" vector-effect="non-scaling-stroke"/><line x1="${x}" y1="${-0.85 * s}" x2="${x - 0.18 * s}" y2="0" vector-effect="non-scaling-stroke"/><line x1="${x}" y1="${-0.85 * s}" x2="${x + 0.18 * s}" y2="0" vector-effect="non-scaling-stroke"/><line x1="${x - 0.28 * s}" y1="${-1.2 * s}" x2="${x + 0.28 * s}" y2="${-1.2 * s}" vector-effect="non-scaling-stroke"/></g>`;
}
function personAt(x, floorY) { return `<g transform="translate(0 ${floorY})">${person(x)}</g>`; }
function car(x) { return `<path d="M${x - 2.2} -0.35 h4.4 v-0.6 l-0.7 -0.6 h-2.6 l-0.7 0.6 h-0.4z" fill="#e6e6e6" stroke="${C.ink}" stroke-width="1" vector-effect="non-scaling-stroke"/><circle cx="${x - 1.4}" cy="-0.3" r="0.3" fill="${C.ink}"/><circle cx="${x + 1.4}" cy="-0.3" r="0.3" fill="${C.ink}"/>`; }
function building(x, w, floors, label, depthBasement = 0, note = '', fh = 3) {
  const h = floors * fh; let s = rect(x, -h, w, h, '#f3f3f3', '#9a9a9a');
  for (let i = 1; i < floors; i++) s += line(x, -i * fh, x + w, -i * fh, '#d6d6d6', 0.8);
  if (note) s += rect(x, -fh, w, fh, '#fff4c2', '#9a9a9a') + t(x + w / 2, -fh / 2 + 0.3, note, 0.9, { w: 700 });
  if (depthBasement) s += rect(x, 0, w, depthBasement, '#e3e8ef', '#5f6b7a');
  if (label) s += t(x + w / 2, -h - 0.8, label, 1.1, { w: 700 });
  return s;
}
function dimV(x, y1, y2, label, c = C.ink, size = 0.55) { return line(x, y1, x, y2, c, 1) + line(x - 0.2, y1, x + 0.2, y1, c, 1) + line(x - 0.2, y2, x + 0.2, y2, c, 1) + t(x - 0.3, (y1 + y2) / 2 + size * 0.35, label, size, { c, a: 'end', halo: true }); }
function dimH(x1, x2, y, label, c = C.ink, size = 0.55) { return line(x1, y, x2, y, c, 1) + line(x1, y - 0.2, x1, y + 0.2, c, 1) + line(x2, y - 0.2, x2, y + 0.2, c, 1) + t((x1 + x2) / 2, y - 0.25, label, size, { c, halo: true }); }
const svgWrap = (vb, body) => `<svg viewBox="${vb}" class="ex-svg" preserveAspectRatio="xMidYMid meet">${arrowDef}${body}</svg>`;
const toggle = (key, opts) => `<div class="ex-seg">${opts.map(([v, l], i) => `<button data-exctl="${key}" data-v="${v}" class="${(ex.ctl[key] ?? opts[0][0]) === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const slider = (key, min, max, step, def, label, unit) => { const v = ex.ctl[key] ?? def; return `<label class="ex-sl">${label} <input type="range" data-exrange="${key}" min="${min}" max="${max}" step="${step}" value="${v}"> <b>${v}</b> ${unit}</label>`; };
const val = (k, d) => ex.ctl[k] ?? d;

/* ---------- ההמחשות ---------- */
const ILL = {
  case() {
    let s = ground(-14, 39, 9);
    s += building(-13, 11, 10, 'צפון: מגורים, 10 קומות', 3.5, 'מבנה ציבור');
    s += building(27, 11, 10, 'דרום: מגורים, 10 קומות', 3.5, 'מסחר');
    s += rect(-2, -0.15, 6.1, 0.15, '#d8d8d8', 'none') + rect(20.9, -0.15, 6.1, 0.15, '#d8d8d8', 'none');
    s += car(9) + car(16) + person(1) + person(23.5);
    s += `<rect x="0" y="0.8" width="25" height="6" fill="#fff" fill-opacity="0.6" stroke="${C.bad}" stroke-width="1.6" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>`;
    s += t(12.5, 4.2, 'איפה, ובאיזו צורה?', 1.6, { c: C.bad, w: 800 });
    s += dimH(-2, 27, -32.5, 'רחוב לפני התחדשות עירונית', C.ink, 0.9);
    return svgWrap('-15 -36 55 46', s);
  },
  terms() {
    const card = (x, title, body, draw) => `<g transform="translate(${x} 0)"><rect x="0" y="0" width="9" height="7.2" fill="#fafafa"/>${draw}${t(4.5, 5.4, title, 0.62, { w: 800 })}${t(4.5, 6.3, body, 0.42, { c: '#555' })}</g>`;
    let s = '';
    s += card(0, 'קו תשתית תת-קרקעי', 'החוק והתקנות', line(1, 2.4, 8, 2.4, C.water, 3) + line(1, 2.4, 8, 2.4, '#fff', 0.6, '2 3'));
    s += card(9.6, 'מובל אחוד / רצועה', 'תמ"א 1, מינהל התכנון', rect(1.6, 1.2, 5.8, 2.4, '#fff', C.ink, 1.2) + pipe(3, 2.4, 0.8, C.water) + pipe(4.5, 2.4, 0.6, C.elec) + pipe(6, 2.4, 0.6, C.tel));
    s += card(19.2, 'מנהרת תשתיות', 'מפרטים הנדסיים', rect(1.4, 0.6, 6.2, 3.6, '#fff', C.ink, 1.6) + `<g transform="translate(0 4.2) scale(0.9)">${person(5)}</g>` + pipe(2.4, 1.4, 0.7, C.water) + pipe(2.4, 2.4, 0.5, C.elec));
    s += card(28.8, 'תת"ק', 'מפות מדידה וביצוע', line(1, 1.4, 8, 1.4, C.tel, 1.4, '4 2') + line(1, 2.4, 8, 2.4, C.elec, 1.4, '4 2') + line(1, 3.4, 8, 3.4, C.sewer, 1.4, '4 2'));
    return svgWrap('-0.5 -0.5 38.8 8.2', s);
  },
  size() {
    const w = +val('tw', 8), h = +val('th', 3.5), cover = 1.5, wall = 0.4;
    const x0 = 12.5 - w / 2;
    let s = ground(-2, 27, cover + h + 3);
    s += rect(x0 - wall, cover - wall, w + 2 * wall, h + 2 * wall, '#bdbdbd', C.ink, 1.2) + rect(x0, cover, w, h, '#fff', C.ink, 1);
    s += personAt(x0 + 1.2, cover + h) + `<g transform="translate(${x0 + w - 3.2} ${cover + h})">${car(0).replace(/-0\.35/g, '-0.35')}</g>`;
    s += pipe(x0 + w - 0.6, cover + 0.6, 0.6, C.water) + pipe(x0 + w - 1.4, cover + 0.6, 0.5, C.elec) + pipe(x0 + w - 2.1, cover + 0.6, 0.4, C.tel);
    s += dimH(x0, x0 + w, cover + h + 1.2, `רוחב ${w} מ'`, C.ink, 0.6) + dimV(x0 - 1.1, cover, cover + h, `גובה ${h} מ'`, C.ink, 0.6);
    s += dimV(x0 + w + 1.2, 0, cover - wall, '? כיסוי', C.bad, 0.6);
    s += person(2) + t(2, -2.2, 'אדם 1.75', 0.5, { c: '#555' });
    return svgWrap('-2 -3 29 ' + (cover + h + 6), s);
  },
  hierarchy() {
    const rows = [['sewer', 'ביוב', 'גרביטציה: שיפוע רציף ועומק', 0.25], ['drain', 'ניקוז', 'גרביטציה וקוטר גדול', 0.4], ['water', 'מים', 'לחץ: לא צריך שיפוע', 0.9], ['gas', 'גז', 'בטיחות: הרחקה מחללים', 0.9], ['elec', 'חשמל', 'חום ומוקדים לאורך הרחוב', 1.2], ['tel', 'תקשורת', 'רדוד וגמיש', 1.6]];
    let s = t(19, -1.4, 'מרחב תמרון לרוחב, ± מטרים (לדוגמה, מתוך הכלי)', 0.7, { c: '#555' });
    rows.forEach(([k, n, why, fx], i) => {
      const y = i * 2.1;
      s += t(-0.4, y + 0.55, n, 0.8, { a: 'end', w: 800 }) + rect(0, y, 30, 1.1, '#f3f3f3', 'none');
      s += rect(15 - fx * 8, y, fx * 16, 1.1, C[k], 'none') + line(15, y - 0.2, 15, y + 1.3, C.ink, 1);
      s += t(31, y + 0.55, why, 0.6, { a: 'start', c: '#444' });
    });
    s += arrow(0, 13.4, 30, 13.4, C.mute, 1.2) + t(1, 14.3, 'מכתיב את החתך', 0.6, { a: 'start', c: C.bad, w: 700 }) + t(29, 14.3, 'מתכופף', 0.6, { a: 'end', c: C.good, w: 700 });
    return svgWrap('-6 -2.5 52 18', s);
  },
  shaft() {
    const after = val('shaft', 'after') === 'after';
    let s = ground(-14, 30, 9);
    s += building(-13, 11, 4, 'מבנה ציבור עם חניון', 6, '');
    s += rect(-13, 2.9, 11, 0.12, '#5f6b7a', 'none');
    s += building(26, 4, 4, '', 3.5);
    s += rect(-17, -0.01, 4, 0.01) + t(-15.5, -0.5, 'חצר שירות', 0.7, { c: '#555' });
    s += rect(1.5, 2.2, 6, 3.4, '#fff', C.ink, 1.6) + t(4.5, 4.2, 'מנהרה', 0.8, { w: 700 });
    if (after) {
      s += rect(-4.4, -2, 2, 7.6, '#fff4c2', C.ink, 1.4) + line(-2.4, 3.9, 1.5, 3.9, C.ink, 1.4) + line(-2.4, 4.9, 1.5, 4.9, C.ink, 1.4);
      s += t(-3.4, -2.6, 'פיר אנכי', 0.8, { c: C.ink, w: 800 }) + arrow(-3.4, 4.6, -3.4, -1.5, C.good, 1.8);
      s += arrow(-8, -0.6, -4.6, -0.6, C.good, 1.6, '4 3') + t(-10.5, -1.1, 'גישה מאחור', 0.65, { c: C.good, w: 700 });
    } else s += t(4.5, 7.2, 'נקודת מגע עם המבנה: עוד לא הוגדרה', 0.7, { c: C.bad, w: 700 });
    return svgWrap('-18 -15 50 25', s);
  },
  sewer() {
    const st = +val('slope', 0.5), pmin = 0.5; // אחוזים
    let s = ground(-12, 37, 6);
    s += building(-11, 9, 3, 'בניין', 3) + building(28, 9, 3, 'בניין', 3);
    s += rect(-2, -0.15, 6, 0.15, '#d8d8d8', 'none') + rect(21, -0.15, 6, 0.15, '#d8d8d8', 'none');
    s += line(-2, 1.6, 12.2, 3.0, C.sewer, 2.2) + line(27, 1.6, 12.8, 3.0, C.sewer, 2.2);
    s += pipe(12.5, 3.25, 0.5, C.sewer) + t(12.5, 4.6, 'קו ראשי: הנמוך מכולם', 0.7, { c: C.sewer, w: 800 });
    s += t(4.5, 1.7, 'חיבור בשיפוע', 0.6, { c: '#555', halo: true }) + t(20.5, 1.7, 'חיבור בשיפוע', 0.6, { c: '#555', halo: true });
    // חתך אורך: 120 מ' של רחוב, מוקטן
    const L = 120, sx = 49 / L, y0 = 8.5, ex = 18; // הגזמה אנכית של השיפועים, מסומנת בבירור
    const deep0 = 2.0;
    const surf = (x) => y0 + (st / 100) * x * ex * sx; // ירידת הרחוב
    const pipeSlope = Math.max(st, pmin);
    const pipeY = (x) => surf(0) + deep0 + (pipeSlope / 100) * x * ex * sx;
    let s2 = `<g transform="translate(-12 0)">`;
    s2 += `<path d="M0 ${surf(0)} L${L * sx} ${surf(L)} L${L * sx} ${pipeY(L) + 1.5} L0 ${pipeY(0) + 1.5} Z" fill="${C.soil}"/>`;
    s2 += line(0, surf(0), L * sx, surf(L), C.ink, 1.6) + line(0, pipeY(0), L * sx, pipeY(L), C.sewer, 2.4);
    for (let x = 0; x <= L; x += 40) s2 += line(x * sx, surf(x), x * sx, pipeY(x), C.mute, 1, '3 2');
    const d0 = deep0, d1 = deep0 + ((pipeSlope - st) / 100) * L;
    s2 += t(0.3, surf(0) - 0.4, `עומק ${d0.toFixed(1)} מ'`, 0.6, { a: 'end', w: 700 }) + t(L * sx - 0.3, surf(L) - 0.4, `עומק ${d1.toFixed(1)} מ'`, 0.6, { a: 'start', w: 700, c: d1 > 3.5 ? C.bad : C.ink });
    s2 += t(L * sx / 2, surf(L / 2) + 5.6, `חתך אורך 120 מ', בהגזמה אנכית. שיפוע מינימלי לדוגמה: ${pmin}%`, 0.55, { c: '#555' });
    s2 += '</g>';
    return svgWrap('-13 -11 51 28', s + s2);
  },
  pump() {
    const fixed = val('pump', 'fix') === 'fix', water = val('pumpWater', 'yes') === 'yes';
    let s = ground(-12, 30, 9);
    s += building(-11, 10, 3, 'בניין עם מרתף עמוק', 6.5);
    s += pipe(14, 3.0, 0.6, C.sewer) + t(14, 4.3, 'ביוב עירוני', 0.65, { c: C.sewer, w: 700 });
    s += rect(13.1, 0, 1.8, 3.3, 'none', C.sewer, 1.2) + t(14, -0.4, 'שוחה', 0.55, { c: C.sewer });
    if (fixed) {
      s += rect(-4, 5.2, 2.2, 1.3, '#e7f0e8', C.good, 1.6) + t(-2.9, 7.3, 'בור איסוף', 0.6, { c: C.good, w: 700 });
      s += `<path d="M-2.9 5.2 V2.0 H13.1" fill="none" stroke="${C.good}" stroke-width="2.4" vector-effect="non-scaling-stroke" marker-end="url(#exA)"/>`;
      s += t(5, 1.6, 'קו סניקה: עולה ומתחבר בשוחה', 0.65, { c: C.good, w: 700, halo: true });
    } else {
      s += `<path d="M-1 5.8 L13.7 3.4" fill="none" stroke="${C.bad}" stroke-width="2.4" vector-effect="non-scaling-stroke" marker-end="url(#exA)"/>`;
      s += t(6, 5.4, 'חדירה לתחתית הצינור', 0.65, { c: C.bad, w: 700, halo: true });
    }
    if (water) s += pipe(19, 1.3, 0.35, C.water) + t(19, 0.6, 'מים: בלחץ, רדוד יותר', 0.55, { c: C.water, w: 700, halo: true });
    s += dimV(-12.5, 0, 6.5, "6.5 מ'", '#5f6b7a', 0.55);
    return svgWrap('-14 -11 45 21', s);
  },
  water() {
    const wrong = val('wsx', 'ai') === 'ai';
    let s = ground(-2, 27, 4.5);
    s += rect(-2, -0.15, 6.1, 0.15, '#d8d8d8', 'none') + rect(20.9, -0.15, 6.1, 0.15, '#d8d8d8', 'none');
    const wy = wrong ? 3.4 : 1.1, sy = 2.6;
    s += pipe(12, sy, 0.5, '#e0c04a') + t(12, sy + 0.95, 'ביוב: עמוק, תלוי שיפוע', 0.55, { w: 700, halo: true });
    s += pipe(9.5, wy, 0.35, C.water) + t(9.5, wy - 0.45, 'מים', 0.6, { c: C.water, w: 800, halo: true });
    s += pipe(5, 0.9, 0.35, '#7e57c2') + t(5, 0.35, 'חשמל', 0.55, { c: '#7e57c2', w: 700, halo: true });
    if (wrong) s += `<circle cx="9.5" cy="${wy}" r="0.75" fill="none" stroke="${C.bad}" stroke-width="2.2" vector-effect="non-scaling-stroke"/>` + t(16.5, 3.9, 'המים מתחת לביוב: דליפה תזהם', 0.6, { c: C.bad, w: 800, halo: true });
    else s += arrow(9.5, 1.6, 9.5, 2.3, C.good, 1.2) + t(16.5, 1.2, 'המים מעל הביוב, או לפחות לא מתחתיו', 0.6, { c: C.good, w: 800, halo: true });
    return svgWrap('-2.5 -1.6 30 7', s);
  },
  drain() {
    let s = ground(-3, 28, 4.5);
    s += building(-12, 9, 2, '', 0) + rect(-2.5, -0.15, 6.1, 0.15, '#d8d8d8', 'none');
    for (let i = 0; i < 9; i++) s += line(4 + i * 1.6, -5 + (i % 2) * 0.6, 3.6 + i * 1.6, -3.8 + (i % 2) * 0.6, C.drain, 1);
    s += t(10, -5.6, 'מי גשם מפני הרחוב', 0.65, { c: C.drain, w: 700 });
    s += arrow(5.5, -0.4, 4.0, -0.05, C.drain, 1.6) + rect(3.6, 0, 0.8, 1.1, '#fff', C.drain, 1.4) + t(4, 1.8, 'קולטן באבן השפה', 0.55, { c: C.drain, w: 700, halo: true });
    s += line(4, 1.1, 7.5, 2.0, C.drain, 1.6) + pipe(8.3, 2.1, 1.0, C.drain) + t(8.3, 3.35, 'ניקוז: קוטר גדול', 0.55, { c: C.drain, w: 700, halo: true });
    s += pipe(16, 2.7, 0.4, C.sewer) + t(16, 3.6, 'ביוב: מהבניינים', 0.55, { c: C.sewer, w: 700, halo: true }) + `<path d="M-3 1.4 L15.6 2.6" stroke="${C.sewer}" stroke-width="1.4" stroke-dasharray="4 3" fill="none" vector-effect="non-scaling-stroke"/>`;
    return svgWrap('-12.5 -7 41 12', s);
  },
  extremes() {
    const wide = val('ext', 'wide') === 'wide';
    let s = ground(-14, 39, 10);
    s += building(-13, 11, 4, 'צפון: ציבור בקרקע', 3.5, 'ציבור') + building(27, 11, 4, 'דרום: מסחר בקרקע', 3.5, 'מסחר');
    s += t(-7.5, -14.2, '10 קומות, קטוע', 0.7, { c: '#777' }) + t(32.5, -14.2, '10 קומות, קטוע', 0.7, { c: '#777' });
    s += rect(-2, -0.15, 6.1, 0.15, '#d8d8d8', 'none') + rect(20.9, -0.15, 6.1, 0.15, '#d8d8d8', 'none');
    if (wide) {
      s += rect(7.6, 1.2, 9.8, 4.4, '#bdbdbd', C.ink, 1.4) + rect(8, 1.6, 9, 3.6, '#fff', C.ink, 1) + personAt(9.2, 5.2);
      [10.6, 11.8, 13, 14.2, 15.4].forEach((x, i) => { s += pipe(x, 2.2, 0.45, [C.water, C.elec, C.tel, C.gas, C.water][i]); });
      s += rect(13.6, 3.2, 3, 1.6, 'none', C.mute, 1, '3 2') + t(15.1, 4.2, 'רזרבה', 0.5, { c: '#666' });
      s += dimH(8, 17, 6.4, "רוחב 9 מ' (לדוגמה)", C.ink, 0.6) + dimV(18.4, 1.6, 5.2, "3.6", C.ink, 0.55);
      s += t(12.5, -1.2, 'מעל: נוכחות גדולה מתחת למסעה', 0.7, { c: C.bad, w: 700 });
      [2, 23].forEach((x) => { s += `<ellipse cx="${x}" cy="-7" rx="3.6" ry="2.8" fill="#cfe8d0" stroke="#4c8b52" vector-effect="non-scaling-stroke"/>` + line(x, 0, x, -4.2, '#6d4c41', 2.4); });
    } else {
      s += rect(0.4, 1.0, 3.8, 7.6, '#bdbdbd', C.ink, 1.4) + rect(0.8, 1.4, 3, 3.2, '#fff', C.ink, 1) + rect(0.8, 5.0, 3, 3.2, '#fff', C.ink, 1);
      s += personAt(1.6, 4.6) + personAt(1.6, 8.2);
      s += pipe(3.2, 2.0, 0.4, C.water) + pipe(3.2, 2.8, 0.4, C.elec) + pipe(3.2, 5.6, 0.4, C.tel) + pipe(3.2, 6.4, 0.4, C.gas);
      s += rect(-3.4, -2, 1.8, 10.6, '#fff4c2', C.ink, 1.2) + line(-1.6, 3, 0.4, 3, C.ink, 1.2) + t(-2.5, -2.6, 'פיר', 0.6, { w: 800 });
      s += dimV(5.2, 1.4, 8.2, "2 מפלסים, כ-7 מ'", C.ink, 0.55);
      s += t(14, -1.2, 'מעל: רוב הרחוב פנוי לעצים ולמרתפים', 0.7, { c: C.good, w: 700 });
      [8, 13, 18, 23].forEach((x) => { s += `<ellipse cx="${x}" cy="-7.5" rx="3.4" ry="3.0" fill="#cfe8d0" stroke="#4c8b52" vector-effect="non-scaling-stroke"/>` + line(x, 0, x, -4.5, '#6d4c41', 2.4) + rect(x - 1, 0.35, 2, 1.2, 'none', '#4c8b52', 1, '3 2'); });
    }
    s += pipe(12.5, 7.2, 0.5, C.sewer) + t(12.5, 8.4, 'ביוב גרביטציוני: נשאר מחוץ למנהרה? שאלה פתוחה', 0.55, { c: C.sewer, w: 700, halo: true });
    return svgWrap('-15 -16 55 27', s);
  },
  lessons() {
    const items = [['אי-ידיעה', 'חומר עבודה'], ['סקיצה', 'היא שאלה'], ['ביקורת', 'מצמצמת לדבר אחד'], ['השלב הבא', 'נולד מהקודם'], ['תיקון הבינה', 'חלק מהמתודה']];
    let s = '';
    items.forEach(([a, b], i) => { const x = i * 8; s += rect(x, 0, 7, 4.2, i === 4 ? '#fff4c2' : '#f3f3f3', 'none') + t(x + 3.5, 1.9, a, 0.8, { w: 800 }) + t(x + 3.5, 3.0, b, 0.6, { c: '#444' }) + (i < 4 ? arrow(x + 7.1, 2.1, x + 7.9, 2.1, C.mute, 1.2) : ''); });
    return svgWrap('-0.5 -0.8 40 5.6', s);
  }
};

/* ---------- הפתרון הוויזואלי: שרטוט עם מידות, שמות ומספרי הפניה ---------- */
const co = (x, y, n, r = 0.55) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ink}"/><text x="${x}" y="${y + r * 0.4}" font-size="${r * 1.15}" fill="#fff" text-anchor="middle" font-weight="800">${n}</text>`;
const box = (x, y, w, h, label, f = '#fff', size = 0.6, c = C.ink) => rect(x, y, w, h, f, C.ink, 1.1) + t(x + w / 2, y + h / 2 + size * 0.36, label, size, { w: 700, c });
const lab = (x, y, s, size = 0.55, o = {}) => t(x, y, s, size, Object.assign({ halo: true }, o));
const toR = (x, y, s, size = 0.55, o = {}) => lab(x, y, s, size, Object.assign({ a: 'end' }, o)); // טקסט שנמשך ימינה מ-x
const toL = (x, y, s, size = 0.55, o = {}) => lab(x, y, s, size, Object.assign({ a: 'start' }, o)); // טקסט שנמשך שמאלה מ-x
function dV(x, y1, y2, label, c = C.ink, size = 0.5) { return line(x, y1, x, y2, c, 1) + line(x - 0.2, y1, x + 0.2, y1, c, 1) + line(x - 0.2, y2, x + 0.2, y2, c, 1) + toL(x - 0.3, (y1 + y2) / 2 + size * 0.35, label, size, { c }); }
function dVr(x, y1, y2, label, size = 0.5, c = C.ink) { return line(x, y1, x, y2, c, 1) + line(x - 0.2, y1, x + 0.2, y1, c, 1) + line(x - 0.2, y2, x + 0.2, y2, c, 1) + toR(x + 0.3, (y1 + y2) / 2 + size * 0.35, label, size, { c }); }
function dH(x1, x2, y, label, c = C.ink, size = 0.5) { return line(x1, y, x2, y, c, 1) + line(x1, y - 0.2, x1, y + 0.2, c, 1) + line(x2, y - 0.2, x2, y + 0.2, c, 1) + lab((x1 + x2) / 2, y - 0.25, label, size, { c }); }
const tree = (x, r = 2.6, h = 4) => `<ellipse cx="${x}" cy="${-h - r * 0.7}" rx="${r}" ry="${r * 0.8}" fill="#cfe8d0" stroke="#4c8b52" vector-effect="non-scaling-stroke"/>` + line(x, 0, x, -h, '#6d4c41', 2.2);

const SOL = {
  case: { svg() {
      let s = t(32, 0.6, 'שכבה 1: התשתית', 0.75, { w: 800 }) + t(8, 0.6, 'שכבה 2: המקום', 0.75, { w: 800 });
      ['מונח', 'תפקיד', 'מראה', 'מידות', 'מרכיבים'].forEach((n, i) => { s += box(26, 1.5 + i * 2.3, 12, 1.8, n, '#f3f3f3'); });
      ['מצב קיים', 'תכניות חלות', 'מדידות', 'בינוי מרבי'].forEach((n, i) => { s += box(2, 1.5 + i * 2.3, 12, 1.8, n, '#f3f3f3'); });
      s += box(16.3, 5.4, 7.4, 3, 'חלופות', '#fff4c2', 0.85);
      s += arrow(25.8, 6.9, 23.9, 6.9, C.ink, 1.6) + arrow(14.2, 6.9, 16.1, 6.9, C.ink, 1.6);
      s += t(20, 9.6, 'רק אחרי שתי השכבות', 0.55, { c: '#555' });
      s += co(38.9, 0.4, 1) + co(14.9, 0.4, 2) + co(20, 4.6, 3);
      return svgWrap('0 -0.6 40 13.4', s); },
    read: ['<b>שכבת התשתית</b>: חמש שאלות על האלמנט עצמו, לפני שיודעים איפה הוא.', '<b>שכבת המקום</b>: ארבעה מקורות מידע על הרחוב הספציפי.', 'החלופות נולדות <b>רק במפגש</b> של שתי השכבות. מי שמתחיל מהתיבה הצהובה מדלג על שתיהן.'] },
  terms: { svg() {
      let s = ground(-15, 31, 9);
      s += rect(3.6, 1.6, 8.8, 4.8, '#bdbdbd', C.ink, 1.2) + rect(4, 2, 8, 4, '#fff', C.ink, 1);
      s += personAt(5.6, 6) + pipe(10.8, 2.8, 0.6, C.water) + pipe(10.8, 3.8, 0.5, C.elec) + pipe(10.8, 4.8, 0.45, C.tel);
      s += `<rect x="9.9" y="2.2" width="1.8" height="3.3" fill="none" stroke="${C.good}" stroke-width="1.4" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>`;
      s += line(-14, 7.6, 30, 7.6, C.mute, 1, '6 3');
      s += line(11.2, 2.8, 17.2, 1.2, C.mute, 0.8) + co(17.8, 1.2, 1) + toR(18.6, 1.4, 'קו תשתית תת-קרקעי: כל קו (החוק)');
      s += line(11.8, 3.8, 17.2, 4.2, C.mute, 0.8) + co(17.8, 4.2, 2) + toR(18.6, 4.4, 'מובל אחוד: כמה קווים יחד (תמ"א 1)');
      s += line(5.6, 4.6, -1.2, 3, C.mute, 0.8) + co(-1.8, 3, 3) + toL(-2.6, 3.2, 'מנהרת תשתיות: אדם הולך בתוכה');
      s += line(3, 7.6, -1.2, 6.3, C.mute, 0.8) + co(-1.8, 6.3, 4) + toL(-2.6, 6.5, 'תת"ק: מה שמסומן במפת המדידה');
      s += t(8, -1, 'אותו אלמנט, ארבע נקודות מבט', 0.7, { w: 800 });
      return svgWrap('-15 -2.2 46 11', s); },
    read: ['<b>הקו עצמו</b>: החוק רואה כל צינור כ"קו תשתית תת-קרקעי".', '<b>האיגוד</b> (המסגרת הירוקה): תמ"א 1 מתעניינת בכך שכמה קווים חולקים רצועה אחת.', '<b>החלל</b>: המפרט ההנדסי מתאר מבנה שאדם הולך בתוכו.', '<b>המיפוי</b> (הקו המקווקו): במפות מדידה וביצוע זה תת"ק, מה שצריך לאתר ולחשוף.'] },
  size: { svg() {
      let s = ground(-4, 30, 9.5), cx = 13, top = 1.6;
      s += rect(cx - 6, top, 12, 5, 'none', C.mute, 1.2, '5 3') + rect(cx - 4, top, 8, 3.5, '#fff', C.ink, 1.8) + rect(cx - 2, top, 4, 3, 'none', C.mute, 1.2, '2 2');
      s += personAt(cx - 3, top + 3.5);
      s += dH(cx - 6, cx + 6, top + 6.2, "12 מ' (מקסימום)", C.mute) + dH(cx - 4, cx + 4, top + 4.4, "8 מ' (הערכה)", C.ink) + dH(cx - 2, cx + 2, top - 0.5, "4 מ' (מינימום)", C.mute);
      s += dV(cx - 6.6, top, top + 5, "5 מ'", C.mute) + dV(cx + 4.6, top, top + 3.5, "3.5", C.ink) + dV(cx + 2.4, top, top + 3, "3", C.mute);
      s += dV(cx + 8, 0, top, '? כיסוי', C.bad) + toR(cx + 6.4, top + 5.6, '? עובי קיר', 0.5, { c: C.bad });
      s += t(cx - 3, top + 1.4, '1.75', 0.42, { c: '#555' });
      s += co(cx + 1.8, top + 1.9, 1) + co(cx + 5.6, top + 0.6, 2) + co(cx - 3.9, top + 1.2, 3, 0.45) + co(cx + 9, 0.8, 4);
      return svgWrap('-4 -1 34 11', s); },
    read: ['<b>קו שחור עבה</b>: ההערכה, 8 על 3.5 מ\' לדוגמה.', '<b>קווים אפורים מקווקוים</b>: הטווח מהתרגיל, מ-4 על 3 מ\' ועד 12 על 5 מ\'.', '<b>האדם</b> (1.75 מ\') נותן קנה מידה. בלעדיו אי אפשר לבדוק את ההערכה בעין.', '<b>באדום</b>: מה שעוד לא ידוע. עומק הכיסוי ועובי הקיר הם שאלות ליועץ, לא מספרים.'] },
  hierarchy: { svg() {
      let s = ground(-1, 26, 5) + rect(-1, -0.15, 5.1, 0.15, '#d8d8d8', 'none') + rect(20.9, -0.15, 5.1, 0.15, '#d8d8d8', 'none');
      const P = [['sewer', 'ביוב', 12.5, 3.3, 0.5], ['drain', 'ניקוז', 15.6, 2.5, 0.9], ['water', 'מים', 8.6, 1.4, 0.35], ['gas', 'גז', 18.6, 1.2, 0.3], ['elec', 'חשמל', 2.6, 1.0, 0.35], ['tel', 'תקשורת', 22.6, 0.7, 0.3]];
      P.forEach(([k, n, x, y, d], i) => { s += pipe(x, y, d, C[k]) + lab(x, y + d / 2 + 0.65, n, 0.5, { c: C[k], w: 700 }) + co(x + d / 2 + 0.55, y - 0.35, i + 1, 0.4); });
      s += arrow(25.6, 0.4, 25.6, 4.2, C.mute, 1) + t(25.3, 4.7, 'עמוק', 0.45, { c: '#555', a: 'start' });
      s += t(12.5, -0.8, 'המספר: סדר הכניסה לסקיצה. המיקום סכמטי, לדוגמה', 0.5, { c: '#555' });
      return svgWrap('-1.5 -1.6 28.5 7', s); },
    read: ['<b>ביוב</b> נכנס ראשון: הוא קובע עומק ושיפוע, ולכן תופס את המרכז והעומק.', '<b>ניקוז</b>: גם הוא בכבידה, ובקוטר גדול.', '<b>מים</b>: בלחץ, מתכופף סביב הקווים שנקבעו, ומעל הביוב.', '<b>גז</b>: נקבע לפי הרחקות בטיחות.', '<b>חשמל</b> ו<b>תקשורת</b> (6): רדודים וגמישים, נכנסים אחרונים.'] },
  shaft: { svg() {
      let s = rect(-1, 0, 42, 25, '#eeeeee', 'none') + rect(-1, 0, 42, 4, '#f7f7f7', 'none') + rect(-1, 21, 42, 4, '#f7f7f7', 'none');
      s += rect(-1, 8.5, 42, 8, '#dbe7f5', '#5f7fa8', 1.2, '6 3') + t(27, 12.9, 'מנהרה מתחת למסעה, לאורך הרחוב', 1.19, { c: '#3d5f8a', w: 700 });
      s += rect(4, -10, 26, 10, '#f3f3f3', '#9a9a9a', 1.2) + t(10, -6.2, 'מבנה ציבור', 1.44, { w: 800 }) + rect(5, -9, 24, 8, 'none', C.mute, 1, '3 2') + t(10, -4.6, 'חניון ציבורי, מתחת', 0.94, { c: '#555' });
      s += rect(12, -16, 12, 6, 'none', C.good, 1.2, '4 2') + toL(11.6, -13.2, 'חצר שירות', 1.1, { c: C.good, w: 700 });
      s += rect(17, -12, 2, 20.5, '#fff4c2', C.ink, 1, '3 2') + rect(16.5, -14.5, 3, 3, '#ffd54f', C.ink, 1.6) + t(18, -12.6, 'פיר', 0.94, { w: 800 });
      s += arrow(29, -13, 19.8, -13, C.good, 1.6) + toR(25, -13.4, 'גישת שירות', 0.85, { c: C.good });
      s += dH(16.5, 19.5, -15.2, "3 מ'", C.ink, 0.8) + dV(-0.4, 0, 25, "25 מ'", C.mute, 0.9);
      s += arrow(26, 2, 26, 0.3, C.ink, 1.2) + toR(26.8, 2.6, 'החזית נשארת לרחוב', 0.85);
      s += co(40, 10.6, 1, 0.8) + co(20, 3, 2, 0.8) + co(20.4, -14.9, 3, 0.8) + co(23.4, -16.4, 4, 0.8) + co(25.2, 3.4, 5, 0.8);
      s += t(20, -18, 'מבט על', 1.36, { w: 800 });
      return svgWrap('-2 -19.5 44 45', s); },
    read: ['<b>המנהרה</b> (כחול מקווקו) רצה לאורך הרחוב, מתחת למסעה.', '<b>חיבור ניצב</b> (צהוב בהיר) עובר מתחת למבנה ומחבר את המנהרה לפיר.', '<b>הפיר</b> (צהוב, 3 על 3 מ\' לדוגמה): הדרך האנכית פנימה, כמו פיר מדרגות או מעליות.', '<b>חצר השירות</b> מאחור: משם נכנסים, ולא דרך החניון.', '<b>החזית</b> נשארת פעילה לרחוב, בלי פתח טכני.'] },
  sewer: { svg() {
      const sx = 1 / 3, vy = 2; // אורך: 3 מ' ביחידה. עומק: חצי מטר ביחידה. הגזמה פי 6
      let s = `<rect x="0" y="0" width="40" height="${3.2 * vy}" fill="${C.soil}"/>` + line(0, 0, 40, 0, C.ink, 1.8) + t(20, -0.5, 'פני רחוב שטוח', 0.55, { c: '#555' });
      const d = (m) => 2.0 + 0.005 * m;
      s += line(0, d(0) * vy, 40, d(120) * vy, C.sewer, 2.6);
      [0, 40, 80, 120].forEach((m) => { const x = m * sx; s += rect(x - 0.35, 0, 0.7, d(m) * vy, '#fff', C.mute, 1) + lab(x, d(m) * vy + 1, `${d(m).toFixed(1)} מ'`, 0.55, { w: 700, c: m === 120 ? C.bad : C.ink }) + lab(x, -1.3, `${m} מ'`, 0.45, { c: '#777' }); });
      s += box(11, 2.2, 18, 1.6, "ירידה = 0.5% × 120 מ' = 0.6 מ'", '#fff4c2', 0.55);
      s += co(-0.9, d(0) * vy, 1) + co(20, d(60) * vy - 0.9, 2) + co(13.3, -2.3, 3, 0.45) + co(40.9, d(120) * vy, 4);
      s += t(20, 3.2 * vy + 1, 'חתך אורך, הגזמה אנכית פי 6. המספרים לדוגמה, לא לתכנון', 0.5, { c: '#555' });
      return svgWrap('-2 -3.2 44 11.8', s); },
    read: ['<b>עומק התחלה</b>: 2.0 מ\' לדוגמה, נמוך מחיבורי הבניינים שמגיעים בשיפוע.', '<b>הקו החום</b> יורד בשיפוע מינימלי רציף, 0.5% לדוגמה.', '<b>השוחות</b> (המלבנים הלבנים) כל 40 מ\', ובכל אחת עומק גדול יותר.', '<b>עומק הסוף</b>: 2.6 מ\'. ברחוב שטוח, כל 120 מ\' מוסיפים 0.6 מ\' עומק, ולכן ברחוב ארוך צריך לבדוק שאיבה.'] },
  pump: { svg() {
      let s = ground(-14, 32, 9.5);
      s += building(-12, 10, 3, 'בניין עם מרתף', 6.5);
      s += rect(-5.2, 6.5, 2.2, 1.4, '#e7f0e8', C.good, 1.4) + `<circle cx="-4.1" cy="7.1" r="0.45" fill="#fff" stroke="${C.good}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
      s += `<path d="M-4.1 6.6 V1.4 H11.9" fill="none" stroke="${C.good}" stroke-width="2.4" vector-effect="non-scaling-stroke" marker-end="url(#exA)"/>`;
      s += rect(11.9, 0, 1.8, 3.8, '#fff', C.sewer, 1.4) + pipe(12.8, 3.3, 0.6, C.sewer) + lab(12.8, 4.5, 'ביוב עירוני', 0.5, { c: C.sewer, w: 700 });
      s += `<path d="M12.3 3.9 l1 1 m0 -1 l-1 1" stroke="${C.bad}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>` + toR(14.2, 5.3, 'לא לתחתית הצינור', 0.45, { c: C.bad });
      s += pipe(19, 1.2, 0.35, C.water) + lab(19, 2.1, 'מים בלחץ', 0.5, { c: C.water, w: 700 });
      s += dV(-12.6, 0, 6.5, "6.5 מ' לדוגמה", '#5f6b7a') + dV(15.6, 0, 3.3, "3.3 מ'", C.sewer);
      s += co(-6, 7.2, 1, 0.45) + co(-2.9, 6.4, 2, 0.45) + co(4, 0.6, 3) + co(12.8, -0.9, 4) + co(14, 3.3, 5, 0.45) + co(19.9, 0.5, 6, 0.45);
      return svgWrap('-15 -11 47 21.5', s); },
    read: ['<b>בור איסוף</b> בתחתית המרתף, בתוך תחום הבניין.', '<b>משאבה</b>: מרימה את השפכים, כי הם נמוכים מהביוב העירוני.', '<b>קו סניקה</b> (ירוק) עולה <b>מעל</b> מפלס הביוב, ואז פונה לרחוב.', '<b>שוחה</b>: נקודת החיבור המסודרת, משם ממשיכים בכבידה.', '<b>ביוב עירוני</b>: ה-X האדום מסמן את הטעות של הניסיון הראשון, חיבור לתחתית הצינור.', '<b>מים</b>: בלחץ, ולכן רדודים ולא צריכים משאבה או שיפוע.'] },
  water: { svg() {
      let s = ground(-1, 26, 4) + rect(-1, -0.15, 5.1, 0.15, '#d8d8d8', 'none') + rect(19.9, -0.15, 5.1, 0.15, '#d8d8d8', 'none');
      for (let m = 0; m <= 3.5; m += 0.5) s += line(25.2, m, 25.6, m, C.mute, 1) + (m % 1 === 0 ? toL(25.1, m + 0.15, `${m} מ'`, 0.38, { c: '#666' }) : '');
      const P = [['tel', 'תקשורת', 4, 0.6], ['elec', 'חשמל', 7, 0.9], ['water', 'מים', 10, 1.3], ['sewer', 'ביוב', 13, 2.8]];
      P.forEach(([k, n, x, y]) => { s += pipe(x, y, 0.4, C[k]) + lab(x, y + 0.75, n, 0.45, { c: C[k], w: 700 }) + line(x + 0.3, y, 24.9, y, C[k], 0.6, '2 3'); });
      s += `<circle cx="10" cy="3.4" r="0.2" fill="none" stroke="${C.bad}" stroke-width="1.2" stroke-dasharray="2 1" vector-effect="non-scaling-stroke"/>` + toR(10.5, 3.6, 'כך היה בסכמה של הבינה', 0.4, { c: C.bad });
      s += arrow(16.5, 1.4, 16.5, 2.65, C.good, 1.4) + toR(17, 2.1, 'הפרדה: לפי יועץ ותקן', 0.42, { c: C.good, w: 700 });
      s += co(2.6, 0.6, 1, 0.4) + co(11.2, 1.3, 2, 0.4) + co(14.2, 2.8, 3, 0.4) + co(25.4, -0.6, 4, 0.4);
      return svgWrap('-1.5 -1.3 28.5 5.8', s); },
    read: ['<b>סדר העומקים</b>: תקשורת וחשמל רדודים, מים באמצע, ביוב בתחתית. העומקים לדוגמה בלבד.', '<b>מים מעל הביוב</b>: אם צינור ביוב דולף, הוא לא מטפטף על צינור מי השתייה.', '<b>הביוב</b> הכי עמוק, כי הוא תלוי שיפוע. העיגול האדום המקווקו מראה איפה הבינה שמה את המים בטעות.', '<b>סרגל העומק</b> מימין: בודקים בו סדר, לא מידה מדויקת. את המרחק בין הקווים קובעים יועץ ותקן.'] },
  drain: { svg() {
      let s = ground(-3, 26, 4.5);
      s += rect(-3, -0.2, 7, 0.2, '#d8d8d8', 'none') + `<path d="M4 0 L25 -0.6" stroke="${C.ink}" stroke-width="1.8" fill="none" vector-effect="non-scaling-stroke"/>`;
      s += arrow(16, -0.9, 11, -0.75, C.drain, 1.4) + arrow(10, -0.7, 5.2, -0.55, C.drain, 1.4) + toR(16.5, -1.0, 'שיפוע רוחבי אל אבן השפה', 0.45, { c: C.drain });
      s += rect(3.7, 0, 0.7, 1.1, '#fff', C.drain, 1.4) + line(4.05, 1.1, 8.2, 2.1, C.drain, 1.6) + pipe(9, 2.2, 1.2, C.drain);
      s += line(10.1, 1.6, 10.1, 2.8, C.drain, 1) + line(9.9, 1.6, 10.3, 1.6, C.drain, 1) + line(9.9, 2.8, 10.3, 2.8, C.drain, 1) + toR(10.5, 2.35, 'קוטר 60 עד 150 ס"מ', 0.45, { c: C.drain, w: 700 });
      s += rect(-2.4, 0, 4.6, 2.4, '#e3f1e4', '#4c8b52', 1.2, '3 2') + tree(-0.1, 1.3, 2.3) + arrow(3.6, 0.4, 2.4, 0.9, '#4c8b52', 1.4) + lab(-0.1, 2.0, 'נפח השהיה', 0.42, { c: '#2e6b34', w: 700 });
      s += pipe(17, 3, 0.4, C.sewer) + lab(17, 3.8, 'ביוב: נפרד, מהבניינים', 0.45, { c: C.sewer, w: 700 });
      s += co(18, -1.9, 1, 0.42) + co(4.05, -0.9, 2, 0.42) + co(9, 3.3, 3, 0.42) + co(-2.4, -3.5, 4, 0.42) + co(18.6, 2.6, 5, 0.42);
      return svgWrap('-3.5 -4.6 30 9.3', s); },
    read: ['<b>פני המסעה</b> נוטים אל אבן השפה, והמים זורמים אליה.', '<b>קולטן</b> באבן השפה: נקודת הכניסה של מי הגשם.', '<b>צינור הניקוז</b>: קוטר גדול, 60 עד 150 ס"מ לפי המקור, כי השיא מגיע בדקות.', '<b>בית הגידול</b> של העץ קולט חלק מהמים ומשהה אותם, ולכן הצינור יכול לקטון.', '<b>הביוב</b> הוא מערכת אחרת: מגיע מהבניינים, ונפרד מהניקוז.'] },
  extremes: { svg() {
      let s = ground(-1, 57, 10);
      s += t(42.5, -8.5, 'א. רחבה, מפלס אחד', 0.8, { w: 800 }) + t(12.5, -8.5, 'ב. צרה, שני מפלסים', 0.8, { w: 800 });
      s += rect(37.6, 1.2, 9.8, 4.4, '#bdbdbd', C.ink, 1.4) + rect(38, 1.6, 9, 3.6, '#fff', C.ink, 1) + personAt(39.2, 5.2);
      s += rect(37.6, -0.45, 9.8, 0.45, '#f8c9cf', 'none') + tree(32, 2.4, 3.6) + tree(53, 2.4, 3.6);
      s += dH(37.6, 47.4, 6.6, "כ-9.8 מ' תפוסים", C.ink, 0.85) + dVr(48.2, 1.2, 5.6, "כ-4.4 מ'", 0.85);
      s += rect(0.4, 1.0, 3.8, 7.6, '#bdbdbd', C.ink, 1.4) + rect(0.8, 1.4, 3, 3.2, '#fff', C.ink, 1) + rect(0.8, 5.0, 3, 3.2, '#fff', C.ink, 1) + personAt(1.6, 4.6) + personAt(1.6, 8.2);
      s += rect(4.4, -0.45, 20.6, 0.45, '#cfe8d0', 'none'); [8, 13, 18, 23].forEach((x) => { s += tree(x, 2.2, 3.6); });
      s += dH(0.4, 4.2, 10.4, "כ-3.8 מ'", C.ink, 0.85) + dVr(5.4, 1.0, 8.6, "כ-7.6 מ'", 0.85);
      s += line(28, -9, 28, 10, C.mute, 1, '4 3');
      s += co(42.5, 7.6, 1) + co(52.6, 2, 2) + co(42.5, -1.2, 3) + co(5.4, 10.1, 1) + co(9.6, 6, 2) + co(14.5, -1.2, 3);
      s += t(28, 12.4, 'אותו רחוב, 25 מ\'. המידות לדוגמה, בתוך טווח ההערכה', 0.8, { c: '#555' });
      return svgWrap('-1.5 -10 59 23.4', s); },
    read: ['<b>רוחב התפיסה</b> מתחת לרחוב: כ-9.8 מ\' בחלופה א, כ-3.8 מ\' בחלופה ב.', '<b>העומק</b>: כ-4.4 מ\' מול כ-7.6 מ\'. הצרה מחליפה רוחב בעומק, ומשלמת בגישה אנכית ובתחזוקה.', '<b>הפס מעל הקרקע</b>: ורוד, עצים מוגבלים מעל המנהרה. ירוק, רצועה פנויה לעצים ולמרתפים.'] },
  lessons: { svg() {
      const N = ['אי-ידיעה', 'סקיצה', 'ביקורת', 'השלב הבא', 'תיקון הבינה'], R = 6.2; let s = '';
      const P = N.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [R * Math.cos(a) * -1, R * Math.sin(a)]; });
      P.forEach(([x, y], i) => { const [nx, ny] = P[(i + 1) % 5]; const k = 0.28; s += arrow(x + (nx - x) * k, y + (ny - y) * k, x + (nx - x) * (1 - k), y + (ny - y) * (1 - k), C.mute, 1.4); });
      P.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="1.9" fill="${i === 4 ? '#fff4c2' : '#f3f3f3'}" stroke="${C.ink}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>` + t(x, y + 0.25, N[i], 0.6, { w: 800 }) + co(x + 1.5, y - 1.5, i + 1, 0.45); });
      s += t(0, 0, 'כל שלב', 0.7, { c: '#555' }) + t(0, 0.9, 'נולד מהקודם', 0.7, { c: '#555' });
      return svgWrap('-10 -9.2 20 18', s); },
    read: ['<b>אי-ידיעה</b>: נקודת הפתיחה, לא כישלון.', '<b>סקיצה</b>: שאלה שמזמינה ביקורת.', '<b>ביקורת</b>: מצמצמת לדבר אחד שחוסם.', '<b>השלב הבא</b>: נולד מהקודם, לא מתוכנן מראש.', '<b>תיקון הבינה</b> (צהוב): כשסדר העומקים לא הגיוני, עוצרים ומתקנים, וחוזרים למעגל.'] }
};

/* ---------- ניקוד: שאלת בחירה לכל שלב, ודירוג עצמי של התשובה הכתובה ---------- */
const QUIZ = [
  ['מה הצעד הראשון הנכון?', ['לשרטט חלופה ראשונה למנהרה', 'להבין את התשתית ואת המקום, לפני כל צורה', 'לבחור רוחב סטנדרטי ולבדוק אם הוא נכנס'], 1],
  ['איזה מונח מתאר מבנה שאדם הולך בתוכו?', ['קו תשתית תת-קרקעי', 'מובל אחוד', 'מנהרת תשתיות'], 2],
  ['מהו הטווח המוערך בתרגיל לגובה הפנימי?', ["1 עד 2 מ'", "3 עד 5 מ'", "8 עד 10 מ'"], 1],
  ['איזה קו הכי פחות גמיש, ולכן מכתיב את החתך?', ['תקשורת', 'חשמל', 'ביוב'], 2],
  ['מאיפה נכנסים לתשתית במבנה הציבור, אחרי התיקון?', ['דרך החניון הציבורי', 'דרך פיר אנכי מחצר שירות מאחור', 'מהחזית הראשית לרחוב'], 1],
  ["רחוב שטוח באורך 120 מ', ושיפוע הביוב 0.5%. בכמה הביוב מעמיק עד סוף הרחוב?", ["0.06 מ'", "0.6 מ'", "6 מ'"], 1],
  ['לאן מתחבר קו הסניקה?', ['לתחתית הצינור העירוני', 'לשוחה או לנקודת חיבור מסודרת', 'לקו המים'], 1],
  ['מה לא היה נכון בסכמה של הבינה?', ['הביוב היה רדוד מדי', 'המים היו מתחת לביוב', 'חסר בה קו חשמל'], 1],
  ['מאיפה נכנסים מי הגשם למערכת הניקוז?', ['מחיבורי הבתים', 'מקולטנים בקו אבן השפה', 'משוחות הביוב'], 1],
  ['איזו חלופה משאירה יותר מקום לעצים מעליה?', ['רחבה, מפלס אחד', 'צרה, כמה מפלסים', 'אין הבדל'], 1],
  ['מה תפקיד הסקיצה בתרגיל?', ['תוצאה סופית להגשה', 'שאלה שמזמינה ביקורת', 'איור למצגת'], 1]
];
const MAX_STEP = 4;
function quizPts(i) { const q = ex.quiz[i]; if (!q || !q.ok) return 0; return q.tries === 1 ? 2 : q.tries === 2 ? 1 : 0; }
function stepPts(i) { return quizPts(i) + (ex.self[i] ?? 0); }
function totalPts() { return QUIZ.reduce((a, _, i) => a + stepPts(i), 0); }
function quizHTML(i) {
  const [q, opts, ok] = QUIZ[i], st = ex.quiz[i] || { tries: 0, picks: [] }, done = st.ok || st.tries >= 3 || (ex.open[i] && !st.ok);
  const fb = st.ok ? `<p class="qz-fb good">נכון. ${quizPts(i) === 1 ? 'נקודה אחת' : quizPts(i) + ' נקודות'}.</p>` : done ? `<p class="qz-fb bad">${st.tries ? 'התשובה הנכונה מסומנת.' : 'התשובה נחשפה לפני מענה, ולכן אין ניקוד.'} 0 נקודות.</p>` : st.tries ? `<p class="qz-fb bad">לא בדיוק. נסו שוב: ${st.tries === 1 ? 'נקודה אחת' : 'בלי ניקוד'} על תשובה נכונה עכשיו.</p>` : '<p class="qz-fb muted">תשובה נכונה בניסיון הראשון: 2 נקודות. בשני: נקודה אחת.</p>';
  return `<div class="ex-card ex-qz"><div class="ex-lab">בדיקה מהירה <span class="qz-pts">${quizPts(i)} מתוך 2</span></div><p>${q}</p>
    <div class="qz-opts">${opts.map((o, k) => `<button data-qz="${i}" data-k="${k}" class="${(st.picks || []).includes(k) ? (k === ok ? 'ok' : 'no') : ''} ${done && k === ok ? 'ok' : ''}" ${done || st.ok || (st.picks || []).includes(k) ? 'disabled' : ''}>${o}</button>`).join('')}</div>${fb}</div>`;
}
function selfHTML(i) {
  const has = (ex.notes[i] || '').trim().length > 3, v = ex.self[i];
  return `<div class="ex-card ex-self"><div class="ex-lab">דירוג עצמי של התשובה שכתבתי <span class="qz-pts">${v ?? 0} מתוך 2</span></div>
    ${has ? `<div class="ex-seg">${[[0, 'רחוקה'], [1, 'חלקית'], [2, 'מדויקת']].map(([n, l]) => `<button data-self="${i}" data-v="${n}" class="${v === n ? 'on' : ''}">${l}</button>`).join('')}</div><p class="muted">משווים את מה שכתבתם לתשובה ולשרטוט. ההחלטה שלכם.</p>`
      : '<p class="muted">כדי לדרג, כתבו קודם תשובה בתיבה למעלה.</p>'}</div>`;
}
function scoreHTML() { const tot = totalPts(), max = QUIZ.length * MAX_STEP; return `<div class="ex-score" data-tip-t="ניקוד" data-tip="בכל שלב עד 4 נקודות: 2 על הבדיקה המהירה, ו-2 על דירוג עצמי של התשובה שכתבתם. אפשר ללמוד גם בלי ניקוד."><b>${tot}</b><span>מתוך ${max}</span><i><em style="width:${(tot / max * 100).toFixed(1)}%"></em></i></div>`; }
function summaryHTML() {
  return `<div class="ex-card ex-w"><div class="ex-lab">סיכום הניקוד</div><table class="ex-tab"><tr><th>שלב</th><th>בדיקה</th><th>דירוג עצמי</th><th>סה"כ</th></tr>${QUIZ.map((_, k) => `<tr><td>${k + 1}. ${STEPS[k].short}</td><td>${quizPts(k)}</td><td>${ex.self[k] ?? '-'}</td><td><b>${stepPts(k)}</b></td></tr>`).join('')}<tr><td><b>סה"כ</b></td><td></td><td></td><td><b>${totalPts()} מתוך ${QUIZ.length * MAX_STEP}</b></td></tr></table></div>`;
}

/* ---------- שמירה בענן: קוד המשך אישי, בלי סיסמה ---------- */
const SB = 'https://ktqmwpbzcnzkhjskqisy.supabase.co/rest/v1/rpc/', SBK = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const rpc = (fn, body) => fetch(SB + fn, { method: 'POST', headers: { apikey: SBK, Authorization: 'Bearer ' + SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
let cloudT = null, cloudState = '';
function cloudSave() {
  if (!ex.cloud) return; clearTimeout(cloudT);
  cloudT = setTimeout(() => {
    const { step, open, notes, ctl, quiz, self, view } = ex;
    rpc('xray_save', { p_id: ex.cloud, p_name: ex.name || '', p_data: { step, open, notes, ctl, quiz, self, view }, p_score: totalPts() })
      .then(() => setCloud('נשמר בענן')).catch(() => setCloud('השמירה בענן נכשלה, נשמר במכשיר'));
  }, 1200);
}
function setCloud(s) { cloudState = s; const el = document.getElementById('exCloudSt'); if (el) el.textContent = s; }
function cloudHTML() {
  return ex.cloud ? `<div class="ex-cloud"><span data-tip-t="קוד המשך" data-tip="מקלידים את הקוד במכשיר אחר כדי להמשיך מאותה נקודה. מי שיש לו את הקוד רואה את התשובות.">קוד: <b>${ex.cloud}</b></span><span id="exCloudSt" class="muted">${cloudState}</span><button data-excloud="load">המשך מקוד אחר</button></div>`
    : `<div class="ex-cloud"><button data-excloud="on" data-tip-t="שמירה בענן" data-tip="מקבלים קוד המשך אישי. התשובות והניקוד נשמרים בענן, ואפשר להמשיך ממחשב או מטלפון אחר.">שמירה בענן</button><button data-excloud="load">המשך מקוד</button></div>`;
}

/* ---------- השלבים ---------- */
const STEPS = [
  { short: 'המקרה', title: 'רחוב לפני התחדשות: האם לבנות מנהרת תשתיות?', level: 'עובדה', src: 'תבנית העבודה, סיפור המקרה',
    q: 'רחוב עירוני עומד לפני התחדשות. מבקשים מהאדריכל לבחון <b>האם, ובאיזה אופן</b>, כדאי לבנות בו מנהרת תשתיות. <b>מאיפה מתחילים?</b>',
    a: 'לא מתחילים מפתרון. מתחילים <b>משתי שכבות</b>: קודם <b>התשתית</b> (מונח, תפקיד, מראה, מידות, מרכיבים), ואחר כך <b>המקום</b> (מצב קיים, תכניות חלות, מדידות, בינוי מרבי).',
    why: 'מי שמתחיל מהמנהרה מצייר צורה. מי שמתחיל מהשאלה "מה זה בכלל" מגלה <b>מה מכתיב את החתך</b> לפני שהוא משרטט.',
    insight: 'קודם מבינים את המערכת, אחר כך מציעים.', ill: 'case' },
  { short: 'המונח', title: 'לאותו אלמנט יש ארבעה שמות, ולכל שם סמכות אחרת', level: 'עובדה', src: 'המסמך "מהו המונח התכנוני הרשמי"',
    q: 'מהו <b>המונח התכנוני הרשמי</b> של אלמנט התשתית? ואילו שמות נוספים יש לו במסמכים אחרים?',
    a: `<table class="ex-tab"><tr><th>מסמך</th><th>המונח</th><th>המשמעות</th></tr>
      <tr><td>חוק ותקנות התכנון והבנייה</td><td><b>קו תשתית תת-קרקעי</b>, מובל</td><td>הגדרה משפטית רחבה להיתרים</td></tr>
      <tr><td>תמ"א 1 ומינהל התכנון</td><td><b>מובל אחוד</b>, רצועת תשתיות</td><td>שילוב קווים וחיסכון בקרקע</td></tr>
      <tr><td>מפרטים הנדסיים</td><td><b>מנהרת תשתיות</b></td><td>מבנה שאדם הולך בתוכו</td></tr>
      <tr><td>מפות מדידה וביצוע</td><td><b>תת"ק</b></td><td>איתור, חישוף ומיפוי</td></tr></table>`,
    why: 'מי שמכיר רק מונח אחד מכיר רק מסמך אחד. <b>לכל מונח הגדרה אחרת בחוק</b>, ולכן גם אפשרויות אחרות.',
    insight: 'המונח קובע איזה מסמך חל עליך.', ill: 'terms' },
  { short: 'סדרי גודל', title: 'מתמונה אחת: גובה 3 עד 5 מ\', רוחב 4 עד 12 מ\'', level: 'הערכה', src: 'מצגת "תרגול על בסיס התבנית"',
    q: 'לפי תמונה של מנהרת תשתיות: <b>מהן המידות המוערכות?</b> תנו הערכה אחת, ואחר כך טווח של מינימום ומקסימום.',
    a: 'ההערכה בתרגיל: <b>גובה 3 עד 5 מ\'</b> ו<b>רוחב 4 עד 12 מ\'</b>. גררו את הסרגלים: האדם והמכונית נותנים קנה מידה.',
    why: 'כמו ספה בתוכנית דירה: <b>סדר גודל קודם לדיוק</b>. אחרי ההערכה נשארו שאלות פתוחות: מה העומק המינימלי, מה עובי הקונסטרוקציה שמחזיקה את האדמה, והאם חלק מהמנהרה יכול לצאת מעל הקרקע בשיפוע טופוגרפי.',
    insight: 'השאלה שנולדה חשובה מהמספר.', ill: 'size',
    ctl: () => slider('tw', 4, 12, 0.5, 8, 'רוחב', 'מ\'') + slider('th', 3, 5, 0.25, 3.5, 'גובה', 'מ\'') },
  { short: 'שלב 1: היררכיה', title: 'לא כל התשתיות גמישות באותה מידה', level: 'פרשנות', src: 'מצגת שלב 1, שקופיות 5 ו-6',
    q: '"אם מבקשים ממני להציע <b>שתי חלופות</b> בחתך, בתוכנית על-קרקע ובתוכנית תת-קרקע, <b>לא ברור לי סדר הפעולות</b>." מה הדבר הראשון שחייבים להכניס לסקיצה?',
    a: 'חמישה עקרונות: (1) מנהרה היא <b>חלל שירות ליניארי</b>, לא אוסף צינורות. (2) <b>היררכיה</b>: ביוב, ניקוז, חשמל, תקשורת וגז אינם גמישים באותה מידה. (3) מה שלמטה <b>מכתיב את החתך העילי</b>. (4) המיקום הוא החלטה <b>תפקודית ופוליטית</b>. (5) כשנכנסת תחבורה ציבורית, זו כבר <b>קטגוריה אחרת</b>.',
    why: 'הביקורת הראשונה אינה מבטלת את הסקיצה. היא שואלת <b>מי נושא את מה, ומי מכתיב</b>. הקו הכי פחות גמיש קובע את הסדר.',
    insight: 'הקו הכי קשיח מכתיב את החתך.', ill: 'hierarchy' },
  { short: 'שלב 2: פיר', title: 'מנהרה הופכת לממשק כשיש לה נקודת מגע', level: 'פרשנות', src: 'מצגת שלב 2, ומצגת שלב 3 שקופית 2',
    q: 'הוספת <b>חיבור ניצב</b> מהמנהרה אל אחד המבנים. <b>מה המבנה הזה נהיה?</b> ואיך בדיוק נכנסים?',
    a: 'התשובה בתרגיל: <b>מבנה ציבור עם חניון ציבורי וגישה לתשתית</b>, דרך <b>פיר אנכי</b>, כמו פיר מדרגות או מעליות. ובשלב הבא דיוק נוסף: הגישה <b>מחצר שירות מאחור</b>, ולא מהחזית.',
    why: 'הבינה הקדימה את השרטוט ותיארה רצף רחוב, חניון ומנהרה. <b>החניון בפרוגרמה, אבל הוא לא נתיב הגישה.</b> לא כל רעיון של הבינה הוא כבר החלטה תכנונית.',
    insight: 'פרשנות של הבינה אינה החלטה.', ill: 'shaft', ctl: () => toggle('shaft', [['before', 'לפני'], ['after', 'אחרי']]) },
  { short: 'שלב 3: ביוב', title: 'הביוב הוא הקו שאי אפשר לסדר יפה', level: 'פרשנות', src: 'מצגת שלב 3',
    q: 'שני בניינים משני צדי הרחוב מתחברים לביוב המרכזי בשיפוע. <b>מה יקבע את העומק של הביוב הראשי</b> לאורך הרחוב: מיקום הבניינים, הטופוגרפיה, או משהו אחר?',
    a: 'שלושה דברים יחד: <b>חיבורי הבניינים</b> מגיעים בשיפוע, ולכן הקו הראשי נמוך משניהם. <b>שיפוע מינימלי רציף</b> לאורך הרחוב. ו<b>הטופוגרפיה</b>: ברחוב יורד הביוב יכול לעקוב אחריו, וברחוב שטוח הוא <b>מעמיק בהדרגה</b>. שנו את שיפוע הרחוב בסרגל.',
    why: 'זו נקודת המעבר מקו טכני לחשיבה אדריכלית: <b>כבידה, שיפוע ועומק</b> קובעים את סדר כל השאר. מים, חשמל ותקשורת נכנסים רק אחרי שהביוב מובן.',
    insight: 'ברחוב שטוח הביוב מעמיק לאורכו.', ill: 'sewer', ctl: () => slider('slope', 0, 2, 0.1, 0.5, 'שיפוע הרחוב', '%') },
  { short: 'שלב 4: שאיבה', title: 'כשהכבידה לא מספיקה, הבניין שואב', level: 'פרשנות', src: 'מצגת שלב 4',
    q: 'בניין עם מרתף עמוק <b>לא יכול להתחבר לביוב בגרביטציה</b>. ציירו סכמטית: איך השפכים מגיעים לעיר?',
    a: '<b>בור איסוף</b> בתוך תחום הבניין, ממנו <b>קו סניקה</b> שעולה, ומתחבר למערכת העירונית <b>דרך שוחה</b> או נקודת חיבור מסודרת. <b>לא לתחתית הצינור.</b> אחר כך מוסיפים קו מים אחד, כדי להשוות.',
    why: 'האינטואיציה של החץ האדום הייתה נכונה: צריך להרים. התיקון רק מדייק את נקודת החיבור. <b>תיקון טוב אומר מה נכון, מה לא, ואיך לצייר מחדש.</b> ומים, בניגוד לביוב, בלחץ ולא צריכים שיפוע.',
    insight: 'מתקנים בלי למחוץ את הסקיצה.', ill: 'pump', ctl: () => toggle('pump', [['try', 'הניסיון הראשון'], ['fix', 'התיקון']]) + toggle('pumpWater', [['yes', 'עם קו מים'], ['no', 'בלי']]) },
  { short: 'שלב 5: התיקון', title: 'הסטודנטית עצרה את הבינה: המים מתחת לביוב', level: 'עובדה', src: 'מצגת שלב 5, שקופיות 2 עד 4',
    q: 'הבינה הציגה דיאגרמה מסבירה. <b>מה לא נכון בה?</b>',
    a: '"בשרטוט שלך בחתך <b>המים הם מתחת לביוב</b>, מה שלא נראה לי נכון." התיקון: בסכמה המים <b>מעל קו הביוב, או לפחות לא מתחתיו</b>, כי הביוב בדרך כלל עמוק יותר ותלוי שיפוע.',
    why: 'זה לא חוק מוחלט לכל מצב, אלא <b>עיקרון היררכי ראשוני</b> עד בדיקה מול יועץ. וזה הלקח: כשרואים סכמה, <b>לא שואלים רק אם היא יפה. שואלים אם סדר העומקים הגיוני.</b>',
    insight: 'סכמה שגויה מלמדת עיקרון שגוי.', ill: 'water', ctl: () => toggle('wsx', [['ai', 'הסכמה של הבינה'], ['fix', 'אחרי התיקון']]) },
  { short: 'ניקוז', title: 'ניקוז וביוב נראים דומים ופועלים אחרת', level: 'פרשנות', src: 'מצגת שלב 5 שקופית 9, ומסמך המתודולוגיה',
    q: 'ציירו סכמטית <b>קו ניקוז אחד ונקודת קליטה אחת</b> מהרחוב. מה ההבדל בין ביוב לניקוז מבחינת <b>מקור המים, כיוון הזרימה, העומק והקשר לפני הקרקע</b>?',
    a: `<table class="ex-tab"><tr><th></th><th>ביוב</th><th>ניקוז</th></tr>
      <tr><td>מקור</td><td>הבניינים</td><td>מי גשם מפני הרחוב</td></tr>
      <tr><td>כניסה</td><td>חיבורי בתים</td><td><b>קולטנים בקו אבן השפה</b></td></tr>
      <tr><td>ספיקה</td><td>רציפה</td><td><b>שיא אדיר בדקות</b>, צינורות 60 עד 150 ס"מ</td></tr>
      <tr><td>הזדמנות</td><td>גובל שורשים מול עצים</td><td><b>בתי הגידול כנפח השהיה</b></td></tr></table>`,
    why: 'הניקוז קשור <b>לפני הקרקע</b> ולשיפועי הרחוב, ולכן הוא נפגש ישירות עם המדרכה, אבן השפה והעצים. כאן נפתחת הזדמנות אדריכלית: <b>להקטין צינור בעזרת אדמה.</b>',
    insight: 'העץ יכול להקטין את צינור הניקוז.', ill: 'drain' },
  { short: 'שני קיצונים', title: 'מנהרה רחבה בקומה אחת, או צרה בכמה קומות', level: 'פרשנות', src: 'מצגת שלב 1 שקופית 8, ותבנית העבודה',
    q: 'אותו רחוב, בניינים של <b>10 קומות</b>, <b>מסחר בצד הדרומי</b>, <b>מבני ציבור בצד הצפוני</b>. שתי דוגמאות קיצון: <b>רחבה וחד-מפלסית</b>, ו<b>צרה ורב-מפלסית</b>. לכל חתך ארבע שורות: מה מכתיב, מה היחס לבניינים, מה הרווח או המחיר מעל, ומה הפוטנציאל.',
    a: `<table class="ex-tab"><tr><th></th><th>רחבה, מפלס אחד</th><th>צרה, כמה מפלסים</th></tr>
      <tr><td>מה מכתיב</td><td>רוחב המסעה, וכיסוי מעל התקרה</td><td>העומק והגישה האנכית</td></tr>
      <tr><td>היחס לבניינים</td><td>במרכז: מרחק שווה לשני הצדדים</td><td>צמודה לצד אחד, עם פיר במבנה הציבור</td></tr>
      <tr><td>מעל הקרקע</td><td><mark>נוכחות גדולה מתחת לרחוב</mark>, מגבילה עצים מעליה</td><td><mark>רוב הרחוב פנוי</mark> לעצים ולמרתפים</td></tr>
      <tr><td>המחיר</td><td>תפיסת נפח רחב</td><td>תחזוקה מורכבת, עומק, וחציית הרחוב לצד השני</td></tr>
      <tr><td>הפוטנציאל</td><td>קריאות, גישה וגמישות עתידית</td><td>ממשק ציבורי ברור במבנה הצפוני</td></tr></table>`,
    why: 'החלופות לא אמורות להיות שתי צורות של אותו רעיון. <b>כל אחת נובעת מהיגיון אחר של המערכת</b>, ולכן מייצרת רחוב אחר. המידות בהמחשה הן <b>סדר גודל לדוגמה</b>, בתוך טווח ההערכה של שלב סדרי הגודל.',
    insight: 'כל חלופה מייצרת רחוב אחר.', ill: 'extremes', ctl: () => toggle('ext', [['wide', 'רחבה, מפלס אחד'], ['narrow', 'צרה, שני מפלסים']]) },
  { short: 'מה לומדים', title: 'לא כל הידע על מנהרות, אלא איך חושבים מול מערכת זרה', level: 'פרשנות', src: 'מצגת שלב 1 שקופית 9, ומצגת שלב 5 שקופית 8',
    q: 'מה הסטודנט אמור לקחת מהתרגיל?',
    a: '(1) <b>אי-ידיעה היא חומר עבודה.</b> (2) <b>סקיצה היא שאלה</b>, לא תוצאה. (3) <b>ביקורת טובה מצמצמת</b> לדבר האחד שחוסם. (4) <b>השלב הבא נולד מהקודם.</b> (5) <b>לתקן את הבינה</b> כשסדר העומקים לא הגיוני, ולהחזיר אותה לקצב של השלב.',
    why: 'מסיימים כשאפשר לחשוב אדריכלית: המערכת ניתנת לציור אמין, <b>סדרי הגודל ברורים</b>, ואפשר להציע חלופות שנשענות על היגיון תשתיתי.',
    insight: 'הזהב נמצא במקום שאדריכלים בורחים ממנו.', ill: 'lessons' }
];

/* ---------- תצוגה ---------- */
function render() {
  const i = Math.min(ex.step, STEPS.length - 1), S = STEPS[i], open = !!ex.open[i];
  ex.view = ex.view || {}; const solView = open && ex.view[i] !== 'q';
  const viewBtns = [['sol', 'הפתרון הוויזואלי'], ['q', 'המחשת השאלה']].map(([v, l]) => `<button data-exview="${v}" class="${(solView ? 'sol' : 'q') === v ? 'on' : ''}">${l}</button>`).join('');
  $('#exNav').innerHTML = STEPS.map((s, k) => `<button data-exstep="${k}" class="${k === i ? 'on' : ''} ${ex.open[k] ? 'done' : ''}" data-tip-t="${s.short}" data-tip="${s.title}. ניקוד בשלב: ${stepPts(k)} מתוך ${MAX_STEP}."><span>${k + 1}</span>${s.short}</button>`).join('');
  const sb = document.getElementById('exScore'); if (sb) sb.innerHTML = scoreHTML() + cloudHTML();
  $('#exBody').innerHTML = `
    <div class="ex-ill">${solView ? `
      <div class="ex-ill-h"><div class="ex-seg">${viewBtns}</div><span class="ex-kicker">הפתרון: מידות, שמות ומספרי הפניה</span></div>
      <div class="ex-sol">${SOL[S.ill].svg()}<div class="ex-lab ex-read-h">איך לקרוא את השרטוט</div><ol class="ex-read">${SOL[S.ill].read.map((r) => `<li>${r}</li>`).join('')}</ol></div>` : `
      <div class="ex-ill-h">${open ? `<div class="ex-seg">${viewBtns}</div>` : '<span class="ex-kicker">המחשת השאלה</span>'}${S.ctl ? `<div class="ex-ctl">${S.ctl()}</div>` : ''}</div>
      ${ILL[S.ill]()}`}
      <div class="ex-src">מקור: ${S.src}. <span class="ex-level">${S.level}</span></div>
    </div>
    <div class="ex-text">
      <div class="ex-kicker">שלב ${i + 1} מתוך ${STEPS.length}</div>
      <h2>${S.title}</h2>
      <div class="ex-card ex-q"><div class="ex-lab">השאלה</div><p>${S.q}</p></div>
      <label class="ex-note"><span>התשובה שלי, לפני שמציצים</span><textarea data-exnote="${i}" placeholder="כתבו בקצרה, או ציירו על נייר ותארו כאן במשפט.">${ex.notes[i] || ''}</textarea></label>
      ${quizHTML(i)}
      ${open ? `<div class="ex-card ex-a"><div class="ex-lab">התשובה</div><div>${S.a}</div></div>
        <p class="ex-solnote">הפתרון הוויזואלי מוצג בטור ההמחשה, עם מקרא ממוספר.</p>
        <div class="ex-card ex-w"><div class="ex-lab">ההסבר</div><p>${S.why}</p></div>
        <p class="ex-insight"><mark>${S.insight}</mark></p>
        ${selfHTML(i)}
        ${i === STEPS.length - 1 ? summaryHTML() : ''}`
      : `<button class="primary ex-reveal" data-exreveal="${i}">הצגת התשובה וההסבר</button>`}
      <div class="ex-navbtns"><button data-exstep="${Math.max(0, i - 1)}" ${i === 0 ? 'disabled' : ''}>הקודם</button><button data-exstep="${Math.min(STEPS.length - 1, i + 1)}" class="${open ? 'primary' : ''}" ${i === STEPS.length - 1 ? 'disabled' : ''}>הבא</button></div>
    </div>`;
  save();
}
function show() { const c = document.getElementById('cover'); if (c) c.hidden = true; $('#exercise').hidden = false; render(); }
function hide() { $('#exercise').hidden = true; }
window.Exercise = { show, hide, steps: STEPS.length };

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-exview],[data-exstep],[data-exreveal],[data-exctl],#exClose,[data-exopen],[data-qz],[data-self],[data-excloud]'); if (!b) return;
  if (b.dataset.exview) { ex.view[ex.step] = b.dataset.exview; return render(); }
  if (b.dataset.qz !== undefined) { const i = +b.dataset.qz, k = +b.dataset.k, st = ex.quiz[i] || (ex.quiz[i] = { tries: 0, picks: [] }); st.tries++; st.picks.push(k); if (k === QUIZ[i][2]) st.ok = true; return render(); }
  if (b.dataset.self !== undefined) { ex.self[+b.dataset.self] = +b.dataset.v; return render(); }
  if (b.dataset.excloud === 'on') { ex.name = (prompt('שם להצגה (לא חובה):', ex.name || '') || '').slice(0, 80); ex.cloud = newCode(); setCloud('שומר...'); return render(); }
  if (b.dataset.excloud === 'load') { const c = (prompt('הקלידו את קוד ההמשך:') || '').trim().toLowerCase(); if (!c) return; setCloud('טוען...'); rpc('xray_load', { p_id: c }).then((r) => { if (!r) { setCloud('הקוד לא נמצא'); return; } Object.assign(ex, r.data || {}, { cloud: c, name: r.name || '' }); setCloud('נטען מהענן'); render(); }).catch(() => setCloud('הטעינה נכשלה')); return; }
  if (b.id === 'exClose') { location.hash = '#/tool'; return; }
  if (b.dataset.exopen !== undefined) { location.hash = '#/exercise'; return; }
  if (b.dataset.exstep !== undefined) { ex.step = +b.dataset.exstep; $('#exBody').scrollTop = 0; return render(); }
  if (b.dataset.exreveal !== undefined) { ex.open[+b.dataset.exreveal] = true; return render(); }
  if (b.dataset.exctl) { ex.ctl[b.dataset.exctl] = b.dataset.v; return render(); }
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.exnote !== undefined) { ex.notes[el.dataset.exnote] = el.value; save(); }
  if (el.dataset.exrange) { ex.ctl[el.dataset.exrange] = el.value; const i = ex.step; const ill = document.querySelector('.ex-ill > svg'); if (ill) ill.outerHTML = ILL[STEPS[i].ill](); el.nextElementSibling.textContent = el.value; save(); }
});
document.addEventListener('keydown', (e) => { if (!$('#exercise').hidden && e.key === 'Escape') location.hash = '#/tool'; });
})();
