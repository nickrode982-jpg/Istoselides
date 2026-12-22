// A new page. POST {doc}: {slug, key, until}; it works at once and is free for TRIAL days. Apart from page.mjs, so that making pages has a much lower limit than changing them.
import '../../js/doc.js';
import { DAY, PRODUCTS, TRIAL, hash, json, open, read, today, update, word } from '../lib.mjs';
import { tell } from '../mail.mjs';

const { clean, web } = globalThis.DOC;
// no real day comes near these; they keep a robot from filling the store or using up the day's emails
const MOST = 300, MAILS = 30;
export default async (req, context, store = open()) => {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const doc = clean((await read(req))?.doc);
  if (!doc || !doc.n) return json({ error: 'invalid data' }, 400);
  const day = await update(store, 'made', m => ({ d: today(), n: m?.d === today() ? m.n + 1 : 1 }));
  if (day.n > MOST) return json({ error: 'too many today' }, 429);
  // a guide holds the Wi-Fi password, so its address must not be possible to guess
  const base = web(doc.n).slice(0, 28).replace(/-$/, '') || 'selida', k = word(20);
  for (let n = 0; n < 5; n++) {
    const slug = doc.t === 'guide' ? `${base}-${word(8)}` : n ? `${base}-${word(4)}` : base.length > 2 ? base : `${base}-${word(4)}`;
    const rec = { doc, key: hash(k), made: today(), until: today(Date.now() + TRIAL * DAY) };
    if ((await store.setJSON('page/' + slug, rec, { onlyIfNew: true })).modified) {
      if (day.n <= MAILS) await tell(`Νέα δοκιμή: ${PRODUCTS[doc.t].name}, ${doc.n}`, `${doc.n}\n${PRODUCTS[doc.t].name}\nΤηλέφωνο στη σελίδα: ${doc.p || '–'}\nΔοκιμή έως: ${rec.until}\n${new URL('/p/?' + slug, req.url)}`);
      return json({ slug, key: k, until: rec.until }, 201);
    }
  }
  return json({ error: 'store busy' }, 503);
};
export const config = { path: '/api/new', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
