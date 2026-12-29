(async () => {
  const $ = id => document.getElementById(id), en = document.documentElement.lang === 'en', base = en ? '../' : '', S = SKY, R = Math.PI / 180, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = en ? { none: 'Choose a place from the list, or enter its position below.', when: 'Enter a date between 1900 and 2100, and an hour.', dir: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], up: ['Daylight', 'The sun is setting or rising', 'Twilight', 'Deep night'], moon: k => (k < .04 ? 'no moon' : k > .96 ? 'full moon' : 'moon lit ' + Math.round(k * 100) + '%'), nomoon: 'the moon is down', stop: 'Stop here', alt: d => `Poster of the sky over ${d.place}`, sizes: ['PDF 50 × 70 cm', 'PDF 30 × 40 cm', 'PDF A4', 'Picture for your phone'], file: 'That night', M: 'Moon' }
    : { none: 'Διάλεξε ένα μέρος από τη λίστα ή γράψε τη θέση του από κάτω.', when: 'Γράψε ημερομηνία από το 1900 έως το 2100, και ώρα.', dir: ['τον βορρά', 'τα βορειοανατολικά', 'την ανατολή', 'τα νοτιοανατολικά', 'τον νότο', 'τα νοτιοδυτικά', 'τη δύση', 'τα βορειοδυτικά'], up: ['Μέρα', 'Ο ήλιος μόλις φεύγει ή έρχεται', 'Λυκόφως', 'Βαθιά νύχτα'], moon: k => (k < .04 ? 'χωρίς φεγγάρι' : k > .96 ? 'πανσέληνος' : 'φεγγάρι ' + Math.round(k * 100) + ' %'), nomoon: 'το φεγγάρι έχει δύσει', stop: 'Σταμάτα εδώ', alt: d => `Αφίσα του ουρανού: ${d.place}`, sizes: ['PDF 50 × 70 cm', 'PDF 30 × 40 cm', 'PDF A4', 'Εικόνα για το κινητό'], file: 'Εκείνη τη νύχτα', M: 'Σελήνη' };
  const [data, places] = await Promise.all(['stars.json', 'places.json'].map(f => fetch(base + f).then(r => r.json())));
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ'), named = p => (en ? p[1] : p[0] || p[1]), index = places.list.map(p => plain(p[0] + ' ' + p[1])), num = s => (s.trim() ? +s.trim().replace(',', '.') : NaN), pad = n => String(n).padStart(2, '0');
  let spot = places.list.find(p => p[1] === 'Santorini'), az = 180, alt = 27, paid = false, rolling = 0, seen = true, dirty = true, scene = null, stopAt = 0;
  // it opens on tonight, so the first thing one sees is true, and new every day
  const today = new Date(); $('day').value = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`; $('hour').value = '22:00'; $('place').value = named(spot);
  const doc = () => {
    const lat = num($('lat').value), lng = num($('lng').value), own = Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    // a place off the list keeps the clock of the nearest town on it
    const near = own ? places.list.reduce((a, p) => { const d = (p[2] - lat) ** 2 + ((p[3] - lng) * Math.cos(lat * R)) ** 2; return d < a[0] ? [d, p] : a; }, [1e9])[1] : spot, day = $('day').value, hour = $('hour').value;
    if (!near || !/^\d{4}-/.test(day) || day < '1900' || day > '2101' || !hour) return null;
    return { at: `${day}T${hour.slice(0, 5)}`, tz: places.zones[near[4]], lat: own ? lat : spot[2], lng: own ? lng : spot[3], place: own ? $('pname').value.trim() : named(spot), title: $('title').value.trim(), line: $('line').value.trim(), c: +document.querySelector('[name=c]:checked').value, s: +document.querySelector('[name=s]:checked').value, az: Math.round(((az % 360) + 360) % 360) % 360, lines: $('lines').checked, lang: en ? 'en' : 'el' };
  };

  // the colour of the air for the height of the sun, above and at the horizon
  const AIR = [[-18, '#050a20', '#121a44'], [-12, '#0a1236', '#2f2d63'], [-6, '#16265c', '#a4586a'], [-1, '#24457f', '#f59a62'], [6, '#1c62a6', '#8ec3e6'], [20, '#1767ae', '#86c2ea']], hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const air = s => { let i = 0; while (i < AIR.length - 2 && s > AIR[i + 1][0]) i++; const [a, b] = [AIR[i], AIR[i + 1]], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return [1, 2].map(j => { const p = hex(a[j]), q = hex(b[j]); return `rgb(${p.map((v, n) => Math.round(v + (q[n] - v) * k)).join(' ')})`; }); };
  const noon = () => { const [d, h] = [$('day').value, $('hour').value]; return Date.parse(`${d}T12:00Z`) - (h < '12:00' ? 864e5 : 0); };
  const strip = d => { const n = noon(), none = { stars: [], lines: [], mw: [] }, o = []; for (let i = 0; i <= 32; i++) { const at = new Date(n + i * 45 * 6e4).toISOString().slice(0, 16); o.push(`${air(S.scene({ ...d, at }, none).sun)[1]} ${(i / .32).toFixed(1)}%`); } $('t').style.setProperty('--night', `linear-gradient(90deg, ${o.join(', ')})`); };

  const live = $('live'), g = live.getContext('2d'), names = S.WORDS[en ? 'en' : 'el'];
  // land that closes on itself, so one can turn all the way round
  const seedy = () => (scene ? S.seedOf(scene.d) : 0), ridge = (a, n, s) => { const h = i => { const x = Math.sin((s + n * 31 + i) * 91.7) * 9999; return x - Math.floor(x); }; return [2.2, 1.4, .7][n] + [3.4, 2.2, 1.4][n] * (.5 * Math.sin(a * 2 + h(1) * 6.3) + .3 * Math.sin(a * 5 + h(2) * 6.3) + .16 * Math.sin(a * 11 + h(3) * 6.3) + .06 * Math.sin(a * 29 + h(4) * 6.3)) + 1.2; };
  const paint = now => {
    if (!scene) return; const k = Math.min(2, devicePixelRatio || 1), W = live.clientWidth, H = live.clientHeight; if (live.width !== Math.round(W * k) || live.height !== Math.round(H * k)) { live.width = Math.round(W * k); live.height = Math.round(H * k); } g.setTransform(k, 0, 0, k, 0, 0);
    const s = scene.s, sun = s.sun, C = Math.max(H * .9, W * .56), cx = W / 2, cy = H * .5, at = q => [cx + q[0] * C, cy + q[1] * C], [hi, lo] = air(sun), night = Math.max(0, Math.min(1, (-sun - 1) / 13));
    const a1 = alt * R, spotAt = (a, h) => { const d = (a - az) * R, ch = Math.cos(h * R), sh = Math.sin(h * R), f = ch * Math.cos(d) * Math.cos(a1) + sh * Math.sin(a1), n = 1 + Math.max(f, -.99); return [cx + ch * Math.sin(d) / n * C, cy - (sh * Math.cos(a1) - ch * Math.cos(d) * Math.sin(a1)) / n * C]; };
    const hy = spotAt(az, 0)[1], sky = g.createLinearGradient(0, Math.min(0, hy - H), 0, hy); sky.addColorStop(0, hi); sky.addColorStop(.55, hi); sky.addColorStop(1, lo); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (night > .3) for (const [i, rings] of s.mw.entries()) { const p = new Path2D(); for (const r of rings) { r.forEach((q, j) => { const [x, y] = at(q); p[j ? 'lineTo' : 'moveTo'](Math.max(-1e5, Math.min(1e5, x)), Math.max(-1e5, Math.min(1e5, y))); }); p.closePath(); } if (S.inside(rings, ...s.pole)) p.rect(-1e5, -1e5, 2e5, 2e5); g.globalAlpha = (i ? .075 : .04) * (night - .3) / .7; g.fillStyle = '#dfe4ff'; g.fill(p, 'evenodd'); }
    if ($('lines').checked && night > .4) { g.globalAlpha = .3 * night; g.strokeStyle = '#bcd0ff'; g.lineWidth = 1; g.beginPath(); for (const l of s.lines) { if (!l.some(q => Math.abs(q[0] * C) < W && Math.abs(q[1] * C) < H)) continue; l.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...at(q))); } g.stroke(); }
    const size = Math.max(1, H / 900) * 1.25; for (const [i, q] of s.stars.entries()) { const x = cx + q[0] * C, y = cy + q[1] * C; if (x < 0 || x > W || y < 0 || y > H) continue; const show = night * 7.4 - q[2]; if (show <= 0) continue; const tw = still || q[2] > 2.6 ? 1 : .8 + .2 * Math.sin(now / 260 + i * 1.7); g.globalAlpha = Math.min(1, show * .5, .34 + (6 - q[2]) * .17) * tw; g.fillStyle = q[3] > 1.1 ? '#ffd2a1' : q[3] > .6 ? '#fff1d8' : q[3] < 0 ? '#cfdcff' : '#ffffff'; g.beginPath(); g.arc(x, y, size * .34 * Math.max(.9, 6.7 - q[2]) ** 1.05 * .62, 0, 6.3); g.fill(); }
    g.globalAlpha = 1; g.font = '500 14px Commissioner'; g.textAlign = 'center'; for (const [n, q] of s.planets) { const [x, y] = at(q); if (sun > -4 && n !== 'Venus') continue; g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(x, y, 3.4 * size, 0, 6.3); g.fill(); g.fillText(names.P[n], x, y + 22); }
    if (s.moon) { const [x, y] = at(s.moon.p), r = 15 * size, l = 1 - 2 * s.moon.lit, glow = g.createRadialGradient(x, y, r, x, y, r * 7); glow.addColorStop(0, `rgb(255 244 214 / ${.3 * s.moon.lit})`); glow.addColorStop(1, 'rgb(255 244 214 / 0)'); g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 7, 0, 6.3); g.fill(); g.save(); g.translate(x, y); g.rotate(s.moon.turn); g.fillStyle = 'rgb(120 130 170 / .4)'; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fill(); g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(l) * r, r, 0, Math.PI / 2, -Math.PI / 2, l > 0); g.fill(); g.restore(); }
    const sd = seedy(), half = Math.min(100, Math.atan(W / C) / R * 1.15 + 18); for (const n of [0, 1, 2]) { const dk = Math.max(0, Math.min(1, (sun + 14) / 24)), col = [[24, 28, 62], [14, 17, 42], [6, 8, 24]][n].map((v, i) => Math.round(v + ([[74, 104, 128], [46, 78, 82], [24, 50, 46]][n][i] - v) * dk)); g.fillStyle = `rgb(${col.join(' ')})`; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = az - half + 2 * half * i / 120, [x, y] = spotAt(a, ridge(a * R, n, sd) - n * 1.6); g[i ? 'lineTo' : 'moveTo'](x, y); } g.lineTo(W + 99, H + 9); g.lineTo(-99, H + 9); g.fill();
      if (n === 1) { const a = 196, d = ((a - az + 540) % 360) - 180; if (Math.abs(d) < half) { const [x, y] = spotAt(az + d, ridge(a * R, 1, sd) - 1.7), z = H * .013; g.fillStyle = `rgb(${col.map(v => Math.round(v * .55)).join(' ')})`; g.beginPath(); g.moveTo(x - z, y + z * .4); g.lineTo(x - z, y - z * .8); g.lineTo(x, y - z * 1.6); g.lineTo(x + z, y - z * .8); g.lineTo(x + z, y + z * .4); g.fill(); if (sun < 0) { g.fillStyle = S.HOME; g.shadowColor = S.HOME; g.shadowBlur = 16; g.fillRect(x - z * .28, y - z * .7, z * .56, z * .56); g.shadowBlur = 0; } } } }
    g.fillStyle = '#ffffffd0'; g.font = '500 15px Commissioner'; names.side.forEach((t, i) => { const d = ((i * 90 - az + 540) % 360) - 180; if (Math.abs(d) < half) { const [x, y] = spotAt(az + d, -2.6); g.fillText(t, x, y + 5); } });
  };
  const words = d => { const s = scene.s, i = s.sun > 1 ? 0 : s.sun > -3 ? 1 : s.sun > -14 ? 2 : 3; $('now').textContent = `${S.words(d).clock}. ${T.up[i]}, ${s.moon ? T.moon(s.moon.lit) : T.nomoon}.`; };
  const look = () => { const d = doc(); if (!d) return; scene = { d, s: S.scene(d, data, { az, alt }) }; words(d); };
  let was = 0, night = ''; const loop = now => {
    if (!seen) return; const dt = Math.min(60, now - was); was = now;
    if (rolling) { const m = +$('t').value + dt * .034 * 2; if (m >= 1439) roll(false); else { rolling += 1; setMin(m); } }
    if (dirty) { dirty = false; look(); } paint(now); if (!still || rolling) requestAnimationFrame(loop);
  };
  const kick = () => { dirty = true; if (still && !rolling) requestAnimationFrame(loop); };
  let min = 0; const setMin = m => { const n = noon(), d = new Date(n + Math.round(m) * 6e4).toISOString(); min = m; $('t').value = m; $('day').value = d.slice(0, 10); $('hour').value = d.slice(11, 16); kick(); poster(); };
  const synced = () => { const d = doc(); if (!d) return false; const n = noon(); $('t').value = (Date.parse(d.at + 'Z') - n) / 6e4; const id = `${n}${d.lat}${d.lng}`; if (id !== night) { night = id; strip(d); } kick(); poster(); return true; };
  const roll = on => { rolling = on ? 1 : 0; $('roll').textContent = on ? T.stop : $('roll').dataset.t; if (on) { if (+$('t').value > 1300) setMin(300); was = performance.now(); requestAnimationFrame(loop); } }; $('roll').dataset.t = $('roll').textContent; $('roll').onclick = () => { if (!$('roll').disabled) roll(!rolling); };
  $('t').oninput = () => { if (rolling) roll(false); setMin(+$('t').value); };
  let held = null; live.onpointerdown = e => { held = [e.clientX, e.clientY]; live.setPointerCapture(e.pointerId); }; live.onpointermove = e => { if (!held) return; const k = 75 / Math.max(live.clientHeight, live.clientWidth * .6); az = (az - (e.clientX - held[0]) * k + 360) % 360; if (e.pointerType === 'mouse') alt = Math.max(12, Math.min(75, alt + (e.clientY - held[1]) * k)); held = [e.clientX, e.clientY]; turned(); }; live.onpointerup = live.onpointercancel = () => { held = null; };
  live.onkeydown = e => { const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (d) { e.preventDefault(); az = (az + d[0] + 360) % 360; alt = Math.max(12, Math.min(75, alt + d[1])); turned(); } };
  const turned = () => { $('az').value = Math.round(az); kick(); poster(); };
  new IntersectionObserver(l => { const w = seen; seen = l[0].isIntersecting; if (seen && !w) requestAnimationFrame(loop); if (!seen && rolling) roll(false); }).observe($('sky')); addEventListener('resize', kick);

  // the poster on the wall
  let soon; const poster = () => { clearTimeout(soon); soon = setTimeout(hang, 160); };
  const hang = () => {
    const d = doc(); if (!d) return; const c = $('poster'), size = document.querySelector('#sizes [aria-pressed=true]').dataset.w === '50' ? '50x70' : '30x40', [W, H] = S.SIZE[size]; c.width = 1000; c.height = Math.round(1000 * H / W); const x = c.getContext('2d'); INK.paint(x, S.poster(d, data, size), 1000 / W); c.setAttribute('aria-label', T.alt(d)); $('azo').textContent = T.dir[Math.round(d.az / 45) % 8]; $('azl').hidden = !d.s;
    document.querySelectorAll('.views canvas').forEach((v, i) => { const q = v.getContext('2d'); INK.paint(q, S.poster({ ...d, s: i, title: '', line: '' }, data, '50x70'), v.width / 500); });
  };
  $('sizes').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('sizes').querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b)); $('frame').style.setProperty('--w', b.dataset.w); hang(); };
  $('az').value = az; $('az').oninput = () => { az = +$('az').value; kick(); poster(); };

  const list = $('found'), close = () => { list.hidden = true; $('place').setAttribute('aria-expanded', 'false'); }, pick = p => { spot = p; $('place').value = named(p); $('lat').value = $('lng').value = ''; $('noplace').textContent = ''; close(); synced(); };
  $('place').addEventListener('input', () => {
    const q = plain($('place').value.trim()); spot = null; if (q.length < 2) return close();
    const hits = index.map((t, i) => [t.split(' ').some(w => w.startsWith(q)) || t.startsWith(q) ? 0 : t.includes(q) ? 1 : 9, i]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 6).map(x => places.list[x[1]]);
    list.replaceChildren(...hits.map(p => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = named(p); b.onclick = () => { pick(p); $('place').focus(); }; li.append(b); return li; })); list.hidden = !hits.length; $('place').setAttribute('aria-expanded', String(!!hits.length)); $('noplace').textContent = hits.length ? '' : T.none;
  });
  $('place').addEventListener('keydown', e => { if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); list.querySelector('button').click(); } if (e.key === 'ArrowDown' && !list.hidden) { e.preventDefault(); list.querySelector('button').focus(); } if (e.key === 'Escape') close(); });
  list.addEventListener('keydown', e => { const li = document.activeElement.parentElement, to = e.key === 'ArrowDown' ? li.nextSibling : e.key === 'ArrowUp' ? li.previousSibling || $('place') : null; if (to) { e.preventDefault(); (to.firstChild?.focus ? to.firstChild : to).focus(); } if (e.key === 'Escape') { close(); $('place').focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.where')) close(); });
  for (const id of ['day', 'hour', 'lat', 'lng']) $(id).addEventListener('change', () => { if (rolling) roll(false); if ($('lat').value && $('lng').value) $('noplace').textContent = ''; synced(); }); $('pname').oninput = poster; $('f').addEventListener('input', e => { if (e.target.id === 'lines') kick(); if (e.target.id !== 'agree') poster(); }); $('f').addEventListener('submit', e => e.preventDefault());

  $('who').textContent = [ME.firm, ME.phone, ME.email].filter(Boolean).join(', ');
  await INK.load(['Didot', 'Commissioner500']); synced(); look(); requestAnimationFrame(loop); hang();
  const shop = SHOP({
    kind: 'nyxta', en, files: ['50x70', '30x40', 'a4', 'phone'].map((f, i) => ({ f, label: T.sizes[i], name: d => `${d.title || T.file} ${f}.${f === 'phone' ? 'png' : 'pdf'}`, ...(f === 'phone' && { png: [1290, 2796] }) })),
    read: () => { const d = doc(); if (!d) { $('bad').textContent = spot || $('lat').value ? T.when : T.none; (spot || $('lat').value ? $('day') : $('place')).focus(); } return d; },
    fill: (d, p) => {
      [$('day').value, $('hour').value] = d.at.split('T'); spot = places.list.find(x => x[2] === d.lat && x[3] === d.lng) || null; $('place').value = spot ? named(spot) : ''; if (!spot) { $('lat').value = d.lat; $('lng').value = d.lng; $('pname').value = d.place; $('far').open = true; } $('title').value = d.title; $('line').value = d.line; document.querySelector(`[name=c][value="${d.c}"]`).checked = true; document.querySelector(`[name=s][value="${d.s}"]`).checked = true; $('lines').checked = d.lines; az = d.az; $('az').value = az;
      // one payment keeps one night
      if (p) for (const i of ['day', 'hour', 'place', 'lat', 'lng', 't', 'roll']) $(i).disabled = true; synced(); $('afisa').scrollIntoView();
    },
  });
  shop.start();
})();
