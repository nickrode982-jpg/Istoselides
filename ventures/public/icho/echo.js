// A voice as a drawing: how loud it was, moment by moment, in one of three hands. doc.w holds 240 loudness values from 0 to 99.
globalThis.ECHO = (() => {
  const P = [['#00747a', '#ffffff', '#ffd1c4'], ['#ff8f78', '#3b0a2a', '#3b0a2a'], ['#ffffff', '#003f45', '#e2503a'], ['#241a52', '#cfe9ff', '#ffb59e'], ['#ffd35c', '#1f2a6b', '#1f2a6b'], ['#f7c4d9', '#7b1238', '#7b1238']], T = 2 * Math.PI, HANDS = ['Δαχτυλίδια', 'Σπείρα', 'Κύματα'];
  const at = (w, t) => { const x = Math.max(0, Math.min(w.length - 1, t * (w.length - 1))), i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return (w[i] * (1 - k) + (w[i + 1] ?? w[i]) * k) / 99; };
  // now: 0 to 1, how much has been heard; what is still to come is drawn faintly
  const draw = (s, w, hand, cx, cy, R, ink, now = 1, sw = 1) => {
    const op = t => (t <= now ? {} : { op: .28 });
    if (hand === 1) {
      const turns = 11, n = 1320, r = t => R * (.1 + .9 * t), mid = [], thick = t => R * (.0035 + .032 * at(w, t)); for (let i = 0; i <= n; i++) mid.push(i / n);
      // equal lengths of line for equal times, so no moment is squeezed near the middle
      const ang = t => { const u = r(t) / R; return (u - .1) / .9 * turns * T; }, pos = u => Math.sqrt(u * (1 - .01) + .01) , side = (a, b, k) => { let d = ''; const go = (list, sign) => { for (const u of list) { const t = (pos(u) - .1) / .9, q = r(t) + sign * thick(u), A = ang(t) - Math.PI / 2; d += `${d ? 'L' : 'M'}${(cx + q * Math.cos(A)).toFixed(2)} ${(cy + q * Math.sin(A)).toFixed(2)}`; } }; const l = mid.filter(u => u >= a - 1e-9 && u <= b + 1e-9); if (l.length < 2) return; go(l, 1); go([...l].reverse(), -1); s.path(d + 'Z', { fill: ink, ...k }); };
      if (now >= 1) side(0, 1, {}); else { side(0, now, {}); side(now, 1, { op: .28 }); } return s;
    }
    if (hand === 2) {
      const rows = 26, per = 64; for (let j = 0; j < rows; j++) { const y = cy - R + 2 * R * (j + .5) / rows, half = Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)), pts = []; for (let i = 0; i <= per; i++) { const t = (j + i / per) / rows, a = at(w, t) * Math.sin(Math.PI * i / per) ** .5; pts.push(cx - half + 2 * half * i / per, y - a * R * .1 * Math.cos(i * 1.9) - a * R * .03 * Math.sin(i * .7)); } s.path(INK.line(...pts), { stroke: ink, sw: R * .009 * sw, ...op(j / rows) }); } return s;
    }
    const rings = 46, per = 96; for (let j = 0; j < rings; j++) { const t0 = j / rings, r = R * (.05 + .85 * (j / (rings - 1))), pts = []; for (let i = 0; i < per; i++) { const a = i / per * T, u = i / per, v = at(w, t0 + u / rings) * (1 - u) + at(w, t0) * u, k = v * R * .055; pts.push([cx + (r + k * (Math.sin(a * 3 + j * .33) + .7 * Math.sin(a * 5 - j * .21) + .5 * Math.sin(a * 8 + j * .5))) * Math.cos(a), cy + (r + k * (Math.sin(a * 3 + j * .33) + .7 * Math.sin(a * 5 - j * .21) + .5 * Math.sin(a * 8 + j * .5))) * Math.sin(a)]); } s.path(INK.loop(pts), { stroke: ink, sw: R * (.0035 + .011 * at(w, t0 + .5 / rings)) * sw, ...op(t0) }); }
    return s;
  };
  const SIZE = { '30x40': [300, 400, 3], '50x70': [500, 700, 3], a4: [210, 297, 0], card: [148, 210, 0] };
  const sheet = (d, f, opt) => {
    const [W, H, bleed] = SIZE[f], s = INK.sheet(W, H, { bleed, ...opt }), [paper, ink, hot] = P[d.c], u = W / 100; s.ground(paper);
    draw(s, d.w, d.h, W / 2, H * .385, 40 * u, ink); let y = H * .385 + 40 * u + (H - (H * .385 + 40 * u)) * .27;
    s.text(d.n, W / 2, y, { font: 'Geologica600', size: 7 * u, max: 82 * u, fill: ink }); y += 2 * u; if (d.line) for (const l of INK.wrap(s, d.line, 'Geologica300', 2.9 * u, 74 * u).slice(0, 3)) { y += 4.1 * u; s.text(l, W / 2, y, { font: 'Geologica300', size: 2.9 * u, fill: ink }); }
    const q = Math.max(12 * u, 18), qx = W - 8 * u - q, qy = H - 7 * u - q; if (opt?.qr) { s.rect(qx - 1.2 * u, qy - 1.2 * u, q + 2.4 * u, q + 2.4 * u, { fill: '#ffffff' }); s.path(opt.qr(qx, qy, q), { fill: '#000000' }); } else s.rect(qx - 1.2 * u, qy - 1.2 * u, q + 2.4 * u, q + 2.4 * u, { stroke: ink, sw: .2 * u }).text('QR', qx + q / 2, qy + q / 2 + 1.2 * u, { font: 'Geologica300', size: 3.4 * u, fill: ink });
    s.text('Σκάναρε για να ακούσεις', 8 * u, H - 7 * u, { font: 'Geologica300', size: 2.1 * u, fill: ink, at: 'start' }); return s;
  };
  return { P, HANDS, SIZE, draw, sheet, at };
})();
