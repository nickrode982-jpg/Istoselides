// Counts, nothing else: no cookies, no addresses, no visitor ids. POST {e: event} for the site, POST {v: slug} for a customer's page.
// Kept as hits/YYYY-MM = {event: {day: n}} and views/slug = {day: n}. Two visits in the same instant may retry; a count that still fails is dropped.
import { isSlug, open, read, today, update } from '../lib.mjs';

export const EVENTS = ['home', 'domatia', 'magazi', 'apeftheias', 'sezon', 'stoixeia', 'katalogos', 'odigos', 'imerologio', 'elegxos', 'ektyposi', 'synergates', 'promitheia', 'telos', 'climate-fee', 'minymata', 'kostos', 'piata', 'allergiogona', 'kritikes', 'qr', 'oroi', 'en', 'named', 'package', 'contact', 'lead', 'publish-menu', 'publish-guide', 'publish-cal', 'pay', 'code', 'check', 'print', 'order'];
export default async (req, context, store = open()) => {
  const b = req.method === 'POST' && await read(req, 300), d = today(), ok = new Response(null, { status: 204 });
  if (!b) return new Response(null, { status: 400 });
  try {
    if (EVENTS.includes(b.e)) await update(store, 'hits/' + d.slice(0, 7), h => ({ ...h, [b.e]: { ...h?.[b.e], [d]: (h?.[b.e]?.[d] || 0) + 1 } }));
    else if (isSlug(b.v) && await store.getMetadata('page/' + b.v)) await update(store, 'views/' + b.v, v => Object.fromEntries(Object.entries({ ...v, [d]: (v?.[d] || 0) + 1 }).slice(-400)));
  } catch (e) { console.error('hit', e.message); }
  return ok;
};
export const config = { path: '/api/hit', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
