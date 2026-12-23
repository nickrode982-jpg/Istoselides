// The functions against a store in memory: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { memory } from '../dev.mjs';
import { DAY, hash, today } from '../lib/lib.mjs';
import { clean as docs, iban, web } from '../lib/docs.mjs';
import fresh from '../functions/new.mjs';
import item from '../functions/item.mjs';
import rsvp, { TRY } from '../functions/rsvp.mjs';
import photo from '../functions/photo.mjs';
import card from '../functions/card.mjs';
import guest from '../functions/guest.mjs';
import office from '../functions/office.mjs';
import pay from '../functions/pay.mjs';
import clean from '../functions/clean.mjs';

const ask = async (fn, store, method, body, key, q = '', headers = {}) => {
  const r = await fn(new Request('https://x.test/api/x' + q, { method, headers: { ...headers, ...(key && { authorization: 'Bearer ' + key }) }, body: body && JSON.stringify(body) }), {}, store);
  return { status: r.status, cookie: r.headers.get('set-cookie')?.split(';')[0], ...(r.status === 204 ? {} : await r.json()) };
};
const soon = today(Date.now() + 100 * DAY), wed = { t: 'wedding', a: 'Άννα', b: 'Νίκος', date: soon, time: '18:30', kids: true, ev: [{ k: 'church', n: 'Άγιος Νικόλαος', ad: 'Βουλιαγμένη', map: 'https://maps.app.goo.gl/abc' }, { k: 'reception', n: 'Κτήμα', map: 'https://evil.test/maps' }] };
const sky = { at: '2019-06-15T22:30', tz: 'Europe/Athens', lat: 37.98, lng: 23.73, place: 'Αθήνα', title: 'Άννα & Νίκος' }, shop = { n: 'Καφέ Μέλι', gift: '1 καφές', need: 5, hello: 1 };
const make = async (s, kind, doc) => ask(fresh, s, 'POST', { kind, doc });

test('an invitation is made, seen, changed with its key only, and its address cannot be guessed', async () => {
  const s = memory(), a = await make(s, 'kalesma', wed);
  assert.equal(a.status, 201); assert.match(a.slug, /^anna-nikos-[a-z0-9]{6}$/);
  const q = `?k=kalesma&s=${a.slug}`, g = await ask(item, s, 'GET', null, null, q);
  assert.equal(g.mark, true); assert.equal(g.until, undefined); assert.equal(g.doc.ev[0].map, 'https://maps.app.goo.gl/abc'); assert.equal(g.doc.ev[1].map, '');
  assert.equal((await ask(item, s, 'PUT', { kind: 'kalesma', slug: a.slug, doc: { ...wed, a: 'Εύα' } }, 'wrong')).status, 401);
  assert.equal((await ask(item, s, 'PUT', { kind: 'kalesma', slug: a.slug, doc: { ...wed, a: 'Εύα' } }, a.key)).doc.a, 'Εύα');
  assert.equal((await ask(item, s, 'GET', null, a.key, q)).paid, false);
  assert.equal((await ask(item, s, 'DELETE', { kind: 'kalesma', slug: a.slug })).status, 401);
  for (const bad of [null, {}, { ...wed, a: '' }, { ...wed, date: '2027-02-30' }]) assert.equal((await make(s, 'kalesma', bad)).status, 400);
  assert.equal((await make(s, '__proto__', wed)).status, 400);
});

test('guests answer, change their answer, and only the hosts read the list', async () => {
  const s = memory(), a = await make(s, 'kalesma', wed), to = b => ask(rsvp, s, 'POST', { slug: a.slug, ...b });
  const one = await to({ n: 'Θεία Μαρία', yes: true, ad: 2, ch: 1, note: 'Χωρίς γλουτένη' }); assert.equal(one.status, 201);
  assert.equal((await to({ id: one.id, n: 'Θεία Μαρία', yes: false, ad: 2 })).status, 200);
  assert.equal((await ask(rsvp, s, 'GET', null, null, '?s=' + a.slug)).status, 401);
  const l = await ask(rsvp, s, 'GET', null, a.key, '?s=' + a.slug); assert.equal(l.all.length, 1); assert.equal(l.all[0].yes, false); assert.equal(l.all[0].ad, 0);
  for (const bad of [{ n: '', yes: true }, { n: 'x' }, { n: 'x', yes: 'true' }]) assert.equal((await to(bad)).status, 400);
  for (let i = 1; i < TRY; i++) assert.equal((await to({ n: 'Κ' + i, yes: true, ad: 999, ch: -4 })).status, 201);
  assert.equal((await to({ n: 'Ένας ακόμη', yes: true })).error, 'full', 'a trial takes a few');
  const all = (await ask(rsvp, s, 'GET', null, a.key, '?s=' + a.slug)).all; assert.deepEqual([all[0].ad, all[0].ch], [20, 0]);
  assert.equal((await ask(rsvp, s, 'DELETE', { slug: a.slug, id: one.id })).status, 401); await ask(rsvp, s, 'DELETE', { slug: a.slug, id: one.id }, a.key); assert.equal((await ask(rsvp, s, 'GET', null, a.key, '?s=' + a.slug)).all.length, 4);
  assert.equal((await ask(item, s, 'DELETE', { kind: 'kalesma', slug: a.slug }, a.key)).ok, true);
  assert.equal((await s.list({ prefix: 'x/' })).blobs.length, 0, 'the answers go with the invitation');
});

test('after the last day only the hosts add answers', async () => {
  const s = memory(), a = await make(s, 'kalesma', { ...wed, rs: today(Date.now() - 3 * DAY) });
  assert.equal((await ask(rsvp, s, 'POST', { slug: a.slug, n: 'Άργησα', yes: true })).error, 'late');
  assert.equal((await ask(rsvp, s, 'POST', { slug: a.slug, n: 'Πήρε τηλέφωνο', yes: true }, a.key)).status, 201);
});

test('a photo is a JPEG from the hosts', async () => {
  const s = memory(), a = await make(s, 'kalesma', wed), send = (body, key) => photo(new Request('https://x.test/api/photo?s=' + a.slug, { method: 'POST', body, headers: { authorization: 'Bearer ' + key } }), {}, s);
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 1, 2]);
  assert.equal((await send(jpg, 'no')).status, 401); assert.equal((await send(new TextEncoder().encode('<svg onload=1>'), a.key)).status, 400);
  assert.equal((await send(jpg, a.key)).status, 200); await ask(item, s, 'PUT', { kind: 'kalesma', slug: a.slug, doc: { ...wed, photo: 5 } }, a.key);
  const g = await photo(new Request('https://x.test/api/photo?s=' + a.slug), {}, s); assert.equal(g.headers.get('content-type'), 'image/jpeg'); assert.equal((await g.arrayBuffer()).byteLength, 5);
  await send(null, a.key); assert.equal((await photo(new Request('https://x.test/api/photo?s=' + a.slug), {}, s)).status, 404);
});

test('the link preview carries the names, and what someone typed cannot become code', async () => {
  const s = memory(), a = await make(s, 'kalesma', { ...wed, a: '<script>alert(1)</script>$&' }), page = async () => '<title>Πρόσκληση</title><body>';
  const t = await (await guest(new Request('https://x.test/k/' + a.slug), {}, s, page)).text();
  assert.match(t, /og:title/); assert.ok(!t.includes('<script>alert')); assert.match(t, /share-stefana\.png/);
  const c = await make(s, 'kalesma', { ...wed, date: '2027-07-10', time: '18:30' }), r = await guest(new Request(`https://x.test/k/${c.slug}?ics`), {}, s, page), i = (await r.text()).replace(/\r\n /g, '');
  assert.match(r.headers.get('content-type'), /calendar/); assert.match(i, /DTSTART:20270710T153000Z\r\n/); assert.match(i, /LOCATION:Άγιος Νικόλαος\\, Βουλιαγμένη/);
  assert.equal((await guest(new Request('https://x.test/k/nothing-here'), {}, s, page)).status, 404);
});

test('stamps: only the staff gives them, no double taps, the gift takes a full row', async () => {
  const s = memory(), a = await make(s, 'dekatos', shop), staff = (await ask(item, s, 'GET', null, a.key, `?k=dekatos&s=${a.slug}`)).staff;
  assert.equal((await ask(item, s, 'GET', null, null, `?k=dekatos&s=${a.slug}`)).staff, undefined);
  const c = await ask(card, s, 'POST', { shop: a.slug }); assert.equal(c.s, 1); assert.match(c.c, /\.[a-z0-9]{12}$/);
  assert.equal((await ask(card, s, 'POST', { shop: a.slug }, null, '', { cookie: c.cookie })).c, c.c, 'the same phone keeps its card');
  assert.equal((await ask(card, s, 'PATCH', { c: c.c, add: 1 })).status, 401); assert.equal((await ask(card, s, 'PATCH', { c: c.c, add: 1 }, a.key)).status, 401);
  const give = b => ask(card, s, 'PATCH', { c: c.c, ...b }, staff);
  assert.equal((await give({ add: 3 })).s, 4); assert.equal((await give({ add: 1 })).error, 'just now'); assert.equal((await give({ gift: true })).error, 'not full');
  assert.equal((await give({ add: 2, sure: true })).s, 6);
  const g = await give({ gift: true }); assert.deepEqual([g.s, g.g], [1, 1]);
  const u = await give({ undo: true }); assert.deepEqual([u.s, u.g], [6, 0]); assert.equal((await give({ undo: true })).status, 409);
  for (const add of [0, -5, 11, 1.5, '2']) assert.equal((await give({ add, sure: true })).status, 400);
  assert.equal((await ask(card, s, 'GET', null, staff, `?shop=${a.slug}&find=${c.c.split('.')[1].slice(0, 4)}`)).c, c.c);
  const st = await ask(card, s, 'GET', null, a.key, `?shop=${a.slug}&stats`); assert.deepEqual(st.days[today()], [1, 5, 0]); assert.equal(st.cards, 1);
  assert.equal((await ask(card, s, 'GET', null, staff, `?shop=${a.slug}&stats`)).status, 401);
  assert.equal((await ask(item, s, 'POST', { kind: 'dekatos', slug: a.slug, staff: true }, staff)).status, 401);
  const next = (await ask(item, s, 'POST', { kind: 'dekatos', slug: a.slug, staff: true }, a.key)).staff;
  assert.equal((await give({ add: 1, sure: true })).status, 401); assert.equal((await ask(card, s, 'PATCH', { c: c.c, add: 1, sure: true }, next)).status, 200);
});

test('when a shop stops, no new cards or stamps, but a full card is honoured', async () => {
  const s = memory(), a = await make(s, 'dekatos', { ...shop, hello: 0 }), rec = await s.get('dekatos/' + a.slug, { type: 'json' }), c = await ask(card, s, 'POST', { shop: a.slug });
  await ask(card, s, 'PATCH', { c: c.c, add: 5 }, rec.staff);
  await s.setJSON('dekatos/' + a.slug, { ...rec, until: today(Date.now() - DAY) });
  assert.equal((await ask(card, s, 'POST', { shop: a.slug })).status, 410); assert.equal((await ask(card, s, 'PATCH', { c: c.c, add: 1, sure: true }, rec.staff)).status, 410);
  assert.equal((await ask(card, s, 'PATCH', { c: c.c, gift: true }, rec.staff)).g, 1);
});

test('a paid poster keeps its night, its words may change', async () => {
  const s = memory(), a = await make(s, 'nyxta', sky);
  assert.equal((await ask(item, s, 'GET', null, null, `?k=nyxta&s=${a.slug}`)).status, 404);
  const put = d => ask(item, s, 'PUT', { kind: 'nyxta', slug: a.slug, doc: d }, a.key);
  assert.equal((await put({ ...sky, at: '2020-01-01T00:00' })).doc.at, '2020-01-01T00:00');
  await s.setJSON('nyxta/' + a.slug, { ...await s.get('nyxta/' + a.slug, { type: 'json' }), paid: today() });
  const p = await put({ ...sky, at: '2021-01-01T00:00', lat: 1, title: 'Αλλιώς' }); assert.equal(p.doc.at, '2020-01-01T00:00'); assert.equal(p.doc.lat, 37.98); assert.equal(p.doc.title, 'Αλλιώς');
  for (const bad of [{ ...sky, tz: 'Mars/One' }, { ...sky, lat: 91 }, { ...sky, lat: '37' }, { ...sky, at: 'x' }]) assert.equal((await make(s, 'nyxta', bad)).status, 400);
});

test('the office: password, a payment by hand, a lost key, and money remembered after a deletion', async () => {
  process.env.ADMIN_PASSWORD = 'a-long-password-for-tests';
  const s = memory(), a = await make(s, 'kalesma', wed), b = await make(s, 'dekatos', shop);
  assert.equal((await ask(office, s, 'GET')).status, 401); assert.equal((await ask(office, s, 'POST', { password: 'x' })).status, 401);
  const t = (await ask(office, s, 'POST', { password: process.env.ADMIN_PASSWORD })).token, do_ = x => ask(office, s, 'PATCH', x, t);
  assert.equal((await do_({ paid: 'kalesma/' + a.slug, sum: 45 })).until, today(Date.parse(soon) + 60 * DAY), 'an invitation stays until after its day');
  const y = new Date(); y.setUTCFullYear(y.getUTCFullYear() + 1); assert.equal((await do_({ paid: 'dekatos/' + b.slug, sum: 79 })).until, today(+y));
  assert.equal((await ask(item, s, 'GET', null, null, `?k=kalesma&s=${a.slug}`)).mark, false);
  const far = await ask(item, s, 'PUT', { kind: 'kalesma', slug: a.slug, doc: { ...wed, date: '2040-01-01' } }, a.key); assert.equal(far.until, today(Date.now() + 550 * DAY), 'not one invitation for ever');
  const k = (await do_({ key: 'kalesma/' + a.slug })).key; assert.equal((await s.get('kalesma/' + a.slug, { type: 'json' })).key, hash(k));
  await do_({ remove: 'kalesma/' + a.slug }); const l = await ask(office, s, 'GET', null, t); assert.equal(l.items.length, 1); assert.equal(l.income[0].sum, 45);
  assert.equal((await do_({ remove: 'made/x' })).status, 404);
});

test('a card payment counts once, whatever is asked twice', async t => {
  process.env.STRIPE_KEY = 'sk_test_x'; t.after(() => { delete process.env.STRIPE_KEY; });
  let made = 0, state = { status: 'open', payment_status: 'unpaid' }; const sent = [];
  t.mock.method(globalThis, 'fetch', async (u, o) => { if (o.method === 'POST') { made++; sent.push(o.body); return Response.json({ id: 'cs_1', url: 'https://checkout.stripe.test/1' }); } return Response.json({ url: 'https://checkout.stripe.test/1', amount_total: 4500, livemode: true, ...state }); });
  const s = memory(), a = await make(s, 'kalesma', wed), go = key => ask(pay, s, 'POST', { kind: 'kalesma', slug: a.slug }, key);
  assert.equal((await go('no')).status, 401); assert.ok((await go(a.key)).url); assert.ok((await go(a.key)).url); assert.equal(made, 1, 'two tabs, one payment page');
  assert.equal(sent[0].get('line_items[0][price_data][unit_amount]'), '4500'); assert.ok(!String(sent[0]).includes(a.key), 'the key never goes to Stripe');
  state = { status: 'complete', payment_status: 'paid' };
  const seen = await Promise.all([1, 2, 3].map(() => ask(item, s, 'GET', null, a.key, `?k=kalesma&s=${a.slug}`))); assert.ok(seen.some(x => x.paid));
  const r = await s.get('kalesma/' + a.slug, { type: 'json' }); assert.equal(r.pays.length, 1); assert.equal(r.cs, undefined); assert.equal(r.back, undefined);
  assert.equal((await go(a.key)).paid, true); assert.equal(made, 1);
});

test('at night old things go and the rest stays', async () => {
  const s = memory(), a = await make(s, 'kalesma', wed), b = await make(s, 'dekatos', shop), c = await make(s, 'nyxta', sky), set = async (k, x) => s.setJSON(k, { ...await s.get(k, { type: 'json' }), ...x });
  await set('kalesma/' + a.slug, { until: today(Date.now() - 31 * DAY) }); await set('dekatos/' + b.slug, { paid: today(), until: today(Date.now() - 31 * DAY) });
  const said = []; await clean(null, {}, s, async (...x) => said.push(x));
  assert.equal(await s.get('kalesma/' + a.slug), null); assert.ok(await s.get('dekatos/' + b.slug)); assert.ok(await s.get('nyxta/' + c.slug)); assert.equal(said.length, 0);
  await set('dekatos/' + b.slug, { until: today(Date.now() + 5 * DAY) }); await clean(null, {}, s, async (...x) => said.push(x)); await clean(null, {}, s, async (...x) => said.push(x)); assert.equal(said.length, 1);
});

test('names in an address, bank numbers, odd input', () => {
  assert.equal(web('Μαρία-Ελένη Παπαδοπούλου'), 'maria-eleni-papadopoulou'); assert.equal(web('!!!'), '');
  assert.equal(iban('GR16 0110 1250 0000 0001 2300 695'), 'GR1601101250000000012300695'); assert.equal(iban('GR16 0110 1250 0000 0001 2300 696'), ''); assert.equal(iban('x'), '');
  assert.equal(docs.dekatos({ n: 'x', gift: 'y', need: 100 }).need, 9); assert.equal(docs.kalesma({ ...wed, t: 'constructor' }).t, 'wedding');
});
