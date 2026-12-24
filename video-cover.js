/* Video photo and video cover (MP4), only for accounts listed in video_allowed (loaded by config.js).
   A still frame is saved as the ordinary photo/cover, so every other place keeps working;
   the video is laid over it on your profile, your Edit page and when others open your profile. */
(function () {
  var MAX = 10485760, now = {}, failed = {}, cleaning = false;
  var KINDS = {
    cover: { input: 'edCoverFile', boxes: '#pfView .gp-cover,#edView .ep-cover', w: 1280, h: 745 },
    avatar: { input: 'pfFile', boxes: '#pfView .gp-av .av,#edView .gp-av .av', w: 256, h: 256 }
  };
  function $(id) { return document.getElementById(id); }
  function toast(a, b, k) { if (window.showToast) window.showToast(a, b, k); }

  /* the video counts only while its still frame is still the current photo/cover */
  function read(m) {
    var out = {};
    Object.keys(KINDS).forEach(function (k) {
      var pic = m['custom_' + k], url = m['custom_' + k + '_video'];
      if (pic && url && pic === m['custom_' + k + '_for'] && /^https:\/\//i.test(url)) out[k] = { pic: pic, url: url };
    });
    return out;
  }
  /* each box keeps its own player: when the page redraws the box, the same one goes back in,
     so the video does not load again or start over */
  function attach(box, want) {
    var v = box.gxVideo;
    if (!want || failed[want.url]) {
      if (v) v.remove();
      box.gxVideo = null;
      return;
    }
    if (!v || v.getAttribute('src') !== want.url) {
      if (v) v.remove();
      v = box.gxVideo = document.createElement('video');
      v.defaultMuted = v.muted = v.autoplay = v.loop = v.playsInline = true;
      v.poster = want.pic;
      v.onerror = function () { failed[want.url] = true; v.remove(); };
      v.src = want.url;
    }
    if (v.parentNode !== box) {
      box.appendChild(v);
      v.play().catch(function () {});
    }
  }
  function each(selector, fn) { Array.prototype.forEach.call(document.querySelectorAll(selector), fn); }
  function paint() {
    Object.keys(KINDS).forEach(function (k) {
      each(KINDS[k].boxes, function (box) { attach(box, now[k]); });
    });
  }

  /* another person's profile: their videos sit beside their uploaded photo
     (a replaced video is deleted, so a missing file simply leaves the picture) */
  function others() {
    each('.pv .pv-card', function (card) {
      var av = card.querySelector(':scope > .av'), img = av && av.querySelector('img');
      var m = img && /^(https:\/\/.+\/object\/public\/)avatars\/([0-9a-f-]{36})\/avatar\.jpg(\?v=\d+)?$/i.exec(img.getAttribute('src'));
      function want(kind) { return m ? { pic: kind === 'avatar' ? img.src : '', url: m[1] + 'videos/' + m[2] + '/' + kind + '-video' + (m[3] || '') } : null; }
      var cover = card.querySelector('.gp-cover');
      if (av) attach(av, want('avatar'));
      if (cover) attach(cover, want('cover'));
    });
  }
  function set(state) {
    now = state;
    paint();
  }

  /* a video whose photo/cover was replaced is deleted from the server */
  function clean(c) {
    if (cleaning) return;
    cleaning = true;
    /* ask the server, not the saved copy, before deleting anything */
    c.auth.getUser().then(function (r) {
      var user = r.data && r.data.user, m = (user && user.user_metadata) || {};
      var old = Object.keys(KINDS).filter(function (k) { return m['custom_' + k + '_video'] && m['custom_' + k] !== m['custom_' + k + '_for']; });
      if (!old.length) return;
      return c.storage.from('videos').remove(old.map(function (k) { return user.id + '/' + k + '-video'; })).then(function (x) {
        if (x.error) throw x.error;
        var data = {};
        old.forEach(function (k) { data['custom_' + k + '_video'] = data['custom_' + k + '_for'] = null; });
        return c.auth.updateUser({ data: data });
      });
    }).catch(function () {}).then(function () { cleaning = false; });
  }

  /* a still picture from the start of the video */
  function frame(file, w, h) {
    return new Promise(function (resolve, reject) {
      var v = document.createElement('video'), src = URL.createObjectURL(file);
      v.muted = v.playsInline = true; v.preload = 'auto';
      v.onerror = function () { URL.revokeObjectURL(src); reject(new Error('video')); };
      v.onloadeddata = function () { v.currentTime = Math.min(0.1, v.duration || 0); };
      v.onseeked = function () {
        var cv = document.createElement('canvas'), s = Math.max(w / v.videoWidth, h / v.videoHeight);
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(v, (w - v.videoWidth * s) / 2, (h - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
        URL.revokeObjectURL(src);
        cv.toBlob(function (b) { b ? resolve(b) : reject(new Error('frame')); }, 'image/jpeg', 0.85);
      };
      v.src = src;
    });
  }
  function put(c, bucket, path, body, type) {
    var store = c.storage.from(bucket);
    return store.upload(path, body, { contentType: type, upsert: true }).then(function (r) {
      if (r.error) throw r.error;
      return store.getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
    });
  }
  function upload(kind, file) {
    var k = KINDS[kind];
    toast('Please Wait', 'Uploading…', 'load');
    window.GOYAME_CLIENT().then(function (c) {
      return c.auth.getSession().then(function (r) {
        var uid = r.data.session.user.id;
        return frame(file, k.w, k.h).then(function (still) {
          return put(c, 'videos', uid + '/' + kind + '-video', file, 'video/mp4').then(function (url) {
            return put(c, 'avatars', uid + '/' + kind + '.jpg', still, 'image/jpeg').then(function (pic) {
              var data = {};
              data['custom_' + kind] = data['custom_' + kind + '_for'] = pic;
              data['custom_' + kind + '_video'] = url;
              return c.auth.updateUser({ data: data }).then(function (x) {
                if (x.error) throw x.error;
                if (kind === 'avatar' && window.__setAvatar) {
                  var name = $('pfName').textContent;
                  window.__setAvatar($('pfAv'), pic, name); window.__setAvatar($('spAv'), pic, name);
                  window.__myAvatar = { url: pic, name: name };
                } else {
                  var box = document.querySelector('#edView .ep-cover'), img = new Image();
                  img.alt = ''; img.src = pic; box.textContent = ''; box.appendChild(img);
                }
                set(read(x.data.user.user_metadata || {}));
                toast('Saved', 'Your video was updated.', 'ok');
              });
            });
          });
        });
      });
    }).catch(function () { toast('Something Went Wrong', 'Could not upload the video. Please try another MP4.', 'err'); });
  }

  function init() {
    var page = $('pfPage');
    if (!page || !$('edCoverFile') || !window.GOYAME_CLIENT) return setTimeout(init, 300);
    var css = document.createElement('style');
    css.textContent = '#pfPage .gp-cover,#pfPage .gp-av .av{position:relative;overflow:hidden}'
      + '.pv.gp .pv-card .gp-cover{position:relative;overflow:hidden}.pv.gp .pv-card>.av{overflow:hidden}'
      + '.pv.gp .gp-cover video,.pv.gp .pv-card>.av video,#pfPage .gp-cover video,#pfPage .gp-av .av video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;border-radius:inherit}';
    document.head.appendChild(css);
    new MutationObserver(paint).observe(page, { childList: true, subtree: true });
    var view = document.querySelector('.pv');
    if (view) new MutationObserver(others).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

    window.GOYAME_CLIENT().then(function (c) {
      c.auth.onAuthStateChange(function (event, session) {
        var user = session && session.user;
        set(user ? read(user.user_metadata || {}) : {});
        if (!user) return;
        /* ask outside the auth callback; allowed accounts also see MP4 videos in the gallery */
        setTimeout(function () {
          clean(c);
          c.from('video_allowed').select('user_id').eq('user_id', user.id).then(function (r) {
            var accept = r.data && r.data.length ? 'image/*,video/mp4' : 'image/*';
            Object.keys(KINDS).forEach(function (k) { $(KINDS[k].input).accept = accept; });
          });
        }, 0);
      });
    }).catch(function () {});

    /* videos are handled here; pictures go on to the usual upload */
    document.addEventListener('change', function (e) {
      var kind = e.target.id === 'pfFile' ? 'avatar' : e.target.id === 'edCoverFile' ? 'cover' : '';
      var f = kind && e.target.files && e.target.files[0];
      if (!f || !/^video\//.test(f.type)) return;
      e.stopPropagation();
      e.target.value = '';
      if (f.type !== 'video/mp4') return toast('MP4 Only', 'Choose an MP4 video.', 'err');
      if (f.size > MAX) return toast('Video Too Large', 'Choose a video under 10 MB.', 'err');
      upload(kind, f);
    }, true);
  }
  init();
})();
