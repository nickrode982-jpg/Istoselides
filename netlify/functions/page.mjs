// The pages customers make: QR menu, guest guide, booking calendar. No accounts: whoever makes a page gets a key, and the key opens it again for changes.
// GET ?s=slug, public: {doc, live, mark}. A calendar comes with its nights closed (the owner's own and those from Booking.com or Airbnb) and never with the calendar links themselves.
// GET ?s=slug with "Authorization: Bearer <key>": also {until, paid, views}, and the whole document.
// POST {doc}: {slug, key, until}; the page works at once and is free for TRIAL days. PUT {slug, doc}, DELETE {slug} and POST {slug, code} (a partner's code) need the key.
import '../../js/doc.js';
import { DAY, PRODUCTS, TRIAL, bearer, hash, isSlug, json, open, read, same, today, update, word } from '../lib.mjs';
import { tell } from '../mail.mjs';
import { settle } from './pay.mjs';

const { clean, web } = globalThis.DOC;
export const key = (rec, req) => !!rec && !!bearer(req) && same(hash(bearer(req)), rec.key);
export const live = rec => rec.until >= today();
// a payment starts where the paid time ends, so paying early loses nothing
export const extend = (rec, years = PRODUCTS[rec.doc.t].years) => {
  const from = new Date(Math.max(Date.now(), rec.paid ? Date.parse(rec.until) : 0));
  from.setUTCFullYear(from.getUTCFullYear() + years);
  return { ...rec, until: today(+from), paid: true };
};

// the stays in another site's calendar file: whole days, the end date is the departure, so its night is free
export const parseIcal = txt => {
  if (!/BEGIN:VCALENDAR/.test(txt)) throw new Error('not a calendar');
  const from = today(), last = today(Date.now() + 550 * DAY), out = new Set();
  for (const e of txt.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1, 1000)) {
    const at = k => e.match(new RegExp(`^${k}[^:\\r\\n]*:(\\d{4})(\\d\\d)(\\d\\d)`, 'm'))?.slice(1).join('-');
    const i = at('DTSTART'); if (!i || isNaN(Date.parse(i)) || /^STATUS:CANCELLED/m.test(e)) continue;
    let o = at('DTEND'); if (!o || isNaN(Date.parse(o)) || o <= i) o = today(Date.parse(i) + DAY);
    for (let d = i < from ? from : i; d < o && d <= last; d = today(Date.parse(d) + DAY)) out.add(d);
  }
  return [...out].sort();
};
// asks the booking sites at most every half hour, when someone looks. A calendar that cannot be read keeps the nights it had, so a hiccup never opens dates
export const synced = async (store, slug, rec, get = fetch) => {
  const urls = [...new Set(rec.doc.rooms.map(r => r.ical).filter(Boolean))];
  if (!urls.length) return { nights: {} };
  const name = 'ical/' + slug, was = (await store.get(name, { type: 'json' })) || { nights: {} };
  if (Date.now() - was.at < 18e5 && urls.every(u => was.nights[hash(u)] || was.bad?.includes(hash(u)))) return was;
  const next = { at: Date.now(), nights: {}, bad: [] };
  await Promise.all(urls.map(async u => {
    const h = hash(u);
    // redirect: error, because only the booking sites' own addresses were checked
    try { const r = await get(u, { redirect: 'error', signal: AbortSignal.timeout(7000) }); if (!r.ok) throw new Error(r.status); next.nights[h] = parseIcal((await r.text()).slice(0, 2_000_000)); }
    catch (e) { console.error('ical', slug, e.message); next.bad.push(h); if (was.nights[h]) next.nights[h] = was.nights[h]; }
  }));
  await store.setJSON(name, next);
  return next;
};
const shown = async (store, slug, rec) => {
  if (rec.doc.t !== 'cal') return rec.doc;
  const ext = await synced(store, slug, rec);
  return { ...rec.doc, rooms: rec.doc.rooms.map(({ ical, ...r }) => ({ ...r, closed: [...new Set([...r.closed, ...(ical && ext.nights[hash(ical)] || [])])].sort(), stale: !!ical && !!ext.bad?.includes(hash(ical)) })) };
};

export default async (req, context, store = open()) => {
  if (req.method === 'GET') {
    const s = new URL(req.url).searchParams.get('s'); let rec = isSlug(s) && await store.get('page/' + s, { type: 'json' });
    // whoever paid and closed the tab before coming back is noticed here; if Stripe does not answer, the page is shown as it was
    if (rec?.cs) rec = await settle(store, s, rec).catch(() => rec);
    if (!rec) return json({ error: 'not found' }, 404);
    if (bearer(req)) return key(rec, req) ? json({ doc: rec.doc, until: rec.until, paid: !!rec.paid, live: live(rec), by: rec.by, views: (await store.get('views/' + s, { type: 'json' })) || {} }) : json({ error: 'wrong key' }, 401);
    if (!live(rec)) return json({ error: 'ended', name: rec.doc.n, t: rec.doc.t }, 410);
    return json({ doc: await shown(store, s, rec), mark: !rec.paid, by: rec.by }, 200, { 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, max-age=60' });
  }
  const body = await read(req);
  if (!body) return json({ error: 'invalid data' }, 400);

  if (req.method === 'POST' && body.code === undefined) {
    const doc = clean(body.doc);
    if (!doc || !doc.n) return json({ error: 'invalid data' }, 400);
    // a guide holds the Wi-Fi password, so its address must not be possible to guess
    const base = web(doc.n).slice(0, 28).replace(/-$/, '') || 'selida', k = word(20);
    for (let n = 0; n < 5; n++) {
      const slug = doc.t === 'guide' ? `${base}-${word(8)}` : n ? `${base}-${word(4)}` : base.length > 2 ? base : `${base}-${word(4)}`;
      const rec = { doc, key: hash(k), made: today(), until: today(Date.now() + TRIAL * DAY) };
      if ((await store.setJSON('page/' + slug, rec, { onlyIfNew: true })).modified) {
        await tell(`Νέα δοκιμή: ${PRODUCTS[doc.t].name}, ${doc.n}`, `${doc.n}\n${PRODUCTS[doc.t].name}\nΤηλέφωνο στη σελίδα: ${doc.p || '–'}\nΔοκιμή έως: ${rec.until}\n${new URL('/p/?' + slug, req.url)}`);
        return json({ slug, key: k, until: rec.until }, 201);
      }
    }
    return json({ error: 'store busy' }, 503);
  }

  if (!isSlug(body.slug)) return json({ error: 'invalid data' }, 400);
  const name = 'page/' + body.slug, was = await store.get(name, { type: 'json' });
  if (!was) return json({ error: 'not found' }, 404);
  if (!key(was, req)) return json({ error: 'wrong key' }, 401);

  if (req.method === 'PUT') {
    const doc = clean(body.doc);
    if (!doc || !doc.n || doc.t !== was.doc.t) return json({ error: 'invalid data' }, 400);
    const rec = await update(store, name, r => r && { ...r, doc });
    return rec ? json({ until: rec.until, live: live(rec) }) : json({ error: 'not found' }, 404);
  }
  if (req.method === 'DELETE') {
    await Promise.all([store.delete(name), store.delete('ical/' + body.slug), store.delete('views/' + body.slug)]);
    return json({ ok: true });
  }
  if (req.method === 'POST') {
    const c = String(body.code).toLowerCase().replace(/[^a-z0-9]/g, '');
    let by;
    // the code is taken first, in one write, so two pages cannot use it at the same moment
    const used = c && await update(store, 'codes', all => { const x = all?.[c]; if (!x || x.used || x.t !== was.doc.t) return null; by = x.by; return { ...all, [c]: { ...x, used: body.slug, at: today() } }; });
    if (!used) return json({ error: 'bad code' }, 400);
    const rec = await update(store, name, r => r && { ...extend(r), by });
    return json({ until: rec.until, by });
  }
  return json({ error: 'method not allowed' }, 405);
};
export const config = { path: '/api/page', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
