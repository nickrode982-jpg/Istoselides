(async () => {
  const $ = id => document.getElementById(id), L = LABEL, num = s => { const v = parseFloat(String(s).replace(',', '.')); return v >= 0 && v < 10000 ? v : null; };
  const SAY = { oil: 'Το λάδι σου είναι καλό. Δείξ’ το.', honey: 'Το μέλι σου είναι καλό. Δείξ’ το.', food: 'Το έφτιαξες εσύ. Να φαίνεται.' }, GLASS = { oil: ['#8c9a1e', '#1c1c1c'], honey: ['#d98207', '#e9b83a'], food: ['#c2451d', '#f2efe8'] };
  const SET = {
    oil: { k: 'oil', fmt: 'bottle', art: 0, p: 1, f: 0, name: 'Αυγή', brand: 'Κτήμα Τάδε', legal: 'Εξαιρετικό παρθένο ελαιόλαδο', net: 500, unit: 'ml', origin: 'Ελλάδα', ing: '', store: 'Φυλάσσεται σε δροσερό και σκιερό μέρος.', who: '', bb: '', lot: '', ean: '', nu: null, dir: false, story: 'Μαζεύουμε νωρίς, τον Οκτώβριο, όταν ο καρπός είναι ακόμη πράσινος. Βγαίνει λιγότερο. Γι’ αυτό καίει λίγο στον λαιμό και μυρίζει κομμένο χόρτο.' },
    honey: { k: 'honey', fmt: 'jar', art: 4, p: 2, f: 1, name: 'Βουνίσιο', brand: 'Μέλισσες Τάδε', legal: 'Θυμαρίσιο μέλι', net: 450, unit: 'g', origin: 'Ελλάδα', ing: '', store: 'Αν κρυσταλλώσει, ζέστανέ το σε νερό έως 40 °C.', who: '', bb: '', lot: '', ean: '', nu: null, dir: false, story: 'Σαράντα κυψέλες, ένα βουνό, ένας τρύγος τον χρόνο.' },
    food: { k: 'food', fmt: 'pot', art: 5, p: 4, f: 2, name: 'Της γιαγιάς', brand: 'Κουζίνα Τάδε', legal: 'Μαρμελάδα βερίκοκο', net: 200, unit: 'g', origin: '', ing: 'Βερίκοκα 60 %, ζάχαρη, χυμός λεμονιού.', store: 'Μετά το άνοιγμα στο ψυγείο.', who: '', bb: '', lot: '', ean: '', nu: { fat: 0.2, sat: 0, carb: 55, sug: 54, pro: 0.5, salt: 0.01 }, dir: false, story: 'Βράζει σε χαλκό, λίγη λίγη.' },
  };
  let d = structuredClone(SET.oil), view3 = BOTTLE($('b3')), soon, flat = !view3, touched = false;
  const FIELDS = ['name', 'brand', 'story', 'legal', 'origin', 'ing', 'store', 'who', 'bb', 'lot', 'ean', 'unit'];
  const pic = document.createElement('canvas');
  const press = (box, on) => { for (const b of box.children) b.setAttribute('aria-pressed', String(b.dataset.v === String(on))); };
  const mark = ok => (ok ? '<svg viewBox="0 0 24 24" role="img" aria-label="Εντάξει"><circle cx="12" cy="12" r="12" fill="currentColor"/><path d="M6.5 12.5l4 4 7-8" fill="none" stroke="var(--bg)" stroke-width="2.6"/></svg>' : '<svg viewBox="0 0 24 24" role="img" aria-label="Λείπει"><circle cx="12" cy="12" r="10.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="4 3.4"/></svg>');
  const paint = () => {
    const F = L.FMT[d.fmt], s = L.sheet(d), c = L.P[d.p], root = document.documentElement.style, k = Math.min(10, 2048 / F.w); root.setProperty('--bg', c.bg); root.setProperty('--ink', c.ink); root.setProperty('--on', c.ink === '#ffffff' || c.ink === '#f7ffe9' ? '#111' : c.ink);
    if (view3) { pic.width = Math.round(F.w * k); pic.height = Math.round(F.h * k); const g = pic.getContext('2d'); INK.paint(g, s, k); view3.shape(F); view3.dye(...GLASS[d.k]); view3.wear(pic); }
    $('flat').innerHTML = INK.svg(s, { label: `Ετικέτα: ${d.name}` }) + `<p>${F.w} × ${F.h} χιλιοστά. Η ζωγραφιά μπροστά, οι ενδείξεις δεξιά, η ιστορία αριστερά.</p>`;
    const list = L.check(d, s); $('law').innerHTML = list.sort((a, b) => a.ok - b.ok).map(x => `<li>${mark(x.ok)}<b>${x.t}</b><p>${x.why}</p></li>`).join(''); if (s.fits === 'story') $('law').insertAdjacentHTML('afterbegin', `<li>${mark(false)}<b>Η ιστορία δεν χωράει</b><p>Κόψε λίγα λόγια ή διάλεξε μεγαλύτερη συσκευασία.</p></li>`);
    $('eh').textContent = d.ean && !L.ean(d.ean) ? 'Ο αριθμός δεν βγαίνει σωστός. Θέλει 13 ψηφία και το τελευταίο είναι ψηφίο ελέγχου.' : '';
    if (d.nu) { const e = L.energy(d.nu); $('en').textContent = `Ενέργεια: ${e[0]} kJ, ${e[1]} kcal.`; } else $('en').textContent = 'Γράψε τις τιμές της ανάλυσής σου. Τα kJ και τα kcal τα υπολογίζουμε εμείς.';
    s.missing = list.filter(x => !x.ok).map(x => x.t); return s;
  };
  const show = () => { cancelAnimationFrame(soon); soon = requestAnimationFrame(paint); };
  const arts = () => { const c = L.P[d.p]; [...$('arts').children].forEach((b, i) => { const s = INK.sheet(60, 60); s.ground(c.bg); s.clip(INK.rect(0, 0, 60, 60)); L.ART[L.ARTS[i]](s, 0, 0, 60, 60, c, (() => { let q = 7 + i * 13; return () => ((q = (q * 16807) % 2147483647) / 2147483647); })(), d); s.end(); b.innerHTML = INK.svg(s) + L.ARTS[i]; }); };
  const sync = () => { for (const f of FIELDS) $(f).value = d[f]; $('net').value = d.net ? String(d.net).replace('.', ',') : ''; $('dir').checked = d.dir; for (const i of document.querySelectorAll('[data-n]')) i.value = d.nu ? String(d.nu[i.dataset.n]).replace('.', ',') : ''; kind(); };
  const kind = () => { $('h').textContent = SAY[d.k]; $('legals').innerHTML = L.KIND[d.k].legal.map(x => `<option value="${x}">`).join(''); $('li').hidden = d.k !== 'food'; $('nus').hidden = d.k === 'honey'; $('lo').firstChild.textContent = d.k === 'honey' ? 'Χώρα καταγωγής' : 'Προέλευση'; press($('k'), d.k); press($('fmt'), d.fmt); press($('arts'), d.art); press($('dyes'), d.p); press($('fonts'), d.f); arts(); show(); };
  const opt = (box, list, go) => { for (const [v, t] of list) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.innerHTML = t; b.onclick = () => go(v); $(box).append(b); } };
  // another product brings its own sample, but never over words someone wrote
  opt('k', Object.entries(L.KIND).map(([k, v]) => [k, v.t]), k => { if (!touched) { d = structuredClone(SET[k]); sync(); } else { d.k = k; if (k !== 'oil' && d.legal in { 'Εξαιρετικό παρθένο ελαιόλαδο': 1 }) { d.legal = L.KIND[k].legal[0]; } sync(); } view3?.spin(7); });
  opt('fmt', Object.entries(L.FMT).map(([k, v]) => [k, v.t]), k => { d.fmt = k; kind(); view3?.spin(6); });
  opt('arts', L.ARTS.map((t, i) => [i, t]), i => { d.art = i; kind(); view3?.face(-.2); });
  opt('dyes', L.P.map((c, i) => [i, '']), i => { d.p = i; kind(); }); [...$('dyes').children].forEach((b, i) => { const c = L.P[i]; b.setAttribute('aria-label', c.t); b.title = c.t; b.style.cssText = `--x:${c.bg};--y:${c.a};--z:${c.b}`; });
  opt('fonts', ['Χοντρά', 'Στενά', 'Κομψά', 'Καθαρά'].map((t, i) => [i, t]), i => { d.f = i; kind(); });
  $('luck').onclick = () => { const r = n => Math.floor(Math.random() * n), was = `${d.art}${d.p}`; do { d.art = r(L.ARTS.length); d.p = r(L.P.length); d.f = r(4); } while (`${d.art}${d.p}` === was); kind(); view3?.spin(9); };
  $('f').addEventListener('submit', e => e.preventDefault());
  $('f').addEventListener('input', e => {
    const t = e.target; if (t.id === 'agree') return; touched = true; if (FIELDS.includes(t.id)) d[t.id] = t.value; else if (t.id === 'net') d.net = num(t.value) || 0; else if (t.id === 'dir') d.dir = t.checked;
    else if (t.dataset.n) { const v = [...document.querySelectorAll('[data-n]')].map(i => [i.dataset.n, num(i.value)]); d.nu = v.every(([, x]) => x !== null && x <= 100) ? Object.fromEntries(v) : null; }
    show(); if (t.id === 'name' && d.art === 7) arts();
  });
  // whatever one writes turns to face them
  const FACE = { story: 1.9, origin: -1.9, ing: -1.9, store: -1.9, who: -1.9, bb: -1.9, lot: -1.9, ean: 1.9, name: 0, brand: 0, legal: 0, net: 0 }, face = a => { if (view3) view3.face(-a + 0); };
  $('f').addEventListener('focusin', e => { const a = e.target.dataset.n ? 1.9 : FACE[e.target.id]; if (a !== undefined) face(-a); });
  const turn = document.querySelector('.turn'); turn.onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t; flat = t === 'flat' || !view3; for (const x of turn.children) x.setAttribute('aria-pressed', String(x === b)); $('flat').hidden = !flat; document.querySelector('.stage').classList.toggle('flat', flat); if (!flat) face({ 0: 0, info: 1.9, story: -1.9 }[t]); };
  if (!view3) { $('flat').hidden = false; document.querySelector('.stage').classList.add('flat'); }
  $('cwho').textContent = [ME.firm, ME.phone, ME.email].filter(Boolean).join(', ');
  await INK.load(['Oi', 'Narrow500', 'Narrow800', 'Display800', 'Geologica600', 'Literata500', 'Commissioner500']); sync();
  const S = SHOP({ kind: 'etiketa', read: () => { const s = paint(); if (!d.name.trim()) { $('bad').textContent = 'Γράψε ένα όνομα για την ετικέτα.'; $('name').focus(); return null; } if (d.ean && !L.ean(d.ean)) { $('bad').textContent = 'Διόρθωσε ή σβήσε τον γραμμωτό κώδικα.'; $('ean').focus(); return null; } if (s.missing.length || s.fits !== true) { $('bad').textContent = `Πριν την πάρεις, συμπλήρωσε: ${[...s.missing, s.fits === 'story' && 'πιο σύντομη ιστορία'].filter(Boolean).join(', ')}.`; return null; } return d; }, fill: x => { d = { ...structuredClone(SET[x.k]), ...x }; touched = true; sync(); }, files: [{ f: 'print', label: 'PDF για τον τυπογράφο', name: x => `${x.name} ${L.FMT[x.fmt].w}x${L.FMT[x.fmt].h}.pdf` }, { f: 'a4', label: 'Δοκιμή σε Α4', name: x => `${x.name} δοκιμή A4.pdf` }] });
  S.start();
})();
