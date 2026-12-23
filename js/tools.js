// The free tools: platform commission, climate resilience fee, dishes in other languages. Each runs only on its own page.
{
const $ = i => document.getElementById(i), { eur, copy } = SITE, round = n => eur(Math.round(n)), q = new URLSearchParams(location.search);
// amounts are written the Greek way: 30.000 is thirty thousand
const num = (i, lo, hi) => { const t = $(i).value.replace(/[^\d.,]/g, ''), v = Number((i === 'v' ? t.replace(/[.,](?=\d{3}(?!\d))/g, '') : t).replace(',', '.')); return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo)); };
const EN = document.documentElement.lang === 'en', copier = (id, text) => { $(id).onclick = async e => { const was = e.target.dataset.was ??= e.target.textContent; if (await copy(text())) { e.target.textContent = EN ? 'Copied' : 'Αντιγράφηκε'; setTimeout(() => { e.target.textContent = was; }, 1600); } }; };

if ($('com-f')) {
  const ids = ['v', 'c', 'n', 'd']; ids.forEach(i => { const x = q.get(i); if (x !== null && Number.isFinite(+x)) $(i).value = x; });
  const link = () => `${location.href.split(/[?#]/)[0]}?${new URLSearchParams(ids.map(i => [i, i === 'v' ? num('v', 0, 5e6) : i === 'c' ? num('c', 0, 40) : $(i).value]))}`;
  const run = () => {
    const v = num('v', 0, 5e6), c = num('c', 0, 40), n = num('n', 1, 20000), d = num('d', 0, 100), com = v * c / 100, avg = v / n, moved = com * d / 100, card = v * d / 100 * .02, save = moved - card, first = 550 + 30 * 12, eq = avg ? Math.round(com / avg) : 0, years = save > 360 ? Math.ceil(550 / (save - 360) * 10) / 10 : Infinity;
    $('d-v').textContent = d + '%'; if (![...'vcn'].every(i => /\d/.test($(i).value))) { for (const i of ['o-com', 'o-save']) $(i).textContent = '–'; $('o-n').textContent = '– βράδια'; $('o-pay').textContent = ''; return; }
    $('o-com').textContent = round(com); $('o-n').textContent = eq === 1 ? '1 βράδυ' : `${eq.toLocaleString('el-GR')} βράδια`; $('o-save').textContent = round(save);
    $('o-pay').textContent = save <= 0 ? '' : save >= first ? `Μια ιστοσελίδα με όλα κοστίζει ${eur(first)} τον πρώτο χρόνο. Με αυτά τα νούμερα βγαίνει μέσα στον χρόνο${save - first < 1 ? '' : ` και περισσεύουν ${round(save - first)}`}.` : years <= 5 ? `Μια ιστοσελίδα με όλα κοστίζει ${eur(first)} τον πρώτο χρόνο και 360 € κάθε επόμενο. Με αυτά τα νούμερα καλύπτεται σε περίπου ${years <= 1 ? 'έναν χρόνο' : years.toLocaleString('el-GR') + ' χρόνια'}.` : `Με αυτά τα νούμερα μια ιστοσελίδα με όλα (30 € τον μήνα) δεν βγαίνει μόνο από την προμήθεια. Δείτε το ημερολόγιο με 99 € τον χρόνο ή μια απλή σελίδα.`;
  };
  // what is written in the box is what the sum uses
  $('com-f').onchange = () => { for (const [i, lo, hi] of [['c', 0, 40], ['n', 1, 20000]]) if (/\d/.test($(i).value)) $(i).value = String(num(i, lo, hi)).replace('.', i === 'c' ? ',' : '.'); run(); };
  $('com-f').oninput = run; /* after «back» the browser fills the boxes by itself */ addEventListener('pageshow', run); $('com-f').onsubmit = e => e.preventDefault(); run(); copier('com-c', link);
}

if ($('fee-f')) {
  // euros per room and night: [April to October, November to March]
  const FEE = { rooms: [2, .5], h2: [2, .5], h3: [5, 1.5], h4: [10, 3], h5: [15, 4], str: [8, 2], house: [15, 4], villa: [15, 4] };
  // a house is let whole, so its fee is for the property and not for each room in it
  const UNIT = { el: ['δωμάτιο', 'δωμάτια', 'κατάλυμα', 'καταλύματα'], en: ['room', 'rooms', 'property', 'properties'], de: ['Zimmer', 'Zimmer', 'Unterkunft', 'Unterkünfte'], fr: ['chambre', 'chambres', 'logement', 'logements'] };
  const MSG = { el: (a, n, t, u, m) => `Στη διαμονή σας προστίθεται το τέλος ανθεκτικότητας στην κλιματική κρίση: ${a} για κάθε ${u} και βράδυ, σύνολο ${t} για ${m}${n === 1 ? '1 βράδυ' : n + ' βράδια'}. Είναι κρατικό τέλος και πληρώνεται σε εμάς.`, en: (a, n, t, u, m) => `Please note that the Greek climate resilience fee is added to your stay: ${a} per ${u} per night, ${t} in total for ${m}${n === 1 ? '1 night' : n + ' nights'}. It is a state tax, paid to us at the property.`, de: (a, n, t, u, m) => `Zu Ihrem Aufenthalt kommt die griechische Klimaresilienzabgabe hinzu: ${a} pro ${u} und Nacht, insgesamt ${t} für ${m}${n === 1 ? '1 Nacht' : n + ' Nächte'}. Es ist eine staatliche Abgabe, die bei uns bezahlt wird.`, fr: (a, n, t, u, m) => `La taxe grecque de résilience climatique s’ajoute à votre séjour : ${a} par ${u} et par nuit, soit ${t} pour ${m}${n === 1 ? '1 nuit' : n + ' nuits'}. C’est une taxe de l’État, à régler sur place.` };
  const day = s => new Date(s + 'T12:00'), iso = d => d.toLocaleDateString('sv-SE'); const t = new Date(); $('fi').value = iso(t); t.setDate(t.getDate() + 3); $('fo').value = iso(t); let lang = 'en', text = '';
  const run = () => {
    const f = FEE[$('ft').value], i = $('fi').value, o = $('fo').value, r = Math.round(num('fr', 1, 200)), w = ['str', 'house', 'villa'].includes($('ft').value) ? 2 : 0, u = UNIT[lang]; let hi = 0, lo = 0;
    const long = i && o && (day(o) - day(i)) / 864e5 > 366, bad = !i || !o || o <= i || long; if (!bad) for (const d = day(i); iso(d) < o; d.setDate(d.getDate() + 1)) d.getMonth() >= 3 && d.getMonth() <= 9 ? hi++ : lo++;
    const n = hi + lo, sum = (hi * f[0] + lo * f[1]) * r, euro = x => '€' + x.toLocaleString('en-GB', { minimumFractionDigits: x % 1 ? 2 : 0 }), e = x => lang === 'en' ? euro(x) : eur(x), show = EN ? euro : eur, nights = n => EN ? (n === 1 ? 'night' : 'nights') : n === 1 ? 'βράδυ' : 'βράδια';
    $('fs').textContent = bad ? '–' : show(sum); $('fx').textContent = long ? EN ? 'Up to one year at a time.' : 'Έως έναν χρόνο τη φορά.' : bad ? EN ? 'The departure must be after the arrival.' : 'Η αναχώρηση πρέπει να είναι μετά την άφιξη.' : [hi && `${hi} ${nights(hi)} × ${show(f[0])}`, lo && `${lo} ${nights(lo)} × ${show(f[1])}`].filter(Boolean).join(' + ') + (r > 1 ? `, ${EN ? 'for' : 'για'} ${r} ${UNIT[EN ? 'en' : 'el'][w + 1]}` : '');
    text = bad ? '' : MSG[lang](hi && lo ? `${e(f[1])}–${e(f[0])}` : e(hi ? f[0] : f[1]), n, e(sum), u[w], r > 1 ? `${r} ${u[w + 1]}, ` : ''); $('fm').value = text; $('fc').disabled = bad; document.querySelectorAll('[data-fl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fl === lang));
  };
  $('fee-f').onchange = () => { if ($('fr').value) $('fr').value = Math.round(num('fr', 1, 200)); run(); }; $('fee-f').oninput = run; addEventListener('pageshow', run); $('fee-f').onsubmit = e => e.preventDefault(); document.querySelectorAll('[data-fl]').forEach(b => { b.onclick = () => { lang = b.dataset.fl; run(); }; }); copier('fc', () => $('fm').value); run();
}

if ($('cost-f')) {
  // a unit: how many of it make the one the price is for, and the words for that price. In grams a dot marks the thousands, in kilos it is a decimal point
  const U = { g: ['γρ.', 1000, 'Τιμή, το κιλό'], k: ['κιλά', 1, 'Τιμή, το κιλό'], m: ['ml', 1000, 'Τιμή, το λίτρο'], l: ['λίτρα', 1, 'Τιμή, το λίτρο'], t: ['τεμ.', 1, 'Τιμή, το ένα'] };
  // 1.200,50 and 1,200.50: the last mark is the decimal one. A lone 1.200 is a thousand in grams and in euros, and one and a bit in kilos. «1/2» and «2-3» are not guessed: the row shows no amount
  const read = (s, u) => { if (/[/\\]|\d\s*[-–x×*+]\s*\d|\d\s+\d/i.test(s)) return 0; let t = String(s).replace(/[^\d.,]/g, ''); if (t.includes('.') && t.includes(',')) t = t.replace(t.lastIndexOf('.') > t.lastIndexOf(',') ? /,/g : /\./g, ''); else if ((u === 'g' || u === 'm' || u === 't' ? /^[1-9]\d{0,2}([.,]\d{3})+$/ : u === '€' ? /^[1-9]\d{0,2}(\.\d{3})+$/ : /^$/).test(t)) t = t.replace(/[.,]/g, ''); const v = Number(t.replace(',', '.')); return Number.isFinite(v) ? v : 0; };
  const ONE = { k: 'κιλό', l: 'λίτρο' }, LIMITS = [['m', 1, 9999], ['w', 0, 90], ['t', 5, 95], ['v', 0, 50]], DEMO = { n: 'Μουσακάς', m: '10', w: '5', t: '30', v: '13', p: '', l: [['Κιμάς', '1.500', 'g', '9,50'], ['Μελιτζάνες', '2', 'k', '1,80'], ['Πατάτες', '1', 'k', '1,10'], ['Γάλα', '2', 'l', '1,40'], ['Κεφαλοτύρι', '300', 'g', '12'], ['Λάδι', '250', 'm', '8']] };
  const F = ['n', 'm', 'w', 't', 'v', 'p'], text = x => typeof x === 'string' ? x.slice(0, 60) : '', kept = SITE.store.get('kostos'), money = n => n.toLocaleString('el-GR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €', pct = n => n.toLocaleString('el-GR', { maximumFractionDigits: 1 }) + '%'; let said = '';
  const box = $('k-l'), rows = () => [...box.children], of = li => ['n', 'q', 'u', 'c'].map(k => li.querySelector(`[data-k=${k}]`).value);
  const add = ([n, q, u, c] = ['', '', 'g', '']) => {
    const li = document.createElement('li'); li.innerHTML = `<label class="fld">Υλικό<input class="in" data-k="n" maxlength="60" autocomplete="off"></label><label class="fld">Ποσότητα<input class="in" data-k="q" type="text" inputmode="decimal" maxlength="7"></label><label class="fld">Σε<select class="in" data-k="u">${Object.entries(U).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}</select></label><label class="fld"><span></span><input class="in" data-k="c" type="text" inputmode="decimal" maxlength="9"></label><output></output><button type="button">×</button>`;
    Object.entries({ n: text(n), q: text(q), u: Object.hasOwn(U, u) ? u : 'g', c: text(c) }).forEach(([k, v]) => { li.querySelector(`[data-k=${k}]`).value = v; }); box.append(li); return li;
  };
  const fill = d => { F.forEach(k => { $('k-' + k).value = text(d[k]); }); box.replaceChildren(); (Array.isArray(d.l) ? d.l : []).slice(0, 60).forEach(r => Array.isArray(r) && add(r)); if (!box.children.length) add(); };
  const run = () => {
    let sum = 0, top = ['', 0];
    for (const li of rows()) { const [n, q, u, c] = of(li), cost = read(q, u) / U[u][1] * read(c, '€'); sum += cost; if (cost > top[1]) top = [n.trim() || 'ένα υλικό', cost]; li.querySelector('span').textContent = U[u][2]; li.querySelector('output').textContent = cost ? money(cost) : '–'; li.querySelector('button').setAttribute('aria-label', `Αφαίρεση: ${n.trim() || 'υλικό χωρίς όνομα'}`); }
    const port = Math.max(1, read($('k-m').value)), waste = Math.min(90, read($('k-w').value)), aim = Math.min(95, Math.max(5, read($('k-t').value) || 30)), vat = 1 + Math.min(50, read($('k-v').value)) / 100, now = read($('k-p').value, '€');
    // what is thrown away was bought too: with 5% lost, 95 of every 100 grams reach the plate
    const cost = sum / (1 - waste / 100) / port, price = Math.ceil(+(cost / (aim / 100) * vat * 2).toFixed(6)) / 2;
    $('k-cost').textContent = sum ? money(cost) : '–'; $('k-most').textContent = sum ? `Το πιο ακριβό: ${top[0]}, ${pct(top[1] / sum * 100)} του κόστους.` : 'Γράψτε ποσότητα και τιμή σε ένα υλικό.'; $('k-price').textContent = sum ? money(price) : '–';
    $('k-left').textContent = sum ? `Τα υλικά είναι ${pct(cost / (price / vat) * 100)} της τιμής χωρίς ΦΠΑ. Μένουν ${money(price / vat - cost)} σε κάθε μερίδα.` : '';
    const net = now / vat; $('k-now').textContent = sum && now ? net > cost ? `Τώρα, με ${money(now)}: υλικά ${pct(cost / net * 100)}, μένουν ${money(net - cost)} σε κάθε μερίδα.` : `Τώρα, με ${money(now)}, χάνετε ${money(cost - net)} σε κάθε μερίδα.` : '';
    $('k-peek').innerHTML = `<span>Η μερίδα <b>${$('k-cost').textContent}</b></span><span>Στον κατάλογο <b>${$('k-price').textContent}</b></span>`;
    said = [`${$('k-n').value.trim() || 'Πιάτο'}, ${port.toLocaleString('el-GR')} ${port === 1 ? 'μερίδα' : 'μερίδες'}`, ...rows().map(li => { const [n, q, u, c] = of(li), v = li.querySelector('output').textContent; return v === '–' ? '' : `- ${n.trim() || 'Υλικό'}: ${q} ${q.trim() === '1' && ONE[u] || U[u][0]} × ${c} € = ${v}`; }).filter(Boolean), '', `Κόστος μερίδας: ${$('k-cost').textContent}${waste ? ` (με φύρα ${pct(waste)})` : ''}`, `Τιμή στον κατάλογο: ${$('k-price').textContent}`, $('k-left').textContent, $('k-now').textContent].join('\n').trim();
    $('k-a').disabled = rows().length >= 60;
    SITE.store.set('kostos', { ...Object.fromEntries(F.map(k => [k, $('k-' + k).value])), l: rows().map(of) });
  };
  $('cost-f').oninput = run;
  // what is written in the box is what the sum uses
  $('cost-f').onchange = () => { for (const [i, lo, hi] of LIMITS) { const b = $('k-' + i), v = read(b.value); if (/\d/.test(b.value) && (v < lo || v > hi || b.value.includes('-'))) b.value = String(Math.min(hi, Math.max(lo, v))); } run(); };
  $('cost-f').onsubmit = e => e.preventDefault();
  $('k-a').onclick = () => { if (rows().length >= 60) return; const li = add(); run(); li.querySelector('input').focus(); };
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.parentNode, next = li.nextElementSibling || li.previousElementSibling; li.remove(); (next || add()).querySelector('input').focus({ preventScroll: true }); run(); };
  // Enter goes on to the next thing, as in a list on paper
  box.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); const n = e.target.closest('li').nextElementSibling; n ? n.querySelector('input').focus() : $('k-a').click(); } };
  $('k-0').onclick = () => { if (!confirm('Να σβηστεί αυτή η συνταγή και να ξεκινήσετε καινούργια;')) return; fill({ m: '1', w: $('k-w').value, t: $('k-t').value, v: $('k-v').value }); run(); $('k-n').focus(); };
  fill(kept && typeof kept === 'object' ? kept : DEMO); run(); copier('k-c', () => said);
}

if ($('dish-q')) {
  // μπύρα is μπίρα, ρεβύθια is ρεβίθια and μπιφτέκια is μπιφτέκι: letters that sound the same count as one, and endings are left out
  const fold = s => DOC.plain(s).replace(/ει|οι|υ|η/g, 'ι').replace(/αι/g, 'ε').replace(/ω/g, 'ο'), stem = w => (w.length > 4 ? w.replace(/(?:ι[αο]|[αειο])ς?$/, '') : w);
  const rows = [...document.querySelectorAll('#dishes tbody tr')].map(r => [r, fold(`${r.textContent} ${r.closest('section').querySelector('h2').textContent}`)]), secs = [...document.querySelectorAll('#dishes section')];
  const run = () => { const s = fold($('dish-q').value).split(/\s+/).filter(Boolean).map(stem); let n = 0; rows.forEach(([r, t]) => { const ok = s.every(w => t.includes(w)); r.hidden = !ok; n += ok; }); secs.forEach(x => { x.hidden = !x.querySelector('tbody tr:not([hidden])'); }); $('dish-n').textContent = !s.length ? '' : n ? `${n === 1 ? 'Βρέθηκε 1' : 'Βρέθηκαν ' + n}` : 'Δεν υπάρχει ακόμα στη λίστα. Στείλτε το μου και θα το προσθέσω.'; };
  $('dish-q').oninput = run; if (q.get('q')) $('dish-q').value = q.get('q'); run();
}

if ($('ref-n')) {
  const run = () => { const c = DOC.web($('ref-n').value).slice(0, 30); $('ref-l').value = c.length > 1 ? `${SITE.base}?apo=${c}` : ''; $('ref-c').disabled = c.length < 2; };
  $('ref-n').oninput = run; run(); copier('ref-c', () => $('ref-l').value);
}
}
