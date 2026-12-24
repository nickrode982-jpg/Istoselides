// Shared by every page: menu, contact details from me.js, counting, partner links and the window with a message ready to send.
globalThis.SITE = (() => {
const base = new URL('../', document.currentScript.src).href, api = (ME.api || base + 'api/').replace(/\/?$/, '/'), digits = v => v.replace(/[^+\d]/g, '');
const eur = n => n.toLocaleString('el-GR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00a0€';
const store = { get(k, or = null) { try { return JSON.parse(localStorage.getItem('kato-' + k)) ?? or; } catch { return or; } }, set(k, v) { try { v === null ? localStorage.removeItem('kato-' + k) : localStorage.setItem('kato-' + k, JSON.stringify(v)); return true; } catch { return false; } } };

// {status, data}; data is null when there is no server behind the site (GitHub Pages) or no connection. status 0 = no connection
const call = async (path, { method = 'GET', body, key } = {}) => {
  try { const r = await fetch(api + path, { method, headers: { ...(body && { 'content-type': 'application/json' }), ...(key && { authorization: 'Bearer ' + key }) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout?.(20000) }); return { status: r.status, ok: r.ok, data: await r.json().catch(() => null) }; }
  catch { return { status: 0, ok: false, data: null }; }
};
// null: there is no server here. false: the question itself failed (weak signal, a busy moment), so the next one asks again
let asked; const server = () => asked ??= call('pay').then(r => { if (r.ok && r.data && 'card' in r.data) return r.data; if (r.status && r.status !== 429 && r.status < 500) return null; asked = undefined; return false; });
// only counts: no cookies and nothing about who. The owner's own office is not counted
const hit = e => server().then(s => { if (s) navigator.sendBeacon?.(api + 'hit', JSON.stringify({ e })); });

// a partner's link brings ?apo=code; it is kept for sixty days and written into the message
const from = new URLSearchParams(location.search).get('apo'); if (from && /^[\w-]{2,30}$/.test(from)) store.set('apo', { c: from, at: Date.now() });
const ref = () => { const a = store.get('apo'); return a && Date.now() - a.at < 60 * 864e5 ? a.c : ''; };

const copy = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const t = document.createElement('textarea'), was = document.activeElement; t.value = s; (document.querySelector('dialog[open]') || document.body).append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); was?.focus?.({ preventScroll: true }); return ok; } };
const mail = (subject, text) => `mailto:${ME.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;

// the server takes ten messages a day from one caller, and Netlify five calls a minute
const EN = document.documentElement.lang === 'en', say = (el, en) => EN ? en : el;
const FULL = say('Δεν στάλθηκε, γιατί έχουν σταλεί πολλά μηνύματα από τη σύνδεσή σας. Στείλτε το με email ή καλέστε με.', 'Not sent: too many messages came from your connection today. Please email or call me.');
// a window with the customer's message written for them. With a server it is sent from here; without one, their own email or Viber sends it
let dlg;
const order = async ({ title, lead, kind, text }) => {
  hit('order');
  const full = text + (ref() ? `\n\n(${say('Από συνεργάτη', 'Referred by')}: ${ref()})` : '');
  dlg?.remove(); dlg = document.createElement('dialog'); dlg.className = 'send'; dlg.setAttribute('aria-labelledby', 'send-h');
  dlg.innerHTML = `<button type="button" class="x" aria-label="${say('Κλείσιμο', 'Close')}">×</button><h2 id="send-h"></h2><p></p><form novalidate hidden><label class="fld">${say('Όνομα', 'Name')}<input name="name" autocomplete="name" maxlength="80"></label><label class="fld">${say('Τηλέφωνο ή email', 'Phone or email')}<input name="to" autocomplete="email" maxlength="120"></label></form><label class="fld">${say('Το μήνυμα', 'Your message')}<textarea rows="6" maxlength="5000"></textarea></label><p class="msg" role="status"></p><div class="ways"></div>`;
  document.body.append(dlg); const $ = s => dlg.querySelector(s), box = $('textarea'), ways = $('.ways'), form = $('form'), msg = $('.msg');
  $('h2').textContent = title; $('p').textContent = lead; box.value = full; $('.x').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  const btn = (label, o, f) => { const b = document.createElement(typeof f === 'string' ? 'a' : 'button'); b.className = 'btn' + (o ? ' o' : ''); b.textContent = label; if (typeof f === 'string') b.href = f; else { b.type = 'button'; b.onclick = () => f(b); } ways.append(b); return b; };
  const mine = (o) => { if (ME.email) { const a = btn(say('Με email', 'Email'), o, mail(kind, full)); a.onclick = () => { a.href = mail(kind, box.value); /* some mail programs drop a long text */ if (a.href.length > 2000) copy(box.value).then(ok => { if (ok) msg.textContent = say('Το μήνυμα είναι και αντιγραμμένο. Αν το email ανοίξει άδειο, επικολλήστε το.', 'The message is copied too. If the email opens empty, paste it.'); }); }; }
    if (ME.viber) btn(say('Με Viber', 'Viber'), true, async b => { await copy(box.value); msg.textContent = say('Το μήνυμα αντιγράφηκε. Στο Viber πατήστε παρατεταμένα και «Επικόλληση».', 'The message is copied. In Viber, press and hold, then paste.'); location.href = 'viber://chat?number=' + encodeURIComponent(digits(ME.viber)); });
    if (ME.phone && matchMedia('(pointer:coarse)').matches) { const a = btn(say('Με SMS', 'SMS'), true, 'sms:'); a.onclick = () => { a.href = `sms:${digits(ME.phone)}?&body=${encodeURIComponent(box.value)}`; }; }
    if (ME.phone) btn(say('Κλήση', 'Call'), true, 'tel:' + digits(ME.phone)); btn(say('Αντιγραφή', 'Copy'), true, async b => { if (await copy(box.value)) b.textContent = say('Αντιγράφηκε', 'Copied'); }); };
  dlg.showModal();
  if (await server()) {
    form.hidden = false; const send = btn(say('Στείλτε το', 'Send it'), false, async b => {
      const [n, t] = ['name', 'to'].map(k => form.elements[k]), okT = /^\S+@\S+\.\S+$/.test(t.value.trim()) || t.value.replace(/\D/g, '').length >= 10;
      n.setAttribute('aria-invalid', !n.value.trim()); t.setAttribute('aria-invalid', !okT);
      if (!n.value.trim() || !okT) { msg.textContent = say('Γράψτε το όνομά σας και ένα σωστό τηλέφωνο ή email.', 'Please write your name and a phone or email I can answer.'); return (n.value.trim() ? t : n).focus(); }
      b.disabled = true; msg.textContent = say('Στέλνεται…', 'Sending…');
      const r = await call('lead', { method: 'POST', body: { name: n.value, to: t.value, kind, text: box.value, ref: ref() } });
      if (r.ok) { hit('lead'); form.remove(); box.parentNode.remove(); ways.remove(); $('h2').textContent = say('Το έλαβα', 'Got it'); $('h2').tabIndex = -1; $('h2').focus(); $('p').textContent = say('Θα σας απαντήσω το συντομότερο. Αν βιάζεστε, καλέστε με.', 'I will answer as soon as I can. If it is urgent, call me.'); msg.textContent = ''; return; }
      b.disabled = false; msg.textContent = r.status === 429 ? FULL : say('Δεν στάλθηκε. Δοκιμάστε με email ή τηλέφωνο.', 'Not sent. Please try email or phone.'); ways.replaceChildren(...(r.status === 429 ? [] : [b])); mine(r.status !== 429);
    }); form.onsubmit = e => { e.preventDefault(); send.click(); }; if (ME.phone) btn(say('Κλήση', 'Call'), true, 'tel:' + digits(ME.phone));
  } else mine(false);
};

const svg = text => { const q = qrcode(0, text.length > 300 ? 'L' : 'M'); q.addData(text, 'Byte'); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) { let e = c; while (e < n && q.isDark(r, e)) e++; d += `M${c + 4} ${r + 4}h${e - c}v1h-${e - c}z`; c = e; } return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path d="${d}"/></svg>`; };
// a phone number without its spaces would pass for the address of some machine
const link = s => { const t = s.trim(); if (!t || secret(t)) return ''; try { const u = new URL(/^[a-z]+:/i.test(t) ? t : 'https://' + t), h = u.hostname; return /^https?:$/.test(u.protocol) && !u.username && ((/^(?:[a-z\d_-]+\.)+(?:xn--[a-z\d-]+|[a-z]{2,24})$/i.test(h) && !/^www\.[^.]+$/i.test(h)) || h === location.hostname) ? u.href : ''; } catch { return ''; } };
// the link with which a page is changed must never end up on a table
const secret = s => /#e=[a-z\d-]+\./i.test(s) ? 'Αυτός είναι ο σύνδεσμος για αλλαγές και είναι μόνο δικός σας. Βάλτε αυτόν που βλέπουν οι πελάτες.' : '';
const save = (name, blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
const png = async (mark, size = 1600) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(mark.replace('<svg ', `<svg width="${size}" height="${size}" `)); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(i, 0, 0, size, size); return new Promise(r => c.toBlob(r)); };

const burger = document.querySelector('.burger'), links = document.getElementById('links'), drops = [...document.querySelectorAll('.drop')];
if (burger) {
  const nav = burger.closest('.nav'), isOpen = () => links.classList.contains('open'), set = o => { if (!o) drops.forEach(d => { d.open = false; }); links.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  // detail 0: opened from the keyboard. The links come before the button in the page, so the focus goes to them
  burger.onclick = e => { set(!isOpen()); if (!isOpen()) burger.focus(); else if (!e.detail) links.querySelector('a').focus(); };
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('pointerdown', e => { if (!nav.contains(e.target)) set(false); });
  addEventListener('blur', () => set(false)); // a tap in an iframe reaches this page only as a blur
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) set(false); });
  addEventListener('keydown', e => { const d = e.key === 'Escape' && drops.find(d => d.open); if (d) { d.open = false; if (nav.contains(document.activeElement)) d.firstChild.focus(); } else if (e.key === 'Escape' && isOpen()) { set(false); burger.focus(); } });
  // the lists: one open at a time. A mouse opens them by passing over; its first click then keeps the list open instead of closing it
  const wide = () => getComputedStyle(burger).display === 'none';
  // Tab leads out of a list: it closes. Not on focusout, which also comes from a press, and would move what is being pressed
  addEventListener('keyup', e => { if (e.key === 'Tab') drops.forEach(d => { if (d.open && !d.contains(document.activeElement)) d.open = false; }); });
  drops.forEach(d => { let t, held; d.addEventListener('toggle', () => { if (d.open) drops.forEach(o => { if (o !== d) o.open = false; }); else held = false; });
    d.addEventListener('pointerenter', e => { clearTimeout(t); if (e.pointerType === 'mouse' && wide() && !d.open) t = setTimeout(() => { d.open = held = true; }, 90); });
    d.addEventListener('pointerleave', e => { clearTimeout(t); if (e.pointerType === 'mouse' && wide() && held) t = setTimeout(() => { d.open = false; }, 260); });
    d.firstChild.addEventListener('click', e => { clearTimeout(t); if (held) { e.preventDefault(); held = false; } }); });
}
document.querySelectorAll('[data-order]').forEach(b => { b.onclick = () => order({ title: b.dataset.title || 'Το μήνυμά σας', lead: b.dataset.lead || 'Συμπληρώστε ό,τι θέλετε και στείλτε το.', kind: b.dataset.order, text: b.dataset.text || '' }); });
document.querySelectorAll('[data-me]').forEach(a => { const k = a.dataset.me; if (!ME[k]) return a.remove(); a.textContent ||= ME[k]; a.href = k === 'email' ? 'mailto:' + ME.email + (ref() ? `?body=${encodeURIComponent(`\n\n(${document.documentElement.lang === 'el' ? 'Από συνεργάτη' : 'Referred by'}: ${ref()})`)}` : '') : (k === 'viber' ? 'viber://chat?number=' : 'tel:') + (k === 'viber' ? encodeURIComponent(digits(ME[k])) : digits(ME[k])); });
// what is true only with the server says something else without it
const off = document.querySelectorAll('[data-off]'); if (off.length) server().then(s => { if (s === null) off.forEach(x => { if (x.dataset.off) x.textContent = x.dataset.off; else x.remove(); }); });
// a word at the end of every free tool
document.querySelectorAll('[data-say]').forEach(b => { b.onclick = e => { e.preventDefault(); const { say: from, want } = b.dataset, sells = want !== undefined;
  order({ title: 'Γράψτε μου', lead: sells ? 'Συμπληρώστε ό,τι θέλετε. Σας απαντώ και σας ετοιμάζω δωρεάν δείγμα.' : 'Πείτε μου τι χρειάζεστε και σας απαντώ.', kind: from, text: `Καλησπέρα σας. ${want ? `Με ενδιαφέρει: ${from}, ${want.toLowerCase()}.` : sells ? 'Θα ήθελα ένα δωρεάν δείγμα.' : `Σας βρήκα από το «${from}».`}\n\nΤο μέρος μου λέγεται: \nΒρίσκεται: \n${sells ? 'Σύνδεσμος ή φωτογραφίες: \n\nΤο όνομά μου' : 'Χρειάζομαι'}: ` }); }; });
if (document.body.dataset.page) hit(document.body.dataset.page);
return { FULL, base, api, eur, store, call, server, hit, ref, copy, mail, order, svg, save, png, digits, link, secret };
})();
