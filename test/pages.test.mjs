// What people read in the pages has to agree with the code: links that open, one menu and footer everywhere, prices as in js/products.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, normalize } from 'node:path';
import '../js/products.js';
import '../js/doc.js';
import { parts, table } from './piata.mjs';

const root = new URL('..', import.meta.url).pathname, text = f => readFileSync(join(root, f), 'utf8').replaceAll('&nbsp;€', ' €');
const own = ['index.html', ...readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory() && !['node_modules', 'deigmata', 'p'].includes(d.name) && existsSync(join(root, d.name, 'index.html'))).map(d => d.name + '/index.html')], pages = own.map(f => [f, text(f)]);
const same = (s, up) => s.replaceAll(`"${up}`, '"').replace('href="#top" class="brand" id="name"', 'href="" class="brand"');

test('every link and file opens, and every #place exists', () => {
  for (const [f, s] of [...pages, ['404.html', text('404.html').replace('"/Istoselides/', '"')]]) for (const u of [...s.matchAll(/(?:href|src|srcset)="([^"]+)"/g)].flatMap(m => m[1].split(', ').map(x => x.replace(/ \d+w$/, '')))) {
    if (/^(https?:|mailto:|tel:|viber:|data:)/.test(u)) continue;
    const [path, id] = u.split('#'), to = normalize(join(f, '..', path.split('?')[0])), file = path === '' ? f : to === '.' || path.endsWith('/') ? join(to, 'index.html') : to;
    assert.ok(existsSync(join(root, file)), `${f}: ${u}`); const kind = id?.match(/^k=(\w+)$/)?.[1]; if (id) assert.ok(text(file).includes(kind ? `value="${kind}"` : `id="${id}"`), `${f}: ${u}`);
  }
});
test('the menu and the footer are the same everywhere', () => {
  const cut = (s, re) => s.match(re)?.[0], N = /<nav class="nav".*?<\/nav>/s, F = /<footer.*?<\/footer>/s, home = same(pages[0][1], '');
  for (const [f, s] of pages.slice(1)) { if (s.includes('<html lang="en">')) continue; const t = same(s, '../'); assert.equal(cut(t, N), cut(home, N), f); assert.equal(cut(t, F), cut(home, F), f); }
});
test('the effects load after the menu they move, and never in the office', () => {
  for (const [f, s] of [...pages, ['404.html', text('404.html')]]) assert.equal(/js\/site\.js"><\/script>[^]*js\/motion\.js"><\/script>\s*<\/body>/.test(s), !f.startsWith('grafeio'), f);
});
test('every page has its own title and description, valid structured data and labels', () => {
  const seen = new Set();
  for (const [f, s] of pages) {
    const t = s.match(/<title>(.*?)<\/title>/)[1], d = s.match(/name="description" content="([^"]+)"/)[1]; assert.ok(!seen.has(t) && !seen.has(d), f); seen.add(t).add(d);
    assert.equal(s.match(/<h1/g).length, 1, f); for (const [, j] of s.matchAll(/ld\+json">(.*?)<\/script>/gs)) JSON.parse(j);
    for (const [i] of s.matchAll(/<img[^>]*>/g)) assert.match(i, /alt="[^"]*".*width=.*height=|width=.*height=.*alt="/, f);
    if (!f.startsWith('grafeio')) assert.ok(text('sitemap.xml').includes(`katofli.pages.dev/${f.replace('index.html', '')}</loc>`), f);
  }
});
test('the climate fee is the same in the calculator and in both tables', () => {
  const FEE = Function('return ' + text('js/tools.js').match(/const FEE = (\{.*?\});/)[1])(), n = x => Number(x.replace(/[^\d.,]/g, '').replace(',', '.')), sums = f => [...text(f).matchAll(/<td class="n">([^<]+)<\/td><td class="n">([^<]+)<\/td>/g)].map(m => [n(m[1]), n(m[2])]);
  const ids = [...text('climate-fee/index.html').matchAll(/<option value="(\w+)"/g)].map(m => m[1]); assert.deepEqual(sums('climate-fee/index.html'), ids.map(k => FEE[k])); assert.deepEqual(sums('telos/index.html'), ['rooms', 'str', 'house', 'villa', 'h2', 'h3', 'h4', 'h5'].map(k => FEE[k]));
});
test('every page has a picture for when it is shared', () => { for (const [f, s] of pages) { const u = s.match(/og:image" content="[^"]*katofli\.pages\.dev\/([^"]+)"/)?.[1]; if (!f.startsWith('grafeio')) assert.ok(u && existsSync(join(root, u)), f); } });
test('prices in the pages are the ones charged', () => {
  const { menu, guide, cal } = globalThis.PRODUCTS, old = [], want = (f, x) => { const s = text(f + 'index.html'); if (!(x instanceof RegExp ? x.test(s) : s.includes(x))) old.push(`${f}index.html: ${x}`); };
  for (const [name, p, how] of [['Κατάλογος με QR', menu, 'τον χρόνο'], ['Οδηγός επισκέπτη', guide, 'μία φορά'], ['Ημερολόγιο κρατήσεων', cal, 'τον χρόνο']]) {
    want('', new RegExp(`<h3>${name}</h3>[^\\n]{0,160}<em>${p.price} € ${how}</em>`)); for (const x of [p.price, Math.floor(p.price * 3.5), p.price * 6]) want('synergates/', `>${x} €<`); // one, five at -30%, ten at -40%
    for (const x of [`Μετά ${p.price} €`, `"price": "${p.price}"`, `${globalThis.TRIAL} μέρες δωρεάν`]) want(p.path + '/', x);
  }
  want('en/', `€${cal.price} a year`);
  assert.deepEqual(old, [], 'pages that do not say this');
});
test('the prices of a whole website are the same on every page that names them', () => {
  const home = Object.fromEntries([...text('index.html').matchAll(/<label class="opt">.*?<b>([^<]+)<\/b><em>(\d+) €<\/em>/g)].map(m => [m[1], m[2]])), rows = f => [...text(f).matchAll(/data-want="[^"]*, (\d+) €"><b>([^<]+)<\/b><span>[^<]*<\/span><em>(\d+) €<\/em>/g)].map(m => { assert.equal(m[1], m[3], f); return [m[2], m[3]]; });
  for (const [, p, x] of text('index.html').matchAll(/data-p="[^"(]*\((\d+) €\)"><b>[^<]*<\/b><em>(\d+) €/g)) assert.equal(p, x, 'what the sum charges');
  const nums = Object.values(home).map(Number), ld = [...text('index.html').matchAll(/"@type": "Offer", "name": "[^"]*", "price": "(\d+)"/g)].map(m => +m[1]); assert.deepEqual(ld, nums); assert.ok(text('index.html').includes(`"priceRange": "${Math.min(...nums)}–${Math.max(...nums)} €"`));
  const [, shop, stay] = text('js/home.js').match(/'\.shopb'\)\?(\d+):(\d+)/), { menu, cal } = globalThis.PRODUCTS;
  for (const [f, some, month, own] of [['domatia', nums.slice(0, 3), stay, cal], ['magazi', nums.slice(3), shop, menu]]) { const s = text(`${f}/index.html`), all = x => [...s.matchAll(x)].map(m => +m[1]);
    assert.ok(s.includes(`"lowPrice": "${Math.min(...some)}", "highPrice": "${Math.max(...some)}"`), f); assert.deepEqual([...new Set(all(/(\d+) € τον μήνα/g))], [+month], f); assert.deepEqual([...new Set(all(/(\d+) € τον χρόνο/g))], [own.price], f);
    for (const [, c] of s.matchAll(/(?:name|property)="(?:og:)?description" content="([^"]*)"/g)) for (const [, x] of c.matchAll(/(\d+) €/g)) assert.ok(some.includes(+x), `${f}: ${x}`); }
  assert.ok(text('index.html').includes(`${stay} € τον μήνα για κ`)); assert.deepEqual([...new Set([...text('en/index.html').matchAll(/€(\d+) a month/g)].map(m => m[1]))], [stay]); assert.ok(text('climate-fee/index.html').includes(`from €${home['Με πίνακα']}<`));
  assert.equal(Object.keys(home).length, 6); for (const f of ['domatia/index.html', 'magazi/index.html']) { assert.equal(rows(f).length, 3, f); for (const [n, x] of rows(f)) assert.equal(x, home[n], `${f}: ${n}`); }
  for (const [n, x] of [['Everything', 'Με όλα'], ['With a panel', 'Με πίνακα'], ['Simple page', 'Απλή σελίδα']]) assert.match(text('en/index.html'), new RegExp(`<b>${n}</b><span>[^<]*</span><em>€${home[x]}</em>`));
});
test('the QR page completes a phone number, and the allergens are the same fourteen everywhere', () => {
  const number = Function('return ' + text('js/makeqr.js').match(/const number = (.*?);\n/)[1].replace(/^s => /, 's=>'))();
  for (const [a, b] of [['22810 12345', '302281012345'], ['690 000 0000', '306900000000'], ['+30 690 0000000', '306900000000'], ['0030 6900000000', '306900000000'], ['+49 170 1234567', '491701234567'], ['+2012345678', '2012345678'], ['2012345678', '302012345678'], ['801 100 1000', ''], ['123', ''], ['22810 1234', ''], ['690 000 00000', ''], ['+30 (0) 210 1234567', '302101234567'], ['30 210 1234567', '302101234567'], ['210 1234567 εσωτ. 12', ''], ['', '']]) assert.equal(number(a), b, a);
  const a = [...text('js/allergens.js').match(/const AL = (\[\[.*?\]\]);/)[1].matchAll(/\['([^']+)', '/g)].map(m => m[1].toLowerCase()), b = [...text('js/build.js').match(/const AL = \[(.*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]); assert.equal(a.length, 14); assert.deepEqual(a, b);
});
test('the asterisk of frozen dishes goes through the table of allergens to the menu', async () => {
  await import('../js/doc.js'); await import('../js/dishes.js'); await import('../js/allergens.js'); const { read, menu } = globalThis.ALLERGENS;
  const r = read('Θαλασσινά\nΓαύρος τηγανητός 8€ *\nΚαλαμάρι* 9€\n*Φάβα 5€*\n*κατεψυγμένο'), m = menu('Κύμα', r.yes.map(x => ({ ...x, a: [], no: true })), r.star);
  assert.deepEqual([r.yes.map(x => x.n), r.no.length, r.star], [['Γαύρος τηγανητός*', 'Καλαμάρι*', 'Φάβα'], 0, true]); assert.match(m.note.el, /αστερίσκο/);
  // «1/2 λίτρο» is listed as «μισό λίτρο» and nobody is asked about it
  for (const t of ['Κρασιά\nΛευκό 1/2 λίτρο 4€\nΛευκό 1 λίτρο 8€', 'Κρασιά\nΚοκορέτσι 1/2 κιλό 12€\nΚοκορέτσι 1 κιλό 24€\nΤυρί ½ μερίδα 3€']) assert.deepEqual(read(t).no.map(x => x.n), [], t);
  // a dish that begins with an asterisk is a dish; a legend with no marked dish is asked about
  for (const [t, yes, no] of [['Φάβα 5€\n* Κατεψυγμένα καλαμαράκια 9€\nΧόρτα 4€', ['Φάβα', 'Κατεψυγμένα καλαμαράκια', 'Χόρτα'], 0], ['Φάβα\n*Κατεψυγμένες γαρίδες', ['Φάβα', 'Κατεψυγμένες γαρίδες'], 0], ['*Γαρίδες 14€\nΦάβα 5€\n* κατεψυγμένα', ['Γαρίδες', 'Φάβα'], 1], ['Γαρίδες** 14€\n* κατεψυγμένα', ['Γαρίδες*'], 0], ['Γαρίδες 18€\nΓαρίδες* 12€\n* κατεψυγμένο / frozen', ['Γαρίδες', 'Γαρίδες*'], 0], ['1. **Φάβα** 5€\nΓαρίδες* 14€\n* κατεψυγμένα πιάτα', ['Φάβα', 'Γαρίδες*'], 0]]) { const x = read(t); assert.deepEqual([x.yes.map(y => y.n), x.no.length], [yes, no], t); }
  assert.equal(menu('Κύμα', read('Φάβα 5€').yes.map(x => ({ ...x, a: [], no: true })), false).note?.el || '', '');
});
test('no line of a pasted menu disappears from the table of allergens', async () => {
  await import('../js/doc.js'); await import('../js/dishes.js'); await import('../js/allergens.js'); const { read } = globalThis.ALLERGENS, f = a => a.map(x => (x.g ? x.g + '/' : '') + x.n).join(' | ');
  for (const [raw, yes, no] of [
    ['Τζατζίκι 4\nΜους σοκολάτα με φουντούκι', 'Τζατζίκι', 'Μους σοκολάτα με φουντούκι'], ['Ορεκτικά\nΨωμί\nΤζατζίκι 4', 'Ψωμί/Τζατζίκι', 'Ορεκτικά/Ψωμί'], ['Τυριά\nΦέτα ψητή\nΦέτα 4', 'Φέτα ψητή/Φέτα', 'Τυριά/Φέτα ψητή'],
    ['Σούπες\nΚοτόπουλο 5\nΨητά\nΚοτόπουλο 9', 'Σούπες/Κοτόπουλο | Ψητά/Κοτόπουλο', ''], ['Μπύρα 4€ μικρή, 6€ μεγάλη\nΝερό 1', 'Μπύρα (μικρή) | Μπύρα (μεγάλη) | Νερό', ''], ['- Τζατζίκι 4\n• Φάβα 5\nμε κάπαρη', 'Τζατζίκι | Φάβα', 'με κάπαρη'],
    ['Τζατζίκι\nΨΗΤΑ\nΜουσακάς', 'Τζατζίκι | Ψητά/Μουσακάς', ''],
    ['Ψητά\nΚοτόπουλο 9\nΧταπόδι στη σχάρα 2 ατόμων\nΧταπόδι 12', 'Ψητά/Κοτόπουλο | Ψητά/Χταπόδι', 'Ψητά/Χταπόδι στη σχάρα 2 ατόμων'], ['Μουσακάς 9\nΦάβα 5\nΑυγά\nΤυριά', 'Μουσακάς | Φάβα', 'Αυγά | Τυριά'], ['Μουσακάς 9\nΠιάτο ημέρας\nΤοστ\nΦάβα 5', 'Μουσακάς | Τοστ/Φάβα', 'Πιάτο ημέρας | Τοστ'],
    ['Κυρίως πιάτα\nΜουσακάς 9\nΠαστίτσιο\nΣουτζουκάκια\nΤζατζίκι 4,50', 'Κυρίως πιάτα/Μουσακάς | Σουτζουκάκια/Τζατζίκι', 'Κυρίως πιάτα/Παστίτσιο | Κυρίως πιάτα/Σουτζουκάκια'], ['Αυγά\nΤυριά', '', 'Αυγά | Αυγά/Τυριά'], ['Πίτα με φέτα 2 άτομα\nΦέτα 5', 'Πίτα με φέτα 2 άτομα/Φέτα', 'Πίτα με φέτα 2 άτομα'], ['== Ορεκτικά ==\nΤζατζίκι 4\nΜουσακάς\n9,00', 'Ορεκτικά/Τζατζίκι | Ορεκτικά/Μουσακάς', ''],
    ['Κοκτέιλ\nΜαργαρίτα 7\nΓλυκά\nΜπακλαβάς', 'Κοκτέιλ/Μαργαρίτα', 'Γλυκά/Μπακλαβάς'], ['ΚΥΡΙΩΣ\nΜουσακάς', 'Κυρίως/Μουσακάς', ''], ['Ψάρια και θαλασσινά\nΤσιπούρα 14\nΓαρίδες 12', 'Ψάρια και θαλασσινά/Τσιπούρα | Ψάρια και θαλασσινά/Γαρίδες', '']]) { const r = read(raw); assert.equal(f(r.yes), yes, raw); assert.equal(f(r.no), no, raw); }
  const { menu } = globalThis.ALLERGENS, [a, b] = read('Μπύρα 4€ μικρή, 6€ μεγάλη\nΨάρια\nΤσιπούρα 48€/κιλό').yes, m = menu('Κύμα', [{ ...a, a: [0] }, { ...b, a: [] }, { ...read('Ψάρια\nΤσιπούρα 48€/κιλό').yes[0], a: [3, 13] }]);
  assert.deepEqual(m.g.map(g => g.i.map(i => [i.p, i.kg, i.al])), [[[4, false, [1]], [6, false, []]], [[48, true, [4, 14]]]]); assert.match(m.g[0].i[0].n.de, /klein/); assert.equal(m.g[1].n.en, 'Fish');
});
test('a reply to a review is whole in four languages and says nothing the owner did not choose', async () => {
  await import('../js/reviews.js'); const { L, S, GOOD, SORRY, DID, K, say } = globalThis.REVIEW;
  for (const x of Object.values(S)) assert.equal(x.filter(Boolean).length, 4); for (const o of [GOOD, SORRY, DID]) for (const [k, x] of Object.entries(o)) assert.equal(x.filter(Boolean).length, k ? 5 : 4);
  for (const kind of Object.keys(K)) for (const l of L) for (const good of ['', ...Object.keys(GOOD)]) for (const sorry of Object.keys(SORRY)) for (const did of ['', 'done', 'look']) { const s = say(kind, l, { n: 'Anna', s: 'Μαρία', t: '', good, sorry, did }); assert.doesNotMatch(s, /undefined|\{|  /); assert.ok(s.endsWith('\n\nΜαρία')); if (!did || !sorry || sorry === 'price') assert.ok(!s.includes(DID.done[L.indexOf(l) + 1])); assert.ok(!s.includes(S.ask[L.indexOf(l)])); }
  assert.equal(say('bad', 'de', { n: '', s: '', t: '+30 1', sorry: 'noise', did: 'look' }), 'Guten Tag,\n\ndanke, dass Sie uns das mitteilen. Der Lärm tut uns leid. Wir kümmern uns darum. Wenn Sie mit uns darüber sprechen möchten: +30 1');
});
test('the list of dishes in /piata/ is the one the menu translates from', () => { const [a, b] = parts(); assert.equal(readFileSync(join(root, 'piata/index.html'), 'utf8'), `${a}\n${table()}\n${b}`); });
test('the office and the customers\' pages run only the site\'s own scripts', () => {
  for (const f of ['grafeio', 'p']) { const h = readFileSync(new URL(`../${f}/index.html`, import.meta.url), 'utf8'); assert.match(h, /Content-Security-Policy" content="default-src 'self'/); assert.doesNotMatch(h, /<script>|<script [^>]*src="http|\son[a-z]+=/); }
});

test('nothing a phone before iOS 16.4 cannot read', () => {
  for (const f of ['me.js', 'p/view.js', 'imerologio/embed.js', ...readdirSync(new URL('../js/', import.meta.url)).map(f => 'js/' + f)]) assert.doesNotMatch(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /\(\?<[!=]|\.toWellFormed\(|\.toReversed\(|AbortSignal\.timeout\(/, f);
});
test('messages for guests: every one in four languages, no field left open, and a line without its word is left out', async () => {
  await import('../js/minymata.js'); const { M, L, say, used } = globalThis.GUEST, v = { n: 'Anna', s: 'Βίλα', a: '2027-07-02', d: '2027-07-09', i: '15:00', o: '09:30', m: 'https://m', t: '+30 1', l: 'https://l', r: 'https://r', w: 'https://w', p: '1.250', x: '56', e: '300', u: '2027-05-01' }, seen = new Set();
  for (const k of Object.keys(M)) for (const l of L) { const all = say(k, l, v), none = say(k, l, {}); for (const s of [all, none]) assert.doesNotMatch(s, /[{}]|undefined|Invalid|\n{3}/, k + l); assert.ok(!seen.has(all) && none.split('\n').length >= 3, k + l); seen.add(all); for (const x of used(k)) if (!'adiopxeuN'.includes(x)) assert.ok(all.includes(v[x]), k + l + x); }
  for (const k of Object.keys(M)) assert.doesNotMatch(say(k, 'en', { ...v, platform: true }), /https:|\+30/, k);
  assert.match(say('yes', 'de', v), /Anreise: Freitag, 2\. Juli, ab 15:00 Uhr/); assert.match(say('leave', 'fr', v), /vendredi 9 juillet, avant 9 h 30/); assert.doesNotMatch(say('yes', 'en', { a: '' }), /Arrival/);
  const { sum } = globalThis.GUEST; assert.deepEqual(['1.250', '1200,50 €', '1,200.50', '480', 'abc', '-5', ''].map(sum), [1250, 1200.5, 1200.5, 480, 0, 0, 0]);
  assert.match(say('offer', 'en', v), /Length of stay: 7 nights\nPrice for the whole stay: €1,250\n.*extra: €56\n.*deposit of €300\.\nThis offer is valid until: Saturday,? 1 May/); assert.match(say('offer', 'el', { ...v, a: '2027-07-08', p: '80,5' }), /Διάρκεια: 1 βράδυ\nΤιμή για όλη τη διαμονή: 80,50\s€/); assert.match(say('yes', 'fr', { ...v, a: '2027-07-01' }), /jeudi 1er juillet/); assert.doesNotMatch(say('offer', 'de', { ...v, platform: true }), /Anzahlung/);
});
test('the link that changes a page never gets into a QR, and neither does half an address', () => {
  const s = text('js/site.js'), [link, secret] = Function('location', s.match(/const link = .*?\n/)[0] + s.match(/const secret = .*?\n/)[0] + 'return [link, secret]')({ hostname: 'localhost' });
  for (const x of ['https://x.gr/katalogos/#e=taverna.abcdefghijklmnopqrst', 'www.meltemi', 'www,vila.gr', 'www.vila..gr', 'javascript:alert(1)', 'https://a:b@x.gr', 'vila']) assert.equal(link(x), '', x);
  assert.equal(link('vila-meltemi.gr'), 'https://vila-meltemi.gr/'); assert.equal(link('http://localhost/p/'), 'http://localhost/p/'); assert.ok(secret('δείτε https://x.gr/odigos/#e=vila.abcdefghijklmnopqrst')); assert.equal(secret('https://x.gr/p/taverna'), '');
  assert.equal(text('js/makeqr.js').match(/SITE\.secret\(v\)/g).length, 2);
});
test('the English prices and the messages they open say the same', () => {
  const all = [...text('en/index.html').matchAll(/data-pack="[^"]*€(\d+)[^"]*"><b>[^<]*<\/b><span>[^<]*<\/span><em>€(\d+)/g)]; assert.equal(all.length, 4); for (const [, a, b] of all) assert.equal(a, b);
  assert.ok(text('en/index.html').includes(`€${globalThis.PRODUCTS.cal.price} a year</em>`));
});
test('what a dish costs and what it should sell for', () => {
  const s = text('js/tools.js'), line = n => s.match(new RegExp(`  const ${n} = .*?;\\n`))[0], { calc, DEMO } = Function(`${line('U')}${line('read')}${line('ONE')}${line('calc')}return { calc, DEMO }`)();
  const d = calc(DEMO); assert.equal(+d.cost.toFixed(2), 2.88); assert.equal(d.price, 11);
  // 100 g of a thing at 10 € a kilo is 1 €; at 25% of a price with 13% on top that is 4,52, so 5 €
  const one = calc({ m: '1', w: '0', t: '25', v: '13', p: '4', l: [['α', '100', 'g', '10']] }); assert.equal(one.cost, 1); assert.equal(one.price, 5); assert.equal(one.now, 4); assert.equal(calc({ m: '', w: '', t: '', v: '', p: '', l: [] }).cost, 0);
});

test('every page and action that is counted is let in by the server and has a name in the office', () => {
  const list = text('netlify/functions/hit.mjs').match(/EVENTS = (\[[^\]]*\])/)[1].match(/[a-z-]+/g), names = text('js/office.js').match(/const LABEL = \{(.*?)\};/s)[1];
  const js = readdirSync(join(root, 'js')).map(f => text('js/' + f)).join('\n'), sent = [...own.map(f => text(f).match(/data-page="([a-z-]+)"/)?.[1]).filter(Boolean), ...[...js.matchAll(/\bhit\('([a-z]+)'\)/g)].map(m => m[1])];
  assert.deepEqual([...new Set(sent)].filter(e => !list.includes(e)), []);
  assert.deepEqual(list.filter(e => !new RegExp(`(^|[ '])${e}'?: `).test(names)), []);
});
test('every script of the pages can be read by a browser', () => {
  for (const f of ['me.js', 'p/view.js', 'imerologio/embed.js', ...readdirSync(join(root, 'js')).map(f => 'js/' + f)]) assert.doesNotThrow(() => new Function(text(f)), f);
});

test('a tool says so when it cannot work without JavaScript', () => {
  for (const f of ['katalogos', 'odigos', 'imerologio', 'minymata', 'kostos', 'telos', 'climate-fee', 'qr', 'allergiogona', 'kritikes', 'ektyposi', 'elegxos']) assert.match(text(`${f}/index.html`), /<noscript><p[^>]*>[^<]*JavaScript/, f);
});

test('rows pasted from a spreadsheet: the name is found in any column, and nothing is lost', () => {
  const src = text('js/office.js'), step = src.match(/const STEP = \[.*?\];/)[0], i = src.indexOf('const word = x =>'), rows = new Function('DOC', `${step}${src.slice(i, src.indexOf("$('i-f').onsubmit", i))}return rows;`)(globalThis.DOC);
  const read = s => rows(s).map(x => [x.n, x.s, x.t].join('/'));
  assert.deepEqual(read('Περιοχή\tΌνομα\tΤηλέφωνο\nΝάξος\tΒίλα Α\t691\nΝάξος\tΒίλα Β\t692'), ['Βίλα Α/0/Νάξος, 691', 'Βίλα Β/0/Νάξος, 692']);
  assert.deepEqual(read('Νάξος\tΒίλα Α\t691\nΝάξος\tΒίλα Β\t692'), ['Βίλα Α/0/Νάξος, 691', 'Βίλα Β/0/Νάξος, 692']);
  assert.deepEqual(read('1\tΒίλα Α\ta@b.gr\na@b.gr\tΒίλα Β'), ['Βίλα Α/0/1, a@b.gr', 'Βίλα Β/0/a@b.gr']);
  assert.deepEqual(read('Βίλα Α\tθέλει δείγμα\tτον Μάιο\nΒίλα Β\tΝα πάω\t\n\nΣκέτο'), ['Βίλα Α/2/τον Μάιο', 'Βίλα Β/0/', 'Σκέτο/0/']);
  assert.deepEqual(read('Κατάλυμα Μαρία\t6912345678\nΒίλα Ελένη\t6912345679'), ['Κατάλυμα Μαρία/0/6912345678', 'Βίλα Ελένη/0/6912345679']);
  assert.deepEqual(read('Α/Α\tΤίτλος\tΠόλη\n1\tΒίλα Α\tΧανιά\n\t\t22860 12345'), ['Βίλα Α/0/1, Χανιά', '22860 12345/0/']);
  assert.deepEqual(read('Αριάδνη\tΝα πάω\tΧώρα\nΝότος\tΤο έδειξα\tΠλάκα'), ['Αριάδνη/0/Χώρα', 'Νότος/1/Πλάκα']);
  assert.deepEqual(read('Νάξος\tΒίλα Δ\t6911111111'), ['Βίλα Δ/0/Νάξος, 6911111111']); assert.deepEqual(read('Στούντιο Μαρία\tΝάξος\nΣτούντιο Μαρία\tΠάρος\nΒίλα Β2\tΝάξος'), ['Στούντιο Μαρία/0/Νάξος', 'Στούντιο Μαρία/0/Πάρος', 'Βίλα Β2/0/Νάξος']); assert.deepEqual(read('Μαγαζί\nΤαβέρνα Α\nΚαφέ Β'), ['Ταβέρνα Α/0/', 'Καφέ Β/0/']);
  assert.deepEqual(read('Ο Νίκος\tΤαβέρνα\t6911111111\nΜαρία\tΔωμάτια\t6911111112'), ['Ο Νίκος/0/Ταβέρνα, 6911111111', 'Μαρία/0/Δωμάτια, 6911111112']); assert.deepEqual(read('Ανεμώνη\tΒίλα στην παραλία\nΟ Νίκος\tΧώρα\nΑιγαίο\tΝάουσα').map(x => x.split('/')[0]), ['Ανεμώνη', 'Ο Νίκος', 'Αιγαίο']); assert.deepEqual(read('Αιγαίο\tΠάρος\tΔωμάτια 6, κλειστά ως Μάιο\nΝότος\tΝάξος\tπήρα τηλέφωνο').map(x => x.split('/')[0]), ['Αιγαίο', 'Νότος']);
  assert.deepEqual(read('Νότος\tΧώρα\nΒίλα Β\tΠλάκα'), ['Νότος/0/Χώρα', 'Βίλα Β/0/Πλάκα']); assert.deepEqual(read('Όνομα καταλύματος\tΤηλέφωνο 1\nΒίλα Α\t691'), ['Βίλα Α/0/691']); assert.deepEqual(read('Όνομα\nΒίλα Γ'), ['Βίλα Γ/0/']);
});

test('a phone in the note of a place can be called, any other number not', () => {
  const phone = new Function(`${text('js/office.js').match(/const phone = .*/)[0]} return phone;`)();
  assert.equal(phone('Νάξος, 698 123 4567'), '698 123 4567'); assert.equal(phone('+30 22860-12345, μετά τις 5'), '+30 22860-12345'); assert.equal(phone('00306981234567'), '00306981234567');
  for (const [t, n] of [['(22860) 71234', '2286071234'], ['691.234.5678', '6912345678'], ['691/2345678', '6912345678'], ['στις 12/5/2027, 22860 12345', '2286012345']]) assert.equal(phone(t).replace(/\D/g, ''), n);
  for (const t of ['ραντεβού 2027-05-12 10:30', '', '123456789012345', 'τον Μάιο 2027', '698 123', '+44 2071234567']) assert.equal(phone(t), undefined, t);
});

test('every rule of the house has its box on the page and its words in four languages', () => {
  const s = text('js/print.js'), RULES = new Function(`${s.slice(s.indexOf('const RULES'), s.indexOf('const ticks'))} return RULES;`)();
  assert.deepEqual([...text('ektyposi/index.html').matchAll(/name="r" value="(\w+)"/g)].map(m => m[1]), Object.keys(RULES));
  for (const [k, t] of Object.entries(RULES)) { assert.equal(t.length, 4, k); const hours = x => (x.match(/\{.\}/g) || []).join(); for (const x of t) { assert.ok(x.trim(), k); assert.equal(hours(x), hours(t[0]), k); assert.ok(!/[<&]/.test(x), k); } }
});

test('every page colours the bar of the browser like its header', () => {
  for (const [f, s] of [...pages, ['404.html', text('404.html')]]) assert.match(s, /<meta name="theme-color" content="#13263d">/, f);
});

test('on paper every colour a look sets has a dark or white value, so nothing prints pale', () => {
  const s = text('p/view.css'), print = s.slice(s.indexOf('@media print')), looks = [...s.slice(0, s.indexOf('@media print')).matchAll(/^\[data-look=\w+\]\{(.*)\}/gm)].map(m => m[1]);
  assert.ok(looks.length > 2);
  for (const l of looks) for (const [, v] of l.matchAll(/(--[a-z]+):#/g)) assert.ok(print.includes(v + ':#'), v);
  assert.match(text('p/view.js'), /'beforeprint'.*open = true/, 'closed parts of a guide are printed too');
});

test('a full stop, a bracket or a star behind a shared link is not part of it', () => {
  const re = new RegExp(text('p/view.js').match(/location\.hash\.slice\(1\)\.match\(\/(.+?)\/\)/)[1]);
  for (const x of ['.', ')', '*', '%20', '"', '&fbclid=abc', ',']) assert.equal(`zAb-c_1234567${x}`.match(re)[0], 'zAb-c_1234567', x);
  assert.equal(''.match(re)[0], '');
});

test('no field for a link cuts it in silence: what is too long is said, not printed as a QR that opens nothing', () => {
  for (const [f, h] of pages) for (const [i] of h.matchAll(/<input[^>]*inputmode="url"[^>]*>/g)) assert.ok(+i.match(/maxlength="(\d+)"/)?.[1] >= 2000, f + i);
  for (const f of ['qr/index.html', 'ektyposi/index.html', 'minymata/index.html']) assert.match(text(f), /maxlength="9000"/, f);
});
