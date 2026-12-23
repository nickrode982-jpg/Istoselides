(async () => {
  const { ask, store, copy } = API, $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), say = t => { $('msg').textContent = t; }, euro = n => n.toLocaleString('el-GR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  let token = store.get('office'), data;
  for (const [k, p] of Object.entries(PRODUCTS)) $('kind').add(new Option(p.brand, k));
  const patch = async (b, done) => { const r = await ask('office', 'PATCH', b, token); if (r.error) return say('Δεν έγινε. Δοκιμάστε ξανά.'); await load(); say(done(r)); };
  const list = () => {
    const q = $('q').value.trim().toLowerCase(), k = $('kind').value, rows = data.items.filter(x => (!k || x.kind === k) && (!q || `${x.n} ${x.slug}`.toLowerCase().includes(q)));
    $('list').innerHTML = rows.length ? `<table><thead><tr><th>Όνομα</th><th>Επιχείρηση</th><th>Από</th><th>Έως</th><th>Πληρωμές</th><th></th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(x.n)}<br><small>${x.slug}</small></td><td>${PRODUCTS[x.kind].brand}</td><td>${x.made}</td><td>${x.until}</td><td>${x.pays.map(p => `${euro(p.sum)}${p.test ? ' (δοκιμή)' : ''}`).join('<br>') || (x.waiting ? 'άνοιξε την πληρωμή' : x.paid ? 'πληρωμένο' : 'δοκιμή')}</td><td data-id="${x.id}"><button data-do="paid">Πληρώθηκε</button><button data-do="key">Νέος ιδιωτικός σύνδεσμος</button><button data-do="remove">Διαγραφή</button></td></tr>`).join('')}</tbody></table>` : '<p>Κανένας πελάτης εδώ.</p>';
  };
  const money = () => {
    const pays = [...data.items.flatMap(x => x.pays.map(p => ({ ...p, kind: x.kind }))), ...data.income].filter(p => !p.test), months = [...new Set(pays.map(p => p.at.slice(0, 7)))].sort().reverse().slice(0, 12), sum = (m, k) => pays.filter(p => p.at.startsWith(m) && (!k || p.kind === k)).reduce((n, p) => n + p.sum, 0);
    $('money').innerHTML = pays.length ? `<table><thead><tr><th>Μήνας</th>${Object.values(PRODUCTS).map(p => `<th>${p.brand}</th>`).join('')}<th>Σύνολο</th></tr></thead><tbody>${months.map(m => `<tr><td>${m}</td>${Object.keys(PRODUCTS).map(k => `<td>${euro(sum(m, k))}</td>`).join('')}<td><b>${euro(sum(m))}</b></td></tr>`).join('')}</tbody></table>` : '<p>Καμία πληρωμή ακόμη.</p>';
  };
  const load = async () => {
    const r = await ask('office', 'GET', null, token); if (!r.items) { $('all').hidden = true; $('all').style.display = 'none'; $('in').hidden = false; if (r.status === 401) store.set('office', null); say(r.status === 503 ? 'Βάλτε ADMIN_PASSWORD, 12 χαρακτήρες και πάνω, στις μεταβλητές του Netlify.' : r.status === 401 ? '' : 'Δεν φορτώνει. Δείτε τη σύνδεσή σας.'); return; }
    data = r; $('in').hidden = true; $('all').hidden = false; $('all').style.display = 'grid'; money(); list();
    const w = [!r.card && 'Δεν έχει μπει STRIPE_KEY: οι πελάτες πληρώνουν με IRIS ή κατάθεση και πατάτε εδώ «Πληρώθηκε».', r.card === 'test' && 'Το STRIPE_KEY είναι δοκιμαστικό: ανοίγει τα προϊόντα χωρίς να εισπράττετε. Βάλτε το κανονικό πριν ανοίξετε.', !r.mail && 'Δεν έχουν μπει MAIL_USER και MAIL_PASS: δεν στέλνεται στον πελάτη ο ιδιωτικός του σύνδεσμος, ούτε σε εσάς ειδοποίηση.'].filter(Boolean);
    $('warn').innerHTML = w.map(t => `<p class="warn">${t}</p>`).join('');
  };
  $('in').addEventListener('submit', async e => { e.preventDefault(); say('Μια στιγμή…'); const r = await ask('office', 'POST', { password: $('pw').value }); $('pw').value = ''; if (!r.token) return say(r.status === 401 ? 'Λάθος κωδικός.' : r.status === 503 ? 'Βάλτε ADMIN_PASSWORD, 12 χαρακτήρες και πάνω, στις μεταβλητές του Netlify.' : 'Δεν ανοίγει. Δείτε τη σύνδεσή σας.'); token = r.token; store.set('office', token); say(''); load(); });
  $('out').onclick = () => { store.set('office', null); location.reload(); }; $('q').oninput = $('kind').onchange = list;
  $('list').onclick = e => {
    const id = e.target.closest('td')?.dataset.id, act = e.target.dataset.do; if (!act) return; const x = data.items.find(i => i.id === id), p = PRODUCTS[x.kind];
    if (act === 'paid') { const s = prompt(`Πόσα εισπράξατε από «${x.n}»;`, p.price); if (s === null) return; const sum = +s.replace(',', '.'); if (!(sum >= 0)) return say('Γράψτε το ποσό με αριθμούς.'); patch({ paid: id, sum }, r => `Σημειώθηκε. Ισχύει έως ${r.until}. Θυμηθείτε το παραστατικό.`); }
    if (act === 'key' && confirm(`Ο παλιός σύνδεσμος για «${x.n}» θα σταματήσει. Βεβαιωθείτε ότι μιλάτε με τον ίδιο τον πελάτη.`)) patch({ key: id }, r => { const u = `${location.origin}${p.own}?${x.slug}#${r.key}`; copy(u); return `Ο νέος σύνδεσμος, για να τον στείλετε στον πελάτη: ${u}`; });
    if (act === 'remove' && confirm(`Θα σβηστούν όλα για «${x.n}». Δεν γυρίζει πίσω. Οι πληρωμές μένουν στα έσοδα.`)) patch({ remove: id }, () => 'Σβήστηκε.');
  };
  if (token) load();
})();
