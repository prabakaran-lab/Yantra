import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

/**
 * Answers visitor questions straight from the website, with no AI service needed.
 * Index = every FAQ on the site (from the pages' FAQ data) + every section under a heading + a few checked
 * company answers. A question is matched with BM25 keyword scoring (plus synonyms, including common Tamil /
 * Hindi words typed in English letters), and the best match is returned with a link to its page.
 * Used when ANTHROPIC_API_KEY is not set, and as the backup when the AI service fails.
 */
import { CURATED } from './answers';

export type Entry = { kind: 'faq' | 'section' | 'fact'; q: string; a: string; url: string; title: string; asks?: string[]; next?: string[] };

const SKIP_PAGES = new Set(['404.html', 'sitemap.html', 'privacy-policy.html', 'event.html']);   // event page: the show is over

/* checked answers for things visitors ask that no page answers directly */
const FACTS: Entry[] = [
  { q: 'contact phone number call email reach sales talk team', a: 'You can call us on **+91 95009 10403** (India) or **+1 313 486 9697** (US), or email **sales@yantra24x7.com**. We reply within one working day. You can also [book a Pilot PoV](/pilot-pov).', url: '/contact', title: 'Contact', kind: 'fact' },
  { q: 'address office location where located coimbatore usa michigan visit', a: 'India office: **56-C Bharathi Park, 2nd Cross Road, Saibaba Colony, Coimbatore 641011** (+91 95009 10403).\nUS office: **31700 West Thirteen Mile Road, Suite 205, Farmington Hills, MI 48334** (+1 313 486 9697).', url: '/contact', title: 'Contact', kind: 'fact' },
  { q: 'products modules what do you offer sell solutions list', a: 'Our products:\n- **Production Monitoring**: live status, every stop and OEE\n- **Traceability (TraceGuard)**: a birth certificate for every part; a skipped step locks the next machine\n- **Yantra24x7 AI**: plain-language answers and alerts to the right person\n- **Machine Health, Energy Management, Tool Life, Part Program, Digital Shop Floor, ERP Connect**\n- **RotoSight** and **PiatIQ** for rotomolding\nSee [all products](/products).', url: '/products', title: 'Products', kind: 'fact' },
  { q: 'demo book pilot meeting trial free check start try', a: 'The best way to start is a **Pilot PoV** (Pilot Proof-of-Value): a 30-minute call, then an on-site check of one of your machines (the slowest or busiest), then a short report. No obligation. Live dashboards usually run within about a week. [Book it here](/pilot-pov).', url: '/pilot-pov', title: 'Book a Pilot PoV', kind: 'fact' },
  { q: 'job jobs career careers vacancy hiring opening apply work resume', a: 'We are hiring for sales, pre-sales and engineering roles. See the [open roles](/careers) and apply there, or email **hr@yantra24x7.com** with the role in the subject line.', url: '/careers', title: 'Careers', kind: 'fact' },
  { q: 'customers clients who uses reference companies trust', a: '**150+ manufacturers** use Yantra24x7. For example, Glider Tech Automation (Coimbatore) reported a **20%** improvement in production and machine utilisation, and ELGi Equipments uses predictive maintenance screens we built for their CNC machines.', url: '/', title: 'Home', kind: 'fact' },
  { q: 'old legacy machine machines work connect compatible without network port no ethernet', a: 'Yes. Old machines work too. If a machine has no network port, a small box reads simple signals from it, such as on/off signals or a clip-on sensor that senses electric current. That shows when it runs, idles or stops, and counts its cycles, on the same screen as your newer machines. Nothing is replaced and no machine program is changed. [Check your exact machine](/machine-check).', url: '/machine-check', title: 'Will it work on my machine?', kind: 'fact' },
  { q: 'fanuc siemens mitsubishi haas brand control controller compatible protocol mtconnect opc modbus', a: 'Yantra24x7 is a **FANUC Integrator** and reads FANUC controls through FANUC’s own data link. Other brands connect through common standards such as **MTConnect, OPC-UA or Modbus**, and old machines through simple on/off signals or a clip-on current sensor. [Check your exact machine](/machine-check).', url: '/machine-check', title: 'Will it work on my machine?', kind: 'fact' },
];

/* synonyms: everything on one line becomes the first word */
const SYN: string[][] = [
  ['cost', 'price', 'pricing', 'prices', 'rate', 'charge', 'charges', 'fee', 'fees', 'amount', 'budget', 'quote', 'quotation', 'expensive', 'cheap', 'evlo', 'evvalavu', 'evalavu', 'vilai', 'kitna', 'kitne', 'kimat', 'keemat', 'paisa', 'rupees', 'rs', 'inr', 'usd', 'dollar'],
  ['old', 'legacy', 'older', 'ancient', 'conventional', 'manual', 'pazhaya', 'palaya', 'purani', 'purana', '1990s', '1998'],
  ['setup', 'install', 'installation', 'implement', 'implementation', 'deploy', 'onboard', 'golive', 'live'],
  ['time', 'long', 'days', 'weeks', 'duration', 'quickly', 'fast', 'soon', 'eppo', 'eppadi', 'kab'],
  ['machine', 'machines', 'cnc', 'vmc', 'hmc', 'lathe', 'equipment', 'machinery'],
  ['replace', 'buy', 'new', 'change'],
  ['phone', 'mobile', 'app', 'android', 'iphone', 'whatsapp', 'device', 'devices', 'laptop', 'tablet'],
  ['idle', 'downtime', 'stop', 'stopped', 'stops', 'breakdown', 'loss', 'losses'],
  ['trace', 'traceability', 'traceguard', 'genealogy', 'serial', 'barcode'],
  ['safe', 'security', 'secure', 'privacy'],
  ['ai', 'assistant', 'smart', 'buddy', 'chatbot'],
  ['rotomolding', 'rotomoulding', 'roto', 'rotational', 'oven'],
  ['pilot', 'pov', 'proof', 'demo', 'trial'],
  ['work', 'works', 'working', 'support', 'supports', 'supported', 'compatible', 'aagumaa', 'aaguma', 'agumaa', 'aagutha', 'chalega', 'chalta'],
];
const MAP = new Map<string, string>();
for (const row of SYN) for (const w of row) MAP.set(w, row[0]);
const STOP = new Set('a an the is are am was were be been do does did can could will would shall should may might i me my we our you your it its this that these those to of in on for with at by from and or but if then so as how what which who whom why when where there here about into than too very just also any some all not no yes please today now aagum agum hoga hogi tell know want need have has had get give us ok sir madam hi hello en enna enga ka ki ke hai kya'.split(' '));

function norm(w: string) {
  if (MAP.has(w)) return MAP.get(w)!;
  let s = w;
  if (s.length > 5 && s.endsWith('ing')) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith('ies')) s = s.slice(0, -3) + 'y';
  else if (s.length > 5 && s.endsWith('ped')) s = s.slice(0, -3);
  else if (s.length > 5 && s.endsWith('ed')) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith('s') && !s.endsWith('ss')) s = s.slice(0, -1);
  return MAP.get(s) ?? s;
}
export function tokens(t: string): string[] {
  return t.toLowerCase().replace(/[^a-z0-9%\s]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).map(norm);
}
function strip(html: string) {
  return html.replace(/<(script|style|svg|noscript|template)[\s\S]*?<\/\1>/gi, ' ').replace(/<(br|\/p|\/li)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
}

export function buildIndex(publicDir: string): Entry[] {
  const out: Entry[] = [
    ...CURATED.map((c): Entry => ({ kind: 'fact', q: c.ask.join(' | '), asks: c.ask, a: c.a, url: c.url, title: c.title, next: c.next })),
    ...FACTS,
  ], seen = new Set<string>();
  const files: string[] = [];
  if (existsSync(publicDir)) {
    for (const f of readdirSync(publicDir).sort()) if (f.endsWith('.html') && !SKIP_PAGES.has(f)) files.push(f);
    const res = join(publicDir, 'resources');
    if (existsSync(res)) for (const f of readdirSync(res).sort()) if (f.endsWith('.html')) files.push('resources/' + f);
  }
  for (const f of files) {
    const html = readFileSync(join(publicDir, f), 'utf8');
    const title = (/<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? f).split('|')[0].trim();
    const url = '/' + f.replace(/\.html$/, '').replace(/^index$/, '');
    /* FAQs from the page's FAQ data */
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        const j = JSON.parse(m[1]);
        for (const g of j['@graph'] || [j]) if (g['@type'] === 'FAQPage') for (const q of g.mainEntity || []) {
          const key = String(q.name).toLowerCase();
          if (seen.has(key) || /booth|rotoplas|after the show|next show/i.test(q.name + ' ' + (q.acceptedAnswer?.text ?? ''))) continue;   // trade-show FAQs go out of date
          seen.add(key);
          out.push({ kind: 'faq', q: q.name, a: String(q.acceptedAnswer?.text ?? ''), url, title });
        }
      } catch { /* not JSON */ }
    }
    /* sections: each h2/h3 heading with the text under it */
    const main = /<main[\s\S]*<\/main>/i.exec(html)?.[0] ?? '';
    const parts = main.split(/(?=<h[23][\s>])/i).slice(1);
    for (const p of parts) {
      const h = strip(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/i.exec(p)?.[1] ?? '').replace(/\s+/g, ' ');
      const body = strip(p.replace(/<h[23][^>]*>[\s\S]*?<\/h[23]>/i, '')).replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
      if (!h || body.length < 60 || /^(questions|faq)|coming soon/i.test(h)) continue;
      out.push({ kind: 'section', q: h, a: body.slice(0, 900), url, title });
    }
  }
  return out;
}

/** BM25 search: questions/headings count three times, body text once */
export class SiteSearch {
  private docs: { e: Entry; tf: Map<string, number>; len: number; qt: Set<string>; vars: Set<string>[] }[] = [];
  private df = new Map<string, number>();
  private avg = 1;
  constructor(readonly entries: Entry[]) {
    for (const e of entries) {
      const toks = [...tokens(e.q), ...tokens(e.q), ...tokens(e.q), ...tokens(e.a)];
      const tf = new Map<string, number>();
      for (const t of toks) tf.set(t, (tf.get(t) || 0) + 1);
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
      this.docs.push({ e, tf, len: toks.length, qt: new Set(tokens(e.q)), vars: (e.asks ?? [e.q]).map((v) => new Set(tokens(v))) });
    }
    this.avg = this.docs.reduce((s, d) => s + d.len, 0) / Math.max(1, this.docs.length);
  }
  search(q: string, n = 3) {
    const qt = [...new Set(tokens(q))], N = this.docs.length;
    const res = this.docs.map((d) => {
      let s = 0, hits = 0;
      for (const t of qt) {
        const f = d.tf.get(t); if (!f) continue;
        hits++;
        const idf = Math.log(1 + (N - (this.df.get(t) || 0) + 0.5) / ((this.df.get(t) || 0) + 0.5));
        s += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.len / this.avg));
      }
      const cover = qt.length ? hits / qt.length : 0;
      const bonus = d.e.kind === 'fact' ? 2 : d.e.kind === 'faq' ? 1.5 : 0.8;   // hand-written answers first, page sections last
      /* the question itself names every word asked ('What does OEE mean?' for 'what is OEE'): strong match, shorter is better */
      const inQ = qt.length && qt.every((t) => d.qt.has(t)) ? 1.6 + 0.6 / Math.max(1, d.qt.size) : 1;
      /* closest single phrasing of the question (overlap / union): rewards asking it the way people usually do */
      let near = 0;
      for (const v of d.vars) { let both = 0; for (const t of qt) if (v.has(t)) both++; const u = v.size + qt.length - both; if (u) near = Math.max(near, both / u); }
      return { e: d.e, score: s * bonus * inQ * (0.5 + cover) * (1 + 1.5 * near), cover };
    }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
    return { results: res.slice(0, n), terms: qt.length };
  }
}

function sentences(t: string, max: number) {
  const out: string[] = []; let len = 0;
  for (const s of t.split(/(?<=[.!?])\s+/)) { if (len && len + s.length > max) break; out.push(s); len += s.length; }
  return out.join(' ');
}

const ASK = '\n\nWant an exact figure for your floor? Share your number and our team will call you. [[contact]]';
const NOT_FOUND = 'I couldn’t find that on our website. Our team can answer it directly: share your **name and phone number** and we’ll call you within one working day, or email **sales@yantra24x7.com**. [[contact]]';
const DEFAULT_NEXT = ['Will it work on my old machines?', 'How much does it cost?', 'Book a Pilot PoV'];
type One = { text: string; next: string[]; found: boolean; score: number };

/**
 * A ready-to-show reply (same light markdown as the AI), ending with up to 3 suggested next questions as
 * [[q: ...]] lines (the widget shows them as buttons). Several questions in one message are answered one by one.
 * `prev` is the visitor's previous question: a short follow-up ("and Haas?", "how much?") is read with it.
 */
export function localAnswer(search: SiteSearch, question: string, prev = ''): string {
  const parts = question.split(/\?+|\n+/).map((p) => p.trim()).filter((p) => p.split(/\s+/).length >= 2);
  let res: One;
  if (parts.length > 1) {
    const seen = new Set<string>(), out: string[] = [], next: string[] = []; let contact = false;
    for (const p of parts.slice(0, 3)) {
      const a = one(search, p, '');
      if (!a.found) continue;
      if (a.text.includes('[[contact]]')) contact = true;
      const body = a.text.split(ASK).join('').split('[[contact]]').join('').trim();
      if (seen.has(body)) continue; seen.add(body);
      out.push(body); next.push(...a.next);
    }
    res = out.length ? { text: out.join('\n\n') + (contact ? ASK : ''), next, found: true, score: 0 } : one(search, question, prev);
  } else res = one(search, question, prev);
  const asked = question.trim().toLowerCase().replace(/[?.!]+$/, '');
  const next = [...new Set(res.next)].filter((n) => n.toLowerCase().replace(/[?.!]+$/, '') !== asked).slice(0, 3);
  return res.text + (next.length ? '\n' + next.map((n) => `[[q: ${n}]]`).join('\n') : '');
}

function one(search: SiteSearch, question: string, prev: string): One {
  const q = question.trim().toLowerCase();
  if (/^(hi+|hello+|hey+|vanakkam|namaste|namaskar|good (morning|afternoon|evening)|hai)\b[\s!.]*$/.test(q))
    return { text: 'Hello! I can answer questions about connecting your machines, live monitoring, traceability, rotomolding and pricing. What would you like to know?', next: ['What is Yantra24x7?', ...DEFAULT_NEXT], found: true, score: 0 };
  if (/^(thanks?|thank you|thx|nandri|dhanyavad|ok(ay)?|great|super|nice|good)\b[\s!.]*$/.test(q))
    return { text: 'You’re welcome! Anything else you’d like to know? If you prefer, our team can call you. [[contact]]', next: DEFAULT_NEXT, found: true, score: 0 };
  const wantsContact = /\b(price|pricing|cost|quote|quotation|demo|call me|callback|contact|buy|purchase|evlo|kitna|rate)\b/.test(q);

  let { results, terms } = search.search(question, 5);
  /* a short or vague follow-up is read together with the previous question */
  const weak = !results[0] || results[0].score < 4 || terms <= 1 || /^(and|what about|how about|also|then|adhu|idhu|athu|ithu|it|that|this)\b/.test(q);
  if (prev && weak) {
    const r2 = search.search(prev + ' ' + question, 5);
    if (r2.results[0] && (!results[0] || r2.results[0].score > results[0].score)) ({ results, terms } = r2);
  }
  const best = results[0];
  if (!best || best.score < 2.2 || (terms > 1 && best.cover < (terms === 2 ? 0.99 : 0.34))) return { text: NOT_FOUND, next: DEFAULT_NEXT, found: false, score: 0 };

  const e = best.e;
  let text = e.kind === 'section' ? `**${e.q}**\n${sentences(e.a, 320)}` : e.a;
  if (e.kind === 'faq' || e.kind === 'section') text += `\n\nMore on this: [${e.title}](${e.url})`;
  if (wantsContact && !text.includes('[[contact]]')) text += ASK;
  /* next questions: the entry's own, else other good matches phrased as questions */
  const next = e.next?.length ? e.next
    : results.slice(1).filter((r) => r.e.kind === 'faq' && r.e.a !== e.a).map((r) => r.e.q).concat(DEFAULT_NEXT);
  return { text, next, found: true, score: best.score };
}
