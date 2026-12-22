// Every night: what /oroi/ promises about how long things are kept. Trials nobody continued go three months after their end, paid pages a year after, messages after a year.
// And one mail to the owner with the pages that stop in a few days, because nothing renews by itself.
import { DAY, PRODUCTS, open, today, update } from '../lib.mjs';
import { tell } from '../mail.mjs';
import { settle } from './pay.mjs';

export default async (req, context, store = open(), say = tell) => {
  const ends = [], soon = today(Date.now() + 14 * DAY), next = today(Date.now() + 3 * DAY);
  const { blobs } = await store.list({ prefix: 'page/' });
  for (const { key } of blobs) {
    let r = await store.get(key, { type: 'json' });
    // a payment nobody came back from is noticed here too; while Stripe does not answer, the page stays
    if (r?.cs) r = await settle(store, key.slice(5), r).catch(() => null);
    if (r && r.until === (r.paid ? soon : next)) ends.push(`${r.doc.n}\n${PRODUCTS[r.doc.t].name}, ${r.paid ? 'πληρωμένο' : 'δοκιμή'} έως ${r.until}\nΕπικοινωνία: ${[r.doc.p, r.doc.wa, r.doc.m].filter(Boolean).join(', ') || 'δεν έχει γράψει'}\n${process.env.URL || ''}/p/?${key.slice(5)}`);
    if (!r || r.until >= today(Date.now() - (r.paid ? 365 : 90) * DAY)) continue;
    await Promise.all(['page/', 'ical/', 'views/'].map(p => store.delete(p + key.slice(5))));
  }
  if (ends.length) await say(`Λήγουν σύντομα: ${ends.length}`, ends.join('\n\n'));
  const old = x => Date.now() - Date.parse(x.at) >= 365 * DAY;
  await update(store, 'leads', all => (all?.some(old) ? all.filter(x => !old(x)) : null));
  return new Response(null, { status: 204 });
};
export const config = { schedule: '@daily' };
