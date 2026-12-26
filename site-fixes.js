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

/* Profile photo, cover and profile video uploads are switched off (the server refuses them too).
   Pictures already saved stay. */
(function () {
  var css = document.createElement('style');
  css.textContent = '#pfPage #edView .ed-pc,#pfPage #edView [data-a=cover],#pfAvBtn{display:none!important}'
    + '#pfPage #edView [data-a=photo],#pfPage #pfView .gp-av{pointer-events:none}';
  document.head.appendChild(css);
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#pfFile,#edCoverFile,#pfAvBtn,[data-a=photo],[data-a=cover]')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();

/* Tab and home-screen icon: the xl logo. */
[].forEach.call(document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]'), function (l) { l.href = '/icon.svg?v=2'; });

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

/* Search: the bar opens from the search button leftwards up to the logo, and the results slide in from the right.
   Closing is the opposite: the results slide away to the right, then the bar shrinks back into the button.
   The searching itself is unchanged (chat.js). A found user has a message icon instead of the save button. */
(function () {
  var icon = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M21 12a8 8 0 0 1-11.6 7L4 20l1.2-4.6A8 8 0 1 1 21 12z\'/%3E%3C/svg%3E") center/contain no-repeat';
  var css = document.createElement('style');
  css.textContent =
    /* the logo and the settings button stay on screen */
    'body.in-app.on-search header{display:block}body.in-app.on-search .sp-tab{display:flex}'
    + '#search{animation:none!important}'
    + 'body.on-search .su-stage{position:fixed;top:26px;left:73px;right:66px;width:auto;max-width:none;margin:0;gap:0;z-index:3500;animation:gxOpen .45s cubic-bezier(.22,1,.36,1)}'
    + '@keyframes gxOpen{from{left:calc(100% - 108px)}}'
    + 'body.on-search .su-stage .su-search{height:42px;padding:0 42px 0 14px;background:#000}'
    /* the back button becomes the close cross at the end of the bar */
    + 'body.on-search .su-stage .sr-back{position:absolute;top:1px;right:1px;z-index:2;width:40px;height:40px;border:0;background:none}'
    + 'body.on-search .su-stage .sr-back svg{display:none}body.on-search .su-stage .sr-back::after{content:"\\2715";font-size:15px}'
    + 'body.on-search #suRes{animation:gxSlide .55s cubic-bezier(.16,1,.3,1)}'
    + '@keyframes gxSlide{from{transform:translateX(100%)}}'
    /* closing */
    + 'body.on-search.gx-closing #suRes{animation:none;transform:translateX(110%);transition:transform .4s ease-in}'
    + 'body.on-search.gx-closing .su-stage{animation:none;left:calc(100% - 108px);transition:left .4s cubic-bezier(.22,1,.36,1) .12s}'
    + 'body.on-search.gx-closing .su-stage .su-search{padding:0;overflow:hidden}'
    + 'body.on-search.gx-closing .su-search>*,body.on-search.gx-closing .su-stage .sr-back{opacity:0;transition:opacity .2s}'
    + '#suRes .su-card .su-save{display:none}'
    + '#suRes .su-card[role="button"]::after{content:"";flex:none;width:22px;height:22px;margin:0 6px 0 auto;background:rgba(255,255,255,.8);-webkit-mask:' + icon + ';mask:' + icon + '}';
  document.head.appendChild(css);

  var tab = document.getElementById('srTab'), box = document.getElementById('suIn'), back = document.getElementById('srBack');
  if (tab && box) tab.addEventListener('click', function () {
    document.body.classList.remove('gx-closing');
    setTimeout(function () { box.focus(); }, 0);
  });

  /* the cross: play the closing animation first, then let chat.js close the page */
  var closing = false, ready = false;
  if (back) document.addEventListener('click', function (e) {
    if (!back.contains(e.target) || ready) return;
    e.stopPropagation();
    if (closing) return;
    closing = true;
    box.blur();
    document.body.classList.add('gx-closing');
    setTimeout(function () {
      ready = true; back.click(); ready = false; closing = false;
      setTimeout(function () { document.body.classList.remove('gx-closing'); }, 300);
    }, 540);
  }, true);
})();
