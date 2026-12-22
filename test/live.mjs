// After every deploy: makes one real page on the live site, changes it, reads it as a stranger, deletes it. Costs nothing and leaves nothing behind.
//   npm run live -- https://your-site.netlify.app
const at = process.argv[2]?.replace(/\/?$/, '/'); if (!/^https?:\/\/[^/]+\/$/.test(at || '')) { console.error('npm run live -- https://your-site.netlify.app'); process.exit(1); }
let bad = 0; const say = (ok, what, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ' ' + more}`); return ok; };
const ask = async (path, method = 'GET', body, key) => { const r = await fetch(at + path, { method, headers: { ...(body && { 'content-type': 'application/json' }), ...(key && { authorization: 'Bearer ' + key }) }, body: body && JSON.stringify(body) }); return { status: r.status, headers: r.headers, data: await r.clone().json().catch(() => null), text: await r.text() }; };
const doc = { t: 'cal', n: 'Έλεγχος Ζωντανής', p: '6900000000', rooms: [{ n: { el: 'Δίκλινο' }, max: 2, p: [50, 60, 70], closed: [], ical: 'https://www.airbnb.com/calendar/ical/0.ics' }] };

const pay = await ask('api/pay'); say(pay.status === 200 && pay.data && 'card' in pay.data, 'the functions answer', `${pay.status}`);
console.log(`     card payments: ${{ live: 'LIVE, real money', test: 'test mode, nobody is charged' }[pay.data?.card] || 'off (no STRIPE_KEY)'}`);
for (const p of ['', 'katalogos/', 'odigos/', 'imerologio/', 'elegxos/', 'ektyposi/', 'synergates/', 'oroi/', 'grafeio/', 'sitemap.xml']) { const r = await ask(p); say(r.status === 200, '/' + p, r.status); }
for (const p of ['netlify/lib.mjs', 'test/live.mjs', 'nothing-here']) { const r = await ask(p); say(r.status === 404, `/${p} is not served`, r.status); }
say((await ask('api/office', 'GET', null, 'x')).status === 401, 'the office is closed without the password');

const made = await ask('api/new', 'POST', { doc }), { slug, key } = made.data || {};
if (say(made.status === 201, 'a page is made', `${made.status} ${made.text.slice(0, 200)}`)) {
  try {
    say((await ask('api/page', 'PUT', { slug, doc }, 'wrong')).status === 401, 'a wrong key changes nothing');
    const own = await ask(`api/page?s=${slug}&k`, 'GET', null, key); say(own.data?.doc?.rooms?.[0]?.ical, 'the owner sees the calendar link', own.status);
    const seen = await ask(`api/page?s=${slug}`); say(seen.data?.doc && !seen.text.includes('airbnb'), 'a stranger does not', seen.status);
    const edit = await ask('api/page', 'PUT', { slug, rev: 0, doc: { ...doc, n: 'Έλεγχος Αλλαγής' } }, key); say(edit.status === 200, 'the owner changes it', edit.status);
    say((await ask(`api/page?s=${slug}&k`, 'GET', null, key)).data?.doc?.n === 'Έλεγχος Αλλαγής', 'the change stays');
    say(/og:title" content="Έλεγχος/.test((await ask(`p/?${slug}`)).text), 'the link preview carries the business name (edge function)');
  } finally { say((await ask('api/page', 'DELETE', { slug }, key)).status === 200, 'and it is deleted'); }
  say((await ask(`api/page?s=${slug}&k`, 'GET', null, key)).status === 404, 'nothing is left');
}
console.log(bad ? `\n${bad} did not pass` : '\nAll good'); process.exit(bad ? 1 : 0);
