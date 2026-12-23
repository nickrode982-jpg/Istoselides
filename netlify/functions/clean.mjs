// Every night: what /oroi/ promises about how long things are kept. Trials nobody continued go three months after their end, paid pages a year after, messages after a year.
// And one mail to the owner with the pages that stop in a few days, because nothing renews by itself. The customers who asked for a reminder get theirs too.
import { DAY, PRODUCTS, erase, open, today, update } from '../lib.mjs';
import { mailOn, send, tell } from '../mail.mjs';
import { settle } from './pay.mjs';

const day = d => new Date(d + 'T12:00Z').toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' });
// the name is whatever someone typed: an address or a phone in it is left out, so that these letters cannot carry anyone's advertising
const letter = ({ doc, paid, until, mail }) => { const p = PRODUCTS[doc.t], n = doc.n.replace(/\S*(?:\/\/|\.\p{L}{2,})\S*|\+?\d[\d\s().-]{6,}/giu, '').trim() || p.name; return { to: mail, subject: `${paid ? 'Ο χρόνος' : 'Η δοκιμή'} για «${n}» τελειώνει στις ${day(until)}`.replace(/[\r\n]+/g, ' '), text: `Καλησπέρα σας.\n\n${paid ? 'Ο χρόνος που έχετε πληρώσει' : 'Η δωρεάν δοκιμή'} για τη σελίδα «${n}» τελειώνει στις ${day(until)}. Μετά σταματά να φαίνεται.\n\nΑν θέλετε να συνεχίσει: ${p.price} € ${p.years === 1 ? 'για έναν χρόνο' : `μία φορά, για ${p.years} χρόνια`}. Η διεύθυνση και το QR μένουν ίδια. Ανοίξτε τη σελίδα με τον σύνδεσμο που είναι το κλειδί σας, ή από τη συσκευή που τη φτιάξατε:\n${process.env.URL || ''}/${p.path}/\n\nΑν δεν τη χρειάζεστε, δεν κάνετε τίποτα και δεν χρωστάτε τίποτα.\n\nΤο μήνυμα ήρθε επειδή ζητήσατε υπενθύμιση όταν φτιάχνατε τη σελίδα. Αν δεν ήσασταν εσείς, απαντήστε μου και το σβήνω.\nΚατώφλι` }; };
export default async (req, context, store = open(), say = tell, post = m => (mailOn() ? send(m) : Promise.reject(new Error('mail is off')))) => {
  const ends = [], now = today(), soon = today(Date.now() + 14 * DAY), next = today(Date.now() + 3 * DAY);
  const { blobs } = await store.list({ prefix: 'page/' });
  for (const { key } of blobs) {
    let r = await store.get(key, { type: 'json' });
    // a payment nobody came back from is noticed here too; while Stripe does not answer, the page stays
    if (r?.cs) r = await settle(store, key.slice(5), r).catch(() => null);
    if (!r) continue;
    if (r.until >= now && r.until <= (r.paid ? soon : next)) ends.push([key, r]);
    if (r.until < today(Date.now() - (r.paid ? 365 : 90) * DAY)) await erase(store, key.slice(5));
  }
  const old = x => Date.now() - Date.parse(x.at) >= 365 * DAY;
  await update(store, 'leads', all => (all?.some(old) ? all.filter(x => !old(x)) : null));
  // the letters come last, so a mailbox that does not answer holds nothing else up. What went out is noted with the end it was about: a night that fails is made up for the night after, and nobody hears twice.
  // At most three a night to one address, which nobody has confirmed. shortcut: ten seconds of letters a night, because Netlify stops this job at thirty; give letters their own job when more than ten customers end together
  const mark = (name, k, until) => update(store, name, r => r && r.until === until ? { ...r, [k]: until } : null), start = Date.now(), to = {}, box = m => m.toLowerCase().replace(/\+[^@]*/, '');
  for (const [key, r] of ends) {
    if (!r.mail || r.wrote === r.until || Date.now() - start > 10_000 || (to[box(r.mail)] = (to[box(r.mail)] || 0) + 1) > 3) continue;
    if (await post(letter(r)).then(() => true, e => console.error('reminder', e.message))) { r.wrote = r.until; await mark(key, 'wrote', r.until); }
  }
  const news = ends.filter(([, r]) => r.told !== r.until), line = ([key, { doc, paid, until, wrote }]) => `${doc.n}\n${PRODUCTS[doc.t].name}, ${paid ? 'πληρωμένο' : 'δοκιμή'} έως ${until}\nΕπικοινωνία: ${[doc.p, doc.wa, doc.m].filter(Boolean).join(', ') || 'δεν έχει γράψει'}${wrote === until ? '\nΤου στάλθηκε υπενθύμιση με email.' : ''}\n${process.env.URL || ''}/p/?${key.slice(5)}`;
  if (news.length && await say(`Λήγουν σύντομα: ${news.length}`, news.map(line).join('\n\n')) !== false) for (const [key, r] of news) await mark(key, 'told', r.until);
  return new Response(null, { status: 204 });
};
export const config = { schedule: '@daily' };
