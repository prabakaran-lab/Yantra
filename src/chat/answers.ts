/**
 * Hand-written answers to the questions buyers ask most, built only from facts already stated on the website.
 * Each entry: several ways people ask it (`ask`), the answer, and 2-3 good next questions (`next`, shown as tap buttons).
 * To improve the chatbot: edit or add entries here, then restart the server.
 */
export type Curated = { ask: string[]; a: string; url: string; title: string; next: string[] };

export const CURATED: Curated[] = [
  /* ---------- what it is ---------- */
  { ask: ['what is yantra24x7', 'what do you do', 'what does your company do', 'tell me about yantra', 'what is this product', 'how does it help my factory'],
    a: '**Yantra24x7** connects the machines on your shop floor, old or new, to one live dashboard on your phone and computer. You see which machine is running, idle or stopped, why it stopped, and how many good parts it made. It also catches mistakes, like a skipped process step, before they become bad parts.\n\nA small box, the Yantra Connect Edge AI Accelerator, sits on your shop floor and reads your machines. No machine is replaced and no machine program is changed. **150+ manufacturers** use it.',
    url: '/solution', title: 'Solution', next: ['Will it work on my old machines?', 'How long does setup take?', 'How much does it cost?'] },
  { ask: ['how does it work', 'how does the system work', 'how is data collected', 'how do you get data from machine', 'what is the gateway', 'what is the edge ai accelerator', 'edge ai accelerator', 'what hardware do you install'],
    a: 'It works in three steps:\n- **The machine gives a signal**: from its control (FANUC, MTConnect, OPC-UA, Modbus) or, on old machines, from simple on/off signals or a clip-on current sensor.\n- **The Edge AI Accelerator collects it**: a small box on your shop floor reads the signals and processes the data right there, at your factory.\n- **You see it live**: dashboards on phones, computers and shop-floor TVs, with alerts to the right person.\n\nYou don’t need to know the technical names: we pick the right connection for each machine.',
    url: '/solution', title: 'How it connects', next: ['Will it work on my old machines?', 'Can I see it on my phone?', 'What alerts do I get?'] },
  { ask: ['what will i see', 'what does the dashboard show', 'what reports do i get', 'what data can i see', 'what can i monitor'],
    a: 'On one screen you see:\n- Every machine **running, idle or stopped**, live\n- **Every stop** with its time, duration and reason\n- **Parts made** and good parts, against the plan\n- **OEE** and utilisation, by machine, shift and day\n- Shift and daily reports, without anyone typing them\n\nModules add more: machine health, energy per part, tool life, part history and more.',
    url: '/products', title: 'Products', next: ['What is OEE?', 'Can I see it on my phone?', 'Which module should I start with?'] },

  /* ---------- compatibility ---------- */
  { ask: ['which machines can you connect', 'what machines do you support', 'types of machines', 'does it work on injection molding', 'press brake die casting', 'welding robot'],
    a: 'Yantra24x7 connects **CNC and VMC machines, injection molding, rotomolding, press brakes, die casting cells, welders and robots**, including older machines with no network port. Old and new machines show up on the same screen.\n\n[Check your exact machine in 20 seconds](/machine-check).',
    url: '/machine-check', title: 'Will it work on my machine?', next: ['Will it work on my old machines?', 'Does it work with FANUC?', 'How long does setup take?'] },

  /* ---------- setup & start ---------- */
  { ask: ['how many machines minimum', 'can i start small', 'start with few machines', 'pilot on one machine', 'small factory', 'only 2 machines'],
    a: 'Yes, you can start small. Many factories begin with **two or three machines**, or just the slowest or busiest one. The Pilot PoV checks one machine first, so you see its real idle time before deciding on the rest. Small and mid-sized factories often gain the most.',
    url: '/pilot-pov', title: 'Book a Pilot PoV', next: ['How long does setup take?', 'How much does it cost?', 'Book a Pilot PoV'] },
  { ask: ['what happens in the pilot', 'what is the Pilot PoV', 'pilot process', 'what do you check'],
    a: 'The Pilot PoV has three parts:\n- **A 30-minute call**: tell us about your shop floor\n- **An on-site check on one machine**: usually your bottleneck, slowest or busiest machine\n- **A short report**: the hidden capacity and the likely savings\n\nThere’s no obligation, no capital expense, and old machines work too. [Book it here](/pilot-pov).',
    url: '/pilot-pov', title: 'Book a Pilot PoV', next: ['How long does setup take?', 'How much does it cost?', 'Will it work on my old machines?'] },
  { ask: ['do i need internet', 'wifi needed', 'network required', 'where is data stored', 'cloud or on premise', 'is it cloud based'],
    a: 'Yes, a steady internet connection keeps your dashboard and alerts live. The Edge AI Accelerator processes the data at your factory and sends it to your dashboard. Your machine data can be stored in the cloud or on a local server at your factory; we set up the option that fits your plant, and check your connection during the Pilot PoV.',
    url: '/solution', title: 'How it connects', next: ['Is my factory data safe?', 'How long does setup take?', 'Can I see it on my phone?'] },
  { ask: ['training', 'is it easy to use', 'do operators need training', 'difficult to use', 'user friendly'],
    a: 'It’s built for busy people on the shop floor: plain screens, live status in colours, and alerts on the phone. Our customers say it is easy to use, for example Glider Tech Automation’s CEO: “Easy-to-use mobile application that lets me monitor my machines from anywhere.” Our team sets it up for you.',
    url: '/', title: 'Home', next: ['Can I see it on my phone?', 'What alerts do I get?', 'Who are your customers?'] },

  /* ---------- features ---------- */
  { ask: ['what alerts', 'alerts', 'notification', 'whatsapp alert', 'email alert', 'who gets alerts', 'alert when machine stops'],
    a: 'When a machine stops, idles too long or a quality step is missed, an alert goes to the person who can act: the operator, supervisor, maintenance team or plant head. Alerts arrive **on the phone, by WhatsApp and by email**, and you choose who gets which alert. That’s **Smart Buddy**.',
    url: '/products', title: 'Smart Buddy', next: ['What is Yantra24x7 AI?', 'Can I see it on my phone?', 'What will I see on the dashboard?'] },
  { ask: ['erp', 'tally', 'sap', 'epicor', 'integrate with erp', 'connect to my software', 'integration'],
    a: '**ERP Connect** links your shop floor to your office software: it pulls today’s plan (what to make and how many) from your ERP and sends back what the machines really made, so nobody types numbers twice. It works with **EPICOR, SAP and Tally**. For another ERP, ask us. [[contact]]',
    url: '/products#p-erp', title: 'ERP Connect', next: ['What will I see on the dashboard?', 'How much does it cost?', 'Which module should I start with?'] },
  { ask: ['traceability', 'part traceability', 'what is traceguard', 'track every part', 'batch tracking', 'customer complaint which batch', 'iatf audit'],
    a: '**Yantra TraceGuard** gives every part a **birth certificate**: which machine, operator, program and inspection it went through, and which box it shipped in. When a customer complaint comes in, you find the affected batch in minutes instead of days. And if a required process step is **skipped, the next machine locks** until it’s done, so the bad part never ships.',
    url: '/products#p-traceability', title: 'Traceability', next: ['Can it lock the machine if a step is skipped?', 'Which module should I start with?', 'Book a Pilot PoV'] },
  { ask: ['interlock', 'lock the machine', 'skipped step', 'poka yoke', 'mistake proofing', 'stop wrong part'],
    a: 'Yes. With **TraceGuard**, if a required step is skipped (say, a deburr or inspection operation), the next machine **locks and will not start** until that step is done, and the quality engineer is told. This is mistake-proofing (poka-yoke) through a machine interlock, so the bad part never reaches your customer.',
    url: '/products#p-traceability', title: 'Traceability', next: ['What is traceability?', 'What alerts do I get?', 'Book a Pilot PoV'] },
  { ask: ['machine health', 'predictive maintenance', 'breakdown warning', 'spindle', 'servo load', 'maintenance'],
    a: '**Machine Health Monitoring** watches servo load, temperature and the spindle, and **warns maintenance before a machine breaks down**, so a repair is planned for a quiet time instead of stopping the line. ELGi Equipments uses predictive-maintenance screens we built for their CNC machines.',
    url: '/products#p-health', title: 'Machine Health', next: ['What alerts do I get?', 'What is tool life management?', 'Book a Pilot PoV'] },
  { ask: ['energy', 'power consumption', 'electricity', 'energy per part', 'kwh', 'power bill'],
    a: '**Energy Management** measures the power each machine uses and divides it by the parts it made, so instead of one power bill for the whole plant you see the **energy cost per part**, and machines that draw power while idle.',
    url: '/products#p-energy', title: 'Energy Management', next: ['What will I see on the dashboard?', 'How much does it cost?', 'Which module should I start with?'] },
  { ask: ['tool life', 'tool wear', 'tool breakage', 'cutting tool', 'tool change'],
    a: '**Tool Life Management** counts how much each tool has been used against its life and **warns before it wears out**. Tools stop breaking mid-job, and good tools aren’t thrown away early.',
    url: '/products#p-toollife', title: 'Tool Life', next: ['What is machine health monitoring?', 'What alerts do I get?', 'Which module should I start with?'] },
  { ask: ['part program', 'cnc program', 'program management', 'yantra vault', 'wrong program', 'dnc'],
    a: '**Part Program Management (Yantra Vault)** keeps approved CNC programs in one safe place. Operators load the right program at the machine, drafts stay blocked until approved, and you can compare versions and see who changed what and when. No more scrap from an old program loaded by mistake.',
    url: '/products#p-program', title: 'Part Program', next: ['What is traceability?', 'Which module should I start with?', 'Book a Pilot PoV'] },
  { ask: ['digital shop floor', 'paperless', 'work instructions', 'checklist tablet', 'drawings on tablet'],
    a: '**Digital Shop Floor** puts the latest drawings, checklists and work instructions on a **tablet at the machine**. Operators follow each step, the supervisor approves, and old paper drawings stop causing mistakes.',
    url: '/products#p-paperless', title: 'Digital Shop Floor', next: ['What is traceability?', 'What alerts do I get?', 'Which module should I start with?'] },
  { ask: ['which module first', 'where should i start', 'which product should i buy', 'do i need all modules', 'buy all three'],
    a: 'You don’t need everything at once: each module works on its own. Most factories start with **Production Monitoring (Yantra Pulse)** to see live status, stops and OEE, because idle time is usually the biggest hidden loss. Suppliers facing customer audits often add **Traceability** next. The Pilot PoV shows which one pays back first for you.',
    url: '/products', title: 'Products', next: ['How much does it cost?', 'What is traceability?', 'Book a Pilot PoV'] },
  { ask: ['yantra24x7 ai', 'ai assistant', 'what can the ai do', 'ask questions to machines', 'smart buddy ai'],
    a: '**Yantra24x7 AI** is an assistant for your factory. You ask in plain words, like “Why did machine 4 stop?” or “Which machine lost the most time today?”, and it answers from your live machine data, shows the numbers behind the answer, sends alerts to the right person and writes shift summaries. It suggests the likely cause; your team decides.',
    url: '/yantra24x7-ai', title: 'Yantra24x7 AI', next: ['Can it make mistakes?', 'What alerts do I get?', 'Book a Pilot PoV'] },

  /* ---------- results & trust ---------- */
  { ask: ['what results can i expect', 'results', 'how much improvement', 'benefits', 'roi', 'payback', 'how much will i save', 'increase production'],
    a: 'Results depend on your floor, but the biggest gain usually comes from finding **idle time** nobody saw. For example, Glider Tech Automation reported their production and machine utilisation **improved by 20%**. To see the numbers for your own machines, try the [ROI calculator](/roi-calculator), or book the Pilot PoV for a real measurement.',
    url: '/roi-calculator', title: 'ROI calculator', next: ['How much does it cost?', 'Who are your customers?', 'Book a Pilot PoV'] },
  { ask: ['why choose you', 'why yantra', 'difference from competitors', 'better than others', 'compare with mes', 'why not excel'],
    a: 'What makes Yantra24x7 different:\n- **Old machines included**: no network port needed\n- **No changes** to machine programs, and no machine replaced\n- **Live within a week** usually, not months like a big MES project\n- **Stops mistakes**, not just reports them: a skipped step locks the next machine\n- **AI** that explains why a machine stopped\n- **Patented**, a **FANUC Integrator**, in the NASSCOM DeepTech Club, with offices in India and the US',
    url: '/', title: 'Home', next: ['How much does it cost?', 'Who are your customers?', 'Book a Pilot PoV'] },
  { ask: ['industries', 'which industry', 'automotive', 'aerospace', 'medical devices', 'defence', 'pumps valves', 'auto components'],
    a: 'We work with discrete manufacturers in **auto components (including a Tier-1 ABS braking supplier), aerospace, precision engineering, defence, medical devices, general engineering, electrical equipment, compressors, pumps and valves, energy, and roto and injection molding**, including many Tamil Nadu suppliers. Suppliers who face customer audits use traceability to show the full history of every part.',
    url: '/solution', title: 'Solution', next: ['What is traceability?', 'Who are your customers?', 'Book a Pilot PoV'] },
  { ask: ['usa', 'united states', 'america', 'do you work outside india', 'international', 'do you work in usa'],
    a: 'Yes. Besides our Coimbatore headquarters, we have a **US office in Farmington Hills, Michigan** (+1 313 486 9697). Tell us where your plant is and our team will take it from there. [[contact]]',
    url: '/rotosight', title: 'RotoSight', next: ['What is RotoSight?', 'What is PiatIQ?', 'Book a Pilot PoV'] },
  { ask: ['after sales service', 'helpline', 'help desk', 'who will help us after installation', 'service team'],
    a: 'Our team connects your machines and sets up the dashboards and alerts for you. For questions or support, call **+91 95009 10403** or email **sales@yantra24x7.com**; we reply within one working day.',
    url: '/contact', title: 'Contact', next: ['How long does setup take?', 'Where is your office?', 'Book a Pilot PoV'] },

  { ask: ['who are your customers', 'clients', 'which companies use it', 'references', 'customer list', 'who uses yantra'],
    a: '**150+ manufacturers** use Yantra24x7. Two of them in their own words:\n- **Glider Tech Automation**, Coimbatore (CEO Mr. Sathish Kumar S): “it has certainly improved my production and machine utilization by 20%.”\n- **ELGi Equipments** (Senior Manager Mr. Kumaresu R): we built predictive-maintenance screens for their CNC machines that “help us predict machine failure in advance.”',
    url: '/', title: 'Home', next: ['What results can I expect?', 'Which industries do you work with?', 'Book a Pilot PoV'] },

  { ask: ['next event', 'upcoming event', 'upcoming exhibition', 'where will you be next', 'imtex 2027', 'trade show', 'meet you at a show', 'exhibition'],
    a: 'Our next show is **IMTEX 2027**, **21 to 27 January 2027** at **BIEC, Bengaluru** (Bangalore International Exhibition Centre). Find us at **Hall 6, Stall A104**. Come and see Yantra24x7 live. To fix a time to meet us there, [book a meeting](/pilot-pov) or call **+91 95009 10403**. [[contact]]',
    url: '/event', title: 'Events', next: ['What will I see on the dashboard?', 'Will it work on my old machines?', 'Book a Pilot PoV'] },

  /* ---------- rotomolding ---------- */
  { ask: ['rotosight', 'rotomolding monitoring', 'roto plant', 'oven arms', 'rotational molding'],
    a: '**RotoSight** is built for rotomolding plants. It shows what **every arm is doing right now**, helps you **balance arm weight** before a cycle starts, **stop heating at the right moment**, and see **gas, energy and cost per part, per mold**, with a daily report of cycles, output, delays and rejects. Your oven program is not changed.',
    url: '/rotosight', title: 'RotoSight', next: ['What is PiatIQ?', 'How can I reduce rotomolding cycle time?', 'Book a Pilot PoV'] },
];
