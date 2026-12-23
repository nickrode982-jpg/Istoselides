// The site check: asks our server to open the address, or, where there is no server, lets the owner answer the same questions looking at their own phone.
{
const { call, server, order, hit, eur } = SITE, $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// id: [what it is, why it matters and what to ask for, the question for the owner, what to say when nothing was measured and the owner only left the question empty]
const I = {
  https: ['Ασφαλής σύνδεση', 'Ο browser γράφει «Μη ασφαλής» δίπλα στη διεύθυνση. Ζητήστε πιστοποιητικό https και αυτόματη μετάβαση σε αυτό· συνήθως είναι δωρεάν.', 'Ξεκινά η διεύθυνσή σας με https, χωρίς προειδοποίηση;'],
  mobile: ['Φτιαγμένη για κινητό', 'Στο κινητό βγαίνει μικρή και θέλει μεγέθυνση. Εκεί ψάχνουν οι περισσότεροι επισκέπτες.', 'Διαβάζεται στο κινητό χωρίς να μεγεθύνετε;'],
  found: ['Τη βρίσκει η Google', 'Η σελίδα λέει στις μηχανές αναζήτησης να μην τη δείχνουν. Συχνά έχει ξεχαστεί από τότε που φτιαχνόταν.', 'Βγαίνει στη Google όταν γράφετε το όνομά σας;', 'Ίσως η σελίδα λέει στις μηχανές αναζήτησης να μην τη δείχνουν, ή η Google δεν την έχει δει ακόμα. Ζητήστε να το κοιτάξουν στο Google Search Console.'],
  call: ['Κλήση με ένα άγγιγμα', 'Το τηλέφωνο δεν πατιέται. Ο επισκέπτης πρέπει να το αντιγράψει ή να το θυμάται.', 'Αν πατήσετε το τηλέφωνό σας στο κινητό, καλεί;'],
  message: ['Τρόπος να σας γράψουν', 'Λείπει φόρμα, email ή WhatsApp. Οι ξένοι επισκέπτες σπάνια τηλεφωνούν.', 'Μπορεί κάποιος να σας γράψει από τη σελίδα;'],
  map: ['Χάρτης', 'Δεν υπάρχει σύνδεσμος για χάρτη. Βάλτε έναν που ανοίγει την πλοήγηση.', 'Υπάρχει χάρτης ή σύνδεσμος για οδηγίες;'],
  english: ['Αγγλικά', 'Δεν φαίνεται αγγλική έκδοση. Χωρίς αυτήν χάνονται οι ξένοι που σας βρήκαν ήδη.', 'Υπάρχουν τα πάντα και στα αγγλικά;'],
  title: ['Τίτλος στη Google', 'Ο τίτλος λείπει ή έχει λάθος μήκος. Γράψτε όνομα, τι είστε και πού, ως 60 γράμματα.', 'Γράφει ο τίτλος στη Google όνομα, τι είστε και πού;', 'Γράψτε όνομα, τι είστε και πού, ως 60 γράμματα. Είναι το πρώτο που διαβάζει όποιος σας ψάχνει.'],
  desc: ['Περιγραφή στη Google', 'Λείπει η περιγραφή κάτω από τον τίτλο. Μία πρόταση που λέει γιατί να σας διαλέξουν.', 'Έχει νόημα το κειμενάκι κάτω από τον τίτλο στη Google;'],
  fast: ['Απαντά γρήγορα', 'Ο server άργησε πάνω από ενάμισι δευτερόλεπτο. Φταίει συνήθως φτηνή φιλοξενία ή πολλά πρόσθετα.', 'Ανοίγει μέσα σε δύο δευτερόλεπτα με δεδομένα κινητού;', 'Όποιος περιμένει, φεύγει. Φταίει συνήθως φτηνή φιλοξενία, πολλά πρόσθετα ή βαριές φωτογραφίες.'],
  light: ['Ελαφρύς κώδικας', 'Μόνο το κείμενο της σελίδας ξεπερνά τα 400 KB. Με αδύναμο σήμα αργεί πολύ.', 'Ανοίγει γρήγορα και με αδύναμο σήμα;', 'Με αδύναμο σήμα μια βαριά σελίδα δεν ανοίγει. Ζητήστε να μικρύνουν οι φωτογραφίες και ο κώδικας.'],
  h1: ['Κύρια επικεφαλίδα', 'Λείπει κύρια επικεφαλίδα. Βοηθά τη Google και όσους ακούν τη σελίδα.', 'Λέει η πρώτη γραμμή ποιοι είστε;', 'Η πρώτη γραμμή πρέπει να λέει τι είστε και πού. Βοηθά τη Google και όσους ακούν τη σελίδα.'],
  share: ['Εικόνα όταν τη στέλνουν', 'Όταν κάποιος στέλνει τη σελίδα στο Viber ή στο Facebook, δεν βγαίνει φωτογραφία.', 'Βγαίνει φωτογραφία όταν στέλνετε τη σελίδα στο Viber;'],
  data: ['Στοιχεία για τη Google', 'Λείπουν τα δομημένα στοιχεία (schema.org) με τύπο, διεύθυνση και ώρες.', 'Εμφανίζονται σωστά οι ώρες και η διεύθυνσή σας στη Google;'],
  alt: ['Λεζάντες στις φωτογραφίες', 'Οι περισσότερες φωτογραφίες δεν έχουν περιγραφή. Όσοι δεν βλέπουν, και η Google, δεν ξέρουν τι δείχνουν.', 'Έχουν περιγραφή οι φωτογραφίες σας;'],
  year: ['Φαίνεται ζωντανή', 'Στο κάτω μέρος γράφει παλιά χρονιά. Ο επισκέπτης αναρωτιέται αν λειτουργείτε ακόμα.', 'Είναι φετινές οι τιμές και οι φωτογραφίες;', 'Με περσινές τιμές ή φωτογραφίες ο επισκέπτης αναρωτιέται αν λειτουργείτε ακόμα.'],
};
const W = { https: 3, mobile: 3, found: 3, call: 3, message: 2, map: 2, english: 2, title: 2, desc: 2, fast: 2, light: 1, h1: 1, share: 1, data: 1, alt: 1, year: 1 }, out = $('out');
const show = (items, from, extra, asked) => {
  const why = i => (asked && I[i.id][3]) || I[i.id][1];
  const no = items.filter(i => !i.ok).sort((a, b) => W[b.id] - W[a.id]), yes = items.filter(i => i.ok), score = Math.round(100 * yes.reduce((s, i) => s + W[i.id], 0) / items.reduce((s, i) => s + W[i.id], 0));
  const text = `Καλησπέρα σας. Θέλω γραπτό έλεγχο (59 €) για: ${from || ''}\n\nΒαθμός: ${score}/100\nΛείπουν: ${no.map(i => I[i.id][0]).join(', ') || 'τίποτα από τα βασικά'}`;
  out.innerHTML = `<div class="pair"><div><p class="huge">${score}<small>/100</small></p><p class="lead">${no.length ? `${no.length === 1 ? 'Ένα πράγμα' : no.length + ' πράγματα'} για διόρθωση, με το πιο σημαντικό πρώτο.` : 'Τα βασικά είναι όλα στη θέση τους.'}${extra ? ' ' + extra : ''}</p><div class="acts" style="margin-top:24px"><button type="button" class="btn dark" id="paid">Θέλω γραπτό έλεγχο, 59 €</button><button type="button" class="btn o" id="cp">Αντιγραφή αποτελέσματος</button></div></div><div>${no.map(i => `<div class="fix"><h3>${I[i.id][0]}</h3><p>${why(i)}</p></div>`).join('')}${yes.length ? `<details class="oks"><summary>Σωστά: ${yes.length}</summary><p>${yes.map(i => I[i.id][0]).join(', ')}.</p></details>` : ''}</div></div>`;
  out.hidden = false; out.scrollIntoView(); out.focus({ preventScroll: true });
  $('paid').onclick = () => order({ title: 'Γραπτός έλεγχος, 59 €', lead: 'Πληρώνετε αφού συμφωνήσουμε τι θα κοιτάξω. Αν μετά φτιάξουμε μαζί νέα σελίδα, αφαιρούνται από την τιμή της.', kind: 'Γραπτός έλεγχος σελίδας', text });
  $('cp').onclick = async e => { if (await SITE.copy(`${from ? from + '\n' : ''}Έλεγχος σελίδας: ${score}/100\n${no.map(i => `– ${I[i.id][0]}: ${why(i)}`).join('\n')}\n\n${location.href.split(/[?#]/)[0]}`)) e.target.textContent = 'Αντιγράφηκε'; };
};
const kept = () => { try { return [].concat(JSON.parse(sessionStorage.getItem('kato-check')) || []); } catch { return []; } };
const self = msg => { const box = $('self'); box.hidden = false; if (msg) $('self-why').textContent = msg; if (!$('qs').children.length) $('qs').innerHTML = Object.entries(I).map(([id, v]) => `<label class="tick"><input type="checkbox" value="${id}"><span>${v[2]}</span></label>`).join(''), $('qs').querySelectorAll('input').forEach(i => i.checked = kept().includes(i.value)); };
// the owner leaves to look at their own page and comes back: the ticks wait in this tab
$('qs').onchange = () => { try { sessionStorage.setItem('kato-check', JSON.stringify([...$('qs').querySelectorAll('input:checked')].map(i => i.value))); } catch {} };
$('self-go').onclick = () => { hit('check'); show([...$('qs').querySelectorAll('input')].map(i => ({ id: i.value, ok: i.checked })), $('url').value.trim(), 'Σύμφωνα με τις απαντήσεις σας.', true); };
const ERR = { 'invalid address': 'Γράψτε τη διεύθυνση όπως τη δίνετε στους πελάτες, π.χ. www.vila-meltemi.gr', 'not found': 'Δεν υπάρχει σελίδα σε αυτή τη διεύθυνση. Ελέγξτε την ορθογραφία.', 'no answer': 'Η σελίδα δεν απάντησε. Αν ανοίγει στο κινητό σας, απαντήστε στις ερωτήσεις πιο κάτω.', 'site error': 'Η σελίδα απάντησε με σφάλμα. Κάποιες δεν δέχονται αυτόματο έλεγχο· απαντήστε στις ερωτήσεις πιο κάτω.', 'not readable': 'Η σελίδα ανοίγει, αλλά ο αυτόματος έλεγχος δεν μπορεί να διαβάσει τι γράφει. Απαντήστε στις ερωτήσεις πιο κάτω.', 'not a page': 'Αυτή η διεύθυνση δεν είναι σελίδα.' };
$('go').onsubmit = async e => {
  e.preventDefault(); const u = $('url').value.trim(), b = $('gob'), m = $('gom'); if (!u) return $('url').focus();
  b.disabled = true; m.textContent = 'Ανοίγω τη σελίδα σας…'; const r = await call('check', { method: 'POST', body: { url: u } }); b.disabled = false; hit('check');
  if (r.ok && r.data?.items) { m.textContent = ''; return show(r.data.items.filter(i => I[i.id]), r.data.url, `Απάντησε σε ${(r.data.ms / 1000).toLocaleString('el-GR', { maximumFractionDigits: 1 })} δευτερόλεπτα.`); }
  m.textContent = r.status === 429 ? 'Πολλοί έλεγχοι μαζί. Περιμένετε ένα λεπτό.' : ERR[r.data?.error] || 'Ο έλεγχος δεν έγινε. Απαντήστε στις ερωτήσεις πιο κάτω.'; if (!['invalid address', 'not found', 'not a page'].includes(r.data?.error)) self();
};
server().then(s => { if (s === null) { $('go').hidden = true; $('ask').textContent = `Απαντήστε σε ${Object.keys(I).length} ερωτήσεις και δείτε τι λείπει, γιατί πειράζει και τι να ζητήσετε για να φτιαχτεί.`; self('Ανοίξτε τη σελίδα σας στο κινητό και σημειώστε όσα ισχύουν.'); } });
}
