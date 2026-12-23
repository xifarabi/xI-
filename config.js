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

/* Login page video background (see bg-video.js) and the back arrow of the sign-in pages (see su-back.js). */
['/bg-video.js', '/su-back.js'].forEach(function (src) {
  document.head.appendChild(Object.assign(document.createElement('script'), { src: src }));
});

/* Social links are turned off for now: nothing of them is shown anywhere. */
(function () {
  var st = document.createElement('style');
  st.textContent = '#pfPage .pf-h,#pfSoc,.gp-socs,.pv-soc{display:none!important}';
  document.head.appendChild(st);
  window.addEventListener('load', function () {
    if (window.GX_SOC) window.GX_SOC.entries = function () { return []; };
    window.__socRow = function (box) { box.textContent = ''; };
  });
})();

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
