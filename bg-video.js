/* Login page video background.
   Upload any .mp4 or .webm file to the top folder of the repo and it plays behind the login page.
   With more than one video, the one whose name sorts last is used. No video = plain black. */
(function () {
  var API = 'https://api.github.com/repos/xifarabi/xI-/contents/';
  var KEY = 'bgVideo';
  /* Plays at once, even if GitHub does not answer (it allows only 60 requests an hour per network).
     Must be a video that exists in the repo: update it when the video is replaced. */
  var FIRST = '/' + encodeURIComponent('Fondo_de_pantalla_cruzado___Logotipo_de_ojo,_Fantasía_arte_digital,_Arte_espacial(720P).mp4') + '?v=78c89541';
  var login = document.getElementById('login');
  if (!login) return;
  var video = null, src = '', asked = false;

  var css = document.createElement('style');
  css.textContent = '#bgVideo{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none;display:none}'
    + 'body.has-bgv #bgVideo{display:block}body.has-bgv{background:transparent}';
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

  /* Keep the first picture of the video, so the next refresh shows it at once. */
  function keep() {
    try {
      var c = document.createElement('canvas'), k = Math.min(1, 640 / video.videoHeight);
      c.width = video.videoWidth * k; c.height = video.videoHeight * k;
      c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      localStorage.setItem('bgFrame', c.toDataURL('image/jpeg', 0.7));
    } catch (e) {}
  }

  /* Drop the saved picture, so a removed video leaves nothing behind. */
  function forget() {
    try { localStorage.removeItem('bgFrame'); } catch (e) {}
    var early = document.getElementById('bgEarly');
    if (early) early.remove();
  }

  function play(url) {
    if (url === src) return;
    src = url;
    if (video) video.remove();
    video = null;
    if (!url) {
      forget();
      return update();
    }
    video = document.createElement('video');
    video.id = 'bgVideo';
    video.muted = true; video.loop = true; video.autoplay = true; video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    video.preload = 'auto';
    video.addEventListener('loadeddata', keep, { once: true });
    video.addEventListener('loadeddata', update);
    video.addEventListener('playing', update);
    /* The saved video is gone: forget it and try the one named in FIRST. */
    video.addEventListener('error', function () {
      if (src !== url) return;
      forget();
      if (url !== FIRST) play(FIRST);
    });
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
