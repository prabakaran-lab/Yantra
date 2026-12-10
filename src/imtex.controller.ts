import { Body, Controller, Injectable, Post } from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsWorkEmail } from './work-email';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { MailService } from './mail.service';

/**
 * IMTEX 2027 stall bookings (Hall 6, Stall A104) from the site-wide popup.
 * Saved to data/imtex-bookings.json and mailed to EVENT_MAIL_TO
 * (default: Thooyavan and Manikandan).
 */
export const IMTEX_DAYS = ['Any day', 'Thu 21 Jan', 'Fri 22 Jan', 'Sat 23 Jan', 'Sun 24 Jan', 'Mon 25 Jan', 'Tue 26 Jan', 'Wed 27 Jan'];
export const IMTEX_TIMES = ['Any time', 'Morning (10 am to 1 pm)', 'Afternoon (1 pm to 4 pm)', 'Evening (4 pm to 6 pm)'];
const DEFAULT_TO = 'thooyavan.venkatachalam@yantra24x7.com, manikandan@yantra24x7.com';

export class ImtexBookingDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name: string;

  @IsOptional() @IsString() @MaxLength(120)
  company?: string;

  @IsWorkEmail() @MaxLength(160)
  email: string;

  @IsString() @MinLength(5) @MaxLength(30)
  phone: string;

  @IsIn(IMTEX_DAYS)
  preferredDay: string;

  @IsOptional() @IsIn(IMTEX_TIMES)
  preferredTime?: string;

  @IsOptional() @IsString() @MaxLength(1000)
  notes?: string;

  @IsOptional() @IsString() @MaxLength(200)
  page?: string;
}

const PLACE = 'Hall 6, Stall A104, Bangalore International Exhibition Centre (BIEC), 10th Mile, Tumkur Road, Bengaluru';
const SLOT: Record<string, [string, string]> = {
  'Any time': ['10:00', '18:00'],
  'Morning (10 am to 1 pm)': ['10:00', '13:00'],
  'Afternoon (1 pm to 4 pm)': ['13:00', '16:00'],
  'Evening (4 pm to 6 pm)': ['16:00', '18:00'],
};

/** When the meeting is, from the visitor's choice. "Any day" = the whole show as an all-day entry. */
export function slotOf(day: string, time?: string) {
  const d = /(\d{2}) Jan/.exec(day);
  if (!d) return { allDay: true as const, start: '20270121', end: '20270128', label: '21–27 January 2027, any day' };
  const [a, b] = SLOT[time || 'Any time'] || SLOT['Any time'];
  const iso = (hm: string) => new Date(`2027-01-${d[1]}T${hm}:00+05:30`).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return { allDay: false as const, start: iso(a), end: iso(b), label: `${day} 2027, ${time && time !== 'Any time' ? time : '10 am to 6 pm'} IST` };
}

function icsText(v: string) {
  return v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
function fold(line: string) {
  const out: string[] = [];
  while (line.length > 74) { out.push(line.slice(0, 74)); line = ' ' + line.slice(74); }
  return [...out, line].join('\r\n');
}

@Injectable()
export class ImtexService {
  constructor(private readonly mail: MailService) {}
  private readonly dir = join(process.cwd(), 'data');
  private readonly file = join(this.dir, 'imtex-bookings.json');

  create(dto: ImtexBookingDto) {
    const all: unknown[] = existsSync(this.file) ? JSON.parse(readFileSync(this.file, 'utf8')) : [];
    const id = all.length + 1;
    mkdirSync(this.dir, { recursive: true });
    writeFileSync(this.file, JSON.stringify([...all, { id, ...dto, createdAt: new Date().toISOString() }], null, 2));
    const team = (process.env.EVENT_MAIL_TO || DEFAULT_TO).split(',').map((s) => s.trim()).filter(Boolean);
    this.mail.notify('IMTEX 2027 stall booking', { event: 'IMTEX 2027 · Hall 6, Stall A104 · BIEC Bengaluru', ...dto }, team.join(', '));
    this.invite(id, dto, team);
    return { id, slot: slotOf(dto.preferredDay, dto.preferredTime) };
  }

  /** A real calendar invite (METHOD:REQUEST) to the visitor and the team: Gmail and Outlook add it to their calendars. */
  private invite(id: number, dto: ImtexBookingDto, team: string[]) {
    const s = slotOf(dto.preferredDay, dto.preferredTime);
    const org = this.mail.fromAddress();
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const who = dto.name + (dto.company ? ` (${dto.company})` : '');
    const desc = `Meeting with Yantra24x7 at IMTEX 2027.\nWhere: ${PLACE}.\nWhen: ${s.label}.\nVisitor: ${who}, ${dto.phone}, ${dto.email}.` +
      (dto.notes ? `\nWants to see: ${dto.notes}` : '') + `\nQuestions: call +91 95009 10403.`;
    const att = (mail: string, name: string) => fold(`ATTENDEE;CN=${icsText(name)};ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${mail}`);
    const ics = [
      'BEGIN:VCALENDAR', 'PRODID:-//Yantra24x7//IMTEX 2027//EN', 'VERSION:2.0', 'CALSCALE:GREGORIAN', 'METHOD:REQUEST',
      'BEGIN:VEVENT',
      `UID:imtex2027-${id}-${stamp}@yantra24x7.com`, `DTSTAMP:${stamp}`,
      s.allDay ? `DTSTART;VALUE=DATE:${s.start}` : `DTSTART:${s.start}`,
      s.allDay ? `DTEND;VALUE=DATE:${s.end}` : `DTEND:${s.end}`,
      fold(`SUMMARY:${icsText(`Yantra24x7 meeting at IMTEX 2027 · Hall 6, Stall A104`)}`),
      fold(`LOCATION:${icsText(PLACE)}`),
      fold(`DESCRIPTION:${icsText(desc)}`),
      fold(`ORGANIZER;CN=Yantra24x7:mailto:${org}`),
      att(dto.email, dto.name), ...team.map((t) => att(t, 'Yantra24x7 team')),
      'STATUS:CONFIRMED', 'SEQUENCE:0', 'TRANSP:OPAQUE',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Yantra24x7 at IMTEX 2027, Hall 6, Stall A104', 'TRIGGER:-PT1H', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');

    const e = (v: string) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
    const row = (k: string, v: string) => `<tr><td style="padding:10px 0;border-bottom:1px solid #f1e6d8;width:34%;font:700 11px Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#a08a70">${k}</td><td style="padding:10px 0;border-bottom:1px solid #f1e6d8;font:600 15px Arial,sans-serif;color:#12212f">${v}</td></tr>`;
    const html = `<!doctype html><html><body style="margin:0;background:#f6f1ea"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1ea"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#fff;border-radius:18px;overflow:hidden">
<tr><td style="height:5px;background:#f7861e"></td></tr>
<tr><td style="padding:28px 28px 6px"><div style="font:800 12px Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#e5620a">IMTEX 2027 · You are booked</div>
<h1 style="margin:10px 0 0;font:800 24px/1.25 Arial,sans-serif;color:#12212f">See you at Hall 6, Stall A104, ${e(dto.name.split(' ')[0])}!</h1>
<p style="margin:10px 0 0;font:400 15px/1.6 Arial,sans-serif;color:#4a5968">This email is a calendar invite, so the meeting is already in your calendar. Our team will call or mail you to confirm the exact time.</p></td></tr>
<tr><td style="padding:14px 28px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row('When', e(s.label))}${row('Where', 'Hall 6, Stall A104<br><span style="font-weight:400;color:#5d6b7a">BIEC, Tumkur Road, Bengaluru</span>')}${row('Show', 'IMTEX 2027, 21–27 January 2027')}</table></td></tr>
<tr><td style="padding:18px 28px 28px"><a href="https://www.google.com/maps/search/?api=1&query=Bangalore+International+Exhibition+Centre+BIEC" style="display:inline-block;padding:12px 22px;background:#f7861e;color:#fff;border-radius:10px;font:700 14px Arial,sans-serif;text-decoration:none">Directions to BIEC</a>
<p style="margin:16px 0 0;font:400 13px/1.6 Arial,sans-serif;color:#7a8794">Need to change the time? Just reply to this email or call +91 95009 10403.</p></td></tr>
<tr><td style="padding:16px 28px;background:#fbf7f2;font:400 12px Arial,sans-serif;color:#8a7660">Yantra24x7 · Industrial IoT for the shop floor · www.yantra24x7.com</td></tr>
</table></td></tr></table></body></html>`;
    const text = `You are booked for IMTEX 2027.\n\nWhen: ${s.label}\nWhere: ${PLACE}\n\nThis email is a calendar invite. Need to change the time? Reply to this email or call +91 95009 10403.\n\nYantra24x7`;

    this.mail.send({
      to: [dto.email, ...team],
      replyTo: team[0],
      subject: `Invitation: Yantra24x7 at IMTEX 2027 · Hall 6, Stall A104 · ${s.label}`,
      html, text,
      icalEvent: { method: 'REQUEST', filename: 'imtex-2027-yantra24x7.ics', content: ics },
    });
  }
}

@Controller()
export class ImtexController {
  constructor(private readonly service: ImtexService) {}

  @Post('imtex-booking')
  create(@Body() dto: ImtexBookingDto) {
    return { message: 'Booked. We will confirm your time at Hall 6, Stall A104.', ...this.service.create(dto) };
  }
}
