// Card, Apple Pay and Google Pay on Stripe's own page; no card number ever reaches this site. Needs STRIPE_KEY in Netlify (a test key works and moves no money).
// Without it the site offers the other ways to pay and the owner notes the payment in the office.
// GET: {card: '' | 'test' | 'live', mail}, also how a page finds out whether it runs with these functions at all.
// POST {slug} with the page's key: {url} of Stripe's page. POST {cs}, for the page the customer returns to: {paid, until}.
import { DAY, PRODUCTS, TRIAL, isSlug, json, open, read, today, update } from '../lib.mjs';
import { extend, key } from './page.mjs';
import { mailOn, tell } from '../mail.mjs';

const secret = () => (process.env.STRIPE_KEY || '').trim();
export const card = () => secret().match(/^[sr]k_(live|test)_/)?.[1] ?? '';
const stripe = async (path, body, idem) => {
  // the version is fixed, so a later change at Stripe cannot alter what these calls mean
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions' + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + secret(), 'stripe-version': '2026-11-18.endive', ...(idem && { 'idempotency-key': idem }) }, body: body && new URLSearchParams(body), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw Object.assign(new Error(`stripe ${r.status} ${(await r.json().catch(() => null))?.error?.message ?? ''}`), { status: r.status });
  return r.json();
};

// asks Stripe about the payment page a customer was sent to and notes the money once. The id leaves the record in the same write that adds the time, so one payment never counts twice
export const settle = async (store, slug, rec) => {
  if (!rec?.cs || !card()) return rec;
  const s = await stripe('/' + rec.cs).catch(e => { if (e.status === 404) return { status: 'expired' }; throw e; });
  if (s.payment_status !== 'paid' && s.status !== 'expired') return rec;
  let fresh = false;
  const next = await update(store, 'page/' + slug, r => {
    if (!r) return null;
    const { cs, ...rest } = r; fresh = cs === rec.cs && s.payment_status === 'paid';
    if (cs !== rec.cs) return r;
    // money of a test key is not money: it keeps the page only as long as a trial does
    return fresh ? { ...(s.livemode ? extend(rest) : { ...rest, paid: true, until: [rest.until, today(Date.now() + TRIAL * DAY)].sort().at(-1) }), pays: [...(r.pays || []), { at: new Date().toISOString(), sum: s.amount_total / 100, ...(s.livemode ? {} : { test: true }) }] } : rest;
  });
  if (fresh) await tell(`${s.livemode ? 'Πληρωμή' : 'ΔΟΚΙΜΗ πληρωμής'}: ${s.amount_total / 100} €, ${next.doc.n}`, `${next.doc.n}\n${PRODUCTS[next.doc.t].name}\nΙσχύει έως ${next.until}\nEmail πελάτη: ${s.customer_details?.email ?? '–'}\nΘυμηθείτε το παραστατικό.`);
  return next;
};

// before a page is deleted: money already paid is noted, and a payment page still open is closed, so nobody pays for something that is gone
export const finish = async (store, slug, rec) => { const r = await settle(store, slug, rec); if (r?.cs && card()) await stripe(`/${r.cs}/expire`, {}); };

export default async (req, context, store = open()) => {
  if (req.method === 'GET') return json({ card: card(), mail: mailOn() });
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  if (!card()) return json({ error: 'not set up' }, 503);
  const body = await read(req, 2000);
  if (!isSlug(body?.slug)) return json({ error: 'invalid data' }, 400);
  let rec = await store.get('page/' + body.slug, { type: 'json' });
  if (!rec) return json({ error: 'not found' }, 404);
  if (!key(rec, req)) return json({ error: 'wrong key' }, 401);
  try {
    const had = rec.cs, next = await settle(store, body.slug, rec);
    if (body.done) return json({ paid: !!next.paid, until: next.until });
    if (had && !next.cs && next.pays?.length > (rec.pays?.length || 0)) return json({ paid: true, until: next.until });
    rec = next;
    // the same page again, so two open tabs cannot pay twice
    if (rec.cs) { const s = await stripe('/' + rec.cs); if (s.status === 'open') return json({ url: s.url }); }
    const p = PRODUCTS[rec.doc.t], back = `${new URL(req.url).origin}/${p.path}/`;
    const s = await stripe('', {
      // cards, and with them Apple Pay and Google Pay. A bank debit would leave the page waiting for days
      'payment_method_types[0]': 'card', mode: 'payment', locale: 'el', client_reference_id: body.slug, 'line_items[0][quantity]': 1, 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': p.price * 100,
      'line_items[0][price_data][product_data][name]': `${p.name}, ${rec.doc.n}`, 'line_items[0][price_data][product_data][description]': p.years === 1 ? 'Για έναν χρόνο. Δεν ανανεώνεται μόνο του.' : `Μία φορά, για ${p.years} χρόνια.`,
      // the tax number, for the invoice
      'tax_id_collection[enabled]': 'true', customer_creation: 'always', billing_address_collection: 'required',
      success_url: `${back}?paid=${body.slug}`, cancel_url: back,
    });
    // a second tab may have opened a payment page in the same moment; only the noted one may be used, or money could arrive that nobody sees
    if (!await update(store, 'page/' + body.slug, r => r && !r.cs ? { ...r, cs: s.id } : null)) return json({ error: 'try again' }, 409);
    return json({ url: s.url });
  } catch (e) { console.error('pay', e.message); return json({ error: 'stripe' }, 502); }
};
export const config = { path: '/api/pay', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
