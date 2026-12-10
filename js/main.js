/* Umgidi ka Lukhanyo — invitation */
(() => {
  'use strict';

  /* Replies. Put the family's WhatsApp number here in international form, digits only
     (e.g. '27712345678'): sending a reply then opens WhatsApp with the answer written out.
     Left empty, a reply is only kept in the guest's own browser. */
  const RSVP_WHATSAPP = '';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const body = document.body;
  const isStatic = new URLSearchParams(location.search).has('static');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (min, max) => min + Math.random() * (max - min);

  /* ---------- Beadwork: necklaces on curved threads, strands, rosettes, flourishes, torn paper ---------- */
  const C = { w: '#f4efe4', k: '#1a1311', r: '#a3121d', b: '#1c8ba4', o: '#c27a2c' };
  let uid = 0;
  const shine = (id) => `<radialGradient id="g${id}" cx="34%" cy="30%" r="78%">`
    + '<stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".16" stop-color="#fff" stop-opacity=".28"/>'
    + '<stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>';
  const bead = (x, y, r, col, id) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${col}"/>`
    + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#g${id})"/>`;
  const svg = (w, h, id, inner, extra = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs>${shine(id)}${extra}</defs>${inner}</svg>`;
  // seeded random, so every visit draws the same beadwork
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  // colour runs along a strand: a letter per bead, repeated
  const runs = { white: 'wwwwwwr', blue: 'b', redrun: 'r', whiteK: 'wwwwk', whiteB: 'wwwwwb', blackW: 'kkkw', ochre: 'oooow' };
  const colourAt = (pattern, n) => C[pattern[n % pattern.length]];

  // beads along a quadratic curve, evenly spaced by arc length; also returns the thread path
  function strandOn(p0, c, p1, r, pattern, id) {
    const pts = [];
    let len = 0, prev = p0;
    for (let i = 1; i <= 300; i++) {
      const t = i / 300, u = 1 - t;
      const p = [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
      len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      pts.push([p, len]);
      prev = p;
    }
    const gap = r * 2.08;
    let out = `<path d="M${p0}Q${c} ${p1}" fill="none" stroke="#2b1d18" stroke-opacity=".35" stroke-width=".7"/>`;
    let n = 0, k = 0;
    for (let d = gap / 2; d < len; d += gap, n++) {
      while (pts[k][1] < d) k++;
      const [x, y] = pts[k][0];
      out += bead(x, y, r * (0.94 + rnd() * 0.12), colourAt(pattern, n), id);
    }
    return out;
  }

  // a hanging strand straight down from (x, y): n beads, the last one a colour
  function dangle(x, y, n, r, last, id, body = 'w') {
    let out = `<path d="M${x} ${y}v${n * r * 2.05}" stroke="#2b1d18" stroke-opacity=".35" stroke-width=".6"/>`;
    for (let j = 0; j < n; j++) {
      const end = j === n - 1;
      out += bead(x + Math.sin(j * 0.9) * 0.35, y + r + j * r * 2.05, end ? r * 1.25 : r, end ? last : (j % 4 === 3 ? C.r : C[body]), id);
    }
    return out;
  }

  // an upside-down beaded triangle, the centre piece of a collar, with a fringe under it
  function pendant(cx, top, rows, r, id) {
    let out = '';
    const step = r * 2.05;
    for (let k = 0; k < rows; k++) {
      const count = rows - k;
      for (let i = 0; i < count; i++) {
        const x = cx + (i - (count - 1) / 2) * step;
        const edge = i === 0 || i === count - 1 || k === 0;
        const inner = k % 2 ? C.w : C.b;
        out += bead(x, top + k * step * 0.88, r, edge ? C.r : (k === rows - 2 ? C.k : inner), id);
      }
    }
    // a tassel that fans out from the tip of the triangle
    const tipY = top + (rows - 1) * step * 0.88 + r * 0.6, rr = r * 0.78, pitch = rr * 2.05;
    let fringe = '';
    [-26, -13, 0, 13, 26].forEach((deg, i) => {
      const a = (deg * Math.PI) / 180, n = 13 - Math.abs(i - 2) * 2;
      const ex = cx + Math.sin(a) * pitch * n, ey = tipY + Math.cos(a) * pitch * n;
      fringe += `<path d="M${cx} ${tipY}L${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#2b1d18" stroke-opacity=".35" stroke-width=".6"/>`;
      for (let j = 1; j <= n; j++) {
        const end = j === n;
        const col = end ? [C.r, C.b, C.r, C.b, C.r][i] : (j % 4 === 0 ? C.k : C.w);
        fringe += bead(cx + Math.sin(a) * pitch * j, tipY + Math.cos(a) * pitch * j, end ? rr * 1.35 : rr, col, id);
      }
    });
    out = fringe + out;   // strands sit behind the triangle
    return out;
  }

  function necklace(el, kind) {
    const id = ++uid;
    const big = kind === 'collar-big', corner = kind === 'corner';
    const W = corner ? 200 : 400;
    const strands = corner ? 4 : big ? 8 : 6;
    const r = corner ? 3 : big ? 3.1 : 3.3;
    const order = ['whiteK', 'blue', 'white', 'redrun', 'whiteB', 'blackW', 'white', 'blue'];
    let out = '', low = 0;
    for (let s = 0; s < strands; s++) {
      const sag = (corner ? 16 : big ? 26 : 22) + s * (corner ? 9 : big ? 9.5 : 10);
      const y0 = 2 + s * (corner ? 1.5 : 2);
      out += strandOn([-12, y0], [W / 2, y0 + sag * 2], [W + 12, y0], r, runs[order[s % order.length]], id);
      low = y0 + sag;
    }
    if (corner) out += dangle(W / 2, low + 3, 7, 2.6, C.r, id) + dangle(W / 2 - 7, low + 1, 5, 2.4, C.b, id) + dangle(W / 2 + 7, low + 1, 5, 2.4, C.k, id);
    else out += pendant(W / 2, low + r * 2.4, big ? 8 : 7, r * 1.08, id);
    const H = corner ? low + 50 : low + (big ? 140 : 130);
    el.innerHTML = svg(W, H.toFixed(0), id, out);
  }

  // a short beaded dangle (location corners) or a tassel of strands under a rosette (details)
  function strandEl(el, kind) {
    const id = ++uid;
    if (kind === 'tassel') {
      let out = '';
      for (let i = 0; i < 7; i++) out += dangle(30 + i * 7, 26, 8 + (i % 3) * 3, 2.6, [C.r, C.b, C.k][i % 3], id, i % 2 ? 'w' : 'k');
      out += rosetteSvg(51, 22, 22, id);
      el.innerHTML = svg(100, 150, id, out);
      return;
    }
    el.innerHTML = svg(20, 140, id, dangle(10, 0, 18, 3, C.r, id) );
  }

  function rosetteSvg(cx, cy, size, id) {
    const rings = [[0, 1, 7.5, C.r], [15, 8, 5.4, C.b], [26, 13, 5.2, C.w], [37, 19, 5, C.k], [47.5, 25, 4.7, C.r]];
    const sc = size / 50;
    let out = '';
    for (const [rad, n, r, col] of rings) for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 - Math.PI / 2;
      out += bead(cx + rad * sc * Math.cos(a), cy + rad * sc * Math.sin(a), +(r * sc).toFixed(2), col, id);
    }
    return out;
  }
  function rosette(el) {
    const id = ++uid;
    el.innerHTML = svg(100, 100, id, rosetteSvg(50, 50, 50, id));
  }

  // a wavy line of small beads that ends in a little rosette next to the words
  function flourish(el, side) {
    const id = ++uid;
    let out = '';
    for (let x = 4; x < 92; x += 3.7) {
      const y = 13 + Math.sin(x / 11) * 4.5 * (x / 92);
      const n = Math.round((x - 4) / 3.7);
      out += bead(x, y, 1.7, n % 6 === 5 ? C.r : n % 6 === 2 ? C.b : '#ebe3d3', id);
    }
    out += rosetteSvg(101, 13, 9, id) + dangle(101, 22, 3, 1.6, C.r, id);
    el.innerHTML = svg(112, 32, id, `<g${side === 'r' ? ' transform="matrix(-1 0 0 1 112 0)"' : ''}>${out}</g>`);
  }

  // torn paper: a ragged top edge, filled below in the CSS colour
  function torn(el) {
    const id = ++uid;
    let d = 'M0 100V', y = 22;
    const pts = [];
    for (let x = 0; x <= 400; x += 2.5) {
      y += (rnd() - 0.5) * 3.2 + (22 - y) * 0.08;
      if (rnd() < 0.04) y -= 4 + rnd() * 5;   // the odd deeper tear
      pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    d += `${pts[0].split(' ')[1]}L${pts.join('L')}V100Z`;
    el.innerHTML = `<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="t${id}" x="-2%" y="-20%" width="104%" height="140%">`
      + `<feTurbulence type="fractalNoise" baseFrequency=".9 .25" numOctaves="2" seed="${id}"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs>`
      + `<path d="${d}" fill="#fff" fill-opacity=".9" transform="translate(0 -1.6)" filter="url(#t${id})"/>`
      + `<path d="${d}" fill="currentColor" filter="url(#t${id})"/></svg>`;
  }

  $$('[data-necklace]').forEach((el) => necklace(el, el.dataset.necklace));
  $$('[data-strand]').forEach((el) => strandEl(el, el.dataset.strand));
  $$('[data-rosette]').forEach(rosette);
  $$('[data-flourish]').forEach((el) => flourish(el, el.dataset.flourish));
  $$('[data-torn]').forEach(torn);

  /* ---------- Falling beads over the top of the page ---------- */
  (function falling() {
    if (isStatic || reduceMotion) return;
    const box = $('#falling');
    const colours = [C.r, C.b, C.w, C.k, C.r, C.w];
    for (let i = 0; i < 18; i++) {
      const b = document.createElement('i');
      const size = rand(0.6, 1.25);
      const x0 = rand(0, 38);
      const dur = rand(10, 19);
      b.style.cssText = `width:${size.toFixed(2)}rem;height:${size.toFixed(2)}rem;background:${colours[i % colours.length]};`
        + `--x0:${x0.toFixed(1)}rem;--x1:${(x0 + rand(-4, 4)).toFixed(1)}rem;--fall:${box.offsetHeight + 60}px;`
        + `animation-duration:${dur.toFixed(1)}s;animation-delay:${(-rand(0, dur)).toFixed(1)}s;${size < 0.8 ? 'filter:blur(.05rem);opacity:.85;' : ''}`;
      box.appendChild(b);
    }
    addEventListener('resize', () => $$('i', box).forEach((b) => b.style.setProperty('--fall', `${box.offsetHeight + 60}px`)));
  })();

  /* ---------- Scroll reveal ---------- */
  let pending = [];
  let revealRaf = 0;
  function checkReveals() {
    revealRaf = 0;
    const line = innerHeight * 0.92;
    pending = pending.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < line && r.bottom > 0) { el.classList.add('is-in'); return false; }
      return true;
    });
  }
  const queueReveals = () => { if (pending.length && !revealRaf) revealRaf = requestAnimationFrame(checkReveals); };
  function startReveals() {
    pending = $$('.reveal, #swatches');
    addEventListener('scroll', queueReveals, { passive: true });
    addEventListener('resize', queueReveals);
    checkReveals();
  }

  /* ---------- Programme: the line fills and a turquoise bead follows the scroll ---------- */
  (function timeline() {
    const list = $('#timeline');
    const items = $$('.timeline__item', list);
    const fill = $('#timelineFill');
    const bead = $('#timelineBead');
    const track = $('.timeline__track', list);
    let target = 0, current = 0, raf = 0;
    function paint() {
      raf = 0;
      const r = track.getBoundingClientRect();
      const row = items[1].offsetTop - items[0].offsetTop;
      const visible = r.top < innerHeight && r.bottom > 0;
      target = isStatic ? r.height : Math.max(0, Math.min(r.height, innerHeight * 0.5 - r.top));
      current += (target - current) * (isStatic || reduceMotion ? 1 : 0.2);
      if (Math.abs(target - current) < 0.3) current = target;
      fill.style.height = `${current}px`;
      bead.style.transform = `translate3d(0, ${current}px, 0)`;
      items.forEach((it, i) => { if (current >= i * row - 2 && (visible || isStatic)) it.classList.add('is-on'); });
      if (current !== target) raf = requestAnimationFrame(paint);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    kick();
  })();

  /* ---------- Music (Somagwaza): the button shows only once the recording loads ---------- */
  const audio = $('#audio');
  const musicBtn = $('#music');
  audio.addEventListener('loadedmetadata', () => { musicBtn.hidden = false; });
  function setMusic(on) {
    const done = () => {
      const playing = !audio.paused;
      musicBtn.classList.toggle('is-playing', playing);
      musicBtn.setAttribute('aria-pressed', String(playing));
      musicBtn.setAttribute('aria-label', playing ? 'Pause Somagwaza' : 'Play Somagwaza');
    };
    if (on) audio.play().then(done, done); else { audio.pause(); done(); }
  }
  musicBtn.addEventListener('click', () => setMusic(audio.paused));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { audio.dataset.resume = '1'; setMusic(false); }
    else if (!document.hidden && audio.dataset.resume) { delete audio.dataset.resume; setMusic(true); }
  });

  /* ---------- Envelope intro ---------- */
  const intro = $('#intro');
  let opened = false, opening = false;
  function reveal() {
    if (opened) return;
    opened = true;
    intro.classList.add('is-done');
    body.classList.remove('is-locked', 'pre-open');
    body.classList.add('is-open');
    startReveals();
    setTimeout(() => intro.remove(), 900);
  }
  function openEnvelope() {
    if (opening || opened) return;
    opening = true;
    setMusic(true);
    if (reduceMotion) return reveal();
    intro.classList.add('is-opening');   // seal goes, flap opens, card rises
    setTimeout(reveal, 2500);
  }
  intro.addEventListener('click', openEnvelope);
  intro.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
  });

  if (isStatic) {
    body.classList.add('is-static');
    intro.remove();
    opened = true;
    body.classList.remove('is-locked', 'pre-open');
    body.classList.add('is-open');
    $$('.reveal, #swatches').forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Reply sheet ---------- */
  const sheet = $('#sheet');
  const form = $('#rsvpForm');
  const thanks = $('#thanks');
  const guestsRow = $('#guestsRow');
  const guestsCount = $('#guestsCount');
  const MAX_GUESTS = 10;
  let guests = 1, lastFocus = null;

  function openSheet() {
    lastFocus = document.activeElement;
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    body.classList.add('is-locked');
    setTimeout(() => { if (!form.hidden) form.elements.name.focus({ preventScroll: true }); }, 450);
  }
  function closeSheet() {
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $('#openRsvp').addEventListener('click', openSheet);
  $$('[data-close]', sheet).forEach((el) => el.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeSheet(); });

  function setGuests(n) {
    guests = Math.max(1, Math.min(MAX_GUESTS, n));
    guestsCount.textContent = guests;
  }
  $('#guestsMinus').addEventListener('click', () => setGuests(guests - 1));
  $('#guestsPlus').addEventListener('click', () => setGuests(guests + 1));

  form.addEventListener('change', (e) => {
    if (e.target.name !== 'attending') return;
    guestsRow.hidden = e.target.value !== 'yes';
    $('.attend', form).classList.remove('is-invalid');
  });
  form.elements.name.addEventListener('input', (e) => e.target.closest('.field').classList.remove('is-invalid'));

  function showThanks(data) {
    const first = data.name.split(/\s+/)[0];
    $('#thanksTitle').textContent = `Enkosi, ${first}`;
    $('#thanksText').textContent = data.attending === 'yes'
      ? `Your reply for ${data.guests} guest${data.guests === 1 ? '' : 's'} is noted.\nWe look forward to welcoming\nyou on 19 December.`
      : 'Your reply is noted.\nWe are sorry you can’t be with us;\nyou will be missed.';
    form.hidden = true;
    thanks.hidden = false;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const attending = form.elements.attending.value;
    form.elements.name.closest('.field').classList.toggle('is-invalid', !name);
    $('.attend', form).classList.toggle('is-invalid', !attending);
    if (!name) return form.elements.name.focus();
    if (!attending) return;

    const data = {
      name,
      phone: form.elements.phone.value.trim(),
      attending,
      guests: attending === 'yes' ? guests : 0,
      note: form.elements.note.value.trim(),
      sentAt: new Date().toISOString(),
    };
    try { localStorage.setItem('rsvp', JSON.stringify(data)); } catch (_) { /* private mode */ }
    if (RSVP_WHATSAPP) {
      const lines = [
        `Umgidi ka Lukhanyo, 19.12.2026: ${data.attending === 'yes' ? `Ndiyeza, ${data.guests} guest${data.guests === 1 ? '' : 's'}` : 'Andizi, I can’t make it'}.`,
        `Name: ${data.name}`,
        data.phone && `Phone: ${data.phone}`,
        data.note && `Message: ${data.note}`,
      ].filter(Boolean);
      window.open(`https://wa.me/${RSVP_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    }
    showThanks(data);
  });
})();
