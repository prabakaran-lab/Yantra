/**
 * Branded "we got it" emails for the person who filled in a website form.
 * One template, different wording per form. Sent by MailService.confirm().
 */
export type ConfirmKind = 'pilot' | 'contact' | 'meeting' | 'roi' | 'careers' | 'chat';

const SITE = 'https://www.yantra24x7.com';
const PHONE = '+91 95009 10403';
const PHONE_TEL = '+919500910403';

interface Copy {
  subject: string;
  eyebrow: string;
  heading: (first: string) => string;
  intro: string;
  steps: [string, string][];
  cta: [string, string];
  rows: (d: Record<string, unknown>) => [string, unknown][];
}

const COPY: Record<ConfirmKind, Copy> = {
  pilot: {
    subject: 'Your Pilot PoV request is in · Yantra24x7',
    eyebrow: 'Pilot PoV request received',
    heading: (f) => `Thank you, ${f}. Your Pilot PoV is on its way.`,
    intro: 'We have your request for a Pilot PoV. In a Pilot PoV we connect a few of your machines and you see their live data on your own phone, before you decide anything.',
    steps: [
      ['We call you', 'Within one working day, to understand your machines and what you want to fix first.'],
      ['We check your machines', 'We confirm how each machine connects. Old or new, most machines work without any change.'],
      ['You see live data', 'We install the Edge AI Accelerator and your machines appear on your dashboard within days.'],
    ],
    cta: ['See how the Pilot PoV works', `${SITE}/pilot-pov`],
    rows: (d) => [['Company', d.company], ['Machines', d.machineCount], ['Machine types', d.machineTypes], ['Wants to fix first', d.fixFirst], ['Phone', d.phone]],
  },
  contact: {
    subject: 'We have your message · Yantra24x7',
    eyebrow: 'Message received',
    heading: (f) => `Thank you, ${f}. We have your message.`,
    intro: 'Thanks for writing to Yantra24x7. A real person from our team reads every message, and we will get back to you soon.',
    steps: [
      ['We read your message', 'Your message has reached our sales team.'],
      ['We reply', 'Within one working day, by phone or email, whichever suits you.'],
      ['We help you plan', 'If it helps, we set up a short call or a Pilot PoV on your machines.'],
    ],
    cta: ['Explore Yantra24x7', `${SITE}/solution`],
    rows: (d) => [['Company', d.company], ['Phone', d.phone], ['Message', d.message]],
  },
  meeting: {
    subject: 'Your online demo request is in · Yantra24x7',
    eyebrow: 'Online demo request received',
    heading: (f) => `Thank you, ${f}. Let us show you RotoSight and PiatIQ.`,
    intro: 'We have your request for a 30-minute online demo. We will show you RotoSight and PiatIQ on screen and answer your questions.',
    steps: [
      ['We pick a time', 'Within one working day we email you a time that suits your day.'],
      ['You get a link', 'A video-call link comes with the time. Nothing to install.'],
      ['We show you live', 'Thirty minutes on your plant, your machines and your numbers.'],
    ],
    cta: ['Read about RotoSight', `${SITE}/rotosight`],
    rows: (d) => [['Company', d.company], ['Machines', d.machines], ['Machine type', d.machineType], ['Preferred day', d.preferredDay], ['Phone', d.phone]],
  },
  roi: {
    subject: 'Your Yantra24x7 ROI estimate',
    eyebrow: 'Your ROI estimate',
    heading: (f) => `Thank you, ${f}. Here is your estimate.`,
    intro: 'Thanks for trying our ROI calculator. Below is what you worked out. Our team can check these numbers with you against your real machine data.',
    steps: [
      ['We look at your numbers', 'Our team reviews the figures you entered.'],
      ['We call you', 'Within one working day, to explain where the gain comes from.'],
      ['You check it for real', 'A Pilot PoV shows the true numbers from your own machines.'],
    ],
    cta: ['Book a Pilot PoV', `${SITE}/pilot-pov`],
    rows: (d) => [['Calculator', d.calculator], ['Estimated yearly gain', d.estimate], ['Company', d.company], ['Phone', d.phone]],
  },
  careers: {
    subject: 'We received your application · Yantra24x7',
    eyebrow: 'Application received',
    heading: (f) => `Thank you, ${f}. We have your application.`,
    intro: 'Thanks for wanting to build Industrial IoT with us in Coimbatore. Your application has reached our HR team.',
    steps: [
      ['We read it', 'Our team reads every application carefully.'],
      ['We get in touch', 'If your profile fits, we will contact you to set up a first conversation.'],
      ['We meet', 'A short talk about you, the role and how we work.'],
    ],
    cta: ['Learn about Yantra24x7', `${SITE}/about`],
    rows: (d) => [['Position', d.position || d.role], ['Phone', d.phone]],
  },
  chat: {
    subject: 'Thanks for chatting with Yantra24x7',
    eyebrow: 'Chat received',
    heading: (f) => `Thank you${f ? ', ' + f : ''}. Our team will contact you.`,
    intro: 'Thanks for chatting with us on the Yantra24x7 website. Your details and our conversation have reached our team.',
    steps: [
      ['We read the chat', 'Our team sees what you asked and what you need.'],
      ['We contact you', 'Within one working day, by phone or email.'],
      ['We help you start', 'A short call or a Pilot PoV on your own machines.'],
    ],
    cta: ['Will it work on my machine?', `${SITE}/machine-check`],
    rows: (d) => [['Company', d.company], ['Phone', d.phone]],
  },
};

const e = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function confirmEmail(kind: ConfirmKind, data: Record<string, unknown>) {
  const c = COPY[kind];
  const first = String(data.name ?? '').trim().split(/\s+/)[0] || '';
  const heading = c.heading(e(first) || 'for contacting us');
  const rows = c.rows(data).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '');
  const font = "font-family:'Segoe UI',Arial,Helvetica,sans-serif";

  const stepHtml = c.steps.map(([t, d], i) => `
<tr><td style="padding:0 0 16px" valign="top"><table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr>
<td width="40" valign="top"><div style="width:30px;height:30px;line-height:30px;border-radius:15px;background:#fff1e3;color:#e5620a;text-align:center;${font};font-size:14px;font-weight:800">${i + 1}</div></td>
<td valign="top" style="padding-left:4px"><div style="${font};font-size:15px;font-weight:700;color:#12212f;line-height:1.4">${e(t)}</div><div style="${font};font-size:14px;color:#5d6b7a;line-height:1.55;margin-top:2px">${e(d)}</div></td>
</tr></table></td></tr>`).join('');

  const rowHtml = rows.length ? `
<tr><td style="padding:8px 36px 0"><div style="${font};font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#a08a70;padding-bottom:6px">What you sent us</div>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-top:1px solid #f1e6d8">${rows.map(([k, v]) => `<tr><td style="padding:10px 0;border-bottom:1px solid #f1e6d8;width:38%;${font};font-size:13px;color:#8a7660;vertical-align:top">${e(k)}</td><td style="padding:10px 0;border-bottom:1px solid #f1e6d8;${font};font-size:14px;font-weight:600;color:#12212f;white-space:pre-wrap">${e(String(v).slice(0, 600))}</td></tr>`).join('')}</table></td></tr>` : '';

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(c.subject)}</title></head>
<body style="margin:0;padding:0;background:#f4efe8">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${e(c.intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4efe8"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 20px 40px -24px rgba(18,33,47,.35)">
<tr><td style="height:5px;background:#f7861e;background-image:linear-gradient(90deg,#f7861e,#e5620a)"></td></tr>
<tr><td style="padding:26px 36px 4px"><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/img/logo.png" width="150" height="36" alt="Yantra24x7" style="display:block;border:0;height:auto"></a></td></tr>
<tr><td style="padding:22px 36px 0">
<div style="display:inline-block;padding:6px 12px;border-radius:99px;background:#ecfdf3;${font};font-size:12px;font-weight:700;color:#15803d">&#10003;&nbsp; ${e(c.eyebrow)}</div>
<h1 style="margin:16px 0 0;${font};font-size:26px;line-height:1.25;font-weight:800;color:#12212f;letter-spacing:-.3px">${heading}</h1>
<p style="margin:12px 0 0;${font};font-size:15px;line-height:1.65;color:#4a5968">${e(c.intro)}</p></td></tr>
<tr><td style="padding:26px 36px 4px"><div style="background:#fff8f0;border:1px solid #f6e2cc;border-radius:16px;padding:20px 20px 4px">
<div style="${font};font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#c25e00;padding-bottom:14px">What happens next</div>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%">${stepHtml}</table></div></td></tr>
${rowHtml}
<tr><td style="padding:28px 36px 8px" align="left"><a href="${c.cta[1]}" style="display:inline-block;padding:14px 26px;border-radius:12px;background:#f7861e;background-image:linear-gradient(135deg,#f7861e,#e5620a);color:#ffffff;${font};font-size:15px;font-weight:700;text-decoration:none">${e(c.cta[0])} &rarr;</a></td></tr>
<tr><td style="padding:14px 36px 30px"><p style="margin:0;${font};font-size:14px;line-height:1.6;color:#4a5968">Need us sooner? Call <a href="tel:${PHONE_TEL}" style="color:#c25e00;font-weight:700;text-decoration:none">${PHONE}</a> or just reply to this email.</p>
<p style="margin:14px 0 0;${font};font-size:14px;color:#12212f">Warm regards,<br><b>The Yantra24x7 team</b></p></td></tr>
<tr><td style="padding:20px 36px;background:#12212f">
<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr>
<td style="${font};font-size:13px;line-height:1.6;color:#c9d2db"><b style="color:#ffffff">Yantra24x7</b> · Industrial IoT for the shop floor<br>Coimbatore, India · <a href="${SITE}" style="color:#ffb066;text-decoration:none">www.yantra24x7.com</a></td>
<td align="right" style="${font};font-size:12px;color:#8fa0b0;white-space:nowrap">Patented · FANUC Integrator<br>NASSCOM DeepTech Club I4.0</td>
</tr></table></td></tr>
</table>
<p style="margin:16px 0 0;${font};font-size:12px;color:#9a8b7a">You are getting this email because you filled in a form on www.yantra24x7.com.</p>
</td></tr></table></body></html>`;

  const text = `${heading.replace(/&#?\w+;/g, '')}\n\n${c.intro}\n\nWhat happens next\n` +
    c.steps.map(([t, d], i) => `${i + 1}. ${t}: ${d}`).join('\n') +
    (rows.length ? '\n\nWhat you sent us\n' + rows.map(([k, v]) => `${k}: ${v}`).join('\n') : '') +
    `\n\n${c.cta[0]}: ${c.cta[1]}\n\nNeed us sooner? Call ${PHONE} or reply to this email.\n\nWarm regards,\nThe Yantra24x7 team\nwww.yantra24x7.com`;

  return { subject: c.subject, html, text };
}
