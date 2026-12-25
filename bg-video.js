/* Login page background: a video or a picture.
   Upload any .mp4, .webm, .jpg, .png, .webp or .gif file to the top folder of the repo and it shows behind the login page.
   .github/workflows/bg-video.yml keeps only the newest one. With none = plain black. */
(function () {
  var API = 'https://api.github.com/repos/xifarabi/xI-/contents/';
  var KEY = 'bgVideo';
  /* Plays at once, even if GitHub does not answer (it allows only 60 requests an hour per network).
     Must be a video that exists in the repo: update it when the video is replaced. */
  var FIRST = '/' + encodeURIComponent('Fondo_de_pantalla_cruzado___Logotipo_de_ojo,_Fantasía_arte_digital,_Arte_espacial(720P).mp4') + '?v=78c89541';
  var login = document.getElementById('login');
  if (!login) return;
  var video = null, src = '', asked = false, timer = 0;

  /* The video fades in over the saved picture, so a refresh does not jump. Without a video the page is plain black. */
  var css = document.createElement('style');
  css.textContent = '#bgVideo{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none;opacity:0}'
    + 'body.has-bgv #bgVideo{opacity:1;transition:opacity .9s ease}body.has-bgv{background:transparent}';
  document.head.appendChild(css);

  function onLogin() {
    return !login.classList.contains('hidden') && !document.body.classList.contains('in-app');
  }

  /* "video" holds the element on screen: a <video>, or an <img> for a picture */
  function isPic() { return !!video && video.tagName === 'IMG'; }

  function ready() {
    if (isPic()) return video.complete && video.naturalWidth > 0;
    return !!video && video.readyState >= 2 && !video.seeking;
  }

  function update() {
    var show = onLogin();
    if (show && !asked) { asked = true; find(); }
    var on = show && ready();
    if (on !== document.body.classList.contains('has-bgv')) document.body.classList.toggle('has-bgv', on);
    /* Once the video is fully visible, the picture under it is no longer needed. */
    if (on && !timer) timer = setTimeout(function () { document.body.classList.add('bgv-done'); }, 1000);
    if (!video || isPic()) return;
    if (show && !document.hidden) { var p = video.play(); if (p) p.catch(function () {}); }
    else video.pause();
  }

  /* Keep the picture now on screen, so the next refresh shows it at once. */
  function keep() {
    if (!ready()) return;
    try {
      var w = video.videoWidth || video.naturalWidth, h = video.videoHeight || video.naturalHeight;
      var c = document.createElement('canvas'), k = Math.min(1, 640 / h);
      c.width = w * k; c.height = h * k;
      c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      localStorage.setItem('bgFrame', c.toDataURL('image/jpeg', 0.8));
    } catch (e) {}
  }

  /* Drop the saved picture, so a removed video leaves nothing behind.
     Only the picture is hidden: the button style in the same early style sheet stays. */
  function forget() {
    try { localStorage.removeItem('bgFrame'); } catch (e) {}
    document.body.classList.add('bgv-done');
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
    if (/\.(jpe?g|png|webp|gif)(\?|$)/i.test(url)) {
      video = document.createElement('img');
      video.id = 'bgVideo';
      video.alt = '';
      video.setAttribute('aria-hidden', 'true');
      video.addEventListener('load', function () { keep(); update(); });
      video.addEventListener('error', function () {
        if (src !== url) return;
        forget();
        if (url !== FIRST) play(FIRST);
      });
      video.src = url;
      document.body.appendChild(video);
      return update();
    }
    video = document.createElement('video');
    video.id = 'bgVideo';
    video.muted = true; video.loop = true; video.autoplay = true; video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    video.preload = 'auto';
    /* Carry on from where the video was before the refresh. */
    video.addEventListener('loadedmetadata', function () {
      try {
        var last = JSON.parse(sessionStorage.getItem('bgTime') || 'null');
        if (last && last.url === url && last.time < this.duration) this.currentTime = last.time;
      } catch (e) {}
    }, { once: true });
    video.addEventListener('loadeddata', keep, { once: true });
    video.addEventListener('loadeddata', update);
    video.addEventListener('seeked', update);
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
      var list = files.filter(function (f) { return f.type === 'file' && /\.(mp4|webm|jpe?g|png|webp|gif)$/i.test(f.name); })
        .sort(function (a, b) { return a.name.localeCompare(b.name); });
      var f = list[list.length - 1];
      var url = f ? '/' + encodeURIComponent(f.name) + '?v=' + f.sha.slice(0, 8) : '';
      try { localStorage.setItem(KEY, url); } catch (e) {}
      play(url);
    }).catch(function () {});
  }

  window.addEventListener('pagehide', function () {
    if (!ready()) return;
    keep();
    try { sessionStorage.setItem('bgTime', JSON.stringify({ url: src, time: video.currentTime })); } catch (e) {}
  });
  new MutationObserver(update).observe(login, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', update);
  document.addEventListener('pointerdown', update);
  update();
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
