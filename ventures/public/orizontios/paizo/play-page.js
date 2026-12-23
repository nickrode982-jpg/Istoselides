(async () => {
  const $ = id => document.getElementById(id), slug = location.search.slice(1).split('&')[0], r = await API.ask('item?k=orizontios&s=' + encodeURIComponent(slug));
  if (!r.doc) { $('t').textContent = r.status === 410 ? 'Αυτό το σταυρόλεξο έκλεισε' : r.status === 404 ? 'Δεν βρέθηκε σταυρόλεξο εδώ' : 'Δεν φορτώνει'; $('line').textContent = r.status === 404 ? 'Ζήτα ξανά τον σύνδεσμο από όποιον σου τον έστειλε.' : r.status === 410 ? 'Ήταν ανοιχτό για έναν χρόνο.' : 'Δες τη σύνδεσή σου και άνοιξε ξανά τη σελίδα.'; return; }
  document.title = $('t').textContent = r.doc.n; $('line').textContent = r.doc.line; document.documentElement.style.setProperty('--pen', CROSS.COL[r.doc.c] || CROSS.COL[0]);
  const p = PLAY($('p'), r.doc, { keep: 'cross/' + slug, done: () => { $('help').hidden = true; if (r.doc.hide) $('line').textContent = r.doc.hide; } }); $('help').hidden = false; $('help').onclick = () => p.help();
})();
