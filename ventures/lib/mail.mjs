// Sends an email to the owner from their own mailbox. Needs MAIL_USER (the address) and MAIL_PASS (an app password, not the real one) in Netlify;
// for a mailbox that is not Gmail also MAIL_HOST. Without them nothing is sent and everything still shows in the office.
import tls from 'node:tls';
import { randomUUID } from 'node:crypto';

// no spaces, brackets or line breaks: an address must not be able to add its own headers or commands
export const address = x => /^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(x);
export const mailOn = () => !!(process.env.MAIL_USER && process.env.MAIL_PASS);
const b64 = s => Buffer.from(s).toString('base64');
const body = s => b64(s).replace(/.{76}/g, '$&\r\n');
// a header holds 75 characters per piece, so a Greek subject is sent in several
const head = s => s.match(/.{1,15}/gu).map(x => `=?UTF-8?B?${b64(x)}?=`).join('\r\n ');

export const send = ({ to, subject, text, html, name }) => new Promise((done, fail) => {
  const user = process.env.MAIL_USER.trim(), pass = process.env.MAIL_PASS.replace(/\s/g, ''), edge = randomUUID();
  const part = (type, s) => `--${edge}\r\nContent-Type: ${type}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${body(s)}\r\n`;
  const letter = [`From: =?UTF-8?B?${b64(name || "Κάλεσμα, Εκείνη τη νύχτα, Δέκατος")}?= <${user}>`, `To: <${to}>`, `Subject: ${head(subject)}`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${edge}@${user.split('@')[1]}>`,
    'MIME-Version: 1.0', `Content-Type: multipart/alternative; boundary="${edge}"`, '', part('text/plain', text) + (html ? part('text/html', html) : '') + `--${edge}--`].join('\r\n');
  // each step: the code the server must answer with, then what we say next
  const steps = [[220, 'EHLO site'], [250, 'AUTH PLAIN ' + b64(`\0${user}\0${pass}`)], [235, `MAIL FROM:<${user}>`], [250, `RCPT TO:<${to}>`], [250, 'DATA'], [354, letter + '\r\n.'], [250, 'QUIT']];
  const s = tls.connect({ host: process.env.MAIL_HOST || 'smtp.gmail.com', port: +process.env.MAIL_PORT || 465 });
  let got = '', n = 0;
  const stop = e => { s.destroy(); fail(e); };
  s.setTimeout(8000, () => stop(new Error('timeout'))).on('error', stop).on('close', () => stop(new Error('closed'))).on('data', d => {
    got += d;
    const code = +got.match(/^(\d{3}) .*\r\n$/m)?.[1];
    // steps run out at our QUIT; its goodbye needs no answer
    if (!code || !steps[n]) return;
    got = '';
    if (code !== steps[n][0]) return stop(Object.assign(new Error('mail ' + code), { code }));
    s.write(steps[n][1] + '\r\n');
    if (++n === steps.length) { done(); s.end(); }
  });
});

// tells the owner, and answers whether it went out; a mail that fails must never fail what the customer was doing
export const tell = async (subject, text) => mailOn() && send({ to: process.env.MAIL_USER.trim(), subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 150), text }).then(() => true, e => { console.error('mail', e.message); return false; });
