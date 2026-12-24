// The table of allergens for the wall or the menu folder. The owner ticks every box: the page never suggests what a dish contains, because a wrong guess here can hurt someone.
{
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// the fourteen, in the order of the EU list, as on the menus made here
const AL = [['Γλουτένη', 'Gluten'], ['Καρκινοειδή', 'Crustaceans'], ['Αυγά', 'Eggs'], ['Ψάρι', 'Fish'], ['Αράπικα φιστίκια', 'Peanuts'], ['Σόγια', 'Soya'], ['Γάλα', 'Milk'], ['Ξηροί καρποί', 'Nuts'], ['Σέλινο', 'Celery'], ['Μουστάρδα', 'Mustard'], ['Σουσάμι', 'Sesame'], ['Θειώδη', 'Sulphites'], ['Λούπινο', 'Lupin'], ['Μαλάκια', 'Molluscs']];
// what is pasted, line by line: yes = dishes, no = lines to ask about. A title is taken for one without a question only when a dish stands right under it
const one = l => DISHES.groups[0].i.find(d => DOC.plain(d.el) === DOC.plain(l.replace(/[:\s]+$/, '')))?.el || (/^κυριως:?$/.test(DOC.plain(l)) ? 'Κυρίως' : undefined), name = l => one(l) || (/ (?:και|&) /i.test(l) && l.split(/ (?:και|&) /i).every(one) ? l.replace(/[:\s]+$/, '') : undefined), bare = s => DOC.plain(s.replace(/1\/2|½/g, 'μισο').replace(/1\/4|¼/g, 'τεταρτο')).replace(/μιση(?!σ)/g, 'μισο').replace(/ευρω|[^α-ωa-z]/g, '');
// «*κατεψυγμένο» at the foot says what the asterisk beside a dish means: it is no dish, and the asterisk stays. Around a whole line («*Σαλάτες*») it is only bold
const LEGEND = DISHES.LEGEND;
const read = raw => { const r = reads(raw), marked = r.yes.some(x => /\*/.test(x.n)); if (r.star && !marked) r.no.push(...raw.split('\n').filter(x => LEGEND.test(DOC.plain(x))).map(x => ({ n: x.replace(/^[\s(*):=]+|[\s)]+$/g, ''), g: '', e: '', de: '', fr: '' }))); return { ...r, star: r.star && marked }; };
const reads = raw => { const rows = raw.replace(/\(\*\)/g, '*').replace(/\*\*([^*\n]+)\*\*/g, '$1').split('\n').map(x => (/^\s*\*/.test(x) ? x : x.replace(/\*{2,}/, '*'))), star = rows.some(x => LEGEND.test(DOC.plain(x))), all = rows.filter(x => !LEGEND.test(DOC.plain(x))).map(x => x.replace(/^\s*\*.*\*\s*$/.test(x) || !/\*\s*$/.test(x) || !star ? /^[\s\-–•*·=_#]+|[\s*=_#]+$/g : /^[\s\-–•*·=_#]+|[\s=_#]+$/g, '')), lines = all.filter(x => /[α-ωa-z]{2}/i.test(DOC.plain(x))), no = [], row = (n, g, w = DISHES.find(n) || {}) => ({ n: n.trim().slice(0, 100), g, e: w.en || '', de: w.de || '', fr: w.fr || '' }); let g = '', at = 0;
  // «Τοστ» over «Φάβα» may be a toast without its price; over «Τοστ με τυρί» it is a title
  const heads = (l, next) => next && !name(next) && !(DISHES.isDish(l) && !bare(next).includes(bare(l).slice(0, 4)) && DISHES.find(next.replace(/\s*\d.*$/, '')));
  const found = /\d/.test(raw) ? DISHES.parse(all.join('\n')).flatMap(x => x.i.map(i => ({ ...row(i.n.el, x.n.el === 'Κατάλογος' ? '' : x.n.el, i.n), d: i.d, p: i.p, kg: i.kg === true }))).filter(x => x.n) : [];
  if (!found.length) { const yes = []; lines.forEach((l, i) => { if (!name(l)) return yes.push(row(l, g)); if (!heads(l, lines[i + 1])) no.push(row(l, g)); g = name(l); }); return { yes, no, star }; }
  // a line with a number holds the dish whose name is in it, unless a later line is that very name; without a number it has to be the name itself, or «Φέτα ψητή» would hide behind «Φέτα 4»
  const same = (l, x) => bare(l) === bare(x.n), from = (l, x) => { const c = bare(x.n.replace(/\s*\([^)]*\)$/, '')); return same(l, x) || (/\d/.test(l) && !!c && bare(l).includes(c)); };
  lines.forEach((l, n) => { const rest = lines.slice(n + 1); let k = found.findIndex((x, i) => i >= at && from(l, x)); if (k >= 0 && !same(l, found[k]) && rest.some(m => same(m, found[k]))) k = -1;
    // the name alone and then the name with its price: the second is the dish
    if (k >= 0 && !/\d/.test(l)) { const x = found[k], later = rest.filter(m => /\d/.test(m) && same(m, x)).length; if (later && later >= found.slice(k).filter(y => bare(y.n) === bare(x.n)).length) k = -1; }
    if (k < 0) { const title = name(l) && heads(l, lines[n + 1]); if (!title) no.push(row(l, g)); g = found.slice(at).find(x => bare(x.g) && bare(x.g) === bare(l))?.g || (title ? name(l) : g); return; }
    g = found[k].g; at = k + 1; while (found[at] && /\d/.test(l) && found[at].g === g && from(l, found[at]) && !rest.some(m => from(m, found[at]))) at++; });
  return { yes: found, no, star }; };
// the same dishes, prices and ticks as a menu for the builder, which counts the fourteen from 1
const menu = (n, list, star) => { const g = []; for (const x of list) { if (!g.length || g.at(-1).k !== x.g) { const el = x.g || (g.length ? 'Άλλα' : 'Κατάλογος'); g.push({ k: x.g, n: { ...(DISHES.find(el, true) || (x.g ? {} : { en: 'More', de: 'Weiteres', fr: 'Autres' })), el }, i: [] }); } g.at(-1).i.push({ n: { el: x.n, en: x.e, de: x.de, fr: x.fr }, d: x.d, p: x.p, kg: x.kg, al: x.a.map(i => i + 1) }); }
  return DOC.clean({ t: 'menu', n, langs: DOC.LANGS, g, ...(star && { note: DISHES.parse('Φάβα* 5\n*κατεψυγμένο').note }) }); };
globalThis.ALLERGENS = { read, menu, AL };

if (globalThis.document?.getElementById('a-f')) {
const MAX = 120, KEY = 'allergens'; let list = [], out = [], open = 0, star = false;
// out = lines that were pasted and are not in the table: the owner says for each whether it is a dish, and until then nothing is printed
const load = () => { const k = SITE.store.get(KEY) || {}, row = x => ({ n: x.n.slice(0, 100), g: typeof x.g === 'string' ? x.g.slice(0, 80) : '', ...Object.fromEntries(['e', 'de', 'fr'].map(l => [l, typeof x[l] === 'string' ? x[l].slice(0, 160) : ''])), d: x.d && typeof x.d === 'object' ? x.d : {}, p: Number.isFinite(x.p) ? x.p : null, kg: x.kg === true }), all = a => Array.isArray(a) ? a.filter(x => x && typeof x.n === 'string') : [];
  list = all(k.list).slice(0, MAX).map(x => ({ ...row(x), a: Array.isArray(x.a) ? x.a.filter(i => AL[i]) : [], no: x.no === true })); out = all(k.out).slice(0, 300).map(row); star = k.star === true; $('a-n').value = typeof k.name === 'string' ? k.name.slice(0, 60) : ''; };
const done = x => x.no || x.a.length > 0, says = x => x.no ? 'Κανένα από τα 14' : x.a.length ? AL.filter((_, i) => x.a.includes(i)).map(a => a[0]).join(', ') : 'Δεν το έχετε σημειώσει';
const save = () => SITE.store.set(KEY, list.length || out.length || $('a-n').value ? { name: $('a-n').value, list, out, star } : null);
function sheet() {
  const left = list.filter(x => !done(x)).length; $('a-tools').hidden = !list.length; $('a-pr').disabled = $('a-menu').disabled = !list.length || left > 0 || out.length > 0;
  $('a-out').hidden = !out.length; $('a-out').innerHTML = out.length ? `<h3>Είναι πιάτα κι αυτά;</h3><p class="hint">Δεν είχαν τιμή ή μοιάζουν με τίτλο. Πατήστε όσα είναι πιάτα.</p><div class="chips">${out.map((x, k) => `<button type="button" class="pill" data-o="${k}">${esc(x.n)}</button>`).join('')}</div><div class="acts"><button type="button" class="btn o" data-rest>${out.length === 1 ? 'Δεν είναι πιάτο' : 'Τα υπόλοιπα δεν είναι πιάτα'}</button></div>` : '';
  $('a-left').textContent = !list.length ? '' : out.length ? 'Πείτε πρώτα ποια από τα παραπάνω είναι πιάτα.' : left ? `${left === 1 ? 'Μένει 1 πιάτο' : `Μένουν ${left} πιάτα`} χωρίς σημείωση. Αν ένα πιάτο δεν έχει κανένα, πατήστε «Κανένα από τα 14».` : 'Όλα τα πιάτα είναι σημειωμένα.';
  $('sheet').innerHTML = left || out.length || !list.length ? '' : `<h2>${esc($('a-n').value.trim() || 'Αλλεργιογόνα')}</h2><p>Αλλεργιογόνα στα πιάτα μας. Αν έχετε αλλεργία, πείτε το μας πριν παραγγείλετε.<br><span lang="en">Allergens in our dishes. If you have an allergy, please tell us before you order.</span></p><table><thead><tr><th></th>${AL.map(([g, e], i) => `<th><span>${i + 1}. ${g}<i lang="en">${e}</i></span></th>`).join('')}</tr></thead><tbody>${list.map((x, k) => `${x.g !== (k ? list[k - 1].g : '') ? `<tr class="g"><th colspan="15">${esc(x.g || 'Άλλα')}</th></tr>` : ''}<tr><th>${esc(x.n)}${x.e ? `<i lang="en">${esc(x.e)}</i>` : ''}${x.no ? '<i>Κανένα από τα 14 <span lang="en">(none of the 14)</span></i>' : ''}</th>${AL.map((_, i) => `<td>${x.a.includes(i) ? i + 1 : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>${star && list.some(x => /\*/.test(x.n)) ? '<p>* Κατεψυγμένο <span lang="en">(frozen)</span></p>' : ''}<small>${new Date().toLocaleDateString('el-GR')}</small>`;
}
function draw() {
  $('a-list').innerHTML = list.map((x, k) => `<details${k === open ? ' open' : ''} data-d="${k}"><summary><b>${esc(x.n)}${x.g ? `<small>${esc(x.g)}</small>` : ''}</b>${x.e ? `<i lang="en">${esc(x.e)}</i>` : ''}<span class="${done(x) ? '' : 'todo'}">${says(x)}</span></summary><div class="chips" role="group" aria-label="${esc(x.n)}">${AL.map(([g], i) => `<label class="chip"><input type="checkbox" data-i="${i}"${x.a.includes(i) ? ' checked' : ''}><span>${g}</span></label>`).join('')}<label class="chip"><input type="checkbox" data-no${x.no ? ' checked' : ''}><span>Κανένα από τα 14</span></label></div><div class="acts"><button type="button" class="btn o" data-next>${k < list.length - 1 ? 'Επόμενο πιάτο' : 'Τέλος'}</button><button type="button" class="lnk" data-del>Βγάλτε το</button></div></details>`).join('');
  sheet();
}
const row = e => e.target.closest('[data-d]');
$('a-list').onchange = e => { const d = row(e), x = list[+d.dataset.d], i = e.target.dataset.i;
  if (i === undefined) { x.no = e.target.checked; if (x.no) x.a = []; } else { x.a = e.target.checked ? [...x.a, +i].sort((a, b) => a - b) : x.a.filter(k => k !== +i); if (x.a.length) x.no = false; }
  d.querySelectorAll('input').forEach(b => { b.checked = b.dataset.i === undefined ? x.no : x.a.includes(+b.dataset.i); }); const s = d.querySelector('summary span'); s.textContent = says(x); s.className = done(x) ? '' : 'todo'; save(); sheet(); };
$('a-list').onclick = e => { const d = row(e); if (!d) return; const k = +d.dataset.d;
  if (e.target.matches('[data-next]')) { d.open = false; const n = $('a-list').children[k + 1]; if (n) { n.open = true; n.querySelector('summary').focus({ preventScroll: true }); n.scrollIntoView({ block: 'center' }); } else { $('a-pr').scrollIntoView({ block: 'center' }); $('a-left').focus({ preventScroll: true }); } }
  if (e.target.matches('[data-del]')) { list.splice(k, 1); open = Math.min(k, list.length - 1); save(); draw(); ($('a-list').children[open]?.querySelector('summary') || $('a-t')).focus(); } };
// what is pasted is added; a dish that is already there keeps its ticks. The same name in two sections is two dishes
// «Γαρίδες» and later «Γαρίδες*» is one dish that got its asterisk; both in the same menu are two, fresh and frozen
const inOrder = () => { const secs = [...new Set(list.map(y => y.g))]; list.sort((a, b) => secs.indexOf(a.g) - secs.indexOf(b.g)); };
const exact = x => DOC.plain(x.g + '|' + x.n).replace(/\s*\*+/g, '*'), loose = x => exact(x).replace(/\*/g, '');
const keys = (...lists) => { const two = new Set(lists.flatMap(a => { const seen = new Map(); return a.filter(x => { const k = loose(x), was = seen.get(k); seen.set(k, exact(x)); return was !== undefined && was !== exact(x); }).map(loose); })); return x => (two.has(loose(x)) ? exact(x) : loose(x)); };
$('a-add').onclick = () => { if (list.length && !$('a-t').value.trim()) return $('a-t').focus(); const { yes, no, star: said } = read($('a-t').value); let marks = 0, news = 0;
  // a list that was pasted without its sections gets them from the fuller menu
  for (const y of list) if (!y.g) { const same = yes.filter(x => loose({ ...x, g: '' }) === loose(y)); if (same.length === 1 && same[0].g && !list.some(x => loose(x) === loose(same[0]))) { y.g = same[0].g; news++; } }
  const key = keys(yes, list), names = new Set(list.map(x => DOC.plain(x.n))), have = new Set(list.map(key)), fresh = yes.filter(x => !have.has(key(x)) && (x.g || !names.has(DOC.plain(x.n))) && have.add(key(x))), room = fresh.slice(0, MAX - list.length), was = new Set([...have, ...out.map(key)]), ask = no.filter(x => !was.has(key(x)) && was.add(key(x)));
  if (fresh.length > room.length) { $('a-msg').textContent = `Χωράνε ως ${MAX} πιάτα και αυτά είναι ${list.length + fresh.length}. Κάντε δύο πίνακες, π.χ. φαγητά και ποτά.`; return; }
  const met = new Set(); for (const x of yes) if (!met.has(key(x))) { met.add(key(x)); for (const y of list) if (key(y) === key(x)) { if (/\*/.test(x.n) && !/\*/.test(y.n)) { y.n = `${y.n.slice(0, 99)}*`; marks++; } if (Number.isFinite(x.p) && (y.p !== x.p || y.kg !== x.kg)) { if (Number.isFinite(y.p)) news++; Object.assign(y, { p: x.p, kg: x.kg, d: x.d }); } } }
  if (marks || news || (said && !star)) { star ||= said; save(); draw(); }
  if (!room.length && !ask.length) { $('a-msg').textContent = yes.length ? `Τα έχετε ήδη στη λίστα.${marks ? ' Μπήκε ο αστερίσκος.' : ''}${news ? ' Πήραν ό,τι άλλαξε.' : ''}` : 'Γράψτε ένα πιάτο σε κάθε γραμμή.'; return; }
  const add = room.map(x => ({ ...x, a: [], no: false })); list.push(...add); inOrder(); open = list.indexOf(add[0]); out.push(...ask); $('a-t').value = ''; $('a-msg').textContent = `${room.length === 1 ? 'Μπήκε 1 πιάτο' : `Μπήκαν ${room.length} πιάτα`}.${yes.length > fresh.length ? ` ${yes.length - fresh.length === 1 ? 'Το 1 υπήρχε' : `Τα ${yes.length - fresh.length} υπήρχαν`} ήδη.` : ''}${ask.length ? ` Για ${ask.length === 1 ? 'μία γραμμή' : ask.length + ' γραμμές'} σας ρωτάω πιο κάτω.` : ''}`; save(); draw();
  const to = ask.length ? $('a-out') : $('a-list').children[open]; (ask.length ? to.querySelector('.pill') : to.querySelector('summary')).focus({ preventScroll: true }); to.scrollIntoView({ block: 'center' }); };
// a line that turns out to be a dish goes after the others of its section
// If it had been taken for the title of the dishes under it, they lose that title
$('a-out').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('rest' in b.dataset) out = []; else { if (list.length >= MAX) return; const [x] = out.splice(+b.dataset.o, 1); for (const y of [...list, ...out]) if (y.g && DOC.plain(y.g) === DOC.plain(x.n)) y.g = x.g; const dish = { ...x, a: [], no: false }; list.push(dish); inOrder(); open = list.indexOf(dish); } save(); draw(); ($('a-out').querySelector('.pill') || $('a-list').querySelector('details[open] summary') || $('a-t')).focus(); };
// the same table open in a second window follows, so neither writes over the other
addEventListener('pageshow', e => { if (e.persisted) { load(); draw(); } });
addEventListener('storage', e => { if (e.key === 'kato-' + KEY || e.key === null) { load(); draw(); } });
$('a-n').oninput = () => { save(); sheet(); }; $('a-f').onsubmit = e => e.preventDefault();
$('a-pr').onclick = () => { SITE.hit('print'); print(); };
// a new draft in the menu builder, beside whatever is already there
$('a-menu').onclick = e => { e.target.disabled = true; const id = '~' + Date.now(); if (SITE.store.set('draft-menu-' + id, { doc: menu($('a-n').value, list, star), page: null, dirty: false }) === false) { e.target.disabled = false; return; } SITE.store.set('now-menu', id); try { sessionStorage.setItem('kato-now-menu', id); } catch {} location.href = '../katalogos/#build'; };
let sure; $('a-0').onclick = e => { if (!sure) { e.target.textContent = 'Σίγουρα; Πατήστε ξανά'; sure = setTimeout(() => { sure = 0; e.target.textContent = 'Σβήστε τα όλα'; }, 4000); return; } clearTimeout(sure); sure = 0; e.target.textContent = 'Σβήστε τα όλα'; list = []; out = []; star = false; save(); draw(); $('a-t').focus(); };
load(); draw();
}
}
