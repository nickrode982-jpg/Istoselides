// Ordering, the same for every business that sells files: keep what was made, pay, and fetch the finished files, which only the server can make.
// The page gives its drawing as read() and its words; it has #buy (with #agree, #go), #bad and #done.
globalThis.SHOP = ({ kind, read, fill, en = false, files, ready = () => {} }) => {
  const { ask, mine, keep, copy } = API, $ = id => document.getElementById(id), p = PRODUCTS[kind], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), L = (a, b) => (en ? b : a);
  let own = mine(kind), rec = null, office = API.store.get('office');
  const bad = t => { $('bad').textContent = t || ''; }, home = () => `${location.origin}${location.pathname}?${own.slug}#${own.key}`;
  const WHY = r => (r.error === 'no server' ? L('Εδώ είναι προεπισκόπηση. Οι αγορές ανοίγουν όταν ανέβει το site.', 'This is a preview. Orders open when the site goes live.') : r.error === 'too many today' ? L('Πάρα πολλές παραγγελίες σήμερα. Δοκίμασε αύριο.', 'Too many orders today. Please try tomorrow.') : r.error === 'invalid data' ? L('Κάτι λείπει από τα στοιχεία. Δες τα πεδία.', 'Something is missing. Please check the fields.') : L('Δεν έγινε. Δες τη σύνδεσή σου και δοκίμασε ξανά.', 'That didn’t work. Check your connection and try again.'));
  const get = async (f, b) => {
    b.disabled = true; bad();
    try {
      const r = office && !rec ? await fetch('/api/file', { method: 'POST', headers: { authorization: 'Bearer ' + office, 'content-type': 'application/json' }, body: JSON.stringify({ kind, doc: read(), f: f.f }) }) : await fetch(`/api/file?k=${kind}&s=${own.slug}&f=${f.f}`, { headers: { authorization: 'Bearer ' + own.key } });
      if (!r.ok) throw r.status;
      let blob = await r.blob(); const a = document.createElement('a');
      if (f.png) blob = await png(blob, ...f.png);
      a.href = URL.createObjectURL(blob); a.download = f.name(rec?.doc || read()).replace(/[\\/:*?"<>|]+/g, ' ').trim(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    } catch { bad(L('Το αρχείο δεν κατέβηκε. Δοκίμασε ξανά.', 'The file didn’t download. Please try again.')); }
    b.disabled = false;
  };
  const png = async (blob, w, h) => { const i = new Image(); i.src = URL.createObjectURL(blob); await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); URL.revokeObjectURL(i.src); return new Promise(r => c.toBlob(r, 'image/png')); };
  const show = () => {
    const box = $('done'), list = () => files.map((f, i) => `<button type="button" data-f="${i}">${f.label}</button>`).join(''); box.hidden = false; $('buy').hidden = !!rec?.paid;
    if (rec?.paid) box.innerHTML = `<h2>${L('Έτοιμα, δικά σου', 'Ready, and yours')}</h2><p class="files">${list()}</p><p>${L('Αλλάζεις ακόμη λόγια και χρώματα και τα ξανακατεβάζεις έως', 'You can still change words and colours, and download again, until')} ${rec.until.split('-').reverse().join('/')}.</p><p class="row"><button type="button" id="save">${L('Κράτα τις αλλαγές', 'Save changes')}</button><button type="button" id="link">${L('Αντίγραψε τον σύνδεσμο της παραγγελίας', 'Copy the link to this order')}</button></p>`;
    else if (!rec && office) { box.innerHTML = `<h2>Εργαστήριο</h2><p>Έχεις μπει στο γραφείο: βγάζεις αρχεία χωρίς πληρωμή, για παραγγελίες από αλλού.</p><p class="files">${list()}</p>`; }
    else if (rec) box.innerHTML = `<h2>${L('Κρατήσαμε το σχέδιό σου', 'We kept your design')}</h2><p id="how"></p><p class="row"><button type="button" id="save">${L('Κράτα τις αλλαγές', 'Save changes')}</button><button type="button" id="link">${L('Αντίγραψε τον σύνδεσμο, για να το ξαναβρείς', 'Copy the link, to find it again')}</button></p>`;
    else box.hidden = true;
    for (const b of box.querySelectorAll('[data-f]')) b.onclick = async () => { if (rec && !await save()) return; get(files[b.dataset.f], b); };
    if ($('save')) $('save').onclick = async e => { const b = e.target, t = b.textContent; if (await save()) { b.textContent = L('Κρατήθηκαν', 'Saved'); setTimeout(() => { b.textContent = t; }, 2000); } };
    if ($('link')) $('link').onclick = async e => { const b = e.target; b.textContent = await copy(home()) ? L('Αντιγράφηκε. Μην τον δώσεις σε άλλον.', 'Copied. Keep it to yourself.') : home(); };
  };
  const save = async () => { const doc = read(); if (!doc) return false; const r = await ask('item', 'PUT', { kind, slug: own.slug, doc }, own.key); if (r.status !== 200) { bad(WHY(r)); return false; } rec = { ...rec, doc: r.doc, until: r.until }; bad(); return true; };
  // makes the order, or brings an existing one up to date, and returns whether it is kept
  const hold = async () => { const doc = read(); if (!doc) return false; if (rec) return save(); const r = await ask('new', 'POST', { kind, doc }); if (r.status !== 201) { bad(WHY(r)); return false; } own = { slug: r.slug, key: r.key }; keep(kind, r.slug, r.key); rec = { doc, until: r.until, paid: false }; show(); return true; };
  const pay = async () => {
    bad(); if (!$('agree').checked) { bad(L('Βάλε το τικ στο κουτάκι για να συνεχίσεις.', 'Please tick the box to go on.')); return $('agree').focus(); }
    $('go').disabled = true; try {
      if (!await hold() || !await ready()) return; const on = await ask('pay');
      if (on.card) { const r = await ask('pay', 'POST', { kind, slug: own.slug }, own.key); if (r.url) return location.assign(r.url); if (r.paid) return location.reload(); return bad(L('Η πληρωμή δεν άνοιξε και δεν χρεώθηκε τίποτα. Δοκίμασε σε λίγο.', 'The payment page didn’t open and nothing was charged. Try again shortly.')); }
      $('how').innerHTML = `${L('Πλήρωσε με IRIS ή κατάθεση. Στείλε μας τον κωδικό', 'Pay by bank transfer. Send us the code')} <strong>${own.slug}</strong>: <a href="tel:${ME.phone.replace(/ /g, '')}">${esc(ME.phone)}</a> (Viber), <a href="mailto:${ME.email}?subject=${encodeURIComponent(p.brand + ' ' + own.slug)}">${esc(ME.email)}</a>. ${L('Τα αρχεία ανοίγουν σε αυτή τη σελίδα.', 'The files will open on this page.')}`; $('done').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } finally { $('go').disabled = false; }
  };
  const start = async () => {
    $('go').onclick = pay;
    if (own?.key) { const r = await ask(`item?k=${kind}&s=${own.slug}`, 'GET', null, own.key); if (r.status === 200) { rec = r; fill(r.doc, !!r.paid); } else { bad(r.status === 401 ? L('Ο σύνδεσμος δεν είναι ολόκληρος. Αντίγραψέ τον ξανά.', 'That link is incomplete. Please copy it again.') : r.status === 404 ? L('Αυτή η παραγγελία δεν υπάρχει πια.', 'That order no longer exists.') : WHY(r)); own = null; } } else own = null;
    show(); return rec;
  };
  return { start, hold, save, bad, get own() { return own; }, get rec() { return rec; } };
};
