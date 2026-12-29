// Card, Apple Pay and Google Pay on Stripe's own page; no card number ever reaches this site. Needs STRIPE_KEY in Netlify (a test key works and moves no money).
// Without it the pages offer IRIS or bank transfer and the owner notes the payment in the office.
// GET: {card: '' | 'test' | 'live'}, also how a page finds out whether it runs with these functions at all. POST {kind, slug} with the key: {url} of Stripe's page.
import { DAY, PRODUCTS, bearer, extend, get, json, open, owns, read, title, today, update, safe } from '../lib/lib.mjs';
import { address, mailOn, send, tell } from '../lib/mail.mjs';

const secret = () => (process.env.STRIPE_KEY || '').trim();
export const card = () => secret().match(/^[sr]k_(live|test)_/)?.[1] ?? '';
const stripe = async (path, body) => {
  // the version is fixed, so a later change at Stripe cannot alter what these calls mean
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions' + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + secret(), 'stripe-version': '2026-11-18.endive' }, body: body && new URLSearchParams(body), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw Object.assign(new Error(`stripe ${r.status} ${(await r.json().catch(() => null))?.error?.message ?? ''}`), { status: r.status });
  return r.json();
};

// asks Stripe about the payment page a customer was sent to and notes the money once: the id leaves the record in the same write that marks it paid
export const settle = async (store, kind, slug, rec) => {
  if (!rec?.cs || !card()) return rec;
  const s = await stripe('/' + rec.cs).catch(e => { if (e.status === 404) return { status: 'expired' }; throw e; });
  if (s.payment_status !== 'paid' && s.status !== 'expired') return rec;
  let fresh = false;
  const next = await update(store, `${kind}/${slug}`, r => {
    if (!r) return null;
    const { cs, back, ...rest } = r; fresh = cs === rec.cs && s.payment_status === 'paid';
    if (cs !== rec.cs) return r;
    // money of a test key is not money: it opens the product only for as long as a trial lasts
    return fresh ? { ...(s.livemode ? extend(kind, rest) : { ...rest, paid: today(), until: today(Date.now() + PRODUCTS[kind].trial * DAY) }), pays: [...(r.pays || []), { at: new Date().toISOString(), sum: s.amount_total / 100, ...(s.livemode ? {} : { test: true }) }] } : rest;
  });
  if (fresh) {
    const p = PRODUCTS[kind], to = s.customer_details?.email, en = next.doc.lang === 'en';
    await tell(`${s.livemode ? 'Πληρωμή' : 'ΔΟΚΙΜΗ πληρωμής'}: ${s.amount_total / 100} €, ${p.brand}`, `${p.brand}: ${title(next.doc)}\nΕμφανίζεται έως ${next.until}\nEmail πελάτη: ${to ?? '–'}\nΘυμηθείτε το παραστατικό.`);
    // the customer's own link, the only way back in, reaches the mailbox they paid with
    if (to && address(to) && mailOn() && rec.back) await send({ to, name: p.brand, subject: en ? 'Your files are ready' : `${p.brand}: ο σύνδεσμός σας`, text: en ? `Thank you.\n\nYour files are here, and you can still change the words and the colours:\n${rec.back}\n\nKeep this message: the link opens your order without a password until ${next.until}.` : `Σας ευχαριστούμε.\n\nΑπό εδώ ανοίγετε ό,τι φτιάξατε:\n${rec.back}\n\nΚρατήστε το μήνυμα: ο σύνδεσμος ανοίγει χωρίς κωδικό, γι' αυτό μην τον δίνετε σε άλλους.` }).catch(e => console.error('mail', e.message));
  }
  return next;
};
// before something is deleted: money already paid is noted and an open payment page is closed, so nobody pays for what is gone
export const finish = async (store, kind, slug, rec) => { const r = await settle(store, kind, slug, rec); if (r?.cs && card()) await stripe(`/${r.cs}/expire`, {}); };

export default safe(async (req, context, store = open()) => {
  if (req.method === 'GET') return json({ card: card() });
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  if (!card()) return json({ error: 'not set up' }, 503);
  const b = await read(req, 2000);
  let rec = b && await get(store, b.kind, b.slug);
  if (!rec) return json({ error: 'not found' }, 404);
  if (!owns(rec, req)) return json({ error: 'wrong key' }, 401);
  try {
    const p = PRODUCTS[b.kind], name = `${b.kind}/${b.slug}`;
    rec = await settle(store, b.kind, b.slug, rec);
    // what is bought once cannot be paid twice; a year can be paid ahead, but not twice for the same tap
    if (rec.paid && (!p.years || rec.pays?.some(x => Date.now() - Date.parse(x.at) < 6e5))) return json({ paid: true, until: rec.until });
    if (rec.cs) { const s = await stripe('/' + rec.cs); if (s.status === 'open') return json({ url: s.url }); }
    const en = rec.doc.lang === 'en', page = new URL(req.url).origin + p.own + (en ? 'en/' : '') + '?' + b.slug;
    const s = await stripe('', {
      'payment_method_types[0]': 'card', mode: 'payment', locale: en ? 'en' : 'el', client_reference_id: name.replace('/', '_'), 'line_items[0][quantity]': 1, 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': p.price * 100,
      'line_items[0][price_data][product_data][name]': en ? 'The sky of one night, print files' : `${p.brand}: ${title(rec.doc)}`.slice(0, 200), 'line_items[0][price_data][product_data][description]': en ? 'One payment. Files to download and print.' : p.years ? 'Για έναν χρόνο. Δεν ανανεώνεται μόνο του.' : 'Μία φορά, χωρίς συνδρομή.',
      ...(b.kind === 'dekatos' && { 'tax_id_collection[enabled]': 'true' }), customer_creation: 'always', billing_address_collection: 'required',
      success_url: page + '&paid', cancel_url: page,
    });
    // a second tab may have opened a payment page in the same moment; only the noted one may be used
    if (!await update(store, name, r => r && !r.cs ? { ...r, cs: s.id, back: `${page}#${bearer(req)}` } : null)) return json({ error: 'try again' }, 409);
    return json({ url: s.url });
  } catch (e) { console.error('pay', e.message); return json({ error: 'stripe' }, 502); }
});
export const config = { path: '/api/pay', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
