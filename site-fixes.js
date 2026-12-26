/* Small fixes and add-ons, loaded by config.js. */
(function () {
  /* the video background was removed: forget what older visits saved */
  try {
    localStorage.removeItem('bgVideo');
    localStorage.removeItem('bgFrame');
    sessionStorage.removeItem('bgTime');
  } catch (e) {}

  /* login page on small phones, and room between the big logo and the name */
  var css = document.createElement('style');
  css.textContent = '#login .xn-h{margin-top:10px}'
    + '@media (max-width:360px){#login .auth-btn{font-size:14px;gap:10px;white-space:nowrap}}';
  document.head.appendChild(css);

  /* typing boxes without a name get one for screen readers */
  window.addEventListener('load', function () {
    [].forEach.call(document.querySelectorAll('input,textarea'), function (f) {
      if (f.type !== 'hidden' && !f.getAttribute('aria-label') && !(f.labels && f.labels.length)) f.setAttribute('aria-label', f.placeholder || 'Text');
    });
  });
})();

/* AI chatbot on the home page (see ai-bot.js).
   Its voice (read aloud) is switched off: no listen icon and no menu row for it. */
(function () {
  try { localStorage.setItem('gx_ai_auto', 'false'); } catch (e) {}
  var css = document.createElement('style');
  css.textContent = '#aiPage button[aria-label="Listen"],#aiPage .ai-menu button[aria-label^="Read aloud"]{display:none!important}';
  document.head.appendChild(css);
  document.head.appendChild(Object.assign(document.createElement('script'), { src: '/ai-bot.js' }));
})();

/* Social links page: moving row of grey logos (see social-strip.js). */
document.head.appendChild(Object.assign(document.createElement('script'), { src: '/social-strip.js' }));
