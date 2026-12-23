import '../public/ink.js';
import '../public/orizontios/cross.js';
import '../public/etiketa/label.js';
const { CROSS, LABEL } = globalThis;
// What a customer may store: each function takes whatever arrived and returns only the known fields, cut to size, or null.
const str = (x, n) => (typeof x === 'string' ? x.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : '');
const line = (x, n) => str(x, n).replace(/\s*\n\s*/g, ' ');
const one = (x, list) => (list.includes(x) ? x : list[0]);
const whole = (x, min, max, or) => (Number.isInteger(x) && x >= min && x <= max ? x : or);
export const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T12:00Z')) && new Date(s + 'T12:00Z').toISOString().slice(0, 10) === s;
const time = s => (typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : '');
// a pasted map link may only lead to a map
const map = x => { try { const u = new URL(x); return u.protocol === 'https:' && (/^(maps\.app\.goo\.gl|maps\.google\.com|maps\.apple\.com)$/.test(u.host) || (/^(www\.)?google\.(com|gr|com\.cy|de|co\.uk|fr|it|es|nl|be|at|ch|se)$/.test(u.host) && u.pathname.startsWith('/maps')) || (u.host === 'goo.gl' && u.pathname.startsWith('/maps'))) ? u.href.slice(0, 600) : ''; } catch { return ''; } };
// Greek and foreign account numbers, checked with the bank's own rule, so a gift never goes to a mistyped one
export const iban = x => { const s = String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-Z]{2}\d\d[A-Z0-9]{11,30}$/.test(s) || (s.startsWith('GR') && s.length !== 27)) return ''; return [...(s.slice(4) + s.slice(0, 4))].reduce((r, c) => +(r + String(parseInt(c, 36))) % 97, '') === 1 ? s : ''; };

export const clean = {
  kalesma: d => {
    const t = one(d.t, ['wedding', 'baptism', 'both', 'party']), a = line(d.a, 60);
    if (!a || !isDate(d.date)) return null;
    return {
      t, a, b: line(d.b, 60), kid: line(d.kid, 60), date: d.date, time: time(d.time), d: one(d.d, ['stefana', 'thalassa', 'vouka', 'vradi', 'varka']),
      msg: str(d.msg, 600), fam: str(d.fam, 300), sp: line(d.sp, 200), en: d.en === true, a2: line(d.a2, 60), b2: line(d.b2, 60), kid2: line(d.kid2, 60), msg2: str(d.msg2, 600),
      ev: (Array.isArray(d.ev) ? d.ev : []).slice(0, 5).map(e => ({ k: one(e?.k, ['church', 'civil', 'baptism', 'reception', 'party', 'bus']), n: line(e?.n, 100), ad: line(e?.ad, 140), t: time(e?.t), map: map(e?.map) })).filter(e => e.n || e.ad),
      rs: isDate(d.rs) && d.rs <= d.date ? d.rs : '', kids: d.kids !== false, gift: str(d.gift, 300), iban: iban(d.iban), bank: line(d.bank, 80), tel: line(d.tel, 30).replace(/[^\d+ ]/g, ''),
      photo: whole(d.photo, 0, 1e13, 0),
    };
  },
  nyxta: d => {
    let tz; try { new Intl.DateTimeFormat('en', { timeZone: d.tz }); tz = String(d.tz).slice(0, 40); } catch { return null; }
    const [day, at] = String(d.at).split('T');
    if (!isDate(day) || !time(at) || day < '1900-01-01' || day > '2100-12-31' || !(Math.abs(d.lat) <= 90) || !(Math.abs(d.lng) <= 180) || typeof d.lat !== 'number' || typeof d.lng !== 'number') return null;
    return { at: `${day}T${at}`, tz, lat: d.lat, lng: d.lng, place: line(d.place, 60), title: line(d.title, 60), line: str(d.line, 160), c: whole(d.c, 0, 5, 0), s: whole(d.s, 0, 2, 0), az: whole(d.az, 0, 359, 180), lines: d.lines !== false, lang: one(d.lang, ['el', 'en']) };
  },
  orizontios: d => {
    const n = line(d.n, 40), seen = new Set(), words = (Array.isArray(d.words) ? d.words : []).slice(0, 24).map(w => ({ a: line(w?.a, 18), q: line(w?.q, 90) })).filter(w => { const p = CROSS.plain(w.a); return p.length > 1 && p.length < 16 && !seen.has(p) && seen.add(p); });
    return n && words.length > 3 ? { n, line: line(d.line, 160), hide: line(d.hide, 24), words, c: whole(d.c, 0, 3, 0), seed: whole(d.seed, 0, 999, 0), lang: one(d.lang, ['el', 'en']) } : null;
  },
  icho: d => {
    const n = line(d.n, 40), w = Array.isArray(d.w) && d.w.length === 240 && d.w.every(v => Number.isInteger(v) && v >= 0 && v <= 99);
    return n && w ? { n, line: line(d.line, 110), said: line(d.said, 400), w: d.w.slice(), h: whole(d.h, 0, 2, 0), c: whole(d.c, 0, 5, 0), voice: d.voice === true } : null;
  },
  etiketa: d => {
    const name = line(d.name, 28), gr = x => (typeof x === 'number' && x >= 0 && x <= 100 ? Math.round(x * 100) / 100 : null), nu = d.nu && Object.fromEntries(['fat', 'sat', 'carb', 'sug', 'pro', 'salt'].map(k => [k, gr(d.nu[k])]));
    if (!name || !Object.hasOwn(LABEL.FMT, d.fmt) || !(d.net > 0 && d.net < 10000)) return null;
    return {
      k: one(d.k, ['oil', 'honey', 'food']), fmt: d.fmt, name, brand: line(d.brand, 32), story: str(d.story, 320), legal: line(d.legal, 60), net: Math.round(d.net * 100) / 100, unit: one(d.unit, ['ml', 'L', 'g', 'kg']), origin: line(d.origin, 160), ing: line(d.ing, 400), store: line(d.store, 160), who: line(d.who, 160),
      bb: line(d.bb, 14), lot: line(d.lot, 16), ean: LABEL.ean(d.ean), nu: nu && Object.values(nu).every(v => v !== null) ? nu : null, dir: d.dir === true, art: whole(d.art, 0, 7, 0), p: whole(d.p, 0, 5, 0), f: whole(d.f, 0, 3, 0),
    };
  },
  dekatos: d => {
    const n = line(d.n, 50), gift = line(d.gift, 50);
    return n && gift ? { n, gift, what: line(d.what, 30), need: whole(d.need, 4, 12, 9), i: one(d.i, ['cup', 'bread', 'scissors', 'fork', 'drop', 'heart']), c: whole(d.c, 0, 5, 0), hello: whole(d.hello, 0, 2, 0) } : null;
  },
};
// what may still change after the money: a star poster keeps its night and place and a label its product, or one payment would make any number of posters
export const locked = (kind, was, doc) => (was.paid && kind === 'nyxta' ? { ...doc, at: was.doc.at, tz: was.doc.tz, lat: was.doc.lat, lng: was.doc.lng } : kind === 'icho' ? { ...doc, voice: was.doc.voice === true, ...(was.paid && { w: was.doc.w }) } : was.paid && kind === 'etiketa' ? { ...doc, name: was.doc.name, k: was.doc.k } : doc);

const GR = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
export const web = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ου/g, 'ou').replace(/μπ/g, 'b').replace(/ντ/g, 'nt').replace(/[α-ω]/g, c => GR[c] || '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30).replace(/-$/, '');
