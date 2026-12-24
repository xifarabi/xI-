/* Edit profile page: cover, photo, name and bio (loaded by config.js). Sizes are in units of a 672 wide design. */
(function () {
  function init() {
    var $ = function (id) { return document.getElementById(id); };
    var page = $('pfPage');
    if (!page || $('epView') || !window.GOYAME_CLIENT) return;
    var body = page.querySelector('.pf-body');
    function u(n) { return 'calc(var(--u) * ' + n + ')'; }
    function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; if (tag === 'button') n.type = 'button'; return n; }
    function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
    var BACK = svg('<path d="M19 12H5M12 19l-7-7 7-7"/>'), PEN = svg('<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>'), NEXT = svg('<path d="M9 18l6-6-6-6"/>'),
      CAM = svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>');

    var css = el('style');
    css.textContent =
      '#pfPage:not(.editing) #epView{display:none}'
      + '#pfPage.editing{overflow-y:auto;overflow-x:hidden;padding:0;background:#000}#pfPage.editing .pf-top{display:none}'
      + '#pfPage.editing .pf-body{display:block;width:100%;max-width:none;margin:0;padding:0}#pfPage.editing .pf-body>:not(#epView){display:none!important}'
      + '#epView{--u:calc(min(100vw,480px) / 672);width:' + u(672) + ';margin:0 auto;padding-bottom:' + u(60) + ';color:#fff;text-align:left}'
      + '#epView svg{width:100%;height:100%}'
      + '#epView button{width:auto;margin:0;padding:0;border:0;color:#fff;background:none;box-shadow:none;filter:none}'
      + '.ep-top{position:relative;height:' + u(391) + ';margin-bottom:' + u(115) + '}'
      + '.ep-cover{position:absolute;inset:0;overflow:hidden;background:linear-gradient(105deg,transparent 55%,rgba(0,0,0,.65)),linear-gradient(60deg,#1f74ad,#465bc4 38%,#7043dd 62%,#3b2468)}'
      + '.ep-cover img{width:100%;height:100%;object-fit:cover}'
      + '#epView .ep-round{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(20,20,26,.65)}'
      + '#epView .ep-back{left:' + u(40) + ';top:' + u(76) + ';width:' + u(67) + ';height:' + u(67) + '}#epView .ep-back svg{width:52%;height:52%}'
      + '#epView .ep-cam{left:' + u(569) + ';top:' + u(288) + ';width:' + u(77) + ';height:' + u(77) + '}#epView .ep-cam svg{width:54%;height:54%}'
      + '#epView #pfAvBtn{position:absolute;left:' + u(26) + ';top:' + u(326) + ';width:' + u(131) + ';height:' + u(131) + ';border-radius:50%;background:#000}'
      + '#epView #pfAv{width:calc(100% - ' + u(12) + ');height:calc(100% - ' + u(12) + ');margin:' + u(6) + ';font-size:' + u(52) + ';font-weight:700}'
      + '#epView .pf-cam{position:absolute;right:' + u(-4) + ';bottom:' + u(-6) + ';left:auto;top:auto;width:' + u(52) + ';height:' + u(52) + ';display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:50%;background:#1c1c20}'
      + '#epView .pf-cam svg{width:60%;height:60%}'
      + '.ep-h{margin:0 ' + u(26) + ';font-size:' + u(26) + ';font-weight:700;line-height:1.4}.ep-s{margin:0 ' + u(26) + ' ' + u(24) + ';font-size:' + u(22) + ';color:#8e8e93}'
      + '.ep-box{position:relative;margin:0 ' + u(26) + ' ' + u(26) + ';padding:' + u(18) + ' ' + u(26) + ';border:1px solid #45454b;border-radius:' + u(16) + ';background:#1f1f23}'
      + '.ep-k{font-size:' + u(22) + ';color:#a9a9b0}'
      + '#epView input#pfNameIn,#epView textarea{display:block;width:calc(100% - ' + u(100) + ');margin:' + u(8) + ' 0 0;padding:0;border:0;outline:0;border-radius:0;background:none;box-shadow:none;color:#fff;font:inherit;font-size:' + u(27) + ';text-align:left;resize:none}'
      + '#epView textarea{height:' + u(150) + '}'
      + '#epView .ep-ic{position:absolute;width:' + u(34) + ';height:' + u(34) + ';color:#b5b5bb}#epView .ep-ic{color:#b5b5bb}'
      + '.ep-n{text-align:right;font-size:' + u(22) + ';color:#8e8e93}';
    document.head.appendChild(css);

    var view = el('div'), top = el('div', 'ep-top'), cover = el('div', 'ep-cover');
    view.id = 'epView';
    var back = el('button', 'ep-round ep-back no-rip', BACK), cam = el('button', 'ep-round ep-cam no-rip', CAM), file = el('input');
    back.setAttribute('aria-label', 'Back'); cam.setAttribute('aria-label', 'Change cover photo');
    file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
    var avBtn = $('pfAvBtn'), nameIn = $('pfNameIn');
    [cover, back, cam, avBtn, file].forEach(function (n) { top.appendChild(n); });
    var nameBox = el('div', 'ep-box', '<div class="ep-k">Name</div>'), bioBox = el('div', 'ep-box', '<div class="ep-k">Bio</div>');
    nameIn.placeholder = 'Enter your name';
    var bio = el('textarea'), count = el('div', 'ep-n'); bio.maxLength = 150; bio.placeholder = 'Tell us about yourself...'; bio.setAttribute('aria-label', 'Bio');
    function icon(box, html, right, topPos, target) {
      var b = el('button', 'ep-ic no-rip', html);
      b.style.right = u(right); b.style.top = u(topPos); b.setAttribute('aria-label', 'Edit');
      b.addEventListener('click', function () { target.focus(); });
      box.appendChild(b);
    }
    nameBox.appendChild(nameIn); icon(nameBox, PEN, 72, 38, nameIn); icon(nameBox, NEXT, 24, 38, nameIn);
    bioBox.appendChild(bio); bioBox.appendChild(count); icon(bioBox, PEN, 26, 55, bio);
    [top, el('div', 'ep-h', 'EDIT PROFILE'), el('div', 'ep-s', 'ACCOUNT DETAILS'), nameBox, bioBox].forEach(function (n) { view.appendChild(n); });
    body.appendChild(view);

    function toast(a, b, kind) { if (window.showToast) window.showToast(a, b, kind); }
    function fail() { toast('Something Went Wrong', 'Could not save. Check your internet and try again.', 'err'); }
    function save(data) {
      return window.GOYAME_CLIENT().then(function (c) { return c.auth.updateUser({ data: data }); }).then(function (r) {
        if (r.error) throw r.error;
        toast('Saved', 'Your profile was updated.', 'ok');
      });
    }
    function showCover(url) {
      cover.textContent = '';
      if (!/^https:\/\//i.test(url || '')) return;
      var img = new Image(); img.alt = ''; img.src = url; cover.appendChild(img);
    }
    function length() { count.textContent = bio.value.length + '/150'; }

    var savedBio = '', wasEditing = false;
    function onMode() {
      var on = page.classList.contains('editing');
      if (on && !wasEditing) {
        page.scrollTop = 0; savedBio = ''; bio.value = ''; bio.readOnly = true; length(); showCover('');
        window.GOYAME_CLIENT().then(function (c) { return c.auth.getSession(); }).then(function (r) {
          var m = r.data.session.user.user_metadata || {};
          savedBio = m.custom_bio || ''; bio.value = savedBio; bio.readOnly = false; length(); showCover(m.custom_cover);
        }).catch(function () {});
      }
      wasEditing = on;
    }
    new MutationObserver(onMode).observe(page, { attributes: true, attributeFilter: ['class'] });

    back.addEventListener('click', function () { $('pfPen').click(); });
    bio.addEventListener('input', length);
    bio.addEventListener('change', function () {
      var v = bio.value.trim(), old = savedBio;
      if (v === old) return;
      savedBio = v;
      save({ custom_bio: v || null }).catch(function () { savedBio = old; fail(); });
    });
    /* an empty name is not saved */
    nameIn.addEventListener('change', function () {
      var v = nameIn.value.trim(), old = nameIn.dataset.orig || '';
      if (!v) { nameIn.value = old; return; }
      if (v === old) return;
      nameIn.dataset.orig = v;
      save({ custom_name: v }).then(function () { $('pfName').textContent = v; $('spName').textContent = v; })
        .catch(function () { nameIn.dataset.orig = old; nameIn.value = old; fail(); });
    });
    nameIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') nameIn.blur(); });

    function shrink(f) {
      return new Promise(function (resolve, reject) {
        var src = URL.createObjectURL(f), img = new Image();
        img.onload = function () {
          var W = 1280, H = Math.round(W * 391 / 672), k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
          var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
          cv.getContext('2d').drawImage(img, (W - img.naturalWidth * k) / 2, (H - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
          URL.revokeObjectURL(src);
          cv.toBlob(function (b) { b ? resolve(b) : reject(new Error('image')); }, 'image/jpeg', 0.85);
        };
        img.onerror = function () { URL.revokeObjectURL(src); reject(new Error('image')); };
        img.src = src;
      });
    }
    cam.addEventListener('click', function () { file.click(); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      toast('Please Wait', 'Uploading…', 'load');
      Promise.all([shrink(f), window.GOYAME_CLIENT()]).then(function (a) {
        var c = a[1];
        return c.auth.getSession().then(function (r) {
          var path = r.data.session.user.id + '/cover.jpg';
          return c.storage.from('avatars').upload(path, a[0], { contentType: 'image/jpeg', upsert: true }).then(function (up) {
            if (up.error) throw up.error;
            var url = c.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
            return save({ custom_cover: url }).then(function () { showCover(url); });
          });
        });
      }).catch(function () { toast('Something Went Wrong', 'Could not upload the photo. Please try again.', 'err'); });
    });
    onMode();
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();
