/* Video cover, only for accounts listed in the video_allowed table (loaded by config.js).
   The server enforces it: the "videos" storage refuses everyone else. */
(function () {
  function toast(a, b, k) { if (window.showToast) window.showToast(a, b, k); }
  function init() {
    var page = document.getElementById('pfPage'), file = document.getElementById('edCoverFile');
    if (!page || !file || !window.GOYAME_CLIENT) return setTimeout(init, 300);

    var css = document.createElement('style');
    css.textContent = '#pfPage .gp-cover video{display:block;width:100%;height:100%;object-fit:cover}';
    document.head.appendChild(css);

    /* a cover saved in the videos storage is played instead of shown as a picture */
    function play() {
      Array.prototype.forEach.call(page.querySelectorAll('.gp-cover img'), function (img) {
        var url = img.getAttribute('src');
        if (url.indexOf('/videos/') < 0) return;
        var v = document.createElement('video');
        v.muted = v.autoplay = v.loop = v.playsInline = true;
        v.src = url;
        img.parentNode.replaceChild(v, img);
        v.play().catch(function () {});
      });
    }
    new MutationObserver(play).observe(page, { childList: true, subtree: true });
    play();

    function user(c) { return c.auth.getSession().then(function (r) { return r.data.session.user; }); }
    /* allowed accounts also see their videos in the gallery */
    function check() {
      window.GOYAME_CLIENT().then(function (c) {
        return user(c).then(function (u) { return c.from('video_allowed').select('user_id').eq('user_id', u.id); });
      }).then(function (r) {
        file.accept = r.data && r.data.length ? 'image/*,video/mp4,video/webm,video/quicktime' : 'image/*';
      }).catch(function () {});
    }
    new MutationObserver(check).observe(page, { attributes: true, attributeFilter: ['class'] });
    check();

    /* videos are handled here; pictures go on to edit-profile.js */
    document.addEventListener('change', function (e) {
      var f = e.target === file && file.files && file.files[0];
      if (!f || !/^video\//.test(f.type)) return;
      e.stopPropagation();
      file.value = '';
      if (f.size > 52428800) return toast('Video Too Large', 'Choose a video under 50 MB.', 'err');
      toast('Please Wait', 'Uploading…', 'load');
      window.GOYAME_CLIENT().then(function (c) {
        return user(c).then(function (u) {
          var path = u.id + '/cover-video', store = c.storage.from('videos');
          return store.upload(path, f, { contentType: f.type, upsert: true }).then(function (up) {
            if (up.error) throw up.error;
            var url = store.getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
            return c.auth.updateUser({ data: { custom_cover: url } }).then(function (x) {
              if (x.error) throw x.error;
              var box = page.querySelector('.ep-cover'), img = new Image();
              img.alt = ''; img.src = url;
              box.textContent = ''; box.appendChild(img);
              toast('Saved', 'Your cover video was updated.', 'ok');
            });
          });
        });
      }).catch(function () { toast('Something Went Wrong', 'Could not upload the video. Please try again.', 'err'); });
    }, true);
  }
  init();
})();
