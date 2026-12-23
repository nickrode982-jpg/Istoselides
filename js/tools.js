// The free tools: platform commission, climate resilience fee, dishes in other languages. Each runs only on its own page.
{
const $ = i => document.getElementById(i), { eur, copy } = SITE, round = n => eur(Math.round(n)), q = new URLSearchParams(location.search);
// amounts are written the Greek way: 30.000 is thirty thousand
const num = (i, lo, hi) => { const t = $(i).value.replace(/[^\d.,]/g, ''), v = Number((i === 'v' ? t.replace(/[.,](?=\d{3}(?!\d))/g, '') : t).replace(',', '.')); return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo)); };
const copier = (id, text) => { $(id).onclick = async e => { const was = e.target.dataset.was ??= e.target.textContent; if (await copy(text())) { e.target.textContent = 'Αντιγράφηκε'; setTimeout(() => { e.target.textContent = was; }, 1600); } }; };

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
  $('com-f').oninput = run; $('com-f').onsubmit = e => e.preventDefault(); run(); copier('com-c', link);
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
    const bad = !i || !o || o <= i || (day(o) - day(i)) / 864e5 > 366; if (!bad) for (const d = day(i); iso(d) < o; d.setDate(d.getDate() + 1)) d.getMonth() >= 3 && d.getMonth() <= 9 ? hi++ : lo++;
    const n = hi + lo, sum = (hi * f[0] + lo * f[1]) * r, e = x => lang === 'en' ? '€' + x.toLocaleString('en-GB', { minimumFractionDigits: x % 1 ? 2 : 0 }) : eur(x);
    $('fs').textContent = bad ? '–' : eur(sum); $('fx').textContent = bad ? 'Η αναχώρηση πρέπει να είναι μετά την άφιξη.' : [hi && `${hi} ${hi === 1 ? 'βράδυ' : 'βράδια'} × ${eur(f[0])}`, lo && `${lo} ${lo === 1 ? 'βράδυ' : 'βράδια'} × ${eur(f[1])}`].filter(Boolean).join(' + ') + (r > 1 ? `, για ${r} ${UNIT.el[w + 1]}` : '');
    text = bad ? '' : MSG[lang](hi && lo ? `${e(f[1])}–${e(f[0])}` : e(hi ? f[0] : f[1]), n, e(sum), u[w], r > 1 ? `${r} ${u[w + 1]}, ` : ''); $('fm').value = text; document.querySelectorAll('[data-fl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fl === lang));
  };
  $('fee-f').onchange = () => { if ($('fr').value) $('fr').value = Math.round(num('fr', 1, 200)); run(); }; $('fee-f').oninput = run; $('fee-f').onsubmit = e => e.preventDefault(); document.querySelectorAll('[data-fl]').forEach(b => { b.onclick = () => { lang = b.dataset.fl; run(); }; }); copier('fc', () => $('fm').value); run();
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
