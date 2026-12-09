// SVG illüstrasiyalar: fincanın qatları, şefin boşqabları, Nyu-York eskizi, axşam Bakı, raf stəkanı
window.ART = (() => {
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f = n => +n.toFixed(1);

/* ───── 1. FİNCAN ─────
   Hamısı eyni koordinatda çəkilir: en 140 vahid, fincanın ağzı y=40.
   y0/hh: hər hissənin viewBox-u, dy: açılanda şaquli yerdəyişmə, d: gecikmə, a: etiketin göstərdiyi y */
const BODY = 'M26 40C27 70 32 92 44 100Q70 108 96 100C108 92 113 70 114 40A44 11 0 0 1 26 40Z';
const HANDLE = 'M108 50C137 44 141 83 102 86';
const heart = (cx, cy) => `<g transform="translate(${cx} ${cy}) scale(1 .24)">
  <path d="M0 32C-32 12-36-20-15-26C-6-28 0-21 0-14C0-21 6-28 15-26C36-20 32 12 0 32Z" fill="#F8EEE2"/>
  <path d="M0 22C-20 9-22-11-9-15C-4-16 0-12 0-7C0-12 4-16 9-15C22-11 20 9 0 22Z" fill="none" stroke="#B4703C" stroke-width="2.4"/>
  <path d="M0 13C-11 6-12-5-5-7C-2-8 0-6 0-3C0-6 2-8 5-7C12-5 11 6 0 13Z" fill="none" stroke="#B4703C" stroke-width="2"/>
  <path d="M0 32V-30" stroke="#B4703C" stroke-width="1.6"/></g>`;
const slab = (top, rx, ry, t, side, face, extra = '') =>
  `<path d="M${70 - rx} ${top}V${top + t}A${rx} ${ry} 0 0 0 ${70 + rx} ${top + t}V${top}Z" fill="${side}"/>
   <path d="M${70 - rx} ${top}V${top + t}A${rx} ${ry} 0 0 0 ${70 + rx} ${top + t}V${top}Z" fill="url(#gShade)"/>
   <ellipse cx="70" cy="${top}" rx="${rx}" ry="${ry}" fill="${face}"/>${extra}`;
const bubbles = (() => { const R = rng(3); let s = ''; for (let i = 0; i < 26; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 36; s += `<circle cx="${f(70 + Math.cos(a) * r)}" cy="${f(46 + Math.sin(a) * r * .23)}" r="${f(.5 + R() * .9)}" fill="#E9DCC9"/>`; } return s; })();
const steam = `<g class="steam" fill="none" stroke="#F5EDE0" stroke-width="3" stroke-linecap="round">
  <path d="M56 24C48 14 64 6 56-6S60-20 54-28"/><path d="M72 22C64 10 80 2 72-10S76-22 70-30"/><path d="M88 24C80 14 96 6 88-6"/></g>`;
const svg = (vb, inner, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const SAUCER = `<ellipse cx="70" cy="109.5" rx="66" ry="13" fill="#B9AE9F"/><ellipse cx="70" cy="106" rx="66" ry="13" fill="url(#gSaucer)"/>
  <ellipse cx="70" cy="104.5" rx="36" ry="7.2" fill="#E2D9CC"/><ellipse cx="70" cy="104" rx="30" ry="5.6" fill="#EEE8DF"/>`;
const BACK = `<path d="${HANDLE}" fill="none" stroke="#BDB2A4" stroke-width="10" stroke-linecap="round"/>
  <path d="${HANDLE}" fill="none" stroke="url(#gBody)" stroke-width="6.5" stroke-linecap="round"/>
  <ellipse cx="70" cy="40" rx="44" ry="11" fill="#EFE8DE"/>`;
const FRONT = `<path d="${BODY}" fill="url(#gBody)"/>
  <path d="M26 40A44 11 0 0 0 114 40" fill="none" stroke="#fff" stroke-width="1.6"/>
  <circle cx="70" cy="73" r="12.5" fill="none" stroke="#C8102E" stroke-width="1.5"/>
  <text x="70" y="76.6" text-anchor="middle" font-family="Yellowtail, cursive" font-size="10.5" fill="#17110E">B&amp;C</text>`;
const CREMA = `<ellipse cx="70" cy="41" rx="41" ry="9.6" fill="url(#gCrema)"/>${heart(70, 41.6)}`;

/* Realistik foto qatlar (assets/img). Vahid: bağlı fincanın eni 140, yuxarısı y=0.
   x/y: bağlı haldakı sol-yuxarı künc, w: en, r: şəklin en/hündürlük nisbəti,
   ey: açıq haldakı yuxarı, d: gecikmə, a: etiketin göstərdiyi y (hissənin yuxarısından), liq: maye qatdır */
const IMG = 'assets/img/';
const cup = {
  pieces: {
    saucer: { src: 'cup-saucer', x: 2, y: 47, w: 136, r: 960 / 521, ey: 132, d: .2 },
    front: { src: 'cup-empty', x: 21.3, y: 3, w: 107.4, r: 894 / 699, ey: 50, d: .2, a: 46 },
    esp: { src: 'cup-esp', x: 21, y: 2, w: 90, r: 960 / 714, ey: -10, d: .15, a: 26, liq: 1 },
    milk: { src: 'cup-milk', x: 20, y: -10, w: 92, r: 960 / 875, ey: -84, d: .1, a: 48, liq: 1 },
    foam: { src: 'cup-foam', x: 24, y: 2, w: 84, r: 960 / 659, ey: -118, d: .05, a: 22, liq: 1 },
    art: { src: 'cup-art', x: 24, y: 4, w: 84, r: 960 / 590, ey: -162, d: 0, a: 22, liq: 1 }
  },
  whole: { src: 'cup-whole', w: 140, r: 955 / 842 }
};
for (const k in cup.pieces) { const p = cup.pieces[k]; p.h = p.w / p.r; }
cup.whole.h = 140 / cup.whole.r;
cup.span = [Math.min(...Object.values(cup.pieces).map(p => p.ey)), Math.max(...Object.values(cup.pieces).map(p => p.ey + p.h))];
const img = (src, alt = '', cls = '') => `<img class="${cls}" src="${IMG}${src}.webp" alt="${alt}" decoding="async" draggable="false">`;
cup.wholeImg = img('cup-whole', '', 'cup-whole');
for (const k in cup.pieces) cup.pieces[k].img = img(cup.pieces[k].src);

const scatter = (seed, n, fn) => { const R = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += fn(R, i); return s; };

/* ───── 2. FASAD (qapı bölməsi) ─────
   Qapının yeri: x 730–870, y 360–770. doorHole açılış, doorPanel menteşə x=730 ətrafında daralır. */
const DOOR = { x: 730, y: 360, w: 140, h: 410 };
const facade = () => {
  const ink = '#17110E', krem = '#F5EDE0';
  let s = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <pattern id="brick" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#5E261A"/><rect x="2" y="2" width="28" height="12" fill="#6B2C1F"/><rect x="34" y="18" width="28" height="12" fill="#53211A"/><path d="M0 1H64M0 17H64M32 1V17M1 17V33M63 17V33" stroke="#38150F" stroke-width="3"/></pattern>
    <linearGradient id="gWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAD08A"/><stop offset=".7" stop-color="#E08F4A"/><stop offset="1" stop-color="#A9542A"/></linearGradient>
    <radialGradient id="gGlow"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".6"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient>
    <linearGradient id="gAwnShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
  </defs>
  <rect width="1600" height="900" fill="#140E0C"/>
  <rect width="1600" height="772" fill="url(#brick)"/><rect width="1600" height="772" fill="#000" opacity=".22"/>
  <rect x="250" y="110" width="1100" height="662" fill="${ink}"/>
  <rect x="262" y="122" width="1076" height="112" fill="#0E0A08"/>
  <text x="800" y="196" text-anchor="middle" font-family="Yellowtail, cursive" font-size="84" fill="${krem}">Barista <tspan fill="#C8102E">&amp;</tspan> Chef</text>
  <text x="800" y="224" text-anchor="middle" font-family="Onest, sans-serif" font-weight="600" font-size="14" letter-spacing="9" fill="#E2A86B">COFFEE · KITCHEN · NEW YORK STYLE</text>`;
  for (const x of [420, 800, 1180]) s += `<ellipse cx="${x}" cy="170" rx="120" ry="70" fill="url(#gGlow)" opacity=".35"/><path d="M${x} 70V92Q${x} 100 ${x + 12} 100" fill="none" stroke="${ink}" stroke-width="5"/><path d="M${x - 2} 96l28 0-6 14h-16z" fill="${ink}"/>`;
  // tente
  for (let i = 0, x = 262; x < 1338; i++, x += 56) {
    const w = Math.min(56, 1338 - x);
    s += `<path d="M${x} 246H${x + w}V318A${w / 2} ${w / 2.4} 0 0 1 ${x} 318Z" fill="${i % 2 ? krem : '#C8102E'}"/>`;
  }
  s += `<rect x="262" y="246" width="1076" height="94" fill="url(#gAwnShade)"/><rect x="256" y="240" width="1088" height="10" rx="4" fill="${ink}"/>`;
  // vitrinlər
  for (const [x, word] of [[296, 'ESPRESSO'], [904, 'BRUNCH']]) {
    s += `<rect x="${x}" y="360" width="400" height="360" fill="url(#gWin)"/>`;
    for (const lx of [x + 80, x + 200, x + 320]) s += `<path d="M${lx} 360V420" stroke="${ink}" stroke-width="2"/><path d="M${lx - 22} 438Q${lx} 408 ${lx + 22} 438Z" fill="${ink}"/><circle cx="${lx}" cy="446" r="40" fill="url(#gGlow)"/>`;
    s += `<path d="M${x} 520H${x + 400}" stroke="#8A4A22" stroke-width="4" opacity=".6"/>`;
    s += scatter(x, 9, (R, i) => `<rect x="${x + 24 + i * 40}" y="${492 - (R() * 18 | 0)}" width="${16 + (R() * 10 | 0)}" height="${28 + (R() * 18 | 0) - 0}" rx="3" fill="${ink}" opacity=".55"/>`);
    s += `<rect x="${x}" y="620" width="400" height="100" fill="${ink}" opacity=".78"/><rect x="${x}" y="616" width="400" height="8" fill="#8A4A22"/>`;
    for (let i = 0; i < 3; i++) { const cx = x + 90 + i * 110; s += `<path d="M${cx - 16} 596h32l-4 20h-24z" fill="${krem}"/><path d="M${cx + 16} 600q10 2 4 10" fill="none" stroke="${krem}" stroke-width="3"/>`; }
    s += `<text x="${x + 200}" y="408" text-anchor="middle" font-family="Onest, sans-serif" font-weight="700" font-size="26" letter-spacing="10" fill="${krem}" opacity=".92">${word}</text>`;
    s += `<rect x="${x}" y="360" width="400" height="360" fill="none" stroke="${ink}" stroke-width="16"/><path d="M${x + 200} 360V720" stroke="${ink}" stroke-width="10"/>`;
  }
  s += `<text x="1220" y="690" text-anchor="middle" font-family="Yellowtail, cursive" font-size="40" fill="#FF4D5E" stroke="#FFB3B9" stroke-width=".8">Open</text>`;
  // qapı
  const { x, y, w, h } = DOOR;
  s += `<rect x="${x - 14}" y="${y - 16}" width="${w + 28}" height="${h + 16}" fill="${ink}"/>
  <rect id="doorHole" x="${x}" y="${y}" width="${w}" height="${h}" fill="#0A0706"/>
  <g id="doorPanel"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#221813"/>
    <rect x="${x + 16}" y="${y + 18}" width="${w - 32}" height="250" fill="url(#gWin)"/>
    <path d="M${x + 16} ${y + 140}H${x + w - 16}" stroke="#221813" stroke-width="6"/>
    <rect x="${x + 36}" y="${y + 96}" width="${w - 72}" height="28" rx="3" fill="${krem}"/>
    <text x="${x + w / 2}" y="${y + 115}" text-anchor="middle" font-family="Onest, sans-serif" font-weight="700" font-size="13" letter-spacing="2" fill="${ink}">AÇIQDIR</text>
    <rect x="${x + w - 22}" y="${y + 230}" width="8" height="64" rx="3" fill="#E2A86B"/>
    <rect x="${x + 16}" y="${y + 300}" width="${w - 32}" height="90" fill="none" stroke="#3A2A22" stroke-width="4"/></g>`;
  // səki
  s += `<rect y="772" width="1600" height="128" fill="#2A2320"/><path d="M0 772H1600" stroke="#0E0A08" stroke-width="6"/><path d="M0 872H1600" stroke="#1B1513" stroke-width="4"/>`;
  for (let xx = 0; xx < 1600; xx += 130) s += `<path d="M${xx} 772V872" stroke="#211B18" stroke-width="3"/>`;
  s += `<ellipse cx="800" cy="790" rx="560" ry="40" fill="url(#gGlow)" opacity=".7"/>
  <rect x="712" y="778" width="176" height="36" rx="5" fill="#3A2A22"/><text x="800" y="801" text-anchor="middle" font-family="Onest, sans-serif" font-weight="700" font-size="13" letter-spacing="4" fill="${krem}">XOŞ GƏLDİN</text>`;
  for (const px of [640, 960]) s += `<path d="M${px - 30} 712h60l-8 60h-44z" fill="#C8102E"/><circle cx="${px}" cy="690" r="40" fill="#3F6B2A"/><circle cx="${px - 18}" cy="676" r="22" fill="#4E8A2B"/><circle cx="${px + 16}" cy="672" r="18" fill="#5E9B34"/>`;
  s += `<path d="M120 772V300" stroke="${ink}" stroke-width="12"/><path d="M120 300Q120 260 160 260H190" fill="none" stroke="${ink}" stroke-width="8"/>
  <path d="M176 260h40l-6 26h-28z" fill="${ink}"/><ellipse cx="196" cy="300" rx="70" ry="50" fill="url(#gGlow)"/><circle cx="196" cy="290" r="8" fill="#FFE0A8"/></svg>`;
  return s;
};

/* ───── 3. NYU-YORK ESKİZİ ───── */
const nyc = () => {
  const R = rng(7), base = 700, ink = '#17110E', paper = '#F2EADB';
  let s = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1600" height="900" fill="${paper}"/>
    <circle cx="1220" cy="250" r="96" fill="#C8102E"/>`;
  const bld = (x, w, h, op = 1, sw = 2.6) => {
    const y = base - h; let o = `<g opacity="${op}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${paper}" stroke="${ink}" stroke-width="${sw}"/>`;
    for (let yy = y + 14; yy < base - 10; yy += 15) o += `<path d="M${f(x + 6)} ${f(yy)}H${f(x + w - 6)}" stroke="${ink}" stroke-width="1.2" stroke-dasharray="4 5"/>`;
    for (let i = 0; i < 6; i++) { const yy = y + 8 + i * 9; if (yy < base) o += `<path d="M${f(x + w - 12)} ${f(yy + 10)}L${f(x + w - 2)} ${f(yy)}" stroke="${ink}" stroke-width="1"/>`; }
    if (R() > .55 && h < 260) { const tx = x + w * (.25 + R() * .4); o += `<path d="M${f(tx)} ${f(y)}V${f(y - 10)}M${f(tx + 16)} ${f(y)}V${f(y - 10)}" stroke="${ink}" stroke-width="1.6"/><rect x="${f(tx - 1)}" y="${f(y - 26)}" width="18" height="16" fill="${paper}" stroke="${ink}" stroke-width="2"/><path d="M${f(tx - 2)} ${f(y - 26)}L${f(tx + 8)} ${f(y - 36)}L${f(tx + 18)} ${f(y - 26)}" fill="${paper}" stroke="${ink}" stroke-width="2"/>`; }
    return o + '</g>';
  };
  for (let x = 40; x < 1580;) { const w = 50 + R() * 70; s += bld(x, w, 160 + R() * 220, .45, 2); x += w - 6 + R() * 10; }
  // Empire State
  s += `<g fill="${paper}" stroke="${ink}" stroke-width="2.6"><path d="M700 ${base - 560}V${base - 480}" />
    <rect x="694" y="${base - 482}" width="12" height="52"/><rect x="686" y="${base - 432}" width="28" height="42"/>
    <rect x="674" y="${base - 392}" width="52" height="62"/><rect x="658" y="${base - 332}" width="84" height="72"/><rect x="636" y="${base - 262}" width="128" height="262"/></g>`;
  for (let x = 646; x < 760; x += 12) s += `<path d="M${x} ${base - 254}V${base - 6}" stroke="${ink}" stroke-width="1.1"/>`;
  for (let x = 668; x < 740; x += 10) s += `<path d="M${x} ${base - 326}V${base - 266}" stroke="${ink}" stroke-width="1.1"/>`;
  // Chrysler
  s += `<g fill="${paper}" stroke="${ink}" stroke-width="2.6"><path d="M965 ${base - 640}V${base - 500}"/><rect x="928" y="${base - 390}" width="74" height="390"/>`;
  for (let i = 4; i >= 0; i--) { const r = 37 - i * 6.5, cy = base - 390 - i * 24; s += `<path d="M${f(965 - r)} ${cy}V${cy - 8}A${f(r)} ${f(r * 1.35)} 0 0 1 ${f(965 + r)} ${cy - 8}V${cy}Z"/>`; }
  s += `</g>`;
  for (let i = 0; i < 5; i++) { const r = 37 - i * 6.5, cy = base - 390 - i * 24; for (let k = -2; k <= 2; k++) s += `<path d="M${f(965 + k * r * .36)} ${f(cy - 10 - r * .9 * Math.cos(k * .55))}l-3 7h6z" fill="${ink}"/>`; }
  for (let x = 936; x < 1000; x += 9) s += `<path d="M${x} ${base - 382}V${base - 6}" stroke="${ink}" stroke-width="1.1"/>`;
  // ön sıra
  for (let x = 20; x < 1600;) { const w = 60 + R() * 90; if (x < 560 || x > 1060) s += bld(x, w, 70 + R() * 130); x += w + 4 + R() * 30; }
  // su
  s += `<rect y="${base}" width="1600" height="200" fill="${paper}"/><path d="M0 ${base}H1600" stroke="${ink}" stroke-width="3"/>`;
  for (let i = 0; i < 70; i++) { const x = R() * 1560, y = base + 24 + R() * 160, l = 20 + R() * 70; s += `<path d="M${f(x)} ${f(y)}h${f(l)}" stroke="${ink}" stroke-width="1.4" opacity=".55"/>`; }
  // Bruklin körpüsü
  const deck = 780, tx = 300, top = 560;
  s += `<g stroke="${ink}" fill="none" stroke-width="2.4">`;
  for (const [a, b] of [[-40, tx - 26], [tx + 26, 640]]) {
    const L = a < tx, cxp = L ? a : b, ex = L ? tx - 26 : tx + 26;
    s += `<path d="M${cxp} ${deck - 8}Q${(cxp + ex) / 2} ${deck - 10} ${ex} ${top + 10}"/>`;
    for (let x = Math.min(cxp, ex) + 16; x < Math.max(cxp, ex); x += 16) { const t = (x - cxp) / (ex - cxp), y = (1 - t) * (1 - t) * (deck - 8) + 2 * (1 - t) * t * (deck - 10) + t * t * (top + 10); s += `<path d="M${f(x)} ${f(y)}V${deck}" stroke-width="1"/>`; }
  }
  s += `<path d="M-40 ${deck}H640M-40 ${deck + 10}H640" stroke-width="3"/></g>
    <g fill="${paper}" stroke="${ink}" stroke-width="2.6"><path d="M${tx - 32} ${deck + 60}V${top}H${tx + 32}V${deck + 60}"/>
    <path d="M${tx - 22} ${deck - 30}V${top + 70}Q${tx - 12} ${top + 40} ${tx - 3} ${top + 70}V${deck - 30}ZM${tx + 3} ${deck - 30}V${top + 70}Q${tx + 12} ${top + 40} ${tx + 22} ${top + 70}V${deck - 30}Z"/></g>`;
  s += `<rect x="36" y="36" width="1528" height="828" fill="none" stroke="${ink}" stroke-width="3"/>
    <text x="1520" y="836" text-anchor="end" font-family="Yellowtail, cursive" font-size="46" fill="#C8102E">Manhattan</text></svg>`;
  return s;
};

/* ───── 3b. AXŞAM BAKI ───── */
const flame = (cx, w, h, b) => `M${cx - w / 2} ${b}C${cx - w / 2} ${b - h * .55} ${cx - w * .12} ${b - h * .82} ${cx + w * .14} ${b - h}C${cx + w * .36} ${b - h * .7} ${cx + w / 2} ${b - h * .45} ${cx + w / 2} ${b}Z`;
// real foto fincan (cup-whole.webp, 955x842); x,y fincanın ortası
const photoCup = (x, y, s) => { const w = 150 * s, h = w * 842 / 955; return `<image href="${IMG}cup-whole.webp" x="${x - w / 2}" y="${y - h * .52}" width="${w}" height="${h}"/>`; };
const smallCup = (x, y, s) =>`<g transform="translate(${x} ${y}) scale(${s}) translate(-70 -70)">${SAUCER}${BACK}${CREMA}${FRONT}</g>`;
const baku = () => {
  // Art-deco gecə posteri: Nyu-York eskizinin cütü. Tünd səma, qızılı xətlər, aypara, Xəzərdə qızılı ştrix.
  const R = rng(17), sea = 640, G = '#E2A86B', GL = '#FFD9A0', DK = '#170F1C';
  const ARCH = `M236 ${sea + 6}C236 ${sea - 300} 300 ${sea - 400} 410 ${sea - 400}C520 ${sea - 400} 584 ${sea - 300} 584 ${sea + 6}C552 ${sea - 190} 506 ${sea - 296} 410 ${sea - 296}C314 ${sea - 296} 268 ${sea - 190} 236 ${sea + 6}Z`;
  const TORCH = `M496 ${sea}L486 ${sea - 300}C478 ${sea - 380} 470 ${sea - 440} 474 ${sea - 486}L496 ${sea - 470}L506 ${sea - 492}L520 ${sea - 470}L542 ${sea - 486}C546 ${sea - 440} 538 ${sea - 380} 530 ${sea - 300}L520 ${sea}Z`;
  // fasad: nazik mərtəbə xətləri + təsadüfi yanan pəncərələr
  const facade = (x0, x1, y0, y1, step) => {
    let o = '';
    for (let y = y0 + step; y < y1; y += step) {
      o += `<path d="M${x0} ${f(y)}H${x1}" stroke="${G}" stroke-width=".8" opacity=".28"/>`;
      for (let x = x0 + 4; x < x1 - 6; x += 9) if (R() < .22) o += `<rect x="${f(x)}" y="${f(y - step + 3)}" width="6" height="${f(step - 6)}" fill="${GL}" opacity="${f(.35 + R() * .55)}"/>`;
    }
    return o;
  };
  const crescent = (cx, cy, r) => `<g><circle cx="${cx}" cy="${cy}" r="${r * 3.2}" fill="url(#bqHalo)"/>
    <mask id="moonM${cx}" maskUnits="userSpaceOnUse" x="${cx - r - 2}" y="${cy - r - 2}" width="${2 * r + 4}" height="${2 * r + 4}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/><circle cx="${f(cx + r * .42)}" cy="${f(cy - r * .22)}" r="${f(r * .86)}" fill="#000"/></mask>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFE3B0" mask="url(#moonM${cx})"/></g>`;
  let s = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="bqSky" gradientUnits="userSpaceOnUse" x1="0" y1="-700" x2="0" y2="${sea}"><stop offset="0" stop-color="#0B0810"/><stop offset=".55" stop-color="#1C1224"/><stop offset=".86" stop-color="#3A1E2E"/><stop offset="1" stop-color="#6A3234"/></linearGradient>
      <linearGradient id="bqSea" gradientUnits="userSpaceOnUse" x1="0" y1="${sea}" x2="0" y2="1500"><stop offset="0" stop-color="#2A1724"/><stop offset=".4" stop-color="#140C16"/><stop offset="1" stop-color="#09060B"/></linearGradient>
      <radialGradient id="bqHalo"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".28"/><stop offset=".45" stop-color="#FFD9A0" stop-opacity=".07"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient>
      <linearGradient id="bqLed" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C8102E" stop-opacity="0"/><stop offset=".45" stop-color="#C8102E" stop-opacity=".22"/><stop offset=".8" stop-color="#FF7A1A" stop-opacity=".55"/><stop offset="1" stop-color="#FFC266" stop-opacity=".85"/></linearGradient>
      <radialGradient id="bqShore" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="#FFB060" stop-opacity=".35"/><stop offset="1" stop-color="#FFB060" stop-opacity="0"/></radialGradient>
      <linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="reflMask" maskUnits="userSpaceOnUse" x="0" y="${sea}" width="1600" height="200"><rect y="${sea}" width="1600" height="200" fill="url(#reflFade)"/></mask>
      <clipPath id="cresClip"><path d="${ARCH}"/></clipPath><clipPath id="torchClip"><path d="${TORCH}"/></clipPath>
    </defs>
    <rect y="-2400" width="1600" height="${2400 + sea}" fill="url(#bqSky)"/>
    ${scatter(4, 140, R => { const x = R() * 1600, y = -900 + R() * 1400, r = .5 + R() * 1.1; return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#FFE9C9" opacity="${f(.2 + R() * .6)}"/>`; })}
    ${scatter(9, 10, R => { const x = R() * 1600, y = -700 + R() * 1100, l = 5 + R() * 6; return `<path d="M${f(x - l)} ${f(y)}H${f(x + l)}M${f(x)} ${f(y - l)}V${f(y + l)}" stroke="#FFE9C9" stroke-width="1" opacity=".7"/>`; })}
    <g class="bk-d">${crescent(1250, 190, 58)}</g><g class="bk-m">${crescent(960, -170, 70)}</g>
    <ellipse cx="800" cy="${sea}" rx="900" ry="120" fill="url(#bqShore)"/>
    <path d="M-20 ${sea - 58}Q200 ${sea - 96} 420 ${sea - 70}T900 ${sea - 64}T1620 ${sea - 84}V${sea}H-20Z" fill="#22131F"/>
    ${scatter(12, 120, R => { const x = R() * 1600, y = sea - 8 - R() * 50; return `<rect x="${f(x)}" y="${f(y)}" width="2" height="2" fill="${GL}" opacity="${f(.2 + R() * .5)}"/>`; })}`;
  // Alov qüllələri: şüşə fasad + yuxarıda LED alov işığı
  const FL = { 'bk-d': [1150, 1252, 1372], 'bk-m': [720, 810, 910] }, FW = [[92, 210], [112, 280], [96, 232]];
  const HILL = { 'bk-d': [960, sea, 1220, sea - 140, 1600, sea - 100], 'bk-m': [620, sea, 800, sea - 96, 1100, sea - 30] };
  const hillY = ([x0, y0, qx, qy, x1, y1], x) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const t = (lo + hi) / 2; ((1 - t) ** 2 * x0 + 2 * (1 - t) * t * qx + t * t * x1) < x ? lo = t : hi = t; } const t = lo; return (1 - t) ** 2 * y0 + 2 * (1 - t) * t * qy + t * t * y1; };
  for (const k in FL) {
    const H = HILL[k]; s += `<g class="${k}">`;
    FL[k].forEach((cx, i) => {
      const [w, h] = FW[i], b = Math.max(hillY(H, cx - w / 2), hillY(H, cx + w / 2)) + 14, top = hillY(H, cx) - h, d = flame(cx, w, h + (b - hillY(H, cx)), b), id = `fl${k}${i}`;
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${DK}"/><g clip-path="url(#${id})">`;
      for (let x = cx - w / 2 + 8; x < cx + w / 2; x += 11) s += `<path d="M${f(x)} ${f(top)}V${b}" stroke="${G}" stroke-width=".7" opacity=".22"/>`;
      s += facade(cx - w / 2, cx + w / 2, top, b, 12) + `<rect x="${cx - w / 2}" y="${f(top)}" width="${w}" height="${f(b - top)}" fill="url(#bqLed)"/></g>
        <path d="${d}" fill="none" stroke="${G}" stroke-width="1.6" opacity=".85"/>`;
    });
    s += `<path d="M${H[0]} ${H[1]}Q${H[2]} ${H[3]} ${H[4]} ${H[5]}V${sea}Z" fill="#1A0F1A"/><path d="M${H[0]} ${H[1]}Q${H[2]} ${H[3]} ${H[4]} ${H[5]}" fill="none" stroke="${G}" stroke-width="1" opacity=".35"/>
      ${scatter(20 + FL[k][0], 40, R => { const t = R(), x = H[0] + (H[4] - H[0]) * t; return `<rect x="${f(x)}" y="${f(hillY(H, x) + 6 + R() * 40)}" width="2" height="2" fill="${GL}" opacity="${f(.3 + R() * .5)}"/>`; })}</g>`;
  }
  // Crescent City (məşəl), Crescent Place, Crescent Mall podiumu
  s += `<path d="${TORCH}" fill="${DK}"/><g clip-path="url(#torchClip)">${facade(470, 546, sea - 492, sea, 11)}</g><path d="${TORCH}" fill="none" stroke="${G}" stroke-width="1.4" opacity=".7"/>
    <rect x="584" y="${sea - 400}" width="64" height="400" fill="${DK}"/>${facade(584, 648, sea - 400, sea, 11)}<rect x="584" y="${sea - 400}" width="64" height="400" fill="none" stroke="${G}" stroke-width="1.4" opacity=".7"/>
    <path d="M596 ${sea}V${sea - 46}Q700 ${sea - 66} 800 ${sea - 46}V${sea}Z" fill="${DK}"/><path d="M596 ${sea - 46}Q700 ${sea - 66} 800 ${sea - 46}" stroke="${G}" stroke-width="1.4" fill="none" opacity=".8"/>
    <path d="M606 ${sea - 30}Q700 ${sea - 48} 790 ${sea - 30}" stroke="${GL}" stroke-width="3" fill="none" opacity=".75"/>
    <text x="700" y="${sea - 12}" text-anchor="middle" font-family="Onest, sans-serif" font-size="11" letter-spacing="5" fill="${GL}" opacity=".9">CRESCENT MALL</text>`;
  // Xəzər
  s += `<rect y="${sea}" width="1600" height="1700" fill="url(#bqSea)"/>`;
  for (let i = 0; i < 260; i++) { const y = sea + 10 + (R() ** 1.6) * 820, x = R() * 1600, l = 14 + R() * 70 * (1 - (y - sea) / 1000); s += `<path d="M${f(x)} ${f(y)}h${f(l)}" stroke="${G}" stroke-width="1.1" opacity="${f(.08 + R() * .2)}"/>`; }
  s += `<g mask="url(#reflMask)"><path d="${ARCH}" fill="${G}" opacity=".14" transform="translate(0 ${2 * sea + 12}) scale(1 -1)"/></g>
    <path d="${ARCH}" fill="${DK}"/><g clip-path="url(#cresClip)">${facade(230, 590, sea - 400, sea + 6, 10)}</g>
    <path d="${ARCH}" fill="none" stroke="${G}" stroke-width="2" opacity=".95"/>
    <path d="M0 ${sea}H1600" stroke="${GL}" stroke-width="1.5" opacity=".7"/>`;
  for (let x = 24; x < 1600; x += 46) s += `<circle cx="${x}" cy="${sea - 4}" r="9" fill="url(#bqHalo)"/><circle cx="${x}" cy="${sea - 4}" r="1.8" fill="#FFE0A8"/>`;
  // ay işığı sütunu və alov əksləri
  const moonCol = (cx, y0, n) => { let o = ''; for (let i = 0; i < n; i++) { const y = y0 + i * 9, w = 26 + i * 3 + R() * 30; o += `<path d="M${f(cx - w / 2 + (R() - .5) * 24)} ${f(y)}h${f(w)}" stroke="#FFE3B0" stroke-width="2" opacity="${f(.6 - i * .5 / n)}" stroke-dasharray="${f(10 + R() * 22)} ${f(6 + R() * 10)}"/>`; } return o; };
  s += `<g class="bk-d">${moonCol(1250, sea + 12, 26)}</g><g class="bk-m">${moonCol(960, sea + 12, 40)}</g>`;
  for (const k in FL) { s += `<g class="${k}">`; for (const cx of FL[k]) for (let i = 0; i < 10; i++) s += `<path d="M${f(cx - 22 + R() * 44)} ${sea + 12 + i * 11}h${f(8 + R() * 22)}" stroke="#FF7A1A" stroke-width="1.8" opacity="${f(.5 - i * .04)}"/>`; s += '</g>'; }
  // çərçivə və imza (Manhattan eskizinin cütü)
  s += `<g class="bk-d" fill="none" stroke="${G}"><rect x="36" y="36" width="1528" height="828" stroke-width="2" opacity=".7"/><rect x="48" y="48" width="1504" height="804" stroke-width=".8" opacity=".45"/>
      ${[[36, 36, 1, 1], [1564, 36, -1, 1], [36, 864, 1, -1], [1564, 864, -1, -1]].map(([x, y, a, b]) => `<path d="M${x + a * 24} ${y}V${y + b * 24}H${x}" stroke-width="2"/><path d="M${x + a * 12} ${y + b * 12}l${a * 10} ${b * 10}" stroke-width="1.2"/>`).join('')}</g>
    <text class="bk-d" x="1520" y="836" text-anchor="end" font-family="Yellowtail, cursive" font-size="50" fill="${GL}">Bakı</text>
    <text class="bk-m" x="1060" y="190" text-anchor="end" font-family="Yellowtail, cursive" font-size="64" fill="${GL}">Bakı</text></svg>`;
  return s;
};

return { cup, facade, door: DOOR, nyc, baku };
})();
