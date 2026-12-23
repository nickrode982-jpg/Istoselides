// Ready messages for guests, in four languages: the owner fills in a few words once, and a line whose word is missing is left out.
{
const L = ['el', 'en', 'de', 'fr'];
const HI = { el: 'Γεια σας', en: 'Hello', de: 'Guten Tag', fr: 'Bonjour' };
// a line: Greek, English, German, French. {x} is a field of the form. German goes on in small letters after the comma of the greeting
const T = {
  in: ['Άφιξη: {a}, από τις {i}', 'Arrival: {a}, from {i}', 'Anreise: {a}, ab {i} Uhr', 'Arrivée : {a}, à partir de {i}'],
  in0: ['Άφιξη: {a}', 'Arrival: {a}', 'Anreise: {a}', 'Arrivée : {a}'],
  out: ['Αναχώρηση: {d}, έως τις {o}', 'Departure: {d}, by {o}', 'Abreise: {d}, bis {o} Uhr', 'Départ : {d}, avant {o}'],
  out0: ['Αναχώρηση: {d}', 'Departure: {d}', 'Abreise: {d}', 'Départ : {d}'],
  map: ['Πώς θα έρθετε: {m}', 'How to find us: {m}', 'So finden Sie uns: {m}', 'Pour nous trouver : {m}'],
  when: ['Πείτε μας περίπου τι ώρα θα φτάσετε.', 'Please tell us roughly what time you will arrive.', 'Bitte sagen Sie uns, wann Sie ungefähr ankommen.', 'Dites-nous vers quelle heure vous arriverez.'],
  road: ['Αν χρειαστείτε κάτι στον δρόμο: {t}', 'If you need anything on the way: {t}', 'Falls Sie unterwegs etwas brauchen: {t}', 'Si vous avez besoin de quelque chose en route : {t}'],
  phone: ['Το τηλέφωνό μας: {t}', 'Our phone number: {t}', 'Unsere Telefonnummer: {t}', 'Notre numéro : {t}'],
  guide: ['Όλα όσα θα χρειαστείτε στο κατάλυμα: {l}', 'Everything you need to know about the place: {l}', 'Alles Wichtige zur Unterkunft: {l}', 'Tout ce qu’il faut savoir sur le logement : {l}'],
};
// the name on the button, when to send it, the lines ([a, b] = the first one whose words are all there; '' = an empty line)
const M = {
  yes: ['Επιβεβαίωση', 'Μόλις κλείσει η κράτηση.', [['Η κράτησή σας επιβεβαιώθηκε. Χαιρόμαστε που θα έρθετε.', 'Your booking is confirmed. We look forward to meeting you.', 'Ihre Buchung ist bestätigt. Wir freuen uns auf Sie.', 'Votre réservation est confirmée. Nous nous réjouissons de vous accueillir.']], '', ['in', 'in0'], ['out', 'out0'], ['map'], '', ['when']],
  before: ['Πριν έρθουν', 'Δύο ή τρεις μέρες πριν από την άφιξη.', [['Η διαμονή σας ξεκινά σε λίγες μέρες.', 'Your stay starts in a few days.', 'Ihr Aufenthalt beginnt in wenigen Tagen.', 'Votre séjour commence dans quelques jours.']], '', ['in', 'in0'], ['map'], ['guide'], ['road'], '', ['when']],
  here: ['Πρώτο βράδυ', 'Το πρώτο βράδυ ή το επόμενο πρωί. Ό,τι φτιάξετε τώρα δεν θα το διαβάσετε σε κριτική.', [['Ελπίζουμε η άφιξή σας να πήγε καλά. Είναι όλα εντάξει στο κατάλυμα;', 'We hope you arrived well. Is everything all right with the place?', 'wir hoffen, Sie sind gut angekommen. Ist in der Unterkunft alles in Ordnung?', 'Nous espérons que votre arrivée s’est bien passée. Tout va bien dans le logement ?']], [['Αν λείπει ή δεν δουλεύει κάτι, πείτε το μας τώρα για να το φτιάξουμε.', 'If anything is missing or not working, tell us now so we can put it right.', 'Wenn etwas fehlt oder nicht funktioniert, sagen Sie es uns bitte gleich, damit wir uns darum kümmern können.', 'S’il manque quelque chose ou si quelque chose ne fonctionne pas, dites-le-nous tout de suite pour que nous puissions y remédier.']], '', ['guide'], ['phone']],
  leave: ['Πριν φύγουν', 'Το βράδυ πριν από την αναχώρηση.', [['Ελπίζουμε να περάσατε όμορφα.', 'We hope you have enjoyed your stay.', 'wir hoffen, es hat Ihnen bei uns gefallen.', 'Nous espérons que votre séjour vous a plu.']], '', ['out', 'out0'], [['Πριν φύγετε, κλείστε παράθυρα, φώτα και κλιματιστικό.', 'Before you leave, please close the windows and switch off the lights and the air conditioning.', 'Bitte schließen Sie vor der Abreise die Fenster und schalten Sie Licht und Klimaanlage aus.', 'Avant de partir, merci de fermer les fenêtres et d’éteindre les lumières et la climatisation.']], '', [['Καλό ταξίδι!', 'Have a safe trip!', 'Gute Reise!', 'Bon voyage !']]],
  star: ['Κριτική', 'Την ημέρα που φεύγουν ή την επόμενη.', [['Σας ευχαριστούμε που μείνατε μαζί μας.', 'Thank you for staying with us.', 'vielen Dank für Ihren Aufenthalt bei uns.', 'Merci d’avoir séjourné chez nous.']], [['Αν έχετε ένα λεπτό, γράψτε μια κριτική. Βοηθάει πολύ ένα μικρό κατάλυμα.', 'If you have a minute, please write a review. It helps a small place like ours a lot.', 'Wenn Sie eine Minute Zeit haben, schreiben Sie bitte eine Bewertung. Das hilft einer kleinen Unterkunft wie unserer sehr.', 'Si vous avez une minute, laissez-nous un avis. Cela aide beaucoup un petit établissement comme le nôtre.']], [['{r}', '{r}', '{r}', '{r}']]],
  again: ['Να ξανάρθουν', 'Μία φορά, πριν από τη σεζόν, μόνο σε όσους σας έδωσαν οι ίδιοι το κινητό ή το email τους και δεν σας είπαν όχι σε τέτοια μηνύματα. Γράψτε και το όνομα του καταλύματος, για να ξέρουν ποιος είστε.', [['Ελπίζουμε να είστε καλά. Ανοίξαμε τις κρατήσεις για τη νέα σεζόν.', 'We hope you are well. Bookings for the new season are open.', 'wir hoffen, es geht Ihnen gut. Buchungen für die neue Saison sind ab sofort möglich.', 'Nous espérons que vous allez bien. Les réservations pour la nouvelle saison sont ouvertes.']], [['Αν θέλετε να ξανάρθετε, μπορείτε να κλείσετε απευθείας σε εμάς.', 'If you would like to come back, you can book directly with us.', 'Wenn Sie wiederkommen möchten, können Sie direkt bei uns buchen.', 'Si vous souhaitez revenir, vous pouvez réserver directement auprès de nous.']], [['{w}', '{w}', '{w}', '{w}']], ['phone'], '', [['Αν δεν θέλετε άλλα μηνύματα, γράψτε μας και σταματάμε.', 'If you would rather not hear from us, just say so and we will stop.', 'Wenn Sie keine Nachrichten mehr möchten, schreiben Sie uns kurz.', 'Si vous ne souhaitez plus de messages, dites-le-nous simplement.']]],
  full: ['Είμαστε γεμάτοι', 'Όταν ζητάνε μέρες που δεν έχετε. Απαντήστε και τότε· μπορεί να αλλάξουν ημερομηνίες.', [['Σας ευχαριστούμε για το ενδιαφέρον. Δυστυχώς αυτές τις ημερομηνίες είμαστε πλήρεις.', 'Thank you for your interest. Unfortunately we are fully booked on these dates.', 'vielen Dank für Ihr Interesse. Leider sind wir in diesem Zeitraum ausgebucht.', 'Merci de votre intérêt. Malheureusement, nous sommes complets à ces dates.']], [['Αν μπορείτε άλλες μέρες, πείτε μας ποιες και θα το δούμε.', 'If other dates work for you, tell us which and we will check.', 'Wenn andere Tage für Sie möglich sind, nennen Sie sie uns und wir schauen nach.', 'Si d’autres dates vous conviennent, dites-nous lesquelles et nous vérifierons.']], [['{w}', '{w}', '{w}', '{w}']]],
};
const lines = kind => M[kind].slice(2).map(o => o && o.map(x => typeof x === 'string' ? T[x] : x)), used = kind => new Set(['n', 's', ...[...JSON.stringify(lines(kind)).matchAll(/\{(\w)\}/g)].map(m => m[1])]);
const say = (kind, lang, v) => {
  // platforms may not allow links and phone numbers in their messages
  const k = L.indexOf(lang), f = { ...v, ...(v.platform && { m: '', l: '', r: '', w: '', t: '' }) }; for (const d of ['a', 'd']) f[d] = v[d] ? new Date(v[d] + 'T12:00').toLocaleDateString({ el: 'el-GR', en: 'en-GB', de: 'de-DE', fr: 'fr-FR' }[lang], { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  if (lang === 'fr') for (const h of ['i', 'o']) f[h] = (v[h] || '').replace(/^0/, '').replace(':00', ' h').replace(':', ' h ');
  const full = s => [...s.matchAll(/\{(\w)\}/g)].every(m => f[m[1]]), body = lines(kind).map(o => o === '' ? '' : o.map(x => x[k]).find(full)).filter(x => x !== undefined).map(s => s.replace(/\{(\w)\}/g, (_, x) => f[x]));
  return [`${HI[lang]}${v.n ? ' ' + v.n : ''},`, '', ...body, '', v.s].join('\n').replace(/\n{3,}/g, '\n\n').trim();
};
globalThis.GUEST = { M, L, say, used };

if (globalThis.document?.getElementById('msg-f')) {
  const $ = i => document.getElementById(i), F = [...'nsadiomtlrw'], OWN = [...'siomtlrw'], q = s => [...document.querySelectorAll(s)], kept = SITE.store.get('minymata') || {};
  let kind = 'yes', lang = 'en'; OWN.forEach(k => { if (typeof kept[k] === 'string') $('g-' + k).value = kept[k].slice(0, 300); }); $('g-platform').checked = kept.platform === true;
  const run = () => {
    const v = { ...Object.fromEntries(F.map(k => [k, $('g-' + k).value.trim()])), platform: $('g-platform').checked }, need = used(kind); F.forEach(k => { $('g-' + k).closest('.fld').hidden = !need.has(k) || (v.platform && 'mlrwt'.includes(k)); });
    $('g-when').textContent = M[kind][1]; $('g-bad').textContent = v.platform && kind === 'again' ? 'Αυτό μην το στείλετε μέσα από πλατφόρμα: καλεί τον επισκέπτη να κλείσει αλλού.' : need.has('a') && need.has('d') && v.a && v.d && v.d <= v.a ? 'Η αναχώρηση πρέπει να είναι μετά την άφιξη.' : ''; $('g-out').value = say(kind, lang, v); wa();
    q('[data-gk]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gk === kind)); q('[data-gl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gl === lang));
    SITE.store.set('minymata', { ...Object.fromEntries(OWN.map(k => [k, v[k]])), platform: v.platform });
  };
  const wa = () => { $('g-wa').href = 'https://wa.me/?text=' + encodeURIComponent($('g-out').value); };
  $('g-kinds').innerHTML = Object.entries(M).map(([k, [n]]) => `<button type="button" class="pill" data-gk="${k}">${n}</button>`).join('');
  q('[data-gk]').forEach(b => { b.onclick = () => { kind = b.dataset.gk; run(); }; }); q('[data-gl]').forEach(b => { b.onclick = () => { lang = b.dataset.gl; run(); }; });
  // what they change by hand in the message is what gets copied and sent
  $('msg-f').oninput = e => e.target === $('g-out') ? wa() : run(); $('msg-f').onsubmit = e => e.preventDefault();
  $('g-copy').onclick = async e => { const b = e.target, was = b.dataset.was ??= b.textContent; if (await SITE.copy($('g-out').value)) { b.textContent = 'Αντιγράφηκε'; setTimeout(() => { b.textContent = was; }, 1600); } };
  run();
}
}
