import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

/**
 * The assistant's knowledge: a few hand-checked company facts, plus the visible text of every page on the site
 * (read once at start-up from public/*.html). Built once and never changed while the server runs, so the
 * system prompt stays byte-identical and is served from the prompt cache.
 * To update what the bot knows: edit the pages (or FACTS below) and restart the server.
 */
const FACTS = `# Company facts (checked)
- Brand: Yantra24x7. Company: Profimax Digiconnect Private Limited. Tagline: "Profits round the clock".
- What it is: an Industrial IoT (IIoT) company. Its Yantra Connect Edge AI Accelerator, a small box on the shop floor, reads signals from the machines, processes the data at the factory and sends live status and output to dashboards, phones and shop-floor screens. Always call it the Yantra Connect Edge AI Accelerator (then Edge AI Accelerator), never the gateway. Works with old machines with no network port (simple on/off signals or a clip-on current sensor) and with modern controls (FANUC through FANUC's own data link; other brands through MTConnect, OPC-UA or Modbus). No machine is replaced and no machine program is changed.
- Products: Yantra24x7 AI (plain-language answers, alerts to the right person, shift summaries); Production Monitoring (live status, every stop, OEE); Traceability / TraceGuard (a birth certificate for every part; a skipped step locks the next machine); Machine Health; Digital Shop Floor (checklists on the operator's tablet); Energy Management; Tool Life; Part Program management; ERP Connect; RotoSight (rotomolding: every arm, cycle and pound of gas); PiatIQ (wireless logger of the air temperature inside a rotomolding mold).
- Proof that may be quoted: 150+ manufacturers use Yantra24x7. Glider Tech Automation (Coimbatore) CEO Mr. Sathish Kumar S: production and machine utilisation improved by 20%. ELGi Equipments: predictive maintenance screens built for their CNC machines. Badges: Patented, NASSCOM DeepTech Club I4.0, FANUC Integrator, Make in India.
- How to start: a Pilot PoV: a 30-minute call, then an on-site check of one machine (the slowest or busiest). Live dashboards usually run within a week. Book at /contact. Tools: /machine-check (will it work on my machine?), /roi-calculator (idle time cost), /rotomolding-roi.
- Pricing: depends on the number of machines and the modules chosen. There is no public price list. Never quote a number; offer the Pilot PoV or a call for a quote.
- India office: 56-C Bharathi Park, 2nd Cross Road, Saibaba Colony, Coimbatore 641011. Phone +91 95009 10403. Email sales@yantra24x7.com.
- US office: 31700 West Thirteen Mile Road, Suite 205, Farmington Hills, MI 48334. Phone +1 313 486 9697.
- Jobs: open roles are on /careers; applications go to hr@yantra24x7.com.
`;

function pageText(html: string): string {
  const main = /<main[\s\S]*<\/main>/i.exec(html)?.[0] ?? /<body[\s\S]*<\/body>/i.exec(html)?.[0] ?? '';
  return main
    .replace(/<(script|style|svg|noscript|template)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/li|\/h[1-6]|\/div|\/tr|\/summary|\/details)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

export function buildKnowledge(publicDir: string): string {
  const skip = new Set(['404.html', 'sitemap.html', 'privacy-policy.html', 'event.html']);   // event: the show is over
  const files: string[] = [];
  if (existsSync(publicDir)) {
    for (const f of readdirSync(publicDir).sort()) if (f.endsWith('.html') && !skip.has(f)) files.push(f);
    const res = join(publicDir, 'resources');
    if (existsSync(res)) for (const f of readdirSync(res).sort()) if (f.endsWith('.html')) files.push('resources/' + f);
  }
  const pages = files.map((f) => {
    const html = readFileSync(join(publicDir, f), 'utf8');
    const title = (/<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? f).trim();
    const url = '/' + f.replace(/\.html$/, '').replace(/^index$/, '');
    return `## Page ${url} (${title})\n${pageText(html)}`;
  });
  return FACTS + '\n# Website pages\n' + pages.join('\n\n');
}
