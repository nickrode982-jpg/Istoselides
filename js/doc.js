// The pages customers make (menu, guide, calendar) are small JSON documents. This file is the one place that decides what such a document may hold:
// the builder, the public page and the functions all pass it through DOC.clean, because a document can also arrive in a link that anyone could have written.
globalThis.DOC = (() => {
const LANGS = ['el', 'en', 'de', 'fr'], LOOKS = ['thalassa', 'avli', 'melani', 'touvlo', 'lemoni'];
const str = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, max) : '';
const num = (v, lo, hi, or) => typeof v === 'number' && v >= lo && v <= hi ? v : or;
const list = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
// one text in up to four languages; empty ones are left out
const text = (v, max) => { const o = obj(v), r = {}; for (const l of LANGS) { const s = str(o[l], max); if (s.trim()) r[l] = s; } return r; };
const tel = v => str(v, 24).replace(/[^+\d ]/g, '');
const date = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T12:00Z')) && new Date(s + 'T12:00Z').toISOString().slice(0, 10) === s;
const time = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
// our server fetches calendar links, so only the booking sites' own addresses are accepted
const feed = v => { try { const u = new URL(str(v, 500)); return u.protocol === 'https:' && !u.port && !u.username && /(^|\.)(booking\.com|airbnb\.com|airbnb\.gr|vrbo\.com)$/.test(u.hostname) ? u.href : ''; } catch { return ''; } };

const KINDS = {
  menu: d => ({
    s: text(d.s, 120), h: text(d.h, 200), note: text(d.note, 400), order: d.order === true,
    g: list(d.g, 40).map(obj).map(g => ({ n: text(g.n, 80), i: list(g.i, 80).map(obj).map(i => ({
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
const pack = async d => { const b = new TextEncoder().encode(JSON.stringify(d)); return globalThis.CompressionStream ? 'z' + b64(await pipe(b, new CompressionStream('deflate-raw'))) : 'j' + b64(b); };
const unpack = async s => { try { const b = un64(s.slice(1)); if (b.length > 100_000) return null; return clean(JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await pipe(b, new DecompressionStream('deflate-raw')) : b))); } catch { return null; } };

// «Ταβέρνα Το Κύμα» to taverna-to-kyma, the way Greeks write it in an address
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const LAT = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
const web = s => plain(s).replace(/ου/g, 'ou').replace(/([αε])υ(?=[θκξπσςτφχψ]|$)/g, '$1φ').replace(/([αε])υ/g, '$1β').replace(/μπ/g, 'b').replace(/[α-ως]/g, c => LAT[c] || '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

return { LANGS, LOOKS, clean, pack, unpack, plain, web };
})();
