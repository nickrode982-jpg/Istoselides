// Draws the sky over a place at a moment, as a poster. The same code draws the picture on the page and the file for the printer.
// Star positions: d3-celestial (BSD) from the Hipparcos catalogue. Moon, planets and the turning of the earth: astronomy-engine (MIT).
globalThis.SKY = (() => {
  const A = globalThis.Astronomy, R = Math.PI / 180;
  // paper, ink, how strong the Milky Way is, colour of moon and planets
  const INK = [['#123a6b', '#ffffff', .085, '#ffe9a8'], ['#ffffff', '#16233f', .055, '#b3872b'], ['#0a5157', '#f3fffb', .08, '#ffd98a'], ['#5b1a2e', '#fff4ef', .075, '#ffd3a1'], ['#221a3a', '#f6f1ff', .075, '#f0c96a'], ['#f3d8d6', '#4a1c3b', .06, '#a3541f']];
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
  const scene = (doc, data) => {
    const time = new A.AstroTime(utc(doc.at, doc.tz)), who = new A.Observer(doc.lat, doc.lng, 0), m = A.Rotation_EQJ_HOR(time, who).rot;
    // seen from below, as one looks up: north on top, east on the left. x to the right is west
    const hor = v => [0, 1, 2].map(j => m[0][j] * v[0] + m[1][j] * v[1] + m[2][j] * v[2]);
    const flat = h => { const k = 1 + Math.max(h[2], -.999); return [h[1] / k, -h[0] / k]; };
    const body = b => { const e = A.Equator(b, time, who, false, true).vec, l = Math.hypot(e.x, e.y, e.z); return hor([e.x / l, e.y / l, e.z / l]); };
    const pairs = l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push(flat(hor(vec(l[i], l[i + 1])))); return o; };
    const stars = []; for (let i = 0; i < data.stars.length; i += 4) { const h = hor(vec(data.stars[i], data.stars[i + 1])); if (h[2] > 0) stars.push([...flat(h), data.stars[i + 2]]); }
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
  // the biggest size, up to max, at which the text fits the width
  const fit = (g, text, max, width, font) => { g.font = font(max); return Math.min(max, max * width / Math.max(1, g.measureText(text).width)); };
  const wrap = (g, text, width) => text.split('\n').flatMap(p => { const out = ['']; for (const w of p.split(' ')) { const t = out.at(-1) ? out.at(-1) + ' ' + w : w; if (out.at(-1) && g.measureText(t).width > width) out.push(w); else out[out.length - 1] = t; } return out; });

  // phone: a lock screen keeps its clock on top, so the sky sits lower
  const draw = (g, W, H, doc, s, { mark = '', phone = false } = {}) => {
    const [paper, ink, haze, gold] = INK[doc.c], w = WORDS[doc.lang], u = W / 100, c = Math.min(41 * u, H * .3), cx = W / 2, cy = phone ? H * .5 : Math.min(50 * u, H * .39), tau = 2 * Math.PI;
    g.save(); g.fillStyle = paper; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center';
    const at = ([x, y]) => [cx + x * c, cy + y * c];
    g.save(); g.beginPath(); g.arc(cx, cy, c, 0, tau); g.clip();
    for (const [i, rings] of s.mw.entries()) {
      g.globalAlpha = i ? haze : haze * .55; // the outermost outline is roughly drawn in the source
      const p = new Path2D(); for (const r of rings) { r.forEach((q, i) => (i ? p.lineTo(...at(q)) : p.moveTo(...at(q)))); p.closePath(); }
      // the outline of a band that runs round the point under our feet comes out inside out; the pole of the galaxy is never in the band, so it tells
      const flip = new Path2D(); flip.addPath(p); flip.rect(cx - 5e3 * c, cy - 5e3 * c, 1e4 * c, 1e4 * c);
      const [px, py] = at(s.pole); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const out = g.isPointInPath(p, px, py, 'evenodd'); g.restore();
      g.fill(out ? flip : p, 'evenodd');
    }
    if (doc.lines) { g.globalAlpha = .5; g.lineWidth = .11 * u; g.beginPath(); for (const l of s.lines) l.forEach((q, i) => (i ? g.lineTo(...at(q)) : g.moveTo(...at(q)))); g.stroke(); }
    g.globalAlpha = 1;
    // a ring of paper round each star keeps the lines from touching it
    if (doc.lines) { g.fillStyle = paper; for (const q of s.stars) if (q[2] < 4) { const [x, y] = at(q); g.beginPath(); g.arc(x, y, c * (.0016 * (6.6 - q[2]) ** 1.15 + .004), 0, tau); g.fill(); } }
    g.fillStyle = ink;
    for (const q of s.stars) { const [x, y] = at(q); g.globalAlpha = Math.min(1, .45 + (6 - q[2]) * .16); g.beginPath(); g.arc(x, y, c * .0016 * Math.max(.7, 6.6 - q[2]) ** 1.15, 0, tau); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = gold;
    for (const [i, [n, q]] of s.planets.entries()) {
      // two planets side by side: the second name goes above
      const [x, y] = at(q), up = s.planets.slice(0, i).some(([, o]) => Math.hypot(o[0] - q[0], o[1] - q[1]) < .1) ? -3 : 0;
      g.beginPath(); g.arc(x, y, .55 * u, 0, tau); g.fill(); g.font = `500 ${1.15 * u}px Commissioner`; g.textAlign = q[0] > .72 ? 'right' : q[0] < -.72 ? 'left' : 'center'; g.fillText(w.P[n], x + (q[0] > .72 ? -1.1 : q[0] < -.72 ? 1.1 : 0) * u, y + ((Math.abs(q[0]) > .72 ? .4 : 2.1) + up) * u);
    }
    g.textAlign = 'center';
    if (s.moon) {
      const [x, y] = at(s.moon.p), r = 2.1 * u, k = s.moon.lit; g.save(); g.translate(x, y); g.rotate(s.moon.turn);
      g.fillStyle = paper; g.beginPath(); g.arc(0, 0, r + .5 * u, 0, tau); g.fill(); g.strokeStyle = gold; g.lineWidth = .12 * u; g.beginPath(); g.arc(0, 0, r, 0, tau); g.stroke();
      // the lit side looks at the sun; the edge of the shadow is half an ellipse
      g.fillStyle = gold; g.beginPath(); g.arc(0, 0, r, -tau / 4, tau / 4); g.ellipse(0, 0, Math.abs(1 - 2 * k) * r, r, 0, tau / 4, -tau / 4, k < .5); g.fill(); g.restore();
    }
    g.restore();
    g.strokeStyle = g.fillStyle = ink; g.lineWidth = .22 * u; g.beginPath(); g.arc(cx, cy, c, 0, tau); g.stroke(); g.lineWidth = .08 * u; g.beginPath(); g.arc(cx, cy, c + 1.1 * u, 0, tau); g.stroke();
    // a mark every ten degrees round the horizon, as on a compass
    g.beginPath(); for (let i = 0; i < 36; i++) { const a = i * 10 * R, r = c + 1.1 * u, l = i % 9 ? .5 : 0; g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * (r + l * u), cy + Math.sin(a) * (r + l * u)); } g.stroke();
    g.font = `500 ${1.7 * u}px Commissioner`; g.textBaseline = 'middle';
    [[0, -1], [-1, 0], [0, 1], [1, 0]].forEach(([x, y], i) => g.fillText(w.side[i], cx + x * (c + 3 * u), cy + y * (c + 3 * u)));
    g.textBaseline = 'alphabetic';
    const t = words(doc), top = cy + c + 5 * u, didot = z => `400 ${z}px Didot`, small = z => `400 ${z}px Commissioner`; let y = phone ? top + 9 * u : top + (H - 6 * u - top) * .36;
    if (doc.title) { g.font = didot(fit(g, doc.title, (phone ? 9 : 8.4) * u, 84 * u, didot)); g.fillText(doc.title, cx, y); y += 2 * u; }
    if (doc.line) { g.font = didot(2.7 * u); for (const l of wrap(g, doc.line, 70 * u).slice(0, 4)) { y += 3.7 * u; g.fillText(l, cx, y); } }
    const foot = phone ? y + 7 * u : Math.max(y + 5.5 * u, H - 9.5 * u); g.font = `500 ${2 * u}px Commissioner`; g.fillText([doc.place, t.day, t.clock].filter(Boolean).join(', '), cx, foot); g.font = small(1.5 * u); g.globalAlpha = .75; g.fillText(t.at, cx, foot + 2.8 * u); g.globalAlpha = 1;
    if (mark) { g.globalAlpha = .16; g.translate(cx, H / 2); g.rotate(-.5); g.font = `600 ${7 * u}px Commissioner`; for (let i = -4; i < 5; i++) g.fillText(`${mark}     ${mark}     ${mark}`, i % 2 * 14 * u, i * 19 * u); }
    g.restore();
  };

  // A PDF with the poster as one lossless picture. It is drawn and packed in strips: a phone cannot hold fifty by seventy centimetres of dots at once.
  const pdf = async (cmW, cmH, doc, s, dpi = 300) => {
    const W = Math.round(cmW / 2.54 * dpi), H = Math.round(cmH / 2.54 * dpi), step = Math.floor(6e6 / W), pw = (W * 72 / dpi).toFixed(3), ph = (H * 72 / dpi).toFixed(3), can = document.createElement('canvas'), zip = new CompressionStream('deflate'), out = new Response(zip.readable).arrayBuffer(), w = zip.writable.getWriter();
    for (let y = 0; y < H; y += step) {
      const h = Math.min(step, H - y); can.width = W; can.height = h; const g = can.getContext('2d', { willReadFrequently: true }); g.translate(0, -y); draw(g, W, H, doc, s);
      const px = g.getImageData(0, 0, W, h).data, rgb = new Uint8Array(W * h * 3); if (px[3] !== 255) throw new Error('no memory');
      for (let i = 0, j = 0; i < px.length; i += 4) { rgb[j++] = px[i]; rgb[j++] = px[i + 1]; rgb[j++] = px[i + 2]; }
      await w.write(rgb);
    }
    can.width = can.height = 0; w.close(); const img = new Uint8Array(await out), page = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;
    const enc = new TextEncoder(), parts = [], at = []; let size = 0; const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; };
    add('%PDF-1.4\n%\u00ff\u00ff\n');
    [['<< /Type /Catalog /Pages 2 0 R >>'], ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'], [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Contents 4 0 R /Resources << /XObject << /I 5 0 R >> >> >>`], [`<< /Length ${page.length} >>`, page], [`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${img.length} >>`, img]]
      .forEach(([head, data], i) => { at.push(size); add(`${i + 1} 0 obj\n${head}\n`); if (data) { add('stream\n'); add(data); add('\nendstream\n'); } add('endobj\n'); });
    const xref = size; add('xref\n0 6\n0000000000 65535 f \n' + at.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  };
  const fonts = () => Promise.all(['400 20px Didot', '400 20px Commissioner', '500 20px Commissioner', '600 20px Commissioner'].flatMap(f => ['Αω', 'Az'].map(t => document.fonts.load(f, t))));
  return { INK, utc, scene, draw, pdf, fonts, words };
})();
