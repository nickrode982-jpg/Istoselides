// GET ?k=kind&s=slug: what the public may see, {doc, mark}; with the key also {until, paid, staff}. PUT {kind, slug, doc}, POST {kind: 'dekatos', slug, staff: true} and DELETE {kind, slug} need the key.
import { PRODUCTS, erase, get, json, live, open, owns, read, until, update, word, safe } from '../lib/lib.mjs';
import { clean, locked } from '../lib/docs.mjs';
import { finish, settle } from './pay.mjs';

export default safe(async (req, context, store = open()) => {
  if (req.method === 'GET') {
    const q = new URL(req.url).searchParams, k = q.get('k'), s = q.get('s');
    let rec = await get(store, k, s);
    // whoever paid and closed the tab before coming back is noticed here; if Stripe does not answer, the page is shown as it was
    if (rec?.cs) rec = await settle(store, k, s, rec).catch(() => rec);
    if (!rec) return json({ error: 'not found' }, 404);
    if (req.headers.has('authorization')) return owns(rec, req) ? json({ doc: rec.doc, until: rec.until, paid: !!rec.paid, live: live(rec), staff: rec.staff }) : json({ error: 'wrong key' }, 401);
    // a poster or a label belongs to whoever ordered it; a crossword and a voice are opened by others, once paid
    if (k === 'nyxta' || k === 'etiketa' || (PRODUCTS[k].files && !rec.paid)) return json({ error: 'not found' }, 404);
    return live(rec) ? json({ doc: rec.doc, mark: !rec.paid }) : json({ error: 'ended' }, 410);
  }
  const b = await read(req), was = b && await get(store, b.kind, b.slug);
  if (!was) return json({ error: 'not found' }, 404);
  if (!owns(was, req)) return json({ error: 'wrong key' }, 401);
  if (req.method === 'PUT') {
    const doc = b.doc && typeof b.doc === 'object' ? clean[b.kind](b.doc) : null;
    if (!doc) return json({ error: 'invalid data' }, 400);
    const rec = await update(store, `${b.kind}/${b.slug}`, r => { if (!r) return null; const next = { ...r, doc: locked(b.kind, r, b.kind === 'kalesma' ? { ...doc, photo: r.doc.photo } : doc) }; return { ...next, until: until(b.kind, next) }; });
    return rec ? json({ doc: rec.doc, until: rec.until }) : json({ error: 'not found' }, 404);
  }
  // a new link for the counter; phones with the old one stop at once
  if (req.method === 'POST' && b.kind === 'dekatos' && b.staff === true) return json({ staff: (await update(store, 'dekatos/' + b.slug, r => r && { ...r, staff: word(16) })).staff });
  if (req.method === 'DELETE') {
    try { await finish(store, b.kind, b.slug, was); } catch (e) { console.error('pay', e.message); return json({ error: 'stripe' }, 502); }
    await erase(store, b.kind, b.slug);
    return json({ ok: true });
  }
  return json({ error: 'method not allowed' }, 405);
});
export const config = { path: '/api/item', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
