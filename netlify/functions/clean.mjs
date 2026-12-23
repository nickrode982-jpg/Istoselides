// Every night: what /oroi/ promises about how long things are kept. Trials nobody continued go three months after their end, paid pages a year after, messages after a year.
// And one mail to the owner with the pages that stop in a few days, because nothing renews by itself. The customers who asked for a reminder get theirs too.
import { DAY, PRODUCTS, erase, open, today, update } from '../lib.mjs';
import { mailOn, send, tell } from '../mail.mjs';
import { settle } from './pay.mjs';

const day = d => new Date(d + 'T12:00Z').toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' });
const letter = ({ doc, paid, until, mail }) => { const p = PRODUCTS[doc.t]; return { to: mail, subject: `${paid ? 'Ο χρόνος' : 'Η δοκιμή'} για «${doc.n}» τελειώνει στις ${day(until)}`.replace(/[\r\n]+/g, ' '), text: `Καλησπέρα σας.\n\n${paid ? 'Ο χρόνος που έχετε πληρώσει' : 'Η δωρεάν δοκιμή'} για τη σελίδα «${doc.n}» τελειώνει στις ${day(until)}. Μετά σταματά να φαίνεται.\n\nΑν θέλετε να συνεχίσει: ${p.price} € ${p.years === 1 ? 'για έναν χρόνο' : `μία φορά, για ${p.years} χρόνια`}. Η διεύθυνση και το QR μένουν ίδια. Ανοίξτε τη σελίδα με τον σύνδεσμο που είναι το κλειδί σας, ή από τη συσκευή που τη φτιάξατε:\n${process.env.URL || ''}/${p.path}/\n\nΑν δεν τη χρειάζεστε, δεν κάνετε τίποτα και δεν χρωστάτε τίποτα.\n\nΤο μήνυμα ήρθε επειδή ζητήσατε υπενθύμιση όταν φτιάχνατε τη σελίδα.\nΚατώφλι` }; };
export default async (req, context, store = open(), say = tell, post = m => (mailOn() ? send(m) : Promise.reject(new Error('mail is off')))) => {
  const ends = [], now = today(), soon = today(Date.now() + 14 * DAY), next = today(Date.now() + 3 * DAY);
  const { blobs } = await store.list({ prefix: 'page/' });
  // what went out is noted with the end it was about, so a night that fails is made up for the night after, and nobody hears twice
  const mark = (name, k, until) => update(store, name, r => r && r.until === until ? { ...r, [k]: until } : null);
  for (const { key } of blobs) {
    let r = await store.get(key, { type: 'json' });
    // a payment nobody came back from is noticed here too; while Stripe does not answer, the page stays
    if (r?.cs) r = await settle(store, key.slice(5), r).catch(() => null);
    if (!r) continue;
    if (r.until >= now && r.until <= (r.paid ? soon : next)) {
      if (r.mail && r.wrote !== r.until && await post(letter(r)).then(() => true, e => console.error('reminder', e.message))) { r.wrote = r.until; await mark(key, 'wrote', r.until); }
      if (r.told !== r.until) ends.push({ key, until: r.until, text: `${r.doc.n}\n${PRODUCTS[r.doc.t].name}, ${r.paid ? 'πληρωμένο' : 'δοκιμή'} έως ${r.until}\nΕπικοινωνία: ${[r.doc.p, r.doc.wa, r.doc.m].filter(Boolean).join(', ') || 'δεν έχει γράψει'}${r.wrote === r.until ? '\nΤου στάλθηκε υπενθύμιση με email.' : ''}\n${process.env.URL || ''}/p/?${key.slice(5)}` });
    }
    if (r.until < today(Date.now() - (r.paid ? 365 : 90) * DAY)) await erase(store, key.slice(5), r);
  }
  if (ends.length && await say(`Λήγουν σύντομα: ${ends.length}`, ends.map(x => x.text).join('\n\n')) !== false) for (const x of ends) await mark(x.key, 'told', x.until);
  const old = x => Date.now() - Date.parse(x.at) >= 365 * DAY;
  await update(store, 'leads', all => (all?.some(old) ? all.filter(x => !old(x)) : null));
  return new Response(null, { status: 204 });
};
export const config = { schedule: '@daily' };
