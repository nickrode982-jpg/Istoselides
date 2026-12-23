// Cards and stands with a QR, drawn as a real A4 sheet. The browser prints it; for a printed set the same design goes along in the order as a link.
{
const { svg, order, hit, eur, store } = SITE, $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), F = $('pf');
const TXT = {
  menu: { t: 'Σταντ καταλόγου', h: ['Ο κατάλογος', 'Menu'], b: ['Σκανάρετε με το κινητό σας', 'Scan with your phone · Mit dem Handy scannen · Scannez avec votre téléphone'], per: 4, n: 10, price: 35, unit: 'σταντ' },
  wifi: { t: 'Κάρτα Wi-Fi', h: ['Wi-Fi', ''], b: ['Σκανάρετε και συνδέεστε', 'Scan to connect · Scannen und verbinden · Scannez pour vous connecter'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
  direct: { t: 'Κάρτα «Την επόμενη φορά»', h: ['Την επόμενη φορά, απευθείας', 'Next time, book direct'], b: ['Γράψτε μας για να βρούμε τις μέρες σας.', 'Nächstes Mal direkt buchen · La prochaine fois, réservez en direct'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
  review: { t: 'Κάρτα για κριτική', h: ['Πώς περάσατε;', 'How was it?'], b: ['Δυο λόγια στη Google μάς βοηθούν πολύ.', 'A few words on Google help us · Ein paar Worte auf Google helfen uns · Quelques mots sur Google nous aident'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
};
const SIGN = {
  hours: { t: 'Πινακίδα με το ωράριο', h: ['Ωράριο', 'Opening hours'], per: 1 },
  closed: { t: 'Πινακίδα «Κλειστά»', h: ['Κλειστά', 'Closed'], per: 1 },
}, KINDS = { ...TXT, ...SIGN };
// «Δευτέρα - Παρασκευή» to Monday – Friday, word by word; a line with a word that is not here has no English under it
const EN = { δευτερα: 'Monday', τριτη: 'Tuesday', τεταρτη: 'Wednesday', πεμπτη: 'Thursday', παρασκευη: 'Friday', σαββατο: 'Saturday', κυριακη: 'Sunday', καθημερινες: 'Weekdays', αργιες: 'Public holidays', κλειστα: 'closed', κλειστο: 'closed', ανοιχτα: 'open', ανοιχτο: 'open', σαββατοκυριακο: 'Weekend', καθε: 'Every', μερα: 'day', μονο: 'only', με: 'by', ραντεβου: 'appointment', και: 'and', εως: 'to', ως: 'to' };
const english = s => { let ok = true; const t = s.replace(/[Α-Ωα-ωΆ-Ώά-ώϊΐϋΰ]+/g, w => (plain(w) === 'καθημερινα' ? (/σαββατ/.test(plain(val('h'))) ? 'Weekdays' : 'Every day') : EN[plain(w)]) || (ok = false, '')); return ok && t !== s ? t : ''; };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const date = (v, l) => v ? new Date(v + 'T12:00').toLocaleDateString(l, { weekday: 'long', day: 'numeric', month: 'long' }) : '';
const LOOK = { thalassa: ['#143f63', '#fff'], avli: ['#2c4a34', '#fff'], melani: ['#15171b', '#f4c871'], touvlo: ['#a8361d', '#fff'], lemoni: ['#ffd23f', '#15130a'] };
const val = n => F.elements[n]?.value.trim() ?? '', kind = () => F.elements.k.value;
// a phone number without its spaces would pass for the address of some machine
const safeUrl = s => { const t = s.trim(); if (!t) return ''; try { const u = new URL(/^[a-z]+:/i.test(t) ? t : 'https://' + t); return /^https?:$/.test(u.protocol) && !u.username && (/\..*[a-z]/i.test(u.hostname) || u.hostname === 'localhost') ? u.href : ''; } catch { return ''; } };
// the text phones understand as «join this network»; these five characters have a meaning in it
const wifi = (s, p) => `WIFI:T:${p ? 'WPA' : 'nopass'};S:${s.replace(/[\\;,:"]/g, '\\$&')};${p ? `P:${p.replace(/[\\;,:"]/g, '\\$&')};` : ''};`;
const data = () => kind() === 'wifi' ? (val('s') ? wifi(val('s'), val('p')) : '') : safeUrl(val('u'));
const LINES = 12, lines = () => val('h').split('\n').map(x => x.trim()).filter(Boolean);
function sign() {
  const k = kind(), T = SIGN[k], [bg, fg] = LOOK[F.elements.look.value], d = data(), day = i => [date(val(i), 'el-GR'), date(val(i), 'en-GB')], [f, t] = [day('from'), day('to')], pair = ([a, b]) => `<p>${esc(a)}</p>${b ? `<p lang="en">${esc(b)}</p>` : ''}`;
  // the hours begin at the first number, or at the word that says there are none
  const rows = k === 'hours' ? lines().slice(0, LINES).map(x => { const i = x.search(/\d|κλειστ|ανοιχτ/i), [a, b] = i > 0 ? [x.slice(0, i).replace(/[\s:]+$/, ''), x.slice(i)] : [x, '']; return `<li><div><b>${esc(a)}</b><i lang="en">${esc(english(a))}</i></div><div><b>${esc(b)}</b><i lang="en">${/[α-ω]/i.test(b) ? esc(english(b)) : ''}</i></div></li>`; }).join('') : '';
  return `<div class="pc sign${['touvlo', 'lemoni'].includes(F.elements.look.value) ? ' bold' : ''}${rows.split('<li>').length > 5 ? ' many' : ''}" style="background:${bg};color:${fg}"><span>${esc(val('n') || 'Το όνομά σας')}</span><b>${T.h[0]}</b><i lang="en">${T.h[1]}</i>${rows ? `<ul>${rows}</ul>` : ''}${k === 'closed' ? `<div class="when">${f[0] && t[0] ? pair([`Από ${f[0]}`, `From ${f[1]}`]) : ''}${t[0] ? pair([`Ανοίγουμε ξανά: ${t[0]}`, `We open again on ${t[1]}`]) : ''}</div>` : ''}${val('x') ? `<p class="more">${esc(val('x'))}</p>` : ''}${d && d.length < 1000 ? `<div class="qrc">${svg(d)}</div>` : ''}</div>`;
}
function card() {
  if (SIGN[kind()]) return sign();
  const k = kind(), T = TXT[k], [bg, fg] = LOOK[F.elements.look.value], d = data(), bold = ['touvlo', 'lemoni'].includes(F.elements.look.value);
  return `<div class="pc ${k === 'menu' ? 'tall' : ''}${bold ? ' bold' : ''}" style="background:${bg};color:${fg}"><div class="tx"><b>${esc(T.h[0])}</b>${T.h[1] ? `<i lang="en">${esc(T.h[1])}</i>` : ''}<p>${esc(T.b[0])}</p><p lang="en">${esc(T.b[1])}</p>${k === 'wifi' && val('s') ? `<p class="net${(val('s') + val('p')).length > 48 ? ' long' : ''}">${esc(val('s'))}<br>${esc(val('p'))}</p>` : ''}<span>${esc(val('n') || 'Το όνομά σας')}</span></div><div class="qrc">${d && d.length < 1000 ? svg(d) : '<em>QR</em>'}</div></div>`;
}
const state = () => new URLSearchParams({ k: kind(), n: val('n'), look: F.elements.look.value, ...(kind() === 'wifi' ? { s: val('s'), p: val('p') } : { u: val('u') }), ...(SIGN[kind()] ? { h: val('h'), from: val('from'), to: val('to'), x: val('x') } : {}) });
// the words get smaller until all of them stand on the sheet, with one step to spare for the paper
function fit(c) { let s = 1; const over = () => c.lastElementChild.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom - c.clientHeight * .03; while (over() && s > .4) { s -= .04; c.style.setProperty('--s', s); } if (s < 1) c.style.setProperty('--s', s - .04); }
function draw() {
  const k = kind(), T = KINDS[k], big = !!SIGN[k]; F.querySelectorAll('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(k); });
  $('u-l').firstChild.textContent = { menu: 'Σύνδεσμος του καταλόγου', direct: 'Η σελίδα σας, ή ο σύνδεσμος του WhatsApp σας', review: 'Σύνδεσμος για κριτική στη Google', hours: 'Σύνδεσμος για QR, αν θέλετε', closed: 'Σύνδεσμος για QR, αν θέλετε' }[k] || ''; $('u-h').textContent = { menu: 'Από το «Κατάλογος με QR», ή όποιον έχετε ήδη.', direct: 'π.χ. www.vila-meltemi.gr ή wa.me/306900000000', review: 'Στο Google Business: «Ζητήστε κριτικές» και αντιγραφή συνδέσμου.', hours: 'π.χ. ο κατάλογος ή η σελίδα σας', closed: 'π.χ. η σελίδα σας' }[k] || '';
  $('one').innerHTML = card(); if (big) fit($('one').firstChild); $('sheet').className = big ? 'full' : k === 'menu' ? 'four' : 'eight'; $('sheet').innerHTML = big ? $('one').innerHTML : card().repeat(T.per);
  const back = k === 'closed' && val('from') && val('to') && val('to') <= val('from'), ok = big ? !!(k === 'hours' ? val('h') : val('to')) && !back && (!val('u') || (!!data() && data().length < 1000)) : !!data() && data().length < 1000; $('pr').disabled = !ok; $('po').disabled = !ok; $('po').hidden = big; $('per').textContent = big ? 'Ένα φύλλο A4' : `${T.per} σε κάθε φύλλο A4${kind() === 'menu' ? ', να τα κόψετε και να τα βάλετε σε διάφανη θήκη' : ''}`; if (!big) $('po').textContent = `Παραγγείλτε ${T.n} ${T.unit}, ${eur(T.price)}`;
  $('pm').textContent = back ? 'Η μέρα που ανοίγετε πρέπει να είναι μετά τη μέρα που κλείνετε.' : k === 'closed' && !val('to') ? 'Διαλέξτε τη μέρα που ανοίγετε ξανά.' : k === 'hours' && lines().length > LINES ? `Χωράνε ${LINES} γραμμές. Οι υπόλοιπες δεν τυπώνονται.` : val('u') && (!data() || data().length >= 1000) && k !== 'wifi' ? (data() ? 'Ο σύνδεσμος είναι πολύ μεγάλος για QR. Πάρτε σύντομη διεύθυνση.' : 'Αυτός ο σύνδεσμος δεν είναι σωστός.') : '';
  if (own) store.set('print', state().toString());
}
// a design that came with a link does not take the place of the visitor's own until they change something
let own = !location.hash; const has = Object.hasOwn;
for (const [k, v] of new URLSearchParams(location.hash.slice(1) || store.get('print', ''))) if (['k', 'n', 'look', 's', 'p', 'u', 'h', 'from', 'to', 'x'].includes(k) && (k !== 'k' || has(KINDS, v)) && (k !== 'look' || has(LOOK, v))) F.elements[k].value = v.slice(0, 1000);
// whoever comes from their own page lands on their card, not on the introduction
if (/^#k=/.test(location.hash)) $('sxedio').scrollIntoView({ behavior: 'instant' });
F.oninput = () => { own = true; draw(); }; F.onsubmit = e => e.preventDefault();
$('pr').onclick = () => { hit('print'); print(); };
$('po').onclick = () => { const T = TXT[kind()], st = state(); if (kind() === 'wifi') st.set('p', '…'); order({ title: `${T.n} ${T.unit}, ${eur(T.price)}`, lead: 'Σας στέλνω πρώτα εικόνα για έγκριση. Πληρώνετε πριν τυπωθούν, με κατάθεση ή IRIS.', kind: 'Παραγγελία εκτύπωσης', text: `Καλησπέρα σας. Θέλω τυπωμένα: ${T.n} ${T.unit}, «${T.t}» (${eur(T.price)}).\n\nΌνομα πάνω: ${val('n')}\nΣχέδιο: ${location.href.split('#')[0]}#${st}${kind() === 'wifi' && val('p') ? '\nΟ κωδικός του Wi-Fi δεν γράφεται εδώ: θα σας τον πω στο τηλέφωνο.' : ''}\nΔιεύθυνση αποστολής: ` }); };
draw();
}
