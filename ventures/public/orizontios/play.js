// The puzzle to solve on a screen: one real input per square, so any keyboard and any screen reader works.
globalThis.PLAY = (box, doc, { done = () => {}, keep = '', give } = {}) => {
  const p = CROSS.build(doc), t = CROSS.T[doc.lang] || CROSS.T.el, el = doc.lang !== 'en', key = (x, y) => x + ',' + y, map = new Map(p.cells.map(z => [key(z.x, z.y), z])), esc = INK.esc; let dx = 1, now = null, over = false;
  const wordAt = (z, d) => p.words.find(w => w.dx === d && (d ? z.y === w.y && z.x >= w.x && z.x < w.x + w.a.length : z.x === w.x && z.y >= w.y && z.y < w.y + w.a.length));
  box.innerHTML = `<div class="grid" style="--w:${p.W};--h:${p.H}">${p.cells.map(z => `<label class="${z.s ? 'sec' : ''}" style="grid-area:${z.y + 1}/${z.x + 1}">${z.n ? `<i>${z.n}</i>` : ''}<input data-k="${key(z.x, z.y)}" maxlength="2" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${[wordAt(z, 1), wordAt(z, 0)].filter(Boolean).map(w => `${w.n} ${w.dx ? t.a : t.d}, ${(w.dx ? z.x - w.x : z.y - w.y) + 1}`).join('. ')}"></label>`).join('')}</div>
<p class="clue" role="status"></p>${p.secret.length ? `<div class="msg" aria-label="${t.s}">${(() => { let k = 0; return String(doc.hide).split(/\s+/).map(w => `<span>${[...CROSS.plain(w)].map(() => `<b data-s="${++k}"><small>${k}</small></b>`).join('')}</span>`).join(''); })()}</div>` : ''}
<div class="lists">${[1, 0].map(d => `<div><h3>${d ? t.a : t.d}</h3><ol>${p.words.filter(w => w.dx === d).map(w => `<li><button type="button" data-w="${w.i}"><b>${w.n}</b> ${esc(w.q || '…')}</button></li>`).join('')}</ol></div>`).join('')}</div>`;
  const inp = z => box.querySelector(`[data-k="${key(z.x, z.y)}"]`), all = [...box.querySelectorAll('input')], cell = i => map.get(i.dataset.k);
  const mark = () => { const w = now && wordAt(now, dx); for (const i of all) { const z = cell(i); i.parentNode.classList.toggle('lit', !!w && wordAt(z, dx) === w); } for (const b of box.querySelectorAll('[data-w]')) b.classList.toggle('lit', !!w && +b.dataset.w === w.i); box.querySelector('.clue').textContent = w ? `${w.n} ${dx ? t.a : t.d}: ${w.q || '…'} (${w.a.length})` : ''; };
  const go = (z, d) => { if (!z) return; now = z; if (d !== undefined) dx = d; if (!wordAt(z, dx)) dx = 1 - dx; inp(z).focus({ preventScroll: false }); inp(z).select(); mark(); };
  const step = n => go(map.get(key(now.x + dx * n, now.y + (1 - dx) * n)));
  const check = () => {
    for (const w of p.words) { let ok = true; for (let i = 0; i < w.a.length; i++) if (inp({ x: w.x + w.dx * i, y: w.y + (1 - w.dx) * i }).value !== w.a[i]) ok = false; box.querySelector(`[data-w="${w.i}"]`).classList.toggle('ok', ok); }
    p.secret.forEach((z, i) => { const b = box.querySelector(`[data-s="${i + 1}"]`), v = inp(z).value; b.classList.toggle('on', !!v); b.lastChild.nodeType === 3 && b.lastChild.remove(); if (v) b.append(v); });
    if (keep) try { localStorage.setItem(keep, JSON.stringify(all.map(i => i.value))); } catch {}
    if (!over && all.every(i => i.value === cell(i).c)) { over = true; box.classList.add('won'); [...box.querySelectorAll('label')].forEach((l, i) => l.style.setProperty('--i', i)); document.activeElement?.blur(); box.querySelector('.clue').textContent = el ? 'Λύθηκε!' : 'Solved!'; done(); }
  };
  box.onpointerdown = e => { const i = e.target.closest('label')?.querySelector('input'); if (i && document.activeElement === i) { dx = 1 - dx; go(cell(i)); } };
  box.onfocusin = e => { if (e.target.dataset.k && cell(e.target) !== now) { now = cell(e.target); if (!wordAt(now, dx)) dx = 1 - dx; mark(); } };
  box.oninput = e => { const i = e.target; if (!i.dataset.k) return; const v = CROSS.plain(i.value).slice(-1); i.value = v; if (v) step(1); check(); };
  box.onkeydown = e => { const m = { ArrowRight: [1, 1], ArrowLeft: [-1, 1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]; if (!now || !e.target.dataset.k) return; if (m) { e.preventDefault(); let z = now; do z = { x: z.x + (m[1] ? m[0] : 0), y: z.y + (m[1] ? 0 : m[0]) }; while (!map.has(key(z.x, z.y)) && z.x >= 0 && z.y >= 0 && z.x < p.W && z.y < p.H); go(map.get(key(z.x, z.y)), m[1]); } else if (e.key === 'Backspace' && !e.target.value) { e.preventDefault(); const z = map.get(key(now.x - dx, now.y - (1 - dx))); if (z) { inp(z).value = ''; go(z); check(); } } else if (e.key === ' ') { e.preventDefault(); dx = 1 - dx; go(now); } };
  box.onclick = e => { const b = e.target.closest('[data-w]'); if (b) { const w = p.words.find(w => w.i === +b.dataset.w); go(map.get(key(w.x, w.y)), w.dx); } };
  if (keep) try { (JSON.parse(localStorage.getItem(keep)) || []).forEach((v, i) => { if (all[i]) all[i].value = CROSS.plain(v).slice(0, 1); }); } catch {}
  if (give) p.words.slice(0, give).forEach(w => { for (let i = 0; i < w.a.length; i++) inp({ x: w.x + w.dx * i, y: w.y + (1 - w.dx) * i }).value = w.a[i]; });
  check(); return { p, help: () => { const i = now && !inp(now).value ? now : p.cells.find(z => inp(z).value !== z.c); if (i) { inp(i).value = i.c; go(i); check(); } } };
};
