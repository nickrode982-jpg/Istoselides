// The one photo of an invitation. POST ?s=slug with the hosts' key and a JPEG as the body (the page has already made it small); an empty body removes it. GET ?s=slug&v=version shows it.
import { get, json, live, open, owns, update, safe } from '../lib/lib.mjs';

const MAX = 900_000;
export default safe(async (req, context, store = open()) => {
  const s = new URL(req.url).searchParams.get('s'), rec = await get(store, 'kalesma', s), name = `x/kalesma/${s}/photo`;
  if (!rec) return json({ error: 'not found' }, 404);
  if (req.method === 'GET') {
    const img = live(rec) && rec.doc.photo && await store.get(name, { type: 'arrayBuffer' });
    return img ? new Response(img, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' } }) : json({ error: 'not found' }, 404);
  }
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  if (!owns(rec, req)) return json({ error: 'wrong key' }, 401);
  if (+req.headers.get('content-length') > MAX) return json({ error: 'too big' }, 413);
  const img = await req.arrayBuffer(), b = new Uint8Array(img);
  if (img.byteLength > MAX) return json({ error: 'too big' }, 413);
  if (b.length && !(b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff)) return json({ error: 'not a jpeg' }, 400);
  if (b.length) await store.set(name, img); else await store.delete(name);
  const next = await update(store, 'kalesma/' + s, r => r && { ...r, doc: { ...r.doc, photo: b.length ? Date.now() : 0 } });
  return json({ photo: next.doc.photo });
});
export const config = { path: '/api/photo', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
