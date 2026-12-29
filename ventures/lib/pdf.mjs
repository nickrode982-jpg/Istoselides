// The print file: a one-page or many-page vector PDF of the same drawings the browser shows. Letters are outlines, so no printer can swap a font.
import { deflateSync } from 'node:zlib';
import '../public/ink.js';
import Didot from './glyphs/Didot.json' with { type: 'json' };
import Commissioner500 from './glyphs/Commissioner500.json' with { type: 'json' };
import Commissioner700 from './glyphs/Commissioner700.json' with { type: 'json' };
import Oi from './glyphs/Oi.json' with { type: 'json' };
import Narrow500 from './glyphs/Narrow500.json' with { type: 'json' };
import Narrow800 from './glyphs/Narrow800.json' with { type: 'json' };
import Geologica300 from './glyphs/Geologica300.json' with { type: 'json' };
import Geologica600 from './glyphs/Geologica600.json' with { type: 'json' };
import Literata500 from './glyphs/Literata500.json' with { type: 'json' };
import Mansalva from './glyphs/Mansalva.json' with { type: 'json' };
import Display400 from './glyphs/Display400.json' with { type: 'json' };
import Display800 from './glyphs/Display800.json' with { type: 'json' };

const fonts = { Didot, Commissioner500, Commissioner700, Oi, Narrow500, Narrow800, Geologica300, Geologica600, Literata500, Mansalva, Display400, Display800 }, font = k => fonts[k];
const each = (t, k, go) => { const f = font(k); let x = 0, was = ''; for (const c of t.normalize('NFC')) { const g = f.g[c] || f.g['?']; x += f.k[was + c] || 0; go?.(g[1], x); x += g[0]; was = c; } return x; };
export const measure = (t, k, size) => each(t, k) * size / 1000;

const r = x => String(+x.toFixed(3)), rgb = c => { const h = c.slice(1), v = h.length === 3 ? [...h].map(x => x + x) : h.match(/../g); return v.map(x => r(parseInt(x, 16) / 255)).join(' '); };
// SVG path to PDF operators, through an optional scale, shift and turn. Knows what ink.js and the baked letters use: M L H V C Q Z, absolute
const ops = (d, [a, b, c, e, tx, ty] = [1, 0, 0, 1, 0, 0]) => {
  let out = '', x = 0, y = 0, sx = 0, sy = 0; const P = (u, v) => `${r(a * u + c * v + tx)} ${r(b * u + e * v + ty)}`;
  for (const [, k, rest] of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) {
    const v = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number);
    if (k === 'Z') { out += 'h\n'; x = sx; y = sy; continue; }
    const step = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4 }[k];
    for (let i = 0; i < v.length; i += step) {
      const p = v.slice(i, i + step);
      if (k === 'H') { x = p[0]; out += P(x, y) + ' l\n'; } else if (k === 'V') { y = p[0]; out += P(x, y) + ' l\n'; }
      else if (k === 'C') { out += `${P(p[0], p[1])} ${P(p[2], p[3])} ${P(p[4], p[5])} c\n`; [x, y] = p.slice(4); }
      else if (k === 'Q') { out += `${P(x + 2 / 3 * (p[0] - x), y + 2 / 3 * (p[1] - y))} ${P(p[2] + 2 / 3 * (p[0] - p[2]), p[3] + 2 / 3 * (p[1] - p[3]))} ${P(p[2], p[3])} c\n`; [x, y] = p.slice(2); }
      else { [x, y] = p; if (k === 'M' && !i) { [sx, sy] = p; out += P(x, y) + ' m\n'; } else out += P(x, y) + ' l\n'; }
    }
  }
  return out;
};
// one text of the list as the outlines of its letters, given to go(path, matrix)
const letters = (i, go) => { const k = i.size / 1000, w = each(i.t, i.font) * k + i.track * ([...i.t].length - 1), off = { start: 0, middle: -w / 2, end: -w }[i.at], a = i.rot * Math.PI / 180, C = Math.cos(a), S = Math.sin(a); let j = 0; each(i.t, i.font, (d, x) => { const u = (off + x * k + i.track * j++) * i.sx; if (d) go(d, [k * i.sx * C, k * i.sx * S, -k * S, k * C, i.x + u * C, i.y + u * S]); }); };
// the drawing as SVG that needs no font at all, for a picture of a phone's screen
export const flat = s => { const o = Object.create(s); o.all = s.all.flatMap(i => { if (i.t === undefined) return [i]; let d = ''; letters(i, (p, m) => { d += ops(p, m).replace(/(\S+ \S+) m\n/g, 'M$1').replace(/(\S+ \S+) l\n/g, 'L$1').replace(/(\S+ \S+ \S+ \S+ \S+ \S+) c\n/g, 'C$1').replace(/h\n/g, 'Z'); }); return [{ d, fill: i.fill, op: i.op }]; }); return INK.svg(o); };
const MM = 72 / 25.4;
const page = (s, alphas) => {
  const H = (s.h + s.bleed) * MM; let out = `${r(MM)} 0 0 ${r(-MM)} ${r(s.bleed * MM)} ${r(H)} cm 1 J 1 j\n`;
  for (const i of s.all) {
    if (i.clip) { out += `q\n${ops(i.clip)}W n\n`; continue; } if (i.move) { out += `q 1 0 0 1 ${i.move.map(r).join(' ')} cm\n`; continue; } if (i.end) { out += 'Q\n'; continue; }
    const op = i.op ?? 1; if (op !== 1) out += `q /A${alphas.add(op).size && [...alphas].indexOf(op)} gs\n`;
    if (i.t !== undefined) {
      let glyphs = ''; letters(i, (d, m) => { glyphs += ops(d, m); }); out += `${rgb(i.fill)} rg\n${glyphs && glyphs + 'f\n'}`;
    } else {
      if (i.fill) out += rgb(i.fill) + ' rg\n'; if (i.stroke) out += `${rgb(i.stroke)} RG ${r(i.sw)} w\n`;
      out += ops(i.d) + (i.fill && i.stroke ? 'B' : i.fill ? 'f' : 'S') + (i.fill && i.rule ? '*' : '') + '\n';
    }
    if (op !== 1) out += 'Q\n';
  }
  return out;
};
export const pdf = (sheets, title) => {
  const alphas = new Set(), pages = sheets.map(s => page(s, alphas)), objs = [], box = (a, b, c, d) => `[${[a, b, c, d].map(x => r(x * MM)).join(' ')}]`;
  const gs = [...alphas].map((a, i) => `/A${i} << /ca ${a} /CA ${a} >>`).join(' ');
  objs.push('<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + 2 * i} 0 R`).join(' ')}] >>`, `<< /Title <feff${Buffer.from(title, 'utf16le').swap16().toString('hex')}> >>`);
  sheets.forEach((s, i) => {
    const b = s.bleed, z = deflateSync(pages[i]);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox ${box(0, 0, s.w + 2 * b, s.h + 2 * b)} /BleedBox ${box(0, 0, s.w + 2 * b, s.h + 2 * b)} /TrimBox ${box(b, b, s.w + b, s.h + b)} /Contents ${5 + 2 * i} 0 R /Resources << /ExtGState << ${gs} >> >> >>`);
    objs.push([`<< /Length ${z.length} /Filter /FlateDecode >>\nstream\n`, z, '\nendstream']);
  });
  const parts = [Buffer.from('%PDF-1.4\n%\xff\xff\n', 'latin1')], at = []; let size = parts[0].length; const add = x => { const b = Buffer.isBuffer(x) ? x : Buffer.from(x, 'latin1'); parts.push(b); size += b.length; };
  objs.forEach((o, i) => { at.push(size); add(`${i + 1} 0 obj\n`); for (const x of [o].flat()) add(x); add('\nendobj\n'); });
  const xref = size; add(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return Buffer.concat(parts);
};
