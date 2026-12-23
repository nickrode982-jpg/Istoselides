// The owner's office at /grafeio/. POST {password}: {token} for 30 days. Everything else needs "Authorization: Bearer <token>".
// GET: {items, income, card, mail}. PATCH, one of: {paid: "kind/slug", sum} for cash, bank transfer or IRIS, {key: "kind/slug"} for a customer who lost their link, {remove: "kind/slug"}.
import { PRODUCTS, authed, erase, extend, get, hash, json, open, read, same, title, tokenFor, update, word, safe } from '../lib/lib.mjs';
import { mailOn } from '../lib/mail.mjs';
import { card, finish, settle } from './pay.mjs';

export default safe(async (req, context, store = open()) => {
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
    // shortcut: reads every record to list them, fine for some hundreds of customers; keep an index when the office feels slow
    const lists = await Promise.all(Object.keys(PRODUCTS).map(async kind => {
      const { blobs } = await store.list({ prefix: kind + '/' });
      return Promise.all(blobs.map(async ({ key }) => { const id = key.slice(kind.length + 1); let r = await get(store, kind, id); if (r?.cs) r = await settle(store, kind, id, r).catch(() => r); return r && { id: key, kind, slug: id, n: title(r.doc), made: r.made, until: r.until, paid: r.paid || '', pays: r.pays || [], waiting: !!r.cs }; }));
    }));
    return json({ items: lists.flat().filter(Boolean).sort((a, b) => (a.made < b.made ? 1 : -1)), income: (await store.get('income', { type: 'json' })) || [], card: card(), mail: mailOn() });
  }
  const b = req.method === 'PATCH' && await read(req, 1000), id = b && (b.paid ?? b.key ?? b.remove), [kind, slug] = String(id || '').split('/'), rec = b && await get(store, kind, slug);
  if (!b) return json({ error: 'invalid data' }, 400);
  if (!rec) return json({ error: 'not found' }, 404);
  if (b.paid) {
    // a card page still open is closed first, or the same thing could be paid twice
    try { await finish(store, kind, slug, rec); } catch (e) { console.error('pay', e.message); return json({ error: 'stripe' }, 502); }
    const sum = Number.isFinite(b.sum) && b.sum >= 0 && b.sum < 10_000 ? b.sum : 0;
    return json({ until: (await update(store, id, r => r && { ...extend(kind, r), pays: [...(r.pays || []), { at: new Date().toISOString(), sum, hand: true }] }))?.until });
  }
  if (b.key) { const k = word(20); await update(store, id, r => r && { ...r, key: hash(k) }); return json({ key: k }); }
  try { await finish(store, kind, slug, rec); } catch (e) { console.error('pay', e.message); return json({ error: 'stripe' }, 502); }
  await erase(store, kind, slug);
  return json({ ok: true });
});
export const config = { path: '/api/office', rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
