// Builds a crossword from anyone's words, always the same one for the same words, so the paper and the phone agree. Also draws its print sheets.
globalThis.CROSS = (() => {
  const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-ZΑ-Ω0-9]/g, '');
  const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const seedOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const at = (x, y) => x + ',' + y;
  // may the word lie here? It must cross something, agree with it, and touch nothing else
  const fits = (g, a, x, y, dx, dy) => {
    let cross = 0; if (g.has(at(x - dx, y - dy)) || g.has(at(x + dx * a.length, y + dy * a.length))) return 0;
    for (let i = 0; i < a.length; i++) { const cx = x + dx * i, cy = y + dy * i, c = g.get(at(cx, cy)); if (c) { if (c !== a[i]) return 0; cross++; } else if (g.has(at(cx + dy, cy + dx)) || g.has(at(cx - dy, cy - dx))) return 0; }
    return cross === a.length ? 0 : cross;
  };
  const attempt = (words, rnd, first) => {
    const g = new Map(), put = [], b = { x0: 0, y0: 0, x1: 0, y1: 0 }, lay = (w, x, y, dx) => { const dy = 1 - dx; [...w.a].forEach((c, i) => g.set(at(x + dx * i, y + dy * i), c)); put.push({ ...w, x, y, dx }); b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x + dx * (w.a.length - 1)); b.y1 = Math.max(b.y1, y + dy * (w.a.length - 1)); };
    const left = [...words].sort((p, q) => q.a.length - p.a.length + (rnd() - .5) * 5); lay(left.shift(), 0, 0, first);
    for (let pass = 0; pass < 3 && left.length; pass++) for (let k = 0; k < left.length; k++) {
      const w = left[k]; let best = null;
      for (const [key, c] of g) for (let i = 0; i < w.a.length; i++) if (w.a[i] === c) { const [x, y] = key.split(',').map(Number); for (const dx of [0, 1]) { const dy = 1 - dx, sx = x - dx * i, sy = y - dy * i, n = fits(g, w.a, sx, sy, dx, dy); if (!n) continue; const W = Math.max(b.x1, sx + dx * (w.a.length - 1)) - Math.min(b.x0, sx) + 1, H = Math.max(b.y1, sy + dy * (w.a.length - 1)) - Math.min(b.y0, sy) + 1, v = n * 14 - Math.max(W, H) * 2.2 - Math.abs(W - H) - W * H * .05 + rnd() * 3; if (!best || v > best.v) best = { v, x: sx, y: sy, dx }; } }
      if (best) { lay(w, best.x, best.y, best.dx); left.splice(k--, 1); }
    }
    const W = b.x1 - b.x0 + 1, H = b.y1 - b.y0 + 1, letters = put.reduce((n, w) => n + w.a.length, 0);
    return { g, put, left, b, W, H, v: put.length * 100 + (letters - g.size) * 26 - Math.max(W, H) * 9 - Math.abs(W - H) * 4 };
  };
  const build = doc => {
    const seen = new Set(), words = doc.words.map((w, i) => ({ a: plain(w.a), q: String(w.q || '').trim(), raw: w.a, i })).filter(w => w.a.length > 1 && w.a.length < 16 && !seen.has(w.a) && seen.add(w.a));
    if (!words.length) return { cells: [], words: [], left: [], W: 0, H: 0, secret: [], missing: '' };
    const rnd = rng(seedOf(words.map(w => w.a).join() + (doc.seed || 0))); let best; for (let n = 0; n < 160; n++) { const t = attempt(words, rnd, n % 2); if (!best || t.v > best.v) best = t; }
    const { b, W, H } = best, num = new Map(); let n = 0; const starts = new Map(); for (const w of best.put) { const k = at(w.x - b.x0, w.y - b.y0); starts.set(k, [...(starts.get(k) || []), w]); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (starts.has(at(x, y))) num.set(at(x, y), ++n);
    const cells = [...best.g].map(([k, c]) => { const [x, y] = k.split(',').map(Number); return { x: x - b.x0, y: y - b.y0, c, n: num.get(at(x - b.x0, y - b.y0)) }; }).sort((p, q) => p.y - q.y || p.x - q.x);
    const out = best.put.map(w => ({ a: w.a, q: w.q, raw: w.raw, i: w.i, x: w.x - b.x0, y: w.y - b.y0, dx: w.dx, n: num.get(at(w.x - b.x0, w.y - b.y0)) })).sort((p, q) => p.n - q.n);
    // the hidden message: each of its letters gets a square of the grid, spread around and never the same twice
    const used = new Set(), secret = [], pick = rng(seedOf(String(doc.hide) + W + H)); let missing = '';
    for (const c of plain(doc.hide)) { const free = cells.filter(z => z.c === c && !used.has(z)); if (!free.length) { missing += c; continue; } const z = free[Math.floor(pick() * free.length)]; used.add(z); secret.push(z); z.s = secret.length; }
    if (missing) { for (const z of secret) delete z.s; secret.length = 0; }
    return { cells, words: out, left: best.left.map(w => w.raw), W, H, secret, missing: [...new Set(missing)].join(' ') };
  };

  const T = { el: { a: 'Οριζοντίως', d: 'Κάθετα', s: 'Το κρυμμένο μήνυμα', sol: 'Η λύση', p: 'Και στο κινητό' }, en: { a: 'Across', d: 'Down', s: 'The hidden message', sol: 'Solution', p: 'Also on your phone' } }, COL = ['#1f3fd1', '#c2185b', '#00695c', '#d84315'];
  const board = (s, p, x0, y0, c, { solved, ink, hand = 'Mansalva' }) => {
    for (const z of p.cells) {
      const x = x0 + z.x * c, y = y0 + z.y * c; s.rect(x, y, c, c, { fill: '#ffffff', stroke: '#111111', sw: c * .035 });
      if (z.s) s.circle(x + c / 2, y + c / 2, c * .43, { stroke: ink, sw: c * .035 });
      if (z.n) s.text(z.n, x + c * .08, y + c * .27, { font: 'Commissioner500', size: c * .24, fill: '#111111', at: 'start' });
      if (solved) s.text(z.c, x + c / 2, y + c * .76, { font: hand, size: c * .72, fill: ink }); else if (z.s) s.text(z.s, x + c * .92, y + c * .93, { font: 'Commissioner500', size: c * .2, fill: ink, at: 'end' });
    }
  };
  const answer = (s, p, doc, x, y, max, ink, solved, t) => {
    if (!p.secret.length) return; const words = String(doc.hide).split(/\s+/).map(plain).filter(Boolean), n = p.secret.length + (words.length - 1) * .5, c = Math.min(max / n, 9); let u = x + (max - n * c) / 2, k = 0;
    s.text(t.s, x + max / 2, y - 2.5, { font: 'Narrow500', size: 4.4, fill: '#111111' });
    for (const w of words) { for (const l of w) { s.rect(u, y, c, c, { fill: '#ffffff', stroke: ink, sw: .35 }); if (solved) s.text(l, u + c / 2, y + c * .76, { font: 'Mansalva', size: c * .72, fill: ink }); else s.text(++k, u + c * .9, y + c * .92, { font: 'Commissioner500', size: c * .24, fill: ink, at: 'end' }); u += c; } u += c * .5; }
  };
  // a4: the puzzle and its solution. poster: the solved puzzle, to hang
  const sheets = (doc, f, opt) => {
    const p = build(doc), t = T[doc.lang] || T.el, ink = COL[doc.c] || COL[0]; if (!p.cells.length) return null;
    if (f === 'poster') {
      const s = INK.sheet(300, 400, { bleed: 3, ...opt }); s.ground('#ffffff'); const c = Math.min(244 / p.W, 262 / p.H), x = 150 - p.W * c / 2, y = 60 + (262 - p.H * c) / 2;
      s.text(doc.n, 150, 42, { font: 'Narrow800', size: 27, fill: '#111111', max: 250 }); board(s, p, x, y, c, { solved: true, ink });
      if (doc.line) s.lines(doc.line, 150, 350, { font: 'Literata500', size: 7.6, fill: '#111111', max: 230, lead: 10.5 }); if (p.secret.length) s.text(String(doc.hide).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), 150, 385, { font: 'Narrow800', size: 10, fill: ink, max: 240, track: 1.4 });
      return [s];
    }
    if (f !== 'a4') return null;
    const one = solved => {
      const s = INK.sheet(210, 297, opt); s.ground('#ffffff'); s.rect(14, 14, 182, 20, { fill: '#111111' }); s.text(doc.n, 105, 28.4, { font: 'Narrow800', size: 15, fill: '#ffffff', max: 172 });
      let y = 42; if (solved) { s.text(t.sol, 105, y + 2, { font: 'Narrow800', size: 8, fill: ink }); y += 8; } else if (doc.line) y = s.lines(doc.line, 105, y + 1, { font: 'Literata500', size: 4.3, fill: '#111111', max: 170 }) + 2;
      const list = [[t.a, p.words.filter(w => w.dx)], [t.d, p.words.filter(w => !w.dx)]], size = p.words.length > 20 ? 3.3 : 3.8, lead = size * 1.36, col = 87, tall = l => l.reduce((n, w) => n + INK.wrap(s, w.q || '…', 'Literata500', size, col - 9).length * lead + .8, 0), need = solved ? 0 : Math.max(...list.map(([, l]) => tall(l))) + 12, foot = p.secret.length || opt?.qr ? 24 : 6, room = 283 - y - need - foot, c = Math.min(180 / p.W, room / p.H, 13);
      board(s, p, 105 - p.W * c / 2, y, c, { solved, ink }); y += p.H * c + 9;
      if (!solved) list.forEach(([h, l], i) => { const x = 14 + i * 95; let v = y; s.text(h, x, v, { font: 'Narrow800', size: 6.4, fill: ink, at: 'start' }); v += 6; for (const w of l) { s.text(w.n, x + 6, v, { font: 'Commissioner700', size, fill: '#111111', at: 'end' }); v = s.lines(w.q || '…', x + 8, v, { font: 'Literata500', size, lead, fill: '#111111', at: 'start', max: col - 9 }) + .8; } });
      answer(s, p, doc, 20, 274, opt?.qr ? 140 : 170, ink, solved, t); if (opt?.qr && !solved) { s.path(opt.qr(176, 262, 20), { fill: '#111111' }); s.text(t.p, 186, 286, { font: 'Commissioner500', size: 2.7, fill: '#111111' }); } return s;
    };
    return [one(false), one(true)];
  };
  return { plain, build, sheets, T, COL };
})();
