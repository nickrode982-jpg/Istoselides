// The stamp card, drawn the same way for the customer, the staff and the shop that is choosing its colours.
globalThis.CARD = (() => {
  // paper, ink of the stamp, letters
  const C = [['#ffffff', '#1f35b5', '#14183a'], ['#ffd84d', '#b3182d', '#3a0d12'], ['#12463c', '#ffe08a', '#fff8e6'], ['#f7c9d4', '#7a1048', '#43092a'], ['#c9e7f5', '#0b4a73', '#062a42'], ['#26201c', '#ff8a4c', '#fff3ea']];
  const COLOURS = ['Λευκό', 'Κίτρινο', 'Κυπαρισσί', 'Ροζ', 'Γαλάζιο', 'Καφέ'];
  const I = {
    cup: ['Ποτήρι', '<path d="M7 9h18l-2.2 19H9.2zM5.5 5h21v4h-21z"/><path class="cut" d="M9 15h14M9.7 21h12.6"/>'], bread: ['Κρουασάν', '<path d="M3 21C4 10 11 5 16 5s12 5 13 16c-3 3-7 2-8-1-1-2-9-2-10 0-1 3-5 4-8 1z"/><path class="cut" d="M12 6l1 11M20 6l-1 11M6 12l6 6M26 12l-6 6"/>'],
    scissors: ['Ψαλίδι', '<path d="M9 3l8 14-2 3zM23 3l-8 14 2 3z"/><path class="line" d="M15 18a4.5 4.5 0 1 1-6 3zM17 18a4.5 4.5 0 1 0 6 3z"/>'], fork: ['Πιρούνι', '<path d="M8 3h2v8h2V3h2v8h2V3h2v9c0 3-2 4-3 4.5V29h-4V16.5C10 16 8 15 8 12zM21 3c4 1 5 7 4 13h-2v13h-3V3z"/>'],
    drop: ['Σταγόνα', '<path d="M16 3c6 8 9 12 9 17a9 9 0 0 1-18 0c0-5 3-9 9-17z"/><path class="cut" d="M12 20a4 4 0 0 0 4 4.5"/>'], heart: ['Καρδιά', '<path d="M16 28C5 20 3 15 3 11a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 4-2 9-13 17z"/>'],
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), icon = i => `<svg viewBox="0 0 32 32" aria-hidden="true">${I[i][1]}</svg>`;
  // fresh: how many of the last stamps have just been given, so that only those fall on the paper
  const draw = (box, { doc: d, s = 0 }, fresh = 0) => {
    const [p, ink, k] = C[d.c], on = Math.min(s, d.need); box.className = 'kard'; box.style.cssText = `--p:${p};--i:${ink};--k:${k}`;
    const left = d.need - s, h = box.id === 'card' ? 'h1' : 'p';
    box.innerHTML = `<${h} class="shop">${esc(d.n)}</${h}>${d.what ? `<p>Μία σφραγίδα για κάθε ${esc(d.what)}</p>` : ''}<div class="slots" style="--n:${Math.ceil((d.need + 1) / 2) > 5 ? 5 : Math.max(3, Math.ceil((d.need + 1) / 2))}" role="img" aria-label="${on} από ${d.need} σφραγίδες">${Array.from({ length: d.need }, (_, i) => `<div class="${i < on ? `on${i >= s - fresh ? ' new' : ''}` : ''}" style="--r:${(i * 47 % 41) - 20}deg;--x:${(i * 31 % 7) - 3}px;--y:${(i * 17 % 7) - 3}px">${i < on ? `<span>${icon(d.i)}</span>` : i + 1}</div>`).join('')}<div class="gift${left <= 0 ? ' ready' : ''}">${left <= 0 ? 'Δώρο' : 'δώρο'}</div></div><p class="deal">${left > 0 ? `${left === 1 ? 'Μία ακόμη σφραγίδα' : `Ακόμη ${left} σφραγίδες`} και κερδίζεις: <b>${esc(d.gift)}</b>` : `Κέρδισες: <b>${esc(d.gift)}</b>. Δείξε την κάρτα στο ταμείο.`}</p>`;
  };
  const qr = (box, text) => { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`; box.innerHTML = `<svg viewBox="0 0 ${n + 6} ${n + 6}" role="img" aria-label="Κωδικός QR"><path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path d="${d}"/></svg>`; };
  return { C, COLOURS, I, draw, qr, esc, icon };
})();
