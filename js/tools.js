// The free tools: platform commission, climate resilience fee, dishes in other languages. Each runs only on its own page.
{
const $ = i => document.getElementById(i), { eur, copy } = SITE, round = n => eur(Math.round(n)), q = new URLSearchParams(location.search);
// amounts are written the Greek way: 30.000 is thirty thousand
const num = (i, lo, hi) => { const t = $(i).value, v = Number((i === 'v' ? t.replace(/[.,](?=\d{3}(?!\d))/g, '').replace(/[^\d.,]/g, '') : t).replace(',', '.')); return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo)); };
const copier = (id, text) => { $(id).onclick = async e => { const was = e.target.dataset.was ??= e.target.textContent; if (await copy(text())) { e.target.textContent = 'Αντιγράφηκε'; setTimeout(() => { e.target.textContent = was; }, 1600); } }; };

if ($('com-f')) {
  const ids = ['v', 'c', 'n', 'd']; ids.forEach(i => { const x = q.get(i); if (x !== null && Number.isFinite(+x)) $(i).value = x; });
  const link = () => `${location.href.split(/[?#]/)[0]}?${new URLSearchParams(ids.map(i => [i, i === 'v' ? num('v', 0, 5e6) : $(i).value]))}`;
  const run = () => {
    const v = num('v', 0, 5e6), c = num('c', 0, 40), n = num('n', 1, 1000), d = num('d', 0, 100), com = v * c / 100, avg = v / n, moved = com * d / 100, card = v * d / 100 * .02, save = moved - card, first = 550 + 30 * 12;
    $('d-v').textContent = d + '%'; $('o-com').textContent = round(com); $('o-n').textContent = avg ? Math.round(com / avg).toLocaleString('el-GR') : '0'; $('o-save').textContent = round(save);
    $('o-pay').textContent = save <= 0 ? '' : save >= first ? `Μια ιστοσελίδα με όλα κοστίζει ${eur(first)} τον πρώτο χρόνο. Με αυτά τα νούμερα βγαίνει μέσα στον χρόνο και περισσεύουν ${round(save - first)}.` : save > 360 ? `Μια ιστοσελίδα με όλα κοστίζει ${eur(first)} τον πρώτο χρόνο και 360 € κάθε επόμενο. Με αυτά τα νούμερα καλύπτεται σε περίπου ${Math.ceil(550 / (save - 360) * 10) / 10 <= 1 ? 'έναν χρόνο' : (Math.ceil(550 / (save - 360) * 10) / 10).toLocaleString('el-GR') + ' χρόνια'}.` : `Με αυτά τα νούμερα μια ιστοσελίδα με όλα (30 € τον μήνα) δεν βγαίνει μόνο από την προμήθεια. Δείτε το ημερολόγιο με 99 € τον χρόνο ή μια απλή σελίδα.`;
  };
  $('com-f').oninput = run; $('com-f').onsubmit = e => e.preventDefault(); run(); copier('com-c', link);
}

if ($('fee-f')) {
  // euros per room and night: [April to October, November to March]
  const FEE = { rooms: [2, .5], h2: [2, .5], h3: [5, 1.5], h4: [10, 3], h5: [15, 4], str: [8, 2], house: [15, 4], villa: [15, 4] };
  const MSG = { el: (a, n, t) => `Στη διαμονή σας προστίθεται το τέλος ανθεκτικότητας στην κλιματική κρίση: ${a} για κάθε δωμάτιο και βράδυ, σύνολο ${t} για ${n === 1 ? '1 βράδυ' : n + ' βράδια'}. Είναι κρατικό τέλος και πληρώνεται σε εμάς.`, en: (a, n, t) => `Please note that the Greek climate resilience fee is added to your stay: ${a} per room per night, ${t} in total for ${n === 1 ? '1 night' : n + ' nights'}. It is a state tax, paid to us at the property.`, de: (a, n, t) => `Zu Ihrem Aufenthalt kommt die griechische Klimaresilienzabgabe hinzu: ${a} pro Zimmer und Nacht, insgesamt ${t} für ${n === 1 ? '1 Nacht' : n + ' Nächte'}. Es ist eine staatliche Abgabe, die bei uns bezahlt wird.`, fr: (a, n, t) => `La taxe grecque de résilience climatique s’ajoute à votre séjour : ${a} par chambre et par nuit, soit ${t} pour ${n === 1 ? '1 nuit' : n + ' nuits'}. C’est une taxe de l’État, à régler sur place.` };
  const day = s => new Date(s + 'T12:00'), iso = d => d.toLocaleDateString('sv-SE'); const t = new Date(); $('fi').value = iso(t); t.setDate(t.getDate() + 3); $('fo').value = iso(t); let lang = 'en', text = '';
  const run = () => {
    const f = FEE[$('ft').value], i = $('fi').value, o = $('fo').value, r = Math.round(num('fr', 1, 200)); let hi = 0, lo = 0;
    const bad = !i || !o || o <= i || (day(o) - day(i)) / 864e5 > 366; if (!bad) for (const d = day(i); iso(d) < o; d.setDate(d.getDate() + 1)) d.getMonth() >= 3 && d.getMonth() <= 9 ? hi++ : lo++;
    const n = hi + lo, sum = (hi * f[0] + lo * f[1]) * r, e = x => lang === 'en' ? '€' + x.toLocaleString('en-GB', { minimumFractionDigits: x % 1 ? 2 : 0 }) : eur(x);
    $('fs').textContent = bad ? '–' : eur(sum); $('fx').textContent = bad ? 'Η αναχώρηση πρέπει να είναι μετά την άφιξη.' : [hi && `${hi} ${hi === 1 ? 'βράδυ' : 'βράδια'} × ${eur(f[0])}`, lo && `${lo} ${lo === 1 ? 'βράδυ' : 'βράδια'} × ${eur(f[1])}`].filter(Boolean).join(' + ') + (r > 1 ? `, για ${r} δωμάτια` : '');
    text = bad ? '' : MSG[lang](hi && lo ? `${e(f[1])}–${e(f[0])}` : e(hi ? f[0] : f[1]), n, e(sum)); $('fm').value = text; document.querySelectorAll('[data-fl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fl === lang));
  };
  $('fee-f').oninput = run; $('fee-f').onsubmit = e => e.preventDefault(); document.querySelectorAll('[data-fl]').forEach(b => { b.onclick = () => { lang = b.dataset.fl; run(); }; }); copier('fc', () => $('fm').value); run();
}

if ($('dish-q')) {
  const rows = [...document.querySelectorAll('#dishes tbody tr')].map(r => [r, DOC.plain(r.textContent)]), secs = [...document.querySelectorAll('#dishes section')];
  const run = () => { const s = DOC.plain($('dish-q').value.trim()); let n = 0; rows.forEach(([r, t]) => { const ok = t.includes(s); r.hidden = !ok; n += ok; }); secs.forEach(x => { x.hidden = !x.querySelector('tbody tr:not([hidden])'); }); $('dish-n').textContent = !s ? '' : n ? `${n === 1 ? 'Βρέθηκε 1' : 'Βρέθηκαν ' + n}` : 'Δεν υπάρχει ακόμα στη λίστα. Στείλτε το μου και θα το προσθέσω.'; };
  $('dish-q').oninput = run; if (q.get('q')) $('dish-q').value = q.get('q'); run();
}

if ($('ref-n')) {
  const run = () => { const c = DOC.web($('ref-n').value).slice(0, 30); $('ref-l').value = c.length > 1 ? `${SITE.base}?apo=${c}` : ''; $('ref-c').disabled = c.length < 2; };
  $('ref-n').oninput = run; run(); copier('ref-c', () => $('ref-l').value);
}
}
