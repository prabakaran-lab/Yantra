/* Sends one test e-mail with the SMTP settings from .env, so you can check the lead e-mails before going live.  npm run mail:test */
const fs = require('fs'), path = require('path'), nodemailer = require('nodemailer');
const f = path.join(process.cwd(), '.env');
if (fs.existsSync(f)) fs.readFileSync(f, 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(l); if (m && !l.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); });
const e = process.env;
if (!e.SMTP_HOST || !e.SMTP_USER || !e.SMTP_PASS) { console.error('Missing SMTP_HOST / SMTP_USER / SMTP_PASS in .env (copy .env.example to .env and fill it).'); process.exit(1); }
const port = Number(e.SMTP_PORT || 587);
const t = nodemailer.createTransport({ host: e.SMTP_HOST, port, secure: port === 465, auth: { user: e.SMTP_USER, pass: e.SMTP_PASS } });
const to = e.MAIL_TO || 'sales@yantra24x7.com';
t.sendMail({ from: e.MAIL_FROM || e.SMTP_USER, to, subject: '[Yantra24x7 website] SMTP test', text: 'If you can read this, website form e-mails will reach ' + to + '.' })
  .then((r) => console.log('Sent OK to', to, '| id', r.messageId))
  .catch((err) => { console.error('Failed:', err.message); process.exit(1); });
