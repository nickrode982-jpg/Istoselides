// The contact form, and orders for printing, a written site check or a partner pack. POST {name, to, kind, biz, text, ref}. The owner reads them in the office and by email.
import { allow, json, open, read, today, update, word } from '../lib.mjs';
import { tell } from '../mail.mjs';

// the fields on the page stop at the same length, so only text that a script fills in can be longer, and then the cut is said
const LONG = 5000, MOST = 300, EACH = 10, MAILS = 30;
export default async (req, context, store = open()) => {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  // half an emoji, as the cut can leave behind, would stop the office from drawing its list
  const b = await read(req, 40_000), s = (k, max) => (typeof b?.[k] === 'string' ? b[k].trim().slice(0, max).toWellFormed() : '');
  // a field people never see; only a robot fills it in, and it is told that all went well
  if (s('site', 10)) return json({ ok: true });
  const lead = { id: word(10), at: new Date().toISOString(), kind: s('kind', 60), name: s('name', 80), to: s('to', 120), biz: s('biz', 120), text: s('text', LONG) + (typeof b?.text === 'string' && b.text.trim().length > LONG ? '\n[…το μήνυμα ήταν μεγαλύτερο και κόπηκε εδώ]' : ''), ref: s('ref', 30) };
  if (!lead.name || !(/^\S+@\S+\.\S+$/.test(lead.to) || lead.to.replace(/\D/g, '').length >= 10)) return json({ error: 'invalid data' }, 400);
  // the site offers phone and email instead, as when all are waiting
  if (!await allow(store, 'sent', context?.ip, EACH)) return json({ error: 'too many today' }, 429);
  // answered messages make room for new ones; one nobody has answered is never pushed out. When all are waiting, the site offers phone and email instead
  const kept = await update(store, 'leads', all => { const l = all || [], over = l.length + 1 - MOST; let n = 0; const left = l.filter(x => !(x.done && n < over && ++n)); return left.length < MOST ? [...left, lead] : null; });
  if (!kept) return json({ error: 'full' }, 503);
  // after so many in a day the rest wait in the office, so that a robot cannot use up the day's emails
  if (kept.filter(l => l.at.startsWith(today())).length <= MAILS) await tell(`${lead.kind || 'Μήνυμα'}: ${lead.name}`, `${lead.name}\n${lead.to}\n${lead.biz}\n\n${lead.text}${lead.ref ? `\n\nΑπό συνεργάτη: ${lead.ref}` : ''}`);
  return json({ ok: true });
};
export const config = { path: '/api/lead', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
