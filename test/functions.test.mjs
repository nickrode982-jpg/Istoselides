// The functions against a store in memory: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import page, { parseIcal, synced, extend } from '../netlify/functions/page.mjs';
import fresh from '../netlify/functions/new.mjs';
import clean from '../netlify/functions/clean.mjs';
import pay from '../netlify/functions/pay.mjs';
import office from '../netlify/functions/office.mjs';
import lead from '../netlify/functions/lead.mjs';
import hit from '../netlify/functions/hit.mjs';
import check, { isPublic, judge, target } from '../netlify/functions/check.mjs';
import { today, hash, DAY, tokenFor, authed } from '../netlify/lib.mjs';

const memory = () => {
  const m = new Map(); let n = 0;
  return {
    m,
    async get(k) { return m.has(k) ? JSON.parse(m.get(k).v) : null; },
    async getMetadata(k) { return m.has(k) ? { etag: m.get(k).etag } : null; },
    async getWithMetadata(k) { return m.has(k) ? { data: JSON.parse(m.get(k).v), etag: m.get(k).etag } : null; },
    async setJSON(k, v, o = {}) { if ((o.onlyIfNew && m.has(k)) || (o.onlyIfMatch && m.get(k)?.etag !== o.onlyIfMatch)) return { modified: false }; m.set(k, { v: JSON.stringify(v), etag: String(++n) }); return { modified: true }; },
    async delete(k) { m.delete(k); },
    async list({ prefix }) { return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; },
  };
};
const ask = async (fn, store, method, body, key, q = '') => {
  const r = await fn(new Request('https://katofli.test/api/x' + q, { method, headers: { ...(key && { authorization: 'Bearer ' + key }) }, body: body && JSON.stringify(body) }), {}, store);
  return { status: r.status, ...(r.status === 204 ? {} : await r.json()) };
};
const menu = { t: 'menu', n: 'Ταβέρνα Το Κύμα', langs: ['el', 'en'], g: [{ n: { el: 'Ορεκτικά' }, i: [{ n: { el: 'Τζατζίκι' }, p: 4.5 }] }] };
const cal = { t: 'cal', n: 'Βίλα Μελτέμι', rooms: [{ n: { el: 'Βίλα' }, max: 4, p: [100, 150, 200], closed: [today(Date.now() + DAY)], ical: 'https://admin.booking.com/hotel/x.ics?t=secret' }] };

test('a page is made, read, changed with its key only, and deleted', async () => {
  const s = memory(), a = await ask(fresh, s, 'POST', { doc: menu });
  assert.equal(a.status, 201); assert.equal(a.slug, 'taverna-to-kyma'); assert.equal(a.until, today(Date.now() + 14 * DAY));
  const g = await ask(page, s, 'GET', null, null, '?s=' + a.slug);
  assert.equal(g.doc.g[0].i[0].p, 4.5); assert.equal(g.mark, true); assert.equal(g.until, undefined);
  assert.equal((await ask(page, s, 'PUT', { slug: a.slug, doc: { ...menu, n: 'Άλλο' } }, 'wrong')).status, 401);
  assert.equal((await ask(page, s, 'PUT', { slug: a.slug, rev: 0, doc: { ...cal } }, a.key)).status, 400, 'a menu cannot turn into a calendar');
  assert.equal((await ask(page, s, 'PUT', { slug: a.slug, rev: 0, doc: { ...menu, n: 'Άλλο' } }, a.key)).status, 200);
  assert.equal((await ask(page, s, 'PUT', { slug: a.slug, rev: 0, doc: menu }, a.key)).status, 409, 'an old copy never undoes a newer change');
  assert.equal((await ask(page, s, 'PUT', { slug: a.slug, doc: menu }, a.key)).status, 409); assert.equal((await s.get('page/' + a.slug)).doc.n, 'Άλλο');
  assert.equal((await ask(page, s, 'GET', null, null, '?s=' + a.slug)).doc.n, 'Άλλο');
  const b = await ask(fresh, s, 'POST', { doc: menu }); assert.match(b.slug, /^taverna-to-kyma-[a-z0-9]{4}$/);
  assert.equal((await ask(page, s, 'DELETE', { slug: a.slug })).status, 401);
  assert.equal((await ask(page, s, 'DELETE', { slug: a.slug }, a.key)).status, 200);
  assert.equal((await ask(page, s, 'GET', null, null, '?s=' + a.slug)).status, 404);
  assert.ok(!JSON.stringify([...s.m.values()]).includes(b.key), 'the key itself is never stored');
});
test('nonsense is refused', async () => {
  const s = memory();
  for (const b of [{}, { doc: 1 }, { doc: { t: 'constructor', n: 'x' } }, { doc: { t: 'menu', n: '' } }, { slug: '../leads', code: 'x' }]) assert.equal((await ask(page, s, 'POST', b)).status, 400, JSON.stringify(b));
  assert.equal((await ask(page, s, 'GET', null, null, '?s=../leads')).status, 404);
  assert.equal((await ask(fresh, s, 'POST', { doc: { ...menu, x: 'a'.repeat(300_001) } })).status, 400);
});
test('a guide has an address nobody can guess', async () => {
  const a = await ask(fresh, memory(), 'POST', { doc: { t: 'guide', n: 'Σπίτι', wifi: { s: 'a', p: 'b' } } });
  assert.match(a.slug, /^spiti-[a-z0-9]{8}$/);
});
test('a trial ends, a payment brings the page back and paying early loses nothing', async () => {
  const s = memory(), a = await ask(fresh, s, 'POST', { doc: menu }), name = 'page/' + a.slug, rec = await s.get(name);
  await s.setJSON(name, { ...rec, until: today(Date.now() - DAY) });
  const g = await ask(page, s, 'GET', null, null, '?s=' + a.slug); assert.equal(g.status, 410); assert.equal(g.doc, undefined);
  const one = extend(await s.get(name)); assert.equal(one.until.slice(0, 4), String(new Date().getUTCFullYear() + 1));
  assert.equal(extend(one).until.slice(0, 4), String(new Date().getUTCFullYear() + 2));
});
test('a calendar shows closed nights and never the calendar link', async () => {
  const s = memory(), a = await ask(fresh, s, 'POST', { doc: cal }), rec = await s.get('page/' + a.slug), d = k => today(Date.now() + k * DAY).replaceAll('-', '');
  const ics = `BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nDTSTART;VALUE=DATE:${d(5)}\r\nDTEND;VALUE=DATE:${d(7)}\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nDTSTART:${d(9)}\r\nDTEND:${d(10)}\r\nSTATUS:CANCELLED\r\nEND:VEVENT\r\nEND:VCALENDAR`;
  assert.deepEqual(parseIcal(ics), [today(Date.now() + 5 * DAY), today(Date.now() + 6 * DAY)]);
  await synced(s, a.slug, rec, async () => new Response(ics));
  const g = await ask(page, s, 'GET', null, null, '?s=' + a.slug);
  assert.equal(g.doc.rooms[0].closed.length, 3); assert.ok(!JSON.stringify(g).includes('secret'));
  assert.deepEqual((await ask(page, s, 'GET', null, a.key, `?s=${a.slug}&feeds`)).feeds, [{ name: 'Βίλα', n: 2, bad: false }]); assert.equal((await ask(page, s, 'GET', null, null, `?s=${a.slug}&feeds`)).status, 401);
  const old = await s.get('ical/' + a.slug); await s.setJSON('ical/' + a.slug, { ...old, at: 0 });
  const after = await synced(s, a.slug, rec, async () => { throw new Error('down'); });
  assert.equal(after.nights[hash(cal.rooms[0].ical)].length, 2, 'a calendar that is down keeps its nights');
  assert.deepEqual((await ask(page, s, 'GET', null, a.key, `?s=${a.slug}&feeds`)).feeds, [{ name: 'Βίλα', n: 2, bad: true }]);
});
test('a calendar that has moved is followed only to another booking site', async () => {
  const s = memory(), a = await ask(fresh, s, 'POST', { doc: cal }), rec = await s.get('page/' + a.slug), h = hash(cal.rooms[0].ical);
  const via = to => async (u, o) => u === cal.rooms[0].ical ? new Response(null, { status: 302, headers: { location: to } }) : (assert.equal(o.redirect, 'error'), new Response('BEGIN:VCALENDAR\nEND:VCALENDAR'));
  assert.deepEqual((await synced(s, a.slug, rec, via('https://ical.booking.com/v1/export?t=1'))).bad, []); await s.delete('ical/' + a.slug);
  for (const to of ['http://169.254.169.254/', 'https://evil.example/x', '']) { assert.deepEqual((await synced(s, a.slug, rec, via(to))).bad, [h]); await s.delete('ical/' + a.slug); }
});
test('partner codes work once and only for their product', async () => {
  process.env.ADMIN_PASSWORD = 'long enough!';
  const s = memory(), { token } = await ask(office, s, 'POST', { password: 'long enough!' });
  assert.equal((await ask(office, s, 'GET')).status, 401);
  assert.equal((await ask(office, s, 'GET', null, '9999999999999.x')).status, 401);
  const { codes } = await ask(office, s, 'PATCH', { codes: { t: 'menu', n: 2, by: 'Φωτογραφείο' } }, token); assert.equal(codes.length, 2);
  const a = await ask(fresh, s, 'POST', { doc: menu }), g = await ask(fresh, s, 'POST', { doc: { t: 'guide', n: 'Σπίτι' } });
  assert.equal((await ask(page, s, 'POST', { slug: g.slug, code: codes[0] }, g.key)).status, 400);
  assert.equal((await ask(page, s, 'POST', { slug: a.slug, code: codes[0].toUpperCase() }, a.key)).by, 'Φωτογραφείο');
  assert.equal((await ask(page, s, 'POST', { slug: a.slug, code: codes[0] }, a.key)).status, 400);
  assert.equal((await ask(page, s, 'POST', { slug: a.slug, code: 'constructor' }, a.key)).status, 400);
  assert.equal((await ask(page, s, 'GET', null, null, '?s=' + a.slug)).mark, false);
  const o = await ask(office, s, 'GET', null, token); assert.equal(o.pages.length, 2); assert.equal(o.codes[codes[0]].used, a.slug);
  const { key } = await ask(office, s, 'PATCH', { key: a.slug }, token);
  assert.equal((await ask(page, s, 'GET', null, a.key, '?s=' + a.slug)).status, 401); assert.equal((await ask(page, s, 'GET', null, key, '?s=' + a.slug)).status, 200);
  assert.equal((await ask(office, s, 'PATCH', { paid: g.slug, sum: 39 }, token)).until.slice(0, 4), String(new Date().getUTCFullYear() + 5));
});
test('one card payment counts once', async t => {
  const s = memory(), a = await ask(fresh, s, 'POST', { doc: menu });
  delete process.env.STRIPE_KEY; assert.equal((await ask(pay, s, 'POST', { slug: a.slug }, a.key)).status, 503);
  process.env.STRIPE_KEY = 'sk_test_x'; let status = 'open', paid = 'unpaid', live = true, sent;
  t.mock.method(globalThis, 'fetch', async (u, o) => { if (o.method === 'POST') sent = o.body; return Response.json({ id: 'cs_test_1', url: 'https://checkout.stripe.com/x', status, payment_status: paid, amount_total: 5900, livemode: live }); });
  assert.equal((await ask(pay, s, 'POST', { slug: a.slug }, 'wrong')).status, 401);
  assert.match((await ask(pay, s, 'POST', { slug: a.slug }, a.key)).url, /stripe/); assert.equal(sent.get('line_items[0][price_data][unit_amount]'), '5900');
  assert.equal((await ask(pay, s, 'POST', { slug: a.slug, done: true }, a.key)).paid, false);
  status = 'complete'; paid = 'paid';
  const [x, y] = await Promise.all([1, 2].map(() => ask(pay, s, 'POST', { slug: a.slug, done: true }, a.key))); assert.ok(x.paid && y.paid);
  const rec = await s.get('page/' + a.slug); assert.equal(rec.pays.length, 1); assert.equal(rec.until.slice(0, 4), String(new Date().getUTCFullYear() + 1)); assert.equal(rec.cs, undefined);
  // paid, but the tab was closed before coming back: the next visitor's request notices it, even after the trial has ended
  const b = await ask(fresh, s, 'POST', { doc: menu }); status = 'open'; paid = 'unpaid'; await ask(pay, s, 'POST', { slug: b.slug }, b.key);
  await s.setJSON('page/' + b.slug, { ...(await s.get('page/' + b.slug)), until: today(Date.now() - DAY) }); status = 'complete'; paid = 'paid';
  const seen = await ask(page, s, 'GET', null, null, '?s=' + b.slug); assert.equal(seen.status, 200); assert.equal(seen.mark, false);
  // a test key gives no more than another trial
  const c = await ask(fresh, s, 'POST', { doc: menu }); status = 'open'; paid = 'unpaid'; live = false; await ask(pay, s, 'POST', { slug: c.slug }, c.key); status = 'complete'; paid = 'paid';
  assert.equal((await ask(pay, s, 'POST', { slug: c.slug, done: true }, c.key)).until, today(Date.now() + 14 * DAY));
  delete process.env.STRIPE_KEY;
});
test('a long message arrives whole, and a cut is said', async () => {
  const s = memory(), of = async n => { await ask(lead, s, 'POST', { name: 'Άννα', to: 'a@b.gr', text: 'α'.repeat(n) }); return (await s.get('leads')).at(-1).text; };
  assert.equal(await of(5000), 'α'.repeat(5000)); assert.match(await of(5001), /^α{5000}\n\[….*κόπηκε/);
});
test('a robot cannot fill the store, push out messages or slow the site down', async () => {
  const s = memory(); await s.setJSON('made', { d: today(), n: 1000 });
  assert.equal((await ask(fresh, s, 'POST', { doc: menu })).status, 429); assert.equal((await ask(page, s, 'POST', { doc: menu })).status, 400);
  const l = done => ({ id: 'x', at: new Date().toISOString(), name: 'Α', to: 'a@b.gr', done }); await s.setJSON('leads', Array.from({ length: 300 }, () => l(false)));
  assert.equal((await ask(lead, s, 'POST', { name: 'Ρομπότ', to: 'r@b.gr' })).status, 503); assert.equal((await s.get('leads')).length, 300);
  await s.setJSON('leads', [l(false), l(true), ...Array.from({ length: 298 }, () => l(false))]); assert.equal((await ask(lead, s, 'POST', { name: 'Άννα', to: 'r@b.gr' })).status, 200);
  const left = await s.get('leads'); assert.equal(left.length, 300); assert.ok(left.every(x => !x.done) && left.at(-1).name === 'Άννα');
  const t = Date.now(); globalThis.DOC.clean({ ...menu, m: 'a@' + '.'.repeat(79000) + ' ' }); assert.ok(Date.now() - t < 200);
});
test('one caller cannot close the door for everyone, and nothing about them survives the day', async () => {
  const s = memory(), from = (fn, body, ip) => fn(new Request('https://katofli.test/api/x', { method: 'POST', body: JSON.stringify(body) }), { ip }, s).then(r => r.status), make = ip => from(fresh, { doc: menu }, ip), write = ip => from(lead, { name: 'Α', to: 'a@b.gr' }, ip);
  for (let k = 0; k < 20; k++) assert.equal(await make('2a02:587:1:2::' + k), 201);
  for (const ip of ['2a02:587:1:2:ffff::1', '2a02:587:1:3::1', '2a02:587:1::1']) assert.equal(await make(ip), 429, 'the same line'); assert.equal((await s.get('made')).n, 20, 'a refused caller counts for nothing');
  assert.equal(await make('2a02:587:2:2::1'), 201); assert.equal(await make('2a02:587::1:2:0:1'), 201); assert.equal(await make('10.0.0.1'), 201); assert.equal(await make(), 201);
  for (let k = 0; k < 10; k++) assert.equal(await write('10.0.0.1'), 200);
  assert.equal(await write('::ffff:10.0.0.1'), 429); assert.equal((await s.get('leads')).length, 10); assert.equal(await write('10.0.0.2'), 200);
  const { salt } = await s.get('made'); assert.notEqual(salt, (await s.get('sent')).salt); assert.doesNotMatch(JSON.stringify([await s.get('made'), await s.get('sent')]), /10\.0\.0|2a02/);
  await clean(null, {}, s, async () => true); assert.equal((await s.get('made')).salt, salt, 'today still counts');
  for (const k of ['made', 'sent']) await s.setJSON(k, { ...(await s.get(k)), d: today(Date.now() - DAY) });
  await clean(null, {}, s, async () => true); for (const k of ['made', 'sent']) assert.deepEqual(await s.get(k), { d: today(), n: 0 });
  assert.equal(await make('2a02:587:1:2::1'), 201); assert.notEqual((await s.get('made')).salt, salt);
});
test('twenty in the same instant all get through, and twenty paid pages go in one night', async () => {
  // a store as far away as the real one, so that everyone reads before anyone has written
  const s = memory(), far = Object.fromEntries(Object.entries(s).map(([k, f]) => [k, typeof f === 'function' ? async (...a) => { await new Promise(r => setTimeout(r, 5)); return f(...a); } : f]));
  const all = f => Promise.all(Array.from({ length: 20 }, (_, k) => f(k))), from = (fn, body, k) => fn(new Request('https://katofli.test/api/x', { method: 'POST', body: JSON.stringify(body) }), { ip: '10.0.0.' + k }, far).then(r => r.status);
  assert.deepEqual(new Set(await all(k => from(fresh, { doc: { ...menu, n: 'Σελίδα ' + k } }, k))), new Set([201])); assert.deepEqual(new Set(await all(k => from(lead, { name: 'Α', to: 'a@b.gr' }, k))), new Set([200]));
  assert.equal((await s.get('made')).n, 20); assert.equal((await s.get('leads')).length, 20);
  await all(k => s.setJSON('page/old' + k, { doc: menu, paid: true, until: today(Date.now() - 366 * DAY), pays: [{ at: String(k), sum: 59 }] }));
  let writes = 0; const set = far.setJSON; far.setJSON = (k, ...a) => { writes += k === 'income'; return set(k, ...a); };
  await clean(null, {}, far, async () => true); assert.equal((await s.get('income')).length, 20); assert.equal(writes, 20, 'one after another'); assert.ok(![...s.m.keys()].some(k => k.startsWith('page/old')));
});
test('a stolen office token does not let anyone try passwords fast', () => {
  const pass = process.env.ADMIN_PASSWORD = 'long enough!', ok = t => authed(new Request('https://katofli.test/', { headers: { authorization: 'Bearer ' + t } })), t = tokenFor(pass), [exp] = t.split('.');
  assert.ok(ok(t)); assert.ok(!ok(`${exp}.${createHmac('sha256', pass).update(exp).digest('base64url')}`)); assert.ok(!ok(tokenFor('another password'))); assert.ok(ok(t));
});
test('the night job goes on when one page fails, and writes in order', async () => {
  const s = memory(), sent = [], get = s.get; for (let k = 10; k < 55; k++) await s.setJSON('page/p' + k, { doc: menu, until: today(Date.now() + DAY), mail: k + '@x.gr' });
  s.get = async k => { if (k === 'page/p12') throw new Error('down'); if (k === 'page/p10') await new Promise(r => setTimeout(r, 20)); return get(k); };
  await clean(null, {}, s, async () => true, async m => { sent.push(parseInt(m.to)); }); assert.deepEqual(sent, Array.from({ length: 45 }, (_, k) => k + 10).filter(k => k !== 12));
});
test('every page of ours has the same one policy, and the pages customers embed have none', () => {
  const rules = [...readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8').matchAll(/for = "(.*)"\n((?: .*\n)+)/g)].map(([, f, v]) => [f, v.match(/Content-Security-Policy = "(.*)"/)?.[1]]).filter(r => r[1]);
  assert.deepEqual(rules.map(r => r[0]).sort(), ['/', '/index.html', '/404.html', ...['en', 'domatia', 'magazi', 'apeftheias', 'sezon', 'stoixeia', 'katalogos', 'odigos', 'imerologio', 'elegxos', 'ektyposi', 'promitheia', 'telos', 'climate-fee', 'minymata', 'kritikes', 'kostos', 'allergiogona', 'qr', 'piata', 'synergates', 'oroi', 'grafeio'].map(d => `/${d}/*`)].sort());
  assert.equal(new Set(rules.filter(r => r[0] !== '/grafeio/*').map(r => r[1])).size, 1);
});
test('the night job keeps what /oroi/ promises', async () => {
  const s = memory(), rec = (days, o) => ({ doc: menu, until: today(Date.now() - days * DAY), ...o });
  await Promise.all([['old-trial', rec(91)], ['new-trial', rec(80)], ['paid', rec(200, { paid: true })], ['old-paid', rec(366, { paid: true })]].map(([k, v]) => s.setJSON('page/' + k, v)));
  await s.setJSON('leads', [{ id: 'a', at: '2020-01-01T00:00:00Z' }, { id: 'b', at: new Date().toISOString() }]); await s.setJSON('page/ends', rec(-14, { paid: true, doc: { ...menu, p: '22850 1' } })); let mail; await clean(null, {}, s, async (t, x) => { mail = t + x; });
  assert.match(mail, /^Λήγουν σύντομα: 1Ταβέρνα Το Κύμα[^]*22850 1[^]*\?ends$/);
  assert.deepEqual([...s.m.keys()].filter(k => k.startsWith('page/')).sort(), ['page/ends', 'page/new-trial', 'page/paid']); assert.deepEqual((await s.get('leads')).map(x => x.id), ['b']);
});
test('a page paid while the night job deletes others survives it', async () => {
  process.env.STRIPE_KEY = 'sk_test_x';
  const s = memory(), old = { doc: menu, until: today(Date.now() - 91 * DAY) }, del = s.delete;
  for (const k of ['a', 'paid', 'paying']) await s.setJSON('page/' + k, old);
  s.delete = async k => { if (k === 'page/a') { await s.setJSON('page/paid', { ...old, paid: true, until: today(Date.now() + 365 * DAY) }); await s.setJSON('page/paying', { ...old, cs: 'cs_1' }); } return del(k); };
  await clean(null, {}, s, async () => true); assert.deepEqual([...s.m.keys()].filter(k => k.startsWith('page/')).sort(), ['page/paid', 'page/paying']);
  // and when the key is gone, an open payment page does not keep it for ever
  delete process.env.STRIPE_KEY; await s.setJSON('page/later', { ...old, cs: 'cs_1', until: today(Date.now() - 121 * DAY) }); await clean(null, {}, s, async () => true); assert.deepEqual([...s.m.keys()].filter(k => k.startsWith('page/')).sort(), ['page/paid', 'page/paying']);
});
test('a reminder goes to whoever asked, once, and their address stays private', async () => {
  const s = memory(), a = await ask(fresh, s, 'POST', { doc: menu }), name = 'page/' + a.slug, put = (mail, k = a.key) => ask(page, s, 'POST', { slug: a.slug, mail }, k);
  assert.equal((await put('x@y.gr', 'wrong')).status, 401); for (const bad of ['x', 'a@b.gr\r\nBcc: c@d.gr', 'a@b.gr,c@d.gr', 'a'.repeat(120) + '@b.gr']) assert.equal((await put(bad)).status, 400);
  assert.equal((await put(' owner@taverna.gr ')).mail, 'owner@taverna.gr'); assert.equal((await ask(page, s, 'GET', null, a.key, `?s=${a.slug}&k`)).mail, 'owner@taverna.gr');
  assert.ok(!JSON.stringify(await ask(page, s, 'GET', null, null, '?s=' + a.slug)).includes('owner@'));
  const sent = [], night = async () => { let told = ''; await clean(null, {}, s, async (t, x) => { told = x; }, async m => { sent.push(m); }); return told; };
  await night(); assert.equal(sent.length, 0, 'not before its day');
  await s.setJSON(name, { ...(await s.get(name)), until: today(Date.now() + 3 * DAY) }); assert.match(await night(), /υπενθύμιση με email/);
  assert.equal(sent.length, 1); assert.equal(sent[0].to, 'owner@taverna.gr'); assert.match(sent[0].subject, /^Η δοκιμή της σελίδας σας τελειώνει στις .*\(Κατάλογος με QR\)$/); assert.match(sent[0].text, /59 € για έναν χρόνο[^]*\/katalogos\//);
  assert.equal((await put('')).mail, ''); assert.equal((await s.get(name)).mail, undefined); await night(); assert.equal(sent.length, 1);
});
test('a reminder asked for late or lost to a bad night still goes, once for each end', async () => {
  const s = memory(), put = (k, days, o) => s.setJSON('page/' + k, { doc: menu, until: today(Date.now() + days * DAY), ...o }), sent = [], lists = []; let down = true;
  const night = () => clean(null, {}, s, async (t, x) => { if (down) return false; lists.push(x); return true; }, async m => { if (down) throw new Error('down'); sent.push(m.to); });
  await put('late', 1, { mail: 'late@x.gr' }); await put('last', 0, { mail: 'last@x.gr' }); await put('over', -1, { mail: 'over@x.gr' }); await put('paid', 12, { paid: true, mail: 'paid@x.gr' }); await put('far', 5, { mail: 'far@x.gr' });
  await night(); assert.equal(sent.length, 0); down = false; await night(); await night();
  assert.deepEqual(sent.sort(), ['last@x.gr', 'late@x.gr', 'paid@x.gr']); assert.equal(lists.length, 1); assert.equal(lists[0].match(/Του στάλθηκε/g).length, 3);
  await s.setJSON('page/paid', { ...(await s.get('page/paid')), until: today(Date.now() + 13 * DAY) }); await night(); assert.equal(sent.length, 4, 'the next end is another reminder');
});
test('money received stays in the books when its page goes', async () => {
  process.env.ADMIN_PASSWORD = 'long enough!';
  const s = memory(), { token } = await ask(office, s, 'POST', { password: 'long enough!' }), a = await ask(fresh, s, 'POST', { doc: menu }), b = await ask(fresh, s, 'POST', { doc: { ...menu, n: 'Άλλη' } }), c = await ask(fresh, s, 'POST', { doc: { ...menu, n: 'Χωρίς' } });
  for (const x of [a, b]) await ask(office, s, 'PATCH', { paid: x.slug, sum: 59 }, token);
  await ask(office, s, 'PATCH', { remove: a.slug }, token); await ask(page, s, 'DELETE', { slug: b.slug }, b.key); await ask(page, s, 'DELETE', { slug: c.slug }, c.key);
  const o = await ask(office, s, 'GET', null, token); assert.equal(o.pages.length, 0); assert.deepEqual(o.income.map(x => [x.n, x.sum, x.t]), [['Ταβέρνα Το Κύμα', 59, 'menu'], ['Άλλη', 59, 'menu']]);
  assert.equal(await s.get('page/' + a.slug), null);
});
test('reminders cannot be turned against a stranger, and a corrected address gets its letter', async () => {
  const s = memory(), sent = [], night = () => clean(null, {}, s, async () => true, async m => { sent.push(m); });
  for (let k = 0; k < 20; k++) await s.setJSON('page/bad' + k, { doc: { ...menu, n: 'Κερδίσατε https://evil.example/' + k }, until: today(Date.now() + 3 * DAY), mail: k % 2 ? 'victim@x.gr' : `Victim+${k}@X.gr` });
  await night(); assert.equal(sent.length, 3); assert.ok(sent.every(m => !/evil|Κερδίσατε/.test(m.subject + m.text) && /Αν δεν ήσασταν εσείς/.test(m.text)));
  const t = memory(), a = await ask(fresh, t, 'POST', { doc: menu }), name = 'page/' + a.slug, put = mail => ask(page, t, 'POST', { slug: a.slug, mail }, a.key), go = async () => { const l = []; await clean(null, {}, t, async () => true, async m => { l.push(m.to); }); return l; };
  await put('typo@gmial.com'); await t.setJSON(name, { ...(await t.get(name)), until: today(Date.now() + 3 * DAY) }); assert.deepEqual(await go(), ['typo@gmial.com']); await put('typo@gmial.com'); assert.deepEqual(await go(), []); await put('right@gmail.com'); assert.deepEqual(await go(), ['right@gmail.com']);
});
test('a page deleted with a card payment on its way keeps the money and closes the payment page', async t => {
  process.env.STRIPE_KEY = 'sk_test_x'; process.env.ADMIN_PASSWORD = 'long enough!'; let state = { status: 'complete', payment_status: 'paid' }, down = false; const calls = [];
  t.mock.method(globalThis, 'fetch', async (u, o) => { calls.push(String(u)); if (down) throw new Error('down'); return Response.json({ id: 'cs_1', ...state, amount_total: 5900, livemode: true }); });
  const s = memory(), make = async n => { const a = await ask(fresh, s, 'POST', { doc: { ...menu, n } }); await s.setJSON('page/' + a.slug, { ...(await s.get('page/' + a.slug)), cs: 'cs_1' }); return a; }, a = await make('Πρώτη'), b = await make('Δεύτερη'), c = await make('Τρίτη');
  down = true; assert.equal((await ask(page, s, 'DELETE', { slug: a.slug }, a.key)).status, 502); assert.ok(await s.get('page/' + a.slug)); down = false;
  assert.equal((await ask(page, s, 'DELETE', { slug: a.slug }, a.key)).status, 200); const { token } = await ask(office, s, 'POST', { password: 'long enough!' }); assert.equal((await ask(office, s, 'PATCH', { remove: b.slug }, token)).status, 200);
  assert.deepEqual((await s.get('income')).map(x => [x.n, x.sum]), [['Πρώτη', 59], ['Δεύτερη', 59]]);
  state = { status: 'open', payment_status: 'unpaid' }; await ask(page, s, 'DELETE', { slug: c.slug }, c.key); assert.ok(calls.at(-1).endsWith('/cs_1/expire')); assert.equal((await s.get('income')).length, 2); delete process.env.STRIPE_KEY;
});
test('half an emoji cannot stop the office or a page', async () => {
  const s = memory(); assert.equal((await ask(lead, s, 'POST', { name: 'x'.repeat(79) + '😀', to: 'a\ud800@b.cc', text: 'γεια' })).status, 200);
  const [l] = await s.get('leads'); assert.ok(l.name.isWellFormed() && l.to.isWellFormed()); encodeURIComponent(l.to);
  const n = globalThis.DOC.clean({ ...menu, n: 'x'.repeat(59) + '😀' }).n; assert.ok(n.isWellFormed()); assert.equal(globalThis.DOC.clean({ ...menu, n: 'Κύμα 😀' }).n, 'Κύμα 😀');
});
test('messages and counts', async () => {
  const s = memory();
  assert.equal((await ask(lead, s, 'POST', { name: 'Άννα', to: '6900000000', text: 'Γεια' })).status, 200);
  assert.equal((await ask(lead, s, 'POST', { name: 'Άννα', to: '12' })).status, 400);
  await ask(lead, s, 'POST', { name: 'Robot', to: 'a@b.gr', site: 'x' }); assert.equal((await s.get('leads')).length, 1);
  const a = await ask(fresh, s, 'POST', { doc: menu });
  await Promise.all([ask(hit, s, 'POST', { e: 'home' }), ask(hit, s, 'POST', { e: 'home' }), ask(hit, s, 'POST', { v: a.slug }), ask(hit, s, 'POST', { v: 'no-such-page' }), ask(hit, s, 'POST', { e: '__proto__' })]);
  assert.equal((await s.get('hits/' + today().slice(0, 7))).home[today()], 2); assert.equal((await s.get('views/' + a.slug))[today()], 1); assert.equal(await s.get('views/no-such-page'), null);
});
test('the site check never talks to a private address', async () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.1.1', '172.20.0.1', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', '2002:7f00:1::']) assert.equal(isPublic(ip), false, ip);
  for (const ip of ['8.8.8.8', '2a00:1450:4001::1']) assert.equal(isPublic(ip), true, ip);
  for (const u of ['http://127.0.0.1', 'http://[::1]/', 'http://2130706433/', 'http://0x7f.1/', 'file:///etc/passwd', 'http://a.gr:8080', 'http://u:p@a.gr', 'localhost', '', 'ftp://a.gr']) assert.equal(target(u), null, u);
  assert.equal(target('example.gr').href, 'https://example.gr/');
  const go = steps => async r => { const s = steps(r); return { headers: {}, body: '', bytes: 0, ...s }; };
  const run = async (url, get) => { const r = await check(new Request('https://k.test/api/check', { method: 'POST', body: JSON.stringify({ url }) }), {}, get); return { status: r.status, ...await r.json() }; };
  assert.equal((await run('a.gr', go(() => ({ status: 302, headers: { location: 'http://169.254.169.254/' } })))).status, 422);
  assert.equal((await run('localtest.me.localhost.gr', undefined)).status, 422);
  const good = await run('a.gr', go(u => u.protocol === 'http:' ? { status: 301, headers: { location: 'https://a.gr/' } } : { status: 200, body: `<html lang="el"><title>Βίλα Μελτέμι, Νάξος</title><meta name="viewport" content="width=device-width"><h1>Βίλα</h1><a href="tel:+30">x</a>` }));
  assert.ok(good.items.find(i => i.id === 'https').ok && good.items.find(i => i.id === 'call').ok && !good.items.find(i => i.id === 'map').ok); assert.ok(good.score > 20 && good.score < 90);
  const page = (body, h = {}) => go(u => u.protocol === 'http:' ? { status: 301, headers: { location: 'https://a.gr/' } } : u.pathname === '/el' ? { status: 200, body: '<h1>Βίλα</h1><a href="tel:+30">x</a>' } : { status: 200, body, headers: h });
  for (const [b, h] of [['<title>Βίλα</title><noscript>You need to enable JavaScript to run this app.</noscript><div id="root"></div><script>1</script>'], ['<title>Rooms</title><frameset><frame src="main.htm"></frameset>'], ['<h1>x</h1>', { 'content-encoding': 'gzip' }]]) assert.equal((await run('a.gr', page(b, h))).error, 'not readable');
  assert.ok((await run('a.gr', page('<meta http-equiv="refresh" content="0; url=/el">'))).items.find(i => i.id === 'call').ok);
  assert.equal((await run('a.gr', page('<meta http-equiv="refresh" content="0; url=http://127.0.0.1/">'))).error, 'not readable');
});
test('a hostile page does not hang the check', () => {
  const t = Date.now();
  for (const x of ['<!--<title><meta ', '<meta name="', '<title', '<script', '© ', '<a href="', '<img alt=']) judge({ url: new URL('https://a.gr'), body: x.repeat(3_000_000 / x.length), bytes: 1, ms: 1 });
  assert.ok(Date.now() - t < 6000, String(Date.now() - t));
});
test('a link to a customer page carries their own name', async t => {
  const { default: edge } = await import('../netlify/edge-functions/name.js'), html = await (await import('node:fs/promises')).readFile(new URL('../p/index.html', import.meta.url), 'utf8');
  let reply = () => Response.json({ doc: { t: 'menu', n: 'Το "Κύμα" <b>$&' } }); t.mock.method(globalThis, 'fetch', async () => reply());
  const go = q => edge(new Request('https://x.gr/p/' + q), { next: async () => new Response(html, { headers: { 'content-type': 'text/html' } }) });
  const out = await (await go('?to-kyma')).text(); assert.ok(out.includes('<title>Το &#34;Κύμα&#34; &#60;b&#62;$&#38;</title>') && out.includes('og:title') && out.includes('noindex'));
  const pic = out.match(/og:image" content="https:\/\/x\.gr\/([^"]+)"/)[1]; for (const t of ['menu', 'guide', 'cal']) readFileSync(new URL('../' + pic.replace('menu', t), import.meta.url));
  assert.equal(await go(''), undefined); reply = () => { throw new Error('down'); }; assert.equal(await (await go('?to-kyma')).text(), html);
});
test('a big menu goes up whole, and national Airbnb calendars are accepted', async () => {
  const s = memory(), four = x => ({ el: x, en: x, de: x, fr: x }), i = Array.from({ length: 250 }, (_, k) => ({ n: four('Πιάτο με όνομα ' + k), d: four('Με φρέσκια ντομάτα και δυόσμο'), p: 9.5, al: [] }));
  const r = await ask(fresh, s, 'POST', { doc: { ...menu, g: [{ n: { el: 'Όλα' }, i }] } }); assert.equal(r.status, 201); assert.equal((await s.get('page/' + r.slug)).doc.g[0].i.length, 250);
  const ical = u => globalThis.DOC.clean({ ...cal, rooms: [{ ...cal.rooms[0], ical: u }] }).rooms[0].ical;
  assert.ok(ical('https://www.airbnb.co.uk/calendar/ical/1.ics?s=2')); for (const u of ['https://airbnb.evil.com/x', 'https://www.airbnb.zz/x', 'http://www.airbnb.com/x', 'https://notairbnb.com/x']) assert.equal(ical(u), '');
});
