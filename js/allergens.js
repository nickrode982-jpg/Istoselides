// The table of allergens for the wall or the menu folder. The owner ticks every box: the page never suggests what a dish contains, because a wrong guess here can hurt someone.
{
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// the fourteen, in the order of the EU list, as on the menus made here
const AL = [['Γλουτένη', 'Gluten'], ['Καρκινοειδή', 'Crustaceans'], ['Αυγά', 'Eggs'], ['Ψάρι', 'Fish'], ['Αράπικα φιστίκια', 'Peanuts'], ['Σόγια', 'Soya'], ['Γάλα', 'Milk'], ['Ξηροί καρποί', 'Nuts'], ['Σέλινο', 'Celery'], ['Μουστάρδα', 'Mustard'], ['Σουσάμι', 'Sesame'], ['Θειώδη', 'Sulphites'], ['Λούπινο', 'Lupin'], ['Μαλάκια', 'Molluscs']];
const kept = SITE.store.get('allergens') || {}, MAX = 120; let list = Array.isArray(kept.list) ? kept.list.filter(x => x && typeof x.n === 'string').slice(0, MAX).map(x => ({ n: x.n.slice(0, 100), e: typeof x.e === 'string' ? x.e.slice(0, 160) : '', a: Array.isArray(x.a) ? x.a.filter(i => AL[i]) : [], no: x.no === true })) : [], open = 0;
if (typeof kept.name === 'string') $('a-n').value = kept.name.slice(0, 60);
const done = x => x.no || x.a.length > 0, says = x => x.no ? 'Κανένα από τα 14' : x.a.length ? AL.filter((_, i) => x.a.includes(i)).map(a => a[0]).join(', ') : 'Δεν το έχετε σημειώσει';
const save = () => SITE.store.set('allergens', list.length || $('a-n').value ? { name: $('a-n').value, list } : null);
function sheet() {
  const left = list.filter(x => !done(x)).length; $('a-tools').hidden = !list.length; $('a-pr').disabled = !list.length || left > 0; $('a-left').textContent = !list.length ? '' : left ? `${left === 1 ? 'Μένει 1 πιάτο' : `Μένουν ${left} πιάτα`} χωρίς σημείωση. Αν ένα πιάτο δεν έχει κανένα, πατήστε «Κανένα από τα 14».` : 'Όλα τα πιάτα είναι σημειωμένα.';
  $('sheet').innerHTML = left || !list.length ? '' : `<h2>${esc($('a-n').value.trim() || 'Αλλεργιογόνα')}</h2><p>Αλλεργιογόνα στα πιάτα μας. Αν έχετε αλλεργία, πείτε το μας πριν παραγγείλετε.<br><span lang="en">Allergens in our dishes. If you have an allergy, please tell us before you order.</span></p><table><thead><tr><th></th>${AL.map(([g, e]) => `<th><span>${g}<i lang="en">${e}</i></span></th>`).join('')}</tr></thead><tbody>${list.map(x => `<tr><th>${esc(x.n)}${x.e ? `<i lang="en">${esc(x.e)}</i>` : ''}${x.no ? '<i>Κανένα από τα 14 <span lang="en">(none of the 14)</span></i>' : ''}</th>${AL.map((_, i) => `<td>${x.a.includes(i) ? '●' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table><small>${new Date().toLocaleDateString('el-GR')}</small>`;
}
function draw() {
  $('a-list').innerHTML = list.map((x, k) => `<details${k === open ? ' open' : ''} data-d="${k}"><summary><b>${esc(x.n)}</b>${x.e ? `<i lang="en">${esc(x.e)}</i>` : ''}<span class="${done(x) ? '' : 'todo'}">${says(x)}</span></summary><div class="chips" role="group" aria-label="${esc(x.n)}">${AL.map(([g], i) => `<label class="chip"><input type="checkbox" data-i="${i}"${x.a.includes(i) ? ' checked' : ''}><span>${g}</span></label>`).join('')}<label class="chip"><input type="checkbox" data-no${x.no ? ' checked' : ''}><span>Κανένα από τα 14</span></label></div><div class="acts"><button type="button" class="btn o" data-next>${k < list.length - 1 ? 'Επόμενο πιάτο' : 'Τέλος'}</button><button type="button" class="lnk" data-del>Βγάλτε το</button></div></details>`).join('');
  sheet();
}
const row = e => e.target.closest('[data-d]');
$('a-list').onchange = e => { const d = row(e), x = list[+d.dataset.d], i = e.target.dataset.i;
  if (i === undefined) { x.no = e.target.checked; if (x.no) x.a = []; } else { x.a = e.target.checked ? [...x.a, +i].sort((a, b) => a - b) : x.a.filter(k => k !== +i); if (x.a.length) x.no = false; }
  d.querySelectorAll('input').forEach(b => { b.checked = b.dataset.i === undefined ? x.no : x.a.includes(+b.dataset.i); }); const s = d.querySelector('summary span'); s.textContent = says(x); s.className = done(x) ? '' : 'todo'; save(); sheet(); };
$('a-list').onclick = e => { const d = row(e); if (!d) return; const k = +d.dataset.d;
  if (e.target.matches('[data-next]')) { d.open = false; const n = $('a-list').children[k + 1]; if (n) { n.open = true; n.querySelector('summary').focus({ preventScroll: true }); n.scrollIntoView({ block: 'center' }); } else { $('a-pr').scrollIntoView({ block: 'center' }); $('a-left').focus({ preventScroll: true }); } }
  if (e.target.matches('[data-del]')) { list.splice(k, 1); open = Math.min(k, list.length - 1); save(); draw(); ($('a-list').children[open]?.querySelector('summary') || $('a-t')).focus(); } };
// what is pasted is added; a dish that is already there keeps its ticks
$('a-add').onclick = () => { const names = DISHES.parse($('a-t').value).flatMap(g => g.i).map(i => ({ n: i.n.el.trim(), e: i.n.en || '' })).filter(x => x.n), plain = names.length ? names : $('a-t').value.split('\n').map(x => x.trim()).filter(x => /[α-ωa-z]{3}/i.test(DOC.plain(x))).map(n => ({ n: n.slice(0, 100), e: DISHES.find(n)?.en || '' }));
  const have = new Set(list.map(x => DOC.plain(x.n))), fresh = plain.filter(x => { const k = DOC.plain(x.n); return !have.has(k) && have.add(k); }), room = fresh.slice(0, MAX - list.length);
  if (!room.length) { $('a-msg').textContent = plain.length ? (fresh.length ? `Χωράνε ως ${MAX} πιάτα.` : 'Τα έχετε ήδη στη λίστα.') : 'Γράψτε ένα πιάτο σε κάθε γραμμή.'; return; }
  open = list.length; list.push(...room.map(x => ({ ...x, a: [], no: false }))); $('a-t').value = ''; $('a-msg').textContent = `Μπήκαν ${room.length === 1 ? '1 πιάτο' : room.length + ' πιάτα'}.${fresh.length > room.length ? ` Χωράνε ως ${MAX}, τα υπόλοιπα έμειναν έξω.` : ''}`; save(); draw(); $('a-list').children[open].querySelector('summary').focus({ preventScroll: true }); $('a-list').children[open].scrollIntoView({ block: 'center' }); };
$('a-n').oninput = () => { save(); sheet(); }; $('a-f').onsubmit = e => e.preventDefault();
$('a-pr').onclick = () => { SITE.hit('print'); print(); };
let sure; $('a-0').onclick = e => { if (!sure) { e.target.textContent = 'Σίγουρα; Πατήστε ξανά'; sure = setTimeout(() => { sure = 0; e.target.textContent = 'Σβήστε τα όλα'; }, 4000); return; } clearTimeout(sure); sure = 0; e.target.textContent = 'Σβήστε τα όλα'; list = []; save(); draw(); $('a-t').focus(); };
draw();
}
