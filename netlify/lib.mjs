// Shared by the functions: the store, the owner's login and the checks at the trust boundary. The same approach as the Royal Apartments site.
import { getStore } from '@netlify/blobs';
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import '../js/products.js';

export const { PRODUCTS, TRIAL } = globalThis;
export const DAY = 864e5;
export const open = () => getStore({ name: 'katofli', consistency: 'strong' });
export const today = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
export const hash = s => createHash('sha256').update(String(s)).digest('base64url');
export const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());
// letters and numbers that cannot be mistaken for each other when someone reads them out on the phone
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
export const word = n => Array.from(randomBytes(n), b => ABC[b % ABC.length]).join('');
export const bearer = req => (req.headers.get('authorization') || '').replace(/^Bearer /, '');

// the owner's office: the password is ADMIN_PASSWORD in Netlify; changing it logs every device out
// the key that signs is made slowly from the password, so that whoever steals a token cannot try guesses against it by the million; once per password, because it takes a moment
let slow = {}; const keyOf = pass => (slow.pass === pass ? slow : (slow = { pass, key: scryptSync(pass, 'katofli-office', 32) })).key;
const sign = (exp, pass) => createHmac('sha256', keyOf(pass)).update(String(exp)).digest('base64url');
export const tokenFor = (key, now = Date.now()) => { const exp = now + 30 * DAY; return `${exp}.${sign(exp, key)}`; };
export const authed = req => {
  const key = process.env.ADMIN_PASSWORD || '', [exp, mac] = bearer(req).split('.');
  return key.length >= 12 && +exp > Date.now() && !!mac && same(mac, sign(exp, key));
};

// read, change, write; if someone else wrote in between, start again from what they wrote, so nothing is lost. A random wait that grows, under six seconds in all, lets a crowd that came in the same instant through. change() returns the new value, or null to leave it
export const update = async (store, name, change) => {
  for (let n = 0; n < 10; n++) {
    if (n) await new Promise(r => setTimeout(r, Math.random() * Math.min(1000, 25 * 2 ** n)));
    const was = await store.getWithMetadata(name, { type: 'json' }), next = await change(was?.data ?? null);
    if (!next) return null;
    const { modified } = await store.setJSON(name, next, !was ? { onlyIfNew: true } : was.etag ? { onlyIfMatch: was.etag } : {});
    if (modified) return next;
  }
  throw new Error('store busy');
};

// where a caller comes from: the whole address, or for IPv6 its first 48 bits, because one server or line can have all the rest to itself
const net = ip => {
  const v4 = ip.match(/\d+\.\d+\.\d+\.\d+$/); if (v4) return v4[0];
  const [a, b] = ip.split('::').map(x => x.split(':').filter(Boolean));
  return (b ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill(0), ...b] : a).slice(0, 3).map(x => parseInt(x, 16)).join(':');
};
// counts today's calls: at most `each` from one caller and ALL together. Gives the day's record, or null for a caller who is refused and then counts for nothing, so that one address cannot close the door for everyone.
// The record is {d: day, n: calls, salt, by: {caller: calls}}. The caller is scrambled with a salt made new each day, and clean.mjs empties the record after midnight: nothing about who came survives the day
const ALL = 1000;
export const allow = (store, name, ip, each) => update(store, name, was => {
  const m = { salt: word(20), by: {}, ...(was?.d === today() ? was : { d: today(), n: 0 }) }, who = ip && hash(m.salt + net(ip)).slice(0, 16), n = m.by[who] || 0;
  return m.n >= ALL || (who && n >= each) ? null : { ...m, n: m.n + 1, by: who ? { ...m.by, [who]: n + 1 } : m.by };
});

// a page goes with everything that belongs to it, except the record of money received, which the owner's books need
export const erase = async (store, slug) => {
  const rec = await store.get('page/' + slug, { type: 'json' });
  if (rec?.pays?.length) await update(store, 'income', all => { const id = x => x.at + x.slug, had = new Set((all || []).map(id)); return [...(all || []), ...rec.pays.map(x => ({ ...x, slug, n: rec.doc.n, t: rec.doc.t })).filter(x => !had.has(id(x)))]; });
  await Promise.all(['page/', 'ical/', 'views/'].map(p => store.delete(p + slug)));
};

// a request's JSON, or null if it is missing, broken or too big
export const read = async (req, max = 300_000) => {
  if (+req.headers.get('content-length') > max) return null;
  const t = await req.text().catch(() => '');
  if (t.length > max) return null;
  try { const b = JSON.parse(t); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; }
};
export const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && new Date(s + 'T12:00Z').toISOString().slice(0, 10) === s;
export const isSlug = s => typeof s === 'string' && /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/.test(s);
