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

/* Profile page: menu, share and pencil on top, saved links with names; everything editable is inside the pencil. */
window.addEventListener('load', function () {
  var view = document.getElementById('pfView');
  if (!view) return;
  var box = view.querySelector('.gp-box'), name = box.querySelector('.gp-name'), stack = box.querySelector('.gx-stack'), back = box.querySelector('.gp-top');
  var page = document.getElementById('pfPage'), panel = page.querySelector('.gx-sheet'), row = document.createElement('div');
  var names = { facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', telegram: 'Telegram', messenger: 'Messenger', tiktok: 'TikTok', youtube: 'YouTube', x: 'X', snapchat: 'Snapchat', linkedin: 'LinkedIn', discord: 'Discord', threads: 'Threads' };
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  function line(label) { return Array.prototype.filter.call(panel.querySelectorAll('button.gx-line'), function (b) { return b.textContent === label; })[0]; }
  function button(label, icon, right, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'gp-top no-rip'; b.setAttribute('aria-label', label); b.innerHTML = svg(icon);
    b.style.right = 'calc(var(--u) * ' + right + ')'; b.addEventListener('click', fn); box.appendChild(b);
  }
  back.innerHTML = svg('<path d="M4 6h16M4 12h16M4 18h16"/>');
  button('Edit profile', '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', 36, function () {
    name.click();
    if (!line('Share profile')) return;
    /* the circles show the sites not added yet; when all are added, the first five */
    stack.click();
    var all = {}, todo = [], order = ['x', 'facebook', 'whatsapp', 'instagram', 'tiktok', 'youtube', 'telegram', 'messenger', 'snapchat', 'linkedin', 'discord', 'threads'];
    [].forEach.call(panel.querySelectorAll('.gx-item'), function (item) {
      var ic = item.querySelector('.gx-ic'), k = ic.className.replace('gx-ic gx-', '');
      all[k] = ic.cloneNode(true);
      if (item.querySelector('i').textContent === 'Add') todo.push(k);
    });
    name.click();
    line('Share profile').remove();
    var links = document.createElement('button');
    links.type = 'button'; links.className = 'gx-line no-rip'; links.innerHTML = '<span class="gx-t"><b>Social links</b></span>';
    order.filter(function (k) { return !todo.length || todo.indexOf(k) >= 0; }).slice(0, 5).forEach(function (k) { if (all[k]) links.appendChild(all[k]); });
    links.addEventListener('click', function () { stack.click(); });
    panel.insertBefore(links, panel.children[1]);
  });
  button('Share', '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', 128, function () {
    name.click();
    var share = line('Share profile');
    if (share) share.click();
    page.querySelector('.gx-wrap').classList.remove('show');
  });
  var css = document.createElement('style');
  css.textContent = '.gp-name{pointer-events:none}.gp-name::after{content:none!important}#pfView .gx-stack{display:none}#pfView #pfViews{right:calc(var(--u) * 218)}'
    + '.gx-mine{display:flex;flex-wrap:wrap;gap:14px;margin:0 calc(var(--u) * 26);padding-bottom:30px}.gx-mine a{display:flex;flex-direction:column;align-items:center;gap:6px;width:62px;font-size:11px;color:#8e8e93;text-decoration:none}.gx-mine .gx-ic{width:48px;height:48px}';
  document.head.appendChild(css);
  row.className = 'gx-mine'; box.appendChild(row);
  var seq = 0;
  function paint() {
    var my = ++seq;
    window.GOYAME_RPC('goyame_my_profile').then(function (no) { return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) }); }).then(function (l) {
      if (my !== seq) return;
      var wrap = page.querySelector('.gx-wrap'), was = wrap.classList.contains('show');
      row.textContent = '';
      Object.keys(names).forEach(function (k) {
        var u = l && l[k];
        if (typeof u !== 'string' || !/^https:\/\//i.test(u)) return;
        var a = document.createElement('a'), ic = document.createElement('span'), t = document.createElement('span');
        a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; t.textContent = names[k];
        ic.className = 'gx-ic gx-' + k; a.appendChild(ic); a.appendChild(t); row.appendChild(a);
        var src = stack.querySelector('.gx-' + k);
        if (src) { ic.innerHTML = src.innerHTML; ic.style.cssText = src.style.cssText; return; }
        /* more than four links: take the logo from the list */
        stack.click();
        var item = [].filter.call(panel.querySelectorAll('.gx-item'), function (n) { return n.querySelector('.gx-' + k); })[0];
        if (item) { var s = item.querySelector('.gx-ic'); ic.innerHTML = s.innerHTML; ic.style.cssText = s.style.cssText; }
        if (!was) wrap.classList.remove('show');
      });
    }).catch(function () {});
  }
  var open = false;
  function check() { var now = document.body.classList.contains('pf-open'); if (now && !open) { row.textContent = ''; paint(); } open = now; }
  new MutationObserver(check).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  var rpc = window.GOYAME_RPC;
  window.GOYAME_RPC = function (fn) {
    var p = rpc.apply(this, arguments);
    if (fn === 'goyame_socials_set') p.then(function () { setTimeout(paint, 0); }, function () {});
    return p;
  };
  check();
});
