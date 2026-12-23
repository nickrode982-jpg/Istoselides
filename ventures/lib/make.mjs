// What the server makes for a paid order, per business: make[kind](doc, format, {slug, origin}) gives the bytes of a PDF, the text of an SVG, or null for a format it does not have.
import '../public/ink.js';
import '../public/nyxta/astronomy.js';
import '../public/nyxta/sky.js';
import '../public/orizontios/cross.js';
import '../public/etiketa/label.js';
import '../public/icho/echo.js';
import '../public/qr.js';
import stars from '../public/nyxta/stars.json' with { type: 'json' };
import { flat, measure, pdf } from './pdf.mjs';

const { SKY, CROSS, LABEL, ECHO, qrcode } = globalThis, opt = { measure };
// a code of side w at x, y, as one path
const qr = text => (x, y, w) => { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), k = w / n; let d = ''; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) d += INK.rect(x + j * k, y + i * k, k * 1.02, k * 1.02); return d; };
export const make = {
  nyxta: (doc, f) => { if (!Object.hasOwn(SKY.SIZE, f)) return null; const s = SKY.poster(doc, stars, f, opt); return f === 'phone' ? flat(s) : pdf([s], doc.title || 'Εκείνη τη νύχτα'); },
  // a4: the label at its true size with cutting marks, to try on the real bottle before printing hundreds
  etiketa: (doc, f) => {
    const s = LABEL.sheet(doc, opt), t = `${doc.name} ${s.w}x${s.h}`; if (f === 'print') return pdf([s], t); if (f !== 'a4') return null;
    const land = s.w > 190, p = INK.sheet(land ? 297 : 210, land ? 210 : 297, opt), dx = (p.w - s.w) / 2, dy = 24, mark = { stroke: '#000000', sw: .2 }; p.ground('#ffffff'); p.all.push({ move: [dx, dy] }, { clip: INK.rect(0, 0, s.w, s.h) }, ...s.all, { end: 1 }, { end: 1 });
    for (const x of [dx, dx + s.w]) for (const [a, b] of [[dy - 7, dy - 2], [dy + s.h + 2, dy + s.h + 7]]) p.line([x, a, x, b], mark); for (const y of [dy, dy + s.h]) for (const [a, b] of [[dx - 7, dx - 2], [dx + s.w + 2, dx + s.w + 7]]) p.line([a, y, b, y], mark);
    p.text(`Τύπωσε σε 100 %, χωρίς προσαρμογή στη σελίδα. Κόψε στα σημάδια και τύλιξε. Μέγεθος: ${s.w} × ${s.h} χιλιοστά.`, p.w / 2, dy + s.h + 18, { font: 'Commissioner500', size: 3.6, fill: '#000000', max: p.w - 24 }); return pdf([p], t);
  },
  icho: (doc, f, { slug, origin }) => (Object.hasOwn(ECHO.SIZE, f) ? pdf([ECHO.sheet(doc, f, { ...opt, ...(slug && { qr: qr(`${origin}/icho/akou/?${slug}`) }) })], doc.n) : null),
  orizontios: (doc, f, { slug, origin }) => { const s = CROSS.sheets(doc, f, { ...opt, ...(slug && { qr: qr(`${origin}/orizontios/paizo/?${slug}`) }) }); return s && pdf(s, doc.n); },
};
