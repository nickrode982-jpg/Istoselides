(async () => {
  const $ = id => document.getElementById(id), W = s => s.split('\n').map(l => { const [a, q] = l.split('|'); return { a, q }; });
  const SETS = {
    'Γενέθλια': { n: 'Το σταυρόλεξο της Μαρίας', line: 'Για τα σαράντα της, από όλους εμάς που την ξέρουμε καλά.', hide: 'Σε αγαπάμε', words: W('Μαρία|Το κορίτσι των γενεθλίων\nΝάξος|Εκεί πήγαμε το 2016 και χάσαμε το πλοίο\nΣοκολάτα|Δεν μοιράζεται ποτέ\nΠοδήλατο|Έμαθε στα τριάντα\nΜουτζούρης|Ο γάτος\nΚατσαρίδες|Ο μόνος της φόβος\nΠιάνο|Το παίζει όταν νομίζει ότι λείπουμε\nΓιώργος|Ο αδελφός που της έμαθε να βρίζει\nΘεσσαλονίκη|Τέσσερα χρόνια φοιτήτρια\nΦακές|Κάθε Τετάρτη, από παιδί\nΞενύχτι|Το αγαπημένο της άθλημα\nΚιθάρα|Την πούλησε για το ταξίδι\nΕλένη|Η καλύτερη φίλη') },
    'Ζευγάρι': { n: 'Δέκα χρόνια μαζί', line: 'Αν το λύσεις όλο, πλένω εγώ τα πιάτα.', hide: 'Ξανά ναι', words: W('Εξάρχεια|Το πρώτο ραντεβού\nΒροχή|Τι έριχνε εκείνο το βράδυ\nΚαρπούζι|Το δείπνο του Αυγούστου\nΣτρατής|Μας γνώρισε και το μετάνιωσε\nΚαναπές|Τον κουβαλήσαμε τέσσερις ορόφους\nΑνάφη|Μια σκηνή, μια βδομάδα, κανένα σήμα\nΡοχαλητό|Εσύ. Όχι εγώ\nΠαξιμάδι|Το σκυλί μας\nΝάι|Η απάντηση, στον Λυκαβηττό\nΚλειδιά|Τα ξεχνάς κάθε μέρα') },
    'Παππούς': { n: 'Του παππού του Στέλιου', line: 'Από τα εγγόνια, με αγάπη και με ένα στυλό.', hide: 'Χρόνια πολλά', words: W('Στέλιος|Ο άνθρωπός μας\nΚαφενείο|Εκεί τον βρίσκεις στις έντεκα\nΤάβλι|Δεν έχει χάσει ποτέ, λέει\nΚαλάβρυτα|Το χωριό\nΡακί|Για τον βήχα\nΟλυμπιακός|Η άλλη του οικογένεια\nΠεριβόλι|Ντομάτες για όλη την πολυκατοικία\nΝίτσα|Πενήντα τρία χρόνια παντρεμένοι\nΡαδιόφωνο|Παίζει από τις έξι\nΧαρτζιλίκι|Μας το δίνει κρυφά') },
    'Τάξη': { n: 'Το φυτό', line: 'Βιολογία, Α΄ Γυμνασίου. Λύστε το σε ζευγάρια.', hide: '', words: W('Φωτοσύνθεση|Έτσι φτιάχνει το φυτό την τροφή του\nΧλωροφύλλη|Δίνει στα φύλλα το πράσινο\nΡίζα|Ρουφάει νερό από το χώμα\nΒλαστός|Κρατά το φυτό όρθιο\nΣπόρος|Από εδώ ξεκινούν όλα\nΓύρη|Τη μεταφέρουν οι μέλισσες\nΟξυγόνο|Το αφήνει το φυτό στον αέρα\nΆνθος|Θα γίνει καρπός\nΚαρπός|Μέσα του είναι οι σπόροι\nΝερό|Χωρίς αυτό μαραίνεται') },
  };
  const IDEAS = ['Πώς λένε το κατοικίδιο;', 'Πού γεννήθηκε;', 'Ποιο φαγητό δεν μοιράζεται;', 'Τι ξεχνάει πάντα;', 'Πού γνωριστήκατε;', 'Ποια λέξη λέει συνέχεια;', 'Τι φοβάται;', 'Ποιο ήταν το πρώτο του αυτοκίνητο;', 'Ποιο τραγούδι χορεύει;', 'Τι πίνει το πρωί;', 'Ποιος είναι ο κολλητός;', 'Ποιο ταξίδι θυμάστε ακόμη;', 'Τι δουλειά έκανε πρώτα;', 'Τι μαζεύει;', 'Ποιο νησί;', 'Τι μαγειρεύει καλύτερα;'];
  let seed = 0, view = 'a4', ideas = [...IDEAS].sort(() => Math.random() - .5), soon, order, paid = false;
  const rows = () => [...$('words').children], row = (a = '', q = '', hint = '') => {
    const li = document.createElement('li'), n = rows().length + 1;
    li.innerHTML = `<input class="in a" maxlength="18" autocomplete="off" spellcheck="false" aria-label="Λέξη ${n}" placeholder="λέξη"><input class="in q" maxlength="90" autocomplete="off" aria-label="Ορισμός ${n}"><button type="button" aria-label="Βγάλε τη λέξη ${n}">×</button>`;
    const [x, y, b] = li.children; x.value = a; y.value = q; y.placeholder = hint || 'πώς θα την καταλάβει;'; b.onclick = () => { const next = li.nextElementSibling || li.previousElementSibling; li.remove(); (next?.querySelector('input') || $('add')).focus(); show(); }; $('words').append(li); return li;
  };
  const doc = () => ({ n: $('n').value.trim(), line: $('line').value.trim(), hide: $('hide').value.trim(), c: +document.querySelector('[name=c]:checked').value, lang: 'el', seed, words: rows().map(li => ({ a: li.children[0].value.trim(), q: li.children[1].value.trim() })).filter(w => CROSS.plain(w.a).length > 1) });
  const fill = d => { $('n').value = d.n; $('line').value = d.line; $('hide').value = d.hide; seed = d.seed || 0; document.querySelector(`[name=c][value="${d.c || 0}"]`).checked = true; $('words').replaceChildren(); d.words.forEach(w => row(w.a, w.q)); show(); };
  const draw = (box, d, f, i = 0) => { const s = CROSS.sheets(d, f); box.innerHTML = s ? INK.svg(s[i], { label: `Σταυρόλεξο: ${d.n}` }) : '<p>Γράψε δύο λέξεις και ξεκινάει.</p>'; };
  const paint = () => {
    const d = doc(), p = CROSS.build(d); document.documentElement.style.setProperty('--pen', CROSS.COL[d.c]);
    if (view === 'play') { $('view').className = 'puz'; if (p.cells.length) PLAY($('view'), d); else draw($('view'), d, 'a4'); } else { $('view').className = ''; draw($('view'), d, view); }
    for (const li of rows()) li.firstChild.classList.toggle('no', p.left.includes(li.firstChild.value.trim()));
    const s = $('say'); s.classList.toggle('warn', !!p.left.length); s.textContent = p.left.length ? `Δεν δένει ακόμη: ${p.left.join(', ')}. Άλλαξε τη διάταξη ή πρόσθεσε μια λέξη με κοινά γράμματα.` : p.words.length ? `${p.words.length} λέξεις δεμένες.` : '';
    const h = $('hh'); h.classList.toggle('warn', !!p.missing); h.textContent = p.missing ? `Για να κρυφτεί, λείπουν από τις λέξεις σου: ${p.missing}. Πρόσθεσε μια λέξη που τα έχει.` : d.hide ? 'Τα κυκλωμένα τετραγωνάκια το σχηματίζουν, με τη σειρά που δείχνουν οι αριθμοί τους.' : 'Προαιρετικό. Τα κυκλωμένα τετραγωνάκια θα το σχηματίζουν.';
  };
  const show = () => { clearTimeout(soon); soon = setTimeout(paint, 180); };
  for (const [k, d] of Object.entries(SETS)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => fill({ ...d, c: doc().c }); $('sets').append(b); }
  $('f').addEventListener('input', show); $('f').addEventListener('submit', e => e.preventDefault());
  $('words').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const i = [...$('words').querySelectorAll('input')], n = i[i.indexOf(e.target) + 1]; if (n) n.focus(); else $('add').click(); } });
  const room = () => { if (rows().length < 24) return true; $('say').textContent = 'Μέχρι 24 λέξεις χωράνε σε ένα σταυρόλεξο.'; };
  $('add').onclick = () => { if (room()) row().firstChild.focus(); };
  $('idea').onclick = () => { if (room()) { ideas = ideas.length ? ideas : [...IDEAS]; const li = row('', '', ideas.pop()); li.firstChild.focus(); $('say').textContent = li.children[1].placeholder; } };
  $('mix').onclick = () => { seed = (seed + 1) % 1000; show(); };
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.v; for (const x of $('tabs').children) x.setAttribute('aria-pressed', x === b); paint(); };
  $('who').textContent = [ME.firm, ME.phone, ME.email].filter(Boolean).join(', ');

  await INK.load(['Narrow500', 'Narrow800', 'Literata500', 'Mansalva', 'Commissioner500', 'Commissioner700']);
  const demo = { n: '', hide: 'Λύσε με', c: 0, lang: 'el', seed: 3, words: W('Δώρο|Κάτι που δίνεις χωρίς να περιμένεις\nΣτυλό|Αυτό που κρατάς τώρα, ας πούμε\nΜνήμη|Εκεί μένουν τα καλύτερα\nΓενέθλια|Μια φορά τον χρόνο, σε όλους\nΈκπληξη|Το πρόσωπό του όταν το δει\nΛέξεις|Τα υλικά μας\nΓιαγιά|Λύνει ένα κάθε πρωί') };
  const pl = PLAY($('demo'), demo, { give: 2 }); $('demo').querySelector('.clue').textContent = 'Δοκίμασέ το: πάτα ένα τετραγωνάκι και γράψε.';
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Βοήθησέ με με ένα γράμμα'; b.onclick = () => pl.help(); $('demo').querySelector('.clue').after(b);
  draw($('g1'), { ...SETS['Ζευγάρι'], c: 1, lang: 'el' }, 'a4'); draw($('g2'), { ...SETS['Παππούς'], c: 2, lang: 'el' }, 'poster'); PLAY($('g3'), { ...SETS['Παππούς'], c: 0, lang: 'el' }, { give: 6 });
  fill({ ...SETS['Γενέθλια'], c: 0 });
  const S = SHOP({ kind: 'orizontios', read: () => { const d = doc(), p = CROSS.build(d); if (d.words.length < 4) { $('bad').textContent = 'Γράψε τουλάχιστον τέσσερις λέξεις.'; return null; } if (!d.n) { $('bad').textContent = 'Γράψε έναν τίτλο.'; $('n').focus(); return null; } if (p.left.length || p.missing) { $('bad').textContent = 'Κάτι δεν έδεσε ακόμη. Δες την κόκκινη σημείωση πιο πάνω.'; return null; } return d; }, fill, files: [{ f: 'a4', label: 'Φύλλο Α4 με τη λύση', name: d => `${d.n} A4.pdf` }, { f: 'poster', label: 'Κορνίζα 30 × 40', name: d => `${d.n} 30x40.pdf` }] });
  const rec = await S.start();
  if (rec?.paid) { const u = `${location.origin}/orizontios/paizo/?${S.own.slug}`, p = document.createElement('p'); p.innerHTML = `Για το κινητό, στείλε αυτόν τον σύνδεσμο: <a href="${u}">${u.replace(/^https?:\/\//, '')}</a>`; $('done').querySelector('.files').after(p); }
})();
