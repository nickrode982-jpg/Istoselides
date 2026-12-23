(async () => {
  const { ask, store, mine, keep, copy } = API, $ = id => document.getElementById(id), en = document.documentElement.lang === 'en', base = en ? '../' : '', S = SKY;
  const T = en ? {
    mark: 'sample', none: 'Choose a place from the list, or enter its position below.', date: 'Enter a date between 1900 and 2100, and an hour.', agree: 'Tick the box above to get the files right away.', wait: 'One moment…', off: 'The shop is not open yet. You can already try your poster here.', fail: 'That did not go through. Nothing was charged. Try again in a moment.', many: 'Too many orders today. Try again tomorrow, or write to us.',
    ready: 'Your files', keepit: 'Keep the link of this page: it opens your order again for a year.', copy: 'Copy the link', copied: 'Copied', save: 'Save my changes', saved: 'Saved', size: ['PDF 50 × 70 cm', 'PDF 30 × 40 cm', 'PDF A4', 'Picture for your phone'], make: 'Preparing the file…', nomem: 'This device ran out of memory. Open the same link on a computer.',
    hand: (code) => `Your order is saved, with the code <strong>${code}</strong>. To pay by bank transfer, write to us with the code and we will send the files’ link the same day.`, wrong: 'This link does not open an order. Check that you copied all of it.', wall: 'Workshop: files without payment, because you are signed in to the office.', alt: (d, w) => `Poster of the sky over ${d.place || w.at} on ${w.day} at ${w.clock}`, day: 'The sun was up at that hour. The stars were there, only hidden by the light.',
    chip: [['The night we met', ''], ['Anna & Nick', 'The night we said yes'], ['Hello, little one', '3,240 grams, 51 cm'], ['Welcome, Marie', '']],
  } : {
    mark: 'δείγμα', none: 'Διάλεξε ένα μέρος από τη λίστα ή γράψε τη θέση του πιο κάτω.', date: 'Γράψε ημερομηνία από το 1900 έως το 2100, και ώρα.', agree: 'Σημείωσε το κουτάκι πιο πάνω για να πάρεις αμέσως τα αρχεία.', wait: 'Μια στιγμή…', off: 'Το κατάστημα δεν έχει ανοίξει ακόμη. Μπορείς ήδη να δοκιμάσεις την αφίσα σου.', fail: 'Δεν προχώρησε. Δεν χρεώθηκε τίποτα. Δοκίμασε ξανά σε λίγο.', many: 'Πάρα πολλές παραγγελίες σήμερα. Δοκίμασε αύριο ή στείλε μας μήνυμα.',
    ready: 'Τα αρχεία σου', keepit: 'Κράτα τον σύνδεσμο αυτής της σελίδας: ανοίγει ξανά την παραγγελία σου για έναν χρόνο.', copy: 'Αντιγραφή συνδέσμου', copied: 'Αντιγράφηκε', save: 'Αποθήκευση αλλαγών', saved: 'Αποθηκεύτηκε', size: ['PDF 50 × 70 cm', 'PDF 30 × 40 cm', 'PDF A4', 'Εικόνα για το κινητό'], make: 'Ετοιμάζεται το αρχείο…', nomem: 'Η συσκευή δεν έχει αρκετή μνήμη. Άνοιξε τον ίδιο σύνδεσμο σε υπολογιστή.',
    hand: (code) => `Η παραγγελία σου αποθηκεύτηκε με κωδικό <strong>${code}</strong>. Για πληρωμή με IRIS ή κατάθεση, στείλε μας τον κωδικό και ανοίγουμε τα αρχεία την ίδια μέρα.`, wrong: 'Ο σύνδεσμος δεν ανοίγει κάποια παραγγελία. Δες αν τον αντέγραψες ολόκληρο.', wall: 'Εργαστήριο: αρχεία χωρίς πληρωμή, επειδή έχεις μπει στο γραφείο.', alt: (d, w) => `Αφίσα του ουρανού: ${d.place || w.at}, ${w.day}, ${w.clock}`, day: 'Εκείνη την ώρα ήταν μέρα. Τα αστέρια ήταν εκεί, μόνο που τα έκρυβε το φως.',
    chip: [['Η νύχτα που γνωριστήκαμε', ''], ['Άννα & Νίκος', 'Η νύχτα που είπαμε το ναι'], ['Καλώς ήρθες, μικρέ μας', '3.240 γραμμάρια, 51 πόντοι'], ['Καλώς ήρθες, Μαρία', '']],
  };
  const [data, places] = await Promise.all(['stars.json', 'places.json'].map(f => fetch(base + f).then(r => r.json())));
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ'), named = p => (en ? p[1] : p[0] || p[1]), index = places.list.map(p => plain(p[0] + ' ' + p[1]));
  let spot = places.list.find(p => p[1] === 'Santorini'), order = null, paid = false;
  const now = new Date(), pad = n => String(n).padStart(2, '0');
  // it opens on tonight, so the first thing one sees is true and new every day
  $('day').value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; $('hour').value = '22:00'; $('place').value = named(spot);
  const num = s => (s.trim() ? +s.trim().replace(',', '.') : NaN);
  const read = () => {
    const lat = num($('lat').value), lng = num($('lng').value), own = Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    // a place off the list keeps the clock of the nearest town on it
    const near = own ? places.list.reduce((a, p) => { const d = (p[2] - lat) ** 2 + ((p[3] - lng) * Math.cos(lat * Math.PI / 180)) ** 2; return d < a[0] ? [d, p] : a; }, [1e9])[1] : spot;
    const day = $('day').value, hour = $('hour').value;
    if (!near || !/^\d{4}-/.test(day) || day < '1900' || day > '2101' || !hour) return null;
    return { at: `${day}T${hour.slice(0, 5)}`, tz: places.zones[near[4]], lat: own ? lat : spot[2], lng: own ? lng : spot[3], place: own ? $('pname').value.trim() : named(spot), title: $('title').value.trim(), line: $('line').value.trim(), c: +document.querySelector('[name=c]:checked').value, lines: $('lines').checked, lang: en ? 'en' : 'el' };
  };
  const can = $('poster'), g = can.getContext('2d'); let soon;
  const show = () => { cancelAnimationFrame(soon); soon = requestAnimationFrame(() => { const d = read(); if (!d) return; const s = S.scene(d, data); S.draw(g, can.width, can.height, d, s, { mark: paid ? '' : T.mark }); can.setAttribute('aria-label', T.alt(d, S.words(d))); $('cap').textContent = s.sun > -2 ? T.day : paid ? '' : cap; }); };
  const cap = $('cap').textContent, fail = t => { $('bad').textContent = t; };

  const list = $('found'), close = () => { list.hidden = true; $('place').setAttribute('aria-expanded', 'false'); };
  const pick = p => { spot = p; $('place').value = named(p); $('lat').value = $('lng').value = ''; $('noplace').textContent = ''; close(); show(); };
  $('place').addEventListener('input', () => {
    const q = plain($('place').value.trim()); spot = null; if (q.length < 2) return close();
    const hits = index.map((t, i) => [t.split(' ').some(w => w.startsWith(q)) || t.startsWith(q) ? 0 : t.includes(q) ? 1 : 9, i]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 6).map(x => places.list[x[1]]);
    list.replaceChildren(...hits.map(p => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = named(p); b.onclick = () => { pick(p); $('place').focus(); }; li.append(b); return li; }));
    list.hidden = !hits.length; $('place').setAttribute('aria-expanded', String(!!hits.length)); $('noplace').textContent = hits.length ? '' : T.none;
  });
  $('place').addEventListener('keydown', e => { if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); list.querySelector('button').click(); } if (e.key === 'ArrowDown' && !list.hidden) { e.preventDefault(); list.querySelector('button').focus(); } if (e.key === 'Escape') close(); });
  list.addEventListener('keydown', e => { const li = document.activeElement.parentElement, to = e.key === 'ArrowDown' ? li.nextSibling : e.key === 'ArrowUp' ? li.previousSibling || $('place') : null; if (to) { e.preventDefault(); (to.firstChild?.focus ? to.firstChild : to).focus(); } if (e.key === 'Escape') { close(); $('place').focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.where')) close(); });
  [...$('chips').children].forEach((b, i) => { b.onclick = () => { [$('title').value, $('line').value] = T.chip[i]; show(); }; });
  $('f').addEventListener('input', () => { fail(''); if ($('lat').value && $('lng').value) $('noplace').textContent = ''; show(); });

  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
  const FILES = [[50, 70], [30, 40], [21, 29.7], null];
  const files = (title, note, link) => {
    const box = $('done'); box.hidden = false; box.innerHTML = `<h2 style="margin:0">${title}</h2><p>${note}</p><div class="files"></div><p role="status" class="hint"></p>`; const say = box.lastChild;
    FILES.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'quiet'; b.textContent = T.size[i]; b.onclick = async () => {
      const d = read(); if (!d) return fail(T.date); b.disabled = true; say.textContent = T.make; await new Promise(r => setTimeout(r, 30));
      try {
        const s = S.scene(d, data), name = (d.title || 'poster').replace(/[\\/:*?"<>|]+/g, ' ').trim();
        if (f) save(await S.pdf(...f, d, s), `${name} ${f[0]}x${f[1]}.pdf`);
        else { const c = document.createElement('canvas'); c.width = 1290; c.height = 2796; S.draw(c.getContext('2d'), 1290, 2796, d, s, { phone: true }); save(await new Promise(r => c.toBlob(r, 'image/png')), `${name}.png`); }
        say.textContent = '';
      } catch (e) { console.error(e); say.textContent = T.nomem; } b.disabled = false; }; box.children[2].append(b); });
    if (link) { const row = document.createElement('div'); row.className = 'chips'; for (const [t, f] of link) { const b = document.createElement('button'); b.type = 'button'; b.className = 'quiet'; b.textContent = t; b.onclick = () => f(b); row.append(b); } box.append(row); }
  };
  const fill = d => { [$('day').value, $('hour').value] = d.at.split('T'); spot = places.list.find(p => p[2] === d.lat && p[3] === d.lng) || null; $('place').value = spot ? named(spot) : ''; if (!spot) { $('lat').value = d.lat; $('lng').value = d.lng; $('pname').value = d.place; document.querySelector('details').open = true; } $('title').value = d.title; $('line').value = d.line; document.querySelector(`[name=c][value="${d.c}"]`).checked = true; $('lines').checked = d.lines; };
  const url = () => `${location.origin}${location.pathname}?${order.slug}#${order.key}`;
  const opened = () => {
    paid = true; $('buy').hidden = true; for (const i of ['day', 'hour', 'place', 'lat', 'lng']) $(i).disabled = true;
    files(T.ready, T.keepit, [[T.copy, async b => { b.textContent = await copy(url()) ? T.copied : url(); }], [T.save, async b => { const r = await ask('item', 'PUT', { kind: 'nyxta', slug: order.slug, doc: read() }, order.key); b.textContent = r.status === 200 ? T.saved : T.fail; setTimeout(() => { b.textContent = T.save; }, 2500); }]]);
    show();
  };
  $('f').addEventListener('submit', async e => {
    e.preventDefault(); const doc = read();
    if (!doc) return fail(spot || $('lat').value ? T.date : T.none);
    if (!$('agree').checked) { $('agree').focus(); return fail(T.agree); }
    const go = $('f').querySelector('.go'), was = go.textContent, back = t => { go.disabled = false; go.textContent = was; if (t) fail(t); }; go.disabled = true; go.textContent = T.wait;
    const on = await ask('pay'); if (on.status !== 200) return back(T.off);
    if (order) { const r = await ask('item', 'PUT', { kind: 'nyxta', slug: order.slug, doc }, order.key); if (r.status !== 200) order = null; }
    if (!order) { const r = await ask('new', 'POST', { kind: 'nyxta', doc }); if (r.status !== 201) return back(r.error === 'too many today' ? T.many : T.fail); order = r; keep('nyxta', r.slug, r.key); }
    if (on.card) { const r = await ask('pay', 'POST', { kind: 'nyxta', slug: order.slug }, order.key); if (r.url) return location.assign(r.url); if (r.paid) { back(); return opened(); } return back(T.fail); }
    back(); const box = $('done'); box.hidden = false; box.innerHTML = `<p>${T.hand(order.slug)}</p><p><a href="tel:${ME.phone.replace(/ /g, '')}">${ME.phone}</a> (Viber), <a href="mailto:${ME.email}?subject=${encodeURIComponent(`nyxta ${order.slug}`)}">${ME.email}</a></p><p>${T.keepit}</p>`; box.focus(); box.scrollIntoView({ block: 'center' });
  });

  $('who').textContent = [ME.firm, ME.phone, ME.email].filter(Boolean).join(', ');
  await S.fonts(); show();
  const m = mine('nyxta');
  if (m?.key) {
    const r = await ask(`item?k=nyxta&s=${m.slug}`, 'GET', null, m.key);
    if (r.status === 200) { order = m; fill(r.doc); if (r.paid && r.live) opened(); else show(); } else fail(T.wrong);
  } else if (m) fail(T.wrong);
  // the owner makes posters here for orders that came from elsewhere: a market stall, Etsy, a friend
  const [exp] = String(store.get('office') || '').split('.'); if (!paid && +exp > Date.now()) { paid = true; files(T.ready, T.wall); show(); }
})();
