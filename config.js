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

/* A tap on a social logo opens the link the normal way, so the phone can open its app.
   (Runs before the slide-away handler of profile.js and keeps it from taking over.) */
document.addEventListener('click', function (e) {
  if (e.target.closest && e.target.closest('a.gp-s')) e.stopPropagation();
}, true);

/* Login page video background (see bg-video.js), the back arrow of the sign-in pages (see su-back.js),
   the social icons (see social-icons.js) and the site + username boxes (see social-form.js). */
['/bg-video.js', '/su-back.js', '/social-icons.js', '/social-form.js'].forEach(function (src) {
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

/* Social links on profiles: a bare address (example.com) is a Website, example.com/name is an
   account on that site, a gmail address is shown as Gmail. Logos are a little smaller. */
window.addEventListener('load', function () {
  var soc = window.GX_SOC;
  if (!soc) return;
  var GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.9"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
  var entries = soc.entries;
  soc.entries = function (links) {
    return entries(links).map(function (e) {
      if (e.k === 'email') {
        if (/@gmail\.com$/i.test(e.url)) e.n = 'Gmail';
        return e;
      }
      var u;
      try { u = new URL(e.url); } catch (x) { return e; }
      var host = u.hostname.replace(/^(www|m)\./i, '');
      var segs = u.pathname.split('/').filter(Boolean);
      if (!segs.length) {
        e.n = 'Website';
        e.p = { k: 'website', c: '#2563eb', i: GLOBE };
        e.handle = host;
      } else if (e.k === 'website') {
        var name = host.split('.')[0];
        e.n = name.charAt(0).toUpperCase() + name.slice(1);
        e.p = { k: 'website', c: '#2563eb', i: '<b style="font-size:22px">' + e.n.charAt(0) + '</b>' };
        e.handle = segs[segs.length - 1];
      }
      return e;
    });
  };
  window.__socRow = function (box, links) {
    box.textContent = '';
    soc.entries(links).forEach(function (e) { box.appendChild(soc.link(e)); });
  };
  var st = document.createElement('style');
  st.textContent = 'html .gp-s{min-width:calc(var(--u,1px) * 92)}'
    + 'html .gp-s .soc{width:calc(var(--u,1px) * 92);height:calc(var(--u,1px) * 92)}';
  document.head.appendChild(st);
});

/* Profile page design (see profile.js). */
document.head.appendChild(Object.assign(document.createElement('script'), { src: '/profile.js' }));
