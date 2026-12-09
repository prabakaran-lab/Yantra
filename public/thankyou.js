/* Thank-you page: every site form lands here. ?f=<form>&n=<first name>&m=1 (email given)
   ROI:   &e=<estimate>&c=<calculator>
   IMTEX: &s=<slot label>&a=<start>&b=<end>&d=1 (all day) */
(function () {
  var q = new URLSearchParams(location.search);
  var f = q.get('f') || 'contact', n = (q.get('n') || '').trim().slice(0, 40);
  function $(k) { return document.querySelector('[data-ty="' + k + '"]'); }

  var C = {
    pilot: { eye: 'Pilot PoV request received', hi: 'Your Pilot PoV is on its way', lead: 'We have your request. In a Pilot PoV we connect a few of your machines and you see their live data on your own phone, before you decide anything.',
      steps: [['We call you', 'Within one working day, to understand your machines and what you want to fix first.'], ['We check your machines', 'We confirm how each one connects. Old or new, most machines work without any change.'], ['You see live data', 'We install the Edge AI Accelerator and your machines appear on your dashboard within days.']],
      cta: ['See what a Pilot PoV includes', '/pilot-pov'] },
    contact: { eye: 'Message received', hi: 'We have your message', lead: 'A real person from our team reads every message. We will get back to you within one working day.',
      steps: [['We read your message', 'It has reached our sales team.'], ['We reply', 'Within one working day, by phone or email.'], ['We help you plan', 'A short call, or a Pilot PoV on your own machines.']],
      cta: ['Explore the solution', '/solution'] },
    meeting: { eye: 'Online demo request received', hi: 'Let us show you RotoSight and PiatIQ', lead: 'We have your request for a 30-minute online demo. We will email you a time that suits your day.',
      steps: [['We pick a time', 'Within one working day we email you a time.'], ['You get a link', 'A video-call link comes with it. Nothing to install.'], ['We show you live', 'Thirty minutes on your plant, your machines and your numbers.']],
      cta: ['Read about RotoSight', '/rotosight'] },
    roi: { eye: 'Your ROI report', hi: 'Your report is on its way', lead: 'An engineer will call you within one working day to walk you through your numbers and check them against real machine data.',
      steps: [['We look at your numbers', 'Our team reviews the figures you entered.'], ['We call you', 'Within one working day, to explain where the gain comes from.'], ['You check it for real', 'A Pilot PoV shows the true numbers from your own machines.']],
      cta: ['See what a Pilot PoV includes', '/pilot-pov'] },
    careers: { eye: 'Application received', hi: 'We have your application', lead: 'Thanks for wanting to build Industrial IoT with us in Coimbatore. Your application has reached our HR team.',
      steps: [['We read it', 'Our team reads every application carefully.'], ['We get in touch', 'If your profile fits, we contact you for a first conversation.'], ['We meet', 'A short talk about you, the role and how we work.']],
      cta: ['Learn about Yantra24x7', '/about'] },
    imtex: { eye: 'IMTEX 2027 · You are booked', hi: 'See you at Hall 6, Stall A104', lead: 'Your meeting at IMTEX 2027 is booked. A calendar invite is on its way to your email, and our team will confirm your exact time.',
      steps: [['Check your inbox', 'Accept the calendar invite so the meeting is in your calendar.'], ['We confirm the time', 'Our team calls or mails you before the show.'], ['Meet us at A104', 'Hall 6, BIEC Bengaluru, 21 to 27 January 2027. See live machine monitoring.']],
      cta: ['Directions to BIEC', 'https://www.google.com/maps/search/?api=1&query=Bangalore+International+Exhibition+Centre+BIEC'] }
  };
  var c = C[f] || C.contact;

  $('eyebrow').textContent = c.eye;
  $('hi').textContent = (n ? 'Thank you, ' + n + '! ' : 'Thank you! ') + c.hi + '.';
  $('lead').textContent = c.lead;
  if (q.get('m') === '1' && f !== 'imtex') $('mail').hidden = false;
  var ol = $('steps');
  c.steps.forEach(function (s, i) {
    var li = document.createElement('li'); li.style.setProperty('--i', i);
    li.innerHTML = '<span class="ty-n">' + (i + 1) + '</span><div><b></b><span></span></div>';
    li.querySelector('b').textContent = s[0]; li.querySelector('div span').textContent = s[1];
    ol.appendChild(li);
  });
  var cta = $('cta'); cta.textContent = c.cta[0]; cta.href = c.cta[1];
  if (/^https?:/.test(c.cta[1])) { cta.target = '_blank'; cta.rel = 'noopener'; }

  var ex = $('extra');
  function box(label, value, sub) {
    ex.hidden = false;
    ex.innerHTML = '<small></small><b></b><span></span>';
    ex.querySelector('small').textContent = label; ex.querySelector('b').textContent = value; ex.querySelector('span').textContent = sub || '';
  }
  if (f === 'roi' && q.get('e')) box(q.get('c') || 'Your estimate', q.get('e'), 'Estimated extra value a year, from your own numbers.');
  if (f === 'imtex') {
    box('Your slot', q.get('s') || '21–27 January 2027', 'Hall 6, Stall A104 · BIEC, Bengaluru');
    var a = q.get('a'), b = q.get('b');
    if (a && b && /^[\dTZ]+$/.test(a + b)) {
      var t = 'Yantra24x7 meeting at IMTEX 2027 · Hall 6, Stall A104', place = 'Hall 6, Stall A104, Bangalore International Exhibition Centre (BIEC), Bengaluru';
      var g = document.createElement('a'); g.className = 'ty-cal';
      g.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t) + '&dates=' + a + '/' + b + '&location=' + encodeURIComponent(place);
      g.target = '_blank'; g.rel = 'noopener'; g.textContent = 'Add to Google Calendar';
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yantra24x7//IMTEX 2027//EN', 'BEGIN:VEVENT', 'UID:imtex2027-' + Date.now() + '@yantra24x7.com',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
        (q.get('d') === '1' ? 'DTSTART;VALUE=DATE:' : 'DTSTART:') + a, (q.get('d') === '1' ? 'DTEND;VALUE=DATE:' : 'DTEND:') + b,
        'SUMMARY:' + t, 'LOCATION:' + place.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var o = document.createElement('a'); o.className = 'ty-cal'; o.download = 'imtex-2027-yantra24x7.ics'; o.textContent = 'Apple / Outlook calendar';
      o.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      var row = document.createElement('div'); row.className = 'ty-cals'; row.appendChild(g); row.appendChild(o); ex.appendChild(row);
    }
  }

  /* confetti burst */
  var box2 = document.querySelector('.ty-confetti');
  if (box2 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var cols = ['#f7861e', '#e5620a', '#16a34a', '#ffb066', '#12212f', '#ffd29e'];
    for (var i = 0; i < 46; i++) {
      var p = document.createElement('i');
      p.style.cssText = '--x:' + (Math.random() * 100) + '%;--d:' + (Math.random() * 1.2).toFixed(2) + 's;--t:' + (2.4 + Math.random() * 1.8).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg;--s:' + (Math.random() * .6 + .6).toFixed(2) + ';background:' + cols[i % cols.length];
      box2.appendChild(p);
    }
  }
})();
