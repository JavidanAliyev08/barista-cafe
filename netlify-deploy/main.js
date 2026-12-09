(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MQ = matchMedia('(max-width:600px),(max-width:900px) and (max-aspect-ratio:4/5)'), isM = () => MQ.matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const out = t => 1 - Math.pow(1 - t, 3);
gsap.registerPlugin(ScrollTrigger);

/* Qiymət sayğacı: rəqəmlər köhnə kassa aparatı kimi fırlanır */
const DIG = '01234567890123456789'.split('').map(d => `<i>${d}</i>`).join('');
const roll = (el, txt) => {
  const prev = (el._t ?? el.textContent).replace(/\D/g, ''); el._t = txt;
  if (still) { el.textContent = txt; return; }
  const cur = txt.replace(/\D/g, ''); let r = cur.length;
  el.innerHTML = `<span class="sr">${txt}</span><span class="odo" aria-hidden="true">${[...txt].map(ch => /\d/.test(ch) ? `<span class="od" data-p="${prev[prev.length - r] ?? 0}" data-n="${ch}" style="--o:${--r}"><span>${DIG}</span></span>` : `<span class="oc">${ch}</span>`).join('')}</span>`;
  const cols = $$('.od', el);
  cols.forEach(c => { c.firstChild.style.transition = 'none'; c.firstChild.style.transform = `translateY(${-c.dataset.p}em)`; });
  el.offsetWidth;
  cols.forEach(c => { const p = +c.dataset.p, n = +c.dataset.n; c.firstChild.style.transition = ''; c.firstChild.style.transform = `translateY(${-(n >= p ? n : n + 10)}em)`; });
  if (prev !== cur) { el.classList.remove('bump'); el.offsetWidth; el.classList.add('bump'); }
};

/* Hamar sürüşmə */
let lenis = null;
if (!still) {
  lenis = new Lenis({ lerp: .11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const goTo = t => { const y = t.id === 'top' ? 0 : t.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo(0, y); };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  if (a.dataset.coffee) $('#fCoffee').value = a.dataset.coffee;
  goTo(t);
  history.replaceState(null, '', a.getAttribute('href'));
}));

/* Bölmə irəliləyişi: hamarlanmış 0..1 */
const track = (el, fn, scrub = .35) => {
  const o = { p: 0 };
  gsap.to(o, { p: 1, ease: 'none', onUpdate: () => fn(o.p),
    scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: still ? true : scrub, onRefresh: () => fn(o.p) } });
  fn(0);
  return o;
};

/* ───────── MAYE TƏHRİFİ (liquid distortion) ─────────
   Kursorun arxasında dalğa: səs-küy xəritəsi kursor ətrafında dairəvi maska ilə məhdudlaşır,
   sürət artdıqca təhrif güclənir, sonra yavaş-yavaş sakitləşir. */
const MASK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#999"/><stop offset="1" stop-color="#000"/></radialGradient><rect width="100" height="100" fill="url(#g)"/></svg>');
const liquids = [];
const liquid = (el, { on = el, max = 80, rad = 240, gain = .7, freq = .012 } = {}) => {
  if (still) return;
  const id = 'liq' + liquids.length;
  $('.defs defs').insertAdjacentHTML('beforeend', `<filter id="${id}" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" x="-.05" y="-.05" width="1.1" height="1.1" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${freq} ${freq * 2.4}" numOctaves="2" seed="7" result="n"/>
    <feFlood flood-color="#000" result="k"/>
    <feImage href="${MASK}" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="m0"/>
    <feComposite in="m0" in2="k" operator="over" result="m"/>
    <feComposite in="n" in2="m" operator="arithmetic" k1="1" k2="0" k3="-.5" k4=".5" result="d"/>
    <feDisplacementMap in="SourceGraphic" in2="d" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  const f = document.getElementById(id), [turb, , img, , , disp] = f.children;
  const L = { el, f, turb, img, disp, max, rad, gain, freq, amp: 0, x: 0, y: 0, tx: 0, ty: 0, lx: null, ly: null, on: false };
  // filtr sahəsi objectBoundingBox ilə elementin öz ölçüsünü izləyir: scale/resize zamanı şəkil düzbucaqlı kəsilmir
  on.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect(), kx = (el.offsetWidth || r.width) / r.width, ky = (el.offsetHeight || r.height) / r.height;
    const x = (e.clientX - r.left) * kx, y = (e.clientY - r.top) * ky;
    if (L.lx !== null) L.amp = Math.min(L.max, L.amp + Math.hypot(x - L.lx, y - L.ly) * L.gain);
    L.lx = x; L.ly = y; L.tx = x; L.ty = y;
  }, { passive: true });
  on.addEventListener('pointerleave', () => { L.lx = null; });
  liquids.push(L);
  return L;
};
// giriş dalğası: elementin ortasından bir dəfə dalğalanır
const ripple = (L, k = .9) => { if (!L) return; const r = L.el.getBoundingClientRect(); L.x = L.tx = (L.el.offsetWidth || r.width) / 2; L.y = L.ty = (L.el.offsetHeight || r.height) / 2; L.amp = L.max * k; };
gsap.ticker.add(() => {
  const t = performance.now() / 1000;
  for (const L of liquids) {
    L.amp *= .93; L.x += (L.tx - L.x) * .18; L.y += (L.ty - L.y) * .18;
    const on = L.amp > .4;
    if (on !== L.on) { L.on = on; L.el.style.filter = on ? `url(#${L.f.id})` : ''; }
    if (!on) continue;
    const R = L.rad * (.7 + L.amp / L.max * .6);
    L.img.setAttribute('x', L.x - R); L.img.setAttribute('y', L.y - R); L.img.setAttribute('width', R * 2); L.img.setAttribute('height', R * 2);
    L.disp.setAttribute('scale', L.amp.toFixed(1));
    L.turb.setAttribute('baseFrequency', `${(L.freq * (1 + .15 * Math.sin(t * 1.3))).toFixed(4)} ${(L.freq * 2.4 * (1 + .15 * Math.cos(t))).toFixed(4)}`);
  }
});

/* ───────── 1. NÖQTƏLƏR: dot matrix + particle morph ───────── */
const cv = $('#dotsCv'), ctx = cv.getContext('2d'), dPin = $('#dotsPin'), heroCup = $('#heroCup');
const stEls = $$('#stages .st'), stepEls = $$('#steps li');
const PAL = ['#F5EDE0', '#E2A86B', '#9A5A2E', '#C8102E', '#6FAE3A', '#F2B632', '#5A3221'];
const PRGB = PAL.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const nearest = (r, g, b) => { let bi = 0, bd = 1e9; PRGB.forEach(([R, G, B], i) => { const d = (r - R) ** 2 + (g - G) ** 2 + (b - B) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
const P2D = d => new Path2D(d);
const SHAPES = [
  (c, S) => {                                   // fincan: real fotodan nöqtələr
    const r = heroCup.naturalHeight / heroCup.naturalWidth; c.drawImage(heroCup, 0, (S - S * r) / 2, S, S * r);
  },
  (c, S) => {                                   // kofe dəni
    c.save(); c.translate(S / 2, S / 2); c.rotate(-.5);
    c.fillStyle = PAL[2]; c.beginPath(); c.ellipse(0, 0, S * .3, S * .42, 0, 0, 7); c.fill();
    c.fillStyle = PAL[1]; c.beginPath(); c.ellipse(-S * .13, -S * .14, S * .07, S * .16, .2, 0, 7); c.fill();
    c.strokeStyle = PAL[6]; c.lineWidth = S * .055; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -S * .37); c.bezierCurveTo(S * .14, -S * .12, -S * .14, S * .12, 0, S * .37); c.stroke();
    c.restore();
  },
  (c, S) => {                                   // kruasan
    c.save(); c.translate(S / 2, S * .5);
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
      const a = i * .37, r = S * .32, x = Math.sin(a) * r, y = -Math.cos(a) * r * .5 + S * .12, sz = 1 - Math.abs(i) * .15;
      c.save(); c.translate(x, y); c.rotate(i * .42);
      c.fillStyle = PAL[2]; c.beginPath(); c.ellipse(0, 0, S * .125 * sz, S * .19 * sz, 0, 0, 7); c.fill();
      c.fillStyle = PAL[1]; c.beginPath(); c.ellipse(-S * .012, -S * .01, S * .1 * sz, S * .165 * sz, 0, 0, 7); c.fill();
      c.restore();
    }
    c.restore();
  },
  (c, S) => {                                   // burger
    c.save(); c.translate(S / 2, S / 2); const w = S * .78;
    c.fillStyle = PAL[1]; c.beginPath(); c.roundRect(-w / 2, S * .14, w, S * .14, S * .06); c.fill();
    c.fillStyle = PAL[6]; c.beginPath(); c.roundRect(-w * .54, S * .0, w * 1.08, S * .14, S * .07); c.fill();
    c.fillStyle = PAL[5]; c.beginPath(); c.moveTo(-w * .5, -S * .04); c.lineTo(w * .5, -S * .04); c.lineTo(w * .44, S * .03); c.lineTo(w * .3, S * .08); c.lineTo(w * .2, S * .03); c.lineTo(-w * .1, S * .03); c.lineTo(-w * .22, S * .09); c.lineTo(-w * .34, S * .03); c.lineTo(-w * .5, S * .03); c.fill();
    c.fillStyle = PAL[4]; c.beginPath(); c.moveTo(-w * .56, -S * .04);
    for (let i = 0; i <= 12; i++) c.lineTo(-w * .56 + w * 1.12 * i / 12, -S * .09 + (i % 2) * S * .05);
    c.lineTo(w * .56, -S * .02); c.lineTo(-w * .56, -S * .02); c.fill();
    c.fillStyle = PAL[1]; c.beginPath(); c.moveTo(-w / 2, -S * .08); c.bezierCurveTo(-w / 2, -S * .44, w / 2, -S * .44, w / 2, -S * .08); c.closePath(); c.fill();
    c.fillStyle = PAL[0]; for (const [x, y] of [[-.2, -.24], [0, -.3], [.18, -.22], [-.08, -.16], [.1, -.14], [-.3, -.14], [.3, -.15]]) { c.beginPath(); c.ellipse(x * w, y * S, S * .022, S * .012, x, 0, 7); c.fill(); }
    c.restore();
  },
  (c, S) => {                                   // B&C loqosu
    c.save(); c.translate(S / 2, S / 2);
    c.strokeStyle = PAL[3]; c.lineWidth = S * .06; c.beginPath(); c.arc(0, 0, S * .43, 0, 7); c.stroke();
    c.fillStyle = PAL[0]; c.font = `600 ${S * .38}px Oswald, Onest, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B', -S * .17, S * .02); c.fillText('C', S * .17, S * .02);
    c.fillStyle = PAL[1]; c.font = `600 ${S * .2}px Oswald, Onest, sans-serif`; c.fillText('&', 0, S * .03);
    c.restore();
  }
];
let CV = {}, G = { n: 0 }, K = 0, introT = performance.now();
const pm = { x: -1e4, y: -1e4 };
const sample = () => {
  if (!heroCup.complete || !heroCup.naturalWidth) return;
  const w = dPin.clientWidth, h = dPin.clientHeight, m = isM(), dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = w * dpr; cv.height = h * dpr;
  const S = Math.round(m ? Math.min(w * .78, h * .36) : Math.min(h * .72, w * .42));
  const gap = Math.max(5, S / 64), ox = (m ? w * .5 : w * .7) - S / 2, oy = (m ? h * .3 : h * .5) - S / 2;
  CV = { w, h, dpr, S, gap, r: gap * .42, ox, oy };
  const ch = S * heroCup.naturalHeight / heroCup.naturalWidth;
  Object.assign(heroCup.style, { width: S + 'px', height: ch + 'px', left: ox + 'px', top: oy + (S - ch) / 2 + 'px' });
  const off = document.createElement('canvas'); off.width = off.height = S;
  const oc = off.getContext('2d', { willReadFrequently: true });
  const shapes = SHAPES.map(fn => {
    oc.clearRect(0, 0, S, S); fn(oc, S);
    const d = oc.getImageData(0, 0, S, S).data, pts = [];
    for (let y = gap / 2; y < S; y += gap) for (let x = gap / 2; x < S; x += gap) {
      const i = ((y | 0) * S + (x | 0)) * 4;
      if (d[i + 3] > 140) pts.push([ox + x, oy + y, nearest(d[i], d[i + 1], d[i + 2])]);
    }
    for (let i = pts.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return pts;
  });
  const n = Math.max(...shapes.map(s => s.length));
  shapes.forEach(s => { const L = s.length; for (let i = L; i < n; i++) s.push(s[rnd() * L | 0]); });
  const cx0 = ox + S / 2, cy0 = oy + S / 2;
  G = { n, shapes, P: shapes[0].map(([x, y]) => ({ dl: rnd() * .35, sw: rnd() - .5, lift: rnd() - .5, ox: 0, oy: 0, d0: Math.hypot(x - cx0, y - cy0) / S })) };
};
const drawDots = now => {
  const { w, h, dpr, r, S } = CV, { n, shapes, P } = G; if (!n) return;
  const a = Math.min(Math.floor(K), 3), f = K - a, A_ = shapes[a], B_ = shapes[a + 1], it = (now - introT) / 1000;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  // dot matrix → real foto: giriş dalğasından sonra nöqtələr fotoya çevrilir, scroll-da geri nöqtələrə qayıdır
  const ph = (still ? 1 : out(clamp((it - 1.5) / .9))) * (1 - seg(K, 0, .3));
  heroCup.style.opacity = ph.toFixed(3);
  heroCup.style.transform = `scale(${(1.04 - ph * .04).toFixed(4)})`;
  ctx.globalAlpha = 1 - ph * .96;
  const groups = PAL.map(() => []), wob = still ? 0 : 1, R = Math.max(80, S * .2), R2 = R * R;
  for (let i = 0; i < n; i++) {
    const p = P[i], A = A_[i], B = B_[i], e = io(clamp((f - p.dl) / .65)), arc = Math.sin(e * Math.PI);
    let x = A[0] + (B[0] - A[0]) * e + arc * p.sw * S * .5, y = A[1] + (B[1] - A[1]) * e + arc * p.lift * S * .35;
    const dx = x - pm.x, dy = y - pm.y, d2 = dx * dx + dy * dy;
    let tx = 0, ty = 0;
    if (d2 < R2) { const d = Math.sqrt(d2) || 1, k = (1 - d / R) ** 2 * R * .45; tx = dx / d * k; ty = dy / d * k; }
    p.ox += (tx - p.ox) * .14; p.oy += (ty - p.oy) * .14;
    x += p.ox + wob * Math.sin(now * .0011 + i * .7) * .5; y += p.oy + wob * Math.cos(now * .0013 + i) * .5;
    const s = still ? 1 : out(clamp((it - .1 - p.d0 * 1.2) / .45));
    groups[e < .5 ? A[2] : B[2]].push(x, y, s);
  }
  groups.forEach((g, ci) => {
    if (!g.length) return;
    ctx.fillStyle = PAL[ci]; ctx.beginPath();
    for (let j = 0; j < g.length; j += 3) { const rr = r * g[j + 2]; if (rr < .3) continue; ctx.moveTo(g[j] + rr, g[j + 1]); ctx.arc(g[j], g[j + 1], rr, 0, 6.2832); }
    ctx.fill();
  });
};
dPin.addEventListener('pointermove', e => { pm.x = e.clientX; pm.y = e.clientY - dPin.getBoundingClientRect().top; }, { passive: true });
dPin.addEventListener('pointerleave', () => { pm.x = pm.y = -1e4; });
$('#ticker').innerHTML = (s => s + s)(['Espresso 4.00', 'Cappuccino 6.50', 'Flat White 6.70', 'Raf 7.90', 'Espresso Tonik 6.00', 'Kruasan Salmon 15.90', 'Yumurta Benedikt 17.90', 'Rokfeller Burger 19.90', 'Trüfel Burger 19.90', '5ci Avenue Steyk 27.90', 'Monro Brauni 16.90']
  .map(t => `<span>${t} ₼</span>`).join('<i>●</i>'));
sample();
if (!G.n) heroCup.addEventListener('load', () => { sample(); introT = performance.now(); }, { once: true });
track('.dots', p => {
  const x = clamp(p * 1.04 - .02) * 4, i = Math.floor(Math.min(x, 3.999)), f = x - i, m = isM();
  K = i + io(seg(f, .3, .8));
  stEls.forEach((el, j) => {
    const dd = K - j, o = clamp(1 - Math.abs(dd) * 2.4);
    el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden';
    el.style.transform = m ? `translateY(${-dd * 50}px)` : `translateY(calc(-50% + ${-dd * 120}px))`;
  });
  const n = Math.round(K); stepEls.forEach((e, j) => e.classList.toggle('on', j === n));
});
gsap.ticker.add(() => { if (scrollY > dPin.parentElement.offsetHeight) return; drawDots(performance.now()); });
liquid($('#dotsArt'), { on: dPin, max: 70, rad: 220, gain: .55, freq: .016 });

/* ───────── 2. NYU-YORK → BAKI: ay zoom ───────── */
$('#nyc').innerHTML = ART.nyc(); $('#baku').innerHTML = ART.baku();
const canvas = $('#canvas'), reveal = $('#reveal'), poly = $('#moonLine polygon'), miniH = $('#miniH'), plaque = $('#plaque'), bakuEl = $('#baku');
// Aypara: böyük dairədən kiçik dairə "dişlənir"; k=1 olanda diş çıxıb gedir, tam dairə qalır
const moon = (cx, cy, R, rot, k) => {
  const r = R * .84, dd = R * (.46 + k * 1.6), pts = [];
  if (dd >= R + r - .5) for (let i = 0; i < 48; i++) { const t = i / 48 * 2 * Math.PI; pts.push([R * Math.cos(t), R * Math.sin(t)]); }
  else {
    const x = (dd * dd + R * R - r * r) / (2 * dd), y = Math.sqrt(Math.max(0, R * R - x * x)), a = Math.atan2(y, x), b = Math.atan2(y, x - dd), N = 36;
    for (let i = 0; i <= N; i++) { const t = a + (2 * Math.PI - 2 * a) * i / N; pts.push([R * Math.cos(t), R * Math.sin(t)]); }
    for (let i = 0; i <= N; i++) { const t = (2 * Math.PI - b) - (2 * Math.PI - 2 * b) * i / N; pts.push([dd + r * Math.cos(t), r * Math.sin(t)]); }
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
};
track('.mini', p => {
  const w = canvas.clientWidth, h = canvas.clientHeight, m = isM();
  const g = io(seg(p, .06, .34)), s0 = m ? .66 : .6;
  canvas.style.transform = `translateY(${lerp(h * (m ? .12 : .145), 0, g)}px) scale(${lerp(s0, 1, g)})`;
  miniH.style.opacity = 1 - seg(p, .12, .24); miniH.style.transform = `translateY(${-g * h * .25}px)`;
  const s = io(seg(p, .4, .84)), far = Math.hypot(w, h) * .5 + 40;
  const pts = moon(w * .5, h * .49, Math.max(s * far, .01), -.5 + s * 1.1, s);
  reveal.style.clipPath = s >= 1 ? 'none' : `polygon(${pts.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})`;
  poly.setAttribute('points', pts.map(v => v.map(n => n.toFixed(1)).join()).join(' ')); poly.style.opacity = s > 0 && s < 1 ? 1 : 0;
  plaque.style.transform = `translateY(${(1 - out(seg(p, .8, .92))) * 101}%)`;
});
liquid(bakuEl, { max: 85, rad: 280, gain: .7, freq: .009 });
// telefonda (portret) kadr aypara + Alov qüllələri + günəşi tutsun, üstdə səma uzansın
const bakuFit = () => {
  const svg = bakuEl.querySelector('svg'), w = bakuEl.clientWidth, h = bakuEl.clientHeight; if (!svg || !w || !h) return;
  const VW = 900, VH = VW * h / w, mob = VH > 900;
  // aşağıda qırmızı lövhə var: səhnəni ~lövhə hündürlüyü qədər yuxarı qaldır ki dəniz və fincanlar görünsün
  // dəniz xətti (y=640) ekranın ~58%-də olsun: səhnə ortalanır, nə boş səma, nə lövhə altında qalma
  const lift = Math.max((plaque.offsetHeight || 150) * VW / w, 640 + .42 * VH - 900);
  svg.setAttribute('viewBox', mob ? `190 ${(900 + lift - VH).toFixed(1)} ${VW} ${VH.toFixed(1)}` : '0 0 1600 900');
  svg.classList.toggle('mob', mob);
};
bakuFit(); addEventListener('resize', bakuFit);

/* ───────── 3. MENYU: kitab rəfi ───────── */
const HGT = [94, 82, 100, 86, 97, 78, 90, 85];
// cild: tünd parça rəngi + qızıl tisnenie; en dəyişkəndir ki, rəf canlı görünsün
const CLOTH = [['#7E1022', '#E9C27A'], ['#B98A10', '#2A1D10'], ['#0F5A34', '#E9C27A'], ['#4E7A2C', '#F1DFA8'], ['#A8431A', '#F1DFA8'], ['#5B4A86', '#E9C27A'], ['#2B1C14', '#E2A86B'], ['#14306E', '#E9C27A']];
const WID = [76, 62, 84, 66, 72, 60, 80, 68];
const shelf = $('#shelf'), cover = $('#cover'), panel = $('#panel');
shelf.insertAdjacentHTML('beforeend', '<span class="bookend" aria-hidden="true">B</span>');
BC.menu.forEach(([name, items], i) => shelf.insertAdjacentHTML('beforeend', `<button role="tab" id="t${i}" aria-controls="panel" style="--c:${CLOTH[i][0]};--g:${CLOTH[i][1]};--h:${HGT[i]}%;--w:clamp(${WID[i] * .7}px,${(WID[i] / 14).toFixed(2)}vw,${WID[i] * 1.12}px)"><span class="sp-n">0${i + 1}</span><i class="sp-o"></i><span class="sp-t">${name}</span><i class="sp-o"></i><span class="sp-k">${items.length}</span></button>`));
shelf.insertAdjacentHTML('beforeend', '<span class="bookend r" aria-hidden="true">C</span><span class="prop-gap" aria-hidden="true"></span><img class="prop prop-raf" src="assets/img/raf-balli.webp" alt="" loading="lazy" decoding="async"><img class="prop prop-cup" src="assets/img/cup-whole.webp" alt="" loading="lazy" decoding="async">');
const tb = $$('button', shelf);
let book = -1;
const pick = (i, focus) => {
  if (i === book) return; book = i;
  tb.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
  panel.setAttribute('aria-labelledby', 't' + i);
  const [name, items] = BC.menu[i];
  cover.style.setProperty('--c', CLOTH[i][0]); cover.style.setProperty('--g', CLOTH[i][1]);
  cover.innerHTML = `<span class="cv-n">Cild 0${i + 1} · 0${BC.menu.length}</span><span class="cv-seal">B&amp;C</span><b>${name}</b><span class="cv-rule">◆</span><span class="cv-k">${items.length} ad · Crescent Mall</span>`;
  panel.innerHTML = '<ul>' + items.map(([n, d, c, im], j) => `<li class="${im ? 'pic' : BC.foto[n] ? 'tap pic ph' : 'tap'}">${im ? `<img src="assets/img/kofe-${im}.webp" alt="" loading="lazy" decoding="async" draggable="false">` : BC.foto[n] ? `<img src="assets/img/menu/${BC.foto[n]}.webp" alt="" loading="lazy" decoding="async" draggable="false">` : ''}<button type="button" class="pic-b" data-k="${j}" aria-label="${n}: ətraflı"></button><b>${n}</b><span>${d}</span><em>${c} <i>₼</i></em></li>`).join('') + '</ul>';
  if (focus) tb[i].focus();
  if (shelf.scrollWidth > shelf.clientWidth + 2) shelf.scrollTo({ left: tb[i].offsetLeft - 18, behavior: still ? 'auto' : 'smooth' });
  if (!still) {
    gsap.fromTo(cover, { rotateY: -96, opacity: .2 }, { rotateY: 0, opacity: 1, duration: .85, ease: 'power3.out' });
    gsap.from(panel.querySelectorAll('li'), { x: 28, opacity: 0, duration: .45, stagger: .03, delay: .12, ease: 'power3.out', clearProps: 'all' });
  }
  ScrollTrigger.refresh();
};
tb.forEach((b, i) => b.addEventListener('click', () => pick(i)));
// 3D kitab: siçanın yerinə görə dönmə bucağı
if (matchMedia('(hover:hover)').matches && !still) tb.forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; b.style.setProperty('--hy', (38 + x * 24).toFixed(1) + 'deg'); });
  b.addEventListener('pointerleave', () => b.style.removeProperty('--hy'));
});
shelf.addEventListener('keydown', e => {
  const i = tb.indexOf(document.activeElement), s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (s && i >= 0) { e.preventDefault(); pick((i + s + tb.length) % tb.length, true); }
});

/* ───────── Kofe kartı: maye axını ilə açılan pəncərə ───────── */
const cof = $('#cof'), cofArt = $('#cofArt'), cofImg = $('#cofImg'), cofEmo = $('#cofEmo'), cofGo = $('#cofGo');
// dialoq açılanda: klaviaturada düyməyə fokus, toxunuşda dialoqun özünə; hər iki halda kart yuxarıdan (şəkildən) başlayır
const KBD = matchMedia('(hover:hover) and (pointer:fine)');
$$('dialog.ask').forEach(d => { d.tabIndex = -1; });
const dlgTop = (dlg, el) => {
  (KBD.matches && el ? el : dlg).focus({ preventScroll: true });
  dlg.scrollTop = 0; requestAnimationFrame(() => { dlg.scrollTop = 0; requestAnimationFrame(() => { dlg.scrollTop = 0; }); });
};
const cofL = null;   // liquid yalnız hero fincanda və Bakıdadır
let cofItem = null, cofNav = null;
// isti → buxar, buzlu → buz kubikləri
const mood = t => { cofArt.dataset.t = /^Buzlu/.test(t) ? 'ice' : /İsti/.test(t) ? 'hot' : ''; };
panel.addEventListener('click', e => { const b = e.target.closest('.pic-b'); if (b) openCof(BC.menu[book][1], +b.dataset.k); });
// items: [ad, tərkib, qiymət, şəkil] siyahısı, k: indeks
const openCof = (items, k) => {
  cofNav = [items, k]; $('#cofPos').textContent = `${String(k + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  if (!items[k][3]) return food(items, k);
  const b = { dataset: { k } };
  const [n, d, c, im] = items[k], [ml, mg, temp, cup, pw, milk, sw, liq, foam, about] = BC.kofe[im];
  cofItem = [n, c, im];
  cofArt.style.setProperty('--liq', liq); cofArt.style.setProperty('--foam', foam);
  cofEmo.hidden = true; cofImg.hidden = false; cofArt.classList.remove('photo'); mood(temp);
  cofImg.src = `assets/img/kofe-${im}.webp`; cofImg.alt = n;
  $('#cofK').textContent = `Kofe · ${String(+b.dataset.k + 1).padStart(2, '0')} / ${items.length}`;
  $('#cofT').textContent = n; $('#cofD').textContent = about;
  $('#cofS').innerHTML = [['Həcm', `~${ml} ml`], ['Kofein', `~${mg} mq`], ['Necə', temp], ['Qab', cup]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('#cofP').innerHTML = [['Güc', pw], ['Süd', milk], ['Şirinlik', sw]].map(([k, v]) => `<div><span>${k}</span><i role="img" aria-label="${k}: 5-dən ${v}"><b style="--v:${v / 5}"></b></i></div>`).join('');
  $('#cofI').innerHTML = d.replace(/ikiqat espresso [\d.]+ ₼/, 'espresso').split(/,\s*/).map(x => `<li>${x}</li>`).join('');
  roll($('#cofSum'), c + ' ₼');
  cofGo.textContent = im === 'raf' ? 'Dadını seç' : 'Masaya əlavə et';
  if (!cof.open) cof.showModal();
  pour(); dlgTop(cof, cofGo);
};
// kofe olmayan ad: kkal, porsiya, protein və qrupun göstəriciləri
const food = (items, k) => {
  const [n, d, c] = items[k], cat = BC.menu.find(([, l]) => l === items)?.[0] ?? BC.menu[book][0];
  const [bars, liq, foam, about] = BC.qrup[cat] || BC.qrup['Şefdən yeni'];
  const [kc, size, pr, temp, v1, v2, v3, emo] = BC.qida[n] || [0, '—', 0, '—', 0, 0, 0, '🍽️'];
  cofItem = [n, c, null];
  cofArt.style.setProperty('--liq', liq); cofArt.style.setProperty('--foam', foam);
  const ph = BC.foto[n];
  mood(temp); cofImg.hidden = !ph; cofEmo.hidden = !!ph; cofEmo.textContent = emo; cofArt.classList.toggle('photo', !!ph);
  if (ph) { cofImg.src = `assets/img/menu/${ph}.webp`; cofImg.alt = n; }
  $('#cofK').textContent = `${cat} · ${String(k + 1).padStart(2, '0')} / ${items.length}`;
  $('#cofT').textContent = n; $('#cofD').textContent = about;
  $('#cofS').innerHTML = [['Kalori', `<span data-n="${kc}">${kc}</span> kkal`], ['Porsiya', size], ['Protein', `~${pr} q`], ['Necə', temp]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('');
  $('#cofP').innerHTML = bars.map((t, i) => [t, [v1, v2, v3][i]]).map(([t, v]) => `<div><span>${t}</span><i role="img" aria-label="${t}: 5-dən ${v}"><b style="--v:${v / 5}"></b></i></div>`).join('');
  $('#cofI').innerHTML = d.split(/,\s*/).map(x => `<li>${x}</li>`).join('');
  roll($('#cofSum'), c + ' ₼');
  cofGo.textContent = 'Masa ayırt';
  if (!cof.open) cof.showModal(); pour(); dlgTop(cof, cofGo);
};
const pour = () => {
  const bars = $$('#cofP b'), info = $$('.cof-f > *:not(form)'), hero = cofImg.hidden ? cofEmo : cofImg, cnt = $('#cofS [data-n]');
  // buxar fincanın ağzından qalxsın: hero-nun yuxarı hissəsinə bağla
  requestAnimationFrame(() => { const H = hero.offsetHeight; if (H) cofArt.style.setProperty('--st', Math.max(0, hero.offsetTop + H * (hero === cofImg ? .3 : .1) - 220) + 'px'); });
  if (still) { gsap.set(bars, { scaleX: i => +bars[i].style.getPropertyValue('--v') }); return; }
  const r = cofImg.getBoundingClientRect();
  if (cofL) { cofL.f.setAttribute('width', r.width || 400); cofL.f.setAttribute('height', r.height || 500); }
  gsap.killTweensOf([...cofArt.children, ...bars, ...info]);
  if (cnt) { const o = { v: 0 }; gsap.to(o, { v: +cnt.dataset.n, duration: 1.4, delay: .7, ease: 'power2.out', onUpdate: () => { cnt.textContent = Math.round(o.v); } }); }
  gsap.timeline()
    .set('.cof-stream', { scaleY: 0, scaleX: 1, transformOrigin: '50% 0', opacity: 1 })
    .set('.cof-wave', { y: 0, yPercent: 100 })
    .set('.cof-bub', { opacity: 0 })
    .set(hero, { y: 70, opacity: 0, scale: .92 })
    .set(bars, { scaleX: 0 })
    .to('.cof-stream', { scaleY: 1, duration: .42, ease: 'power2.in' })
    .to('.cof-wave.w2', { yPercent: 0, duration: 1.5, ease: 'power3.out' }, .3)
    .to('.cof-wave.w1', { yPercent: 0, duration: 1.4, ease: 'power3.out' }, .38)
    .to('.cof-bub', { opacity: 1, duration: .6 }, .6)
    .to('.cof-stream', { scaleX: 0, opacity: 0, duration: .45, ease: 'power2.in' }, 1.05)
    .to(hero, { y: 0, opacity: 1, scale: 1, duration: 1, ease: 'back.out(1.6)', onStart: () => ripple(cofL, .8) }, .75)
    .from(info, { x: 26, opacity: 0, duration: .5, stagger: .045, ease: 'power3.out', clearProps: 'transform,opacity' }, .2)
    .to(bars, { scaleX: i => +bars[i].style.getPropertyValue('--v'), duration: 1.1, stagger: .12, ease: 'elastic.out(1,.6)' }, .9);
};
cof.addEventListener('click', e => { if (e.target === cof) cof.close(); });
// kartlar arasında keçid: ← → düymələri və ox klavişləri
const cofStep = d => {
  if (!cofNav) return; const [items, k] = cofNav, n = (k + d + items.length) % items.length;
  cofNav = [items, n];   // ard-arda tez kliklər itməsin: hədəf indeksi dərhal yenilə
  if (still) return openCof(items, n);
  gsap.killTweensOf('.cof-f');
  gsap.to('.cof-f', { x: -d * 40, opacity: 0, duration: .18, ease: 'power2.in', onComplete: () => { openCof(items, n); gsap.fromTo('.cof-f', { x: d * 40, opacity: 0 }, { x: 0, opacity: 1, duration: .35, ease: 'power3.out', clearProps: 'transform,opacity' }); } });
};
$('#cofPrev').addEventListener('click', () => cofStep(-1));
$('#cofNext').addEventListener('click', () => cofStep(1));
cof.addEventListener('keydown', e => { if (e.target.closest('select,input')) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); cofStep(d); } });
cofGo.addEventListener('click', () => {
  const [n, c, im] = cofItem; cof.close();
  if (!im) return goTo($('#masa'));
  if (im === 'raf') return goTo($('#raf'));
  const sel = $('#fCoffee'); sel.querySelector('[data-cof]')?.remove();
  let o = [...sel.options].find(x => x.value === n);
  if (!o) { o = new Option(`${n} ${c}`, n); o.dataset.cof = ''; o.dataset.price = c; sel.add(o); }
  o.selected = true; recalc(); goTo($('#masa'));
});

/* ───────── 4. RAF: vallar divarı ───────── */
const SIDE = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'];
const RAFIMG = ['bananli', 'vanilli', 'balli', 'sokoladli', 'edviyyatli', 'saftali', 'findiqli', 'zencefil'];
const ink = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return (r * .299 + g * .587 + b * .114) > 150 ? '#17110E' : '#F5EDE0'; };
$('#hang').innerHTML = BC.raf.map(([n, c, l, note], i) => `<button type="button" class="rec" data-raf="${i}" style="--c:${c};--l:${l};--t:${ink(c)}" aria-label="${n} raf, 7.90 ₼: rafını yığ"><span class="vinyl" aria-hidden="true"></span><span class="sleeve" aria-hidden="true"><i class="sl-art"></i><img class="sl-img" src="assets/img/raf-${RAFIMG[i]}.webp" alt="" loading="lazy" decoding="async" draggable="false"><span class="sl-top"><span>${SIDE[i]}</span><span>Raf · 7.90 ₼</span></span><b>${n}${note ? `<em>${note}</em>` : ''}</b></span></button>`).join('');
const ask = $('#ask'), askF = $('#askF'), aMilk = $('#aMilk'), aShot = $('#aShot'), aSum = $('#aSum'); let raf;
const sum = () => { const v = 7.9 + +aMilk.value + (aShot.checked ? 2 : 0); roll(aSum, v.toFixed(2) + ' ₼'); return v; };
/* hər rafın öz mini melodiyası: Web Audio ilə sintez edilir, fayl yoxdur.
   [alət, temp (bpm), notlar: [midi, vuruş] (0 = pauza)] */
const TUNE = [
  ['marimba', 132, [[72, .5], [76, .5], [79, .5], [76, .5], [77, .5], [81, .5], [79, 1], [0, .5], [84, .5], [83, .5], [79, .5], [76, 1.5]]],   // bananlı: oynaq
  ['box', 84, [[84, 1], [79, .5], [76, .5], [81, 1], [77, 1], [79, .5], [76, .5], [72, 2]]],                                                // vanilli: musiqi qutusu
  ['keys', 96, [[65, .5], [69, .5], [72, .5], [76, 1.5], [74, .5], [72, .5], [69, 1], [67, .5], [65, 2]]],                                    // ballı: isti caz
  ['keys', 80, [[62, .75], [65, .25], [69, .5], [72, 1], [70, .5], [69, .5], [65, .5], [64, .5], [62, 2]]],                                    // şokoladlı: dərin minor
  ['pluck', 120, [[62, .5], [63, .5], [66, .5], [67, .5], [69, 1], [67, .5], [66, .5], [63, .5], [66, .5], [62, 2]]],                          // ədviyyatlı: şərq (hicaz)
  ['box', 100, [[67, .5], [71, .5], [74, .5], [78, .5], [79, 1], [78, .5], [74, .5], [76, 1], [71, 2]]],                                      // şaftalı-bənövşə: xəyalpərəst
  ['pluck', 140, [[67, .5], [71, .5], [74, .5], [71, .5], [72, .5], [76, .5], [74, 1], [71, .5], [67, .5], [62, .5], [67, 1.5]]],             // fındıqlı: pizzikato
  ['marimba', 116, [[69, .5], [72, .5], [74, .5], [76, .5], [79, 1], [76, .5], [74, .5], [72, .5], [69, .5], [76, 1], [81, 1.5]]]            // zəncəfil: kalimba
];
let aud, stopTune = () => {};
const playTune = i => {
  stopTune();
  aud = aud || new (window.AudioContext || window.webkitAudioContext)();
  if (aud.state === 'suspended') aud.resume();
  const [inst, bpm, notes] = TUNE[i], beat = 60 / bpm, t0 = aud.currentTime + .05;
  const out = aud.createGain(); out.gain.value = .22;
  const lp = aud.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
  const dl = aud.createDelay(); dl.delayTime.value = beat * .75; const fb = aud.createGain(); fb.gain.value = .28;
  lp.connect(out); lp.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(out); out.connect(aud.destination);
  // val cızıltısı
  const nb = aud.createBuffer(1, aud.sampleRate * 2, aud.sampleRate), nd = nb.getChannelData(0);
  for (let k = 0; k < nd.length; k++) nd[k] = Math.random() < .0012 ? (Math.random() * 2 - 1) : (Math.random() * 2 - 1) * .012;
  const nz = aud.createBufferSource(); nz.buffer = nb; nz.loop = true; const ng = aud.createGain(); ng.gain.value = .5;
  nz.connect(ng); ng.connect(out); nz.start(t0);
  const voice = (t, f, d) => {
    const g = aud.createGain(), o = aud.createOscillator(); g.connect(lp); o.connect(g);
    o.frequency.value = f; let rel = d;
    if (inst === 'marimba') { o.type = 'sine'; rel = .45; const o2 = aud.createOscillator(); o2.frequency.value = f * 4; const g2 = aud.createGain(); g2.gain.setValueAtTime(.25, t); g2.gain.exponentialRampToValueAtTime(.001, t + .08); o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + .1); }
    else if (inst === 'box') { o.type = 'sine'; rel = 1.2; const o2 = aud.createOscillator(); o2.frequency.value = f * 2.01; const g2 = aud.createGain(); g2.gain.value = .3; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + rel); }
    else if (inst === 'keys') { o.type = 'triangle'; rel = Math.max(d * 1.4, .6); const o2 = aud.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 1.003; o2.connect(g); o2.start(t); o2.stop(t + rel); }
    else { o.type = 'sawtooth'; rel = .35; const f2 = aud.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(f * 6, t); f2.frequency.exponentialRampToValueAtTime(f * 1.2, t + .25); o.disconnect(); o.connect(f2); f2.connect(g); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(inst === 'pluck' ? .5 : .7, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + rel);
    o.start(t); o.stop(t + rel + .05);
  };
  let t = t0;
  notes.forEach(([m, b]) => { if (m) voice(t, 440 * 2 ** ((m - 69) / 12), b * beat); t += b * beat; });
  const end = t + 1.6;
  ng.gain.setValueAtTime(.5, end - 1); ng.gain.linearRampToValueAtTime(0, end);
  out.gain.setValueAtTime(.22, end - .3); out.gain.linearRampToValueAtTime(0, end);
  nz.stop(end);
  ask.classList.add('tuning');
  const timer = setTimeout(() => stopTune(), (end - aud.currentTime) * 1000);
  stopTune = () => {
    clearTimeout(timer); ask.classList.remove('tuning');
    const n = aud.currentTime; out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n); out.gain.linearRampToValueAtTime(0, n + .25);
    setTimeout(() => out.disconnect(), 300); stopTune = () => {};
  };
};
$('#hang').addEventListener('click', e => {
  const rec = e.target.closest('.rec'); if (!rec) return;
  playTune(+rec.dataset.raf);
  raf = BC.raf[rec.dataset.raf];
  $('#askArt').innerHTML = `<img src="assets/img/raf-${RAFIMG[rec.dataset.raf]}.webp" alt="${raf[0]} raf"><span class="tune" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`; $('#askArt').style.cssText = rec.style.cssText;
  $('#askT').textContent = raf[0] + ' raf';
  aMilk.selectedIndex = 0; aShot.checked = false; askF.elements.temp.value = 'isti'; sum();
  ask.showModal();
  dlgTop(ask, askF.querySelector('input[name=temp]:checked'));
});
ask.addEventListener('click', e => { if (e.target === ask) ask.close(); });
ask.addEventListener('close', () => stopTune());
askF.addEventListener('change', sum);
askF.addEventListener('submit', e => {
  e.preventDefault();
  const total = sum(), temp = askF.elements.temp.value, milk = aMilk.selectedIndex ? ', ' + aMilk.selectedOptions[0].text.split(',')[0].toLowerCase() : '';
  const name = `${temp === 'buzlu' ? 'Buzlu ' + raf[0].toLowerCase() : raf[0]} raf`;
  const sel = $('#fCoffee'); sel.querySelector('[data-raf]')?.remove();
  const o = new Option(`${name} ${total.toFixed(2)}`, `${name}${milk}${aShot.checked ? ', əlavə shot' : ''}`);
  o.dataset.raf = ''; o.dataset.price = total; sel.add(o); o.selected = true; recalc();
  ask.close(); goTo($('#masa'));
});

/* ───────── 5. MASA: çek ───────── */
const baku = () => new Date(Date.now() + 4 * 36e5);       // Bakı UTC+4, getUTC* ilə oxunur
const M = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const W = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'];
const fD = $('#fDate'), fT = $('#fTime'), fN = $('#fN'), fC = $('#fCoffee'), rcSum = $('#rcSum'), form = $('#form');
for (let i = 0; i < 30; i++) {
  const d = new Date(baku().getTime() + i * 864e5), s = `${d.getUTCDate()} ${M[d.getUTCMonth()]}`;
  fD.add(new Option(i === 0 ? 'Bu gün' : i === 1 ? 'Sabah' : `${s}, ${W[d.getUTCDay()]}`, `${s} (${W[d.getUTCDay()]})`));
}
const fillTimes = () => {
  const now = baku(), min = fD.selectedIndex === 0 ? now.getUTCHours() * 60 + now.getUTCMinutes() + 60 : 0, keep = fT.value || '10:00';
  fT.length = 0;
  for (let t = 540; t <= 1320; t += 30) if (t >= min) { const s = `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; fT.add(new Option(s, s)); }
  if (!fT.length) { fD.remove(0); return fillTimes(); }
  const hit = [...fT.options].find(o => o.value === keep); if (hit) hit.selected = true;
};
fD.selectedIndex = 1; fillTimes(); fD.addEventListener('change', fillTimes);
const recalc = () => roll(rcSum, (+(fC.selectedOptions[0]?.dataset.price || 0) * +fN.value).toFixed(2) + ' ₼');
fC.addEventListener('change', recalc);
$$('.step button').forEach(b => b.addEventListener('click', () => { fN.value = clamp(+fN.value + +b.dataset.d, 1, 20); recalc(); }));
$('#rcNo').value = '#' + String(baku().getUTCDate()).padStart(2, '0') + String(Date.now() / 1e3 % 1e3 | 0).padStart(3, '0');
$('#barcode').innerHTML = (() => { let x = 0, s = ''; while (x < 296) { const w = 1 + (rnd() * 4 | 0); if (rnd() > .35) s += `<rect x="${x}" width="${w}" height="50"/>`; x += w + 1 + (rnd() * 2 | 0); } return s; })();
$('#fName').addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); $('#err').textContent = ''; $('#err').classList.remove('ok'); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const n = $('#fName'), name = n.value.trim();
  if (!name) { $('#err').classList.remove('ok'); n.setAttribute('aria-invalid', 'true'); $('#err').textContent = 'Masanı kimin adına yazaq? Adınızı əlavə edin.'; n.classList.remove('nudge'); void n.offsetWidth; n.classList.add('nudge'); n.focus(); return; }
  form.classList.remove('stamped'); void form.offsetWidth; form.classList.add('stamped');
  // çek sifarişi öz dilində geri oxuyur: ad, nəfər, vaxt, yer, kofe
  const seat = $('#fSeat').value, cof = fC.value, err = $('#err');
  const date = fD.selectedOptions[0].text.replace(/,.*/, '');
  err.textContent = `${name}, ${fN.value} nəfər · ${date}, ${fT.value}${seat === 'Fərqi yoxdur' ? '' : ', ' + seat.toLowerCase()}.${cof ? ` ${fN.value} ${cof} masada gözləyəcək.` : ''} Nümunədir: masa ayrılmadı, kafeyə heç nə getmədi.`;
  err.classList.add('ok');
  if (!still) err.animate([{ opacity: 0, transform: 'translateY(-3px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
});
// çek printerdən çıxır
if (!still) gsap.fromTo(form, { clipPath: 'inset(0 0 100% 0)', y: -40 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.8, ease: 'steps(22)', clearProps: 'clipPath',
  scrollTrigger: { trigger: '#masa', start: 'top 55%' } });

/* Açıq / bağlı */
{ const h = baku().getUTCHours(), el = $$('[data-open]');
  const t = h >= 9 && h < 23 ? 'İndi açıqdır, 23:00-dək' : 'İndi bağlıdır, 9:00-da açılır';
  el.forEach(e => e.textContent = t); }

/* Footer: kursora görə əyilən tor (warped grid) */
const gcv = $('#gridCv'), gx = gcv.getContext('2d'), foot = $('#unvan');
const FG = { on: false, w: 0, h: 0, dpr: 1 }, fm = { x: .5, y: .5, tx: .5, ty: .5, has: false };
const sizeGrid = () => { const dpr = Math.min(devicePixelRatio || 1, 2); FG.w = foot.clientWidth; FG.h = foot.clientHeight; FG.dpr = dpr; gcv.width = FG.w * dpr; gcv.height = FG.h * dpr; };
new IntersectionObserver(([e]) => { FG.on = e.isIntersecting; if (FG.on) sizeGrid(); }).observe(foot);
foot.addEventListener('pointermove', e => { const r = foot.getBoundingClientRect(); fm.tx = (e.clientX - r.left) / r.width; fm.ty = (e.clientY - r.top) / r.height; fm.has = true; }, { passive: true });
foot.addEventListener('pointerleave', () => { fm.has = false; });
gsap.ticker.add(() => {
  if (!FG.on) return;
  const now = performance.now(), { w, h, dpr } = FG;
  if (!fm.has) { fm.tx = still ? .5 : .5 + Math.sin(now * .0004) * .32; fm.ty = still ? .42 : .42 + Math.cos(now * .0005) * .22; }
  fm.x += (fm.tx - fm.x) * .08; fm.y += (fm.ty - fm.y) * .08;
  const mx = fm.x * w, my = fm.y * h, sg = Math.min(w, h) * .3, gs = 46;
  const warp = (x, y) => { const dx = x - mx, dy = y - my, f = Math.exp(-(dx * dx + dy * dy) / (sg * sg)); return [x + dx * f * .6, y + dy * f * .6, f]; };
  gx.setTransform(dpr, 0, 0, dpr, 0, 0); gx.clearRect(0, 0, w, h);
  gx.lineWidth = 1; gx.strokeStyle = 'rgba(245,237,224,.15)'; gx.beginPath();
  for (let y = 0; y <= h + gs; y += gs) for (let x = 0; x <= w + 12; x += 12) { const [a, b] = warp(x, y); x ? gx.lineTo(a, b) : gx.moveTo(a, b); }
  for (let x = 0; x <= w + gs; x += gs) for (let y = 0; y <= h + 12; y += 12) { const [a, b] = warp(x, y); y ? gx.lineTo(a, b) : gx.moveTo(a, b); }
  gx.stroke();
  gx.fillStyle = '#E2A86B'; gx.beginPath();
  for (let y = 0; y <= h + gs; y += gs) for (let x = 0; x <= w + gs; x += gs) { const [a, b, f] = warp(x, y); if (f > .04) { const r = .8 + f * 3.4; gx.moveTo(a + r, b); gx.arc(a, b, r, 0, 6.2832); } }
  gx.fill();
});
addEventListener('resize', () => { sample(); if (FG.on) sizeGrid(); ScrollTrigger.refresh(); });

/* ───────── KOFE DİVARI: grid collage ─────────
   Polaroid kartlar mərkəzdə səpələnmiş yığın kimi başlayır, scroll ilə 4×3 şəbəkəyə oturur. */
const KOFE = BC.menu.find(([n]) => n === 'Kofe')[1].filter(x => x[3]);
const kGrid = $('#kolajGrid'), kSec = $('#kolaj');
kGrid.innerHTML = KOFE.map(([n, , c, im], i) => `<button type="button" class="pol" data-k="${i}" style="--liq:${BC.kofe[im][7]};--foam:${BC.kofe[im][8]}" aria-label="${n}, ${c} ₼: ətraflı" data-cur="Bax"><span class="pol-ph"><img src="assets/img/kofe-${im}.webp" alt="" loading="lazy" decoding="async" draggable="false"></span><span class="pol-c"><b>${n}</b><em>${c} ₼</em></span></button>`).join('');
const pols = $$('.pol', kGrid);
const SC = pols.map(() => ({ x: rnd() - .5, y: rnd() - .5, r: (rnd() - .5) * 34, f: (rnd() - .5) * 4 }));
kGrid.addEventListener('click', e => { const p = e.target.closest('.pol'); if (p) openCof(KOFE, +p.dataset.k); });
track('.kolaj', p => {
  if (isM()) { pols.forEach(el => { el.style.transform = ''; }); return; }
  const gr = kGrid.getBoundingClientRect(), cx = gr.left + gr.width / 2, cy = gr.top + gr.height / 2;
  pols.forEach((el, i) => {
    const s = SC[i], e = io(clamp((p * 1.5 - .08 - i * .035) / .75));
    const ox = el.offsetLeft + el.offsetWidth / 2, oy = el.offsetTop + el.offsetHeight / 2;
    const dx = (gr.width / 2 - ox) + s.x * gr.width * .34, dy = (gr.height * .62 - oy) + s.y * gr.height * .26;
    el.style.transform = `translate3d(${(dx * (1 - e)).toFixed(1)}px,${(dy * (1 - e)).toFixed(1)}px,0) rotate(${(s.r * (1 - e) + s.f * e).toFixed(2)}deg) scale(${(.78 + .22 * e).toFixed(3)})`;
    el.style.zIndex = e < 1 ? String(20 - i) : '';
  });
});
// mobil: pinsiz, kartlar sıra ilə görünür
if (!still && isM()) pols.forEach((el, i) => gsap.from(el, { y: 40, opacity: 0, duration: .7, delay: (i % 2) * .08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));

/* ───────── ANATOMİYA: exploded view ─────────
   Bütöv fincan qatlara bölünür: hər qat öz gecikməsi ilə yuxarı/aşağı açılır, etiketlər xətt ilə çıxır, sonda yenidən yığılır. */
const XC = ART.cup, xSt = $('#expStage'), xN = $('#expN');
const XORD = ['saucer', 'front', 'esp', 'milk', 'foam', 'art'];
const XLAB = { art: ['Latte art', 'rozetta, əl ilə'], foam: ['Mikroköpük', '65 °C, ipək kimi'], milk: ['Süd', '150 ml buxarla'], esp: ['Espresso', '18 q · 25 san'], front: ['Fincan', '180 ml çini'], saucer: ['Nəlbəki', 'isti saxlayır'] };
xSt.innerHTML = `<div class="exp-w">${XC.wholeImg}</div>` + XORD.map((k, i) => `<div class="exp-p" style="z-index:${i + 1}">${XC.pieces[k].img}</div>`).join('') +
  XORD.map((k, i) => `<div class="exp-l${i % 2 ? ' lft' : ''}"><i></i><span><b>${XLAB[k][0]}</b><em>${XLAB[k][1]}</em></span></div>`).join('');
const xW = $('.exp-w', xSt), xP = $$('.exp-p', xSt), xL = $$('.exp-l', xSt);
const XS = XORD.map((k, i) => ({ ...XC.pieces[k], sw: (i % 2 ? -1 : 1) * (6 + i * 2), rx: 8 + i * 3 }));
const xClosed = [Math.min(...XS.map(p => p.y)), Math.max(...XS.map(p => p.y + p.h))];
let XG = {};
const xSize = () => {
  const W = xSt.clientWidth, H = xSt.clientHeight, span = XC.span[1] - XC.span[0];
  const u = Math.min(H / (span + 24), W / (140 + 230)), ox = (W - 140 * u) / 2, oy = (H - span * u) / 2 - XC.span[0] * u;
  const cShift = (XC.span[0] + XC.span[1]) / 2 - (xClosed[0] + xClosed[1]) / 2;   // bağlı fincan mərkəzdə
  XG = { u, ox, oy, cShift };
  xP.forEach((el, i) => { el.style.width = XS[i].w * u + 'px'; });
  xW.style.width = 140 * u + 'px';
};
const xDraw = p => {
  if (!XG.u) xSize();
  const { u, ox, oy, cShift } = XG;
  const q = seg(p, .1, .55) * (1 - seg(p, .8, .96));          // açılma 0..1
  const wo = 1 - seg(p, .03, .11) + seg(p, .92, .99);           // bütöv fincan
  xW.style.opacity = clamp(wo).toFixed(3);
  xW.style.transform = `translate3d(${ox}px,${oy + (cShift - 1) * u}px,0)`;
  let shown = 0;
  XS.forEach((s, i) => {
    const e = io(clamp((q - s.d) / .8)), y = lerp(s.y + cShift, s.ey, e), x = s.x + Math.sin(e * Math.PI) * s.sw;
    const el = xP[i];
    el.style.opacity = wo >= 1 ? 0 : 1;
    el.style.transform = `translate3d(${(ox + x * u).toFixed(1)}px,${(oy + y * u).toFixed(1)}px,0) rotateX(${(Math.sin(e * Math.PI) * s.rx).toFixed(2)}deg) rotate(${(Math.sin(e * Math.PI) * s.sw * .25).toFixed(2)}deg)`;
    const l = xL[i], lo = clamp((e - .8) / .2), lft = i % 2, ly = oy + (s.ey + (s.a ?? s.h / 2)) * u;
    // etiket səhnədən kənara çıxmasın (telefonda yan boşluq dardır)
    const lw = l.offsetWidth, W = xSt.clientWidth;
    let lx = lft ? ox + (s.x - 8) * u - lw : ox + (s.x + s.w + 8) * u;
    lx = Math.max(2, Math.min(lx, W - lw - 2));
    l.style.opacity = lo.toFixed(3);
    l.style.transform = `translate3d(${lx.toFixed(1)}px,calc(${ly.toFixed(1)}px - 50%),0)`;
    l.firstChild.style.transform = `scaleX(${lo.toFixed(3)})`;
    if (lo > .5) shown++;
  });
  xN.textContent = String(shown).padStart(2, '0');
};
addEventListener('resize', () => { XG = {}; xDraw(xT.p); });
const xT = still ? (xDraw(.6), { p: .6 }) : track('.exp', xDraw, .6);
$$('img', xSt).forEach(im => im.complete || im.addEventListener('load', () => { XG = {}; xDraw(xT.p); }, { once: true }));

/* ───────── SPİRAL: spiral gallery ─────────
   20 içki şaquli spiral (helix) üzərində: scroll spiralı fırladır və yuxarı aparır, sürət əlavə fırlanma verir. */
const SPI = [...KOFE.map(([n, , c, im], i) => ({ n, src: `kofe-${im}`, liq: BC.kofe[im][7], foam: BC.kofe[im][8], go: () => openCof(KOFE, i) })),
  ...BC.raf.map(([n, c, l], i) => ({ n: n + ' raf', src: `raf-${RAFIMG[i]}`, liq: l, foam: '#FBF3E6', go: () => $(`#hang .rec[data-raf="${i}"]`).click() }))];
const ring = $('#spiRing');
ring.innerHTML = SPI.map((s, i) => `<button type="button" class="spi-c" data-i="${i}" style="--liq:${s.liq};--foam:${s.foam}" data-cur="Bax" aria-label="${s.n}: ətraflı"><span class="ph"><img src="assets/img/${s.src}.webp" alt="" loading="lazy" decoding="async" draggable="false"></span><b>${s.n}</b></button>`).join('');
const spC = $$('.spi-c', ring);
ring.addEventListener('click', e => { const c = e.target.closest('.spi-c'); if (c) SPI[c.dataset.i].go(); });
let spP = 0, spV = 0;
const spDraw = () => {
  const W = ring.clientWidth, H = ring.clientHeight, R = Math.min(W * .36, 520), gap = H * .095, N = SPI.length, step = .62;
  spC.forEach((el, i) => {
    const t = i - spP * (N - 1), a = t * step + spV, y = t * gap, c = Math.cos(a), fade = clamp(1.25 - Math.abs(y) / (H * .55));
    el.style.transform = `translate3d(${(Math.sin(a) * R).toFixed(1)}px,${y.toFixed(1)}px,${(c * R - R).toFixed(1)}px) rotateY(${(a * 57.3).toFixed(2)}deg)`;
    el.style.opacity = (fade * Math.max(.08, ((c + 1) / 2) ** 1.6)).toFixed(3);
    el.style.zIndex = Math.round(c * 100) + 100;
    el.style.pointerEvents = c > .2 && fade > .3 ? '' : 'none';
    el.tabIndex = c > .2 && fade > .3 ? 0 : -1;
  });
};
track('.spi', p => { spP = p; spDraw(); }, .8);
if (!still && lenis) {
  let vel = 0;
  lenis.on('scroll', e => { vel = e.velocity; });
  const recs = $('#hang'), skew = gsap.quickTo(recs, 'skewY', { duration: .5, ease: 'power3.out' });
  gsap.ticker.add(() => {
    const target = clamp(vel * .012, -1.2, 1.2);          // scroll sürəti → əlavə fırlanma
    spV = lerp(spV, target, .06);
    if (Math.abs(spV) > .001 && ring.getBoundingClientRect().bottom > 0 && ring.getBoundingClientRect().top < innerHeight) spDraw();
    skew(clamp(vel * .08, -4, 4));
    vel *= .9;
  });
}

/* ───────── ASCII FİNCAN (footer) ─────────
   Real foto simvollara çevrilir; görünəndə simvollar "həll olur", kursor yaxınlaşanda qarışır. */
const acv = $('#asciiCv'), actx = acv.getContext('2d');
const RAMP = ' .·:-=+*%#&@', AGLY = 'B&C₼01%#*+=';
const AC = { cells: [], cols: 0, rows: 0, cw: 0, ch: 0, t0: 0, on: false, m: { x: -1e4, y: -1e4 } };
const aBuild = () => {
  const im = new Image(); im.src = 'assets/img/cup-whole.webp';
  im.decode().then(() => {
    const cols = isM() ? 64 : 104, ar = im.naturalHeight / im.naturalWidth, rows = Math.round(cols * ar * .5);
    const oc = document.createElement('canvas'); oc.width = cols; oc.height = rows;
    const o = oc.getContext('2d'); o.drawImage(im, 0, 0, cols, rows);
    const d = o.getImageData(0, 0, cols, rows).data, dpr = Math.min(devicePixelRatio || 1, 2);
    const W = acv.clientWidth, cw = W / cols, ch = cw * 2;
    acv.width = W * dpr; acv.height = rows * ch * dpr; acv.style.height = rows * ch + 'px';
    actx.setTransform(dpr, 0, 0, dpr, 0, 0);
    actx.font = `600 ${(ch * .92).toFixed(1)}px ui-monospace,Menlo,Consolas,monospace`; actx.textAlign = 'center'; actx.textBaseline = 'middle';
    AC.cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const k = (y * cols + x) * 4, a = d[k + 3] / 255; if (a < .2) continue;
      const r = d[k], g = d[k + 1], b = d[k + 2], L = (r * .299 + g * .587 + b * .114) / 255;
      const ch_ = RAMP[Math.min(RAMP.length - 1, Math.round(L * (RAMP.length - 1)))]; if (ch_ === ' ') continue;
      const dx = x / cols - .5, dy = y / rows - .5;
      AC.cells.push({ x: (x + .5) * cw, y: (y + .5) * ch, c: ch_, col: `rgb(${r},${g},${b})`, del: Math.hypot(dx, dy) * 1.1 + Math.random() * .25 });
    }
    Object.assign(AC, { cols, rows, cw, ch });
    aDraw(performance.now());
  }).catch(() => {});
};
const aDraw = now => {
  const k = still ? 9 : (now - AC.t0) / 1400, { m } = AC, R = AC.cw * 7;
  actx.clearRect(0, 0, acv.width, acv.height);
  for (const c of AC.cells) {
    const e = AC.on || still ? k - c.del : -1; if (e < 0) continue;
    const near = Math.hypot(c.x - m.x, c.y - m.y) < R * (.7 + Math.random() * .3);
    const settled = e > .35;
    actx.fillStyle = near ? '#C8102E' : settled ? c.col : '#E2A86B';
    actx.fillText(near || !settled ? AGLY[(Math.random() * AGLY.length) | 0] : c.c, c.x, c.y);
  }
};
aBuild();
let aRs; addEventListener('resize', () => { clearTimeout(aRs); aRs = setTimeout(aBuild, 200); });
if (!still) {
  let aVis = false;
  new IntersectionObserver(([en]) => { const was = aVis; aVis = en.isIntersecting;
    if (aVis && !was) {   // hər görünəndə: simvollar yenidən dağılıb yığılır
      for (const c of AC.cells) c.del = Math.hypot(c.x / acv.clientWidth - .5, c.y / (AC.rows * AC.ch || 1) - .5) * 1.1 + Math.random() * .25;
      AC.on = true; AC.t0 = performance.now();
    } }).observe(acv);
  acv.addEventListener('pointermove', e => { const r = acv.getBoundingClientRect(); AC.m.x = e.clientX - r.left; AC.m.y = e.clientY - r.top; });
  acv.addEventListener('pointerleave', () => { AC.m.x = AC.m.y = -1e4; });
  let aLast = 0;
  gsap.ticker.add(() => { const n = performance.now(); if (aVis && n - aLast > 45) { aLast = n; aDraw(n); } });   // ~22 kadr: ASCII titrəməsi üçün kifayət
}

/* ───────── RİFT: masa bölməsi cırılaraq açılır ───────── */
const masaEl = $('#masa'), riftL = $('#riftLine polyline');
const JAG = Array.from({ length: 29 }, (_, i) => i % 2 ? .35 + rnd() * .65 : rnd() * .25);
const rift = q => {
  const w = masaEl.clientWidth, A = Math.min(220, masaEl.clientHeight * .25), off = (1 - q) * A;
  const pts = JAG.map((j, i) => [i / (JAG.length - 1) * 100, off * (.4 + j * .9)]);
  masaEl.style.clipPath = q >= 1 ? 'none' : `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(1)}px`).join(',')},100% 100%,0 100%)`;
  riftL.setAttribute('points', pts.map(([x, y]) => `${(x / 100 * w).toFixed(1)},${y.toFixed(1)}`).join(' '));
  riftL.parentNode.style.opacity = q >= 1 ? 0 : (1 - q).toFixed(3);
};
if (still) rift(1);
else { rift(0); gsap.to({ q: 0 }, { q: 1, ease: 'none', onUpdate() { rift(this.targets()[0].q); }, scrollTrigger: { trigger: masaEl, start: 'top 95%', end: 'top 25%', scrub: .5 } }); }

/* ───────── HƏRF QARIŞDIRMA (scramble) ───────── */
const GLY = 'ABCÇDEƏFGĞHXIİJKQLMNOÖPRSŞTUÜVYZ', GLYl = 'abcçdeəfgğhxıijkqlmnoöprsştuüvyz', GLYd = '0123456789';
// hərfin öz növündən (böyük/kiçik/rəqəm) seç: en dəyişmir, sətir qırılmır, mətn üst-üstə minmir
const glyFor = ch => { const set = /\d/.test(ch) ? GLYd : ch !== ch.toLowerCase() ? GLY : ch !== ch.toUpperCase() ? GLYl : null; return set ? set[(Math.random() * set.length) | 0] : ch; };
const scramble = (el, dur = 900) => {
  if (still) return;
  const nodes = [], walk = n => n.childNodes.forEach(c => c.nodeType === 3 ? nodes.push([c, c.textContent]) : walk(c));
  if (!el._orig) { walk(el); el._orig = nodes; }
  const list = el._orig, total = list.reduce((s, [, t]) => s + t.length, 0), t0 = performance.now();
  cancelAnimationFrame(el._raf);
  // əvvəlki qarışdırma yarımçıq qalıbsa mətni bərpa et, sonra ölçünü kilidlə
  list.forEach(([node, text]) => { node.textContent = text; });
  el.style.minHeight = el.offsetHeight + 'px';
  const step = now => {
    const k = Math.min(1, (now - t0) / dur); let idx = 0;
    list.forEach(([node, text]) => {
      node.textContent = [...text].map(ch => { const at = idx++ / total; return k >= 1 || k * 1.25 > at + .25 ? ch : glyFor(ch); }).join('');
    });
    if (k < 1) el._raf = requestAnimationFrame(step); else el.style.minHeight = '';
  };
  el._raf = requestAnimationFrame(step);
};
$$('.scr').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => scramble(el) }));
// hero mərhələləri dəyişəndə başlıq qarışır
let lastStage = 0;
gsap.ticker.add(() => { const n = Math.round(K); if (n !== lastStage) { lastStage = n; const h = stEls[n]?.querySelector('h1,h2'); if (h) scramble(h, 650); } });

/* ───────── CİLALAMA: görünmə, maqnit düymələr, kursor ───────── */
if (!still) {
  ScrollTrigger.batch('.rec', { start: 'top 88%', onEnter: b => gsap.from(b, { y: 60, rotate: () => (Math.random() - .5) * 6, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out' }) });
}
const fine = matchMedia('(pointer:fine)').matches;
if (fine && !still) {
  $$('.btn').forEach(b => {
    const xT = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3.out' }), yT = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xT((e.clientX - r.left - r.width / 2) * .25); yT((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { xT(0); yT(0); });
  });
  document.body.insertAdjacentHTML('beforeend', '<div class="cur" id="cur" aria-hidden="true"><span></span></div>');
  const cur = $('#cur'), cx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3.out' }), cy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3.out' });
  addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); cur.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  const label = el => el.closest('[data-cur]')?.dataset.cur || (el.closest('.rec') ? 'Yığ' : el.closest('.pic-b') ? 'Bax' : el.closest('#shelf button') ? 'Aç' : el.closest('a,button,select,input,label') ? '' : null);
  document.addEventListener('pointerover', e => { const l = label(e.target); cur.classList.toggle('big', l !== null); cur.classList.toggle('txt', !!l); cur.firstChild.textContent = l || ''; });
}

/* ───────── NƏ İÇİM? 4 suallıq test ───────── */
const QZ = [
  ['Nə qədər güclü olsun?', [['Yüngül', 1, '🌱'], ['Orta', 3, '☕'], ['Güclü', 5, '⚡']]],
  ['Süd olsun?', [['Südsüz', 0, '🖤'], ['Bir az', 2, '🥛'], ['Çox süd', 5, '☁️']]],
  ['İsti, yoxsa buzlu?', [['İsti', 'h', '🔥'], ['Buzlu', 'c', '🧊']]],
  ['Şirinlik?', [['Acı, təmiz', 0, '🍃'], ['Az şirin', 2, '🍯'], ['Desert kimi', 5, '🍰']]]
];
const quiz = $('#quiz'), qzF = $('#qzF'), qzArt = $('#qzArt'), qzCup = $('#qzCup'), qzImg = $('#qzImg');
let qa = [];
const qzMix = () => {   // cavablara görə fincandakı mayenin rəngi və səviyyəsi
  const [pw = 3, milk = 2, hot] = qa, t = clamp(.5 + (pw - milk) / 10);
  qzArt.style.setProperty('--q', gsap.utils.interpolate('#EAD7BE', '#3B1E0F', t));
  qzArt.style.setProperty('--q2', gsap.utils.interpolate('#FBF3E6', '#C98A4B', t * .8));
  qzArt.style.setProperty('--lv', (qa.length / QZ.length * .62).toFixed(3));
  qzArt.dataset.t = hot === 'h' ? 'hot' : hot === 'c' ? 'ice' : '';
};
const qzSwap = (html, back) => {
  const go = () => {
    qzF.innerHTML = html;
    if (!still) gsap.from(qzF.children, { x: back ? -30 : 30, opacity: 0, duration: .45, stagger: .05, ease: 'power3.out', clearProps: 'transform,opacity' });
    { const b = qzF.querySelector('.qz-b, #qzGo'); (KBD.matches && b ? b : quiz).focus({ preventScroll: true }); }   // sual dəyişəndə scroll yerində qalsın
  };
  if (still || !qzF.children.length) return go();
  gsap.to(qzF.children, { x: back ? 30 : -30, opacity: 0, duration: .18, stagger: .02, ease: 'power2.in', onComplete: go });
};
const qzStep = back => {
  qzMix();
  const i = qa.length;
  if (i < QZ.length) {
    const [q, opts] = QZ[i];
    qzImg.hidden = true; qzCup.hidden = false;
    return qzSwap(`<p class="ask-k">Sual ${i + 1} / ${QZ.length}</p><div class="qz-dots">${QZ.map((_, j) => `<i class="${j < i ? 'on' : j === i ? 'now' : ''}"></i>`).join('')}</div><h2 id="qzT">${q}</h2><div class="qz-o">${opts.map(([t, , e], j) => `<button type="button" class="qz-b" data-j="${j}"><span class="qz-e">${e}</span>${t}<kbd>${j + 1}</kbd></button>`).join('')}</div>${i ? '<button type="button" class="qz-back" data-back>← Geri</button>' : '<p class="ask-n">Nümunədir, kafeyə heç nə göndərilmir.</p>'}`, back);
  }
  // nəticə: ən yaxın kofe
  const [pw, milk, hot, sw] = qa;
  const rank = KOFE.map((it, k) => { const c = BC.kofe[it[3]], ok = hot === 'h' ? /İsti/.test(c[2]) : /Buzlu|buzlu|soyuq|Soyuq/.test(c[2]); return [k, Math.abs(c[4] - pw) + Math.abs(c[5] - milk) + Math.abs(c[6] - sw) + (ok ? 0 : 5)]; }).sort((a, b) => a[1] - b[1]);
  const [k0, d0] = rank[0], [n, , c, im] = KOFE[k0], kc = BC.kofe[im], pct = Math.max(52, Math.round(100 - d0 * 7));
  qzArt.style.setProperty('--q', kc[7]); qzArt.style.setProperty('--q2', kc[8]); qzArt.style.setProperty('--lv', '.5');
  qzCup.hidden = true; qzImg.hidden = false; qzImg.src = `assets/img/kofe-${im}.webp`; qzImg.alt = n;
  if (!still) gsap.fromTo(qzImg, { y: 80, opacity: 0, scale: .85, rotate: -8 }, { y: 0, opacity: 1, scale: 1, rotate: 0, duration: 1.1, delay: .25, ease: 'back.out(1.7)' });
  qzSwap(`<p class="ask-k">Sənin kofen</p><h2 id="qzT">${n}</h2><p class="qz-pct"><b data-n="${pct}">${pct}</b>% uyğun</p><p class="cof-d">${kc[9]}</p><p class="qz-also">Bunlar da yaxındır:</p><div class="qz-o qz-alt">${rank.slice(1, 3).map(([k]) => `<button type="button" class="qz-b" data-k="${k}"><img src="assets/img/kofe-${KOFE[k][3]}.webp" alt="">${KOFE[k][0]}</button>`).join('')}</div><p class="ask-sum">Qiymət <output>${c} ₼</output></p><button class="btn" type="button" id="qzGo" data-k="${k0}">Kartını aç</button><button type="button" class="qz-back" data-re>↺ Yenidən</button>`, back);
  if (!still) { const b = { v: 0 }; gsap.to(b, { v: pct, duration: 1.3, delay: .5, ease: 'power2.out', onUpdate: () => { const el = qzF.querySelector('.qz-pct b'); if (el) el.textContent = Math.round(b.v); } }); }
};
const qzOpen = () => { qa = []; qzF.innerHTML = ''; qzArt.classList.add('qz-reset'); qzMix(); qzArt.offsetWidth; qzArt.classList.remove('qz-reset'); quiz.showModal(); qzStep(); dlgTop(quiz); };
$$('[data-quiz]').forEach(b => b.addEventListener('click', qzOpen));
qzF.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k) { quiz.close(); return openCof(KOFE, +b.dataset.k); }
  if (b.hasAttribute('data-re')) { qa = []; return qzStep(true); }
  if (b.hasAttribute('data-back')) { qa.pop(); return qzStep(true); }
  if (b.dataset.j) {
    qa.push(QZ[qa.length][1][+b.dataset.j][1]);
    b.classList.add('pick');
    if (!still) gsap.fromTo(qzCup, { scale: 1, rotate: 0 }, { keyframes: [{ scale: 1.18, rotate: -10, duration: .18 }, { scale: 1, rotate: 0, duration: .5, ease: 'elastic.out(1,.5)' }] });
    setTimeout(() => qzStep(), still ? 0 : 220);
  }
});
quiz.addEventListener('keydown', e => { const b = qzF.querySelector(`.qz-b[data-j="${+e.key - 1}"]`); if (b && !e.repeat) { e.preventDefault(); b.click(); } });
quiz.addEventListener('click', e => { if (e.target === quiz) quiz.close(); });

/* ───────── GECƏ REJİMİ: 18:00-dan sonra özü açılır, düymə ilə dəyişir ───────── */
const nightT = $('#nightT'), root = document.documentElement;
const nightSync = () => { const on = root.classList.contains('night'); nightT.setAttribute('aria-pressed', on); nightT.title = on ? 'Gündüz rejimi' : 'Gecə rejimi'; };
const setNight = on => {
  const apply = () => { root.classList.toggle('night', on); nightSync(); ScrollTrigger.refresh(); };
  try { localStorage.setItem('bc-night', on ? '1' : '0'); } catch (e) {}
  if (still || !document.startViewTransition) return apply();
  // düymədən dairəvi açılma
  const r = nightT.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' }));
};
nightT.addEventListener('click', () => setNight(!root.classList.contains('night')));
nightSync();
// avtomatik açılıbsa bir dəfə xəbər ver
try { if (root.classList.contains('night') && !localStorage.getItem('bc-night')) {
  document.body.insertAdjacentHTML('beforeend', '<p class="nt-toast" role="status">🌙 Axşamdır: gecə rejimi açıldı</p>');
  setTimeout(() => $('.nt-toast')?.remove(), 4200);
} } catch (e) {}

/* Scroll göstəricisi: yuxarıda kofe dənli zolaq */
if (!still) {
  document.body.insertAdjacentHTML('beforeend', '<div class="sbar" aria-hidden="true"><b></b><i></i></div>');
  const sbar = $('.sbar');
  const onBar = () => sbar.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
  addEventListener('scroll', onBar, { passive: true }); addEventListener('resize', onBar); onBar();
}

/* Nav: aşağı gedəndə gizlənir */
const nav = $('#nav'); let last = 0;
const onNav = () => { const y = scrollY, past = y > $('.dots').offsetHeight - 80; nav.classList.toggle('solid', past); if (Math.abs(y - last) > 6) { nav.classList.toggle('hide', y > last && y > 120); last = y; } };
addEventListener('scroll', onNav, { passive: true }); onNav();

pick(0);
document.fonts?.ready.then(() => { sample(); ScrollTrigger.refresh(); });
})();
