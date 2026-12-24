// Every night: what /oroi/ promises about how long things are kept. Trials nobody continued go three months after their end, paid pages a year after, messages after a year.
// And one mail to the owner with the pages that stop in a few days, because nothing renews by itself. The customers who asked for a reminder get theirs too.
import { DAY, PRODUCTS, erase, open, today, update } from '../lib.mjs';
import { mailOn, send, tell } from '../mail.mjs';
import { card, settle } from './pay.mjs';

const day = d => new Date(d + 'T12:00Z').toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' });
// the address is one nobody confirmed and the page's name is whatever a stranger typed, so the letter names only the product and cannot carry anyone's words
const letter = ({ doc, paid, until, mail }) => { const p = PRODUCTS[doc.t]; return { to: mail, subject: `${paid ? 'Ο χρόνος της σελίδας σας' : 'Η δοκιμή της σελίδας σας'} τελειώνει στις ${day(until)} (${p.name})`, text: `Καλησπέρα σας.\n\n${paid ? 'Ο χρόνος που έχετε πληρώσει' : 'Η δωρεάν δοκιμή'} για τη σελίδα σας (${p.name}) τελειώνει στις ${day(until)}. Μετά σταματά να φαίνεται.\n\nΑν θέλετε να συνεχίσει: ${p.price} € ${p.years === 1 ? 'για έναν χρόνο' : `μία φορά, για ${p.years} χρόνια`}. Η διεύθυνση και το QR μένουν ίδια. Ανοίξτε τη σελίδα με τον σύνδεσμο που είναι το κλειδί σας, ή από τη συσκευή που τη φτιάξατε:\n${process.env.URL || ''}/${p.path}/\n\nΑν δεν τη χρειάζεστε, δεν κάνετε τίποτα και δεν χρωστάτε τίποτα.\n\nΤο μήνυμα ήρθε επειδή ζητήσατε υπενθύμιση όταν φτιάχνατε τη σελίδα. Αν δεν ήσασταν εσείς, απαντήστε μου και το σβήνω.\nΚατώφλι` }; };
export default async (req, context, store = open(), say = tell, post = m => (mailOn() ? send(m) : Promise.reject(new Error('mail is off')))) => {
  const ends = [], gone = [], now = today(), due = (r, more = 0) => r.until < today(Date.now() - ((r.paid ? 365 : 90) + more) * DAY), soon = today(Date.now() + 14 * DAY), next = today(Date.now() + 3 * DAY);
  // yesterday's counts of who made a page or sent a message; what is left holds nobody
  for (const name of ['made', 'sent']) await update(store, name, m => (m && m.d !== now ? { d: now, n: 0 } : null)).catch(e => console.error('counts', e.message));
  const { blobs } = await store.list({ prefix: 'page/' });
  const look = async ({ key }) => {
    let r = await store.get(key, { type: 'json' });
    // a payment nobody came back from is noticed here too; while Stripe does not answer, the page stays
    if (r?.cs) r = await settle(store, key.slice(5), r).catch(() => null);
    if (!r) return;
    if (due(r)) gone.push(key);
    return r.until >= now && r.until <= (r.paid ? soon : next) && [key, r];
  };
  // twenty at once, because Netlify stops this job at thirty seconds; a page that fails holds nothing else up and is looked at again the night after
  for (let n = 0; n < blobs.length; n += 20) ends.push(...(await Promise.all(blobs.slice(n, n + 20).map(b => look(b).catch(e => console.error('page', b.key, e.message))))).filter(Boolean));
  // one after another, because they all write in the same record of money received. After ten seconds the rest wait for the next night, so that the letters still go. Each is read again first: it may have been paid, or have a payment page open, since the look above. Where the Stripe key was taken away for good, an old payment page holds the record only a month longer
  const from = Date.now(); for (const key of gone) if (Date.now() - from < 10_000) await store.get(key, { type: 'json' }).then(r => r && (r.cs ? !card() && due(r, 30) : due(r)) && erase(store, key.slice(5))).catch(e => console.error('page', key, e.message));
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
