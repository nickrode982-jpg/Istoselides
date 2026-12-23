// The builder for the three kinds of page. It edits one document, D, shows it live in the phone beside it (the real /p/ page) and publishes it.
// What is typed stays on this device until it is published. Every page and every draft has its own place there, so opening one never writes over another.
{
const root = document.getElementById('build'), t = root.dataset.t, prod = PRODUCTS[t], { store, call, server, eur, hit, order } = SITE, $ = s => root.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const NAMES = { el: 'Ελληνικά', en: 'Αγγλικά', de: 'Γερμανικά', fr: 'Γαλλικά' }, LOOKS = { thalassa: ['Θάλασσα', '#143f63', '#fff'], avli: ['Αυλή', '#2c4a34', '#fff'], melani: ['Μελάνι', '#15171b', '#f4c871'], touvlo: ['Τούβλο', '#a8361d', '#fff'], lemoni: ['Λεμόνι', '#ffd23f', '#15130a'] };
const AL = ['γλουτένη', 'καρκινοειδή', 'αυγά', 'ψάρι', 'αράπικα φιστίκια', 'σόγια', 'γάλα', 'ξηροί καρποί', 'σέλινο', 'μουστάρδα', 'σουσάμι', 'θειώδη', 'λούπινο', 'μαλάκια'];
const ROOMS = ['Δίκλινο|Double room|Doppelzimmer|Chambre double', 'Τρίκλινο|Triple room|Dreibettzimmer|Chambre triple', 'Τετράκλινο|Room for four|Vierbettzimmer|Chambre quadruple', 'Μονόκλινο|Single room|Einzelzimmer|Chambre simple', 'Στούντιο|Studio|Studio|Studio', 'Διαμέρισμα|Apartment|Apartment|Appartement', 'Μεζονέτα|Maisonette|Maisonette|Duplex', 'Βίλα|Villa|Villa|Villa', 'Σουίτα|Suite|Suite|Suite', 'Οικογενειακό|Family room|Familienzimmer|Chambre familiale', 'Όλο το σπίτι|The whole house|Das ganze Haus|Toute la maison'].map(l => { const [el, en, de, fr] = l.split('|'); return { el, en, de, fr }; });
const known = s => t === 'menu' ? DISHES.look(s) : ROOMS.find(r => DOC.plain(r.el) === DOC.plain(s.trim()));

const NEW = {
  menu: () => ({ t, n: '', look: 'thalassa', langs: ['el', 'en', 'de', 'fr'], p: '', wa: '', a: '', s: {}, h: {}, note: {}, order: false, g: [] }),
  guide: () => ({ t, n: '', look: 'avli', langs: ['el', 'en', 'de', 'fr'], p: '', wa: '', a: '', in: '15:00', out: '11:00', wifi: { s: '', p: '' }, sec: [], places: [], s: { el: 'Καλώς ήρθατε. Εδώ είναι ό,τι χρειάζεστε για τη διαμονή σας.', en: 'Welcome. Here is everything you need for your stay.', de: 'Willkommen. Hier finden Sie alles für Ihren Aufenthalt.', fr: 'Bienvenue. Voici tout ce qu’il vous faut pour votre séjour.' } }),
  cal: () => ({ t, n: '', look: 'thalassa', langs: ['el', 'en', 'de', 'fr'], p: '', wa: '', m: '', a: '', s: {}, note: {}, months: [0, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0], min: [1, 1, 2], rooms: [{ n: { ...ROOMS[0] }, max: 2, p: [60, 80, 110], closed: [], ical: '' }] }),
};
const fill = d => { const c = DOC.clean(d); return c && { ...NEW[t](), ...c }; };
let D, P, info = null, srv, dirty, clash = 0, open = new Set(), room = 0, month = '', busy = false, pasted = '', again = false;
// id: the page's address, or ~ and a number for a draft without one. This tab stays with its own; a new tab opens the last one used
const slot = id => `draft-${t}-${id}`, tab = v => { try { if (v) sessionStorage.setItem('kato-now-' + t, v); return sessionStorage.getItem('kato-now-' + t); } catch { return null; } };
let id = tab() || store.get('now-' + t) || '~' + Date.now();
const load = () => { const s = store.get(slot(id)), d = s?.doc && fill(s.doc), ok = d?.t === t; D = ok ? d : NEW[t](); P = (ok && s.page) || null; dirty = ok && !!s.dirty; clash = 0; tab(id); };
const save = () => { store.set('now-' + t, id); return store.set(slot(id), { doc: D, page: P, dirty }); };
let shut = null; // an edit link that did not open: said at the top, so nobody meets an empty form without a word
const go = to => { id = to; info = null; shut = null; open.clear(); again = false; load(); store.set('now-' + t, id); };
load();

// --- the form
const at = (p, v) => { const k = p.split('.'), last = k.pop(), o = k.reduce((o, x) => o[x] ??= {}, D); if (v === undefined) return o[last]; o[last] = v; };
const inp = (p, o = {}) => `<input class="in" data-p="${p}" value="${esc(at(p))}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.type ? ` type="${o.type}"` : ''}${o.mode ? ` inputmode="${o.mode}"` : ''} maxlength="${o.max || 120}"${o.label ? ` aria-label="${esc(o.label)}"` : ''} autocomplete="off">`;
const fld = (label, p, o = {}) => `<label class="fld">${label}${o.hint ? `<small>${o.hint}</small>` : ''}${o.area ? `<textarea data-p="${p}" maxlength="${o.max || 400}" rows="${o.area}">${esc(at(p))}</textarea>` : inp(p, o)}</label>`;
const others = () => D.langs.filter(l => l !== 'el');
// the same text in the other languages the owner chose
const more = (p, o = {}) => others().map(l => fld(`${o.what || ''} ${{ en: 'στα αγγλικά', de: 'στα γερμανικά', fr: 'στα γαλλικά' }[l]}`, `${p}.${l}`, o)).join('');
const fold = (id, label, html) => `<details class="fold" data-f="${id}"${open.has(id) ? ' open' : ''}><summary>${label}</summary><div>${html}</div></details>`;
const tick = (p, label) => `<label class="tick"><input type="checkbox" data-b="${p}"${at(p) ? ' checked' : ''}><span>${label}</span></label>`;
const tools = (list, i, n, what) => `<div class="mv"><button type="button" data-a="up" data-l="${list}" data-i="${i}" aria-label="Πιο πάνω: ${esc(what)}"${i ? '' : ' disabled'}>↑</button><button type="button" data-a="down" data-l="${list}" data-i="${i}" aria-label="Πιο κάτω: ${esc(what)}"${i < n - 1 ? '' : ' disabled'}>↓</button><button type="button" data-a="del" data-l="${list}" data-i="${i}" aria-label="Διαγραφή: ${esc(what)}">Διαγραφή</button></div>`;
const lacks = o => /[α-ω]/.test(DOC.plain(o?.el || '')) && others().some(l => !o[l]);

const PART = {
  menu: {
    base: () => fld('Πώς λέγεται το μαγαζί;', 'n', { ph: 'Ταβέρνα Το Κύμα', max: 60 }) + `<div class="two">${fld('Τηλέφωνο', 'p', { type: 'tel', ph: '22850 00000', max: 24 })}${fld('Διεύθυνση', 'a', { ph: 'Παραλία, Νάουσα Πάρου', max: 160 })}</div>`
      + fold('base', 'Μια φράση κάτω από το όνομα, ώρες, σημείωση', fld('Μια φράση', 's.el', { ph: 'Ψάρι από το καΐκι, κάθε μέρα' }) + more('s', { what: 'Φράση' }) + fld('Ώρες', 'h.el', { ph: 'Κάθε μέρα, 12:00 με 00:00' }) + more('h', { what: 'Ώρες' }) + fld('Σημείωση στο τέλος', 'note.el', { area: 2, ph: 'Τα κατεψυγμένα σημειώνονται με αστερίσκο.' }) + more('note', { what: 'Σημείωση', area: 2 })),
    body: () => (D.g.length ? '' : `<label class="fld">Έχετε τον κατάλογο γραμμένο κάπου; Επικολλήστε τον.<small>Μία γραμμή για κάθε πιάτο, με την τιμή στο τέλος. Οι κατηγορίες σε δική τους γραμμή, χωρίς τιμή. Αν τον έχετε μόνο σε χαρτί ή φωτογραφία, το Google Lens στο κινητό αντιγράφει το κείμενο για να το επικολλήσετε εδώ.</small><textarea id="paste" rows="9" placeholder="Ορεκτικά&#10;Τζατζίκι 4,50&#10;Σαγανάκι 6&#10;&#10;Ψάρια&#10;Γαύρος τηγανητός 8,50"></textarea></label><div class="acts"><button type="button" class="btn dark" data-a="paste">Φτιάξτε τον κατάλογο</button><button type="button" class="btn o" data-a="cat">Θα τα γράψω ένα ένα</button><button type="button" class="btn o" data-a="demo">Δείτε ένα παράδειγμα</button></div>`)
      + (again && D.g.length ? `<p class="hint" id="read" tabindex="-1">Διάβασα ${D.g.reduce((s, g) => s + g.i.length, 0)} πιάτα σε ${D.g.length} ${D.g.length === 1 ? 'κατηγορία' : 'κατηγορίες'}. ${(k => (k ? `${k === 1 ? 'Ένα έμεινε' : k + ' έμειναν'} χωρίς τιμή, συμπληρώστε ${k === 1 ? 'την' : 'τις'}.` : 'Ρίξτε μια ματιά στις τιμές.'))(D.g.flatMap(g => g.i).filter(i => i.p === null).length)}</p><button type="button" class="lnk" data-a="again">Κάτι διαβάστηκε λάθος; Διορθώστε το κείμενο και ξαναδοκιμάστε</button>` : '')
      + D.g.map((g, x) => `<div class="cat"><div class="row1">${inp(`g.${x}.n.el`, { ph: 'Κατηγορία, π.χ. Ορεκτικά', label: 'Όνομα κατηγορίας', max: 80 })}${tools('g', x, D.g.length, g.n.el || 'κατηγορία')}</div>${others().length ? fold(`g${x}`, lacks(g.n) ? 'Λείπει μετάφραση για την κατηγορία' : 'Η κατηγορία στις άλλες γλώσσες', more(`g.${x}.n`, { what: 'Κατηγορία', max: 80 })) : ''}
${g.i.map((i, y) => { const p = `g.${x}.i.${y}`; return `<div class="item"><div class="row2">${inp(p + '.n.el', { ph: 'Πιάτο', label: 'Όνομα πιάτου', max: 100 })}<input class="in" data-pr="${p}.p" value="${i.p === null || i.p === undefined ? '' : (i.p % 1 ? (+i.p).toFixed(2) : String(i.p)).replace('.', ',')}" inputmode="decimal" placeholder="€" aria-label="Τιμή" maxlength="7" autocomplete="off"></div>${fold(`i${x}.${y}`, `${i.out ? '<b>Τελείωσε.</b> ' : ''}${lacks(i.n) ? 'Λείπει μετάφραση' : others().length && i.n.en ? esc(i.n.en) : 'Περιγραφή, αλλεργιογόνα'}`, more(p + '.n', { what: 'Όνομα', max: 100 }) + fld('Περιγραφή', p + '.d.el', { ph: 'Με φρέσκια ντομάτα και δυόσμο', max: 220 }) + (i.d?.el ? more(p + '.d', { what: 'Περιγραφή', max: 220 }) : '') + `<fieldset class="al"><legend>Αλλεργιογόνα</legend>${AL.map((a, k) => `<label class="chip"><input type="checkbox" data-al="${p}" value="${k + 1}"${i.al?.includes(k + 1) ? ' checked' : ''}><span>${a}</span></label>`).join('')}</fieldset><div class="acts">${tick(p + '.out', 'Τελείωσε για σήμερα')}${tick(p + '.kg', 'Τιμή με το κιλό')}</div>` + tools(`g.${x}.i`, y, g.i.length, i.n.el || 'πιάτο'))}</div>`; }).join('')}
<button type="button" class="plus" data-a="dish" data-i="${x}">+ Πιάτο</button></div>`).join('') + (D.g.length ? `<button type="button" class="plus big" data-a="cat">+ Κατηγορία</button>` : ''),
    extra: () => `<h3>Παραγγελίες με μήνυμα</h3>${tick('order', 'Ο πελάτης διαλέγει πιάτα και σας στέλνει έτοιμη την παραγγελία')}${D.order ? fld('Κινητό με WhatsApp', 'wa', { type: 'tel', ph: '690 000 0000', max: 24, hint: 'Εκεί έρχονται οι παραγγελίες. Αν μείνει κενό, ο πελάτης σάς καλεί.' }) : ''}`,
  },
  guide: {
    base: () => fld('Πώς λέγεται το κατάλυμα;', 'n', { ph: 'Σπίτι στη Χώρα', max: 60 }) + `<div class="two">${fld('Τηλέφωνό σας', 'p', { type: 'tel', ph: '690 000 0000', max: 24 })}${fld('WhatsApp', 'wa', { type: 'tel', ph: '690 000 0000', max: 24 })}</div>` + fld('Διεύθυνση ή περιοχή', 'a', { ph: 'Χώρα, Φολέγανδρος', max: 160, hint: 'Βοηθά τον χάρτη να βρίσκει τα μέρη που προτείνετε.' })
      + `<div class="two">${fld('Όνομα Wi-Fi', 'wifi.s', { max: 64 })}${fld('Κωδικός Wi-Fi', 'wifi.p', { max: 64 })}</div><div class="two">${fld('Άφιξη από', 'in', { type: 'time' })}${fld('Αναχώρηση έως', 'out', { type: 'time' })}</div>` + fold('base', 'Το καλωσόρισμα', fld('Καλωσόρισμα', 's.el', { max: 200 }) + more('s', { what: 'Καλωσόρισμα', max: 200 })),
    body: () => `<p class="hint">Πατήστε όσες φράσεις ισχύουν στο δικό σας κατάλυμα. Είναι ήδη μεταφρασμένες.</p>` + Object.entries(PHRASES.S).map(([k, S]) => { const s = D.sec.find(x => x.k === k), n = s?.ph.length || 0; return fold('s' + k, `${S[0]}${n ? ` <b>${n}</b>` : ''}`, Object.entries(PHRASES.P).filter(([, v]) => v[0] === k).map(([id, v]) => { const on = s?.ph.find(p => p[0] === id); return `<div class="ph1"><label class="tick"><input type="checkbox" data-ph="${id}" data-k="${k}"${on ? ' checked' : ''}><span>${esc(v[2].replace('{x}', '…'))}</span></label>${on && v[1] ? `<input class="in" data-px="${id}" data-k="${k}" value="${esc(on[1])}" placeholder="${esc(v[1])}" aria-label="${esc(v[1])}" maxlength="120">` : ''}</div>`; }).join('') + `<label class="fld">Κάτι δικό σας<textarea data-sx="${k}" data-g="el" rows="2" maxlength="900">${esc(s?.x?.el)}</textarea></label>${others().map(l => `<label class="fld">Το ίδιο ${{ en: 'στα αγγλικά', de: 'στα γερμανικά', fr: 'στα γαλλικά' }[l]}<textarea data-sx="${k}" data-g="${l}" rows="2" maxlength="900">${esc(s?.x?.[l])}</textarea></label>`).join('')}`); }).join(''),
    extra: () => `<h3>Μέρη που προτείνετε</h3><p class="hint">Εκεί που στέλνετε τους φίλους σας. Οι οδηγίες στον χάρτη μπαίνουν μόνες τους.</p>${D.places.map((p, x) => `<div class="item"><div class="row2">${inp(`places.${x}.n`, { ph: 'Όνομα, π.χ. Παραλία Αγκάλη', label: 'Όνομα μέρους', max: 80 })}<select class="in" data-s="places.${x}.k" aria-label="Τι είναι">${Object.entries({ food: 'Φαγητό', beach: 'Παραλία', see: 'Αξίζει', shop: 'Ψώνια', health: 'Υγεία' }).map(([k, v]) => `<option value="${k}"${p.k === k ? ' selected' : ''}>${v}</option>`).join('')}</select></div>${fold('p' + x, 'Γιατί το προτείνετε', fld('Στα ελληνικά', `places.${x}.x.el`, { max: 240 }) + more(`places.${x}.x`, { max: 240 }) + tools('places', x, D.places.length, p.n || 'μέρος'))}</div>`).join('')}<button type="button" class="plus big" data-a="place">+ Μέρος</button>`,
  },
  cal: {
    base: () => fld('Πώς λέγεται το κατάλυμα;', 'n', { ph: 'Βίλα Μελτέμι', max: 60 }) + `<h3>Πού έρχονται τα αιτήματα;</h3><div class="two">${fld('Κινητό με WhatsApp', 'wa', { type: 'tel', ph: '690 000 0000', max: 24 })}${fld('Email', 'm', { type: 'email', max: 120 })}</div>${fld('Τηλέφωνο για κλήση', 'p', { type: 'tel', max: 24 })}`,
    body: () => D.rooms.map((r, x) => `<div class="cat"><div class="row1">${inp(`rooms.${x}.n.el`, { ph: 'π.χ. Δίκλινο', label: 'Όνομα δωματίου', max: 60 })}${tools('rooms', x, D.rooms.length, r.n.el || 'δωμάτιο')}</div>${others().length ? fold(`r${x}`, lacks(r.n) ? 'Λείπει μετάφραση' : esc(r.n.en || 'Στις άλλες γλώσσες'), more(`rooms.${x}.n`, { what: 'Όνομα', max: 60 })) : ''}<div class="four"><label class="fld">Άτομα<input class="in" type="number" min="1" max="30" data-n="rooms.${x}.max" value="${r.max}"></label>${['Χαμηλή', 'Μέση', 'Υψηλή'].map((s, k) => `<label class="fld">${s}, € το βράδυ<input class="in" type="text" min="0" max="9999" inputmode="numeric" maxlength="8" autocomplete="off" data-n="rooms.${x}.p.${k}" value="${r.p[k] || ''}"></label>`).join('')}</div>${fold(`ic${x}`, r.ical ? 'Συνδεδεμένο με άλλο ημερολόγιο' : 'Σύνδεση με Booking.com ή Airbnb', fld('Σύνδεσμος ημερολογίου (iCal)', `rooms.${x}.ical`, { max: 500, ph: 'https://admin.booking.com/…', hint: 'Στο Booking.com: Τιμές και διαθεσιμότητα, Συγχρονισμός ημερολογίων. Στο Airbnb: Ημερολόγιο, Διαθεσιμότητα, Σύνδεση ημερολογίων. Οι κλεισμένες νύχτες περνούν εδώ μέσα σε λίγη ώρα. Δουλεύει μετά τη δημοσίευση.' }))}</div>`).join('') + `<button type="button" class="plus big" data-a="room">+ Δωμάτιο</button>`,
    extra: () => { const r = D.rooms[room = Math.max(0, Math.min(room, D.rooms.length - 1))], now = new Date(), first = now.toLocaleDateString('sv-SE').slice(0, 7); month ||= first; const [Y, M] = month.split('-').map(Number), S = ['Χαμηλή', 'Μέση', 'Υψηλή'];
      return `<h3>Εποχές</h3><p class="hint">Πατήστε έναν μήνα για να αλλάξει εποχή.</p><div class="months">${D.months.map((s, k) => `<button type="button" class="s${s}" data-a="season" data-i="${k}"><b>${new Date(2024, k, 1).toLocaleDateString('el-GR', { month: 'short' })}</b>${S[s]}</button>`).join('')}</div><div class="four three">${S.map((s, k) => `<label class="fld">Ελάχιστα βράδια, ${s.toLowerCase()}<input class="in" type="number" min="1" max="30" data-n="min.${k}" value="${D.min[k]}"></label>`).join('')}</div>`
        + (r ? `<h3>Κλειστές νύχτες</h3><p class="hint">Πατήστε μια νύχτα για να κλείσει ή να ανοίξει.</p>${D.rooms.length > 1 ? `<div class="chips">${D.rooms.map((x, k) => `<button type="button" class="pill" data-a="room-pick" data-i="${k}" aria-pressed="${k === room}">${esc(x.n.el || 'Δωμάτιο')}</button>`).join('')}</div>` : ''}<div class="mhead"><button type="button" class="pill" data-a="m" data-i="-1" aria-label="Προηγούμενος μήνας"${month <= first ? ' disabled' : ''}>‹</button><b>${new Date(Y, M - 1, 1).toLocaleDateString('el-GR', { month: 'long', year: 'numeric' })}</b><button type="button" class="pill" data-a="m" data-i="1" aria-label="Επόμενος μήνας">›</button></div><div class="days">${['Δε', 'Τρ', 'Τε', 'Πε', 'Πα', 'Σα', 'Κυ'].map(d => `<i>${d}</i>`).join('')}${'<i></i>'.repeat((new Date(Y, M - 1, 1).getDay() + 6) % 7)}${Array.from({ length: new Date(Y, M, 0).getDate() }, (_, k) => { const d = `${month}-${String(k + 1).padStart(2, '0')}`, x = r.closed.includes(d); return `<button type="button" data-a="night" data-d="${d}" aria-pressed="${x}" aria-label="${k + 1}, ${x ? 'κλειστή' : 'ανοιχτή'}">${k + 1}</button>`; }).join('')}</div>` : '')
        + fold('note', 'Όροι ή σημείωση κάτω από το ημερολόγιο', fld('Σημείωση', 'note.el', { area: 3 }) + more('note', { what: 'Σημείωση', area: 3 })); },
  },
}[t];

const looks = () => `<div class="looks" role="group" aria-label="Εμφάνιση">${Object.entries(LOOKS).map(([k, [n, bg, fg]]) => `<button type="button" data-a="look" data-i="${k}" aria-pressed="${D.look === k}" style="background:${bg};color:${fg}">${n}</button>`).join('')}</div><fieldset class="al"><legend>Γλώσσες</legend>${DOC.LANGS.map(l => `<label class="chip"><input type="checkbox" data-lang="${l}"${D.langs.includes(l) ? ' checked' : ''}${l === 'el' ? ' disabled' : ''}><span>${NAMES[l]}</span></label>`).join('')}</fieldset>`;
root.innerHTML = `<div class="form"><div id="mine"></div><section><h2>${{ menu: 'Το μαγαζί', guide: 'Το κατάλυμα', cal: 'Το κατάλυμα' }[t]}</h2><div id="b-base"></div></section><section><h2>${{ menu: 'Τα πιάτα', guide: 'Τι πρέπει να ξέρει ο επισκέπτης', cal: 'Δωμάτια και τιμές' }[t]}</h2><div id="b-body" tabindex="-1"></div><div id="b-extra"></div></section><section><h2>Η εμφάνιση</h2><div id="b-look"></div></section><section id="dimosieysi"><h2>Έτοιμο;</h2><div id="b-pub"></div></section></div><div class="pv" id="pv"><div class="ph"><iframe src="../p/?preview" title="Προεπισκόπηση, όπως φαίνεται στο κινητό"></iframe></div><button type="button" class="btn dark back" data-a="hide">Πίσω στη φόρμα</button></div><div class="bbar"><button type="button" class="btn o" data-a="show">Δείτε το</button><a class="btn" href="#dimosieysi">Δημοσίευση</a></div>`;
// what had the focus has it again after its part is drawn anew, or a keyboard would start from the top of the page every time
const same = e => e.id ? '#' + e.id : e.localName === 'summary' ? `[data-f="${e.parentNode.dataset.f}"] > summary` : [...e.attributes].filter(a => a.name.startsWith('data-') || a.name === 'value' && e.type === 'checkbox').map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
// a field that is taken away with a change it had not told yet tells it then, when its dish may be gone; what was typed is already kept
let drawing = false; const anew = (box, html) => { const x = document.activeElement, was = box.contains(x) && same(x), from = x?.selectionStart, to = x?.selectionEnd; drawing = true; box.innerHTML = html; drawing = false; const f = was && box.querySelector(was); if (f) { f.focus({ preventScroll: true }); try { f.setSelectionRange(from, to); } catch {} } };
// a number that cannot be read stays as it was typed, with its words, until it is put right, wherever its dish or room moves to
const bad = new WeakMap(), spot = x => { const k = (x.dataset.pr || x.dataset.n).split('.'), last = k.pop(); return [at(k.join('.')), last]; };
const unread = box => box.querySelectorAll('[data-pr],[data-n]').forEach(x => { const [o, k] = spot(x), v = bad.get(o)?.[k]; if (v !== undefined) { x.value = v; wrong(x, NUM[x.dataset.pr ? 'pr' : 'n'], false); } });
const frame = $('iframe'), part = k => { const box = $('#b-' + k); anew(box, k === 'look' ? looks() : k === 'pub' ? pub() : PART[k]()); k === 'pub' ? warn() : unread(box); }, all = () => ['base', 'body', 'extra', 'look', 'pub'].forEach(part);
let ready = false, timer; const show = () => { if (ready) frame.contentWindow.postMessage({ doc: D }, location.origin); };
addEventListener('message', e => { if (e.source === frame.contentWindow && e.origin === location.origin && e.data?.katofli === 'ready') { ready = true; show(); } });
// after every change: remember it on this device, show it, and say if it is not published yet
const keep = () => { const was = dirty; dirty = !!P; if (!save()) note('Ο browser δεν αποθηκεύει εδώ. Μην κλείσετε τη σελίδα πριν δημοσιεύσετε.'); if (dirty !== was) part('pub'); else warn(); clearTimeout(timer); timer = setTimeout(show, 90); };
// what is wrong is said in words next to its field, and heard with it
const right = x => { if (x.dataset.pr || x.dataset.n) { const [o, k] = spot(x); delete bad.get(o)?.[k]; } x.removeAttribute('aria-invalid'); if (x.getAttribute('aria-describedby') === 'err') { x.removeAttribute('aria-describedby'); $('#err')?.remove(); } };
const wrong = (x, text, go = true) => { $('[aria-describedby=err]')?.removeAttribute('aria-describedby'); $('#err')?.remove(); x.closest('details')?.setAttribute('open', ''); x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', 'err');
  (x.closest('.two,.four,.row1,.row2') || x.closest('.fld') || x).insertAdjacentHTML('afterend', `<small class="wrong" id="err">${esc(text)}</small>`); if (go) { note(''); x.focus(); } };
const NUM = { pr: 'Μια τιμή δεν διαβάζεται. Γράψτε την έτσι: 8,50', n: 'Ένα νούμερο δεν διαβάζεται. Γράψτε το ολόκληρο, χωρίς δεκαδικά: 120' };
const note = s => { const m = $('#b-msg'); if (m) m.textContent = s; };

// --- publishing
const link = () => new URL('../p/?' + P.slug, location.href).href, editLink = () => `${location.href.split(/[?#]/)[0]}#e=${P.slug}.${P.key}`, dt = s => new Date(s + 'T12:00').toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' });
const price = `${eur(prod.price)} ${prod.years === 1 ? 'για έναν χρόνο' : `μία φορά, για ${prod.years} χρόνια`}`;
const what = { menu: 'ο κατάλογος', guide: 'ο οδηγός', cal: 'το ημερολόγιο' }[t];
const qrBox = u => `<div class="qr">${SITE.svg(u)}<div><button type="button" class="btn o" data-a="png">Κατεβάστε το QR</button><a class="btn o" href="../ektyposi/#${new URLSearchParams({ k: t === 'guide' ? 'wifi' : t === 'menu' ? 'menu' : 'direct', n: D.n, u, ...(t === 'guide' && { s: D.wifi.s, p: D.wifi.p }) })}">Τυπώστε το σε κάρτα</a></div></div>`;
// where the link goes next: a page nobody opens is not worth paying for
const HELLO = { el: ['Ελληνικά', 'Γεια σας! Εδώ είναι όλα τα χρήσιμα για τη διαμονή σας:'], en: ['English', 'Hello! Here is everything useful for your stay:'], de: ['Deutsch', 'Hallo! Hier finden Sie alles Nützliche für Ihren Aufenthalt:'], fr: ['Français', 'Bonjour ! Voici toutes les informations utiles pour votre séjour :'] };
const hello = l => `${HELLO[l][1]}\n${link()}\n${D.n}`;
const next = () => t === 'cal' ? '' : `<div class="keepit"><h3>Και τώρα;</h3>${t === 'menu' ? '<ul class="next"><li>Τυπώστε το QR για κάθε τραπέζι και ένα για την είσοδο.</li><li>Βάλτε τον σύνδεσμο στο προφίλ σας στο Google, εκεί που ζητά το μενού.</li><li>Βάλτε τον και στο Instagram, στο βιογραφικό σας.</li></ul>' : `<p>Στείλτε τον στους επισκέπτες μια μέρα πριν φτάσουν. Το μήνυμα είναι έτοιμο, στη γλώσσα τους:</p><div class="acts">${D.langs.map(l => `<button type="button" class="btn o" data-a="hello" data-i="${l}" lang="${l}">${HELLO[l][0]}</button>`).join('')}</div>`}</div>`;
// what a guest would miss, said where the owner is about to publish
const gaps = () => {
  if (t === 'guide') { const e = D.sec.flatMap(s => s.ph).filter(([id, v]) => PHRASES.P[id]?.[1] && !v.trim()).length; const own = [...D.sec, ...D.places].filter(o => lacks(o.x)).length, gr = others().length ? D.sec.flatMap(s => s.ph).filter(([id, v]) => PHRASES.P[id]?.[1] && /[α-ω]/.test(DOC.plain(v))).length : 0;
    return (D.wifi.p && !D.wifi.s.trim() ? 'Λείπει το όνομα του δικτύου, γι’ αυτό ο κωδικός του Wi-Fi δεν φαίνεται. ' : '') + (own ? `${own === 1 ? 'Ένα δικό σας κείμενο δεν έχει' : `${own} δικά σας κείμενα δεν έχουν`} μετάφραση. Οι ξένοι θα ${own === 1 ? 'το' : 'τα'} δουν στα ελληνικά. ` : '') + (e ? `${e === 1 ? 'Μία φράση θέλει' : `${e} φράσεις θέλουν`} ακόμα συμπλήρωση (κωδικός, ώρες ή σημείο). Μέχρι τότε δεν φαίνεται στον επισκέπτη.`.replace('φαίνεται', e === 1 ? 'φαίνεται' : 'φαίνονται') : '') + (gr ? `${gr === 1 ? 'Σε μία φράση συμπληρώσατε' : `Σε ${gr} φράσεις συμπληρώσατε`} ελληνικά. Γράψτε το και στα αγγλικά, π.χ. «κάτω από τον νεροχύτη / under the sink». ` : ''); }
  if (t !== 'menu' || !others().length) return '';
  const n = D.g.flatMap(g => [g.n, ...g.i.map(i => i.n)]).filter(lacks).length, k = D.g.flatMap(g => g.i).filter(i => lacks(i.d)).length, only = k ? ` ${k === 1 ? 'Μία περιγραφή είναι' : `${k} περιγραφές είναι`} μόνο στα ελληνικά.` : ''; return (n ? `${n === 1 ? 'Λείπει μετάφραση σε ένα όνομα' : `Λείπουν μεταφράσεις σε ${n} ονόματα`}. Οι ξένοι θα ${n === 1 ? 'το' : 'τα'} δουν στα ελληνικά, ώσπου να συμπληρώσετε την κάθε γλώσσα πιο πάνω.` : '') + only;
};
const warn = () => { const g = $('#gaps'), s = gaps(); if (g && g.textContent !== s) g.textContent = s; const b = $('.bbar a'); b.textContent = srv === null ? 'Ο σύνδεσμος' : !P ? 'Δημοσίευση' : dirty || clash ? 'Ανεβάστε το' : t === 'cal' ? 'Ο κώδικας' : 'Το QR σας'; $('#dimosieysi h2').textContent = P ? 'Η σελίδα σας' : 'Έτοιμο;'; };
function pub() {
  const msg = '<p class="gaps" id="gaps"></p><p class="msg" id="b-msg" role="status"></p>', long = `<button type="button" class="lnk" data-a="long">Προτιμάτε δωρεάν για πάντα; Πάρτε έναν μεγάλο σύνδεσμο με όλη τη σελίδα μέσα.</button>`;
  if (srv === undefined) return `<p class="hint">Μια στιγμή…</p>${msg}`;
  if (srv === false) return `<p class="hint">Δεν υπάρχει σύνδεση αυτή τη στιγμή. Ό,τι γράφετε μένει εδώ, στη συσκευή σας.</p><div class="acts"><button type="button" class="btn" data-a="retry">Δοκιμάστε ξανά</button></div>${msg}`;
  const drop = !P && store.get(slot(id)) ? '<button type="button" class="lnk" data-a="remove">Διαγραφή του πρόχειρου</button>' : '';
  if (!srv) return `<p class="hint">Πάρτε τώρα έναν σύνδεσμο που δουλεύει, με όλη τη σελίδα μέσα του. Για δική σας σύντομη διεύθυνση, που αλλάζει χωρίς να ξανατυπώνετε το QR, στείλτε μου μήνυμα: ${price}.</p><div class="acts"><button type="button" class="btn" data-a="long">Πάρτε τον σύνδεσμο</button><button type="button" class="btn o" data-a="order">Θέλω σύντομη διεύθυνση</button></div><div id="long"></div>${msg}${drop}`;
  if (!P) return `<p class="hint">Σε ένα λεπτό ${what} έχει δική του διεύθυνση και ${t === 'cal' ? 'μια γραμμή κώδικα για τη σελίδα που ήδη έχετε' : 'QR'}. ${TRIAL} μέρες δωρεάν, χωρίς κάρτα. Αν το κρατήσετε, ${price}.</p><div class="acts"><button type="button" class="btn" data-a="publish"${busy ? ' disabled' : ''}>Δημοσίευση</button></div>${msg}${long}<div id="long"></div><button type="button" class="lnk" data-a="nokey">Έχω ήδη σελίδα, αλλά έχασα το κλειδί της</button>${drop}`;
  const views = Object.entries(info?.views || {}).filter(([d]) => d > new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)).reduce((s, [, n]) => s + n, 0);
  const until = info?.until || P.until, over = until < new Date().toISOString().slice(0, 10), keep = `<div class="keepit"><h3>${over ? `${info?.paid ? 'Ο χρόνος' : 'Η δοκιμή'} τελείωσε στις ${dt(until)}` : `${info?.paid ? 'Πληρωμένο' : 'Δοκιμή'} έως ${dt(until)}`}</h3>${over ? `<p>Οι πελάτες σας δεν βλέπουν τη σελίδα τώρα. Εδώ είναι όλη, όπως την αφήσατε. Μόλις την κρατήσετε (${price}), ανοίγει ξανά στην ίδια διεύθυνση και με το ίδιο QR.</p>` : info?.paid ? `<p>Δεν ανανεώνεται μόνο του. Όποτε θέλετε το συνεχίζετε και ο χρόνος προστίθεται στο τέλος.</p>` : `<p>Μετά σταματά να φαίνεται και σας περιμένει εδώ για τρεις μήνες. Για να το κρατήσετε: ${price}. Φεύγει και η υπογραφή «Φτιαγμένο στο Κατώφλι».</p>`}<div class="acts">${srv.card ? `<button type="button" class="btn${info?.paid && !over ? ' o' : ''}" data-a="pay">${info?.paid ? 'Συνέχεια' : 'Πληρωμή με κάρτα'}, ${eur(prod.price)}</button>` : ''}<button type="button" class="btn${srv.card || (info?.paid && !over) ? ' o' : ''}" data-a="order">Πληρωμή με κατάθεση ή IRIS</button></div>${srv.card === 'test' ? '<p class="hint">Δοκιμαστική λειτουργία πληρωμών: δεν χρεώνεται κανείς.</p>' : ''}${fold('code', 'Έχω κωδικό από συνεργάτη', `<div class="row2"><input class="in" id="pcode" aria-label="Κωδικός" maxlength="20" autocapitalize="none" autocomplete="off"><button type="button" class="btn dark" data-a="code">Χρήση</button></div>`)}${srv.mail && until > new Date().toISOString().slice(0, 10) ? fold('mail', info?.mail ? `Υπενθύμιση στο ${esc(info.mail)}` : 'Θέλω υπενθύμιση πριν τελειώσει', `<p class="hint">Ένα email κάθε φορά που πλησιάζει το τέλος και τίποτε άλλο. Για να το σταματήσετε, σβήστε το από εδώ.</p><input class="in" id="pmail" type="email" aria-label="Το email σας" maxlength="120" autocomplete="email" value="${esc(info?.mail || '')}"><div class="acts"><button type="button" class="btn dark" data-a="mail">Αποθήκευση</button></div>`) : ''}</div>`;
  return `<p class="live"><a href="${esc(link())}" target="_blank" rel="noopener">${esc(link().replace(/^https?:\/\//, ''))}</a></p>${clash ? `<p class="gaps">Η σελίδα άλλαξε από άλλη συσκευή ή άλλο παράθυρο, και εδώ έχετε δικές σας αλλαγές. Ποια να μείνουν;</p>` : ''}<div class="acts">${clash ? '<button type="button" class="btn" data-a="ours">Αυτά που βλέπω εδώ</button><button type="button" class="btn o" data-a="theirs">Αυτά που έχουν ανέβει</button>' : dirty ? `<button type="button" class="btn" data-a="publish"${busy ? ' disabled' : ''}>Ανεβάστε τις αλλαγές</button>` : ''}<button type="button" class="btn o" data-a="copy">Αντιγραφή συνδέσμου</button></div>${msg}${info?.views ? `<p class="hint">${views === 1 ? 'Άνοιξε 1 φορά' : `Άνοιξε ${views.toLocaleString('el-GR')} φορές`} τις τελευταίες 30 μέρες.</p>` : ''}${t === 'cal' ? `<div id="feeds">${fed[P.slug] || ''}</div>` : ''}${over ? keep : ''}
${t === 'cal' ? `<label class="fld">Για τη σελίδα που ήδη έχετε<small>Αυτή η γραμμή μπαίνει εκεί που θέλετε να φαίνεται το ημερολόγιο. Σε WordPress: μπλοκ «Προσαρμοσμένη HTML». Αν δεν το κάνετε εσείς, στείλτε τη σε όποιον σας έφτιαξε τη σελίδα.</small><textarea readonly rows="4" id="code">${esc(`<script src="${new URL('embed.js', location.href).href}" data-page="${P.slug}" async></` + 'script>')}</textarea></label><div class="acts"><button type="button" class="btn" data-a="copycode">Αντιγραφή κώδικα</button></div>` : ''}
${qrBox(link())}${over ? '' : next()}
${over ? '' : keep}
${shut?.s === 401 && shut.slug === P.slug ? '' : `<div class="keyit"><h3>Κρατήστε το κλειδί σας</h3><p>Με αυτόν τον σύνδεσμο ανοίγετε ξανά και αλλάζετε τη σελίδα, από όποια συσκευή θέλετε. Μην τον δώσετε σε πελάτες.</p><div class="acts"><button type="button" class="btn o" data-a="key">Αντιγραφή</button><a class="btn o" href="mailto:?subject=${encodeURIComponent('Το κλειδί για: ' + D.n)}&body=${encodeURIComponent(editLink())}">Στείλτε τον στο email σας</a></div></div>`}<button type="button" class="lnk" data-a="remove">Διαγραφή της σελίδας</button>`;
}
// this device's drafts without an address, newest first
const drafts = () => { try { return Object.keys(localStorage).filter(k => k.startsWith('kato-' + slot('~'))).map(k => k.slice(('kato-' + slot('')).length)).sort().reverse().map(d => ({ slug: d, n: `Πρόχειρο: ${store.get(slot(d))?.doc?.n || 'χωρίς όνομα'}` })); } catch { return []; } };
const mine = () => { const l = [...store.get('pages', []).filter(p => p.t === t), ...drafts()], here = l.some(p => p.slug === id); anew($('#mine'), (shut ? `<div class="keyit shut" role="alert"><h3>Η σελίδα σας δεν άνοιξε</h3><p>${shut.s === 404 ? 'Έχει διαγραφεί, ή ο σύνδεσμος δεν αντιγράφηκε ολόκληρος. Οι δοκιμές σβήνονται τρεις μήνες αφού τελειώσουν.' : shut.s === 401 ? 'Το κλειδί δεν ισχύει πια. Η σελίδα σας δεν χάθηκε. Ζητήστε μου καινούργιο κλειδί.' : shut.s === 'cut' ? 'Ο σύνδεσμος δεν αντιγράφηκε ολόκληρος. Αντιγράψτε τον ξανά, ως το τέλος του, ή ζητήστε μου καινούργιο κλειδί.' : shut.s === 200 ? 'Αυτός ο σύνδεσμος είναι για άλλο προϊόν από αυτό που ανοίξατε.' : 'Δεν ήρθε απάντηση. Η σελίδα σας δεν χάθηκε.'}</p><div class="acts">${shut.s === 401 || shut.s === 'cut' ? '<button type="button" class="btn dark" data-a="nokey">Καινούργιο κλειδί</button>' : shut.s === 404 || shut.s === 200 ? '' : '<button type="button" class="btn dark" data-a="reload">Δοκιμάστε ξανά</button>'}</div></div>` : '') + (l.length ? `<div class="mine">${l.length > 1 || !here ? `<select class="in" id="which" aria-label="Οι σελίδες σας">${here ? '' : '<option value="">Νέα σελίδα</option>'}${l.map(p => `<option value="${esc(p.slug)}"${p.slug === id ? ' selected' : ''}>${esc(p.n)}</option>`).join('')}</select>` : ''}${here ? '<button type="button" class="btn o" data-a="fresh">Νέα σελίδα</button>' : ''}</div>` : '')); };
const remember = () => store.set('pages', [{ slug: P.slug, key: P.key, t, n: D.n }, ...store.get('pages', []).filter(p => p.slug !== P.slug)].slice(0, 100));
const redraw = () => { all(); mine(); show(); };
const WHY = { 400: 'Η σελίδα δεν πέρασε, ίσως είναι πολύ μεγάλη. Γράψτε μου να το δούμε.', 0: 'Δεν υπάρχει σύνδεση. Ό,τι γράψατε έμεινε εδώ· δοκιμάστε ξανά.', 401: 'Το κλειδί δεν ισχύει πια. Γράψτε μου να σας βγάλω καινούργιο.', 404: 'Αυτή η σελίδα δεν υπάρχει πια.', 409: 'Ανοίγει ήδη μια πληρωμή. Δοκιμάστε ξανά σε λίγο.', 429: 'Πολλές προσπάθειες μαζί. Περιμένετε ένα λεπτό.' }, why = r => WHY[r.status] || 'Κάτι δεν πήγε καλά. Δοκιμάστε ξανά ή γράψτε μου.';
const unpublish = () => { store.set('pages', store.get('pages', []).filter(p => p.slug !== P.slug)); const doc = D; store.set(slot(id), null); go('~' + Date.now()); D = doc; save(); redraw(); };
const refresh = async () => { if (!P || !srv) return; const p = P, r = await call(`page?s=${p.slug}&k`, { key: p.key }); if (P !== p || busy) return;
  // gone from the server: what was written stays as a draft, and nothing here speaks of an address any more
  if (r.status === 404) { unpublish(); return note('Η σελίδα έχει διαγραφεί. Ό,τι γράψατε έμεινε εδώ, και μπορείτε να τη δημοσιεύσετε ξανά.'); }
  if (r.status === 401) { shut = { s: 401, slug: p.slug }; mine(); return part('pub'); }
  if (!r.ok) return note(why(r)); info = r.data; if (dirty) { if (r.data.rev !== P.rev) clash = 1; part('pub'); warn(); } else { D = fill(r.data.doc) || D; P.rev = r.data.rev; clash = 0; save(); redraw(); } feeds(); };
// what would not go up as it is written: said before anything is sent, next to its field where there is one
const lost = () => {
  const red = $('[data-n][aria-invalid=true],[data-pr][aria-invalid=true]'); if (red) { wrong(red, NUM[red.dataset.pr ? 'pr' : 'n']); return true; }
  const said = $('[aria-describedby=err]'); if (said) right(said);
  const c = DOC.clean(D), far = t === 'cal' ? D.rooms.findIndex((r, k) => r.ical?.trim() && c.rooms[k] && !c.rooms[k].ical) : -1;
  if (far >= 0) { wrong($(`[data-p="rooms.${far}.ical"]`), `Ο σύνδεσμος ημερολογίου στο «${D.rooms[far].n.el || 'δωμάτιο'}» δεν είναι από Booking.com, Airbnb ή Vrbo. Διορθώστε τον ή σβήστε τον.`); return true; }
  if (D.m?.trim() && !c.m) { wrong($('[data-p=m]'), 'Το email δεν φαίνεται σωστό.'); return true; }
  const bare = t === 'cal' && D.rooms.length > 1 ? D.rooms.findIndex(r => !r.n.el?.trim()) : -1; if (bare >= 0) { wrong($(`[data-p="rooms.${bare}.n.el"]`), 'Ένα δωμάτιο δεν έχει όνομα.'); return true; }
  if (t === 'cal' && !c.wa && !c.m && !c.p) { wrong($('[data-p=wa]'), 'Γράψτε πού θα έρχονται τα αιτήματα: WhatsApp, email ή τηλέφωνο.'); return true; }
  if (t === 'menu' && D.order && !D.wa && !D.p) { wrong($('[data-p=wa]'), 'Γράψτε πού θα έρχονται οι παραγγελίες: WhatsApp ή τηλέφωνο.'); return true; }
  const over = { menu: () => D.g.length > c.g.length || D.g.some((g, k) => g.i.length > c.g[k].i.length), cal: () => D.rooms.length > c.rooms.length, guide: () => D.places.filter(p => p.n.trim()).length > c.places.length }[t]();
  return over ? `Δεν χωράνε όλα: ${{ menu: 'έως 40 κατηγορίες, με 300 πιάτα η καθεμία', cal: 'έως 12 δωμάτια', guide: 'έως 30 μέρη' }[t]}. Μοιράστε τα σε δύο σελίδες.` : '';
};

// while one of these waits for the server, no other page can be opened, so the answer lands on the page that asked
const alone = f => async () => { if (busy) return; busy = true; try { return await f(); } finally { busy = false; const b = $('#b-pub [data-a=publish]'); if (b) b.disabled = false; } };
// whether the calendars of Booking.com and Airbnb were read, as they are on the published page: the owner hears of a dead link before a double booking
let fed = {}; // what was read last, for when the box is drawn again
const feeds = async () => { if (t !== 'cal' || !P || !srv) return; const p = P, r = await call(`page?s=${p.slug}&feeds`, { key: p.key }), box = $('#feeds'); if (P !== p || !r.ok || !box) return;
  fed = { [p.slug]: r.data.feeds.map(f => { if (!f) return ''; const n = esc(f.name || 'δωμάτιο'); return f.bad ? `<p class="gaps">«${n}»: το ημερολόγιο του Booking.com ή του Airbnb δεν διαβάζεται. ${f.n ? 'Μένουν κλειστές όσες νύχτες είχαν διαβαστεί, αλλά οι καινούργιες κρατήσεις δεν φαίνονται.' : 'Οι κρατήσεις από εκεί δεν φαίνονται.'} Πάρτε ξανά τον σύνδεσμο και βάλτε τον στο δωμάτιο.</p>` : `<p class="hint">«${n}»: συνδεδεμένο. ${f.n === 1 ? 'Μία νύχτα είναι κλειστή' : f.n ? `${f.n} νύχτες είναι κλειστές` : 'Καμία νύχτα δεν είναι κλειστή'} από εκεί.</p>`; }).join('') }; box.innerHTML = fed[p.slug]; };
const act = {
  async publish() {
    if (!D.n.trim()) return wrong($('[data-p=n]'), 'Γράψτε πρώτα το όνομα.');
    const no = lost(); if (no) return no === true || note(no);
    // typing goes on while it uploads; only what was sent counts as published
    busy = true; part('pub'); note('Ανεβαίνει…'); const isNew = !P, sent = JSON.stringify(D), old = id;
    const r = isNew ? await call('new', { method: 'POST', body: { doc: D } }) : await call('page', { method: 'PUT', body: { slug: P.slug, doc: D, rev: P.rev || 0 }, key: P.key });
    busy = false; if (!r.ok) { if (r.status === 409) clash = 1; part('pub'); if (r.status !== 409) note(why(r)); if (document.activeElement === document.body) $('#b-pub :is([data-a=publish],[data-a=ours])')?.focus({ preventScroll: true }); return; }
    if (isNew) { shut = null; P = { slug: r.data.slug, key: r.data.key, until: r.data.until, rev: 0 }; info = { until: r.data.until, paid: false }; id = P.slug; tab(id); hit('publish-' + t); } else P.rev = r.data.rev;
    dirty = JSON.stringify(D) !== sent; clash = 0; save(); if (isNew) store.set(slot(old), null); remember(); part('pub'); mine(); note(dirty ? 'Ανέβηκε. Όσα γράψατε στο μεταξύ θέλουν ακόμα ένα πάτημα.' : isNew ? 'Ανέβηκε. Κρατήστε το κλειδί σας, πιο κάτω.' : r.data.live ? 'Οι αλλαγές ανέβηκαν. Σε ένα λεπτό τις βλέπουν όλοι.' : 'Οι αλλαγές ανέβηκαν. Θα φανούν μόλις ανοίξει ξανά η σελίδα.'); feeds();
    if (document.activeElement === document.body) $('.live a')?.focus({ preventScroll: true });
  },
  async ours() { const r = await alone(() => call(`page?s=${P.slug}&k`, { key: P.key }))(); if (!r) return; if (!r.ok) return note(why(r)); P.rev = r.data.rev; clash = 0; await act.publish(); },
  async theirs() { dirty = false; await refresh(); if (clash || !P) { dirty = true; return; } note('Εδώ βλέπετε τώρα ό,τι έχει ανέβει.'); },
  retry: b => { b.disabled = true; start(); },
  async pay() { if (dirty) await act.publish(); if (dirty) return; note('Ανοίγει η σελίδα πληρωμής…'); hit('pay'); const r = await call('pay', { method: 'POST', body: { slug: P.slug }, key: P.key }); if (r.data?.url) { location.href = r.data.url; return; } if (r.data?.paid) return refresh(); note(why(r)); },
  async code() { const c = $('#pcode').value.trim(); if (!c) return $('#pcode').focus(); const r = await alone(() => call('page', { method: 'POST', body: { slug: P.slug, code: c }, key: P.key }))(); if (!r) return; if (r.ok) { info = { ...info, paid: true, until: r.data.until, by: r.data.by }; hit('code'); part('pub'); note('Ο κωδικός ισχύει. Καλή δουλειά!'); } else if (r.status === 400) wrong($('#pcode'), 'Ο κωδικός δεν ισχύει, έχει χρησιμοποιηθεί ή είναι για άλλο προϊόν.'); else note(why(r)); },
  async mail() { const i = $('#pmail'), m = i.value.trim(); if (!i.checkValidity() || (!m && !info?.mail)) return wrong(i, 'Το email δεν φαίνεται σωστό.'); const r = await alone(() => call('page', { method: 'POST', body: { slug: P.slug, mail: m }, key: P.key }))(); if (!r) return; if (r.status === 400) return wrong(i, 'Το email δεν φαίνεται σωστό.'); if (!r.ok) return note(why(r)); info = { ...info, mail: r.data.mail }; part('pub'); $('[data-f=mail] summary')?.focus(); note(m ? 'Θα σας γράψω πριν τελειώσει ο χρόνος.' : 'Δεν θα σταλεί υπενθύμιση.'); },
  async remove() {
    if (busy) return;
    if (!P) { if (!confirm(`Να σβηστεί το πρόχειρο${D.n ? ` «${D.n}»` : ''} από αυτή τη συσκευή;`)) return; const gone = id; go(drafts().find(d => d.slug !== gone)?.slug || '~' + Date.now()); store.set(slot(gone), null); return redraw(); }
    if (!confirm(`Να διαγραφεί οριστικά η σελίδα «${D.n}»; Το QR της θα πάψει να δουλεύει.`)) return; const r = await alone(() => call('page', { method: 'DELETE', body: { slug: P.slug }, key: P.key }))(); if (!r) return; if (!r.ok && r.status !== 404) return note(why(r)); unpublish(); note('Διαγράφηκε. Ό,τι γράψατε έμεινε εδώ, στη συσκευή σας.'); },
  nokey: () => order({ title: 'Καινούργιο κλειδί', lead: 'Θα σας καλέσω πρώτα, για να μην το πάρει κάποιος άλλος. Μετά σας στέλνω καινούργιο και το παλιό σταματά να ισχύει.', kind: 'Καινούργιο κλειδί', text: `Καλησπέρα σας. Δεν έχω πια το κλειδί της σελίδας μου.\n\nΔιεύθυνση ή όνομα: ${shut?.slug ? new URL('../p/?' + shut.slug, location.href).href : ''}` }),
  reload: () => { const p = store.get('pages', []).find(p => p.slug === shut.slug); return p ? openPage(p.slug, p.key) : location.reload(); },
  order: () => order({ title: 'Πληρωμή με κατάθεση ή IRIS', lead: `${prod.name}, ${price}. Θα σας στείλω στοιχεία για κατάθεση ή IRIS και παραστατικό.`, kind: prod.name, text: `Καλησπέρα σας. Θέλω να κρατήσω: ${prod.name}, ${price}.\n\nΌνομα: ${D.n || ''}${P ? `\nΔιεύθυνση: ${link()}` : ''}\nΣτοιχεία για το παραστατικό (επωνυμία, ΑΦΜ): ` }),
  async long() { if (!D.n.trim()) return wrong($('[data-p=n]'), 'Γράψτε πρώτα το όνομα.'); const no = lost(); if (no) return no === true || note(no);
    // the address of the owner's Booking.com or Airbnb calendar is private, and nothing here could read it
    const doc = DOC.clean(D), linked = !!doc.rooms?.some(r => r.ical); doc.rooms?.forEach(r => { r.ical = ''; });
    const u = `${new URL('../p/', location.href).href}#${await DOC.pack(doc)}`; $('#long').innerHTML = `<div class="long"><textarea class="in" readonly rows="3" aria-label="Ο σύνδεσμος">${esc(u)}</textarea><div class="acts"><button type="button" class="btn o" data-a="copylong">Αντιγραφή</button><a class="btn o" href="${esc(u)}" target="_blank" rel="noopener">Άνοιγμα</a></div>${u.length < 1000 ? qrBox(u) : '<p class="hint">Είναι πολύ μεγάλος για QR που διαβάζεται εύκολα. Στείλτε τον με μήνυμα ή βάλτε τον στα social σας.</p>'}${linked ? '<p class="gaps">Σε αυτόν τον σύνδεσμο δεν φαίνονται οι κρατήσεις του Booking.com και του Airbnb. Χρειάζεται η δημοσίευση, ή να κλείνετε εσείς τις νύχτες και να βγάζετε νέο σύνδεσμο.</p>' : ''}<p class="hint">Κάθε αλλαγή βγάζει νέο σύνδεσμο, άρα και νέο QR. Κάτω μένει η υπογραφή «Φτιαγμένο στο Κατώφλι».</p></div>`; act.lastLong = u; },
  copylong: async b => { if (await SITE.copy(act.lastLong)) b.textContent = 'Αντιγράφηκε'; }, hello: async b => { if (await SITE.copy(hello(b.dataset.i))) b.textContent = 'Αντιγράφηκε'; }, copy: async b => { if (await SITE.copy(link())) b.textContent = 'Αντιγράφηκε'; }, key: async b => { if (await SITE.copy(editLink())) b.textContent = 'Αντιγράφηκε'; }, copycode: async b => { if (await SITE.copy($('#code').value)) b.textContent = 'Αντιγράφηκε'; },
  png: async b => SITE.save(`qr-${DOC.web(D.n) || 'katofli'}.png`, await SITE.png(b.closest('.qr').querySelector('svg').outerHTML)),
  show: () => { cover(true); $('.back').focus(); }, hide: () => { cover(false); $('[data-a=show]').focus(); },
  fresh: () => { if (busy) return; go('~' + Date.now()); redraw(); $('[data-p=n]').focus(); },
  look(b) { D.look = b.dataset.i; part('look'); $(`[data-i=${D.look}]`).focus(); keep(); },
  paste() { pasted = $('#paste').value; const g = DISHES.parse(pasted); if (!g.length) return wrong($('#paste'), 'Δεν βρήκα πιάτα. Μία γραμμή για κάθε πιάτο, με την τιμή στο τέλος.'); D.g = g; if (g.note && !D.note.el) { D.note = g.note; part('base'); } again = true; part('body'); part('look'); keep(); $('#read').focus(); },
  again() { if (!confirm('Θα σβηστούν τα πιάτα που βλέπετε και θα ξαναδιαβαστεί το κείμενο. Να συνεχίσω;')) return; D.g = []; again = false; part('body'); keep(); $('#paste').value = pasted; $('#paste').focus(); },
  // the example fills what is still empty; its phone and address are nobody's, so they stay out
  demo() { const x = structuredClone(DEMO.menu); D.g = x.g; D.n ||= x.n; for (const k of ['s', 'h', 'note']) if (!D[k]?.el) D[k] = x[k] || {}; all(); keep(); $('#b-body').focus({ preventScroll: true }); },
  cat() { D.g.push({ n: { el: '' }, i: [{ n: { el: '' }, d: {}, p: null, al: [] }] }); part('body'); keep(); $(`[data-p="g.${D.g.length - 1}.n.el"]`).focus(); },
  dish(b) { const x = +b.dataset.i; D.g[x].i.push({ n: { el: '' }, d: {}, p: null, al: [] }); part('body'); keep(); $(`[data-p="g.${x}.i.${D.g[x].i.length - 1}.n.el"]`).focus(); },
  place() { D.places.push({ n: '', k: 'food', x: {} }); part('extra'); keep(); $(`[data-p="places.${D.places.length - 1}.n"]`).focus(); },
  room() { D.rooms.push({ n: {}, max: 2, p: [...(D.rooms.at(-1)?.p || [60, 80, 110])], closed: [], ical: '' }); part('body'); part('extra'); keep(); $(`[data-p="rooms.${D.rooms.length - 1}.n.el"]`).focus(); },
  'room-pick': b => { room = +b.dataset.i; part('extra'); }, m(b) { const [Y, M] = month.split('-').map(Number); month = new Date(Y, M - 1 + +b.dataset.i, 1).toLocaleDateString('sv-SE').slice(0, 7); part('extra'); $(`[data-a=m][data-i="${b.dataset.i}"]:not(:disabled),[data-a=m]:not(:disabled)`).focus(); },
  season(b) { const k = +b.dataset.i; D.months[k] = (D.months[k] + 1) % 3; part('extra'); $(`[data-a=season][data-i="${k}"]`).focus(); keep(); },
  night(b) { const c = D.rooms[room].closed, d = b.dataset.d, i = c.indexOf(d); i < 0 ? c.push(d) : c.splice(i, 1); c.sort(); b.setAttribute('aria-pressed', i < 0); b.setAttribute('aria-label', `${b.textContent}, ${i < 0 ? 'κλειστή' : 'ανοιχτή'}`); keep(); },
  up: b => move(b, -1), down: b => move(b, 1),
  del(b) { const l = at(b.dataset.l), i = +b.dataset.i, x = l[i], name = x.n?.el ?? x.n; if ((name || x.i?.some(d => d.n.el)) && !confirm(name ? `Να διαγραφεί: ${name};` : 'Να διαγραφεί η κατηγορία με τα πιάτα της;')) return; l.splice(i, 1); open.clear(); part('body'); part('extra'); keep(); (tool('del', b.dataset.l, Math.min(i, l.length - 1)) || $({ g: '[data-a=cat]', places: '[data-a=place]', rooms: '[data-a=room]' }[b.dataset.l] || `[data-a=dish][data-i="${b.dataset.l.split('.')[1]}"]`) || $('#b-body')).focus(); },
};
// the button of an item, or the line that opens it while it is closed
const tool = (a, l, i) => { const b = $(`[data-a=${a}][data-l="${l}"][data-i="${i}"]`), f = b?.closest('details'); return f && !f.open ? f.querySelector('summary') : b; };
// on a phone the preview covers everything, so nothing behind it can be reached
const cover = on => { const v = $('#pv'); v.classList.toggle('open', on); document.documentElement.style.overflow = on ? 'hidden' : ''; for (let e = v; e !== document.body; e = e.parentNode) for (const x of e.parentNode.children) if (x !== e) x.inert = on;
  for (const [k, s] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', 'Προεπισκόπηση']]) on ? v.setAttribute(k, s) : v.removeAttribute(k); };
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#pv.open')) act.hide(); }); matchMedia('(min-width:861px)').addEventListener('change', e => { if (e.matches) cover(false); });
const move = (b, n) => { const l = at(b.dataset.l), i = +b.dataset.i; [l[i], l[i + n]] = [l[i + n], l[i]]; const f = b.closest('details')?.dataset.f; open.clear(); if (f) open.add(f.replace(/\d+$/, i + n)); part('body'); part('extra'); keep(); const [a, z] = n < 0 ? ['up', 'down'] : ['down', 'up'], to = tool(a, b.dataset.l, i + n); (to.disabled ? tool(z, b.dataset.l, i + n) : to).focus(); };

root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](b); });
root.addEventListener('toggle', e => { const f = e.target.dataset?.f; if (f) e.target.open ? open.add(f) : open.delete(f); }, true);
root.addEventListener('focusin', e => { if (e.target.dataset?.p) e.target.was = e.target.value; });
// as prices are written here: 1.200 is a thousand two hundred, 8,50 is eight and a half
const figure = v => { const s = v.replace(/[\s€]/g, ''); return Number((/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replaceAll('.', '') : s).replace(',', '.')); };
const odd = (x, text) => { const [o, k] = spot(x); bad.set(o, { ...bad.get(o), [k]: x.value }); wrong(x, text, false); };
root.addEventListener('input', e => { const x = e.target, d = x.dataset; right(x);
  if (d.p) at(d.p, x.value);
  else if (d.pr) { const v = x.value.trim(), n = figure(v); if (v && !(n >= 0 && n < 10_000)) return odd(x, NUM.pr); at(d.pr, v ? n : null); }
  else if (d.n) { const n = figure(x.value); if (!Number.isInteger(n) || !(n >= +(x.min || 0) && n <= +(x.max || 9999))) return odd(x, NUM.n); at(d.n, n); }
  else if (d.px) D.sec.find(s => s.k === d.k).ph.find(p => p[0] === d.px)[1] = x.value;
  else if (d.sx) (sec(d.sx).x ??= {})[d.g] = x.value;
  else return;
  keep(); });
// leaving a field by pressing a button: the button must still be there when the finger or the mouse lets go
let held = false; addEventListener('pointerdown', () => { held = true; }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { held = false; }, true);
const later = f => { if (!held) return setTimeout(f, 0); const go = () => { for (const e of ['pointerup', 'pointercancel']) removeEventListener(e, go); setTimeout(f, 40); }; for (const e of ['pointerup', 'pointercancel']) addEventListener(e, go); };
const sec = k => { let s = D.sec.find(x => x.k === k); if (!s) { D.sec.push(s = { k, ph: [], x: {} }); D.sec.sort((a, b) => Object.keys(PHRASES.S).indexOf(a.k) - Object.keys(PHRASES.S).indexOf(b.k)); } return s; };
root.addEventListener('change', e => { if (drawing) return; const x = e.target, d = x.dataset;
  if (d.b) { at(d.b, x.checked); if (d.b === 'order') part('extra'); }
  else if (d.al) { const i = at(d.al), v = +x.value; i.al = (i.al || []).filter(a => a !== v).concat(x.checked ? v : []).sort((a, b) => a - b); }
  else if (d.lang) { D.langs = DOC.LANGS.filter(l => l === d.lang ? x.checked : D.langs.includes(l)); part('base'); part('body'); part('extra'); }
  else if (d.s) at(d.s, x.value);
  else if (d.ph) { const s = sec(d.k); s.ph = x.checked ? [...s.ph, [d.ph, '']] : s.ph.filter(p => p[0] !== d.ph); const order = Object.keys(PHRASES.P); s.ph.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])); part('body'); ($(`[data-px=${d.ph}]`) || $(`[data-ph=${d.ph}]`)).focus(); }
  else if (x.id === 'which') { const p = store.get('pages', []).find(p => p.slug === x.value); if (busy || !x.value) mine(); else if (p) openPage(p.slug, p.key); else { go(x.value); redraw(); } return; }
  else if (/\.[nd]\.el$/.test(d.p) && (t === 'menu' || t === 'cal')) {
    const pill = t === 'cal' && $(`[data-a=room-pick][data-i="${d.p.split('.')[1]}"]`); if (pill) pill.textContent = x.value || 'Δωμάτιο';
    // a known name brings its translations; what the owner wrote by hand stays
    const n = at(d.p.slice(0, -3)), look = t === 'menu' && d.p.endsWith('.d.el') ? DISHES.beside : known, was = look(x.was || ''), now = look(x.value); for (const l of ['en', 'de', 'fr']) if (!n[l] || n[l] === was?.[l]) n[l] = now?.[l] || '';
    // the focus is already on its way to the next field, so the list is drawn again around it
    later(() => part('body'));
  }
  else if (d.p === 'n') return later(mine);
  else return;
  keep(); });
// a page with changes that never went up opens with them; otherwise with what is published
const openPage = async (slug, key) => {
  if (busy) return; const local = () => store.get(slot(slug))?.dirty, back = async () => { go(slug); P = { ...P, key }; remember(); redraw(); await refresh(); if (P?.slug === slug && !$('#b-msg')?.textContent) note('Εδώ είναι οι αλλαγές που δεν είχαν ανέβει.'); };
  if (local()) return back();
  note('Ανοίγει…'); const r = await call(`page?s=${slug}&k`, { key }), doc = r.ok && fill(r.data.doc); if (!doc || doc.t !== t) { shut = { s: r.status, slug }; mine(); note(''); return r; }
  if (local()) return back(); // typed while it was opening
  go(slug); D = doc; P = { slug, key, until: r.data.until, rev: r.data.rev }; dirty = false; info = r.data; save(); remember(); redraw(); feeds();
};
// the same page in another tab: both show the last thing typed
addEventListener('storage', e => { if (busy || e.key !== 'kato-' + slot(id)) return; if (e.newValue === null) id = store.get('now-' + t) || id; const i = info; load(); info = i; redraw(); });
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

redraw();
const start = async () => {
  srv = await server(); part('pub'); mine(); if (srv === false) return;
  const e = location.hash.match(/^#e=([a-z0-9-]+)\.([a-z0-9]{20})/), paid = new URLSearchParams(location.search).get('paid');
  if (e && srv) {
    // without an answer the key stays in the address, so that trying again can work
    const no = await openPage(e[1], e[2]); if (!no || no.ok || no.status === 401 || no.status === 404) history.replaceState(null, '', location.pathname); root.scrollIntoView();
  }
  else if (srv && location.hash.startsWith('#e=')) { shut = { s: 'cut', slug: location.hash.match(/^#e=([a-z0-9-]+)/)?.[1] || '' }; history.replaceState(null, '', location.pathname); mine(); root.scrollIntoView(); }
  else if (paid && srv) {
    history.replaceState(null, '', location.pathname); const p = store.get('pages', []).find(p => p.slug === paid); if (p && P?.slug !== paid) await openPage(p.slug, p.key);
    if (P?.slug === paid) { note('Ελέγχω την πληρωμή…'); const r = await call('pay', { method: 'POST', body: { slug: paid, done: true }, key: P.key }); await refresh(); note(r.data?.paid ? 'Η πληρωμή έγινε. Σας ευχαριστώ!' : 'Η πληρωμή δεν έχει φανεί ακόμα. Ανοίξτε ξανά τη σελίδα σε λίγο.'); $('#dimosieysi').scrollIntoView(); }
  }
  else await refresh();
  // the name typed on the home page; work already on this device is never overwritten
  const n = (new URLSearchParams(location.search).get('n') || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (n && !P && !D.n && !dirty) { D.n = n; redraw(); }
};
start();
}
