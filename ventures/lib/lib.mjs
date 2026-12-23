// Shared by the functions: the store, the owner's login, the records and the checks at the trust boundary.
// Every record is "<kind>/<id>" = {doc, key (hash), made, until, paid, pays, cs}; whatever belongs to it is under "x/<kind>/<id>/".
import { getStore } from '@netlify/blobs';
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import '../public/products.js';

export const { PRODUCTS } = globalThis;
export const DAY = 864e5;
export const open = () => getStore({ name: 'ventures', consistency: 'strong' });
export const today = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
export const hash = s => createHash('sha256').update(String(s)).digest('base64url');
export const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());
// letters and numbers that cannot be mistaken for each other when someone reads them out
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
export const word = n => Array.from(randomBytes(n), b => ABC[b % ABC.length]).join('');
export const bearer = req => (req.headers.get('authorization') || '').replace(/^Bearer /, '');
export const owns = (rec, req) => !!rec && !!bearer(req) && same(hash(bearer(req)), rec.key);

// the token is signed with a key that takes long to derive, so a stolen token does not help anyone guess the password behind it
const keys = new Map(), slow = pw => keys.get(pw) || (keys.clear(), keys.set(pw, scryptSync(pw, 'grafeio', 32)).get(pw)), sign = (exp, pw) => createHmac('sha256', slow(pw)).update(String(exp)).digest('base64url');
export const tokenFor = (key, now = Date.now()) => { const exp = now + 7 * DAY; return `${exp}.${sign(exp, key)}`; };
export const authed = req => {
  const key = process.env.ADMIN_PASSWORD || '', [exp, mac] = bearer(req).split('.');
  return key.length >= 12 && /^\d{13}$/.test(exp) && +exp > Date.now() && !!mac && same(mac, sign(exp, key));
};
// whatever goes wrong inside, a visitor hears only that it did; the details stay in the log
export const safe = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); return json({ error: 'try again' }, 503); } };

// read, change, write; if someone else wrote in between, start again from what they wrote. change() returns the new value, or null to leave it
export const update = async (store, name, change) => {
  for (let n = 0; n < 6; n++) {
    const was = await store.getWithMetadata(name, { type: 'json' }), next = await change(was?.data ?? null);
    if (!next) return null;
    const { modified } = await store.setJSON(name, next, !was ? { onlyIfNew: true } : was.etag ? { onlyIfMatch: was.etag } : {});
    if (modified) return next;
  }
  throw new Error('store busy');
};
export const read = async (req, max = 20_000) => {
  if (+req.headers.get('content-length') > max) return null;
  const t = await req.text().catch(() => '');
  if (t.length > max) return null;
  try { const b = JSON.parse(t); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; }
};
export const isKind = k => typeof k === 'string' && Object.hasOwn(PRODUCTS, k);
export const isSlug = s => typeof s === 'string' && /^[a-z0-9](?:[a-z0-9-]{1,48})[a-z0-9]$/.test(s);
export const get = (store, kind, id) => (isKind(kind) && isSlug(id) ? store.get(`${kind}/${id}`, { type: 'json' }) : null);
export const live = rec => rec.until >= today();

// how long a record stays up once paid. A year's product adds a year to what is left; an invitation stays until 60 days after the day itself,
// and moves with it, but never past 18 months from the payment, or one invitation would serve every party of the family
export const until = (kind, rec) => {
  if (!rec.paid) return rec.until;
  if (kind === 'kalesma') return [today(Date.parse(rec.doc.date) + 60 * DAY), today(Date.parse(rec.paid) + 550 * DAY)].sort()[0];
  return rec.until;
};
export const extend = (kind, rec) => {
  const p = PRODUCTS[kind], next = { ...rec, paid: rec.paid || today() };
  if (p.years) { const d = new Date(Math.max(Date.now(), rec.paid ? Date.parse(rec.until) : 0)); d.setUTCFullYear(d.getUTCFullYear() + p.years); next.until = today(+d); }
  else if (p.files) next.until = today(Date.now() + 365 * (p.keep || 1) * DAY);
  return { ...next, until: until(kind, next) };
};
// everything of a record goes, except the money received, which the owner's books need
export const erase = async (store, kind, id) => {
  const rec = await store.get(`${kind}/${id}`, { type: 'json' });
  if (rec?.pays?.length) await update(store, 'income', all => [...(all || []).filter(x => x.id !== id || x.kind !== kind), ...rec.pays.map(x => ({ ...x, id, kind, n: title(rec.doc) }))]);
  const { blobs } = await store.list({ prefix: `x/${kind}/${id}/` });
  await Promise.all(blobs.map(b => store.delete(b.key)));
  await store.delete(`${kind}/${id}`);
};
export const title = d => d.n || d.name || [d.a, d.b].filter(Boolean).join(' & ') || d.title || '–';
