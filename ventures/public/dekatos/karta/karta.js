(async () => {
  const { ask, copy } = API, $ = id => document.getElementById(id), arg = location.search.slice(1).split('&')[0], shop = arg.split('.')[0]; let was = null, tick, until = 0;
  const say = t => { $('say').textContent = t; }, button = (t, f, cls = 'quiet') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t; b.onclick = () => f(b); return b; };
  const show = r => {
    const more = was && r.s > was.s ? r.s - was.s : 0, first = !was; if (was && r.s === was.s && r.g === was.g) return; 
    CARD.draw($('card'), r, more); if (!first) say(r.g > was.g ? 'Στην υγειά σου! Η κάρτα ξεκινά από την αρχή.' : more ? (more === 1 ? 'Μπήκε η σφραγίδα.' : `Μπήκαν ${more} σφραγίδες.`) : ''); was = r;
    if (!first) return;
    document.title = r.doc.n; const id = r.c.split('.')[1], own = `${location.origin}/dekatos/karta/?${r.c}`;
    CARD.qr($('qr'), `${location.origin}/dekatos/tamio/?${r.c}`); $('code').innerHTML = `Δείξε το στο ταμείο, ή πες <b>${id.slice(0, 4)}</b>`;
    $('act').replaceChildren(button('Κράτα τον σύνδεσμο της κάρτας', async b => { if (navigator.share) { try { await navigator.share({ title: r.doc.n, url: own }); } catch {} return; } b.textContent = await copy(own) ? 'Αντιγράφηκε. Στείλ’ τον στον εαυτό σου.' : own; }));
    if (!r.live) say('Το μαγαζί δεν βάζει νέες σφραγίδες αυτή την περίοδο.');
  };
  // while the card is held out at the counter it looks for its new stamp; after three minutes, or in the pocket, it rests
  const look = async () => { if (document.hidden || Date.now() > until || !was) return; const r = await ask('card?c=' + was.c); if (r.c) show(r); };
  const wake = () => { until = Date.now() + 18e4; clearInterval(tick); tick = setInterval(look, 4000); look(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && was) wake(); });
  const r = await ask(arg.includes('.') ? 'card?c=' + encodeURIComponent(arg) : 'card?shop=' + encodeURIComponent(shop));
  if (r.c) { show(r); return wake(); }
  if (r.doc && r.live) {
    CARD.draw($('card'), { doc: r.doc, s: r.doc.hello });
    $('act').replaceChildren(button('Πάρε την κάρτα', async b => { b.disabled = true; const n = await ask('card', 'POST', { shop }); if (!n.c) { b.disabled = false; return say('Δεν βγήκε η κάρτα. Δες τη σύνδεσή σου και δοκίμασε ξανά.'); } $('act').replaceChildren(); was = null; show(n); say('Έτοιμη! Την ανοίγεις πάντα με το ίδιο QR.'); wake(); }, 'go'));
    if (arg.includes('.')) say('Αυτή η κάρτα δεν βρέθηκε. Μπορείς να πάρεις καινούργια.'); else $('code').textContent = 'Χωρίς εφαρμογή, χωρίς όνομα και τηλέφωνο.'; return;
  }
  say(r.doc ? 'Το μαγαζί δεν δίνει νέες κάρτες αυτή την περίοδο.' : r.status === 404 ? 'Αυτή η κάρτα δεν υπάρχει. Σκάναρε ξανά το QR του μαγαζιού.' : 'Δεν φορτώνει. Δες τη σύνδεσή σου και άνοιξέ την ξανά.');
})();
