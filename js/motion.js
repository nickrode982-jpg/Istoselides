// The page answers the visitor: the menu shrinks, each part appears once, a button goes back to the top and the sample phones lean.
// Nothing here is needed to use the page, and whoever asks their device for less motion gets none of the movement.
{
const root = document.documentElement, all = s => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;

// back to top: always there on a wide screen, on a phone when scrolling up or at the end. Never over the builder or the sum of the prices
const up = document.createElement('button'); up.type = 'button'; up.className = 'up'; up.setAttribute('aria-label', root.lang === 'el' ? 'Πάνω' : 'Back to top');
up.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 12.5 10 7l5.5 5.5"/></svg>'; document.body.append(up);
up.onclick = () => { scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); document.querySelector('.brand').focus({ preventScroll: true }); };
// the page behind a link is fetched as soon as the mouse or finger reaches it, so it is there when pressed
const got = new Set();
addEventListener('pointerover', e => { const a = e.target.closest?.('a[href]'); if (!a || a.origin !== location.origin || a.pathname === location.pathname || got.has(a.pathname)) return; got.add(a.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.pathname; document.head.append(l); }, { passive: true });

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

const phones = all('.phones a');

if (!still && !mouse) {
  const row = document.querySelector('.phones'), parts = phones.map(a => a.querySelector('.ph')); let due = false; parts.forEach(p => p.classList.add('leans'));
  const draw = () => {
    due = false; const w = innerWidth;
    phones.map(a => a.getBoundingClientRect()).forEach((r, i) => { const v = Math.max(-1, Math.min(1, (r.left + r.width / 2 - w / 2) / (w / 2))); parts[i].style.transform = `perspective(1000px) rotateY(${(-9 * v).toFixed(2)}deg)`; });
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(draw); } };
  if (row) { row.addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw(); }
}

if (!still && mouse) {
  // the place of the card itself, not of the part that leans: otherwise it would chase its own movement
  const lean = (box, part, most) => { box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = box.getBoundingClientRect(), to = v => (Math.max(-1, Math.min(1, v)) * most).toFixed(2); part.style.transform = `perspective(1000px) rotateX(${to(1 - 2 * (e.clientY - r.top) / r.height)}deg) rotateY(${to(2 * (e.clientX - r.left) / r.width - 1)}deg)`; }); box.addEventListener('pointerleave', () => { part.style.transform = ''; }); part.classList.add('leans'); };
  phones.forEach(a => lean(a, a.querySelector('.ph'), 8));
}
}
