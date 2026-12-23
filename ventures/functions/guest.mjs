// /k/<slug>?ics is its entry for a phone's calendar, from a real address because the browsers inside Viber and Messenger open nothing else.
// /k/<slug>: the invitation as guests open it. The page itself is public/kalesma/guest.html; here it only gets the names, the date and the photo that Viber and Messenger show under a link.
import '../public/kalesma/invite.js';
import { get, live, open, title, safe } from '../lib/lib.mjs';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KIND = { wedding: 'Παντρευόμαστε', baptism: 'Βαπτίζουμε', both: 'Παντρευόμαστε και βαπτίζουμε', party: 'Είστε καλεσμένοι' };
export default safe(async (req, context, store = open(), load = u => fetch(u).then(r => { if (!r.ok) throw new Error('page ' + r.status); return r.text(); })) => {
  const url = new URL(req.url), slug = url.pathname.split('/')[2];
  if (url.searchParams.has('ics')) { const r = await get(store, 'kalesma', slug); return r && live(r) ? new Response(globalThis.INVITE.ics(r.doc, url.origin + url.pathname), { headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="prosklisi.ics"' } }) : new Response('', { status: 404 }); }
  const [page, rec] = await Promise.all([load(new URL('/kalesma/guest.html', url)), get(store, 'kalesma', slug)]);
  if (!rec || !live(rec)) return new Response(page, { status: rec ? 410 : 404, headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' } });
  const d = rec.doc, day = new Date(d.date + 'T12:00Z').toLocaleDateString('el-GR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const head = [['og:title', d.t === 'baptism' && d.kid ? `${KIND[d.t]}: ${d.kid}` : `${KIND[d.t]}: ${title(d)}`], ['og:description', `${day}. Ανοίξτε την πρόσκληση και πείτε μας αν θα έρθετε.`], ['og:type', 'website'], ...(d.photo ? [['og:image', `${url.origin}/api/photo?s=${slug}&v=${d.photo}`]] : [['og:image', `${url.origin}/kalesma/share-${d.d}.png`]])];
  return new Response(page.replace('<title>Πρόσκληση</title>', () => `<title>${esc(title(d))}</title>\n` + head.map(([p, c]) => `<meta property="${p}" content="${esc(c)}">`).join('\n')), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
});
export const config = { path: '/k/*' };
