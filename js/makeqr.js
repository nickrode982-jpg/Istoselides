// A QR for a link, a phone, a WhatsApp chat or a text, drawn on this device and saved as a picture. Nothing is sent and the code never expires: it holds the address itself.
{
const $ = i => document.getElementById(i), KINDS = ['link', 'tel', 'wa', 'text'], DARK = { ink: '#12171d', sea: '#143f63', yard: '#2c4a34', brick: '#8f2c16', plum: '#5a2450' }, kept = SITE.store.get('qr') || {};
let kind = KINDS.includes(kept.kind) ? kept.kind : 'link', ink = Object.hasOwn(DARK, kept.ink) ? kept.ink : 'ink', mark = '';
// a Greek number gets its 30; a foreign one has to say its country with + or 00, so that a digit left out is noticed
const number = s => { const t = s.replace(/\(0\)/g, '').trim(), far = /^\(?(?:\+|00)/.test(t), d = t.replace(/\D/g, '').replace(/^00/, ''), n = !far && /^[26]\d{9}$/.test(d) ? '30' + d : d; return !/[a-zα-ω]/i.test(t) && (n.startsWith('30') ? /^30[26]\d{9}$/ : far ? /^\d{8,15}$/ : /^$/).test(n) ? n : ''; };
const what = () => { const v = $('q-' + kind).value.trim(); if (kind === 'link') return SITE.link(v); if (kind === 'text') return SITE.secret(v) ? '' : v; const n = number(v); return !n ? '' : kind === 'tel' ? 'tel:+' + n : `https://wa.me/${n}${$('q-say').value.trim() ? '?text=' + encodeURIComponent($('q-say').value.trim()) : ''}`; };
const BAD = { link: 'Αυτός ο σύνδεσμος δεν είναι σωστός.', tel: 'Γράψτε και τα 10 ψηφία, από 2 ή 6. Αν δεν είναι ελληνικό, αρχίστε με + και τον κωδικό της χώρας. Αριθμοί 800, 801 και σύντομοι δεν μπαίνουν.', wa: 'Γράψτε ολόκληρο το κινητό. Αν δεν είναι ελληνικό, αρχίστε με + και τον κωδικό της χώρας.', text: '' };
const draw = () => {
  document.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); document.querySelectorAll('[data-for]').forEach(e => { e.hidden = e.dataset.for !== kind; }); document.querySelectorAll('[data-ink]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ink === ink));
  const t = what(), v = $('q-' + kind).value, long = new TextEncoder().encode(t).length; mark = t && long < 1000 ? SITE.svg(t).replace('/><path d=', `/><path fill="${DARK[ink]}" d=`) : '';
  $('q-out').innerHTML = mark || '<p>Εδώ θα φανεί το QR</p>'; $('q-png').disabled = $('q-svg').disabled = !mark; let read = t; try { read = decodeURI(t); } catch {} $('q-has').textContent = mark ? read : '';
  $('q-msg').textContent = v.trim() && !t ? (SITE.secret(v) || BAD[kind]) : long >= 1000 ? (kind === 'link' ? 'Ο σύνδεσμος είναι πολύ μεγάλος για QR. Βάλτε έναν σύντομο, ολόκληρο.' : 'Είναι πολύ μεγάλο για QR. Γράψτε λιγότερα.') : long > 150 ? 'Όσο πιο πολλά γράφει, τόσο πιο πυκνό γίνεται. Τυπώστε το μεγαλύτερο.' : '';
  $('q-card').href = `../ektyposi/#${new URLSearchParams({ k: 'direct', u: kind === 'link' || kind === 'wa' ? t : '' })}`; $('q-card').hidden = !mark || (kind !== 'link' && kind !== 'wa');
  SITE.store.set('qr', { kind, ink, ...Object.fromEntries([...KINDS, 'say'].map(k => [k, $('q-' + k).value])) });
};
for (const k of [...KINDS, 'say']) if (typeof kept[k] === 'string') $('q-' + k).value = kept[k].slice(0, 9000);
document.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { kind = b.dataset.k; draw(); }; }); document.querySelectorAll('[data-ink]').forEach(b => { b.onclick = () => { ink = b.dataset.ink; draw(); }; });
$('q-f').oninput = draw; $('q-f').onsubmit = e => e.preventDefault();
$('q-png').onclick = async () => { SITE.hit('print'); SITE.save('qr.png', await SITE.png(mark, 2000)); }; $('q-svg').onclick = () => { SITE.hit('print'); SITE.save('qr.svg', new Blob([mark], { type: 'image/svg+xml' })); };
draw();
}
