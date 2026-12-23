// The finished print files, made only here, so nothing in the page can hand them out.
// GET ?k=kind&s=slug&f=format with the order's key: the file, if the order is paid. POST {kind, doc, f} with the office's token: a file for an order that came from elsewhere.
import { authed, get, isKind, json, live, open, owns, read, safe } from '../lib/lib.mjs';
import { clean } from '../lib/docs.mjs';
import { make } from '../lib/make.mjs';

export default safe(async (req, context, store = open()) => {
  const q = new URL(req.url).searchParams; let kind = q.get('k'), doc, f = q.get('f'), slug = q.get('s');
  if (req.method === 'POST') {
    if (!authed(req)) return json({ error: 'login again' }, 401);
    const b = await read(req, 60_000); kind = b?.kind; f = b?.f; slug = ''; doc = isKind(kind) && b.doc && typeof b.doc === 'object' ? clean[kind](b.doc) : null;
    if (!doc) return json({ error: 'invalid data' }, 400);
  } else if (req.method === 'GET') {
    const rec = await get(store, kind, slug);
    if (!rec) return json({ error: 'not found' }, 404);
    if (!owns(rec, req)) return json({ error: 'wrong key' }, 401);
    if (!rec.paid) return json({ error: 'not paid' }, 402);
    if (!live(rec)) return json({ error: 'ended' }, 410);
    doc = rec.doc;
  } else return json({ error: 'method not allowed' }, 405);
  const out = Object.hasOwn(make, kind) && await make[kind](doc, String(f), { slug, origin: new URL(req.url).origin });
  if (!out) return json({ error: 'no such file' }, 404);
  return new Response(out, { headers: { 'content-type': typeof out === 'string' ? 'image/svg+xml' : 'application/pdf', 'cache-control': 'no-store', 'content-disposition': 'attachment' } });
});
export const config = { path: '/api/file', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
