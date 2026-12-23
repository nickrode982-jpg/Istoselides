// The pages customers make (menu, guide, calendar) are small JSON documents. This file is the one place that decides what such a document may hold:
// the builder, the public page and the functions all pass it through DOC.clean, because a document can also arrive in a link that anyone could have written.
globalThis.DOC = (() => {
const LANGS = ['el', 'en', 'de', 'fr'], LOOKS = ['thalassa', 'avli', 'melani', 'touvlo', 'lemoni'];
// without half an emoji, which the cut can leave behind and no link can carry
const str = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, max).replace(/[\ud800-\udbff](?![\udc00-\udfff])|([\ud800-\udbff][\udc00-\udfff])|[\udc00-\udfff]/g, '$1') : '';
const num = (v, lo, hi, or) => typeof v === 'number' && v >= lo && v <= hi ? v : or;
const list = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
// one text in up to four languages; empty ones are left out
const text = (v, max) => { const o = obj(v), r = {}; for (const l of LANGS) { const s = str(o[l], max); if (s.trim()) r[l] = s; } return r; };
const tel = v => str(v, 24).replace(/[^+\d ]/g, '');
const date = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T12:00Z')) && new Date(s + 'T12:00Z').toISOString().slice(0, 10) === s;
const time = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
// our server fetches calendar links, so only the booking sites' own addresses are accepted, by name
const FEEDS = /(^|\.)(booking\.com|vrbo\.com|abritel\.fr|fewo-direkt\.de|airbnb\.(com|gr|co\.uk|ie|de|at|ch|fr|be|nl|lu|it|es|cat|pt|dk|se|no|fi|is|pl|cz|sk|hu|ro|bg|hr|si|rs|ee|lv|lt|com\.cy|com\.mt|com\.tr|co\.il|ca|mx|com\.br|com\.au|co\.nz|co\.in|jp|co\.kr))$/;
const feed = v => { try { const u = new URL(str(v, 500)); return u.protocol === 'https:' && !u.port && !u.username && FEEDS.test(u.hostname) ? u.href : ''; } catch { return ''; } };

const KINDS = {
  menu: d => ({
    s: text(d.s, 120), h: text(d.h, 200), note: text(d.note, 400), order: d.order === true,
    g: list(d.g, 40).map(obj).map(g => ({ n: text(g.n, 80), i: list(g.i, 300).map(obj).map(i => ({
      n: text(i.n, 100), d: text(i.d, 220), p: num(i.p, 0, 9999, null), kg: i.kg === true, out: i.out === true, al: [...new Set(list(i.al, 14))].filter(a => Number.isInteger(a) && a > 0 && a < 15) })) })),
  }),
  guide: d => ({
    s: text(d.s, 200), wifi: { s: str(obj(d.wifi).s, 64), p: str(obj(d.wifi).p, 64) }, in: time(d.in), out: time(d.out), map: str(d.map, 200),
    sec: list(d.sec, 12).map(obj).map(s => ({ k: str(s.k, 12).replace(/[^a-z]/g, ''), ph: list(s.ph, 30).filter(Array.isArray).map(p => [str(p[0], 16).replace(/[^a-z0-9]/g, ''), str(p[1], 120)]).filter(p => p[0]), x: text(s.x, 900) })),
    places: list(d.places, 30).map(obj).map(p => ({ n: str(p.n, 80), k: ['food', 'beach', 'see', 'shop', 'health'].includes(p.k) ? p.k : 'see', x: text(p.x, 240) })).filter(p => p.n.trim()),
  }),
  cal: d => ({
    s: text(d.s, 160), note: text(d.note, 400), months: Array.from({ length: 12 }, (_, i) => num(list(d.months, 12)[i], 0, 2, 0) | 0), min: [0, 1, 2].map(i => Math.round(num(list(d.min, 3)[i], 1, 30, 1))),
    rooms: list(d.rooms, 12).map(obj).map(r => ({ n: text(r.n, 60), max: Math.round(num(r.max, 1, 30, 2)), p: [0, 1, 2].map(i => Math.round(num(list(r.p, 3)[i], 1, 9999, 0))), closed: [...new Set(list(r.closed, 800))].filter(date).sort(), ical: feed(r.ical) })),
  }),
};
const clean = d => {
  d = obj(d);
  if (!Object.hasOwn(KINDS, d.t)) return null;
  const langs = LANGS.filter(l => list(d.langs, 4).includes(l));
  return { t: d.t, n: str(d.n, 60).trim(), look: LOOKS.includes(d.look) ? d.look : LOOKS[0], langs: langs.length ? langs : ['el'], p: tel(d.p), wa: tel(d.wa), m: /^[^\s@<>,;:"\\?&]+@[^\s@<>,;:"\\?&]+\.[^\s@<>,;:"\\?&]+$/.test(str(d.m, 120)) ? str(d.m, 120) : '', a: str(d.a, 160), ...KINDS[d.t](d) };
};

// a whole document inside a link: small, needs no server, and what follows the # never leaves the reader's phone
const b64 = b => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
// for phones that cannot unpack by themselves (iPhones before iOS 16.4): the standard "deflate" format, RFC 1951
const inflate = src => {
  let at = 0, end = false; const out = [];
  const bits = n => { let v = 0; for (let i = 0; i < n; i++, at++) { if (at >> 3 >= src.length) throw Error('short'); v |= (src[at >> 3] >> (at & 7) & 1) << i; } return v; };
  // the canonical code of each symbol follows from the lengths alone
  const tree = lens => { const t = new Map(); let code = 0; for (let l = 1; l < 16; l++) { lens.forEach((x, i) => { if (x === l) t.set((1 << l) | code++, i); }); code <<= 1; } return t; };
  const next = t => { let c = 1; for (let l = 1; l < 16; l++) { c = c << 1 | bits(1); if (t.has(c)) return t.get(c); } throw Error('code'); };
  const fill = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  while (!end) {
    end = !!bits(1); const kind = bits(2); let lit, far;
    if (kind === 3) throw Error('kind');
    if (!kind) { at = at + 7 & ~7; const n = bits(16); bits(16); for (let i = 0; i < n; i++) out.push(bits(8)); continue; }
    if (kind === 1) { lit = fill(288, i => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); far = fill(30, () => 5); }
    else {
      const a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, sizes = Array(19).fill(0), all = [];
      for (const i of [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15].slice(0, c)) sizes[i] = bits(3);
      const t = tree(sizes);
      while (all.length < a + b) { const s = next(t); if (s < 16) all.push(s); else { const v = s === 16 ? all.at(-1) : 0; for (let n = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); n--;) all.push(v); } }
      lit = all.slice(0, a); far = all.slice(a);
    }
    lit = tree(lit); far = tree(far);
    for (let s; (s = next(lit)) !== 256;) {
      if (s < 256) { out.push(s); continue; }
      const e = s < 265 || s === 285 ? 0 : s - 261 >> 2, n = s === 285 ? 258 : s < 265 ? s - 254 : (4 + (s - 261 & 3) << e) + 3 + bits(e), f = next(far), x = f < 4 ? 0 : (f >> 1) - 1, d = (f < 4 ? f : (2 + (f & 1)) << x) + 1 + bits(x);
      if (d > out.length || out.length > 1e6) throw Error('far');
      for (let i = 0; i < n; i++) out.push(out[out.length - d]);
    }
  }
  return Uint8Array.from(out);
};
const pack = async d => { const b = new TextEncoder().encode(JSON.stringify(d)); return globalThis.CompressionStream ? 'z' + b64(await pipe(b, new CompressionStream('deflate-raw'))) : 'j' + b64(b); };
const unpack = async s => { try { const b = un64(s.slice(1)); if (b.length > 100_000) return null; return clean(JSON.parse(new TextDecoder().decode(s[0] !== 'z' ? b : globalThis.DecompressionStream ? await pipe(b, new DecompressionStream('deflate-raw')) : inflate(b)))); } catch { return null; } };

// «Ταβέρνα Το Κύμα» to taverna-to-kyma, the way Greeks write it in an address
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const LAT = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
const web = s => plain(s).replace(/ου/g, 'ou').replace(/([αε])υ(?=[θκξπσςτφχψ]|$)/g, '$1φ').replace(/([αε])υ/g, '$1β').replace(/μπ/g, 'b').replace(/[α-ως]/g, c => LAT[c] || '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

return { feed, LANGS, LOOKS, clean, pack, unpack, inflate, plain, web };
})();
