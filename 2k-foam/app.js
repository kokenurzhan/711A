/* GNS · Напыляемый ППУ */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const fmt = (n, d = 0) => n.toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });
const WA = '77015756789';
const wa = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const KK = document.documentElement.lang === 'kk';
const L = KK ? {
  hello: 'Сәлеметсіз бе! Бүркілетін ППУ-мен жылыту қызықтырады.',
  lead: f => `ППУ құнын есептеуге өтінім\nНысан: ${f.type}\nҚала: ${f.city}\nАуданы: ${f.area || 'көрсетілмеген'} м²\nТелефон: ${f.phone}`,
  thanks: 'Рақмет! WhatsApp-та хабарламаны жіберіңіз, маман сізбен хабарласады. Телефон: ',
  price: c => `Сәлеметсіз бе! GNS ${c} компоненттеріне тапсырыс бергім келеді.`
} : {
  hello: 'Здравствуйте! Интересует утепление напыляемым ППУ.',
  lead: f => `Заявка на расчёт стоимости ППУ\nОбъект: ${f.type}\nГород: ${f.city}\nПлощадь: ${f.area || 'не указана'} м²\nТелефон: ${f.phone}`,
  thanks: 'Спасибо! Отправьте сообщение в WhatsApp, и специалист свяжется с вами. Телефон: ',
  price: c => `Здравствуйте! Хочу заказать компоненты GNS ${c}.`
};
$$('.js-wa').forEach(a => a.href = wa(L.hello));

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduced && window.Lenis) {
  lenis = window.__lenis = new Lenis({ duration: 1.05 });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
}
const goTo = el => lenis ? lenis.scrollTo(el, { offset: -72 }) : el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'), t = id === '#top' ? document.body : $(id); if (!t) return;
  e.preventDefault();
  if (id === '#top') { lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => $('#lead input[name=area]').focus({ preventScroll: true }), 700); }
  else goTo(t);
}));

/* ---------- header ---------- */
const hdr = $('#hdr'), heroEl = $('.hero'); let lastY = 0;
const onScroll = () => {
  const y = scrollY, past = y > heroEl.offsetHeight - 80;
  hdr.classList.toggle('solid', past);
  if (y > lastY + 6 && y > 400) hdr.classList.add('hide'); else if (y < lastY - 6) hdr.classList.remove('hide');
  lastY = y;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- lazy video ---------- */
const load = v => { if (v.dataset.src && !v.getAttribute('src')) { v.src = v.dataset.src; } };
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target; if (e.isIntersecting) { load(v); v.play().catch(() => {}); } else v.pause();
}), { rootMargin: '150px 0px' });
$$('.card--media video').forEach(v => vio.observe(v));

/* hero: sequence of spraying shots with crossfade */
const hv = $$('.hero__media video'); let hi = 0;
const next = () => {
  const cur = hv[hi], n = hv[(hi + 1) % hv.length]; load(n);
  n.currentTime = 0; n.play().catch(() => {});
  n.classList.add('on'); setTimeout(() => cur.classList.remove('on'), 50);
  hi = (hi + 1) % hv.length;
};
hv.forEach((v, i) => {
  v.addEventListener('timeupdate', () => { if (i === hi && v.duration && v.currentTime > v.duration - .9 && !v._q) { v._q = 1; next(); setTimeout(() => v._q = 0, 1500); } });
});
hv[0].play().catch(() => {});
setTimeout(() => load(hv[1]), 1500);

/* application cards */
$$('.app').forEach(card => {
  const v = $('video', card);
  const on = () => { load(v); v.play().catch(() => {}); card.classList.add('play'); };
  const off = () => { v.pause(); card.classList.remove('play'); };
  if (finePointer) { card.addEventListener('mouseenter', on); card.addEventListener('mouseleave', off); }
  else new IntersectionObserver(([e]) => e.intersectionRatio > .7 ? on() : off(), { threshold: [0, .7] }).observe(card);
});

/* ---------- reveal with stagger (≤80ms) ---------- */
const rio = new IntersectionObserver(es => {
  const batch = es.filter(e => e.isIntersecting);
  batch.forEach((e, i) => { e.target.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms'); e.target.classList.add('in'); rio.unobserve(e.target); });
}, { rootMargin: '0px 0px -80px 0px' });
$$('.rv').forEach(el => rio.observe(el));
// safety net: content must never stay hidden if an observer callback is late (fast jumps, background tabs)
let rvLast = 0;
const rvCheck = () => { const now = Date.now(); if (now - rvLast < 120) return; rvLast = now;
  $$('.rv:not(.in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { el.classList.add('in'); rio.unobserve(el); } }); };
addEventListener('scroll', rvCheck, { passive: true }); setInterval(rvCheck, 800);

/* counter */
$$('[data-count]').forEach(el => {
  const to = +el.dataset.count;
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect(); if (reduced) return;
    const t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(f); })(t0);
  }, { threshold: .5 }).observe(el);
});

/* ---------- lead form → WhatsApp ---------- */
const form = $('#lead'), phone = form.phone;
phone.addEventListener('input', () => {
  let d = phone.value.replace(/\D/g, ''); if (d.startsWith('8')) d = '7' + d.slice(1); if (!d.startsWith('7')) d = '7' + d; d = d.slice(0, 11);
  const p = d.slice(1); let s = '+7';
  if (p.length) s += ' (' + p.slice(0, 3); if (p.length >= 3) s += ') ' + p.slice(3, 6); if (p.length >= 6) s += '-' + p.slice(6, 8); if (p.length >= 8) s += '-' + p.slice(8, 10);
  phone.value = s; phone.classList.remove('err');
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const digits = phone.value.replace(/\D/g, '');
  if (digits.length < 11) { phone.classList.add('err'); phone.focus(); return; }
  const f = new FormData(form);
  const msg = L.lead({ type: f.get('type'), city: f.get('city'), area: f.get('area'), phone: phone.value });
  window.open(wa(msg), '_blank', 'noopener');
  const note = $('#leadNote'); note.classList.add('ok'); note.innerHTML = L.thanks + '<a href="tel:+77015756789">8 701 575 67 89</a>';
});

/* ---------- catalog: price request per grade ---------- */
$$('.pcard__wa').forEach(a => {
  a.href = wa(L.price(a.dataset.wa));
  a.target = '_blank'; a.rel = 'noopener';
});

/* ---------- thermal imager ---------- */
(function thermal() {
  const stage = $('#thermStage'), c = $('#thermCv'), g = c.getContext('2d');
  const off = document.createElement('canvas'), og = off.getContext('2d'), divEl = $('#thermDiv');
  const stops = [[0, 8, 4, 30], [.14, 32, 6, 96], [.3, 96, 14, 160], [.45, 176, 30, 138], [.6, 230, 70, 44], [.75, 249, 142, 9], [.9, 252, 214, 40], [1, 255, 251, 228]];
  const LUT = new Uint8Array(768);
  for (let i = 0; i < 256; i++) { const t = i / 255; let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++; const a = stops[k], b = stops[k + 1], f = (t - a[0]) / (b[0] - a[0]); for (let j = 0; j < 3; j++) LUT[i * 3 + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * f; }
  const S = {
    winter: { out: -25, inB: 15, inI: 22, sB_o: -4, sB_i: 12, sI_o: -23, sI_m: 17, sI_i: 20, roofB_o: -3, glass: 1, ground: -9, sun: 0, halo: 17, min: -27, max: 26 },
    summer: { out: 37, inB: 33, inI: 24, sB_o: 50, sB_i: 36, sI_o: 52, sI_m: 26, sI_i: 25, roofB_o: 60, glass: 41, ground: 46, sun: 16, halo: 4, min: 18, max: 62 },
  };
  const P = { ...S.winter }; let season = 'winter', split = .5;
  let gw, gh, A, D, EDGE, WIN, GR, field, img, GEO;
  const FOAM = .028, MAS = .03, plumes = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function build() {
    const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = w * dpr; c.height = h * dpr;
    gw = Math.round(Math.min(220, w / 4)); gh = Math.round(gw * h / w); off.width = gw; off.height = gh; img = og.createImageData(gw, gh);
    A = gh / gw;
    const hw = Math.min(.3, .46 / Math.max(1, A / .56) + .04), gy = A * .86, eave = A * .48, apex = A * .2;
    GEO = { hw, gy, eave, apex };
    const poly = [[.5 - hw, gy], [.5 - hw, eave], [.5, apex], [.5 + hw, eave], [.5 + hw, gy]];
    const segs = [0, 1, 2, 3, 4].map(i => [poly[i], poly[(i + 1) % 5]]);
    D = new Float32Array(gw * gh); EDGE = new Uint8Array(gw * gh); WIN = new Uint8Array(gw * gh); GR = new Uint8Array(gw * gh); field = new Float32Array(gw * gh);
    const w0 = eave + (gy - eave) * .25, w1 = eave + (gy - eave) * .55;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const x = (i + .5) / gw, y = (j + .5) / gw, k = j * gw + i;
      if (y > gy) { GR[k] = 1; D[k] = -(y - gy); continue; }
      let best = 1e9, be = 0, inside = true;
      for (let s = 0; s < 5; s++) {
        const [[ax, ay], [bx, by]] = segs[s], dx = bx - ax, dy = by - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t));
        const dist = Math.hypot(ax + dx * t - x, ay + dy * t - y);
        if (dx * (y - ay) - dy * (x - ax) < 0) inside = false;
        if (s < 4 && dist < best) { best = dist; be = s; }
      }
      D[k] = inside ? best : -best; EDGE[k] = be === 1 || be === 2;
      if ((be === 0 || be === 3) && y > w0 && y < w1) WIN[k] = 1;
    }
    plumes.length = 0; divEl.style.left = split * 100 + '%';
  }
  function spawn() {
    const { hw, gy, eave, apex } = GEO; let x, y;
    if (season === 'winter') {
      if (Math.random() < .45) { x = .5 - hw - .012; y = rnd(eave, gy); }
      else { const f = Math.random(); x = .5 - hw + hw * f - .01; y = eave + (apex - eave) * f - .012; }
    } else { x = rnd(.5 - hw * .9, .48); y = rnd(apex + (eave - apex) * .5, eave + .02); }
    plumes.push({ x, y, r: rnd(.035, .07), life: 0, max: rnd(90, 160), vx: season === 'winter' ? rnd(-.0007, .0001) : rnd(-.0002, .0002), vy: rnd(-.0016, -.0008) });
  }
  const noise = (i, j, t) => Math.sin(i * .21 + t * 1.3) * Math.cos(j * .17 - t * .9) + Math.sin((i + j) * .09 + t * .6);
  const fT = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)) + '°';
  let t = 0, running = false, raf = 0;
  function frame() {
    t += .033;
    const to = S[season]; for (const k in to) P[k] += (to[k] - P[k]) * (reduced ? 1 : .07);
    const p = P, range = p.max - p.min, win = season === 'winter';
    field.fill(0);
    if (Math.random() < .35) spawn();
    for (let q = plumes.length - 1; q >= 0; q--) {
      const pl = plumes[q]; pl.life++; pl.x += pl.vx; pl.y += win ? pl.vy : -pl.vy * .6;
      if (pl.life > pl.max) { plumes.splice(q, 1); continue; }
      const amp = Math.sin(Math.PI * pl.life / pl.max) * (win ? 7 : 5), ci = pl.x * gw, cj = pl.y * gw, R = pl.r * gw;
      for (let j = Math.max(0, cj - R | 0); j < Math.min(gh, cj + R + 1); j++) for (let i = Math.max(0, ci - R | 0); i < Math.min(gw, ci + R + 1); i++) {
        const d2 = ((i - ci) ** 2 + (j - cj) ** 2) / (R * R); if (d2 < 1) field[j * gw + i] += amp * (1 - d2) * (1 - d2);
      }
    }
    const data = img.data, sx = split * gw;
    for (let j = 0; j < gh; j++) {
      const y = (j + .5) / gw;
      for (let i = 0; i < gw; i++) {
        const k = j * gw + i, d = D[k], bare = i < sx; let T;
        if (GR[k]) {
          const depth = -d; T = p.ground + (win ? 1 : -1) * Math.min(12, depth * 260) * .6;
          if (Math.abs((i + .5) / gw - .5) < .3) T += Math.exp(-depth * 40) * (bare ? (win ? 10 : 2) : (win ? 3 : -2));
        } else if (d < 0) {
          const dist = -d;
          if (bare) T = p.out + p.halo * Math.exp(-dist / .05) + (win ? field[k] * 1.6 : 0);
          else T = dist < FOAM && !WIN[k] ? p.sI_o + (p.sI_m - p.sI_o) * (1 - dist / FOAM) : p.out + p.halo * .15 * Math.exp(-dist / .03);
          if (p.sun > .1) T += p.sun * Math.exp(-(((i / gw) - .9) ** 2 + (y - .05) ** 2) / .02);
        } else if (d < MAS) {
          const f = d / MAS;
          if (WIN[k]) T = p.glass + (win ? 3 : -3) * f;
          else if (bare) T = (EDGE[k] ? p.roofB_o : p.sB_o) + (p.sB_i - p.sB_o) * f;
          else T = (!win && EDGE[k] ? p.sI_m + 2 : p.sI_m) + (p.sI_i - p.sI_m) * f;
        } else {
          const yIn = y / A;
          T = bare ? p.inB + (win ? (yIn - .5) * 4 : (1 - yIn) * 3) + (win ? 0 : field[k] * 1.3) : p.inI - (yIn - .5);
        }
        T += noise(i, j, t) * .5;
        let v = (T - p.min) / range; v = v < 0 ? 0 : v > 1 ? 1 : v;
        const li = (v * 255 | 0) * 3, o = k * 4;
        data[o] = LUT[li]; data[o + 1] = LUT[li + 1]; data[o + 2] = LUT[li + 2]; data[o + 3] = 255;
      }
    }
    og.putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(off, 0, 0, c.width, c.height);
    raf = running ? requestAnimationFrame(frame) : 0;
  }
  function setSeason(s) {
    season = s; plumes.length = 0; const p = S[s];
    $('#rL').textContent = fT(p.inB); $('#rR').textContent = fT(p.inI);
    $('#scMin').textContent = fT(p.min); $('#scMax').textContent = fT(p.max);
    const btns = $$('#season button'), b = btns.find(x => x.dataset.s === s), pill = $('#seasonPill');
    btns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft}px)`;
  }
  $$('#season button').forEach(b => b.addEventListener('click', () => setSeason(b.dataset.s)));
  let drag = false;
  const setSplit = e => { const r = stage.getBoundingClientRect(); split = Math.max(.03, Math.min(.97, (e.clientX - r.left) / r.width)); divEl.style.left = split * 100 + '%'; };
  stage.addEventListener('pointerdown', e => { drag = true; setSplit(e); stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => drag && setSplit(e));
  ['pointerup', 'pointercancel'].forEach(ev => stage.addEventListener(ev, () => drag = false));
  let hinted = false;
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting; if (running && !raf) raf = requestAnimationFrame(frame);
    if (running && !hinted && !reduced) { // one gentle hint that the divider moves
      hinted = true; const t0 = performance.now() + 500;
      (function h(now) { const k = (now - t0) / 1600; if (k < 0) return requestAnimationFrame(h); if (k > 1 || drag) return;
        split = .5 - .16 * Math.sin(Math.PI * k) ** 2; divEl.style.left = split * 100 + '%'; requestAnimationFrame(h); })(performance.now());
    }
  }).observe(stage);
  build(); setSeason('winter');
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); setSeason(season); }, 150); });
  document.fonts && document.fonts.ready.then(() => setSeason(season));
})();
})();
