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

  /* ---------- Beadwork ---------- */
  const C = { w: '#f3eee3', k: '#17110f', r: '#9c111b', b: '#1b8aa3', o: '#b4572b' };
  let uid = 0;
  // one round glass bead: its colour, a soft shadow at the bottom right, a light at the top left
  function beadSvg(cx, cy, r, col, id) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#s${id})"/>`;
  }
  function defs(id) {
    return `<defs><radialGradient id="s${id}" cx="35%" cy="30%" r="75%">`
      + '<stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".22" stop-color="#fff" stop-opacity=".18"/>'
      + '<stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient></defs>';
  }

  // A beaded band: black edges, white rows, then triangles in red, turquoise and black.
  // "fringe" adds strands hanging under every bead, longest in the middle.
  function band(el, kind) {
    const id = ++uid, P = 10, R = 4.55, COLS = 49;
    const triColour = (i) => [C.r, C.b, C.k][Math.floor(i / 6) % 3];
    const cell = (row, i) => {
      if (row === 0 || row === 6) return C.k;
      if (row === 1 || row === 5) return C.w;
      const t = row - 2, p = i % 6, d = Math.min(p, 5 - p);
      return d >= 2 - t ? triColour(i) : C.w;
    };
    let out = '', rows = 7;
    for (let row = 0; row < 7; row++) for (let i = 0; i < COLS; i++) out += beadSvg(P / 2 + i * P, P / 2 + row * P, R, cell(row, i), id);
    if (kind === 'fringe') {
      let longest = 0;
      for (let i = 0; i < COLS; i++) {
        const mid = Math.abs(i - (COLS - 1) / 2) / (COLS / 2);
        const n = Math.round(2 + (1 - mid) * 7);
        longest = Math.max(longest, n);
        for (let j = 0; j < n; j++) {
          const last = j === n - 1;
          out += beadSvg(P / 2 + i * P, P / 2 + (7 + j) * P, last ? R * 1.08 : R * .8, last ? [C.r, C.b, C.k][i % 3] : (j % 3 === 2 ? C.r : C.w), id);
        }
      }
      rows += longest;
    }
    el.innerHTML = `<svg viewBox="0 0 ${COLS * P} ${rows * P}" aria-hidden="true">${defs(id)}${out}</svg>`;
  }

  // A rosette: rings of beads around a red centre, like a beaded button.
  function rosette(el) {
    const id = ++uid;
    const rings = [[0, 1, 7.5, C.r], [15, 8, 5.2, C.b], [26, 13, 5, C.w], [37, 19, 4.9, C.k], [47, 25, 4.6, C.r]];
    let out = '';
    for (const [rad, n, r, col] of rings) {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 - Math.PI / 2;
        out += beadSvg((50 + rad * Math.cos(a)).toFixed(2), (50 + rad * Math.sin(a)).toFixed(2), r, col, id);
      }
    }
    el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${defs(id)}${out}</svg>`;
  }
  $$('[data-band]').forEach((el) => band(el, el.dataset.band));
  $$('[data-rosette]').forEach(rosette);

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
