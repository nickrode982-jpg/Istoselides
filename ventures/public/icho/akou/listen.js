(async () => {
  const $ = id => document.getElementById(id), slug = location.search.slice(1).split('&')[0], r = await API.ask('item?k=icho&s=' + encodeURIComponent(slug)), d = r.doc;
  if (!d) { $('n').textContent = r.status === 404 ? 'Δεν υπάρχει φωνή εδώ' : r.status === 410 ? 'Αυτή η φωνή σώπασε' : 'Δεν φορτώνει'; $('line').textContent = r.status === 404 ? 'Σκάναρε ξανά το σχέδιο.' : r.status === 410 ? 'Πέρασαν τα χρόνια που ήταν εδώ. Όποιος τη χάρισε έχει το αρχείο.' : 'Δες τη σύνδεσή σου και άνοιξε ξανά τη σελίδα.'; return; }
  const [paper, ink] = ECHO.P[d.c]; document.body.style.background = paper; $('m').style.color = ink; document.title = $('n').textContent = d.n; $('line').textContent = d.line;
  const show = t => { const s = INK.sheet(100, 100); ECHO.draw(s, d.w, d.h, 50, 50, 46, ink, t, 1.3); $('disc').innerHTML = INK.svg(s); }; show(1); $('disc').hidden = false; let a = null, was = 0;
  const step = now => { if (!a || a.paused) return; if (now - was > 60) { was = now; show(a.currentTime / (a.duration || 1)); } requestAnimationFrame(step); };
  $('said').textContent = 'Πάτα το σχέδιο για να την ακούσεις.';
  $('disc').onclick = async () => {
    if (!a) { $('said').textContent = 'Έρχεται…'; const f = await fetch('/api/voice?s=' + encodeURIComponent(slug)).catch(() => null); if (!f?.ok) { $('said').textContent = 'Η φωνή δεν φορτώνει. Δοκίμασε ξανά.'; return; } a = new Audio(URL.createObjectURL(await f.blob())); a.onended = () => { show(1); $('disc').setAttribute('aria-label', 'Παίξε τη φωνή ξανά'); }; }
    if (a.paused) { $('said').textContent = d.said; $('disc').setAttribute('aria-label', 'Σταμάτα'); try { await a.play(); requestAnimationFrame(step); } catch { $('said').textContent = 'Πάτα ξανά για να ακουστεί.'; } } else { a.pause(); $('disc').setAttribute('aria-label', 'Παίξε τη φωνή'); }
  };
})();
