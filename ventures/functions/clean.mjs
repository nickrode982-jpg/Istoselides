// Every night: what /oroi/ promises. Trials nobody continued go a month after their end; an invitation with its guests' answers a month after it stops showing;
// a café's cards three months after its year ends. And one mail to the owner about the cafés whose year ends within two weeks, because nothing renews by itself.
import { DAY, PRODUCTS, erase, open, title, today, update } from '../lib/lib.mjs';
import { tell } from '../lib/mail.mjs';
import { settle } from './pay.mjs';

export default async (req, context, store = open(), say = tell) => {
  const soon = [];
  for (const kind of Object.keys(PRODUCTS)) {
    const { blobs } = await store.list({ prefix: kind + '/' });
    for (const { key } of blobs) {
      const id = key.slice(kind.length + 1); let r = await store.get(key, { type: 'json' });
      // while Stripe does not answer, nothing with an open payment is deleted
      if (r?.cs) r = await settle(store, kind, id, r).catch(() => null);
      if (!r) continue;
      if (r.until < today(Date.now() - (r.paid && kind === 'dekatos' ? 90 : 30) * DAY)) await erase(store, kind, id);
      else if (kind === 'dekatos' && r.until >= today() && r.until <= today(Date.now() + 14 * DAY) && r.told !== r.until) soon.push([key, r]);
    }
  }
  if (soon.length && await say(`Δέκατος: τελειώνουν ${soon.length}`, soon.map(([k, r]) => `${title(r.doc)}, ${r.paid ? 'πληρωμένο' : 'δοκιμή'} έως ${r.until} (${k})`).join('\n')) !== false) for (const [key, r] of soon) await update(store, key, x => x && { ...x, told: r.until });
  return new Response(null, { status: 204 });
};
export const config = { schedule: '@daily' };
