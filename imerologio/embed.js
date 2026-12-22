// The calendar inside a customer's own site: <script src=".../imerologio/embed.js" data-page="slug" async></script>. It appears where the script is and grows to fit.
{
const me = document.currentScript, slug = me.dataset.page || '', f = document.createElement('iframe'), url = new URL('../p/', me.src);
if (/^[a-z0-9-]{3,40}$/.test(slug)) {
  f.src = `${url}?${slug}&embed${/^(el|en|de|fr)$/.test(me.dataset.lang) ? '&l=' + me.dataset.lang : ''}`; f.title = me.dataset.title || 'Διαθεσιμότητα και τιμές';
  f.style.cssText = 'display:block;width:100%;max-width:720px;border:0;height:760px;margin:0 auto'; f.loading = 'lazy';
  me.after(f);
  addEventListener('message', e => { if (e.source === f.contentWindow && e.origin === url.origin && e.data?.katofli === slug && e.data.h > 100) f.style.height = Math.min(4000, e.data.h) + 'px'; });
}
}
