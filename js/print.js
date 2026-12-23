// Cards and stands with a QR, drawn as a real A4 sheet. The browser prints it; for a printed set the same design goes along in the order as a link.
{
const { svg, order, hit, eur, store } = SITE, $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), F = $('pf');
const TXT = {
  menu: { t: 'Σταντ καταλόγου', h: ['Ο κατάλογος', 'Menu'], b: ['Σκανάρετε με το κινητό σας', 'Scan with your phone · Mit dem Handy scannen · Scannez avec votre téléphone'], per: 4, n: 10, price: 35, unit: 'σταντ' },
  wifi: { t: 'Κάρτα Wi-Fi', h: ['Wi-Fi', ''], b: ['Σκανάρετε και συνδέεστε', 'Scan to connect · Scannen und verbinden · Scannez pour vous connecter'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
  direct: { t: 'Κάρτα «Την επόμενη φορά»', h: ['Την επόμενη φορά, απευθείας', 'Next time, book direct'], b: ['Γράψτε μας για να βρούμε τις μέρες σας.', 'Nächstes Mal direkt buchen · La prochaine fois, réservez en direct'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
  review: { t: 'Κάρτα για κριτική', h: ['Πώς περάσατε;', 'How was it?'], b: ['Δυο λόγια στη Google μάς βοηθούν πολύ.', 'A few words on Google help us · Ein paar Worte auf Google helfen uns · Quelques mots sur Google nous aident'], per: 8, n: 50, price: 29, unit: 'κάρτες' },
};
const LOOK = { thalassa: ['#143f63', '#fff'], avli: ['#2c4a34', '#fff'], melani: ['#15171b', '#f4c871'], touvlo: ['#a8361d', '#fff'], lemoni: ['#ffd23f', '#15130a'] };
const val = n => F.elements[n]?.value.trim() ?? '', kind = () => F.elements.k.value;
// a phone number without its spaces would pass for the address of some machine
const safeUrl = s => { const t = s.trim(); if (!t) return ''; try { const u = new URL(/^[a-z]+:/i.test(t) ? t : 'https://' + t); return /^https?:$/.test(u.protocol) && !u.username && (/\..*[a-z]/i.test(u.hostname) || u.hostname === 'localhost') ? u.href : ''; } catch { return ''; } };
// the text phones understand as «join this network»; these five characters have a meaning in it
const wifi = (s, p) => `WIFI:T:${p ? 'WPA' : 'nopass'};S:${s.replace(/[\\;,:"]/g, '\\$&')};${p ? `P:${p.replace(/[\\;,:"]/g, '\\$&')};` : ''};`;
const data = () => kind() === 'wifi' ? (val('s') ? wifi(val('s'), val('p')) : '') : safeUrl(val('u'));
function card() {
  const k = kind(), T = TXT[k], [bg, fg] = LOOK[F.elements.look.value], d = data(), bold = ['touvlo', 'lemoni'].includes(F.elements.look.value);
  return `<div class="pc ${k === 'menu' ? 'tall' : ''}${bold ? ' bold' : ''}" style="background:${bg};color:${fg}"><div class="tx"><b>${esc(T.h[0])}</b>${T.h[1] ? `<i lang="en">${esc(T.h[1])}</i>` : ''}<p>${esc(T.b[0])}</p><p lang="en">${esc(T.b[1])}</p>${k === 'wifi' && val('s') ? `<p class="net${(val('s') + val('p')).length > 48 ? ' long' : ''}">${esc(val('s'))}<br>${esc(val('p'))}</p>` : ''}<span>${esc(val('n') || 'Το όνομά σας')}</span></div><div class="qrc">${d && d.length < 1000 ? svg(d) : '<em>QR</em>'}</div></div>`;
}
const state = () => new URLSearchParams({ k: kind(), n: val('n'), look: F.elements.look.value, ...(kind() === 'wifi' ? { s: val('s'), p: val('p') } : { u: val('u') }) });
function draw() {
  const k = kind(), T = TXT[k]; F.querySelectorAll('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(k); });
  $('u-l').firstChild.textContent = { menu: 'Σύνδεσμος του καταλόγου', direct: 'Η σελίδα σας, ή ο σύνδεσμος του WhatsApp σας', review: 'Σύνδεσμος για κριτική στη Google' }[k] || ''; $('u-h').textContent = { menu: 'Από το «Κατάλογος με QR», ή όποιον έχετε ήδη.', direct: 'π.χ. www.vila-meltemi.gr ή wa.me/306900000000', review: 'Στο Google Business: «Ζητήστε κριτικές» και αντιγραφή συνδέσμου.' }[k] || '';
  $('one').innerHTML = card(); $('sheet').className = k === 'menu' ? 'four' : 'eight'; $('sheet').innerHTML = card().repeat(T.per);
  const ok = !!data() && data().length < 1000; $('pr').disabled = !ok; $('po').disabled = !ok; $('per').textContent = `${T.per} σε κάθε φύλλο A4${kind() === 'menu' ? ', να τα κόψετε και να τα βάλετε σε διάφανη θήκη' : ''}`; $('po').textContent = `Παραγγείλτε ${T.n} ${T.unit}, ${eur(T.price)}`;
  $('pm').textContent = val('u') && !ok && k !== 'wifi' ? (data() ? 'Ο σύνδεσμος είναι πολύ μεγάλος για QR. Πάρτε σύντομη διεύθυνση.' : 'Αυτός ο σύνδεσμος δεν είναι σωστός.') : '';
  store.set('print', state().toString());
}
const from = new URLSearchParams(location.hash.slice(1) || store.get('print', '')); for (const [k, v] of from) { const e = F.elements[k]; if (e && (k !== 'k' || TXT[v]) && (k !== 'look' || LOOK[v])) e.value = v.slice(0, 1000); }
// whoever comes from their own page lands on their card, not on the introduction
if (/^#k=/.test(location.hash)) $('sxedio').scrollIntoView({ behavior: 'instant' });
F.oninput = draw; F.onsubmit = e => e.preventDefault();
$('pr').onclick = () => { hit('print'); print(); };
$('po').onclick = () => { const T = TXT[kind()], st = state(); if (kind() === 'wifi') st.set('p', '…'); order({ title: `${T.n} ${T.unit}, ${eur(T.price)}`, lead: 'Σας στέλνω πρώτα εικόνα για έγκριση. Πληρώνετε πριν τυπωθούν, με κατάθεση ή IRIS.', kind: 'Παραγγελία εκτύπωσης', text: `Καλησπέρα σας. Θέλω τυπωμένα: ${T.n} ${T.unit}, «${T.t}» (${eur(T.price)}).\n\nΌνομα πάνω: ${val('n')}\nΣχέδιο: ${location.href.split('#')[0]}#${st}${kind() === 'wifi' && val('p') ? '\nΟ κωδικός του Wi-Fi δεν γράφεται εδώ: θα σας τον πω στο τηλέφωνο.' : ''}\nΔιεύθυνση αποστολής: ` }); };
draw();
}
