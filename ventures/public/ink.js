// A drawing in millimetres as a list of shapes, made by the same code in the browser and on the server.
// Here it becomes SVG for the screen; lib/pdf.mjs turns the same list into the print file, with every letter as an outline.
globalThis.INK = (() => {
  const n = x => +x.toFixed(3), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), K = .5523;
  // family, weight and CSS name of each lettering; the server has the outlines under the same key
  const FONTS = { Didot: ['Didot', 400], Commissioner500: ['Commissioner', 500], Commissioner700: ['Commissioner', 700], Oi: ['Oi', 400], Narrow500: ['Narrow', 500], Narrow800: ['Narrow', 800], Geologica300: ['Geologica', 300], Geologica600: ['Geologica', 600], Literata500: ['Literata', 500], Mansalva: ['Mansalva', 400], Display400: ['Display', 400], Display800: ['Display', 800] };
  const circle = (x, y, r) => `M${n(x - r)} ${n(y)}C${n(x - r)} ${n(y - r * K)} ${n(x - r * K)} ${n(y - r)} ${n(x)} ${n(y - r)}C${n(x + r * K)} ${n(y - r)} ${n(x + r)} ${n(y - r * K)} ${n(x + r)} ${n(y)}C${n(x + r)} ${n(y + r * K)} ${n(x + r * K)} ${n(y + r)} ${n(x)} ${n(y + r)}C${n(x - r * K)} ${n(y + r)} ${n(x - r)} ${n(y + r * K)} ${n(x - r)} ${n(y)}Z`;
  const rect = (x, y, w, h) => `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w)} ${n(y + h)}L${n(x)} ${n(y + h)}Z`;
  const line = (...p) => p.reduce((d, v, i) => d + (i % 2 ? ' ' + n(v) : (i ? 'L' : 'M') + n(v)), '');
  // a closed smooth curve through points
  const loop = pts => { const N = pts.length, p = i => pts[(i + N) % N]; let d = `M${n(p(0)[0])} ${n(p(0)[1])}`; for (let i = 0; i < N; i++) { const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; } return d + 'Z'; };
  let pen; const canvas = (t, font, size) => { pen ||= document.createElement('canvas').getContext('2d'); const [f, w] = FONTS[font]; pen.font = `${w} 100px ${f}`; return pen.measureText(t).width * size / 100; };
  const sheet = (w, h, { bleed = 0, measure = canvas } = {}) => {
    const all = [], s = {
      w, h, bleed, all, measure,
      width: (t, font, size, track = 0) => measure(t, font, size) + track * Math.max(0, [...t].length - 1),
      path: (d, o) => (d && all.push({ d, ...o }), s), circle: (x, y, r, o) => s.path(circle(x, y, r), o), rect: (x, y, a, b, o) => s.path(rect(x, y, a, b), o), line: (p, o) => s.path(line(...p), o),
      ground: c => s.rect(-bleed, -bleed, w + 2 * bleed, h + 2 * bleed, { fill: c }), clip: d => (all.push({ clip: d }), s), end: () => (all.push({ end: 1 }), s),
      // max: the letters get smaller until the line fits
      text: (t, x, y, { font, size, fill, at = 'middle', track = 0, max, rot = 0, op, sx = 1 }) => { t = String(t ?? ''); if (!t) return size; if (max) { const l = s.width(t, font, size, track) * sx; if (l > max) { track *= max / l; size *= max / l; } } all.push({ t, x: n(x), y: n(y), font, size: n(size), fill, at, track: n(track), rot, op, sx }); return size; },
      // breaks into lines no wider than max and returns the y after the last
      lines: (t, x, y, o) => { for (const l of wrap(s, t, o.font, o.size, o.max, o.track)) { s.text(l, x, y, { ...o, max: o.max }); y += o.lead || o.size * 1.3; } return y; },
    };
    return s;
  };
  const wrap = (s, t, font, size, max, track = 0) => String(t).split('\n').flatMap(p => { const out = []; let l = ''; for (const w of p.split(/\s+/).filter(Boolean)) { const m = l ? l + ' ' + w : w; if (l && s.width(m, font, size, track) > max) { out.push(l); l = w; } else l = m; } return l ? [...out, l] : out; });
  let id = 0;
  const svg = (s, { label = '', view } = {}) => {
    const b = s.bleed, at = { start: 'start', middle: 'middle', end: 'end' };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view || `0 0 ${s.w} ${s.h}`}" text-rendering="geometricPrecision" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>` + s.all.map(i => {
      if (i.clip) { id++; return `<clipPath id="ink${id}"><path d="${i.clip}"/></clipPath><g clip-path="url(#ink${id})">`; } if (i.end) return '</g>';
      const op = i.op === undefined ? '' : ` opacity="${i.op}"`;
      if (i.t !== undefined) { const [f, w] = FONTS[i.font]; return `<text x="${i.sx === 1 ? i.x : 0}" y="${i.sx === 1 ? i.y : 0}" font-family="${f}" font-weight="${w}" font-size="${i.size}" fill="${i.fill}" text-anchor="${at[i.at]}"${i.track ? ` letter-spacing="${i.track}"` : ''}${i.sx !== 1 ? ` transform="translate(${i.x} ${i.y}) scale(${i.sx} 1)"` : i.rot ? ` transform="rotate(${n(i.rot)} ${i.x} ${i.y})"` : ''}${op}>${esc(i.t)}</text>`; }
      return `<path d="${i.d}" fill="${i.fill || 'none'}"${i.rule ? ' fill-rule="evenodd"' : ''}${i.stroke ? ` stroke="${i.stroke}" stroke-width="${i.sw}" stroke-linecap="round" stroke-linejoin="round"` : ''}${op}/>`;
    }).join('') + '</svg>';
  };
  // the same on a canvas, k dots to the millimetre: for textures and for drawings too big for SVG
  const paint = (g, s, k = 1) => {
    g.save(); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
    for (const i of s.all) {
      if (i.clip) { g.save(); g.clip(new Path2D(i.clip)); continue; } if (i.end) { g.restore(); continue; }
      g.globalAlpha = i.op ?? 1;
      if (i.t === undefined) { const p = new Path2D(i.d); if (i.fill) { g.fillStyle = i.fill; g.fill(p, i.rule ? 'evenodd' : 'nonzero'); } if (i.stroke) { g.strokeStyle = i.stroke; g.lineWidth = i.sw; g.stroke(p); } continue; }
      // small letters are drawn large and scaled down, or the browser rounds their widths
      const [f, w] = FONTS[i.font], z = i.size / 100; g.save(); g.translate(i.x, i.y); g.rotate(i.rot * Math.PI / 180); g.scale(z * i.sx, z); g.font = `${w} 100px ${f}`; g.fillStyle = i.fill; g.textAlign = i.track ? 'start' : { start: 'start', middle: 'center', end: 'end' }[i.at];
      if (i.track) { let x = i.at === 'start' ? 0 : -(g.measureText(i.t).width + i.track / z * ([...i.t].length - 1)) / (i.at === 'end' ? 1 : 2); for (const c of i.t) { g.fillText(c, x, 0); x += g.measureText(c).width + i.track / z; } } else g.fillText(i.t, 0, 0);
      g.restore();
    }
    g.restore();
  };
  const load = keys => Promise.all(keys.flatMap(k => ['Αω', 'Az'].map(t => document.fonts.load(`${FONTS[k][1]} 20px ${FONTS[k][0]}`, t))));
  return { FONTS, circle, rect, line, loop, sheet, wrap, svg, paint, load, esc };
})();
