// The sky over a place at a moment, and its poster. The same code draws the picture on the page and, on the server, the file for the printer.
// Star positions: d3-celestial (BSD) from the Hipparcos catalogue. Moon, planets and the turning of the earth: astronomy-engine (MIT).
globalThis.SKY = (() => {
  const A = globalThis.Astronomy, R = Math.PI / 180;
  // paper, ink, how strong the Milky Way is, colour of moon and planets
  const PAPER = [['#123a6b', '#ffffff', .085, '#ffe9a8', ['#1d4d86', '#0e2f59', '#081c38']], ['#ffffff', '#16233f', .055, '#b3872b', ['#c9d1de', '#5b6b8a', '#16233f']], ['#0a5157', '#f3fffb', .08, '#ffd98a', ['#136a70', '#083f44', '#052a2e']], ['#5b1a2e', '#fff4ef', .075, '#ffd3a1', ['#7a2a40', '#461021', '#2b0813']], ['#221a3a', '#f6f1ff', .075, '#f0c96a', ['#3a2f5e', '#191330', '#0d091c']], ['#f3d8d6', '#4a1c3b', .06, '#a3541f', ['#d9a7ab', '#8a4a68', '#4a1c3b']]];
  const WORDS = {
    el: { side: ['Β', 'Α', 'Ν', 'Δ'], P: { Mercury: 'Ερμής', Venus: 'Αφροδίτη', Mars: 'Άρης', Jupiter: 'Δίας', Saturn: 'Κρόνος' }, loc: 'el-GR', ns: ['Β', 'Ν'], ew: ['Α', 'Δ'] },
    en: { side: ['N', 'E', 'S', 'W'], P: { Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn' }, loc: 'en-GB', ns: ['N', 'S'], ew: ['E', 'W'] },
  };
  // the moment in universal time when the clocks of that place showed this hour; summer time of that year included, because the browser knows its history
  const utc = (at, tz) => {
    const want = Date.parse(at + 'Z'), f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    const shown = ms => { const p = Object.fromEntries(f.formatToParts(ms).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); };
    let ms = want; for (let i = 0; i < 3; i++) ms += want - shown(ms);
    return new Date(ms);
  };
  const vec = (ra, de) => { const c = Math.cos(de * R); return [c * Math.cos(ra * R), c * Math.sin(ra * R), Math.sin(de * R)]; };
  // everything of one moment that does not depend on the size of the paper
  const scene = (doc, data, look) => {
    const time = new A.AstroTime(utc(doc.at, doc.tz)), who = new A.Observer(doc.lat, doc.lng, 0), m = A.Rotation_EQJ_HOR(time, who).rot;
    // seen from below, as one looks up: north on top, east on the left. x to the right is west
    const hor = v => [0, 1, 2].map(j => m[0][j] * v[0] + m[1][j] * v[1] + m[2][j] * v[2]);
    // look: {az, alt} in degrees, standing and facing that way, instead of lying on the grass
    const a0 = (look?.az || 0) * R, a1 = (look?.alt || 0) * R, ca = Math.cos(a1), sa = Math.sin(a1), f = [ca * Math.cos(a0), -ca * Math.sin(a0), sa], r = [-Math.sin(a0), -Math.cos(a0), 0], v = [-sa * Math.cos(a0), sa * Math.sin(a0), ca], on = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const flat = look ? h => { const k = 1 + Math.max(on(h, f), -.999); return [on(h, r) / k, -on(h, v) / k]; } : h => { const k = 1 + Math.max(h[2], -.999); return [h[1] / k, -h[0] / k]; };
    const body = b => { const e = A.Equator(b, time, who, false, true).vec, l = Math.hypot(e.x, e.y, e.z); return hor([e.x / l, e.y / l, e.z / l]); };
    const pairs = l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push(flat(hor(vec(l[i], l[i + 1])))); return o; };
    const stars = []; for (let i = 0; i < data.stars.length; i += 4) { const h = hor(vec(data.stars[i], data.stars[i + 1])); if (h[2] > 0) stars.push([...flat(h), data.stars[i + 2], data.stars[i + 3]]); }
    const lines = data.lines.map(l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push(hor(vec(l[i], l[i + 1]))); return o; }).filter(l => l.some(h => h[2] > 0)).map(l => l.map(flat));
    const moon = body('Moon'), sun = body('Sun'), dot = moon[0] * sun[0] + moon[1] * sun[1] + moon[2] * sun[2], a = flat(moon), b = flat(moon.map((x, i) => x + .01 * (sun[i] - x * dot)));
    return {
      stars, lines, mw: data.mw.map(rings => rings.map(pairs)), pole: flat(hor(vec(192.86, 27.13))),
      moon: moon[2] > 0 && { p: a, lit: A.Illumination('Moon', time).phase_fraction, turn: Math.atan2(b[1] - a[1], b[0] - a[0]) },
      planets: ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].map(n => [n, body(n)]).filter(([, h]) => h[2] > 0).map(([n, h]) => [n, flat(h)]),
      sun: Math.asin(sun[2]) / R,
    };
  };
  const words = doc => {
    const w = WORDS[doc.lang], [day, clock] = doc.at.split('T'), deg = (x, s) => `${Math.abs(x).toFixed(2).replace('.', doc.lang === 'el' ? ',' : '.')}° ${s[x < 0 ? 1 : 0]}`;
    return { day: new Date(day + 'T12:00Z').toLocaleDateString(w.loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), clock, at: `${deg(doc.lat, w.ns)}, ${deg(doc.lng, w.ew)}` };
  };
  const inside = (rings, x, y) => { let n = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) n = !n; return n; };
  // the land under the sky: far ridges and a near one, always the same for the same place. Heights from 0 to about 1
  const land = (seed, n) => { const h = i => { const x = Math.sin((seed + i) * 127.1) * 43758.5453; return x - Math.floor(x); }, a = h(n) * 6.3, b = h(n + 7) * 6.3, c = h(n + 13) * 6.3; return t => .5 + .28 * Math.sin(t * (2.1 + h(n + 3)) + a) + .16 * Math.sin(t * (5.3 + 2 * h(n + 4)) + b) + .06 * Math.sin(t * 13 + c); };
  const seedOf = d => Math.round((d.lat * 7 + d.lng * 13) * 10) % 997;

  // The poster as a list of shapes, the same on the screen and in the print file. doc.s: 0 the whole dome, 1 the view to one side with the land, 2 the same through an arched window
  const SIZE = { '50x70': [500, 700, 3], '30x40': [300, 400, 3], a4: [210, 297, 0], phone: [71, 154, 0] }, HOME = '#ffcf6b';
  const view = doc => (doc.s ? { az: doc.az, alt: doc.s === 2 ? 34 : 38 } : null);
  const poster = (doc, data, size, opt) => {
    const [W, H, bleed] = SIZE[size], sh = INK.sheet(W, H, { bleed, ...opt }), s = scene(doc, data, view(doc)), [paper, ink, haze, gold, earth] = PAPER[doc.c], w = WORDS[doc.lang], u = W / 100, t = words(doc), phone = size === 'phone', n = x => +x.toFixed(2);
    sh.ground(paper);
    // where the sky sits and how large it is
    const box = doc.s === 1 ? { cx: W / 2, cy: H * .3, c: Math.max(W * .82, H * .56), h: H * .72 } : doc.s === 2 ? { cx: W / 2, cy: H * .33, c: H * .5, h: H * .56 } : { cx: W / 2, cy: phone ? H * .52 : Math.min(50 * u, H * .385), c: Math.min(41 * u, H * .3) }, { cx, cy, c } = box, at = q => [cx + q[0] * c, cy + q[1] * c];
    const ax = 13 * u, aw = 74 * u, atop = phone ? H * .27 : 9 * u, abot = phone ? H * .74 : H * .69, arch = `M${n(ax)} ${n(abot)}L${n(ax)} ${n(atop + aw / 2)}C${n(ax)} ${n(atop + aw * .224)} ${n(ax + aw * .224)} ${n(atop)} ${n(W / 2)} ${n(atop)}C${n(ax + aw * .776)} ${n(atop)} ${n(ax + aw)} ${n(atop + aw * .224)} ${n(ax + aw)} ${n(atop + aw / 2)}L${n(ax + aw)} ${n(abot)}Z`;
    sh.clip(doc.s === 0 ? INK.circle(cx, cy, c) : doc.s === 1 ? INK.rect(-bleed, -bleed, W + 2 * bleed, H + 2 * bleed) : arch);
    if (doc.s === 2) sh.path(arch, { fill: ink, op: .07 });
    const seen = doc.s === 0 ? () => true : q => { const [x, y] = at(q); return x > -9 && x < W + 9 && y > -9 && y < H; };
    for (const [i, rings] of s.mw.entries()) {
      let d = ''; const line = r => r.map((q, j) => { const [x, y] = at(q); return (j ? 'L' : 'M') + n(Math.max(-9e4, Math.min(9e4, x))) + ' ' + n(Math.max(-9e4, Math.min(9e4, y))); }).join('') + 'Z'; for (const r of rings) d += line(r);
      // the outline of a band that runs round the point behind us comes out inside out; the pole of the galaxy is never in the band, so it tells
      if (inside(rings, ...s.pole)) d += INK.rect(-9e4, -9e4, 18e4, 18e4); sh.path(d, { fill: ink, rule: 1, op: i ? haze : haze * .55 });
    }
    if (doc.lines) sh.path(s.lines.filter(l => l.some(seen)).map(l => INK.line(...l.flatMap(at))).join(''), { stroke: ink, sw: .11 * u, op: .5 });
    const k = c / (41 * u), dot = m => .066 * u * Math.max(.7, 6.6 - m) ** 1.15 * Math.sqrt(k);
    // a ring of paper round each star keeps the lines from touching it
    if (doc.lines) sh.path(s.stars.filter(q => q[2] < 4 && seen(q)).map(q => INK.circle(...at(q), dot(q[2]) + .17 * u)).join(''), { fill: paper });
    const by = {}; for (const q of s.stars) if (seen(q)) (by[Math.min(1, .45 + (6 - q[2]) * .16).toFixed(1)] ||= []).push(INK.circle(...at(q), dot(q[2]))); for (const [op, l] of Object.entries(by)) sh.path(l.join(''), { fill: ink, op: +op });
    s.planets.forEach(([name, q], i) => {
      if (!seen(q)) return; const [x, y] = at(q), up = s.planets.slice(0, i).some(([, o]) => Math.hypot(o[0] - q[0], o[1] - q[1]) < .1) ? -3 : 0, side = doc.s === 0 ? (q[0] > .72 ? -1 : q[0] < -.72 ? 1 : 0) : 0;
      sh.circle(x, y, .55 * u, { fill: gold }).text(w.P[name], x + side * 1.1 * u, y + ((side ? .4 : 2.1) + up) * u, { font: 'Commissioner500', size: 1.15 * u, fill: gold, at: side < 0 ? 'end' : side ? 'start' : 'middle' });
    });
    if (s.moon && seen(s.moon.p)) {
      // the lit side looks at the sun; the edge of the shadow is half an ellipse
      const [x, y] = at(s.moon.p), r = 2.1 * u, C = Math.cos(s.moon.turn), S = Math.sin(s.moon.turn), P = (a, b) => `${n(x + (a * C - b * S) * r)} ${n(y + (a * S + b * C) * r)}`, e = 1 - 2 * s.moon.lit, K = .5523;
      sh.circle(x, y, r + .5 * u, { fill: paper }).circle(x, y, r, { stroke: gold, sw: .12 * u }).path(`M${P(0, -1)}C${P(K, -1)} ${P(1, -K)} ${P(1, 0)}C${P(1, K)} ${P(K, 1)} ${P(0, 1)}C${P(e * K, 1)} ${P(e, K)} ${P(e, 0)}C${P(e, -K)} ${P(e * K, -1)} ${P(0, -1)}Z`, { fill: gold });
    }
    const seed = seedOf(doc), hills = (base, amp) => { for (const [i, col] of earth.entries()) { const f = land(seed, i * 20), y = X => base + i * amp * .62 - f(X / W * (1.6 - i * .3) + i) * amp, pts = []; for (let x = -bleed - 2; x <= W + bleed + 2; x += W / 60) pts.push(n(x), n(y(x))); sh.path(INK.line(...pts) + `L${n(W + bleed + 2)} ${H + bleed}L${-bleed - 2} ${H + bleed}Z`, { fill: col }); if (i === earth.length - 2) { const X = W * (.3 + (seed % 40) / 100), Y = y(X) + .5 * u, z = 1.5 * u; sh.path(`M${n(X - z)} ${n(Y)}L${n(X - z)} ${n(Y - z * 1.1)}L${n(X)} ${n(Y - z * 1.9)}L${n(X + z)} ${n(Y - z * 1.1)}L${n(X + z)} ${n(Y)}Z`, { fill: earth.at(-1) }).rect(X - z * .3, Y - z * .95, z * .6, z * .6, { fill: HOME }); } } };
    if (doc.s) hills(box.h, (doc.s === 1 ? 13 : 9) * u); sh.end();
    if (doc.s === 0) {
      sh.circle(cx, cy, c, { stroke: ink, sw: .22 * u }).circle(cx, cy, c + 1.1 * u, { stroke: ink, sw: .08 * u });
      let d = ''; for (let i = 0; i < 36; i++) if (i % 9) { const a = i * 10 * R, r = c + 1.1 * u; d += INK.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + .5 * u), cy + Math.sin(a) * (r + .5 * u)); } sh.path(d, { stroke: ink, sw: .08 * u });
      [[0, -1], [-1, 0], [0, 1], [1, 0]].forEach(([x, y], i) => sh.text(w.side[i], cx + x * (c + 3 * u), cy + y * (c + 3 * u) + .6 * u, { font: 'Commissioner500', size: 1.7 * u, fill: ink }));
    }
    const on = doc.s === 1 ? (parseInt(earth.at(-1).slice(1), 16) > 0x999999 ? ink : '#ffffff') : ink, top = doc.s === 0 ? cy + c + 5 * u : doc.s === 1 ? H * .78 : abot + 2 * u; let y = phone ? top + (doc.s === 1 ? 5 : 9) * u : doc.s === 1 ? top + 5 * u : top + (H - 6 * u - top) * .36;
    if (doc.title) { sh.text(doc.title, cx, y, { font: 'Didot', size: (phone ? 9 : 8.4) * u, max: 84 * u, fill: on }); y += 2 * u; }
    if (doc.line) for (const l of INK.wrap(sh, doc.line, 'Didot', 2.7 * u, 70 * u).slice(0, 4)) { y += 3.7 * u; sh.text(l, cx, y, { font: 'Didot', size: 2.7 * u, fill: on }); }
    const foot = phone ? y + 7 * u : Math.max(y + 5.5 * u, H - 9.5 * u); sh.text([doc.place, t.day, t.clock].filter(Boolean).join(', '), cx, foot, { font: 'Commissioner500', size: 2 * u, fill: on, max: 84 * u }).toString(); sh.text(t.at, cx, foot + 2.8 * u, { font: 'Commissioner500', size: 1.5 * u, fill: on, op: .75 });
    return sh;
  };
  return { PAPER, HOME, SIZE, WORDS, utc, scene, poster, words, inside, land, seedOf };
})();
