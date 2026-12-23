// The owner's office at /grafeio/. POST {password}: {token} for 30 days. Everything else needs "Authorization: Bearer <token>".
// GET: {pages, leads, codes, income (payments of pages since deleted), hits, card, mail}. PATCH, one of: {paid: slug, years, sum} for cash, bank transfer or IRIS, {key: slug} for a customer who lost theirs,
// {codes: {t, n, by}} makes a partner's codes, {drop: lead id}, {done: lead id}, {remove: slug}.
import { PRODUCTS, authed, erase, hash, isSlug, json, open, read, same, today, tokenFor, update, word } from '../lib.mjs';
import { extend } from './page.mjs';
import { card, finish, settle } from './pay.mjs';
import { mailOn } from '../mail.mjs';

export default async (req, context, store = open()) => {
  const secret = process.env.ADMIN_PASSWORD || '';
  if (secret.length < 12) return json({ error: 'no password set' }, 503);
  if (req.method === 'POST') {
    const b = await read(req, 1000);
    // a wrong guess costs a second, which makes guessing a decent password hopeless
    if (typeof b?.password !== 'string' || !same(b.password, secret)) { await new Promise(r => setTimeout(r, 1000)); return json({ error: 'wrong password' }, 401); }
    return json({ token: tokenFor(secret) });
  }
  if (!authed(req)) return json({ error: 'login again' }, 401);
  if (req.method === 'GET') {
    // shortcut: reads every page to list them, fine for some hundreds of customers; keep an index when the office feels slow
    const { blobs } = await store.list({ prefix: 'page/' }), get = n => store.get(n, { type: 'json' }), months = [0, 1].map(k => { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - k); return today(+d).slice(0, 7); });
    const pages = await Promise.all(blobs.map(async ({ key }) => {
      const slug = key.slice(5), r = await settle(store, slug, await get(key)).catch(() => get(key));
      return r && { slug, n: r.doc.n, t: r.doc.t, p: r.doc.p || r.doc.wa || r.doc.m || r.mail || '', made: r.made, until: r.until, paid: !!r.paid, by: r.by, pays: r.pays || [], waiting: !!r.cs };
    }));
    const [leads, codes, income, ...hits] = await Promise.all([get('leads'), get('codes'), get('income'), ...months.map(m => get('hits/' + m))]);
    return json({ pages: pages.filter(Boolean).sort((a, b) => (a.made < b.made ? 1 : -1)), leads: (leads || []).toReversed(), codes: codes || {}, income: (income || []).filter(x => !blobs.some(b => b.key === 'page/' + x.slug && pages.some(p => p?.slug === x.slug && p.pays.some(y => y.at === x.at)))), hits: Object.fromEntries(months.map((m, i) => [m, hits[i] || {}])), card: card(), mail: mailOn() });
  }
  const b = req.method === 'PATCH' && await read(req, 5000);
  if (!b) return json({ error: 'invalid data' }, 400);
  if (isSlug(b.paid)) {
    const sum = Number.isFinite(b.sum) && b.sum >= 0 && b.sum < 10_000 ? b.sum : 0;
    const r = await update(store, 'page/' + b.paid, r => r && { ...extend(r), pays: [...(r.pays || []), { at: new Date().toISOString(), sum, hand: true }] });
    return r ? json({ until: r.until }) : json({ error: 'not found' }, 404);
  }
  if (isSlug(b.key)) {
    const k = word(20), r = await update(store, 'page/' + b.key, r => r && { ...r, key: hash(k) });
    return r ? json({ key: k, t: r.doc.t }) : json({ error: 'not found' }, 404);
  }
  if (isSlug(b.remove)) {
    try { await finish(store, b.remove, await store.get('page/' + b.remove, { type: 'json' })); } catch (e) { console.error('pay', e.message); return json({ error: 'stripe' }, 502); }
    await erase(store, b.remove); return json({ ok: true });
  }
  if (b.codes) {
    const { t, n, by } = b.codes;
    if (!Object.hasOwn(PRODUCTS, t) || !Number.isInteger(n) || n < 1 || n > 100 || typeof by !== 'string' || !by.trim() || by.length > 60) return json({ error: 'invalid data' }, 400);
    const made = Array.from({ length: n }, () => word(10));
    await update(store, 'codes', all => ({ ...all, ...Object.fromEntries(made.map(c => [c, { t, by: by.trim(), made: today() }])) }));
    return json({ codes: made });
  }
  if (typeof (b.drop ?? b.done) === 'string') {
    const leads = await update(store, 'leads', all => (all || []).filter(x => x.id !== b.drop).map(x => (x.id === b.done ? { ...x, done: !x.done } : x)));
    return json({ leads: leads.toReversed() });
  }
  return json({ error: 'invalid data' }, 400);
};
export const config = { path: '/api/office', rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
