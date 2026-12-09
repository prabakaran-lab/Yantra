"""Website content v4 (28 Nov 2026): sitewide wording.
- "free pilot" -> "Pilot PoV" (the PDF: never call it free), Book buttons open /pilot-pov
- "all your devices" -> "your phone" (the PDF wording)
- data storage / internet answers back to the PDF wording (cloud or local server, steady internet)
- hero card 10%+ -> 20%+
Backups of every changed file go to deploy/_before_v4/."""
import os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BK = os.path.join(ROOT, 'deploy', '_before_v4')

files = []
for d, _, fs in os.walk(os.path.join(ROOT, 'public')):
    if any(x in d for x in ('img', 'video', 'fonts', 'media')): continue
    files += [os.path.join(d, f) for f in fs if f.endswith(('.html', '.js'))]
files += [os.path.join(ROOT, 'src', 'chat', f) for f in ('answers.ts', 'chat.service.ts', 'knowledge.ts')]
files.append(os.path.join(ROOT, 'public', 'llms.txt'))

R = [
    # pilot wording
    ('Contact Yantra24x7 for a free shop-floor pilot.', 'Contact Yantra24x7 and book a Pilot PoV.'),
    ('Book a free shop-floor pilot with Yantra24x7', 'Book a Pilot PoV with Yantra24x7'),
    ('**free shop-floor pilot**', '**Pilot PoV** (Pilot Proof-of-Value)'),
    ('a free shop-floor pilot', 'a Pilot PoV'),
    ('of one machine and the short report are free, with no obligation', 'of one machine and the short report come with no obligation'),
    ('Book the free machine check', 'Book a Pilot PoV'),
    ('Book a free check on this machine', 'Book a Pilot PoV for this machine'),
    ('then a free check on', 'then an on-site check of'),
    ('A free check on', 'An on-site check of'),
    ('a free check on', 'an on-site check of'),
    ('book the free check', 'book a Pilot PoV'),
    ('like the free check', 'like a Pilot PoV'),
    ('on the free check', 'during the Pilot PoV'),
    ('We check one machine for free,', 'We check one machine on site,'),
    ('Book my free pilot', 'Book my Pilot PoV'),
    ('Book a free pilot', 'Book a Pilot PoV'),
    ('book a free pilot', 'book a Pilot PoV'),
    ('Start with a free pilot', 'Start with a Pilot PoV'),
    ('start with a free pilot', 'start with a Pilot PoV'),
    ('a free pilot', 'a Pilot PoV'),
    ('the free pilot', 'the Pilot PoV'),
    ('The free pilot', 'The Pilot PoV'),
    ('Free pilot', 'Pilot PoV'),
    ('free pilot', 'Pilot PoV'),
    # devices -> phone (reverse of the earlier change)
    ('Every machine appears on one dashboard, on all your devices: phone, computer and shop-floor TV.', 'Every machine appears on one dashboard: on your phone, your computer and the shop-floor TV.'),
    ('On all your devices: phone, computer and shop-floor TV', 'On your phone, computer and shop-floor TV'),
    ('on all your devices: phone, computer and shop-floor TV', 'on your phone, computer and shop-floor TV'),
    ('one live dashboard on all your devices', 'one live dashboard on your phone and computer'),
    ('Can I see Yantra24x7 on all my devices?', 'Can I see Yantra24x7 on my phone?'),
    ('Can I see it on all my devices?', 'Can I see it on my phone?'),
    ('How does machine data get from the machine to your devices?', 'How does machine data get from the machine to your phone?'),
    ('Signal path: machine, Edge AI Accelerator, your devices', 'Signal path: machine, Edge AI Accelerator, your phone'),
    ('what you will see on all your devices', 'what you will see on your phone'),
    ('You see what every machine is doing on all your devices', 'You see what every machine is doing on your phone'),
    ('live, on any device, without replacing', 'live, on a phone, without replacing'),
    ('A plain answer, on any device.', 'A plain answer, on your phone.'),
    ('Live, on all your devices, with an alert', 'Live, on your phone, with an alert'),
    ('Every minute. Live on all your devices.', 'Every minute. Live on your phone.'),
    ('live on all your devices', 'live on your phone'),
    ('Live on all your devices', 'Live on your phone'),
    ('Software on all your devices', 'Software on your phone'),
    ('<span>Your devices</span>', '<span>Your phone</span>'),
    ('<i>📱</i>Your devices</span>', '<i>📱</i>Your phone</span>'),
    ('class="sc-t">Devices</text>', 'class="sc-t">Phone</text>'),
    ('to a live dashboard on all your devices', 'to a live dashboard on your phone'),
    # data and internet: the PDF wording
    ('No. The Yantra Connect Edge AI Accelerator and Yantra24x7 AI run inside your factory, on your own local network. Live data, alerts and AI answers keep working without the cloud or an internet connection. We check your plant’s network during the Pilot PoV.',
     'Yes. A steady internet connection keeps your dashboard and alerts live. The Edge AI Accelerator processes the data at your factory and sends it to your dashboard. We check your plant’s connection during the Pilot PoV.'),
    ('Your machine data stays inside your factory. The Edge AI Accelerator collects it and Yantra24x7 AI processes it on site, so nothing has to go to the cloud.',
     'Your machine data can be stored in the cloud or on a local server at your factory. We set up the option that fits your plant.'),
    ("a: 'No. The Yantra Connect Edge AI Accelerator and Yantra24x7 AI run **inside your factory**, on your own local network. Your machine data stays on site and is processed there, so live data, alerts and AI answers keep working **without the cloud or an internet connection**. We check your plant’s network during the Pilot PoV.',",
     "a: 'Yes, a steady internet connection keeps your dashboard and alerts live. The Edge AI Accelerator processes the data at your factory and sends it to your dashboard. Your machine data can be stored in the cloud or on a local server at your factory; we set up the option that fits your plant, and check your connection during the Pilot PoV.',"),
    # AI page factory section: processed on site, without a "no cloud" promise
    ("Your factory doesn't need the cloud to think smarter.", 'The thinking happens right at your factory.'),
    ('Yantra24x7 AI understands it right inside your factory, so your team gets answers, alerts and insights without relying on the cloud.',
     'The data is processed right at your factory, and Yantra24x7 AI turns it into answers, alerts and insights for your team.'),
    ('<i></i>Runs inside your factory · No cloud</p>', '<i></i>Data processed at your factory</p>'),
    ('<span>Your data is processed locally.</span>', '<span>Your data is processed at your factory.</span>'),
    # hero card
    ('<b>10%+</b><span>hidden capacity unlocked</span>', '<b>20%+</b><span>hidden capacity unlocked</span>'),
]

BOOK_A = re.compile(r'(<a\b[^>]*?\bhref=")/contact(?:#book)?("(?:(?!</a>).){0,600}?Book (?:a|my) Pilot PoV)', re.S)
MD = re.compile(r'(\[(?:book|Book) (?:a|my|it)[^\]]*\])\(/contact\)')

changed = []
for p in files:
    if not os.path.exists(p): continue
    s = open(p, encoding='utf8').read(); o = s
    for a, b in R: s = s.replace(a, b)
    if not p.endswith('contact.html'): s = BOOK_A.sub(r'\1/pilot-pov\2', s)
    s = MD.sub(r'\1(/pilot-pov)', s)
    if p.endswith('megamenu.js'): s = s.replace("'10%+'", "'20%+'").replace('>10%+<', '>20%+<')
    if p.endswith('growth.js'): s = s.replace(": '/contact', label", ": '/pilot-pov', label")
    if s != o:
        rel = os.path.relpath(p, ROOT); dst = os.path.join(BK, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if not os.path.exists(dst): shutil.copyfile(p, dst)
        open(p, 'w', encoding='utf8').write(s); changed.append(rel)
print(len(changed), 'files changed')
for c in changed: print(' ', c)
