// Every night: what /oroi/ promises about how long things are kept. Trials nobody continued go three months after their end, paid pages a year after, messages after a year.
import { DAY, open, today, update } from '../lib.mjs';
import { settle } from './pay.mjs';

export default async (req, context, store = open()) => {
  const { blobs } = await store.list({ prefix: 'page/' });
  for (const { key } of blobs) {
    let r = await store.get(key, { type: 'json' });
    // a payment nobody came back from is noticed here too; while Stripe does not answer, the page stays
    if (r?.cs) r = await settle(store, key.slice(5), r).catch(() => null);
    if (!r || r.until >= today(Date.now() - (r.paid ? 365 : 90) * DAY)) continue;
    await Promise.all(['page/', 'ical/', 'views/'].map(p => store.delete(p + key.slice(5))));
  }
  const old = x => Date.now() - Date.parse(x.at) >= 365 * DAY;
  await update(store, 'leads', all => (all?.some(old) ? all.filter(x => !old(x)) : null));
  return new Response(null, { status: 204 });
};
export const config = { schedule: '@daily' };
