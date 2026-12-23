(async () => {
  const { ask, mine, keep, copy } = API, $ = id => document.getElementById(id), f = $('f'), { esc } = CARD, PRICE = PRODUCTS.dekatos.price; let own = mine('dekatos'), rec = null;
  $('icons').innerHTML = Object.entries(CARD.I).map(([k, [n, p]], i) => `<label><input type="radio" name="i" value="${k}" aria-label="${n}"${i ? '' : ' checked'}><span title="${n}">${CARD.icon(k)}</span></label>`).join('');
  $('cols').innerHTML = CARD.C.map(([p, i], k) => `<label><input type="radio" name="c" value="${k}" aria-label="${CARD.COLOURS[k]}"${k ? '' : ' checked'}><span title="${CARD.COLOURS[k]}" style="background:linear-gradient(135deg, ${p} 60%, ${i} 60%)"></span></label>`).join('');
  const x = f.elements, read = () => ({ n: x.n.value.trim(), what: x.what.value.trim(), gift: x.gift.value.trim(), need: +x.need.value, hello: +x.hello.value, i: x.i.value, c: +x.c.value });
  const view = () => { const d = read(); CARD.draw($('view'), { doc: { ...d, n: d.n || 'Το μαγαζί σας', gift: d.gift || 'έναν καφέ' }, s: Math.max(d.hello, 3) }); };
  f.addEventListener('input', view);
  const when = d => new Date(d + 'T12:00Z').toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const copyTo = (b, text) => { b.onclick = async () => { const was = b.textContent; b.textContent = await copy(text) ? 'Αντιγράφηκε' : text; setTimeout(() => { b.textContent = was; }, 2500); }; };
  const run = async () => {
    const o = location.origin + '/dekatos/', card = `${o}karta/?${own.slug}`, till = `${o}tamio/#${own.slug}.${rec.staff}`, home = `${o}ftiakse/?${own.slug}#${own.key}`, st = await ask(`card?shop=${own.slug}&stats`, 'GET', null, own.key), days = Object.entries(st.days || {}), sum = (from, i) => days.filter(([d]) => d >= from).reduce((n, [, v]) => n + v[i], 0), week = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
    $('run').innerHTML = `<div class="box"><h2 style="margin:0">Οι τελευταίες 7 μέρες</h2><div class="nums"><span><b>${sum(week, 1)}</b>σφραγίδες</span><span><b>${sum(week, 0)}</b>νέες κάρτες</span><span><b>${sum(week, 2)}</b>δώρα</span><span><b>${st.cards ?? 0}</b>κάρτες συνολικά</span></div></div>
<div class="box"><h2 style="margin:0">1. Το QR για το ταμείο</h2><p>Τυπώστε το και βάλτε το εκεί που πληρώνει ο κόσμος.</p><div class="qr" id="q"></div><div class="row"><button type="button" class="go" id="print">Εκτύπωση</button><a class="quiet" href="${card}" target="_blank">Δείτε το σαν πελάτης</a></div></div>
<div class="box"><h2 style="margin:0">2. Το κινητό του ταμείου</h2><p>Ανοίξτε αυτόν τον σύνδεσμο μία φορά σε κάθε κινητό που θα βάζει σφραγίδες. Μετά αρκεί η κάμερα.</p><div class="row"><a class="quiet" href="viber://forward?text=${encodeURIComponent('Ταμείο ' + rec.doc.n + ': ' + till)}">Στείλτε στο Viber</a><button type="button" class="quiet" id="c1">Αντιγραφή</button><button type="button" class="quiet" id="swap">Νέος σύνδεσμος, ακυρώστε τον παλιό</button></div></div>
<div class="box" style="background:#ffd84d"><h2 style="margin:0">${rec.paid ? `Πληρωμένη έως ${when(rec.until)}` : rec.live ? `Δοκιμή έως ${when(rec.until)}` : 'Η δοκιμή τελείωσε'}</h2><p>${rec.paid ? 'Αν πληρώσετε νωρίτερα, ο νέος χρόνος προστίθεται στο τέλος.' : 'Οι σφραγίδες που έχουν ήδη μπει μένουν όπως είναι όταν συνεχίσετε.'} ${PRICE} € για έναν χρόνο, χωρίς αυτόματη ανανέωση.</p><button type="button" class="go" id="pay">Ένας χρόνος, ${PRICE} €</button><p id="badpay" role="alert"></p></div>
<div class="box"><h2 style="margin:0">Μόνο για εσάς</h2><p>Κρατήστε τον σύνδεσμο αυτής της σελίδας. Δεν υπάρχει κωδικός, και χωρίς αυτόν δεν ξαναμπαίνετε.</p><div class="row"><a class="quiet" href="viber://forward?text=${encodeURIComponent('Δέκατος, η σελίδα του μαγαζιού μας (μόνο για εμάς): ' + home)}">Στείλτε τον σε εσάς</a><button type="button" class="quiet" id="c2">Αντιγραφή</button></div></div>`;
    $('run').hidden = false; CARD.qr($('q'), card); $('sheet').innerHTML = `<h2>${esc(rec.doc.n)}</h2><p>Σκάναρε και πάρε την κάρτα μας.<br>Με ${rec.doc.need} σφραγίδες κερδίζεις: <b>${esc(rec.doc.gift)}</b></p><div class="qr"></div><p>Χωρίς εφαρμογή</p>`; CARD.qr($('sheet').querySelector('.qr'), card);
    $('print').onclick = () => print(); copyTo($('c1'), till); copyTo($('c2'), home);
    $('swap').onclick = async () => { if (!confirm('Όσα κινητά έχουν τον παλιό σύνδεσμο θα σταματήσουν να βάζουν σφραγίδες.')) return; const r = await ask('item', 'POST', { kind: 'dekatos', slug: own.slug, staff: true }, own.key); if (r.staff) { rec.staff = r.staff; await run(); $('top').textContent = ''; } else $('top').textContent = 'Δεν άλλαξε. Δοκιμάστε ξανά σε λίγο.'; };
    $('pay').onclick = async () => {
      const p = $('badpay'), bad = t => { p.className = 'bad'; p.textContent = t; $('pay').disabled = false; }; $('pay').disabled = true; const on = await ask('pay');
      if (on.card) { const r = await ask('pay', 'POST', { kind: 'dekatos', slug: own.slug }, own.key); return r.url ? location.assign(r.url) : r.paid ? location.reload() : bad('Η πληρωμή δεν άνοιξε. Δεν χρεώθηκε τίποτα. Δοκιμάστε ξανά σε λίγο.'); }
      p.innerHTML = `Πληρώνετε με IRIS ή κατάθεση. Στείλτε μας το <strong>${own.slug}</strong> και την ενεργοποιούμε την ίδια μέρα: <a href="tel:${ME.phone.replace(/ /g, '')}">${ME.phone}</a> (Viber), <a href="mailto:${ME.email}?subject=${encodeURIComponent('Δέκατος ' + own.slug)}">${ME.email}</a>`;
    };
  };
  const load = async () => { const r = await ask(`item?k=dekatos&s=${own.slug}`, 'GET', null, own.key); if (r.status !== 200) return r; rec = r; for (const k of ['n', 'what', 'gift', 'need', 'hello', 'i', 'c']) x[k].value = r.doc[k]; $('h').textContent = 'Αλλαγές στην κάρτα'; $('save').textContent = 'Αποθήκευση'; $('note').textContent = 'Αν αλλάξετε πόσες σφραγίδες θέλει το δώρο, ισχύει και για τις κάρτες που έχουν ήδη δοθεί.'; await run(); view(); return r; };
  f.addEventListener('submit', async e => {
    e.preventDefault(); const doc = read(), bad = (t, el) => { $('bad').textContent = t; el?.focus(); $('save').disabled = false; };
    if (!doc.n) return bad('Γράψτε το όνομα του μαγαζιού.', x.n); if (!doc.gift) return bad('Γράψτε ποιο είναι το δώρο.', x.gift);
    $('bad').textContent = ''; $('save').disabled = true; const r = rec ? await ask('item', 'PUT', { kind: 'dekatos', slug: own.slug, doc }, own.key) : await ask('new', 'POST', { kind: 'dekatos', doc });
    if (r.error === 'no server') return bad('Εδώ βλέπετε μόνο την προεπισκόπηση. Το QR θα δίνεται μόλις ανοίξει η υπηρεσία.');
    if (r.status !== 200 && r.status !== 201) return bad(r.error === 'too many today' ? 'Πάρα πολλές νέες κάρτες σήμερα. Δοκιμάστε αύριο ή γράψτε μας.' : 'Δεν αποθηκεύτηκε. Δοκιμάστε ξανά σε λίγο.');
    if (!rec) { own = { slug: r.slug, key: r.key }; keep('dekatos', r.slug, r.key); }
    await load(); $('save').disabled = false; scrollTo(0, 0);
  });
  if (own?.key) { const r = await load(); if (r.status !== 200) { $('top').textContent = r.status === 401 ? 'Ο σύνδεσμος δεν είναι σωστός. Δείτε αν τον αντιγράψατε ολόκληρο.' : r.status === 404 ? 'Αυτή η κάρτα δεν υπάρχει πια. Μπορείτε να φτιάξετε καινούργια.' : 'Δεν φορτώνει. Δείτε τη σύνδεσή σας και ανοίξτε ξανά τη σελίδα.'; if (r.status !== 404) f.hidden = $('h').hidden = true; own = null; } }
  else if (own) { $('top').textContent = 'Για να ανοίξετε την κάρτα του μαγαζιού χρειάζεται ο ιδιωτικός σύνδεσμος, αυτός που στείλατε στον εαυτό σας.'; own = null; }
  view();
})();
