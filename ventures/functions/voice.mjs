// The sound of an Ηχώ. POST ?s=slug with the order's key and a WAV as the body (the page has already made it small: one channel, 16 kHz, a minute at most).
// GET ?s=slug plays it to whoever scans the print, once the order is paid.
import { get, json, live, open, owns, safe, update } from '../lib/lib.mjs';

const MAX = 44 + 60.5 * 32000;
export default safe(async (req, context, store = open()) => {
  const s = new URL(req.url).searchParams.get('s'), rec = await get(store, 'icho', s), name = `x/icho/${s}/voice`;
  if (!rec) return json({ error: 'not found' }, 404);
  if (req.method === 'GET') {
    const wav = rec.paid && live(rec) && await store.get(name, { type: 'arrayBuffer' });
    return wav ? new Response(wav, { headers: { 'content-type': 'audio/wav', 'cache-control': 'private, max-age=3600' } }) : json({ error: 'not found' }, 404);
  }
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  if (!owns(rec, req)) return json({ error: 'wrong key' }, 401);
  // one payment keeps one voice
  if (rec.paid && rec.doc.voice) return json({ error: 'locked' }, 409);
  if (+req.headers.get('content-length') > MAX) return json({ error: 'too big' }, 413);
  const wav = await req.arrayBuffer(), v = new DataView(wav), is = (at, t) => [...t].every((c, i) => v.getUint8(at + i) === c.charCodeAt(0));
  if (wav.byteLength > MAX) return json({ error: 'too big' }, 413);
  if (wav.byteLength < 8044 || !is(0, 'RIFF') || !is(8, 'WAVEfmt ') || v.getUint16(20, true) !== 1 || v.getUint16(22, true) !== 1 || v.getUint32(24, true) !== 16000 || v.getUint16(34, true) !== 16 || !is(36, 'data')) return json({ error: 'not a voice' }, 400);
  await store.set(name, wav);
  const next = await update(store, 'icho/' + s, r => r && { ...r, doc: { ...r.doc, voice: true } });
  return next ? json({ ok: true }) : json({ error: 'not found' }, 404);
});
export const config = { path: '/api/voice', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
