// Cards and stands with a QR, drawn as a real A4 sheet. The browser prints it; for a printed set the same design goes along in the order as a link.
{
const { svg, order, hit, eur, store, link, secret } = SITE, $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), F = $('pf');
const TXT = {
  menu: { t: 'Σταντ καταλόγου', h: ['Ο κατάλογος', 'Menu'], b: ['Σκανάρετε με το κινητό σας', 'Scan with your phone · Mit dem Handy scannen · Scannez avec votre téléphone'], per: 4, n: 10, price: 35, unit: 'σταντ' },
  wifi: { t: 'Κάρτα Wi-Fi', h: ['Wi-Fi', ''], b: ['Σκανάρετε και συνδέεστε', 'Scan to connect · Scannen und verbinden · Scannez pour vous connecter'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
  direct: { t: 'Κάρτα «Την επόμενη φορά»', h: ['Την επόμενη φορά, απευθείας', 'Next time, book direct'], b: ['Γράψτε μας για να βρούμε τις μέρες σας.', 'Nächstes Mal direkt buchen · La prochaine fois, réservez en direct'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
  review: { t: 'Κάρτα για κριτική', h: ['Πώς περάσατε;', 'How was it?'], b: ['Δυο λόγια στη Google μάς βοηθούν πολύ.', 'A few words on Google help us · Ein paar Worte auf Google helfen uns · Quelques mots sur Google nous aident'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
};
const SIGN = {
  hours: { t: 'Πινακίδα με το ωράριο', h: ['Ωράριο', 'Opening hours'], per: 1 },
  closed: { t: 'Πινακίδα «Κλειστά»', h: ['Κλειστά', 'Closed'], per: 1 },
  rules: { t: 'Οι κανόνες του σπιτιού', h: ['Καλή διαμονή', 'Enjoy your stay · <bdi lang="de">Schönen Aufenthalt</bdi> · <bdi lang="fr">Bon séjour</bdi>'], per: 1 },
}, KINDS = { ...TXT, ...SIGN };
// the rules of the house in four languages; the tick boxes on the page carry the same names
const RULES = {
  quiet: ['Ησυχία {a} με {b}', 'Quiet hours {a} to {b}', 'Ruhezeit {a} bis {b} Uhr', 'Silence de {a} à {b}'],
  smoke: ['Δεν καπνίζουμε μέσα', 'No smoking indoors', 'Drinnen bitte nicht rauchen', 'Ne pas fumer à l’intérieur'],
  paper: ['Το χαρτί στο καλαθάκι, όχι στην τουαλέτα', 'Toilet paper goes in the bin, not in the toilet', 'Toilettenpapier bitte in den Eimer, nicht in die Toilette', 'Le papier toilette va dans la poubelle, pas dans les toilettes'],
  air: ['Κλείνετε το κλιματιστικό όταν βγαίνετε ή ανοίγετε παράθυρα', 'Turn off the air conditioning when you go out or open the windows', 'Klimaanlage bitte ausschalten, wenn Sie gehen oder die Fenster öffnen', 'Éteignez la climatisation quand vous sortez ou ouvrez les fenêtres'],
  out: ['Αναχώρηση ως τις {c}', 'Check-out by {c}', 'Abreise bis {c} Uhr', 'Départ avant {c}'],
  water: ['Το νερό εδώ είναι λίγο. Μην το αφήνετε να τρέχει', 'Water is scarce here. Please don’t leave it running', 'Wasser ist hier knapp. Bitte nicht laufen lassen', 'L’eau est rare ici. Merci de ne pas la laisser couler'],
  pool: ['Στην πισίνα χωρίς γυάλινα, και τα παιδιά πάντα με ενήλικα', 'Pool: no glass, and children only with an adult', 'Pool: kein Glas, Kinder nur mit einem Erwachsenen', 'Piscine : pas de verre, et les enfants toujours avec un adulte'],
  guests: ['Μένουν μόνο όσοι είναι στην κράτηση', 'Only guests on the booking may stay', 'Übernachten dürfen nur die gebuchten Gäste', 'Seules les personnes de la réservation peuvent dormir ici'],
  party: ['Δεν γίνονται πάρτι', 'No parties', 'Keine Partys', 'Pas de fêtes'],
  pets: ['Χωρίς κατοικίδια', 'No pets', 'Keine Haustiere', 'Pas d’animaux'],
  bins: ['Τα σκουπίδια σε δεμένη σακούλα, στον κάδο του δρόμου', 'Rubbish in a tied bag, in the bin on the street', 'Müll im zugebundenen Beutel in die Tonne an der Straße', 'Les déchets en sac fermé, dans le bac de la rue'],
};
const ticks = () => [...F.elements.r].filter(b => b.checked).map(b => b.value), time = n => (/^\d\d:\d\d$/.test(val(n)) ? val(n).replace(/^0/, '') : '');
// a rule with an hour that is still empty stays out, and the page says so
const timed = k => (k !== 'quiet' || !!(time('qa') && time('qb'))) && (k !== 'out' || !!time('qc')), ruled = () => ticks().filter(timed).map(k => RULES[k].map((t, i) => t.replace(/\{(.)\}/g, (m, x) => time('q' + x).replace(':', i === 3 ? 'h' : ':'))));
// «Δευτέρα - Παρασκευή» to Monday – Friday, word by word; a line with a word that is not here has no English under it
const EN = { δευτερα: 'Monday', τριτη: 'Tuesday', τεταρτη: 'Wednesday', πεμπτη: 'Thursday', παρασκευη: 'Friday', σαββατο: 'Saturday', κυριακη: 'Sunday', καθημερινες: 'Weekdays', αργιες: 'Public holidays', κλειστα: 'closed', κλειστο: 'closed', κλειστη: 'closed', ανοιχτα: 'open', ανοιχτο: 'open', ανοιχτη: 'open', σαββατοκυριακο: 'Weekend', καθε: 'Every', μερα: 'day', μονο: 'only', ραντεβου: 'appointment', και: 'and', εως: 'to', ως: 'to' };
const english = s => { let ok = true; const t = s.replace(/[Α-Ωα-ωΆ-Ώά-ώϊΐϋΰ]+/g, w => (plain(w) === 'με' ? (/ραντεβ/.test(plain(s)) ? 'by' : 'to') : plain(w) === 'καθημερινα' ? (/σαββατ/.test(plain(val('h'))) ? 'Weekdays' : 'Every day') : EN[plain(w)]) || (ok = false, '')); return ok && t !== s ? t : ''; };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const date = (v, l) => v ? new Date(v + 'T12:00').toLocaleDateString(l, { weekday: 'long', day: 'numeric', month: 'long' }) : '';
const LOOK = { thalassa: ['#143f63', '#fff'], avli: ['#2c4a34', '#fff'], melani: ['#15171b', '#f4c871'], touvlo: ['#a8361d', '#fff'], lemoni: ['#ffd23f', '#15130a'] };
const val = n => F.elements[n]?.value.trim() ?? '', kind = () => F.elements.k.value;
// the text phones understand as «join this network»; these five characters have a meaning in it
const wifi = (s, p) => `WIFI:T:${p ? 'WPA' : 'nopass'};S:${s.replace(/[\\;,:"]/g, '\\$&')};${p ? `P:${p.replace(/[\\;,:"]/g, '\\$&')};` : ''};`;
const data = () => kind() === 'wifi' ? (val('s') ? wifi(val('s'), val('p')) : '') : link(val('u'));
const LINES = 12, lines = () => val('h').split('\n').map(x => x.trim()).filter(Boolean);
function sign() {
  const k = kind(), T = SIGN[k], [bg, fg] = LOOK[F.elements.look.value], d = data(), day = i => [date(val(i), 'el-GR'), date(val(i), 'en-GB')], [f, t] = [day('from'), day('to')], pair = ([a, b]) => `<p>${esc(a)}</p>${b ? `<p lang="en">${esc(b)}</p>` : ''}`;
  // the hours begin at the first number, or at the word that says there are none
  const rows = k === 'hours' ? lines().slice(0, LINES).map(x => { const i = x.search(/\d|κλειστ|ανοιχτ/i), [a, b] = i > 0 ? [x.slice(0, i).replace(/[\s:]+$/, ''), x.slice(i)] : [x, '']; return `<li><div><b>${esc(a)}</b><i lang="en">${esc(english(a))}</i></div><div><b>${esc(b)}</b><i lang="en">${/[α-ω]/i.test(b) ? esc(english(b)) : ''}</i></div></li>`; }).join('') : k === 'rules' ? ruled().map(([el, en, de, fr]) => `<li><div><b>${el}</b><i lang="en">${en}</i><i><bdi lang="de">${de}</bdi></i><i><bdi lang="fr">${fr}</bdi></i></div></li>`).join('') : '';
  return `<div class="pc sign${k === 'rules' ? ' rules' + (ruled().length > 6 ? ' cols' : '') : ''}${['touvlo', 'lemoni'].includes(F.elements.look.value) ? ' bold' : ''}${k !== 'rules' && rows.split('<li>').length > 5 ? ' many' : ''}" style="background:${bg};color:${fg}"><span>${esc(val('n') || 'Το όνομά σας')}</span><b>${T.h[0]}</b><i lang="en">${T.h[1]}</i>${rows ? `<ul>${rows}</ul>` : ''}${k === 'closed' ? `<div class="when">${f[0] && t[0] ? pair([`Από ${f[0]}`, `From ${f[1]}`]) : ''}${t[0] ? pair([`Ανοίγουμε ξανά: ${t[0]}`, `We open again on ${t[1]}`]) : ''}</div>` : ''}${val('x') ? `<p class="more">${esc(val('x'))}</p>` : ''}${d && d.length < 1000 ? `<div class="qrc">${svg(d)}</div>` : ''}</div>`;
}
function card() {
  if (SIGN[kind()]) return sign();
  const k = kind(), T = TXT[k], [bg, fg] = LOOK[F.elements.look.value], d = data(), bold = ['touvlo', 'lemoni'].includes(F.elements.look.value);
  return `<div class="pc ${k === 'menu' ? 'tall' : ''}${bold ? ' bold' : ''}" style="background:${bg};color:${fg}"><div class="tx"><b>${esc(T.h[0])}</b>${T.h[1] ? `<i lang="en">${esc(T.h[1])}</i>` : ''}<p>${esc(T.b[0])}</p><p lang="en">${esc(T.b[1])}</p>${k === 'wifi' && val('s') ? `<p class="net${(val('s') + val('p')).length > 48 ? ' long' : ''}">${esc(val('s'))}<br>${esc(val('p'))}</p>` : ''}<span>${esc(val('n') || 'Το όνομά σας')}</span></div><div class="qrc">${d && d.length < 1000 ? svg(d) : '<em>QR</em>'}</div></div>`;
}
const state = () => new URLSearchParams({ k: kind(), n: val('n'), look: F.elements.look.value, ...(kind() === 'wifi' ? { s: val('s'), p: val('p') } : { u: val('u') }), ...(SIGN[kind()] ? { h: val('h'), from: val('from'), to: val('to'), x: val('x') } : {}), ...(kind() === 'rules' ? { r: ticks().join(' '), qa: val('qa'), qb: val('qb'), qc: val('qc') } : {}) });
// the words get smaller until all of them stand on the sheet, with one step to spare for the paper
function fit(c) { let s = 1; const over = () => c.lastElementChild.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom - c.clientHeight * .03; while (over() && s > .4) { s -= .04; c.style.setProperty('--s', s); } if (s < 1) c.style.setProperty('--s', s - .04); }
function draw() {
  const k = kind(), T = KINDS[k], big = !!SIGN[k]; if (k !== last) { for (const n of ['u', 'x']) { each[`${n}.${last}`] = val(n); F.elements[n].value = each[`${n}.${k}`] ?? ''; } last = k; }
  F.querySelectorAll('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(k); });
  $('u-l').firstChild.textContent = { menu: 'Σύνδεσμος του καταλόγου', direct: 'Η σελίδα σας, ή ο σύνδεσμος του WhatsApp σας', review: 'Σύνδεσμος για κριτική στη Google', hours: 'Σύνδεσμος για QR, αν θέλετε', closed: 'Σύνδεσμος για QR, αν θέλετε', rules: 'Σύνδεσμος για QR, αν θέλετε' }[k] || ''; $('u-h').textContent = { menu: 'Από το «Κατάλογος με QR», ή όποιον έχετε ήδη.', direct: 'π.χ. www.vila-meltemi.gr ή wa.me/306900000000', review: 'Στο Google Business: «Ζητήστε κριτικές» και αντιγραφή συνδέσμου.', hours: 'π.χ. ο κατάλογος ή η σελίδα σας', closed: 'π.χ. η σελίδα σας', rules: 'π.χ. ο οδηγός επισκέπτη σας' }[k] || '';
  $('one').innerHTML = card(); if (big) fit($('one').firstChild); $('sheet').className = big ? 'full' : k === 'menu' ? 'four' : 'eight'; $('sheet').innerHTML = big ? $('one').innerHTML : card().repeat(T.per);
  const back = k === 'closed' && val('from') && val('to') && val('to') <= val('from'), ok = big ? !!(k === 'hours' ? val('h') : k === 'rules' ? ruled().length : val('to')) && !back && (!val('u') || (!!data() && data().length < 1000)) : !!data() && data().length < 1000; $('pr').disabled = !ok; $('po').disabled = !ok; $('po').hidden = big; $('per').textContent = big ? 'Ένα φύλλο A4' : `${T.per} σε κάθε φύλλο A4${kind() === 'menu' ? ', να τα κόψετε και να τα βάλετε σε διάφανη θήκη' : ''}`; if (!big) $('po').textContent = `Παραγγείλτε ${T.n} ${T.unit}, ${eur(T.price)}`;
  $('pm').textContent = back ? 'Η μέρα που ανοίγετε πρέπει να είναι μετά τη μέρα που κλείνετε.' : k === 'closed' && !val('to') ? 'Διαλέξτε τη μέρα που ανοίγετε ξανά.' : k === 'rules' && ticks().some(x => !timed(x)) ? `Βάλτε ώρα: ${[...F.elements.r].filter(b => b.checked && !timed(b.value)).map(b => `«${b.nextElementSibling.textContent}»`).join(', ')}. Χωρίς ώρα δεν τυπώνεται.` : k === 'rules' && !ticks().length ? 'Διαλέξτε τουλάχιστον έναν κανόνα.' : k === 'hours' && lines().length > LINES ? `Χωράνε ${LINES} γραμμές. Οι υπόλοιπες δεν τυπώνονται.` : val('u') && (!data() || data().length >= 1000) && k !== 'wifi' ? (data() ? 'Ο σύνδεσμος είναι πολύ μεγάλος για QR. Πάρτε σύντομη διεύθυνση.' : secret(val('u')) || 'Αυτός ο σύνδεσμος δεν είναι σωστός.') : '';
  // what another kind of sheet had stays: the Wi-Fi is not typed again after a notice
  if (own) { const all = new URLSearchParams(store.get('print', '')); for (const [k, v] of [...state(), ['r', ticks().join(' ')], ...['qa', 'qb', 'qc'].map(x => [x, val(x)]), ...Object.entries(each), ['u.' + last, val('u')], ['x.' + last, val('x')]]) all.set(k, v); store.set('print', all.toString()); }
}
// a design that came with a link does not take the place of the visitor's own until they change something
// «#k=rules» alone only says which sheet: the name and the colour kept here stay
const given = location.hash.includes('=') ? location.hash.slice(1) : ''; let own = !given; const start = /^k=\w+$/.test(given) ? `${store.get('print', '')}&${given}` : given ? `${new URLSearchParams(given).get('n') === null ? store.get('print', '') + '&' : ''}${given}` : store.get('print', ''); const has = Object.hasOwn;
for (const [k, v] of new URLSearchParams(start)) if (['k', 'n', 'look', 's', 'p', 'u', 'h', 'from', 'to', 'x', 'qa', 'qb', 'qc'].includes(k) && (k !== 'k' || has(KINDS, v)) && (k !== 'look' || has(LOOK, v))) F.elements[k].value = v.slice(0, 9000);
{ const r = new URLSearchParams(start).get('r'); if (r !== null) for (const b of F.elements.r) b.checked = r.split(' ').includes(b.value); }
// the link and the last line belong to one kind of sheet: a review card must not open the menu
const each = {}, old = new URLSearchParams(store.get('print', '')), was = old.get('k'); let last = kind();
for (const n of ['u', 'x']) { if (has(KINDS, was) && old.get(n)) each[`${n}.${was}`] = old.get(n).slice(0, 9000); for (const k of Object.keys(KINDS)) if (old.get(`${n}.${k}`) !== null) each[`${n}.${k}`] = old.get(`${n}.${k}`).slice(0, 9000); }
if (/^k=\w+$/.test(given) && was !== last) for (const n of ['u', 'x']) F.elements[n].value = each[`${n}.${last}`] ?? '';
// whoever comes from their own page lands on their card, not on the introduction
if (/^#k=/.test(location.hash)) $('sxedio').scrollIntoView({ behavior: 'instant' });
// what came by link and was then changed is yours: a reload must not bring the link's version back
// looking at the other kinds of sheet changes nothing yet
F.oninput = e => { if (!own && e?.target.name === 'k') { draw(); return; } if (given) history.replaceState(null, '', location.pathname + location.search); own = true; draw(); }; F.onsubmit = e => e.preventDefault();
$('pr').onclick = () => { hit('print'); print(); };
$('po').onclick = () => { const T = TXT[kind()], st = state(); if (kind() === 'wifi') st.set('p', '…'); order({ title: `${T.n} ${T.unit}, ${eur(T.price)}`, lead: 'Σας στέλνω πρώτα εικόνα για έγκριση. Πληρώνετε πριν τυπωθούν, με κατάθεση ή IRIS.', kind: 'Παραγγελία εκτύπωσης', text: `Καλησπέρα σας. Θέλω τυπωμένα: ${T.n} ${T.unit}, «${T.t}» (${eur(T.price)}).\n\nΌνομα πάνω: ${val('n')}\nΣχέδιο: ${location.href.split('#')[0]}#${st}${kind() === 'wifi' && val('p') ? '\nΟ κωδικός του Wi-Fi δεν γράφεται εδώ: θα σας τον πω στο τηλέφωνο.' : ''}\nΔιεύθυνση αποστολής: ` }); };
draw();
}
