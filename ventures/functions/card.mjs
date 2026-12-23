// The stamp cards. A card is known only by its random id; it holds no name, phone or email.
// POST {shop}: the customer's card, a new one or the one their cookie names. GET ?c=shop.id: {doc, s, g}. GET ?shop=slug: the card of the cookie.
// GET ?shop=slug&find=abcd and PATCH {c, add | gift | undo, sure} are for the staff, with "Authorization: Bearer <staff>". GET ?shop=slug&stats needs the owner's key.
import { bearer, get, isSlug, json, live, open, owns, read, same, today, update, word, safe } from '../lib/lib.mjs';

const ID = /^[a-z0-9]{12}$/, base = shop => `x/dekatos/${shop}/`;
const staff = (rec, req) => !!bearer(req) && same(bearer(req), rec.staff);
const cookie = (req, shop) => (req.headers.get('cookie') || '').match(new RegExp(`(?:^|; )dek_${shop}=([a-z0-9]{12})(?:;|$)`))?.[1];
// set by the server, because Safari forgets within a week whatever a page itself stores
const keep = (shop, id) => ({ 'set-cookie': `dek_${shop}=${id}; Path=/; Max-Age=34560000; Secure; HttpOnly; SameSite=Lax` });
const show = (shop, id, c) => ({ c: `${shop}.${id}`, s: c.s, g: c.g });
// per day: [new cards, stamps, gifts]
const count = (store, shop, i, n) => update(store, base(shop) + 'stat', all => { const d = today(), day = [...(all?.[d] || [0, 0, 0])]; day[i] += n; return { ...Object.fromEntries(Object.entries(all || {}).sort().slice(-400)), [d]: day }; }).catch(e => console.error('stat', e.message));

export default safe(async (req, context, store = open()) => {
  const q = new URL(req.url).searchParams, b = req.method === 'GET' ? null : await read(req, 1000);
  const [from, id] = String(q.get('c') || b?.c || '').split('.'), shop = q.get('shop') || b?.shop || from;
  const rec = isSlug(shop) && await get(store, 'dekatos', shop);
  if (!rec) return json({ error: 'not found' }, 404);
  const file = x => `${base(shop)}c/${x}`, { n, what, need, gift, i, c: colour, hello } = rec.doc, doc = { n, what, need, gift, i, c: colour, hello };
  if (req.method === 'GET' && q.has('stats')) {
    if (!owns(rec, req)) return json({ error: 'wrong key' }, 401);
    return json({ days: (await store.get(base(shop) + 'stat', { type: 'json' })) || {}, cards: (await store.list({ prefix: file('') })).blobs.length });
  }
  if (req.method === 'GET' && q.has('find')) {
    if (!staff(rec, req)) return json({ error: 'not staff' }, 401);
    if (!/^[a-z0-9]{4}$/.test(q.get('find'))) return json({ error: 'invalid data' }, 400);
    const { blobs } = await store.list({ prefix: file(q.get('find')) });
    return blobs.length === 1 ? json({ c: `${shop}.${blobs[0].key.split('/').at(-1)}` }) : json({ error: blobs.length ? 'many' : 'not found' }, 404);
  }
  if (req.method === 'GET') {
    const x = id || cookie(req, shop), card = ID.test(x) && await store.get(file(x), { type: 'json' });
    return json({ doc, live: live(rec), ...(card && show(shop, x, card)) }, 200, card ? keep(shop, x) : {});
  }
  if (!b) return json({ error: 'invalid data' }, 400);
  // when the shop stops, cards still show and full ones are still honoured, but nothing new starts
  if (req.method === 'POST') {
    const had = cookie(req, shop), old = had && await store.get(file(had), { type: 'json' });
    if (old) return json({ doc, live: live(rec), ...show(shop, had, old) }, 200, keep(shop, had));
    if (!live(rec)) return json({ error: 'ended' }, 410);
    // no shop hands out this many in a day; it keeps a robot from filling the store
    if (((await store.get(base(shop) + 'stat', { type: 'json' }))?.[today()]?.[0] || 0) >= 400) return json({ error: 'too many today' }, 429);
    const x = word(12), card = { s: hello, g: 0, made: today(), at: 0 };
    await store.setJSON(file(x), card, { onlyIfNew: true });
    await count(store, shop, 0, 1);
    return json({ doc, live: true, ...show(shop, x, card) }, 201, keep(shop, x));
  }
  if (req.method === 'PATCH') {
    if (!staff(rec, req)) return json({ error: 'not staff' }, 401);
    if (!ID.test(id)) return json({ error: 'invalid data' }, 400);
    let why = 'not found', did = 0;
    const next = await update(store, file(id), c => {
      if (!c) return null;
      why = '';
      if (b.undo) { if (!c.last) { why = 'nothing to undo'; return null; } const { last, ...was } = c; did = c.s - last.s; why = c.g > last.g ? 'gift' : 'add'; return { ...was, ...last }; }
      if (b.gift) { if (c.s < need) { why = 'not full'; return null; } return { ...c, last: { s: c.s, g: c.g }, s: c.s - need, g: c.g + 1, at: Date.now() }; }
      if (!Number.isInteger(b.add) || b.add < 1 || b.add > 10) { why = 'invalid data'; return null; }
      if (!live(rec)) { why = 'ended'; return null; }
      // two taps or two phones at the counter must not give two stamps for one coffee
      if (!b.sure && Date.now() - c.at < 60_000) { why = 'just now'; return null; }
      return { ...c, last: { s: c.s, g: c.g }, s: c.s + b.add, at: Date.now() };
    });
    if (!next) return json({ error: why }, why === 'not found' ? 404 : why === 'invalid data' ? 400 : why === 'ended' ? 410 : 409);
    if (b.undo) await count(store, shop, why === 'gift' ? 2 : 1, why === 'gift' ? -1 : -did); else await count(store, shop, b.gift ? 2 : 1, b.gift ? 1 : b.add);
    return json({ doc, live: live(rec), ...show(shop, id, next) });
  }
  return json({ error: 'method not allowed' }, 405);
});
export const config = { path: '/api/card', rateLimit: { windowLimit: 90, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
