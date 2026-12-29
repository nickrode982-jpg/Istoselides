// The guests' answers. POST {slug, id?, n, yes, ad, ch, note}: anyone with the invitation; the id that comes back changes the same answer later.
// GET ?s=slug with the hosts' key: {all}. DELETE {slug, id} with the key.
import { get, json, live, open, owns, read, word, safe } from '../lib/lib.mjs';

const line = (x, n) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, ' ').trim().slice(0, n) : '');
const count = (x, max) => (Number.isInteger(x) ? Math.min(Math.max(x, 0), max) : 0);
// what a trial takes, enough to see it work with one's own family; and a ceiling no party reaches, against robots
export const TRY = 5, MOST = 1500;
export default safe(async (req, context, store = open()) => {
  if (req.method === 'GET') {
    const s = new URL(req.url).searchParams.get('s'), rec = await get(store, 'kalesma', s);
    if (!rec) return json({ error: 'not found' }, 404);
    if (!owns(rec, req)) return json({ error: 'wrong key' }, 401);
    // shortcut: one read per answer, fine for a wedding of some hundreds of answers; keep one list if halls start using it for thousands
    const { blobs } = await store.list({ prefix: `x/kalesma/${s}/r/` });
    const all = await Promise.all(blobs.map(async b => { const r = await store.get(b.key, { type: 'json' }); return r && { ...r, id: b.key.split('/').at(-1) }; }));
    return json({ all: all.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1)) });
  }
  const b = await read(req, 4000), rec = b && await get(store, 'kalesma', b.slug);
  if (!rec) return json({ error: 'not found' }, 404);
  const base = `x/kalesma/${b.slug}/r/`, mine = owns(rec, req), known = typeof b.id === 'string' && /^[a-z0-9]{12}$/.test(b.id);
  if (req.method === 'DELETE') {
    if (!mine) return json({ error: 'wrong key' }, 401);
    if (known) await store.delete(base + b.id);
    return json({ ok: true });
  }
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  if (!live(rec)) return json({ error: 'ended' }, 410);
  const n = line(b.n, 80);
  if (!n || typeof b.yes !== 'boolean') return json({ error: 'invalid data' }, 400);
  // the last day counts in Greece, not in London; the hosts may add someone who phoned later
  if (!mine && rec.doc.rs && new Date().toLocaleDateString('sv', { timeZone: 'Europe/Athens' }) > rec.doc.rs) return json({ error: 'late' }, 403);
  const again = known && await store.get(base + b.id, { type: 'json' });
  if (!again) { const { blobs } = await store.list({ prefix: base }); if (blobs.length >= (rec.paid ? MOST : TRY)) return json({ error: 'full' }, 403); }
  const id = again ? b.id : word(12), ad = b.yes ? Math.max(1, count(b.ad, 20)) : 0;
  await store.setJSON(base + id, { n, yes: b.yes, ad, ch: b.yes && rec.doc.kids ? count(b.ch, 20) : 0, note: line(b.note, 300), at: again?.at || new Date().toISOString(), ...(again && { changed: new Date().toISOString() }), ...(mine && { hand: true }) });
  return json({ id }, again ? 200 : 201);
});
export const config = { path: '/api/rsvp', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
