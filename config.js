/* Site settings (safe to be public: this is the Supabase publishable key, never put a secret key here). */
window.GX_CONFIG = {
  SB_URL: 'https://vgqeystxgtllkyqcnper.supabase.co',
  SB_KEY: 'sb_publishable_VBSHCNzOk9eBW1sSlNgHTA_1maHSou3',

  /* ---- Translation (used by translate.js) ----
     The site is English only for now. To turn translation on later:
       1. Put your Translation API key below (Google Cloud Translation API v2), or
          put the address of your own server / Edge Function in TRANSLATE_API_URL
          (it must accept the same request and give the same reply as Google v2).
       2. Add the languages you want to the LANGS list at the top of app.js.
     A key placed here is visible to everyone who opens the site, so in Google Cloud limit it to
     your website address (HTTP referrer) and to the Cloud Translation API only.
     Leave both empty and the site simply stays in English. */
  TRANSLATE_API_KEY: '',
  TRANSLATE_API_URL: ''
};

/* Refresh: a grey loading screen covers everything until the page you were on is back, then it fades away. */
(function () {
  var signed = false, view = null;
  try {
    view = sessionStorage.getItem('gx_view');
    signed = Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k); });
  } catch (e) {}
  if (!signed || !view) return;
  var root = document.documentElement;
  var css = document.createElement('style');
  css.textContent = 'html.gx-calm body *{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important}'
    + '.gx-cover{position:fixed;inset:0;z-index:2147483004;background:#1c1c1e;transition:opacity .3s ease}'
    + '.gx-cover::after{content:"";position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-20px 0 0 -20px;border:3px solid rgba(255,255,255,.18);border-top-color:#fff;border-radius:50%;animation:gxTurn .8s linear infinite}'
    + '@keyframes gxTurn{to{transform:rotate(360deg)}}';
  document.head.appendChild(css);
  var cover = document.createElement('div');
  cover.className = 'gx-cover';
  cover.setAttribute('role', 'status');
  cover.setAttribute('aria-label', 'Loading');
  root.appendChild(cover);
  root.classList.add('gx-calm');
  var start = Date.now(), done = false;
  function show() {
    if (done) return;
    done = true;
    root.classList.remove('gx-calm');
    cover.style.opacity = '0';
    cover.style.pointerEvents = 'none';
    setTimeout(function () { cover.remove(); }, 350);
  }
  (function wait() {
    var b = document.body, login = document.getElementById('login');
    var ready = b && b.classList.contains('in-app') && b.classList.contains('mfa-ok') && window.__gxRestoring === false;
    /* the two-step code box or the login page must never stay covered */
    var stop = document.querySelector('.mfs') || (document.readyState === 'complete' && login && !login.classList.contains('hidden'));
    if (ready) setTimeout(show, 500);
    else if (stop || Date.now() - start > 15000) show();
    else setTimeout(wait, 100);
  })();
})();

/* Login page video background (see bg-video.js) and the back arrow of the sign-in pages (see su-back.js). */
['/bg-video.js', '/su-back.js'].forEach(function (src) {
  document.head.appendChild(Object.assign(document.createElement('script'), { src: src }));
});

/* Runs before the video loads: grey glass buttons, and a picture instead of black.
   The picture is the one saved on the last visit, or bg.jpg from the repo on a first visit.
   It sits in the same place and size as the video, which fades in over it.
   No picture once the last check found no video: then the page is plain black. */
(function () {
  var css = '#login .auth-btn,#login .auth-btn:hover{background:rgba(255,255,255,.06)}', pic = '', video = null;
  try {
    pic = localStorage.getItem('bgFrame') || '';
    video = localStorage.getItem('bgVideo');
  } catch (e) {}
  if (pic.indexOf('data:image/jpeg') !== 0) pic = video === '' ? '' : '/bg.jpg';
  if (pic) {
    var on = 'html:not(.mfl-on) body:not(.in-app):not(.bgv-done)';
    css += on + '{background:transparent}'
      + on + '::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:url(' + pic + ') center/cover no-repeat}';
  }
  var el = document.createElement('style');
  el.id = 'bgEarly';
  el.textContent = css;
  document.head.appendChild(el);
})();

/* Profile page design (see profile.js). */
document.head.appendChild(Object.assign(document.createElement('script'), { src: '/profile.js' }));

/* Social links (see social.js). */
document.head.appendChild(Object.assign(document.createElement('script'), { src: '/social.js' }));

/* Make the logos look like the real ones. */
(function () {
  var el = document.createElement('style');
  el.textContent =
    /* no ring: it made a pale line along the edge of the gradient logos */
    '#pfPage .sc-ic,.sc-row .sc-ic{border:0!important}'
    + '.sc-ic[aria-label="Messenger"]{background:radial-gradient(circle at 20% 100%,#0099ff 0%,#a033ff 60%,#ff5280 90%,#ff7061 100%)!important}'
    + '.sc-ic[aria-label="Instagram"]{background:radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)!important}'
    + '.sc-ic[aria-label="TikTok"] svg{filter:drop-shadow(-1.5px -1px 0 #25f4ee) drop-shadow(1.5px 1px 0 #fe2c55)}'
    /* these two shapes are already a full circle: coloured circle, white letter or plane */
    + '.sc-ic[aria-label="Facebook"]{background:#fff!important;color:#0866ff!important}'
    + '.sc-ic[aria-label="Telegram"]{background:#fff!important;color:#26a5e4!important}'
    + '.sc-ic[aria-label="Facebook"] svg,.sc-ic[aria-label="Telegram"] svg{width:100%;height:100%}'
    /* white ghost with a black outline */
    + '.sc-ic[aria-label="Snapchat"] svg{width:66%;height:66%;overflow:visible}'
    + '.sc-ic[aria-label="Snapchat"] path{fill:#fff;stroke:#000;stroke-width:1.3px;stroke-linejoin:round}';
  document.head.appendChild(el);
})();
