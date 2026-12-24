// What a new customer has to send: which of the two, what is written (kept on this device) and one message with all of it. Without this file the page reads as a list.
{
const $ = i => document.getElementById(i), lists = [...document.querySelectorAll('[data-list]')], str = x => typeof x === 'string' ? x : '';
const names = lists.map(l => l.dataset.list); let k = '', v = {}, ok = true, sure;
const fields = () => [...lists.find(l => l.dataset.list === k).querySelectorAll('[data-f]')], label = f => f.closest('label').firstChild.textContent.trim();
const calm = () => { clearTimeout(sure); sure = 0; $('s-0').textContent = 'Από την αρχή'; };
const count = () => { const all = fields(), n = all.filter(f => f.value.trim()).length; $('s-n').textContent = n ? `${n} από ${all.length}. Μένουν σε αυτή τη συσκευή.` : 'Όλα είναι προαιρετικά.'; $('s-0').hidden = !n; };
// a field that has the cursor is left alone, unless the other window has cleared the list
const draw = () => { document.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === k)); for (const l of lists) l.hidden = l.dataset.list !== k; for (const f of fields()) if (f !== document.activeElement || !(f.dataset.f in v[k])) f.value = str(v[k][f.dataset.f]); count(); };
// the address says which list when somebody was sent here for one; else the one used last
const load = () => { const kept = SITE.store.get('stoixeia') || {}, own = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}); v = Object.fromEntries(names.map(n => [n, own(kept.v?.[n])])); k ||= [new URLSearchParams(location.search).get('k'), kept.k].find(n => names.includes(n)) || names[0]; };
const keep = () => { ok = SITE.store.set('stoixeia', { k, v }); if (!ok) $('s-n').textContent = 'Η συσκευή δεν κρατάει όσα γράφετε. Στείλτε το μήνυμα πριν κλείσετε τη σελίδα.'; };
$('s-f').oninput = e => { const f = e.target.closest('[data-f]'); if (!f) return; v[k][f.dataset.f] = f.value; calm(); count(); keep(); };
$('s-k').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; k = b.dataset.z; history.replaceState(null, '', location.pathname); calm(); draw(); keep(); };
$('s-0').onclick = () => { if (!sure) { $('s-0').textContent = 'Σίγουρα; Πατήστε ξανά'; sure = setTimeout(calm, 4000); return; } calm(); v[k] = {}; draw(); keep(); fields()[0].focus(); };
$('s-f').onsubmit = e => {
  e.preventDefault(); const all = fields(), full = all.filter(f => f.value.trim()), none = all.filter(f => !f.value.trim());
  if (!full.length) { $('s-n').textContent = 'Γράψτε έστω το όνομα και πού είναι.'; return all[0].focus(); }
  const line = f => { const t = f.value.trim(); return `${label(f)}:${t.includes('\n') ? '\n' : ' '}${t}`; };
  SITE.order({ title: 'Τα στοιχεία σας', lead: 'Δείτε το μήνυμα, διορθώστε ό,τι θέλετε και στείλτε το.', kind: 'Τα στοιχεία για τη σελίδα μου', text: `Καλησπέρα σας. Τα στοιχεία για τη σελίδα μου (${k === 'magazi' ? 'μαγαζί' : 'κατάλυμα'}):\n\n${full.map(line).join('\n\n')}${none.length ? `\n\nΘα στείλω αργότερα:${none.map(f => '\n– ' + label(f)).join('')}` : ''}` });
};
$('s-k').hidden = $('s-a').hidden = false; const again = () => { if (ok) { load(); draw(); } }; again(); addEventListener('pageshow', again); addEventListener('storage', e => { if (e.key === 'kato-stoixeia' || e.key === null) again(); });
}
