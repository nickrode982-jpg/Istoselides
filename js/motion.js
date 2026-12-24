// The page answers the visitor: the menu shrinks, each part appears once, a button goes back to the top. With a mouse there is also
// a light that follows it, cards that lean, a button that is pulled, a ring around the arrow and a softer wheel. On a phone the light
// and the lean follow the scrolling instead.
// Nothing here is needed to use the page, and whoever asks their device for less motion gets none of the movement.
{
const root = document.documentElement, all = s => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;

// back to top: always there on a wide screen, on a phone when scrolling up or at the end. Never over the builder or the sum of the prices
const up = document.createElement('button'); up.type = 'button'; up.className = 'up'; up.setAttribute('aria-label', root.lang === 'el' ? 'Πάνω' : 'Back to top');
up.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 12.5 10 7l5.5 5.5"/></svg>'; document.body.append(up);
up.onclick = () => { scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); document.querySelector('.brand').focus({ preventScroll: true }); };
const busy = all('#build,#total,.peek'); let last = scrollY, rising = false;
const place = () => {
  const y = Math.max(0, scrollY), h = innerHeight; if (Math.abs(y - last) > 4) { rising = y < last; last = y; }
  if (y > 60) root.classList.add('slim'); else if (y < 20) root.classList.remove('slim');
  up.classList.toggle('on', y > h * 1.2 && (rising || innerWidth > 1000 || y + h > root.scrollHeight - 80) && !busy.some(b => { const r = b.getBoundingClientRect(); return r.height && r.top < h && r.bottom > h - 90; }));
};
addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); place();

if (!still) {
  // what is below the screen waits and comes in once, when it is reached or passed: the margin above keeps a fast scroll from leaving gaps
  const show = (x, delay = 0) => { io.unobserve(x); x.classList.remove('wait'); x.animate([{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }], { duration: 700, delay, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }); };
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => show(e.target, Math.min(i, 3) * 80)), { rootMargin: '1000000px 0px -8%' });
  all('.band>.w>*,.band>ul,.sec>.w>*').forEach(x => { const r = x.getBoundingClientRect(); if (r.height && r.top > innerHeight && r.height < innerHeight * 2.5) { x.classList.add('wait'); io.observe(x); } });
  // a press or Tab shows it at once: moving in, it would slide from under the finger
  document.addEventListener('focusin', e => { const x = e.target.closest('.wait'); if (x) { io.unobserve(x); x.classList.remove('wait'); } });
}

const rooms = all('.hero,.sum,#mail,.top,.sec.dark,.dark-end'), cards = all('.own,.do,.me a,.opt'), phones = all('.phones a');
if (!still) { rooms.forEach(x => x.classList.add('glow')); cards.forEach(x => x.classList.add('lit')); }

if (!still && !mouse) {
  const row = document.querySelector('.phones'), near = new Set(), parts = phones.map(a => a.querySelector('.ph')); let due = false; parts.forEach(p => p.classList.add('leans'));
  const draw = () => {
    due = false; const w = innerWidth, h = innerHeight, boxes = [...near].map(c => [c, c.getBoundingClientRect()]), side = near.has(row) ? phones.map(a => a.getBoundingClientRect()) : [];
    for (const [c, r] of boxes) if (c !== row) { const y = h * .5 - r.top; c.style.setProperty('--x', cards.includes(c) ? r.width / 2 + 'px' : w * (.15 + .7 * Math.max(0, Math.min(1, y / r.height))) + 'px'); c.style.setProperty('--y', y + 'px'); }
    side.forEach((r, i) => { const v = Math.max(-1, Math.min(1, (r.left + r.width / 2 - w / 2) / (w / 2))); parts[i].style.transform = `perspective(1000px) rotateY(${(-9 * v).toFixed(2)}deg)`; });
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(draw); } };
  const io = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? near.add(e.target) : near.delete(e.target); }); ask(); }); [...rooms, ...cards, ...(row ? [row] : [])].forEach(x => io.observe(x));
  addEventListener('scroll', ask, { passive: true, capture: true }); addEventListener('resize', ask);
}

if (!still && mouse) {
  const pull = document.querySelector('#want,.open .btn');
  const ring = document.createElement('div'); ring.className = 'ring'; ring.setAttribute('aria-hidden', 'true'); document.body.append(ring);
  let x = 0, y = 0, rx, ry, over, due = false, at = [0, 0];
  const light = (list, reach) => list.forEach(c => { const r = c.getBoundingClientRect(), near = x > r.left - reach && x < r.right + reach && y > r.top - reach && y < r.bottom + reach; if (near || c.on) { c.on = near; c.style.setProperty('--x', near ? x - r.left + 'px' : '-999px'); c.style.setProperty('--y', near ? y - r.top + 'px' : '-999px'); } });
  // the place of the card itself, not of the part that leans: otherwise it would chase its own movement
  const lean = (box, part, most) => { box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = box.getBoundingClientRect(), to = v => (Math.max(-1, Math.min(1, v)) * most).toFixed(2); part.style.transform = `perspective(1000px) rotateX(${to(1 - 2 * (e.clientY - r.top) / r.height)}deg) rotateY(${to(2 * (e.clientX - r.left) / r.width - 1)}deg)`; }); box.addEventListener('pointerleave', () => { part.style.transform = ''; }); part.classList.add('leans'); };
  phones.forEach(a => lean(a, a.querySelector('.ph'), 8));
  const draw = () => {
    due = false; light(rooms, 0); light(cards, 220);
    let far = 0;
    if (pull) { const r = pull.getBoundingClientRect(), dx = x - (r.left + r.width / 2 - at[0]), dy = y - (r.top + r.height / 2 - at[1]), near = Math.abs(dx) < r.width / 2 + 70 && Math.abs(dy) < r.height / 2 + 70;
      at = [dx * .12, dy * .28].map((v, i) => { const d = (near ? Math.max(-14, Math.min(14, v)) : 0) - at[i]; far += Math.abs(d); return Math.abs(d) < .1 ? at[i] + d : at[i] + d * .2; }); pull.style.translate = at[0] || at[1] ? at.map(v => v.toFixed(1) + 'px').join(' ') : ''; }
    rx = rx === undefined ? x : rx + (x - rx) * .28; ry = ry === undefined ? y : ry + (y - ry) * .28; ring.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`;
    if (far + Math.abs(x - rx) + Math.abs(y - ry) > .5) ask();
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(draw); } };
  const aim = t => {
    if (t !== over && t?.closest) { over = t; const quiet = t.closest('dialog,iframe,textarea,select,input:not([type=radio],[type=checkbox],[type=range]),#build'), card = t.closest('.phones a'); ring.className = 'ring' + (quiet ? '' : ' on') + (card ? ' see' : t.closest('a,button,label,summary,input') ? ' big' : ''); ring.textContent = card ? 'Δείτε το' : ''; }
    ask();
  };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; aim(e.target); }, { passive: true });
  // the page can move under a mouse that stands still
  addEventListener('scroll', () => { if (over) aim(document.elementFromPoint(x, y)); }, { passive: true, capture: true });
  root.addEventListener('pointerleave', () => { over = null; ring.classList.remove('on'); });
  // inside a frame the mouse belongs to the other page, so the ring would stay behind at its edge
  root.addEventListener('pointerout', e => { if (e.relatedTarget?.tagName === 'IFRAME') { over = null; ring.classList.remove('on'); } });

  // the wheel glides; keys, links and touch stay the browser's own, and so does the wheel with Shift, which moves a row sideways, or while the page is pinched larger
  const s = document.createElement('script'); s.src = SITE.base + 'js/lenis.min.js';
  s.onload = () => {
    const l = new Lenis({ autoRaf: true, lerp: .14, allowNestedScroll: true, virtualScroll: ({ event }) => visualViewport.scale === 1 && !event.shiftKey }), rest = () => l.reset();
    // a glide that is still going would fight with a jump to another place
    addEventListener('click', rest, true); addEventListener('keydown', rest, true); addEventListener('focusin', rest, true);
    const go = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (...a) { rest(); return go.apply(this, a); };
  };
  document.head.append(s);
}
}
