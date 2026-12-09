// Coffee kartı: süd tökərək latte art (rozetta). Sürüşdürmə / sürükləmə ilə idarə olunur.
(() => {
const cof = document.getElementById('cof'), art = document.getElementById('cofArt'), img = document.getElementById('cofImg');
if (!cof || !art || !img || !window.BC) return;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

art.insertAdjacentHTML('beforeend', `
  <button type="button" class="lt-tog" id="ltTog" aria-pressed="false" hidden>Latte art</button>
  <div class="lt" id="lt" aria-hidden="true">
    <canvas class="lt-cv" id="ltCv"></canvas>
    <p class="lt-hint" id="ltHint"><span class="a">Sürüşdür, südü tök <i>↓</i></span><span class="b">Hazırdır, nuş olsun</span></p>
    <button type="button" class="lt-play" id="ltPlay">Özü töksün</button>
    <ol class="lt-steps" id="ltSteps"><li>Espresso</li><li>Süd</li><li>Rozetta</li><li>Kəsik</li></ol>
  </div>`);
const tog = art.querySelector('#ltTog'), box = art.querySelector('#lt'), cv = art.querySelector('#ltCv'), ctx = cv.getContext('2d');
const hint = art.querySelector('#ltHint'), play = art.querySelector('#ltPlay'), steps = [...art.querySelectorAll('#ltSteps li')];

// krema xalları: bir dəfə yaradılır
const R0 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const SPECK = Array.from({ length: 140 }, () => { const a = R0() * 6.283, r = Math.sqrt(R0()) * .93; return [Math.cos(a) * r, Math.sin(a) * r, .006 + R0() * .014, R0() < .5]; });
const LEAVES = 7;

let on = false, p = 0, tp = 0, raf = 0, W = 0, H = 0, dpr = 1, auto = false, last = 0;
const size = () => {
  dpr = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
};

// tökmə nöqtəsi (fincana düşdüyü yer), p-dən asılı
// tökmə nöqtəsi (fincana düşdüyü yer), p-dən asılı
const LB = i => .44 + i * .048;                       // i-ci yarpağın doğulma anı
const landing = (p, cx, cy, R) => {
  if (p < .42) return [cx + Math.sin(p * 40) * R * .03, cy + R * .1];
  if (p < .84) { const k = seg(p, .42, .84); return [cx + Math.sin(k * LEAVES * Math.PI * 2) * R * (.2 - k * .1), lerp(cy + R * .5, cy - R * .44, k)]; }
  const k = seg(p, .86, .98); return [cx, lerp(cy - R * .56, cy + R * .64, ease(k))];
};
// nizamsız (canlı) kənarlı ellips
const blob = (x, y, rx, ry, t, amp) => {
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * Math.PI * 2, n = 1 + amp * (Math.sin(3 * a + t * .8) * .6 + Math.sin(7 * a - t * 1.3) * .3 + Math.sin(11 * a + 1.7) * .2);
    const px = x + Math.cos(a) * rx * n, py = y + Math.sin(a) * ry * n;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
};
let tEnd = 0;

const draw = t => {
  const cx = W / 2, cy = H / 2 + H * .02, R = Math.min(W, H) * .3;
  const pouring = p > .03 && p < .985, live = pouring && !still;
  ctx.clearRect(0, 0, W, H);
  // nəlbəki
  ctx.save(); ctx.shadowColor = 'rgba(40,24,14,.35)'; ctx.shadowBlur = R * .3; ctx.shadowOffsetY = R * .1;
  let g = ctx.createRadialGradient(cx - R * .3, cy - R * .4, R * .2, cx, cy, R * 1.5);
  g.addColorStop(0, '#FFFFFF'); g.addColorStop(.8, '#EEE7DD'); g.addColorStop(1, '#D6CCBE');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.48, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(190,176,158,.5)'; ctx.lineWidth = R * .012; ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, 7); ctx.stroke();
  // dəstək
  ctx.save(); ctx.translate(cx + R * 1.12, cy); ctx.fillStyle = '#F6F1EA'; ctx.strokeStyle = '#D9D0C3'; ctx.lineWidth = R * .02;
  ctx.beginPath(); ctx.roundRect(-R * .1, -R * .11, R * .38, R * .22, R * .11); ctx.fill(); ctx.stroke(); ctx.restore();
  // fincan
  ctx.save(); ctx.shadowColor = 'rgba(40,24,14,.3)'; ctx.shadowBlur = R * .14; ctx.shadowOffsetY = R * .05;
  g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E2D8CB');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.1, 0, 7); ctx.fill(); ctx.restore();

  // maye: krema, scroll ilə yavaş fırlanır
  const fill = ease(seg(p, 0, .4)), Rl = R * (.9 + .05 * fill);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Rl, 0, 7); ctx.clip();
  g = ctx.createRadialGradient(cx - R * .2, cy - R * .25, R * .05, cx, cy, Rl);
  g.addColorStop(0, '#D39556'); g.addColorStop(.55, '#A9622F'); g.addColorStop(1, '#5E2C12');
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  const rot = p * .9, cr = Math.cos(rot), sr = Math.sin(rot);
  for (const [x, y, r, l] of SPECK) { ctx.fillStyle = l ? 'rgba(240,196,140,.35)' : 'rgba(70,30,10,.3)'; ctx.beginPath(); ctx.arc(cx + (x * cr - y * sr) * Rl, cy + (x * sr + y * cr) * Rl, r * R, 0, 7); ctx.fill(); }

  const [lx, ly] = landing(p, cx, cy, R);
  // hündürdən tökəndə süd altda qarışır: krema açılır
  const mix = seg(p, .04, .2) * (1 - seg(p, .3, .5) * .4);
  if (mix > 0) {
    g = ctx.createRadialGradient(cx, cy + R * .1, 0, cx, cy + R * .1, R * (.3 + .6 * mix));
    g.addColorStop(0, `rgba(226,176,120,${(.65 * mix).toFixed(3)})`); g.addColorStop(1, 'rgba(226,176,120,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  }

  // süd bazası: canlı kənarlı ağ ləkə
  const base = ease(seg(p, .16, .46)), push = seg(p, .44, .86) * .08;
  if (base > 0) {
    const bx = cx, by = cy + R * .07, rx = R * (.6 + push) * base, ry = R * (.76 + push * .5) * base, amp = live ? .035 : .02;
    ctx.fillStyle = 'rgba(206,150,96,.6)'; blob(bx, by, rx * 1.07, ry * 1.05, t, amp); ctx.fill();
    g = ctx.createRadialGradient(bx, by - ry * .3, ry * .1, bx, by, ry);
    g.addColorStop(0, '#FFFCF6'); g.addColorStop(1, '#F3E2CA');
    ctx.fillStyle = g; blob(bx, by, rx, ry, t + 2, amp); ctx.fill();
  }

  // rozetta yarpaqları: hər yeni yarpaq köhnələri kənara itələyir; kəsik keçəndə ortası V kimi əyilir
  const cut = ease(seg(p, .86, .98)), cutY = lerp(cy - R * .56, cy + R * .64, cut);
  const K = Array.from({ length: LEAVES }, (_, i) => ease(seg(p, LB(i), LB(i) + .07)));
  for (let i = 0; i < LEAVES; i++) {
    const k = K[i]; if (k <= 0) continue;
    let after = 0; for (let j = i + 1; j < LEAVES; j++) after += K[j];
    const f = i / (LEAVES - 1);
    const w = Math.min(R * .66, R * ((.34 - f * .2) + .03 * after)) * k;
    const ym = cy + R * .5 - f * R * .9 + R * .012 * after;          // ortanın y-i
    const tip = ym - w * (.62 - f * .12);                              // qanad ucları yuxarı əyilir
    const th = R * (.036 - f * .014) * (.6 + .4 * k);
    const dip = cut > 0 ? ease(seg(cutY, ym - R * .1, ym + R * .04)) * R * (.07 - f * .03) : 0;
    const N = 28, up = [], dn = [];
    for (let s = 0; s <= N; s++) {
      const u = s / N * 2 - 1, a = Math.abs(u);
      const y = tip + (ym - tip) * (1 - u * u) + dip * Math.pow(1 - a, 3) + (live ? Math.sin(u * 5 + t * 3 + i) * R * .004 : 0);
      const h = th * Math.pow(1 - u * u, .7) / 2;
      up.push([cx + u * w, y - h]); dn.push([cx + u * w, y + h]);
    }
    ctx.fillStyle = `rgba(150,86,42,${(.92 * k).toFixed(3)})`;
    ctx.beginPath(); up.forEach(([x, y], n) => n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let n = dn.length - 1; n >= 0; n--) ctx.lineTo(dn[n][0], dn[n][1]); ctx.closePath(); ctx.fill();
  }
  // baş: yuvarlaq ləkə, kəsiklə ürəyə çevrilir
  const head = ease(seg(p, .8, .87)), hy = cy - R * .54, hr = R * .12 * head, hv = seg(cut, 0, .2);
  if (head > 0) {
    ctx.fillStyle = 'rgba(206,150,96,.6)'; ctx.beginPath(); ctx.arc(cx, hy, hr * 1.12, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFFBF4'; ctx.beginPath();
    ctx.moveTo(cx, hy + hr * (1 + .35 * hv));
    ctx.bezierCurveTo(cx - hr * 1.3, hy + hr * .2, cx - hr * (1.1 - .2 * hv), hy - hr * 1.1, cx, hy - hr * (.9 - .55 * hv));
    ctx.bezierCurveTo(cx + hr * (1.1 - .2 * hv), hy - hr * 1.1, cx + hr * 1.3, hy + hr * .2, cx, hy + hr * (1 + .35 * hv));
    ctx.fill();
  }
  // kəsik: ağ nazik gövdə
  if (cut > 0) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(150,86,42,.55)'; ctx.lineWidth = R * .026; ctx.beginPath(); ctx.moveTo(cx, hy); ctx.lineTo(cx, cutY); ctx.stroke();
    ctx.strokeStyle = '#FFFBF4'; ctx.lineWidth = R * .012; ctx.beginPath(); ctx.moveTo(cx, hy); ctx.lineTo(cx, cutY); ctx.stroke();
  }
  // tökmə nöqtəsində dalğa halqaları
  if (live) for (let j = 0; j < 3; j++) {
    const ph = (t * 1.5 + j / 3) % 1; ctx.strokeStyle = `rgba(255,249,240,${(.45 * (1 - ph)).toFixed(3)})`; ctx.lineWidth = R * .01;
    ctx.beginPath(); ctx.ellipse(lx, ly, R * (.04 + ph * .15), R * (.035 + ph * .11), 0, 0, 7); ctx.stroke();
  }
  // parıltı və kənar kölgəsi
  g = ctx.createRadialGradient(cx - R * .38, cy - R * .42, 0, cx - R * .38, cy - R * .42, R * .55);
  g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  g = ctx.createRadialGradient(cx, cy, Rl * .82, cx, cy, Rl);
  g.addColorStop(0, 'rgba(40,16,4,0)'); g.addColorStop(1, 'rgba(40,16,4,.35)');
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  // bitəndə səthdən bir dəfə işıq keçir
  if (p >= .985) {
    if (!tEnd) tEnd = t;
    const s = (t - tEnd) / 1.3;
    if (s < 1 && !still) {
      const x = lerp(cx - R * 1.4, cx + R * 1.4, ease(s));
      g = ctx.createLinearGradient(x - R * .3, 0, x + R * .3, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    }
  } else tEnd = 0;
  ctx.restore();

  // süd axını və süd qabı (yuxarıdan baxış)
  const show = seg(p, 0, .08) * (1 - seg(p, .96, 1));
  if (show > 0) {
    const off = (1 - show) * R * 1.4, sx = lx + R * .12 + off, sy = ly - R * .2 - off;
    const sw = R * (p < .44 ? .06 : p < .86 ? .038 : .02), shake = p > .42 && p < .84 ? Math.sin(t * 11) * .04 : 0;
    ctx.save(); ctx.globalAlpha = show;
    // qabın nəlbəkiyə kölgəsi
    ctx.fillStyle = 'rgba(30,18,10,.16)'; ctx.beginPath(); ctx.ellipse(sx + R * .55, sy - R * .2 + R * .35, R * .5, R * .3, -.7, 0, 7); ctx.fill();
    if (pouring) {
      ctx.strokeStyle = '#FFF9F0'; ctx.lineCap = 'round'; ctx.lineWidth = sw;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(lerp(sx, lx, .5) + (live ? Math.sin(t * 13) * R * .01 : 0), lerp(sy, ly, .5) - R * .02, lx, ly); ctx.stroke();
    }
    ctx.translate(sx, sy); ctx.rotate(-.7 + shake - seg(p, .3, .9) * .12); ctx.scale(.78, .78);
    ctx.shadowColor = 'rgba(20,12,8,.35)'; ctx.shadowBlur = R * .18; ctx.shadowOffsetY = R * .08;
    g = ctx.createLinearGradient(0, -R * .5, 0, R * .5); g.addColorStop(0, '#F7F9FB'); g.addColorStop(.45, '#B9C0C7'); g.addColorStop(1, '#646B73');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(R * .2, -R * .3, R * .45, -R * .36); ctx.lineTo(R * 1.1, -R * .36); ctx.quadraticCurveTo(R * 1.34, 0, R * 1.1, R * .36); ctx.lineTo(R * .45, R * .36); ctx.quadraticCurveTo(R * .2, R * .3, 0, 0); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = R * .03; ctx.beginPath(); ctx.moveTo(R * .3, -R * .3); ctx.lineTo(R * 1.05, -R * .31); ctx.stroke();   // kənar parıltısı
    const ml = 1 - seg(p, .05, .98) * .7;                                                            // qabdakı süd azalır
    ctx.fillStyle = '#E9ECEF'; ctx.beginPath(); ctx.ellipse(R * .76, 0, R * .32, R * .27, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFF9F0'; ctx.beginPath(); ctx.ellipse(R * (.76 + (1 - ml) * .08), 0, R * .3 * ml, R * .25 * ml, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4F565E'; ctx.beginPath(); ctx.roundRect(R * 1.2, -R * .07, R * .52, R * .14, R * .07); ctx.fill();   // dəstək
    ctx.restore();
  }
  // mərhələ etiketləri
  const st = p < .16 ? 0 : p < .44 ? 1 : p < .86 ? 2 : 3;
  steps.forEach((li, i) => { li.classList.toggle('on', i < st || p >= .985); li.classList.toggle('now', i === st && p < .985); });
  hint.classList.toggle('done', p >= .985);
  const pl = p >= .985 ? 'Yenidən tök' : 'Özü töksün'; if (play.textContent !== pl) play.textContent = pl;
};
const loop = now => {
  if (!on) return;
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  if (auto) { tp = Math.min(1, tp + dt / 5.5); if (tp >= 1) auto = false; }   // avtomatik: ~5.5 saniyə
  p = still ? tp : lerp(p, tp, auto ? .2 : .12);
  if (Math.abs(p - tp) < .0005) p = tp;
  draw(now / 1000);
  raf = requestAnimationFrame(loop);
};
const start = () => { cancelAnimationFrame(raf); size(); raf = requestAnimationFrame(loop); };

const setOn = v => {
  on = v; tog.setAttribute('aria-pressed', v); tog.textContent = v ? 'Foto' : 'Latte art';
  art.classList.toggle('lt-on', v); box.setAttribute('aria-hidden', !v);
  if (v) { p = 0; tp = still ? 1 : 0; auto = false; last = 0; start(); } else cancelAnimationFrame(raf);
};
tog.addEventListener('click', () => setOn(!on));

// sürüşdürmə: təkər, toxunma/sürükləmə, klaviatura
const nudge = d => { auto = false; tp = clamp(tp + d); };
play.addEventListener('click', e => { e.stopPropagation(); if (tp >= 1) { tp = 0; p = 0; } auto = true; });
play.addEventListener('pointerdown', e => e.stopPropagation());
box.addEventListener('wheel', e => { if (!on) return; e.preventDefault(); nudge(e.deltaY * .0011); }, { passive: false });
let drag = null;
box.addEventListener('pointerdown', e => { if (!on) return; drag = e.clientY; box.setPointerCapture(e.pointerId); });
box.addEventListener('pointermove', e => { if (drag === null) return; nudge((e.clientY - drag) * .004); drag = e.clientY; });
box.addEventListener('pointerup', () => { drag = null; }); box.addEventListener('pointercancel', () => { drag = null; });
tog.addEventListener('keydown', e => { if (!on) return; const d = { ArrowDown: .08, ArrowUp: -.08 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); nudge(d); } });
addEventListener('resize', () => { if (on) size(); });

// hansı coffee açıqdır: şəkil yolundan oxunur; südlü coffeelərdə düymə görünür
const sync = () => {
  const m = /kofe-(\w+)\.webp/.exec(img.getAttribute('src') || ''), k = m && !img.hidden && BC.kofe[m[1]];
  const ok = !!k && k[5] >= 2 && !/^Buzlu/.test(k[2]);
  tog.hidden = !ok; if (on) setOn(false);
};
new MutationObserver(sync).observe(img, { attributes: true, attributeFilter: ['src', 'hidden'] });
cof.addEventListener('close', () => { if (on) setOn(false); });
sync();
})();
