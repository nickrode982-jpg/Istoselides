(async () => {
  const { ask, store, mine, keep, copy } = API, $ = id => document.getElementById(id), f = $('f'), { esc } = INVITE, PRICE = PRODUCTS.kalesma.price;
  const DESIGNS = { stefana: 'Στέφανα', thalassa: 'Θάλασσα', vouka: 'Βουκαμβίλια', vradi: 'Λαμπάκια', varka: 'Βαρκούλα' }, FIELDS = ['t', 'a', 'b', 'kid', 'date', 'time', 'msg', 'fam', 'sp', 'rs', 'tel', 'gift', 'iban', 'bank', 'a2', 'b2', 'kid2', 'msg2'];
  let own = mine('kalesma'), rec = null, photo = '', file = null;
  $('pick').innerHTML = Object.entries(DESIGNS).map(([k, n], i) => `<label><input type="radio" name="d" value="${k}"${i ? '' : ' checked'}><span class="art inv ${k}">${INVITE.ART[k]()}</span>${n}</label>`).join('');

  // one place of the day: what, when, where
  const place = (e = {}) => {
    const d = document.createElement('div'); d.className = 'ev';
    d.innerHTML = `<div class="two"><label>Τι<select data-e="k">${Object.entries(INVITE.T.el.k).map(([k, n]) => `<option value="${k}"${e.k === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Ώρα<input data-e="t" type="time" value="${esc(e.t)}"></label></div><label>Πού<input data-e="n" maxlength="100" value="${esc(e.n)}" placeholder="Άγιος Νικόλαος"></label><label>Διεύθυνση ή περιοχή<input data-e="ad" maxlength="140" value="${esc(e.ad)}"></label><label>Σύνδεσμος από τους Χάρτες Google, αν δεν το βρίσκει<input data-e="map" type="url" value="${esc(e.map)}" placeholder="https://maps.app.goo.gl/…"></label><div><button type="button" class="x">Αφαίρεση</button></div>`;
    d.querySelector('.x').onclick = () => { d.remove(); change(); }; $('evs').append(d); $('more').hidden = $('evs').children.length > 4;
  };
  const read = () => ({ ...Object.fromEntries(FIELDS.map(k => [k, f.elements[k].value.trim()])), d: f.elements.d.value, en: f.elements.en.checked, kids: f.elements.kids.checked, photo: rec?.doc.photo || 0, ev: [...$('evs').children].map(d => Object.fromEntries([...d.querySelectorAll('[data-e]')].map(i => [i.dataset.e, i.value.trim()]))) });
  const fill = d => { for (const k of FIELDS) f.elements[k].value = d[k] || (k === 't' ? 'wedding' : ''); f.elements.d.value = d.d || 'stefana'; f.elements.en.checked = !!d.en; f.elements.kids.checked = d.kids !== false; $('evs').replaceChildren(); (d.ev || []).forEach(place); shape(); };
  const shape = () => {
    const t = f.elements.t.value; for (const x of f.querySelectorAll('[data-for]')) x.hidden = !x.dataset.for.split(' ').includes(t);
    $('la').textContent = { wedding: 'Όνομα', both: 'Όνομα', baptism: 'Γονείς', party: 'Τι να γράψει μεγάλα' }[t]; $('lsp').textContent = INVITE.T.el.sp[t]; $('en').hidden = !f.elements.en.checked; $('en').style.display = f.elements.en.checked ? 'grid' : 'none';
  };
  const okIban = s => { s = s.toUpperCase().replace(/[^A-Z0-9]/g, ''); return !s || (/^[A-Z]{2}\d\d[A-Z0-9]{11,30}$/.test(s) && (!s.startsWith('GR') || s.length === 27) && [...(s.slice(4) + s.slice(0, 4))].reduce((r, c) => +(r + String(parseInt(c, 36))) % 97, '') === 1); };
  const plain = d => ({ ...d, iban: okIban(d.iban) ? d.iban.toUpperCase().replace(/[^A-Z0-9]/g, '') : '', map: '', ev: d.ev.filter(e => e.n || e.ad).map(e => ({ ...e, map: /^https:\/\//.test(e.map) ? e.map : '' })) });
  // while nothing is written yet the preview shows the sample of that design, so the phone is never empty
  const view = () => { const d = plain(read()), demo = INVITE.DEMO[d.d], top = $('view').scrollTop, empty = !d.a && !d.kid; INVITE.draw($('view'), empty ? { ...demo, en: false } : { ...d, a: d.a || '…', date: d.date || demo.date }, { demo: true, photo }); $('view').scrollTop = top; };
  let wait; const change = () => { clearTimeout(wait); wait = setTimeout(() => { shape(); view(); $('more').hidden = $('evs').children.length > 4; if (!rec) store.set('kalesma/draft', read()); }, 250); };
  f.addEventListener('input', change); f.addEventListener('change', change);
  $('more').onclick = () => { place({ k: 'reception' }); $('evs').lastChild.querySelector('select').focus(); };
  f.elements.iban.addEventListener('blur', () => { $('badiban').textContent = okIban(f.elements.iban.value) ? '' : 'Το IBAN έχει λάθος. Αντιγράψτε το ξανά από την τράπεζα.'; });
  f.elements.t.addEventListener('change', () => { const k = $('evs').querySelector('select'); if ($('evs').children.length && !$('evs').querySelector('[data-e=n]').value) k.value = { wedding: 'church', both: 'church', baptism: 'baptism', party: 'party' }[f.elements.t.value]; if (f.elements.t.value === 'baptism' && f.elements.d.value === 'stefana') f.elements.d.value = 'varka'; });

  // the phone's photo is made small here, before it travels; that also drops the place where it was taken
  $('photo').addEventListener('change', async () => {
    const x = $('photo').files[0]; if (!x) return; $('bad').textContent = '';
    try { const img = await createImageBitmap(x), k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); file = await new Promise(r => c.toBlob(r, 'image/jpeg', .8)); if (file.size > 850_000) file = await new Promise(r => c.toBlob(r, 'image/jpeg', .5)); photo = URL.createObjectURL(file); $('nophoto').hidden = false; view(); }
    catch { $('photo').value = ''; $('bad').textContent = 'Αυτή η φωτογραφία δεν ανοίγει εδώ. Δοκιμάστε μια JPG ή ένα στιγμιότυπο οθόνης.'; }
  });
  $('nophoto').onclick = () => { photo = ''; file = 'none'; $('photo').value = ''; $('nophoto').hidden = true; view(); };

  const link = () => `${location.origin}/k/${own.slug}`, home = () => `${location.origin}${location.pathname}?${own.slug}#${own.key}`, when = d => new Date(d + 'T12:00Z').toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const tab = t => { for (const b of $('tabs').children) b.setAttribute('aria-pressed', String(b.dataset.t === t)); for (const x of ['send', 'list', 'edit']) $(x).hidden = x !== t; if (t === 'list') list(); $('peek').hidden = t !== 'edit'; scrollTo(0, 0); };
  $('tabs').onclick = e => e.target.dataset.t && tab(e.target.dataset.t);
  const copyTo = (b, text) => { b.onclick = async () => { const was = b.textContent; b.textContent = await copy(text) ? 'Αντιγράφηκε' : 'Δεν αντιγράφηκε, κρατήστε πατημένο τον σύνδεσμο'; setTimeout(() => { b.textContent = was; }, 2500); }; };

  const send = () => {
    const d = rec.doc, text = `${INVITE.T.el.head[d.t]}! Ανοίξτε την πρόσκληση και πείτε μας αν θα έρθετε: ${link()}`, q = qrcode(0, 'M'); q.addData(link()); q.make();
    $('send').innerHTML = `<div style="display:grid;gap:1.5rem">
<div class="sharebox"><h2 style="margin:0">Για τους καλεσμένους</h2><p class="link"><a href="${link()}" target="_blank">${link()}</a></p><div class="row"><a class="go" href="viber://forward?text=${encodeURIComponent(text)}">Στείλτε στο Viber</a><a class="quiet" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="quiet" id="c1">Αντιγραφή</button><button type="button" class="quiet" id="qr">QR για το χαρτί</button></div></div>
${rec.paid ? `<p>Η πρόσκληση είναι πληρωμένη και μένει ανοιχτή έως ${when(rec.until)}.</p>` : `<div class="pinkbox"><h2 style="margin:0">Πριν τη στείλετε σε όλους</h2><p>Τώρα είναι δοκιμαστική: το γράφει πάνω της, δέχεται 5 απαντήσεις και κλείνει στις ${when(rec.until)}. Με ${PRICE} €, μία φορά, δέχεται όσες απαντήσεις έρθουν και μένει έως δύο μήνες μετά τη μέρα σας.</p><label class="tick" style="display:flex"><input type="checkbox" id="agree"> <span>Θέλω να ανοίξει αμέσως. Ξέρω ότι αφού ανοίξει δεν μπορώ να υπαναχωρήσω. <a href="../../oroi/">Όροι</a></span></label><button type="button" class="go" id="pay">Ανοίξτε την για όλους, ${PRICE} €</button><p class="bad" id="badpay" role="alert"></p></div>`}
<div><h2>Μόνο για εσάς</h2><p>Με αυτόν τον σύνδεσμο ανοίγετε τη λίστα και κάνετε αλλαγές, από όποια συσκευή θέλετε. Στείλτε τον στον εαυτό σας τώρα: δεν υπάρχει κωδικός, και χωρίς αυτόν δεν ξαναμπαίνετε.</p><div class="row" style="margin-top:.8rem"><a class="quiet" href="viber://forward?text=${encodeURIComponent('Η λίστα της πρόσκλησής μας (μόνο για εμάς): ' + home())}">Στείλτε τον σε εσάς</a><button type="button" class="quiet" id="c2">Αντιγραφή</button><button type="button" class="x" id="del">Διαγραφή της πρόσκλησης</button></div><p class="bad" id="baddel" role="alert"></p></div></div>`;
    copyTo($('c1'), link()); copyTo($('c2'), home());
    $('qr').onclick = () => { const n = q.getModuleCount(), c = document.createElement('canvas'), z = 24; c.width = c.height = (n + 8) * z; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * z, (y + 4) * z, z, z); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'qr-prosklisis.png'; a.click(); };
    $('del').onclick = async () => { if (!confirm('Θα σβηστούν η πρόσκληση και όλες οι απαντήσεις. Δεν γυρίζει πίσω.')) return; const r = await ask('item', 'DELETE', { kind: 'kalesma', slug: own.slug }, own.key); if (r.ok) location.assign('../'); else $('baddel').textContent = 'Δεν σβήστηκε. Δοκιμάστε ξανά σε λίγο.'; };
    if ($('pay')) $('pay').onclick = async () => {
      const bad = t => { $('badpay').textContent = t; $('pay').disabled = false; }; if (!$('agree').checked) { $('agree').focus(); return bad('Σημειώστε το κουτάκι πιο πάνω για να ανοίξει αμέσως.'); }
      $('pay').disabled = true; const on = await ask('pay');
      if (on.card) { const r = await ask('pay', 'POST', { kind: 'kalesma', slug: own.slug }, own.key); return r.url ? location.assign(r.url) : r.paid ? location.reload() : bad('Η πληρωμή δεν άνοιξε. Δεν χρεώθηκε τίποτα. Δοκιμάστε ξανά σε λίγο.'); }
      const p = $('badpay'); p.className = ''; p.innerHTML = `Πληρώνετε με IRIS ή κατάθεση. Στείλτε μας το <strong>${own.slug}</strong> και την ανοίγουμε την ίδια μέρα: <a href="tel:${ME.phone.replace(/ /g, '')}">${ME.phone}</a> (Viber), <a href="mailto:${ME.email}?subject=${encodeURIComponent('Κάλεσμα ' + own.slug)}">${ME.email}</a>`;
    };
  };

  const list = async () => {
    const r = await ask('rsvp?s=' + own.slug, 'GET', null, own.key); if (!r.all) { $('list').innerHTML = '<p class="bad">Η λίστα δεν φορτώνει. Δείτε τη σύνδεσή σας και ανοίξτε την ξανά.</p>'; return; }
    const sum = k => r.all.reduce((n, x) => n + x[k], 0), no = r.all.filter(x => !x.yes).length, kids = rec.doc.kids, many = x => (x.yes ? `${x.ad}${x.ch ? ` και ${x.ch} ${x.ch === 1 ? 'παιδί' : 'παιδιά'}` : ''}` : 'όχι');
    $('list').innerHTML = `<h1 style="font-size:2.6rem;margin-bottom:1.2rem">Απαντήσεις</h1><p class="sum"><span><b>${sum('ad')}</b>${sum('ad') === 1 ? 'ενήλικας' : 'ενήλικες'}</span>${kids || sum('ch') ? `<span><b>${sum('ch')}</b>${sum('ch') === 1 ? 'παιδί' : 'παιδιά'}</span>` : ''}<span><b>${no}</b>${no === 1 ? 'δεν θα έρθει' : 'δεν θα έρθουν'}</span></p>
${r.all.length ? `<div class="scroll"><table><thead><tr><th>Όνομα</th><th>Θα έρθουν</th><th>Μας έγραψαν</th><th class="noprint"></th></tr></thead><tbody>${r.all.map(x => `<tr${x.yes ? '' : ' class="no"'}><td>${esc(x.n)}</td><td class="n">${many(x)}</td><td>${esc(x.note)}</td><td class="noprint"><button type="button" class="x" data-id="${x.id}" aria-label="Αφαίρεση: ${esc(x.n)}">Αφαίρεση</button></td></tr>`).join('')}</tbody></table></div><div class="row noprint" style="margin:1.2rem 0 2rem"><button type="button" class="quiet" id="csv">Κατέβασμα για Excel</button><button type="button" class="quiet" onclick="print()">Εκτύπωση</button></div>` : '<p style="margin-bottom:2rem">Καμία απάντηση ακόμη. Μόλις απαντήσει κάποιος, θα τον δείτε εδώ.</p>'}
<form class="edit noprint" id="add"><fieldset><legend>Προσθέστε όποιον σας το είπε</legend><label>Όνομα<input name="n" maxlength="80" required></label><div class="two"><label>Ενήλικες<input name="ad" type="number" min="0" max="20" value="1"></label><label>Παιδιά<input name="ch" type="number" min="0" max="20" value="0"${kids ? '' : ' disabled'}></label></div><p class="hint">Με 0 ενήλικες γράφεται ότι δεν θα έρθει.</p><div><button class="quiet">Προσθήκη</button></div><p class="bad" id="badadd" role="alert"></p></fieldset></form>`;
    for (const b of $('list').querySelectorAll('[data-id]')) b.onclick = async () => { if (confirm(b.getAttribute('aria-label') + ';')) { await ask('rsvp', 'DELETE', { slug: own.slug, id: b.dataset.id }, own.key); list(); } };
    // Excel opens Greek correctly with this mark, and a cell that starts like a formula must stay words
    if ($('csv')) $('csv').onclick = () => { const c = x => `"${String(x).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [['Όνομα', 'Θα έρθει', 'Ενήλικες', 'Παιδιά', 'Μήνυμα'], ...r.all.map(x => [x.n, x.yes ? 'ναι' : 'όχι', x.ad, x.ch, x.note])].map(l => l.map(c).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'kalesmenoi.csv'; a.click(); };
    $('add').onsubmit = async e => { e.preventDefault(); const x = e.target.elements, r = await ask('rsvp', 'POST', { slug: own.slug, n: x.n.value, yes: +x.ad.value > 0, ad: +x.ad.value, ch: +x.ch.value }, own.key); if (r.id) list(); else $('badadd').textContent = r.error === 'full' ? 'Η δοκιμαστική πρόσκληση δέχεται 5 απαντήσεις.' : 'Δεν προστέθηκε. Γράψτε το όνομα και δοκιμάστε ξανά.'; };
  };

  f.addEventListener('submit', async e => {
    e.preventDefault(); const doc = read(), bad = (t, el) => { $('bad').textContent = t; el?.focus(); $('save').disabled = false; };
    if (doc.t === 'baptism' && !doc.a) { doc.a = doc.kid; if (!doc.a) return bad('Γράψτε το όνομα του παιδιού ή των γονιών.', f.elements.kid); }
    if (!doc.a) return bad('Γράψτε το όνομα.', f.elements.a);
    if (!doc.date) return bad('Γράψτε την ημερομηνία.', f.elements.date);
    if (!okIban(doc.iban)) return bad('Το IBAN έχει λάθος. Αντιγράψτε το ξανά από την τράπεζα.', f.elements.iban);
    $('bad').textContent = ''; $('save').disabled = true;
    const r = rec ? await ask('item', 'PUT', { kind: 'kalesma', slug: own.slug, doc }, own.key) : await ask('new', 'POST', { kind: 'kalesma', doc });
    if (r.error === 'no server') return bad('Εδώ βλέπετε μόνο την προεπισκόπηση. Ο σύνδεσμος θα δίνεται μόλις ανοίξει η υπηρεσία.');
    if (r.status !== 201 && r.status !== 200) return bad(r.error === 'too many today' ? 'Πάρα πολλές νέες προσκλήσεις σήμερα. Δοκιμάστε αύριο ή γράψτε μας.' : 'Δεν αποθηκεύτηκε. Ό,τι γράψατε είναι ακόμη εδώ. Δοκιμάστε ξανά σε λίγο.');
    if (!rec) { own = { slug: r.slug, key: r.key }; keep('kalesma', r.slug, r.key); store.set('kalesma/draft', null); }
    let lost = false;
    if (file) { try { const p = await fetch('/api/photo?s=' + own.slug, { method: 'POST', headers: { authorization: 'Bearer ' + own.key }, body: file === 'none' ? null : file }); lost = !p.ok; if (p.ok) file = null; } catch { lost = true; } }
    await load(); $('save').disabled = false; tab('send'); $('top').textContent = lost ? 'Η πρόσκληση αποθηκεύτηκε, αλλά η φωτογραφία όχι. Ανοίξτε τις Αλλαγές και βάλτε την ξανά.' : '';
  });
  $('peek').onclick = () => { const up = $('side').classList.toggle('up'); $('peek').textContent = up ? 'Πίσω στα στοιχεία' : 'Δείτε την πρόσκληση'; };

  const load = async () => {
    const r = await ask(`item?k=kalesma&s=${own.slug}`, 'GET', null, own.key); if (r.status !== 200) return r;
    rec = r; photo = r.doc.photo ? `/api/photo?s=${own.slug}&v=${r.doc.photo}` : ''; $('nophoto').hidden = !photo; fill(r.doc); $('tabs').hidden = false; $('h').textContent = 'Αλλαγές'; $('save').textContent = 'Αποθήκευση'; $('note').textContent = 'Οι καλεσμένοι βλέπουν τις αλλαγές αμέσως, στον ίδιο σύνδεσμο.'; send(); view(); return r;
  };
  if (own?.key) { const r = await load(); if (r.status === 200) return tab('send'); $('top').textContent = r.status === 404 ? 'Αυτή η πρόσκληση δεν υπάρχει πια.' : r.status === 401 ? 'Ο σύνδεσμος δεν είναι σωστός. Δείτε αν τον αντιγράψατε ολόκληρο.' : 'Η πρόσκληση δεν φορτώνει. Δείτε τη σύνδεσή σας και ανοίξτε ξανά τη σελίδα.'; $('edit').hidden = r.status !== 404; if (r.status !== 404) return; own = null; history.replaceState(null, '', location.pathname); }
  else if (own) { $('top').textContent = 'Για να ανοίξετε την πρόσκλησή σας χρειάζεται ο ιδιωτικός σύνδεσμος, αυτός που στείλατε στον εαυτό σας.'; own = null; history.replaceState(null, '', location.pathname); }
  const draft = store.get('kalesma/draft'); fill(draft || { ev: [{ k: 'church' }, { k: 'reception' }] }); view();
})();
