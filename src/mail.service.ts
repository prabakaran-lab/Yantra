import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfirmKind, confirmEmail } from './confirm';

/**
 * Sends every form submission to the sales team as a clean, branded e-mail. Configure with environment variables (.env):
 *   SMTP_HOST, SMTP_PORT (587), SMTP_USER, SMTP_PASS, MAIL_TO (one or more addresses, comma separated), MAIL_FROM (default SMTP_USER)
 * Without SMTP_HOST it only logs, and the submission is still stored in data/*.json, so nothing is lost.
 * Mail errors never fail the request.
 */
const LABELS: Record<string, string> = {
  name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', country: 'Country', machines: 'Number of machines', machineCount: 'Number of machines', machineTypes: 'Machine types',
  machineType: 'Machine type', preferredDay: 'Preferred day', preferredTime: 'Preferred time', event: 'Event', notes: 'Notes', message: 'Message', position: 'Position applied for',
  role: 'Role', conversation: 'Conversation', fixFirst: 'Wants to fix first', purpose: 'Purpose', calculator: 'Calculator', estimate: 'Estimated yearly gain', details: 'Their numbers', page: 'Page', experience: 'Experience', location: 'Location', linkedin: 'LinkedIn', portfolio: 'Portfolio',
};
const FIRST = ['event', 'name', 'company', 'email', 'phone', 'country', 'machines', 'machineType', 'preferredDay', 'preferredTime'];
const LONG = ['notes', 'message', 'coverLetter', 'about', 'conversation', 'details'];
const HIDE = ['id', 'createdAt'];

@Injectable()
export class MailService {
  private readonly log = new Logger('Mail');
  private readonly confirmed = new Map<string, number[]>();
  private readonly to = (process.env.MAIL_TO || 'sales@yantra24x7.com').split(',').map((s) => s.trim()).filter(Boolean);
  private readonly transport = process.env.SMTP_HOST
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      })
    : null;

  private esc(v: unknown) {
    return String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
  }
  private label(k: string) {
    return LABELS[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
  }
  private when() {
    return new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST';
  }

  private html(kind: string, data: Record<string, unknown>, rows: [string, unknown][], longs: [string, unknown][]) {
    const e = (v: unknown) => this.esc(v);
    const name = data.name ? e(data.name) : 'the sender';
    const mail = typeof data.email === 'string' ? data.email : '';
    const value = (k: string, v: unknown) =>
      k === 'email' ? `<a href="mailto:${e(v)}" style="color:#c25e00;text-decoration:none">${e(v)}</a>`
      : k === 'phone' ? `<a href="tel:${e(String(v).replace(/[^+\d]/g, ''))}" style="color:#c25e00;text-decoration:none">${e(v)}</a>`
      : e(v);
    const table = rows.map(([k, v]) => `<tr><td style="padding:11px 0;border-bottom:1px solid #eef0f3;width:38%;font:600 12px Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#7a8794;vertical-align:top">${e(this.label(k))}</td><td style="padding:11px 0;border-bottom:1px solid #eef0f3;font:500 15px Arial,sans-serif;color:#0b2036">${value(k, v)}</td></tr>`).join('');
    const quotes = longs.map(([k, v]) => `<div style="margin-top:20px"><div style="font:600 12px Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#7a8794;margin-bottom:8px">${e(this.label(k))}</div><div style="padding:14px 16px;background:#f6f8fb;border-radius:10px;font:400 15px/1.6 Arial,sans-serif;color:#0b2036;white-space:pre-wrap">${e(v)}</div></div>`).join('');
    const reply = mail ? `<a href="mailto:${e(mail)}?subject=${encodeURIComponent(kind === 'Job application' ? 'Re: your application to Yantra24x7' : 'Re: your enquiry to Yantra24x7')}" style="display:inline-block;margin-top:26px;padding:13px 26px;background:#f69320;color:#ffffff;border-radius:10px;font:700 14px Arial,sans-serif;text-decoration:none">Reply to ${name}</a>` : '';
    return `<!doctype html><html><body style="margin:0;padding:0;background:#f1f3f6">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${e(kind)} from ${name}${data.company ? ' at ' + e(data.company) : ''}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f3f6"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#29343a;padding:22px 28px"><span style="font:800 20px Arial,sans-serif;color:#ffffff">Yantra<span style="color:#f69320">24x7</span></span><span style="float:right;font:600 12px Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#ffb867;padding-top:5px">Website enquiry</span></td></tr>
<tr><td style="padding:30px 28px 8px"><div style="font:700 12px Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#c25e00">New ${e(kind)}</div>
<h1 style="margin:8px 0 0;font:800 24px/1.25 Arial,sans-serif;color:#0b2036">${name}${data.company ? ' <span style="font-weight:500;color:#5d6b7a">· ' + e(data.company) + '</span>' : ''}</h1>
<p style="margin:8px 0 0;font:400 13px Arial,sans-serif;color:#7a8794">Received ${e(this.when())} via yantra24x7.com</p></td></tr>
<tr><td style="padding:12px 28px 30px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px">${table}</table>${quotes}${reply}</td></tr>
<tr><td style="padding:18px 28px;background:#f6f8fb;font:400 12px/1.6 Arial,sans-serif;color:#7a8794">This message was sent automatically from the Yantra24x7 website. Replying goes straight to the person who filled in the form.</td></tr>
</table></td></tr></table></body></html>`;
  }

  /** Sends one ready-made message (used for calendar invites). Never throws. */
  send(msg: { to: string[]; subject: string; html: string; text: string; replyTo?: string; icalEvent?: { method: string; filename?: string; content: string } }) {
    if (!this.transport) { this.log.warn(`SMTP not configured, "${msg.subject}" not sent`); return; }
    this.transport
      .sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, ...msg })
      .then(() => this.log.log(`Sent "${msg.subject}" to ${msg.to.join(', ')}`))
      .catch((e) => this.log.error(`Could not send "${msg.subject}": ${e.message}`));
  }

  /** Branded "we got it" email to the person who filled in the form. Skips silently without a valid address. */
  confirm(kind: ConfirmKind, data: Record<string, unknown>, replyTo?: string) {
    const to = typeof data.email === 'string' ? data.email.trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return;
    // at most 3 confirmation emails per address per day, so the forms can't be used to flood someone's inbox
    const key = to.toLowerCase(), now = Date.now();
    const sent = (this.confirmed.get(key) || []).filter((t) => now - t < 86_400_000);
    if (sent.length >= 3) return;
    sent.push(now); this.confirmed.set(key, sent);
    if (this.confirmed.size > 5000) this.confirmed.clear();
    const m = confirmEmail(kind, data);
    this.send({ to: [to], replyTo: replyTo || process.env.CONFIRM_REPLY_TO || 'sales@yantra24x7.com', ...m });
  }

  /** The bare sender address, e.g. for a calendar ORGANIZER line. */
  fromAddress() {
    const f = process.env.MAIL_FROM || process.env.SMTP_USER || 'sales@yantra24x7.com';
    const m = f.match(/<([^>]+)>/);
    return (m ? m[1] : f).trim();
  }

  /** `to` overrides MAIL_TO for this one message (e.g. careers -> HR). */
  notify(kind: string, data: Record<string, unknown>, to?: string) {
    const rcpt = to ? to.split(",").map((s) => s.trim()).filter(Boolean) : this.to;
    const present = Object.entries(data).filter(([k, v]) => !HIDE.includes(k) && v !== undefined && v !== null && v !== '');
    const rows = present.filter(([k]) => !LONG.includes(k)).sort((a, b) => {
      const ia = FIRST.indexOf(a[0]), ib = FIRST.indexOf(b[0]);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    }) as [string, unknown][];
    const longs = present.filter(([k]) => LONG.includes(k)) as [string, unknown][];
    const subject = `New ${kind.toLowerCase()}${data.company ? ' · ' + data.company : ''}${data.name ? ' · ' + data.name : ''}`;
    if (!this.transport) {
      this.log.warn(`SMTP not configured, ${kind} saved to data/ only`);
      return;
    }
    this.transport
      .sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: rcpt,
        replyTo: typeof data.email === 'string' ? data.email : undefined,
        subject,
        html: this.html(kind, data, rows, longs),
        text: `New ${kind}\n\n` + [...rows, ...longs].map(([k, v]) => `${this.label(k)}: ${v}`).join('\n') + `\n\nReceived ${this.when()} via yantra24x7.com`,
      })
      .then(() => this.log.log(`Sent "${subject}" to ${rcpt.join(', ')}`))
      .catch((e) => this.log.error(`Could not send "${subject}": ${e.message}`));
  }
}
