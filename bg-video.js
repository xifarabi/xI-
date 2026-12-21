/* Login page video background.
   Upload any .mp4 or .webm file to the top folder of the repo and it plays behind the login page.
   With more than one video, the one whose name sorts last is used. No video = the stars stay. */
(function () {
  var API = 'https://api.github.com/repos/xifarabi/xI-/contents/';
  var KEY = 'bgVideo';
  /* Plays at once, even if GitHub does not answer (it allows only 60 requests an hour per network). */
  var FIRST = '/' + encodeURIComponent('Black_Hole(720P).mp4');
  var login = document.getElementById('login');
  if (!login) return;
  var video = null, src = '', asked = false;

  var css = document.createElement('style');
  css.textContent = '#bgVideo{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none;opacity:.6;display:none}'
    + 'body.has-bgv #bgVideo{display:block}body.has-bgv #galaxyBg{visibility:hidden}body.has-bgv{background:transparent}'
    /* glass login buttons */
    + '#login .auth-btn,#login .auth-btn:hover{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(170,170,170,.75);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}';
  document.head.appendChild(css);

  function onLogin() {
    return !login.classList.contains('hidden') && !document.body.classList.contains('in-app');
  }

  function update() {
    var show = onLogin();
    if (show && !asked) { asked = true; find(); }
    document.body.classList.toggle('has-bgv', show && !!video && video.readyState >= 2);
    if (!video) return;
    if (show && !document.hidden) { var p = video.play(); if (p) p.catch(function () {}); }
    else video.pause();
  }

  function play(url) {
    if (url === src) return;
    src = url;
    if (video) video.remove();
    video = null;
    if (!url) return update();
    video = document.createElement('video');
    video.id = 'bgVideo';
    video.muted = true; video.loop = true; video.autoplay = true; video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    video.preload = 'auto';
    video.addEventListener('loadeddata', update);
    video.addEventListener('playing', update);
    video.src = url;
    document.body.appendChild(video);
    update();
  }

  function find() {
    var saved = '';
    try { saved = localStorage.getItem(KEY) || ''; } catch (e) {}
    play(saved || FIRST);
    fetch(API).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (files) {
      var list = files.filter(function (f) { return f.type === 'file' && /\.(mp4|webm)$/i.test(f.name); })
        .sort(function (a, b) { return a.name.localeCompare(b.name); });
      var f = list[list.length - 1];
      var url = f ? '/' + encodeURIComponent(f.name) + '?v=' + f.sha.slice(0, 8) : '';
      try { localStorage.setItem(KEY, url); } catch (e) {}
      play(url);
    }).catch(function () {});
  }

  new MutationObserver(update).observe(login, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', update);
  document.addEventListener('pointerdown', update);
  update();
})();
