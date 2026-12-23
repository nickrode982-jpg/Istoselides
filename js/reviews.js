// A reply to a review, in four languages. It says only what the owner chose: nothing is «already put right» unless they pressed it.
{
const L = ['el', 'en', 'de', 'fr'], HI = { el: 'Γεια σας', en: 'Hello', de: 'Guten Tag', fr: 'Bonjour' };
const S = {
  thanks: ['Σας ευχαριστούμε πολύ για την κριτική σας.', 'Thank you very much for your review.', 'Vielen Dank für Ihre Bewertung.', 'Merci beaucoup pour votre avis.'],
  stars: ['Σας ευχαριστούμε για τα αστέρια σας.', 'Thank you for the stars.', 'Vielen Dank für Ihre Sterne.', 'Merci pour vos étoiles.'],
  both: ['Σας ευχαριστούμε που μας γράψατε και τι σας άρεσε και τι δεν πήγε καλά.', 'Thank you for telling us both what you liked and what went wrong.', 'Vielen Dank, dass Sie uns beides sagen: was Ihnen gefallen hat und was nicht.', 'Merci de nous dire à la fois ce qui vous a plu et ce qui n’est pas allé.'],
  told: ['Σας ευχαριστούμε που μας το είπατε.', 'Thank you for letting us know.', 'Danke, dass Sie uns das mitteilen.', 'Merci de nous en avoir fait part.'],
  who: ['Σας ευχαριστούμε που γράψατε. Ψάξαμε, αλλά δεν βρήκαμε επίσκεψη που να ταιριάζει με όσα περιγράφετε.', 'Thank you for writing. We have checked, but we could not find a visit that matches what you describe.', 'Danke für Ihre Nachricht. Wir haben nachgesehen, konnten aber keinen Besuch finden, der zu Ihrer Beschreibung passt.', 'Merci de votre message. Nous avons vérifié, mais nous n’avons pas trouvé de visite correspondant à ce que vous décrivez.'],
  ask: ['Πείτε μας πότε ήρθατε, για να το δούμε μαζί.', 'Please tell us when you came, so we can look into it together.', 'Bitte sagen Sie uns, wann Sie bei uns waren, damit wir dem gemeinsam nachgehen können.', 'Dites-nous quand vous êtes venus, pour que nous puissions regarder cela ensemble.'],
  back: ['Θα χαρούμε να σας ξαναδούμε.', 'We would be happy to see you again.', 'Wir würden uns freuen, Sie wiederzusehen.', 'Nous serions heureux de vous revoir.'],
  hope: ['Ελπίζουμε να σας ξαναδούμε.', 'We hope to see you again.', 'Wir hoffen, Sie wiederzusehen.', 'Nous espérons vous revoir.'],
  talk: ['Αν θέλετε να το συζητήσουμε: {t}', 'If you would like to talk about it: {t}', 'Wenn Sie mit uns darüber sprechen möchten: {t}', 'Si vous souhaitez en parler : {t}'],
};
const GOOD = {
  food: ['Το φαγητό', 'Χαιρόμαστε που σας άρεσε το φαγητό.', 'We are glad you liked the food.', 'Es freut uns, dass es Ihnen geschmeckt hat.', 'Nous sommes ravis que la cuisine vous ait plu.'],
  staff: ['Η εξυπηρέτηση', 'Τα καλά σας λόγια θα τα πούμε και στην ομάδα μας.', 'We will pass your kind words on to our team.', 'Ihre netten Worte geben wir gern an unser Team weiter.', 'Nous transmettrons vos mots aimables à notre équipe.'],
  clean: ['Η καθαριότητα', 'Χαιρόμαστε που τα βρήκατε όλα καθαρά.', 'We are glad you found everything clean.', 'Es freut uns, dass Sie alles sauber vorgefunden haben.', 'Nous sommes heureux que vous ayez trouvé tout propre.'],
  place: ['Η τοποθεσία', 'Χαιρόμαστε που σας άρεσε το μέρος μας.', 'We are glad you liked where we are.', 'Es freut uns, dass Ihnen unsere Lage gefallen hat.', 'Nous sommes heureux que l’endroit vous ait plu.'],
  rest: ['Η ησυχία', 'Χαιρόμαστε που ξεκουραστήκατε.', 'We are glad you had a good rest.', 'Es freut uns, dass Sie sich gut erholt haben.', 'Nous sommes heureux que vous ayez pu vous reposer.'],
};
const SORRY = {
  '': ['', 'Λυπούμαστε που δεν μείνατε ευχαριστημένοι.', 'We are sorry you were not happy.', 'Es tut uns leid, dass Sie nicht zufrieden waren.', 'Nous sommes désolés que votre visite ne vous ait pas plu.'],
  clean: ['Η καθαριότητα', 'Λυπούμαστε που δεν τα βρήκατε όλα καθαρά.', 'We are sorry that not everything was clean.', 'Es tut uns leid, dass nicht alles sauber war.', 'Nous sommes désolés que tout n’ait pas été propre.'],
  noise: ['Ο θόρυβος', 'Λυπούμαστε για τον θόρυβο.', 'We are sorry about the noise.', 'Der Lärm tut uns leid.', 'Nous sommes désolés pour le bruit.'],
  wait: ['Η αναμονή', 'Λυπούμαστε που περιμένατε τόσο.', 'We are sorry you had to wait so long.', 'Es tut uns leid, dass Sie so lange warten mussten.', 'Nous sommes désolés que vous ayez dû attendre si longtemps.'],
  food: ['Το φαγητό', 'Λυπούμαστε που δεν σας άρεσε το φαγητό.', 'We are sorry you did not enjoy the food.', 'Es tut uns leid, dass es Ihnen nicht geschmeckt hat.', 'Nous sommes désolés que la cuisine ne vous ait pas plu.'],
  staff: ['Η εξυπηρέτηση', 'Λυπούμαστε που δεν σας εξυπηρετήσαμε όπως έπρεπε.', 'We are sorry our service was not what it should have been.', 'Es tut uns leid, dass unser Service nicht so war, wie er sein sollte.', 'Nous sommes désolés que notre service n’ait pas été à la hauteur.'],
  broken: ['Κάτι δεν δούλευε', 'Λυπούμαστε που κάτι δεν δούλευε.', 'We are sorry that something was not working.', 'Es tut uns leid, dass etwas nicht funktioniert hat.', 'Nous sommes désolés que quelque chose n’ait pas fonctionné.'],
  price: ['Η τιμή', 'Καταλαβαίνουμε ότι η τιμή σάς φάνηκε υψηλή.', 'We understand that the price felt high to you.', 'Wir verstehen, dass Ihnen der Preis hoch erschien.', 'Nous comprenons que le prix vous ait semblé élevé.'],
};
const DID = {
  done: ['Το διορθώσαμε ήδη', 'Το διορθώσαμε ήδη.', 'We have already put it right.', 'Wir haben das bereits behoben.', 'C’est déjà corrigé.'],
  look: ['Το κοιτάμε', 'Το συζητήσαμε και το κοιτάμε.', 'We have talked about it and are looking into it.', 'Wir haben darüber gesprochen und kümmern uns darum.', 'Nous en avons parlé et nous nous en occupons.'],
};
// the name on the button, what to keep in mind, the lines. good / sorry / did stand for what was chosen
const K = {
  good: ['Καλή', 'Δυο γραμμές φτάνουν. Πείτε κάτι από αυτά που έγραψε, για να φανεί ότι το διαβάσατε.', ['thanks', 'good', 'back']],
  mixed: ['Καλή, με παράπονο', 'Όποιος διαβάζει την κριτική διαβάζει και την απάντησή σας. Πιάστε το παράπονο που έγραψε και αφήστε τα υπόλοιπα.', ['both', 'sorry', 'did', 'hope']],
  bad: ['Κακή', 'Αφήστε την να περάσει μια νύχτα. Απαντήστε σύντομα, χωρίς να εξηγείτε γιατί έχει άδικο: σας διαβάζει ο επόμενος πελάτης.', ['told', 'sorry', 'did', 'talk']],
  wrong: ['Δεν τον θυμάστε', 'Μόνο αν ψάξατε στ’ αλήθεια και δεν τον βρήκατε. Αν η κριτική είναι για άλλο μαγαζί, αναφέρετέ την και στη Google.', ['who', 'ask', 'talk']],
  stars: ['Μόνο αστέρια', 'Για τέσσερα ή πέντε αστέρια χωρίς κείμενο. Μία γραμμή, για να φαίνεται ότι είστε εκεί.', ['stars', 'back']],
};
const say = (kind, lang, v) => { const k = L.indexOf(lang), row = { good: GOOD[v.good], sorry: SORRY[v.sorry || ''], did: v.sorry && v.sorry !== 'price' ? DID[v.did] : 0 };
  // nothing is «put right» before a fault was named, and a guest is asked to answer only where there is somewhere to
  if (kind === 'mixed' && !v.sorry) row.sorry = 0;
  const body = K[kind][2].map(x => x in S ? ((x === 'talk' || x === 'ask') && !v.t ? '' : S[x][k].replace('{t}', () => v.t)) : row[x]?.[k + 1]).filter(Boolean); if (lang === 'de') body[0] = body[0][0].toLowerCase() + body[0].slice(1);
  return [`${HI[lang]}${v.n ? ' ' + v.n : ''},`, body.join(' '), v.s].filter(Boolean).join('\n\n'); };
globalThis.REVIEW = { L, S, GOOD, SORRY, DID, K, say };

if (globalThis.document?.getElementById('rev-f')) {
  const $ = i => document.getElementById(i), q = s => [...document.querySelectorAll(s)], kept = SITE.store.get('reviews') || {}, pills = (o, a) => Object.entries(o).filter(([k]) => k).map(([k, x]) => `<button type="button" class="pill" data-${a}="${k}">${x[0]}</button>`).join('');
  let kind = 'good', lang = 'en'; const pick = { good: '', sorry: '', did: '' };
  $('r-kinds').innerHTML = pills(K, 'rk'); $('r-good').innerHTML = pills(GOOD, 'good'); $('r-sorry').innerHTML = pills(SORRY, 'sorry'); $('r-did').innerHTML = pills(DID, 'did');
  for (const k of ['s', 't']) if (typeof kept[k] === 'string') $('r-' + k).value = kept[k].slice(0, 80);
  const run = () => { const need = K[kind][2]; $('r-when').textContent = K[kind][1]; for (const g of ['good', 'sorry', 'did']) { $(`r-${g}-l`).hidden = !need.includes(g); q(`[data-${g}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[g] === pick[g])); } $('r-t-l').hidden = !need.includes('talk'); if (!pick.sorry || pick.sorry === 'price') $('r-did-l').hidden = true;
    q('[data-rk]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rk === kind)); q('[data-rl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rl === lang)); const v = Object.fromEntries(['n', 's', 't'].map(k => [k, $('r-' + k).value.trim()]));
    $('r-out').value = say(kind, lang, { ...v, ...pick }); $('r-out').lang = lang; SITE.store.set('reviews', { s: v.s, t: v.t }); };
  // a second press takes the choice back
  $('rev-f').onclick = e => { const b = e.target.closest('.pill'); if (!b) return; const d = b.dataset; if (d.rk) kind = d.rk; else if (d.rl) lang = d.rl; else for (const g of ['good', 'sorry', 'did']) if (d[g]) pick[g] = pick[g] === d[g] ? '' : d[g]; run(); };
  $('rev-f').oninput = e => { if (e.target.id !== 'r-out') run(); }; $('rev-f').onsubmit = e => e.preventDefault();
  $('r-copy').onclick = async e => { if (await SITE.copy($('r-out').value)) { e.target.textContent = 'Αντιγράφηκε'; setTimeout(() => { e.target.textContent = 'Αντιγραφή'; }, 2000); } };
  run();
}
}
