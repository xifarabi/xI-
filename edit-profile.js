/* Edit profile: the same layout as the profile page (profile.js classes and sizes), with the editing parts added. */
(function () {
  function init() {
    var $ = function (id) { return document.getElementById(id); };
    var page = $('pfPage');
    if (!page || $('edView') || !window.GOYAME_CLIENT) return;
    function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
    var CAM = svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>');
    var PEN = svg('<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>');
    var css = document.createElement('style');
    css.textContent =
      '#edView{display:none}#pfPage.editing #edView{display:block}#pfPage.editing .pf-top,#pfPage.editing .pf-body{visibility:hidden}'
      + '#edView{--u:calc(min(100vw,480px) / 672);position:absolute;inset:0;z-index:3;overflow-y:auto;overflow-x:hidden;background:#000;color:#fff;text-align:left}'
      + '#edView button{display:flex;align-items:center;justify-content:center;width:auto;margin:0;padding:0;border:0;color:#fff;font:inherit;filter:none;box-shadow:none;cursor:pointer}'
      + '#edView .gp-top{position:absolute;width:calc(var(--u) * 72);height:calc(var(--u) * 72);border-radius:50%;background:rgba(20,20,26,.82)}'
      + '#edView .gp-av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);border-radius:50%;background:#000}'
      + '#edView .gp-av .av{display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%}'
      + '#edView .gp-av .av img{width:100%;height:100%;object-fit:cover}'
      + '#edView .ed-pc{position:absolute;right:calc(var(--u) * -10);bottom:calc(var(--u) * -10);width:calc(var(--u) * 56);height:calc(var(--u) * 56);display:flex;align-items:center;justify-content:center;border-radius:50%;background:#1c1c1e;border:2px solid #000}'
      + '#edView .ed-pc svg{width:58%;height:58%}'
      + '#edView .ed-name{flex:1;min-width:0;display:flex;align-items:center;gap:8px;height:calc(var(--u) * 75);box-sizing:border-box;padding:0 12px;border-radius:calc(var(--u) * 14);background:#1c1c1e}'
      + '#edView .ed-name input{flex:1;min-width:0;width:auto;margin:0;padding:0;border:0;outline:0;background:none;box-shadow:none;color:#fff;font:inherit;font-size:calc(var(--u) * 34);font-weight:700;text-align:left}'
      + '#edView .ed-name svg{flex:none;width:20px;height:20px;color:#fff}'
      + '#edView .gp-no{flex:none;gap:calc(var(--u) * 18);height:calc(var(--u) * 75);padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:#1c1c1e;font-size:calc(var(--u) * 28);font-weight:700}'
      + '#edView .ed-box{margin:16px calc(var(--u) * 26) 0;padding:12px 14px;border-radius:14px;background:#1c1c1e;font-size:13px;color:#8e8e93}'
      + '#edView textarea{display:block;width:100%;box-sizing:border-box;margin:6px 0 0;padding:0;border:0;outline:0;background:none;box-shadow:none;color:#fff;font:inherit;font-size:16px;resize:none}'
      + '#edView .ed-n{text-align:right}#edView .ed-hide{display:flex;justify-content:space-between;align-items:center;color:#fff;font-size:15px}'
      + '#edView .ed-save{display:block;width:calc(100% - var(--u) * 52);margin:16px auto 32px;padding:14px;border-radius:14px;background:#fff;color:#000;font-weight:700;font-size:16px}';
    document.head.appendChild(css);

    var view = document.createElement('div');
    view.id = 'edView';
    view.innerHTML = '<div class="gp-box"><div class="gp-cover ep-cover"></div>'
      + '<button type="button" class="gp-top no-rip" data-a="back" aria-label="Back" style="left:calc(var(--u) * 36);top:calc(var(--u) * 36)">' + svg('<path d="M19 12H5m7 7-7-7 7-7"/>').replace('<svg ', '<svg style="width:52%;height:52%" ') + '</button>'
      + '<button type="button" class="gp-top no-rip" data-a="cover" aria-label="Change cover" style="right:calc(var(--u) * 26);top:calc(var(--u) * 293)">' + CAM.replace('<svg ', '<svg style="width:52%;height:52%" ') + '</button>'
      + '<button type="button" class="gp-av no-rip" data-a="photo" aria-label="Change photo"><span class="av"></span><span class="ed-pc">' + CAM + '</span></button>'
      + '<div class="gp-row"><label class="ed-name"><input maxlength="60" placeholder="Name">' + PEN + '</label><div class="gp-no"></div></div>'
      + '<label class="ed-box" style="display:block">Bio<textarea maxlength="150" rows="3" placeholder="Tell us about yourself..."></textarea><div class="ed-n"></div></label>'
      + '<label class="ed-box ed-hide">Hide my number<input type="checkbox"></label>'
      + '<button type="button" class="ed-save">Save Changes</button></div><input type="file" accept="image/*" hidden></div>';
    page.appendChild(view);
    var q = function (s) { return view.querySelector(s); };
    var name = q('.ed-name input'), bio = q('textarea'), hide = q('.ed-hide input'), file = q('input[type=file]'), save = q('.ed-save'), cover = q('.ep-cover');

    function toast(a, b, k) { if (window.showToast) window.showToast(a, b, k); }
    function count() { q('.ed-n').textContent = bio.value.length + '/150'; }
    function showCover(url) {
      cover.textContent = '';
      if (!/^https:\/\//i.test(url || '')) return;
      var img = new Image(); img.alt = ''; img.src = url; cover.appendChild(img);
    }
    function showBio(text) {
      var row = document.querySelector('#pfView .gp-row');
      if (!row) return;
      var b = document.querySelector('#pfView .gp-bio');
      if (!b) { b = document.createElement('div'); b.className = 'gp-bio'; b.style.cssText = 'margin:10px calc(var(--u) * 26) 0;color:#aaa;font-size:14px;white-space:pre-wrap;word-break:break-word'; row.parentNode.insertBefore(b, row.nextSibling); }
      b.textContent = text;
    }
    function photo() {
      var src = document.querySelector('#pfView .gp-av .av') || $('pfAv'), av = q('.gp-av .av'), s = getComputedStyle(src);
      av.innerHTML = $('pfAv').innerHTML;
      av.style.background = s.background;
      av.style.fontSize = s.fontSize;
      var icon = av.querySelector('svg'); if (icon) icon.style.display = 'none';
    }
    function meta() {
      return window.GOYAME_CLIENT().then(function (c) { return c.auth.getSession(); }).then(function (r) { return r.data.session.user.user_metadata || {}; });
    }
    new MutationObserver(photo).observe($('pfAv'), { childList: true, subtree: true });

    var was = false;
    new MutationObserver(function () {
      var on = page.classList.contains('editing');
      if (on && !was) {
        view.scrollTop = 0; photo(); showCover('');
        name.value = $('pfNameIn').value || $('pfName').textContent;
        var no = document.querySelector('#pfView .gp-no');
        q('.gp-no').textContent = no ? no.textContent : $('pfNo').textContent;
        hide.checked = $('pfHide').checked; bio.value = ''; bio.readOnly = true; count();
        meta().then(function (m) { bio.value = m.custom_bio || ''; bio.readOnly = false; count(); showCover(m.custom_cover); }).catch(function () {});
      }
      was = on;
    }).observe(page, { attributes: true, attributeFilter: ['class'] });
    var open = false;
    new MutationObserver(function () {
      var on = document.body.classList.contains('pf-open');
      if (on && !open) meta().then(function (m) { showBio(m.custom_bio || ''); }).catch(function () {});
      open = on;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    bio.addEventListener('input', count);
    q('[data-a=back]').addEventListener('click', function () { $('pfPen').click(); });
    q('[data-a=photo]').addEventListener('click', function () { $('pfAvBtn').click(); });
    q('[data-a=cover]').addEventListener('click', function () { file.click(); });

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      toast('Please Wait', 'Uploading…', 'load');
      var src = URL.createObjectURL(f), img = new Image();
      function bad() { URL.revokeObjectURL(src); toast('Something Went Wrong', 'Could not upload the photo. Please try again.', 'err'); }
      img.onerror = bad;
      img.onload = function () {
        var W = 1280, H = 745, k = Math.max(W / img.width, H / img.height), cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        cv.getContext('2d').drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
        cv.toBlob(function (blob) {
          window.GOYAME_CLIENT().then(function (c) {
            return c.auth.getSession().then(function (r) {
              var path = r.data.session.user.id + '/cover.jpg';
              return c.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg', upsert: true }).then(function (up) {
                if (up.error) throw up.error;
                var url = c.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
                return c.auth.updateUser({ data: { custom_cover: url } }).then(function (x) {
                  if (x.error) throw x.error;
                  URL.revokeObjectURL(src); showCover(url); toast('Saved', 'Your cover photo was updated.', 'ok');
                });
              });
            });
          }).catch(bad);
        }, 'image/jpeg', 0.85);
      };
      img.src = src;
    });

    save.addEventListener('click', function () {
      var n = name.value.trim(), b = bio.value.trim();
      if (!n) return toast('Name Required', 'Please enter your name.', 'err');
      save.disabled = true;
      var data = { custom_name: n };
      if (!bio.readOnly) data.custom_bio = b || null;
      window.GOYAME_CLIENT().then(function (c) { return c.auth.updateUser({ data: data }); }).then(function (r) {
        if (r.error) throw r.error;
        save.disabled = false;
        $('pfName').textContent = n; $('spName').textContent = n;
        if (!bio.readOnly) showBio(b);
        /* photo and "Hide my number" are saved by the old form's own Save button */
        var input = $('pfNameIn');
        if (input.value !== n) { input.value = n; input.dispatchEvent(new Event('input', { bubbles: true })); }
        if ($('pfHide').checked !== hide.checked) $('pfHide').click();
        toast('Saved', 'Your profile was updated.', 'ok');
        if (!$('pfSave').disabled) $('pfSave').click(); else $('pfPen').click();
      }).catch(function () { save.disabled = false; toast('Something Went Wrong', 'Could not save. Check your internet and try again.', 'err'); });
    });
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', function () { setTimeout(init, 0); });
})();
