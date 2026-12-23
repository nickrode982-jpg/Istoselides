// POST {kind, doc}: {slug, key, until}. No accounts: whoever makes something gets a key, kept in the link after the #, and the key opens it again.
import { DAY, PRODUCTS, hash, isKind, json, open, read, title, today, update, word, safe } from '../lib/lib.mjs';
import { clean, web } from '../lib/docs.mjs';

// no real day comes near this; it keeps a robot from filling the store
const MOST = 400;
export default safe(async (req, context, store = open()) => {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const b = await read(req), doc = b && isKind(b.kind) && b.doc && typeof b.doc === 'object' ? clean[b.kind](b.doc) : null;
  if (!doc) return json({ error: 'invalid data' }, 400);
  if ((await update(store, 'made', m => ({ d: today(), n: m?.d === today() ? m.n + 1 : 1 }))).n > MOST) return json({ error: 'too many today' }, 429);
  const key = word(20), base = b.kind === 'nyxta' ? '' : web(title(doc));
  for (let n = 0; n < 5; n++) {
    // an invitation says where a family will be and when, a voice is a voice: only a shop's address may be guessed
    const slug = b.kind === 'nyxta' ? word(14) : `${base || b.kind}-${word(b.kind === 'dekatos' ? 3 : 8)}`;
    const rec = { doc: { ...doc, ...(b.kind === 'kalesma' && { photo: 0 }), ...(b.kind === 'icho' && { voice: false }) }, key: hash(key), made: today(), until: today(Date.now() + PRODUCTS[b.kind].trial * DAY), ...(b.kind === 'dekatos' && { staff: word(16) }) };
    if ((await store.setJSON(`${b.kind}/${slug}`, rec, { onlyIfNew: true })).modified) return json({ slug, key, until: rec.until }, 201);
  }
  return json({ error: 'store busy' }, 503);
});
export const config = { path: '/api/new', rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
