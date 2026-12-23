// The whole site on this computer, with a store in memory that forgets everything when it stops: npm run dev
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

export const memory = () => {
  const m = new Map(); let n = 0;
  const val = (x, o) => (x === undefined ? null : o?.type === 'json' ? JSON.parse(x) : x);
  const put = async (k, v, o = {}) => { if ((o.onlyIfNew && m.has(k)) || (o.onlyIfMatch && m.get(k)?.etag !== o.onlyIfMatch)) return { modified: false }; m.set(k, { v, etag: String(++n) }); return { modified: true }; };
  return {
    get: async (k, o) => val(m.get(k)?.v, o), getWithMetadata: async (k, o) => (m.has(k) ? { data: val(m.get(k).v, o), etag: m.get(k).etag } : null),
    set: put, setJSON: (k, v, o) => put(k, JSON.stringify(v), o), delete: async k => { m.delete(k); }, list: async ({ prefix }) => ({ blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }),
  };
};
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
export const serve = async (port, store = memory()) => {
  const here = import.meta.dirname, fns = await Promise.all((await readdir(join(here, 'functions'))).map(f => import(join(here, 'functions', f))));
  const server = createServer(async (q, a) => {
    try {
      const url = new URL(q.url, `http://${q.headers.host}`), f = fns.find(f => f.config.path && (f.config.path.endsWith('*') ? url.pathname.startsWith(f.config.path.slice(0, -1)) : f.config.path === url.pathname));
      if (f) {
        const body = ['GET', 'HEAD'].includes(q.method) ? undefined : Buffer.concat(await q.toArray());
        const r = await f.default(new Request(url, { method: q.method, headers: q.headers, body }), {}, store);
        return a.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
      }
      const path = normalize(decodeURIComponent(url.pathname)), file = join(here, 'public', path.endsWith('/') ? path + 'index.html' : path);
      a.writeHead(200, { 'content-type': TYPE[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
    } catch (e) { const no = /ENOENT|EISDIR/.test(e.code); if (!no) console.error(e); a.writeHead(no ? 404 : 500).end(no ? 'not found' : 'error'); }
  });
  await new Promise(r => server.listen(port, r));
  return server;
};
if (import.meta.main) { const s = await serve(+process.env.PORT || 8080); console.log(`http://localhost:${s.address().port}`); }
