/* מערכת הדפים: כריכה (רגש), פתיחה (רוח), הכלי (שכל), התרגיל (לימוד), יצירות (יצר).
   הלוגו ושם האפליקציה מובילים תמיד לכריכה. כל דף בכתובת משלו. */
(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const { list: OUT, SRC, REPO, KINDS, LV } = window.OUTPUTS;
const byId = (id) => OUT.find((o) => o.id === id);
const SITE = 'https://curstashtiyot-gh.vercel.app/';

/* ---------- אמנות הכריכה: החתך האמיתי של "הרגיל החכם", נסרק כמו צילום רנטגן ---------- */
function coverArt() {
  const P = PRESETS.proposed, W = STREET.width;
  let s = `<svg viewBox="-2.5 -14 30 26" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="ca">
  <defs>
    <linearGradient id="caSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4ef"/><stop offset="1" stop-color="#ebe7de"/></linearGradient>
    <linearGradient id="caGnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2833"/><stop offset="1" stop-color="#0d1117"/></linearGradient>
    <linearGradient id="caScan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ff" stop-opacity="0"/><stop offset=".55" stop-color="#d9efff" stop-opacity=".55"/><stop offset=".6" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#bfe3ff" stop-opacity="0"/></linearGradient>
    <filter id="caGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".12" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="caClip"><rect x="-2.5" y="0" width="30" height="12"/></clipPath>
  </defs>
  <rect x="-2.5" y="-14" width="30" height="14" fill="url(#caSky)"/>
  <rect x="-2.5" y="0" width="30" height="12" fill="url(#caGnd)"/>`;
  for (let y = 1; y < 12; y++) s += `<line x1="-2.5" y1="${y}" x2="27.5" y2="${y}" stroke="#ffffff" stroke-opacity=".04" stroke-width=".03"/>`;
  for (let x = 0; x <= W; x += 2.5) s += `<line x1="${x}" y1="0" x2="${x}" y2="12" stroke="#ffffff" stroke-opacity=".03" stroke-width=".03"/>`;
  // בניינים משני הצדדים, ומרתפים כצל בהיר מתחת לקרקע
  [[-2.5, 2.3], [W + 0.2, 2.8]].forEach(([x, w], k) => {
    s += `<g class="ca-bld" style="animation-delay:${0.2 + k * 0.2}s"><rect x="${x}" y="-12.5" width="${w}" height="12.5" fill="#e2ded5"/>`;
    for (let f = 1; f < 5; f++) s += `<line x1="${x}" y1="${-f * 3}" x2="${x + w}" y2="${-f * 3}" stroke="#d2cdc2" stroke-width=".05"/>`;
    s += `<rect x="${x}" y="0" width="${w}" height="3.4" fill="#2c3a4a" stroke="#4d6178" stroke-width=".04"/></g>`;
  });
  // עצים בבגרות: צמרת, גזע ושורשים שזוהרים בקרקע
  P.trees.forEach((t, i) => {
    const d = 1.6 + i * 0.35;
    s += `<g class="ca-tree" style="animation-delay:${d}s; transform-origin:${t.x}px 0px"><line x1="${t.x}" y1="0" x2="${t.x}" y2="-5.2" stroke="#6d4c41" stroke-width=".2"/>
      <ellipse cx="${t.x}" cy="-7.8" rx="3.1" ry="2.7" fill="#cfe5cf" stroke="#86b489" stroke-width=".06"/>
      <ellipse cx="${t.x - 0.9}" cy="-8.4" rx="1.4" ry="1.1" fill="#e2f0e2" opacity=".8"/></g>
      <g class="ca-root" style="animation-delay:${d + 0.6}s">${[-1, -0.6, -0.2, 0.2, 0.6, 1].map((k) => `<path d="M${t.x} 0.1 q ${k * 0.5} 0.45 ${k * 1.05} ${1.0 - Math.abs(k) * 0.35}" fill="none" stroke="#e8d3b0" stroke-opacity=".55" stroke-width=".05"/>`).join('')}</g>`;
  });
  // הקווים: מעטפת התמרון נושמת, והצינור זוהר כשהסריקה עוברת בעומק שלו
  P.lines.forEach((l) => {
    const u = UTIL[l.type], cy = l.crown + l.h / 2, r = Math.max(l.w / 2, 0.17), d = (1.4 + cy * 1.1).toFixed(2);
    s += `<g class="ca-line" style="animation-delay:${d}s" filter="url(#caGlow)">
      <ellipse class="ca-env" cx="${l.x}" cy="${cy}" rx="${Math.max(l.fx, 0.3)}" ry="${Math.max(l.fy, 0.2)}" fill="${u.color}" fill-opacity=".16" stroke="${u.color}" stroke-width=".06" stroke-dasharray=".2 .13" style="transform-origin:${l.x}px ${cy}px; animation-delay:${d}s"/>
      <circle cx="${l.x}" cy="${cy}" r="${r}" fill="${u.color}" stroke="#ffffff" stroke-opacity=".5" stroke-width=".04"/></g>`;
    if (l.type === 'sewer') s += `<circle class="ca-ping" cx="${l.x}" cy="${cy}" r="${r + 0.12}" fill="none" stroke="#ff4d5e" stroke-width=".07" style="transform-origin:${l.x}px ${cy}px"/>`;
  });
  s += `<g clip-path="url(#caClip)"><rect class="ca-scan" x="-2.5" y="-1.6" width="30" height="1.6" fill="url(#caScan)"/></g>`;
  s += `<line class="ca-surface" x1="-2.5" y1="0" x2="27.5" y2="0" stroke="#16181b" stroke-width=".1" pathLength="1"/>`;
  s += '</svg>';
  $('#coverArtSlot').innerHTML = s;
}

/* ---------- דף הפתיחה: הכאב, הגישה, הקהלים, ותפקיד כל דף ---------- */
const AUD = [
  ['architect', 'אדריכלית', 'מסוננת החוצה בשם "זה הנדסי". מציגה צינורות שתלויים באוויר.', 'נגטיב מול פוזיטיב: כמה מתת-הקרקע תפוס, וכמה פנוי לעצים ולבינוי.'],
  ['engineer', 'מהנדס העיר', 'חופרים חצי רחוב לתיקון נקודתי, והורסים גמר יקר.', 'רצועות קבועות, מבחן עומס מול התחדשות עירונית, וקצב אורכי.'],
  ['developer', 'יזם', 'נדרש לבטון, למיגון ולחפירה של כל הרחוב.', 'קו ניתוק ברור בין המרתף לרשת העירונית, ופחות חפירה.'],
  ['contractor', 'קבלן ראשי', 'עודפי עפר, אין מקום לאחסון, העתקת קווים תקינים.', 'קו תחתית חפירה, מאזן עפר, ולשימור מול להעתקה.'],
  ['consultant', 'יועץ תשתיות', 'מתכנן קו לבד, ופוגש את האחרים רק בהתנגשות.', 'השכנים בחתך: מה ליד מה, מה מעל מה ומה מופרד ממה.'],
  ['student', 'סטודנטית ומרצה', 'סומכים על סכמות מהרשת ועל הבינה, והן טועות.', 'חתך שמסמן בעצמו מה הגיוני ומה חשוד, ותרגיל שלב אחר שלב.']
];
const PAGES = [
  ['כריכה', 'רגש', 'הייקו, חזון ומטרה, ואמנות שנבנית מהחתך האמיתי.', '#/'],
  ['פתיחה', 'רוח', 'הכאב, הגישה, ומי עובד עם הכלי. הדף הזה.', '#/open'],
  ['הכלי', 'שכל', 'החתך בקנה מידה אמיתי: 9 עדשות, 15 כללים, מבחן עומס וקצב.', '#/tool'],
  ['התרגיל', 'לימוד', 'מנהרת תשתיות ב-11 שלבים, עם פתרון ויזואלי וניקוד.', '#/exercise'],
  ['יצירות', 'יצר', '12 לוחות A4: כתבה, מאמר, מסה ויצירה, מוכנים להדפסה.', '#/library']
];
function openPage() {
  const nRules = Object.keys(RULES_DEFAULT).length, nLens = LENSES.length;
  $('#pgOpen').innerHTML = `<div class="op">
  <header class="op-hero">
    <div class="op-hero-t">
      <p class="op-kicker">פתיחה · למה ואיך</p>
      <h1>תת-הקרקע לא חסרה מידע.<br><mark>היא חסרה עין שקוראת אותו.</mark></h1>
      <p class="op-lead">רנטגן הרחוב הופך את מה שמתחת לרחוב <b>לקריא במבט אחד</b>, כמו תוכנית דירה. הוא לא מחליף יועץ. הוא <b>שותף ליצירה</b>: מציע חתך סביר, מראה את ההיגיון, ומסמן מה עוד לא ידוע.</p>
      <div class="op-btns"><a class="btn-dark" href="#/tool">לפתוח את הכלי</a><a class="btn-ghost" href="#/exercise">לתרגיל המנהרה</a></div>
    </div>
    <figure class="op-video">
      <video controls preload="none" playsinline poster="demo-poster.jpg" src="demo.mp4" aria-label="סרטון: רנטגן הרחוב, החזון, הכאב, הגישה והכלי"></video>
      <figcaption>הסרטון: החזון, הכאב, הגישה והכלי, בדקה ועשר שניות.</figcaption>
    </figure>
  </header>

  <section class="op-sec">
    <h2>הכאב: <mark>כל אחד רואה רק את הרצועה שלו</mark></h2>
    <p class="op-p">אף אחד ברחוב לא חסר נתון. <b>כל אחד חסר את התמונה של האחרים</b>, ולכן כל החלטה מקומית מייצרת בזבוז כללי: חפירה כפולה, בטון מיותר, ועץ שפוגש כבל.</p>
    <div class="aud">${AUD.map(([k, n, pain, see]) => `<article class="aud-c"><h3>${n}</h3><p class="aud-pain"><span>כואב היום</span>${pain}</p><p class="aud-see"><span>רואה בכלי</span>${see}</p><a href="#/role/${k}" class="aud-go" data-tip-t="עמדת ${n}" data-tip="פותח את הכלי עם העדשות של ${n}.">לפתוח בעמדה הזו</a></article>`).join('')}</div>
  </section>

  <section class="op-sec op-two">
    <div>
      <h2>הגישה: <mark>חתך הוא תמונה של חופש</mark></h2>
      <ol class="op-ol">
        <li><b>מרחב תמרון לכל קו.</b> לא רק איפה הקו, אלא כמה הוא יכול לזוז. הביוב כמעט קבוע, התקשורת גמישה, והקשיח מכתיב.</li>
        <li><b>הנורמלי שקט, החריג בולט.</b> כמו צילום רפואי: חתך תקין באפור, וכל סטייה בצבע אחד. העין מחפשת רק את האדום.</li>
        <li><b>קנה מידה אמיתי, בלי עיוות.</b> רוב התשתיות ב-1.5 המטרים העליונים, ולכן הכלי מגדיל את השכבה הזו ולא מותח את העומק.</li>
        <li><b>הצעה שמדייקים, לא תשובה שחותמים.</b> כל מידה מסומנת: תקן, כלל אצבע, או "לדוגמה, ממתין ליועץ".</li>
        <li><b>תיקון כחלק מהכלי.</b> כשמשתמש עוצר את הכלי, התיקון נרשם ביומן ומשנה את הכלל.</li>
      </ol>
    </div>
    <div class="op-nums">
      <div><b>${nLens}</b><span>עדשות, כל אחת חושפת סוג אחד של מידע נסתר</span></div>
      <div><b>${nRules}</b><span>כללים, כל אחד עם רמת ודאות</span></div>
      <div><b>${Object.keys(ROLES).length}</b><span>עמדות צפייה על אותו חתך</span></div>
      <div><b>${OUT.length}</b><span>יצירות על לוחות A4</span></div>
    </div>
  </section>

  <section class="op-sec">
    <h2>כל דף והתפקיד שלו</h2>
    <div class="pmap">${PAGES.map(([n, to, what, href]) => `<a class="pmap-c" href="${href}"><span class="pmap-to">פונה אל ${to}</span><b>${n}</b><span>${what}</span></a>`).join('')}</div>
  </section>

  <section class="op-sec op-src">
    <h2>על מה זה נשען</h2>
    <p class="op-p">כל עובדה בכלי, בתרגיל וביצירות מצביעה על מסמך בריפו של הקורס. מה שאינו עובדה מסומן: <span class="lv lv-i">פרשנות</span> <span class="lv lv-h">השערה</span> <span class="lv lv-d">דמיון</span>.</p>
    <ul class="srcl">${Object.values(SRC).map(([t, f]) => `<li><a href="${REPO}${encodeURI(f)}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>
    <p class="op-sign">A&amp;I · אד׳ ענת שטיבלמן · קורס תשתיות</p>
  </section>
  </div>`;
}

/* ---------- היצירות: ספרייה ולוח A4 ---------- */
let libKind = 'all';
function cardHTML(o) {
  const k = KINDS[o.kind];
  return `<a class="lib-c k-${o.kind}" href="#/a/${o.id}"><span class="lib-k">${k.name} · ${k.mech}</span><b>${o.title}</b><span class="lib-l">${o.lead}</span><span class="lib-m">${o.mins} דק׳ · ${o.aud}${o.from ? ` · התפתח מ"${byId(o.from).title}"` : ''}</span></a>`;
}
function libPage() {
  const tabs = [['all', 'הכול'], ['article', 'כתבות'], ['analysis', 'מאמרים'], ['essay', 'מסות'], ['creation', 'יצירות']];
  const items = OUT.filter((o) => libKind === 'all' || o.kind === libKind);
  $('#pgLib').innerHTML = `<div class="lib">
    <header class="lib-h"><div><p class="op-kicker">יצירות · ${OUT.length} לוחות A4</p><h1>ארבעה תוצרים, <mark>ארבעה מנגנוני חשיבה</mark></h1>
      <p class="op-lead">כתבה <b>מספרת</b> (תחקיר), מאמר <b>מכריע</b> (ניתוח), מסה <b>שואלת</b> (חקירה רעיונית), ויצירה <b>ממציאה</b> (דמיון מבוסס). כל לוח הוא עמוד A4 אחד, ערוך ומוכן להדפסה. שלוש שרשראות עוברות בין הסוגים.</p></div>
      <div class="seg" role="tablist">${tabs.map(([k, n]) => `<button data-libk="${k}" class="${libKind === k ? 'on' : ''}">${n}</button>`).join('')}</div></header>
    <div class="lib-g">${items.map(cardHTML).join('')}</div>
    <p class="note">כל עובדה מצביעה על מסמך בריפו. דמיון מסומן במסגרת מקווקוות, ולעולם אינו מוצג כעובדה.</p>
  </div>`;
}
function sheetArt(o) {
  const c = { article: '#0b5394', analysis: '#1e8e3e', essay: '#b26a00', creation: '#6a4fb0' }[o.kind];
  const P = PRESETS.proposed;
  let s = `<svg viewBox="-1 -4.1 27 8.2" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-1" y="0" width="27" height="5" fill="#f3eee4"/><line x1="-1" y1="0" x2="26" y2="0" stroke="#16181b" stroke-width=".07"/>`;
  P.trees.forEach((t) => { s += `<line x1="${t.x}" y1="0" x2="${t.x}" y2="-1.6" stroke="#8d6e63" stroke-width=".12"/><ellipse cx="${t.x}" cy="-2.3" rx="1.3" ry=".9" fill="#d8ead8"/>`; });
  P.lines.forEach((l) => { const cy = l.crown + l.h / 2; s += `<ellipse cx="${l.x}" cy="${cy}" rx="${Math.max(l.fx, .3)}" ry="${Math.max(l.fy, .18)}" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width=".04" stroke-dasharray=".15 .1"/><circle cx="${l.x}" cy="${cy}" r="${Math.max(l.w / 2, .15)}" fill="${o.kind === 'analysis' ? UTIL[l.type].color : c}" fill-opacity="${o.kind === 'analysis' ? 1 : .8}"/>`; });
  return s + '</svg>';
}
function sheetHTML(o) {
  const k = KINDS[o.kind], from = o.from && byId(o.from), to = o.to && byId(o.to);
  const srcIds = [...new Set(o.blocks.flatMap((b) => b.s || []))];
  const ref = (b) => (b.s && b.s.length ? `<sup>${b.s.map((id) => srcIds.indexOf(id) + 1).join(',')}</sup>` : '');
  const body = o.blocks.map((b) => `<div class="sb b-${b.lv}${b.poem ? ' poem' : ''}${b.letter ? ' letter' : ''}">${b.h ? `<h3>${b.h}<span class="lv lv-${b.lv}">${LV[b.lv]}</span></h3>` : ''}<p>${b.poem ? b.t.split(' / ').join('<br>') : b.t}${ref(b)}</p></div>`).join('');
  const certs = ['לא מוכרע', 'סביר', 'מבוסס'];
  return `<article class="sheet k-${o.kind}" id="sheet">
    <div class="sh-band"><b>${k.name}</b><span>${k.mech}</span><span>למי: ${o.aud}</span><span>${o.mins} דק׳ קריאה</span>${from ? `<span>התפתח מ${KINDS[from.kind].name}: ${from.title}</span>` : ''}</div>
    <div class="sh-art">${sheetArt(o)}</div>
    <h1>${o.title}</h1>
    <p class="sh-lead">${o.lead}</p>
    ${o.cert ? `<div class="sh-cert"><span>מד ודאות</span>${certs.map((c) => `<i class="${c === o.cert ? 'on' : ''}">${c}</i>`).join('')}</div>` : ''}
    <div class="sh-body">${body}</div>
    <blockquote class="sh-q">${o.quote}</blockquote>
    <p class="sh-ins"><mark>${o.insight}</mark></p>
    <div class="sh-open"><b>מה נשאר פתוח</b><p>${o.question}</p>${to ? `<span class="sh-next">ממשיך אל ה${KINDS[to.kind].name}: ${to.title}</span>` : ''}</div>
    <footer class="sh-foot"><ol>${srcIds.map((id) => `<li>${SRC[id][0]}</li>`).join('')}</ol>
      <div class="sh-sign"><span>רנטגן הרחוב · ${SITE.replace('https://', '')}#/a/${o.id}</span><span>A&amp;I · אד׳ ענת שטיבלמן</span></div></footer>
  </article>`;
}
function openSheet(id) {
  const o = byId(id); if (!o) return closeSheet();
  const i = OUT.indexOf(o), prev = OUT[(i + OUT.length - 1) % OUT.length], next = OUT[(i + 1) % OUT.length], to = o.to && byId(o.to);
  const w = $('#sheetWrap');
  w.innerHTML = `<div class="sh-bar">
      <a href="#/library" class="sh-x">חזרה ליצירות</a>
      <a href="#/a/${prev.id}" data-tip-t="הקודם" data-tip="${prev.title}">הקודם</a><a href="#/a/${next.id}" data-tip-t="הבא" data-tip="${next.title}">הבא</a>
      ${to ? `<a href="#/a/${to.id}" class="sh-to" data-tip-t="להפוך ל${KINDS[to.kind].name}" data-tip="${to.title}">להפוך ל${KINDS[to.kind].name}</a>` : ''}
      <button data-shprint class="primary" data-tip-t="הדפסה או PDF" data-tip="עמוד A4 אחד. בחלון ההדפסה בוחרים &quot;שמירה כ-PDF&quot;.">הדפסה או PDF</button>
      <button data-shshare>שיתוף</button></div>
    <div class="sh-stage">${sheetHTML(o)}</div>`;
  w.hidden = false; document.body.classList.add('sheet-on'); fitSheet();
}
function closeSheet() { $('#sheetWrap').hidden = true; document.body.classList.remove('sheet-on'); }
function fitSheet() {
  const st = document.querySelector('.sh-stage'), sh = $('#sheet'); if (!st || !sh) return;
  const k = Math.min(1, (st.clientWidth - 24) / sh.offsetWidth);
  sh.style.transform = `scale(${k})`; sh.style.marginBottom = `${-(1 - k) * sh.offsetHeight}px`;
  sh.style.marginInline = `${-(1 - k) * sh.offsetWidth / 2}px`;
}
window.addEventListener('resize', fitSheet);

/* ---------- ניתוב ---------- */
function route() {
  const h = location.hash || '#/';
  let pg = 'cover';
  if (h.startsWith('#/open')) pg = 'open';
  else if (h.startsWith('#/tool') || h.startsWith('#/role/')) pg = 'tool';
  else if (h === '#exercise' || h.startsWith('#/exercise')) pg = 'exercise';
  else if (h.startsWith('#/library') || h.startsWith('#/a/')) pg = 'library';
  document.body.dataset.page = pg;
  $('#pgCover').hidden = pg !== 'cover'; $('#pgOpen').hidden = pg !== 'open'; $('#pgLib').hidden = pg !== 'library';
  if (pg === 'cover' && !$('#coverArtSlot').firstChild) coverArt();
  if (pg === 'open' && !$('#pgOpen').firstChild) openPage();
  if (pg === 'library') libPage();
  if (pg === 'exercise') window.Exercise.show(); else window.Exercise.hide();
  if (pg === 'tool') { if (h.startsWith('#/role/')) window.XRay.setRole(h.slice(7)); requestAnimationFrame(() => window.XRay.refresh()); }
  if (h.startsWith('#/a/')) openSheet(h.slice(4)); else closeSheet();
  document.querySelectorAll('#pagesNav a').forEach((a) => a.classList.toggle('on', a.dataset.pg === pg));
  document.querySelectorAll('.page').forEach((p) => { if (!p.hidden) p.scrollTop = 0; });
}
window.addEventListener('hashchange', route);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-libk],[data-shprint],[data-shshare]'); if (!b) return;
  if (b.dataset.libk) { libKind = b.dataset.libk; libPage(); }
  if (b.dataset.shprint !== undefined) window.print();
  if (b.dataset.shshare !== undefined) {
    const url = SITE + location.hash;
    (navigator.share ? navigator.share({ title: $('#sheet h1').textContent, url }) : navigator.clipboard.writeText(url).then(() => { b.textContent = 'הקישור הועתק'; })).catch(() => {});
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheetWrap').hidden) location.hash = '#/library'; });
route();
})();
