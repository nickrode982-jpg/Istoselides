// The list before the season: which of the two, what is ticked (kept on this device) and a sheet to print. Without this file both lists are there to read.
{
const $ = i => document.getElementById(i), lists = [...document.querySelectorAll('[data-list]')], esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let on, k = '', sure;
const load = () => { const kept = SITE.store.get('sezon') || {}; on = Object.fromEntries(lists.map(({ dataset: { list: a } }) => [a, new Set(Array.isArray(kept.on?.[a]) ? kept.on[a] : [])])); k ||= Object.hasOwn(on, kept.k) ? kept.k : 'katalyma'; };
const boxes = l => [...l.querySelectorAll('input')], calm = () => { clearTimeout(sure); sure = 0; $('z-0').textContent = 'Από την αρχή'; };
const draw = () => {
  document.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === k));
  for (const l of lists) { l.hidden = l.dataset.list !== k; if (l.hidden) continue; const b = boxes(l), n = b.filter(x => x.checked).length; $('z-n').textContent = n === b.length ? 'Όλα έτοιμα. Καλή σεζόν!' : n ? `${n} από ${b.length}` : `${b.length} πράγματα να δείτε`; $('z-0').hidden = !n;
    $('sheet').innerHTML = `<h2>Πριν ανοίξετε</h2>` + [...l.querySelectorAll('.todo>div')].map(g => `<h3>${esc(g.querySelector('h3').textContent)}</h3><ul>${boxes(g).map(x => `<li${x.checked ? ' class="on"' : ''}>${esc(x.parentNode.textContent.trim())}</li>`).join('')}</ul>`).join(''); }
};
const keep = () => SITE.store.set('sezon', { k, on: Object.fromEntries(Object.entries(on).map(([a, s]) => [a, [...s]])) });
const ticks = () => { for (const l of lists) for (const x of boxes(l)) x.checked = on[l.dataset.list].has(x.value); draw(); };
for (const l of lists) l.addEventListener('change', e => { const s = on[l.dataset.list]; e.target.checked ? s.add(e.target.value) : s.delete(e.target.value); calm(); const ok = keep(); draw(); if (!ok) $('z-n').textContent = 'Η συσκευή δεν κρατάει ό,τι τσεκάρετε. Τυπώστε τη λίστα.'; });
$('z-k').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; k = b.dataset.z; calm(); keep(); draw(); };
$('z-p').onclick = () => { SITE.hit('print'); print(); };
$('z-0').onclick = () => { if (!sure) { $('z-0').textContent = 'Σίγουρα; Πατήστε ξανά'; sure = setTimeout(calm, 4000); return; } calm(); on[k].clear(); keep(); ticks(); $('z-k').querySelector('[aria-pressed=true]').focus(); };
document.body.classList.add('prints'); $('z-k').hidden = $('z-a').hidden = false; load(); ticks(); addEventListener('pageshow', ticks); addEventListener('storage', e => { if (e.key === 'kato-sezon' || e.key === null) { load(); ticks(); } });
}
