/* Conversion events for Google Analytics 4 (G-EF9GETJW30). The Google tag itself sits in every page's <head>;
   this file only sends the click and form events, and loads the tag if a page is missing it. */
(function () {
  var GA_ID = 'G-EF9GETJW30';
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) window.gtag = function () { window.dataLayer.push(arguments); };
  var gtag = window.gtag;
  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(s);
    gtag('js', new Date()); gtag('config', GA_ID);
  }
  function ev(name, params) { gtag('event', name, params || {}); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('wa.me') > -1) ev('whatsapp_click', { page: location.pathname });
    else if (h.indexOf('tel:') === 0) ev('phone_click', { page: location.pathname });
    else if (h.indexOf('mailto:') === 0) ev('email_click', { page: location.pathname });
    else if (a.hasAttribute('data-booth-btn')) ev('booth_button_click', { page: location.pathname });
    else if (/^\/(contact|event#meeting)|^#meeting/.test(h) || a.hasAttribute('data-cta')) ev('book_diagnostic_click', { page: location.pathname, from: a.getAttribute('data-cta') || 'link' });
  }, true);
  document.addEventListener('submit', function (e) { var f = e.target; ev('form_submit', { form: f.id || f.getAttribute('data-form') || 'form', page: location.pathname }); }, true);
})();
