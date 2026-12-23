// Opens a visitor's site the way a guest's phone would and reports what is missing. POST {url}: {url, ms, kb, score, items: [{id, ok, w}]}. Nothing is stored.
// Our server opens an address a stranger typed, so it only ever talks to public addresses: the check runs on the very address the connection is about to use,
// for every redirect too, and only on the normal web ports.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import { json, read } from '../lib.mjs';

const private4 = new net.BlockList();
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) private4.addSubnet(a, n);
// of IPv6 only 2000::/3 is the public internet, and inside it 2001::/23, 2002::/16 and 2001:db8::/32 can carry or stand for something else
const public6 = new net.BlockList(), odd6 = new net.BlockList();
public6.addSubnet('2000::', 3, 'ipv6'); odd6.addSubnet('2001::', 23, 'ipv6'); odd6.addSubnet('2002::', 16, 'ipv6'); odd6.addSubnet('2001:db8::', 32, 'ipv6');
export const isPublic = (ip, family = net.isIP(ip)) => family === 4 ? !private4.check(ip) : family === 6 && public6.check(ip, 'ipv6') && !odd6.check(ip, 'ipv6');
const lookup = (host, opt, cb) => dns.lookup(host, { ...opt, all: true }, (e, list) => {
  if (e) return cb(e);
  if (!list.length || !list.every(a => isPublic(a.address, a.family))) return cb(Object.assign(new Error('not public'), { code: 'EPRIVATE' }));
  opt.all ? cb(null, list) : cb(null, list[0].address, list[0].family);
});
export const target = s => {
  const t = String(s ?? '').trim(); if (!t || t.length > 300) return null;
  let u; try { u = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t); } catch { return null; }
  // a bare number address skips the name lookup, so it is refused here
  if (!/^https?:$/.test(u.protocol) || u.port || u.username || net.isIP(u.hostname.replace(/^\[|\]$/g, '')) || !/\.[a-z][a-z0-9-]+\.?$/.test(u.hostname)) return null;
  u.hash = ''; return u;
};
const MAX = 3_000_000;
const once = u => new Promise((done, fail) => {
  const r = (u.protocol === 'https:' ? https : http).get(u, { lookup, timeout: 7000, headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 SiteCheck/1.0', accept: 'text/html,*/*;q=0.5', 'accept-language': 'el,en;q=0.7' } }, res => {
    const b = []; let n = 0;
    const end = () => done({ status: res.statusCode, headers: res.headers, body: Buffer.concat(b).toString('utf8'), bytes: n });
    res.on('data', c => { n += c.length; if (n > MAX) { res.destroy(); end(); } else b.push(c); }).on('end', end).on('error', fail);
  });
  const stop = setTimeout(() => r.destroy(new Error('timeout')), 9000);
  r.on('timeout', () => r.destroy(new Error('timeout'))).on('error', fail).on('close', () => clearTimeout(stop));
});
export const visit = async (u, get = once) => {
  for (let n = 0; n < 5; n++) {
    const r = await get(u);
    if (r.status < 300 || r.status > 399 || !r.headers.location) return { ...r, url: u };
    let next; try { next = target(new URL(r.headers.location, u).href); } catch { next = null; }
    if (!next) throw new Error('bad redirect');
    u = next;
  }
  throw new Error('too many redirects');
};

// the page is a stranger's, so it is only cut at fixed marks and read tag by tag: no pattern here can be made to run for long
const cut = (t, a, z) => t.split(a).map((x, i) => { if (!i) return x; const k = x.indexOf(z); return k < 0 ? '' : x.slice(k + z.length); }).join(' ');
// a page that is put together in the browser, or in frames, has nothing here to judge: to say that it lacks a phone would be untrue
const blank = body => { let t = body.slice(0, 1_500_000); for (const [a, z] of [['<!--', '-->'], ['<script', '</script>'], ['<noscript', '</noscript>'], ['<style', '</style>']]) t = cut(t, a, z); return !/<(?:a|h1)[\s>]/i.test(t) && t.split('<').map(x => x.slice(x.indexOf('>') + 1).trim()).join('').length < 200; };
// what is read from the page itself. w = how much it counts
export const judge = ({ url, body, bytes, ms, plain }) => {
  const html = cut(body.slice(0, 1_500_000), '<!--', '-->'), tags = html.match(/<[a-z][^<>]{0,3000}>/gi) || [], of = n => tags.filter(t => new RegExp(`^<${n}[\\s/>]`, 'i').test(t));
  const attr = (t, n) => { const m = t.match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i')); return (m?.[1] ?? m?.[2] ?? m?.[3] ?? '').trim(); };
  const metas = of('meta'), meta = n => { const t = metas.find(t => [attr(t, 'name'), attr(t, 'property')].some(x => x.toLowerCase() === n)); return t ? attr(t, 'content') : ''; };
  const imgs = of('img'), links = of('a').map(t => attr(t, 'href')), langs = [...of('link').map(t => attr(t, 'hreflang')), ...of('a').map(t => attr(t, 'hreflang')), ...of('html').map(t => attr(t, 'lang'))];
  const low = html.toLowerCase(), k = low.indexOf('>', low.indexOf('<title')), title = low.includes('<title') && k > 0 ? html.slice(k + 1, low.indexOf('</title', k)).replace(/\s+/g, ' ').trim() : '';
  const words = cut(cut(html, '<script', '</script>'), '<style', '</style>').split('<').map(x => x.slice(x.indexOf('>') + 1).trim()).filter(Boolean), text = words.join(' '), secure = url.protocol === 'https:';
  const years = [...text.matchAll(/(?:©|&copy;|copyright)[^\d]{0,20}(20\d\d)(?: ?[-–] ?(20\d\d))?/gi)].map(m => +(m[2] || m[1]));
  return [
    ['https', secure && plain !== false, 3], ['mobile', /width\s*=\s*device-width/i.test(meta('viewport')), 3], ['fast', ms < 1500, 2], ['light', bytes < 400_000, 1],
    ['title', title.length >= 10 && title.length <= 70, 2], ['desc', meta('description').length >= 50, 2], ['h1', of('h1').length > 0, 1], ['found', !/noindex/i.test(meta('robots')), 3],
    ['share', !!meta('og:image'), 1], ['data', /application\/ld\+json|itemtype=["']https?:\/\/schema\.org/i.test(html), 1],
    ['call', links.some(l => /^tel:/i.test(l)), 3], ['message', links.some(l => /^(mailto:|viber:)|wa\.me|whatsapp|m\.me/i.test(l)) || of('form').length > 0, 2], ['map', links.some(l => /maps|goo\.gl|waze/i.test(l)) || of('iframe').some(t => /maps|openstreetmap/i.test(attr(t, 'src'))), 2],
    ['english', langs.some(l => /^en/i.test(l)) || links.some(l => /[/?&=]en(?:[/?&#-]|$|\.html)/i.test(l)) || words.some(w => /^(EN|ENG|English)$/i.test(w)), 2], ['alt', !imgs.length || imgs.filter(i => attr(i, 'alt')).length >= imgs.length / 2, 1],
    ['year', !years.length || Math.max(...years) >= new Date().getFullYear() - 1, 1],
  ].map(([id, ok, w]) => ({ id, ok: !!ok, w }));
};
export const score = items => Math.round(100 * items.reduce((s, i) => s + (i.ok ? i.w : 0), 0) / items.reduce((s, i) => s + i.w, 0));

export default async (req, context, get = once) => {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const u = target((await read(req, 1000))?.url);
  if (!u) return json({ error: 'invalid address' }, 400);
  try {
    let page, t = Date.now();
    try { page = await visit(u, get); } catch (e) { if (u.protocol !== 'https:' || e.code === 'EPRIVATE' || e.code === 'ENOTFOUND') throw e; u.protocol = 'http:'; t = Date.now(); page = await visit(u, get); }
    let ms = Date.now() - t;
    // «this page has moved», said by the page and not by the server
    const on = blank(page.body) && page.body.slice(0, 5000).match(/<meta[^>]{0,99}refresh[^>]{0,99}?url\s*=\s*["']?([^"'>\s]{1,300})/i), next = on && target(new URL(on[1], page.url).href);
    if (next) { page = await visit(next, get); ms = Date.now() - t; }
    if (page.status >= 400) return json({ error: 'site error', status: page.status }, 422);
    if (!/html/i.test(page.headers['content-type'] || 'text/html')) return json({ error: 'not a page' }, 422);
    if (!/^(?:identity)?$/i.test(page.headers['content-encoding'] || '') || blank(page.body)) return json({ error: 'not readable' }, 422);
    // someone who types the address without https should still land on the safe one
    const plain = page.url.protocol === 'https:' ? await visit(Object.assign(new URL(page.url), { protocol: 'http:' }), get).then(r => r.url.protocol === 'https:', () => undefined) : false;
    const items = judge({ ...page, ms, plain });
    return json({ url: page.url.href, ms, kb: Math.round(page.bytes / 1024), score: score(items), items });
  } catch (e) { return json({ error: e.code === 'ENOTFOUND' ? 'not found' : 'no answer' }, 422); }
};
export const config = { path: '/api/check', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
