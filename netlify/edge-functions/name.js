// Viber, Facebook and WhatsApp do not run the page's code, so a customer's link would show our name in their preview. This writes the business's own name into the page on its way out.
// If anything here fails, Netlify serves the page as it is.
const WHAT = { menu: 'Κατάλογος · Menu', guide: 'Οδηγός για τους επισκέπτες · Guest guide', cal: 'Τιμές και διαθεσιμότητα · Prices and availability' };
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const named = (html, doc, site) => html.replace('<title>Κατώφλι</title>', () => `<title>${esc(doc.n)}</title>\n<meta name="description" content="${WHAT[doc.t]}">\n<meta property="og:title" content="${esc(doc.n)}">\n<meta property="og:description" content="${WHAT[doc.t]}">\n<meta property="og:type" content="website">\n<meta property="og:image" content="${site}/img/share/p-${doc.t}.jpg">\n<meta name="twitter:card" content="summary_large_image">`);
export default async (req, context) => {
  const slug = new URL(req.url).search.slice(1).split('&')[0]; if (!/^[a-z0-9-]{3,40}$/.test(slug)) return;
  const [page, got] = await Promise.all([context.next(), fetch(new URL('/api/page?s=' + slug, req.url), { signal: AbortSignal.timeout(3000) }).catch(() => null)]);
  const doc = got?.ok && (await got.json()).doc; if (!doc?.n || !page.ok) return page;
  const headers = new Headers(page.headers); for (const h of ['content-length', 'content-encoding', 'etag']) headers.delete(h);
  return new Response(named(await page.text(), doc, new URL(req.url).origin), { status: page.status, headers });
};
export const config = { path: '/p/', onError: 'bypass' };
