// What the pages of all three businesses share: asking the server, and keeping the keys of what was made on this device.
// The key travels after the # of a link, which browsers never send to any server.
globalThis.API = (() => {
  const ask = async (path, method = 'GET', body, key) => {
    let r; try { r = await fetch('/api/' + path, { method, headers: { ...(key && { authorization: 'Bearer ' + key }), ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) }); } catch { return { status: 0, error: 'offline' }; }
    const type = r.headers.get('content-type') || '';
    // a host without the functions answers with its own page
    return type.includes('json') ? { status: r.status, ...(await r.json()) } : { status: r.status, error: 'no server' };
  };
  const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  // "?slug#key" opens what someone made; the key then leaves the address bar, so that a screenshot or a shared tab does not give it away
  const mine = kind => {
    const slug = location.search.slice(1).split('&')[0], hash = location.hash.slice(1), all = store.get('keys') || {}, id = `${kind}/${slug}`;
    if (!/^[a-z0-9-]{3,50}$/.test(slug)) return null;
    if (/^[a-z0-9]{20}$/.test(hash) && store.set('keys', { ...all, [id]: hash })) history.replaceState(null, '', location.pathname + location.search);
    const key = /^[a-z0-9]{20}$/.test(hash) ? hash : all[id];
    return { slug, key };
  };
  const keep = (kind, slug, key) => { store.set('keys', { ...(store.get('keys') || {}), [`${kind}/${slug}`]: key }); history.replaceState(null, '', `${location.pathname}?${slug}`); };
  const copy = async text => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
  return { ask, store, mine, keep, copy };
})();
