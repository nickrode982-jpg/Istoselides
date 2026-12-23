// The counter. "#shop.staffkey" makes this phone one of the shop's; "?shop.card" is what the camera opens when it sees a customer's card.
(async () => {
  const { ask, store } = API, $ = id => document.getElementById(id), hash = location.hash.slice(1).split('.'), keys = store.get('staff') || {}; let c = location.search.slice(1).split('&')[0];
  if (/^[a-z0-9-]+$/.test(hash[0]) && /^[a-z0-9]{16}$/.test(hash[1])) { keys[hash[0]] = hash[1]; if (!store.set('staff', keys)) alert('Αυτό το κινητό δεν κρατάει τον σύνδεσμο. Βγείτε από την ιδιωτική περιήγηση.'); history.replaceState(null, '', location.pathname + location.search); }
  const shop = c.split('.')[0] || hash[0] || Object.keys(keys).at(-1), key = keys[shop], say = t => { $('say').textContent = t; };
  const button = (t, f, cls = 'quiet') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t; b.onclick = async () => { for (const x of $('act').children) x.disabled = true; await f(); for (const x of $('act').children) x.disabled = false; }; return b; };
  const WHY = { 'just now': 'Μόλις πήρε σφραγίδα.', 'not full': 'Η κάρτα δεν έχει γεμίσει ακόμη.', 'not staff': 'Ο σύνδεσμος του ταμείου άλλαξε. Ζητήστε τον καινούργιο από τον υπεύθυνο.', ended: 'Η συνδρομή τελείωσε και δεν μπαίνουν νέες σφραγίδες.', 'nothing to undo': 'Δεν υπάρχει κάτι να αναιρεθεί.', 'not found': 'Αυτή η κάρτα δεν βρέθηκε.', many: 'Ταιριάζουν δύο κάρτες. Σκανάρετε το QR.' }, why = r => WHY[r.error] || 'Δεν στάλθηκε. Δείτε τη σύνδεση και πατήστε ξανά.';
  let now = null;
  const show = (r, fresh = 0) => {
    now = r; CARD.draw($('card'), r, fresh); const full = r.s >= r.doc.need;
    $('act').replaceChildren(...(full ? [button(`Δώσαμε το δώρο: ${r.doc.gift}`, () => go({ gift: true }), 'go gift-go')] : []), button('Σφραγίδα', () => go({ add: 1 }), full ? 'quiet' : 'go'), (() => { const d = document.createElement('div'); d.className = 'row'; for (const n of [2, 3, 4]) d.append(button(`+${n}`, () => go({ add: n }))); return d; })());
  };
  const go = async b => {
    let r = await ask('card', 'PATCH', { c, ...b }, key);
    if (r.error === 'just now' && confirm('Αυτή η κάρτα πήρε σφραγίδα πριν από λίγο. Να μπει κι άλλη;')) r = await ask('card', 'PATCH', { c, ...b, sure: true }, key);
    if (!r.c) return say(why(r));
    const more = r.s - now.s; show(r, Math.max(0, b.undo ? 0 : more)); say(b.undo ? 'Αναιρέθηκε.' : b.gift ? 'Το δώρο δόθηκε. Η κάρτα ξεκινά ξανά.' : `Μπήκε. Έχει ${r.s} από ${r.doc.need}.`);
    if (!b.undo) $('act').append(button('Αναίρεση', () => go({ undo: true })));
  };
  const open = async () => { const r = await ask('card?c=' + encodeURIComponent(c)); if (r.c) { say(''); show(r); } else say(r.doc ? WHY['not found'] : why(r)); };
  $('find').addEventListener('submit', async e => { e.preventDefault(); const r = await ask(`card?shop=${shop}&find=${encodeURIComponent($('four').value.trim().toLowerCase())}`, 'GET', null, key); if (!r.c) return say(r.status === 400 ? 'Γράψτε και τα 4 γράμματα.' : why(r)); c = r.c; $('four').value = ''; open(); });
  if (!key) return say(c ? 'Αυτή είναι κάρτα πελάτη. Σφραγίδες βάζει μόνο το κινητό του ταμείου.' : 'Ανοίξτε τον σύνδεσμο του ταμείου που σας έδωσε ο υπεύθυνος.');
  $('find').hidden = false;
  if (c.includes('.')) open(); else say('Έτοιμο! Αυτό το κινητό βάζει σφραγίδες. Ανοίξτε την κάμερα και σκανάρετε την κάρτα του πελάτη.');
})();
