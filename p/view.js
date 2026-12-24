// Shows a page a customer made: /p/?slug from our server, or /p/#… with the whole page inside the link. ?preview = inside the builder, which sends the document by message.
// Everything written by people goes in through esc(); the document itself has already passed DOC.clean.
{
const $ = i => document.getElementById(i), root = document.documentElement, page = $('page'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LOC = { el: 'el-GR', en: 'en-GB', de: 'de-DE', fr: 'fr-FR' };
const W = {
  el: { mail: 'Email', tongue: 'Γλώσσα', cats: 'Κατηγορίες', al: 'Αλλεργιογόνα', out: 'τελείωσε', kg: 'το κιλό', order: 'Η παραγγελία σας', see: 'Δείτε την παραγγελία', items: n => n === 1 ? '1 είδος' : n + ' είδη', name: 'Το όνομά σας', time: 'Τι ώρα ή ποιο τραπέζι', say: 'Κάτι άλλο;', total: 'Σύνολο', by: 'Στείλτε με', call: 'Κλήση', map: 'Χάρτης', copy: 'Αντιγραφή', copied: 'Αντιγράφηκε', close: 'Κλείσιμο', wifi: 'Wi-Fi', pass: 'κωδικός', in: 'Άφιξη από', out2: 'Αναχώρηση έως', host: 'Τηλέφωνο οικοδεσπότη', near: 'Κοντά μας', dir: 'Οδηγίες', sos: 'Σε ανάγκη, παντού στην Ελλάδα:', food: 'φαγητό', beach: 'παραλία', see2: 'αξίζει', shop: 'ψώνια', health: 'υγεία', arr: 'Άφιξη', dep: 'Αναχώρηση', ppl: 'Άτομα', prev: 'Προηγούμενος μήνας', next: 'Επόμενος μήνας', pick: 'Διαλέξτε ημέρα άφιξης', pick2: 'Διαλέξτε ημέρα αναχώρησης', nights: n => n === 1 ? '1 βράδυ' : n + ' βράδια', min: n => `Αυτές τις μέρες, τουλάχιστον ${n} βράδια`, shut: 'Κάποιο βράδυ είναι κλεισμένο. Δοκιμάστε άλλες μέρες.', big: n => `Χωράει έως ${n} ${n === 1 ? 'άτομο' : 'άτομα'}`, na: 'κλεισμένο', stale: 'Η διαθεσιμότητα μπορεί να έχει αλλάξει· θα σας την επιβεβαιώσουμε.', ask: 'Δεν κλείνει τίποτα ακόμα. Στέλνετε μήνυμα και σας απαντάμε.', hello: 'Καλησπέρα σας! Ενδιαφέρομαι για διαμονή:', helloo: 'Καλησπέρα σας! Θα ήθελα:', mark: 'Φτιαγμένο στο Κατώφλι. Φτιάξτε και εσείς.', gone: 'Αυτή η σελίδα δεν είναι διαθέσιμη', gone2: 'Αν είναι δική σας, ανοίξτε την από τον σύνδεσμό σας για να τη συνεχίσετε.', none: 'Δεν βρέθηκε αυτή η σελίδα', cut: 'Λείπει ένα κομμάτι από τον σύνδεσμο. Ανοίξτε τον ολόκληρο ή ζητήστε τον ξανά.', off: 'Δεν φόρτωσε. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.', again: 'Ξανά', empty: 'Εδώ θα φανεί η σελίδα σας.' },
  en: { mail: 'Email', tongue: 'Language', cats: 'Menu sections', al: 'Allergens', out: 'sold out', kg: 'per kilo', order: 'Your order', see: 'See your order', items: n => n === 1 ? '1 item' : n + ' items', name: 'Your name', time: 'What time, or which table', say: 'Anything else?', total: 'Total', by: 'Send by', call: 'Call', map: 'Map', copy: 'Copy', copied: 'Copied', close: 'Close', wifi: 'Wi-Fi', pass: 'password', in: 'Check-in from', out2: 'Check-out by', host: 'Call your host', near: 'Near us', dir: 'Directions', sos: 'In an emergency, anywhere in Greece:', food: 'food', beach: 'beach', see2: 'worth seeing', shop: 'shopping', health: 'health', arr: 'Arrival', dep: 'Departure', ppl: 'Guests', prev: 'Previous month', next: 'Next month', pick: 'Choose your arrival day', pick2: 'Choose your departure day', nights: n => n === 1 ? '1 night' : n + ' nights', min: n => `Minimum stay on these dates: ${n} nights`, shut: 'One of these nights is taken. Please try other dates.', big: n => `Sleeps up to ${n}`, na: 'taken', stale: 'Availability may have changed; we will confirm it.', ask: 'Nothing is booked yet. You send a message and we reply.', hello: 'Hello! I am interested in a stay:', helloo: 'Hello! I would like:', mark: 'Made with Katofli', gone: 'This page is not available', gone2: 'Please ask the owner.', none: 'This page was not found', cut: 'Part of the link is missing. Open the whole link, or ask for it again.', off: 'The page did not load. Check your connection and try again.', again: 'Try again', empty: '' },
  de: { mail: 'E-Mail', tongue: 'Sprache', cats: 'Kategorien', al: 'Allergene', out: 'ausverkauft', kg: 'pro Kilo', order: 'Ihre Bestellung', see: 'Bestellung ansehen', items: n => n === 1 ? '1 Artikel' : n + ' Artikel', name: 'Ihr Name', time: 'Uhrzeit oder Tisch', say: 'Noch etwas?', total: 'Summe', by: 'Senden per', call: 'Anrufen', map: 'Karte', copy: 'Kopieren', copied: 'Kopiert', close: 'Schließen', wifi: 'WLAN', pass: 'Passwort', in: 'Check-in ab', out2: 'Check-out bis', host: 'Gastgeber anrufen', near: 'In der Nähe', dir: 'Route', sos: 'Im Notfall, überall in Griechenland:', food: 'Essen', beach: 'Strand', see2: 'sehenswert', shop: 'Einkaufen', health: 'Gesundheit', arr: 'Anreise', dep: 'Abreise', ppl: 'Gäste', prev: 'Voriger Monat', next: 'Nächster Monat', pick: 'Wählen Sie den Anreisetag', pick2: 'Wählen Sie den Abreisetag', nights: n => n === 1 ? '1 Nacht' : n + ' Nächte', min: n => `In diesem Zeitraum mindestens ${n} Nächte`, shut: 'Eine dieser Nächte ist belegt. Bitte versuchen Sie andere Tage.', big: n => `Für bis zu ${n} Person${n === 1 ? '' : 'en'}`, na: 'belegt', stale: 'Die Verfügbarkeit kann sich geändert haben; wir bestätigen sie Ihnen.', ask: 'Es ist noch nichts gebucht. Sie senden eine Nachricht und wir antworten.', hello: 'Guten Tag! Ich interessiere mich für einen Aufenthalt:', helloo: 'Guten Tag! Ich hätte gern:', mark: 'Erstellt mit Katofli', gone: 'Diese Seite ist nicht verfügbar', gone2: 'Bitte fragen Sie den Inhaber.', none: 'Seite nicht gefunden', cut: 'Ein Teil des Links fehlt. Öffnen Sie den ganzen Link oder bitten Sie noch einmal darum.', off: 'Die Seite wurde nicht geladen. Bitte prüfen Sie Ihre Verbindung.', again: 'Erneut versuchen', empty: '' },
  fr: { mail: 'e-mail', tongue: 'Langue', cats: 'Rubriques', al: 'Allergènes', out: 'épuisé', kg: 'le kilo', order: 'Votre commande', see: 'Voir la commande', items: n => n === 1 ? '1 article' : n + ' articles', name: 'Votre nom', time: 'Heure ou table', say: 'Autre chose ?', total: 'Total', by: 'Envoyer par', call: 'Appeler', map: 'Carte', copy: 'Copier', copied: 'Copié', close: 'Fermer', wifi: 'Wi-Fi', pass: 'mot de passe', in: 'Arrivée à partir de', out2: 'Départ avant', host: 'Appeler votre hôte', near: 'Près d’ici', dir: 'Itinéraire', sos: 'En cas d’urgence, partout en Grèce :', food: 'manger', beach: 'plage', see2: 'à voir', shop: 'courses', health: 'santé', arr: 'Arrivée', dep: 'Départ', ppl: 'Personnes', prev: 'Mois précédent', next: 'Mois suivant', pick: 'Choisissez le jour d’arrivée', pick2: 'Choisissez le jour de départ', nights: n => n === 1 ? '1 nuit' : n + ' nuits', min: n => `À ces dates, ${n} nuits au minimum`, shut: 'Une de ces nuits est prise. Essayez d’autres dates.', big: n => `Jusqu’à ${n} personne${n === 1 ? '' : 's'}`, na: 'complet', stale: 'Les disponibilités ont pu changer ; nous vous les confirmerons.', ask: 'Rien n’est encore réservé. Vous envoyez un message et nous répondons.', hello: 'Bonjour ! Je suis intéressé(e) par un séjour :', helloo: 'Bonjour ! Je voudrais :', mark: 'Créé avec Katofli', gone: 'Cette page n’est pas disponible', gone2: 'Demandez au propriétaire.', none: 'Page introuvable', cut: 'Il manque une partie du lien. Ouvrez le lien entier ou redemandez-le.', off: 'La page ne s’est pas chargée. Vérifiez votre connexion.', again: 'Réessayer', empty: '' },
};
// the fourteen allergens of EU regulation 1169/2011, in its order
const AL = {
  el: ['γλουτένη', 'καρκινοειδή', 'αυγά', 'ψάρι', 'αράπικα φιστίκια', 'σόγια', 'γάλα', 'ξηροί καρποί', 'σέλινο', 'μουστάρδα', 'σουσάμι', 'θειώδη', 'λούπινο', 'μαλάκια'],
  en: ['gluten', 'crustaceans', 'eggs', 'fish', 'peanuts', 'soya', 'milk', 'nuts', 'celery', 'mustard', 'sesame', 'sulphites', 'lupin', 'molluscs'],
  de: ['Gluten', 'Krebstiere', 'Eier', 'Fisch', 'Erdnüsse', 'Soja', 'Milch', 'Schalenfrüchte', 'Sellerie', 'Senf', 'Sesam', 'Sulfite', 'Lupinen', 'Weichtiere'],
  fr: ['gluten', 'crustacés', 'œufs', 'poisson', 'arachides', 'soja', 'lait', 'fruits à coque', 'céleri', 'moutarde', 'sésame', 'sulfites', 'lupin', 'mollusques'],
};
let doc, mark = false, by = '', lang = 'el', slug = '', w = W.el;
const T = o => o?.[lang] ?? o?.en ?? o?.el ?? Object.values(o ?? {})[0] ?? '';
const eur = n => { const s = n.toLocaleString(LOC[lang], { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); return lang === 'en' ? '€' + s : s + '\u00a0€'; };
// two numbers in one field: the first whole one is called
const digits = s => (s.split(/[,;/]| ή /).find(x => x.replace(/\D/g, '').length >= 10) ?? s).replace(/[^+\d]/g, ''), tel = s => { const d = digits(s); return /^\d{10}$/.test(d) ? '+30' + d : d; }, intl = s => { const d = digits(s); return d.startsWith('+') ? d.slice(1) : d.startsWith('00') ? d.slice(2) : d.length === 10 ? '30' + d : d; };
// a text that stayed in Greek on a foreign page is read in Greek
const gr = s => lang !== 'el' && /[\u0370-\u03ff\u1f00-\u1fff]/.test(s || '') ? ' lang="el"' : '';
// what changed, for whoever listens to the page; it stands outside what is drawn again, so that it is heard
const tell = s => { $('said').textContent = s; };
const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const copy = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const t = document.createElement('textarea'), was = document.activeElement; t.value = s; (document.querySelector('dialog[open]') || document.body).append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); was?.focus?.({ preventScroll: true }); return ok; } };

// the ways to send a ready message; the guest's own app sends it, so nothing about the guest passes through us
const ways = text => [doc.wa && ['WhatsApp', `https://wa.me/${intl(doc.wa)}?text=${encodeURIComponent(text)}`], doc.m && [w.mail, `mailto:${doc.m}?subject=${encodeURIComponent(doc.n)}&body=${encodeURIComponent(text)}`]].filter(Boolean)
  .map(([n, h], i) => `<a class="btn${i ? ' o' : ''}" href="${esc(h)}" target="_blank" rel="noopener">${w.by} ${n}</a>`).join('')
  + (doc.p ? `<a class="btn o" href="tel:${esc(tel(doc.p))}">${w.call}: ${esc(doc.p)}</a>` : '') + `<button type="button" class="btn o" data-copy="${esc(text)}">${w.copy}</button>`;

const head = () => `<header>${doc.langs.length > 1 ? `<div class="lang" role="group" aria-label="${w.tongue}">${doc.langs.map(l => `<button type="button" data-l="${l}" lang="${l}" aria-pressed="${l === lang}" aria-label="${{ el: 'ΕΛ, Ελληνικά', en: 'EN, English', de: 'DE, Deutsch', fr: 'FR, Français' }[l]}">${l === 'el' ? 'ΕΛ' : l.toUpperCase()}</button>`).join('')}</div>` : ''}<h1${gr(doc.n)}>${esc(doc.n || '…')}</h1>${T(doc.s) ? `<p${gr(T(doc.s))}>${esc(T(doc.s))}</p>` : ''}${T(doc.h) ? `<p${gr(T(doc.h))}>${esc(T(doc.h))}</p>` : ''}</header>`;
const foot = () => `<footer><div>${doc.p && doc.t !== 'guide' ? `<a href="tel:${esc(tel(doc.p))}">${esc(doc.p)}</a>` : ''}${doc.a ? `<a href="${esc(maps(doc.a))}" target="_blank" rel="noopener">${w.map}:&nbsp;<span${gr(doc.a)}>${esc(doc.a)}</span></a>` : ''}</div>${by ? `<span class="mark">${esc(by)}</span>` : mark ? `<a class="mark" href="../${{ menu: 'katalogos', guide: 'odigos', cal: 'imerologio' }[doc.t]}/" target="_blank" rel="noopener">${w.mark}</a>` : ''}</footer>`;

const cart = new Map();
const V = {
  menu() {
    const used = new Set(), all = doc.g.filter(g => g.i.length || T(g.n));
    const row = (i, k) => { i.al.forEach(a => used.add(a)); const can = doc.order && !i.out && i.p !== null && !i.kg, n = cart.get(k) || 0, own = lang !== 'el' && i.n.el && i.n[lang] ? i.n.el : '';
      return `<li class="dish${i.out ? ' gone' : ''}"><h3${gr(T(i.n))}>${esc(T(i.n) || '…')}${i.al.length ? `<sup aria-label="${w.al}: ${i.al.map(a => AL[lang][a - 1]).join(', ')}">${i.al.join(' ')}</sup>` : ''}</h3><span class="pr">${i.p === null ? '' : eur(i.p)}${i.kg ? `<br><small>${w.kg}</small>` : ''}</span>${own ? `<small lang="el">${esc(own)}</small>` : ''}${T(i.d) ? `<p class="d"${gr(T(i.d))}>${esc(T(i.d))}</p>` : ''}${i.out ? `<em>${w.out}</em>` : ''}${can ? `<div class="add" data-k="${k}">${n ? `<button type="button" data-n="-1" aria-label="−1 ${esc(T(i.n))}">−</button><b>${n}</b>` : ''}<button type="button" data-n="1" aria-label="+1 ${esc(T(i.n))}">+</button></div>` : ''}</li>`; };
    const body = all.map((g, x) => `<section id="c${x}"><h2${gr(T(g.n))}>${esc(T(g.n) || '…')}</h2><ul>${g.i.map((i, y) => row(i, doc.g.indexOf(g) + '.' + y)).join('')}</ul></section>`).join('');
    const got = [...cart].map(([k, n]) => { const [a, b] = k.split('.'); return { i: doc.g[a]?.i[b], n }; }).filter(x => x.i && x.i.p !== null && !x.i.out), sum = got.reduce((s, x) => s + x.i.p * x.n, 0), count = got.reduce((s, x) => s + x.n, 0);
    return head() + (all.length > 1 ? `<nav class="cats" aria-label="${w.cats}">${all.map((g, x) => `<a href="#c${x}" data-c="${x}"${gr(T(g.n))}>${esc(T(g.n) || '…')}</a>`).join('')}</nav>` : '')
      + `<main>${body || `<p class="wait">${w.empty}</p>`}${T(doc.note) ? `<p class="note"${gr(T(doc.note))}>${esc(T(doc.note))}</p>` : ''}${used.size ? `<p class="legend"><b>${w.al}:</b> ${[...used].sort((a, b) => a - b).map(a => `${a} ${AL[lang][a - 1]}`).join(', ')}.</p>` : ''}</main>` + foot()
      + (count ? `<div class="bar"><button type="button" class="btn" id="see">${w.see}: ${w.items(count)}, ${eur(sum)}</button></div><dialog id="dlg" aria-labelledby="dh"><button type="button" class="x" data-x aria-label="${w.close}">×</button><h2 id="dh">${w.order}</h2><ul>${got.map(x => `<li><span>${x.n} × ${esc(T(x.i.n))}</span><span>${eur(x.i.p * x.n)}</span></li>`).join('')}<li><b>${w.total}</b><b>${eur(sum)}</b></li></ul><label>${w.name}<input id="o-n" autocomplete="name" maxlength="60"></label><label>${w.time}<input id="o-t" maxlength="60"></label><label>${w.say}<input id="o-s" maxlength="200"></label><div class="send" id="o-w"></div></dialog>` : '');
  },
  guide() {
    // a Greek phone number inside a sentence is one to tap: ten digits from 2 or 6, however they are spaced
    const dial = s => esc(s).replace(/(^|[^\d+])((?:\+30 ?)?[26]\d(?:[ .\-]?\d){8})(?!\d)/g, (_, a, n) => `${a}<a href="tel:${tel(n)}">${n}</a>`);
    const { S, P } = PHRASES, L = DOC.LANGS.indexOf(lang), kinds = { food: w.food, beach: w.beach, see: w.see2, shop: w.shop, health: w.health };
    const secs = doc.sec.map(s => { const li = s.ph.filter(([id]) => Object.hasOwn(P, id)).filter(([id, v]) => v || !P[id][1]).map(([id, v]) => `<li>${dial(P[id][2 + L].replace('{x}', () => v))}</li>`).join(''), x = T(s.x); return li || x ? `<details${s.k === 'arrive' ? ' open' : ''}><summary>${esc(S[s.k]?.[L] ?? '')}</summary>${li ? `<ul>${li}</ul>` : ''}${x ? `<p${gr(x)}>${dial(x)}</p>` : ''}</details>` : ''; }).join('');
    const f = doc.wifi, tiles = (f.s ? f.p ? `<button type="button" class="wifi" data-copy="${esc(f.p)}"><span>${w.wifi}</span><b>${esc(f.s)}</b><span>${w.pass}: ${esc(f.p)}</span><em>${w.copy}</em></button>` : `<div class="wifi"><span>${w.wifi}</span><b>${esc(f.s)}</b></div>` : '') + (doc.in ? `<div><span>${w.in}</span><b>${doc.in}</b></div>` : '') + (doc.out ? `<div><span>${w.out2}</span><b>${doc.out}</b></div>` : '') + (doc.p ? `<a href="tel:${esc(tel(doc.p))}"><span>${w.host}</span><b class="num">${esc(doc.p)}</b></a>` : '') + (doc.wa ? `<a href="https://wa.me/${intl(doc.wa)}" target="_blank" rel="noopener"><span>WhatsApp</span><b class="num">${esc(doc.wa)}</b></a>` : '');
    return head() + `<main>${tiles && `<div class="tiles">${tiles}</div>`}<div style="padding-top:14px">${secs}</div>${doc.places.length ? `<section><h2>${w.near}</h2>${doc.places.map(p => `<div class="place"><h3><span${gr(p.n)}>${esc(p.n)}</span><small>${kinds[p.k]}</small></h3>${T(p.x) ? `<p${gr(T(p.x))}>${esc(T(p.x))}</p>` : ''}<a href="${esc(maps(p.n + (doc.a ? ', ' + doc.a : '')))}" target="_blank" rel="noopener">${w.dir}</a></div>`).join('')}</section>` : ''}<p class="sos">${w.sos} <a href="tel:112">112</a></p></main>` + foot();
  },
  cal() { return head() + '<main id="cal"></main>' + foot(); },
};

// the booking calendar: tap the arrival day, then the departure day
const st = { r: 0, i: '', o: '', ppl: 2, view: null };
const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, day = s => new Date(s + 'T12:00'), plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const rate = (r, s) => r.p[doc.months[+s.slice(5, 7) - 1]];
const limit = r => r.closed.find(c => c > st.i) ?? '9999';
function cal() {
  const box = $('cal'), r = doc.rooms[Math.min(st.r, doc.rooms.length - 1)]; if (!box) return; if (!r) { box.innerHTML = `<p class="wait">${w.empty}</p>`; return; }
  const now = iso(new Date()), first = now.slice(0, 7), f = (s, o) => day(s).toLocaleDateString(LOC[lang], o), shut = new Set(r.closed), out = !!st.i && !st.o; st.view ??= first;
  // while the departure day is chosen, the stay may end on the first closed night after arrival; a free day past it starts again from there
  const stop = out ? limit(r) : '9999', [Y, M] = st.view.split('-').map(Number), last = iso(new Date(+first.slice(0, 4), +first.slice(5) - 1 + 17, 1)).slice(0, 7);
  let cells = Array.from({ length: 7 }, (_, k) => `<span aria-hidden="true">${new Date(2024, 0, k + 1).toLocaleDateString(LOC[lang], { weekday: 'short' }).slice(0, 2)}</span>`).join('') + '<span></span>'.repeat((new Date(Y, M - 1, 1).getDay() + 6) % 7);
  for (let d = 1, n = new Date(Y, M, 0).getDate(); d <= n; d++) { const s = `${Y}-${pad(M)}-${pad(d)}`, past = s < now, taken = shut.has(s), dis = past || (taken && !(out && s === stop)), v = rate(r, s);
    cells += `<button type="button" data-d="${s}" class="${taken && !past ? 'shut ' : ''}${s === st.i || s === st.o ? 'end' : st.o && s > st.i && s < st.o ? 'rng' : ''}"${dis ? ' disabled' : ''}${st.i && s >= st.i && s <= (st.o || st.i) ? ' aria-pressed="true"' : ''} aria-label="${s === st.i ? w.arr + ', ' : s === st.o ? w.dep + ', ' : ''}${f(s, { weekday: 'long', day: 'numeric', month: 'long' })}${past ? '' : taken ? ', ' + w.na : v ? ', ' + eur(v) : ''}">${d}<small>${past || taken || !v ? '&nbsp;' : v}</small></button>`; }
  const nights = []; if (st.i && st.o) for (let d = st.i; d < st.o; d = plus(d, 1)) nights.push(d);
  const least = st.i ? doc.min[doc.months[+st.i.slice(5, 7) - 1]] : 1, priced = nights.every(d => rate(r, d)), sum = nights.reduce((s, d) => s + rate(r, d), 0), sh = { weekday: 'short', day: 'numeric', month: 'short' };
  const most = Math.max(...doc.rooms.map(x => x.max)); st.ppl = Math.min(st.ppl, most);
  const bad = !st.i ? w.pick : !st.o ? w.pick2 : nights.some(d => shut.has(d)) ? w.shut : nights.length < least ? w.min(least) : st.ppl > r.max ? w.big(r.max) : '';
  // the message is for the owner, so the facts in it are always in Greek too
  const long = s => day(s).toLocaleDateString('el-GR', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }), text = bad ? '' : `${w.hello}\n${doc.n}${T(r.n) ? ', ' + (r.n.el ?? T(r.n)) : ''}\n${long(st.i)} – ${long(st.o)} (${W.el.nights(nights.length)})\n${st.ppl} ${st.ppl === 1 ? 'άτομο' : 'άτομα'}${priced ? `\nΤιμή στη σελίδα: ${sum.toLocaleString('el-GR')} €` : ''}`;
  box.innerHTML = `${doc.rooms.length > 1 ? `<div class="rooms" role="group">${doc.rooms.map((x, k) => `<button type="button" data-r="${k}" aria-pressed="${x === r}">${esc(T(x.n) || '…')}<small>${w.big(x.max)}</small></button>`).join('')}</div>` : ''}
<div class="when"><div class="${!st.i ? 'on' : ''}"><span>${w.arr}</span><b>${st.i ? f(st.i, sh) : '–'}</b></div><div class="${out ? 'on' : ''}"><span>${w.dep}</span><b>${st.o ? f(st.o, sh) : '–'}</b></div><label>${w.ppl}<select id="ppl">${Array.from({ length: most }, (_, k) => `<option${k + 1 === st.ppl ? ' selected' : ''}>${k + 1}</option>`).join('')}</select></label></div>
<div class="mh"><h2>${new Date(Y, M - 1, 1).toLocaleDateString(LOC[lang], { month: 'long', year: 'numeric' })}</h2><div class="step"><button type="button" data-m="-1" aria-label="${w.prev}"${st.view <= first ? ' disabled' : ''}>‹</button><button type="button" data-m="1" aria-label="${w.next}"${st.view >= last ? ' disabled' : ''}>›</button></div></div>
<div class="cg">${cells}</div><div class="sumup"><p>${bad || w.nights(nights.length)}</p><b>${!bad && priced ? eur(sum) : ''}</b><p>${r.stale ? w.stale : w.ask}</p></div>${text ? `<div class="send">${ways(text)}</div>` : ''}${T(doc.note) ? `<p class="note"${gr(T(doc.note))}>${esc(T(doc.note))}</p>` : ''}`;
  if (st.i) tell(`${bad || w.nights(nights.length)}${!bad && priced ? ', ' + eur(sum) : ''}`);
  tellSize();
}
const tellSize = () => { if (document.body.classList.contains('embed')) parent.postMessage({ katofli: slug, h: Math.ceil(page.getBoundingClientRect().height) }, '*'); };

function draw() {
  w = W[lang]; root.lang = lang; document.body.dataset.look = doc.look; document.title = doc.n || 'Κατώφλι';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--top').trim();
  page.innerHTML = V[doc.t](); if (doc.t === 'cal') cal(); spy(); tellSize();
}
// the category in view is marked in the bar
let eye; const spy = () => { eye?.disconnect(); const c = page.querySelector('.cats'); if (!c) return; eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; c.querySelectorAll('a').forEach(a => { const on = a.dataset.c === e.target.id.slice(1); a.classList.toggle('on', on); if (on) c.scrollTo({ left: a.offsetLeft - 60 }); }); }), { rootMargin: '-20% 0px -70%' }); page.querySelectorAll('main section').forEach(s => eye.observe(s)); };
const say = (a, b, again) => { page.innerHTML = `<main class="wait"><h1>${esc(a)}</h1><p style="margin-top:14px">${esc(b || '')}</p>${again ? `<button type="button" class="btn" style="margin-top:20px" data-again>${w.again}</button>` : ''}</main>`; tellSize(); };
const first = d => { const q = new URLSearchParams(location.search).get('l'); return [q, ...(navigator.languages || []).map(l => l.slice(0, 2))].find(l => d.langs.includes(l)) ?? (d.langs.includes('en') ? 'en' : d.langs[0]); };

page.addEventListener('click', async e => {
  // a free link holds the whole page after its #, so a jump inside the page must not write there
  const jump = e.target.closest('.cats a'); if (jump) { e.preventDefault(); const s = $('c' + jump.dataset.c); s.scrollIntoView(); s.tabIndex = -1; return s.focus({ preventScroll: true }); }
  const b = e.target.closest('button,a'); if (!b) return; const { dataset: x } = b;
  const back = s => page.querySelector(s)?.focus({ preventScroll: true });
  if (x.l) { lang = x.l; draw(); return back(`[data-l="${x.l}"]`); }
  if (x.copy !== undefined) { const ok = await copy(x.copy), s = b.querySelector('em') || b, was = s.textContent; if (ok && was !== w.copied) { s.textContent = w.copied; setTimeout(() => { s.textContent = was; }, 1600); } return; }
  if (x.n && b.parentNode.dataset.k) { const k = b.parentNode.dataset.k, n = Math.max(0, Math.min(50, (cart.get(k) || 0) + +x.n)); n ? cart.set(k, n) : cart.delete(k); const y = scrollY; draw(); scrollTo({ top: y, behavior: 'instant' }); (page.querySelector(`[data-k="${k}"] [data-n="${x.n}"]`) || page.querySelector(`[data-k="${k}"] button`)).focus({ preventScroll: true }); const [g, i] = k.split('.'); return tell(`${n} × ${T(doc.g[g].i[i].n)}`); }
  if (b.id === 'see') { $('dlg').showModal(); return basket(); }
  if ('x' in x) return $('dlg').close();
  if ('again' in x) return load();
  if (x.r) { st.r = +x.r; st.i = st.o = ''; cal(); return back(`[data-r="${x.r}"]`); }
  if (x.m) { const [Y, M] = st.view.split('-').map(Number); st.view = iso(new Date(Y, M - 1 + +x.m, 1)).slice(0, 7); cal(); return page.querySelector(`[data-m="${x.m}"]:not(:disabled),[data-m]:not(:disabled)`)?.focus(); }
  if (x.d) { if (st.i && !st.o && x.d > st.i && x.d <= limit(doc.rooms[Math.min(st.r, doc.rooms.length - 1)])) st.o = x.d; else { st.i = x.d; st.o = ''; } cal(); page.querySelector(`[data-d="${x.d}"]`)?.focus({ preventScroll: true }); }
});
page.addEventListener('change', e => { if (e.target.id === 'ppl') { st.ppl = +e.target.value; cal(); $('ppl').focus({ preventScroll: true }); } });
page.addEventListener('input', e => { if (/^o-/.test(e.target.id)) basket(); });
page.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], d = e.target.dataset?.d; if (!k || !d) return; e.preventDefault(); let s = d;
  for (let n = 0; n < 62; n++) { s = plus(s, k); if (s < iso(new Date())) return; if (s.slice(0, 7) !== st.view) { st.view = s.slice(0, 7); cal(); } const t = page.querySelector(`[data-d="${s}"]`); if (t && !t.disabled) return t.focus(); } });
function basket() {
  const rows = [...cart].map(([k, n]) => { const [a, b] = k.split('.'), i = doc.g[a]?.i[b]; return i && `${n} × ${i.n.el ?? T(i.n)}, ${(i.p * n).toLocaleString('el-GR', { minimumFractionDigits: 2 })} €`; }).filter(Boolean), sum = [...cart].reduce((s, [k, n]) => { const [a, b] = k.split('.'); return s + (doc.g[a]?.i[b]?.p || 0) * n; }, 0), v = i => $(i).value.trim();
  $('o-w').innerHTML = ways([w.helloo, ...rows, `Σύνολο: ${sum.toLocaleString('el-GR', { minimumFractionDigits: 2 })} €`, v('o-n') && `Όνομα: ${v('o-n')}`, v('o-t') && `Ώρα ή τραπέζι: ${v('o-t')}`, v('o-s')].filter(Boolean).join('\n'));
}

const api = (globalThis.ME?.api || new URL('../api/', location.href).href).replace(/\/?$/, '/');
async function load() {
  // a message often sticks a full stop or a bracket to the end of a link
  const h = location.hash.slice(1).match(/^[\w-]*/)[0], q = location.search.slice(1).split('&')[0].toLowerCase().replace(/[.=]+$/, ''), l = (navigator.language || 'el').slice(0, 2); w = W[l] || W.en;
  // the link's own content counts only without an address: otherwise anyone could show their page at a customer's address
  if (!/^[a-z0-9-]{3,40}$/.test(q) && /^[zj][\w-]{8,}$/.test(h)) { doc = await DOC.unpack(h); if (!doc) return say(w.none, w.cut); mark = true; lang = first(doc); return draw(); }
  if (!/^[a-z0-9-]{3,40}$/.test(q)) return say(w.none);
  slug = q;
  try {
    const r = await fetch(api + 'page?s=' + slug, { signal: AbortSignal.timeout?.(12000) }), j = await r.json().catch(() => null);
    if (r.status === 410) return say(j?.name || w.gone, `${w.gone}. ${w.gone2}`);
    if (r.status === 404) return say(w.none);
    doc = r.ok && DOC.clean(j.doc); if (!doc) throw 0;
    // the server's word that a calendar could not be read is not part of the document
    doc.rooms?.forEach((x, k) => { x.stale = j.doc.rooms[k].stale; });
    mark = j.mark; by = j.by || ''; lang = first(doc); draw();
    navigator.sendBeacon?.(api + 'hit', JSON.stringify({ v: slug }));
  } catch { say(w.off, '', true); }
}
// on paper nothing can be tapped open: every part of the guide is printed, and closes again after
let shut = []; addEventListener('beforeprint', () => { shut = [...page.querySelectorAll('details:not([open])')]; shut.forEach(d => { d.open = true; }); }); addEventListener('afterprint', () => shut.forEach(d => { d.open = false; }));
if (/&embed\b/.test(location.search)) { document.body.classList.add('embed'); new ResizeObserver(tellSize).observe(page); }
if (location.search === '?preview') {
  addEventListener('message', e => { if (e.source !== parent || e.origin !== location.origin) return; const d = DOC.clean(e.data?.doc); if (!d) return; const fresh = !doc || doc.t !== d.t; doc = d; mark = true; if (e.data.lang) lang = e.data.lang; if (fresh || !doc.langs.includes(lang)) lang = doc.langs.includes(lang) ? lang : doc.langs[0]; const y = scrollY; draw(); scrollTo({ top: y, behavior: 'instant' }); });
  parent.postMessage({ katofli: 'ready' }, location.origin);
} else { addEventListener('hashchange', () => { if (/^#[zj][\w-]{8,}/.test(location.hash)) load(); }); load(); }
}
