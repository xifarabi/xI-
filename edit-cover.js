/* Default cover (navy and violet) and default photo (white-grey); shows your own cover on the profile;
   puts the saved name and bio back after a refresh; bio under the social logos; logo borders;
   fixes for taps and the camera buttons (loaded by config.js). */
(function () {
  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  var cover = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 672 391" preserveAspectRatio="xMidYMid slice">'
    + '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0b1026"/><stop offset=".55" stop-color="#2a1f5c"/><stop offset="1" stop-color="#0f4c5c"/></linearGradient>'
    + '<radialGradient id="a"><stop stop-color="#8b5cf6" stop-opacity=".7"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="b"><stop stop-color="#22d3ee" stop-opacity=".5"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient></defs>'
    + '<rect width="672" height="391" fill="url(#s)"/><circle cx="500" cy="70" r="230" fill="url(#a)"/><circle cx="120" cy="330" r="250" fill="url(#b)"/>'
    + '<path d="M0 300C130 240 250 350 390 290S590 210 672 250V391H0Z" fill="#fff" opacity=".06"/>'
    + '<path d="M0 340C160 290 290 390 440 330S610 290 672 310V391H0Z" fill="#000" opacity=".3"/>'
    + '<g fill="#fff"><circle cx="70" cy="70" r="2"/><circle cx="190" cy="140" r="1.4"/><circle cx="300" cy="55" r="1.8"/><circle cx="420" cy="165" r="1.2"/><circle cx="560" cy="120" r="2.2"/><circle cx="625" cy="45" r="1.4"/></g></svg>');

  /* once you have your own cover the default one is never drawn on your pages, not even while loading */
  var KEY = 'gx_cover', root = document.documentElement, mine = '';
  function own(url) {
    mine = url;
    root.classList.toggle('gx-owncover', !!url);
    try { if (url) localStorage.setItem(KEY, url); else localStorage.removeItem(KEY); } catch (e) {}
  }
  try { own(localStorage.getItem(KEY) || ''); } catch (e) {}
  window.addEventListener('galaxy:logout', function () { own(''); });
  var person = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e9e9eb"/>'
    + '<g fill="#a6a6ad"><circle cx="50" cy="39" r="18"/><path d="M17 100c0-22 15-35 33-35s33 13 33 35z"/></g></svg>');

  var css = document.createElement('style');
  css.textContent =
    'html:not(.gx-owncover) #pfPage .ep-cover,html:not(.gx-owncover) #pfPage #pfView .gp-cover,.pv.gp .pv-card .gp-cover{background:' + cover + ' center/cover}'
    + 'html.gx-owncover #pfPage .ep-cover,html.gx-owncover #pfPage #pfView .gp-cover{background:#111}'
    + '#pfPage .gp-cover{overflow:hidden}#pfPage .gp-cover img{display:block;width:100%;height:100%;object-fit:cover}'
    + '#pfPage #pfAv:not(:has(img)),#pfPage #pfView .gp-av .av:not(:has(img)),.pv.gp .pv-card>.av:not(:has(img)){background:' + person + ' center/cover!important;font-size:0!important}'
    + '#pfPage .av:not(:has(img)) svg,.pv.gp .pv-card>.av:not(:has(img)) svg{display:none}'
    /* the logos stay under the name; the bio comes after them */
    + '#pfPage #pfView .gp-box{display:flex;flex-direction:column}'
    + '#pfPage #pfView .gp-bio{order:2;text-align:center;margin:4px calc(var(--u) * 26) 24px!important}'
    /* a light grey ring so dark logos stand out on black */
    + 'html #pfView .sc-row .sc-ic,html .pv .sc-row .sc-ic,html body #scPage .sc-ic{border:1px solid #55555c!important}'
    /* camera on the photo: small, white, never cut off */
    + '#pfPage #edView .gp-av{display:flex;align-items:center;justify-content:center;overflow:visible!important;cursor:pointer}'
    + '#pfPage #edView .ed-pc{right:0;bottom:0;width:calc(var(--u) * 44);height:calc(var(--u) * 44);background:#fff;color:#000;border:2px solid #000;z-index:2}'
    + '#pfPage #edView .ed-pc svg{width:60%;height:60%;stroke-width:2.2}'
    /* one tap is enough */
    + '#pfPage #edView [data-a]{z-index:5;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
    + '#pfPage #edView label.gp-top{display:flex;align-items:center;justify-content:center;cursor:pointer}'
    /* the number cannot be edited: plain grey text, no box */
    + '#pfPage #edView .gp-no{display:flex;align-items:center;padding:0;background:none;color:#8e8e93;pointer-events:none;user-select:none}';
  document.head.appendChild(css);

  /* tapping the photo on the profile page does nothing */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#pfView .gp-av')) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  /* the camera buttons become labels of their file inputs, so the phone opens the gallery itself */
  function cameras() {
    var view = document.getElementById('edView');
    if (!view) return;
    var file = view.querySelector('input[type=file]');
    file.id = 'edCoverFile';
    [['photo', 'pfFile'], ['cover', 'edCoverFile']].forEach(function (pair) {
      var old = view.querySelector('button[data-a=' + pair[0] + ']');
      if (!old) return;
      var label = document.createElement('label');
      label.className = old.className.replace('no-rip', '');
      label.htmlFor = pair[1];
      label.setAttribute('data-a', pair[0]);
      label.setAttribute('aria-label', old.getAttribute('aria-label'));
      label.style.cssText = old.style.cssText;
      while (old.firstChild) label.appendChild(old.firstChild);
      old.parentNode.replaceChild(label, old);
    });
  }

  function init() {
    var page = document.getElementById('pfPage');
    if (!page || !window.GOYAME_CLIENT) return;
    cameras();
    function show(url) {
      own(url);
      var box = page.querySelector('#pfView .gp-cover');
      if (!box) return;
      var old = box.querySelector('img');
      if ((old ? old.getAttribute('src') : '') === url) return;
      box.textContent = '';
      if (url) { var img = new Image(); img.alt = ''; img.src = url; box.appendChild(img); }
    }
    if (mine) show(mine);
    function bio(text) {
      var row = page.querySelector('#pfView .gp-row');
      if (!row) return;
      var b = page.querySelector('#pfView .gp-bio');
      if (!b) { b = document.createElement('div'); b.className = 'gp-bio'; b.style.cssText = 'color:#aaa;font-size:14px;white-space:pre-wrap;word-break:break-word'; row.parentNode.insertBefore(b, row.nextSibling); }
      b.textContent = text;
    }
    /* after a refresh the page can come back with an empty name: fill it from the saved account */
    var saved = '', mail = '';
    var pfName = document.getElementById('pfName');
    function fill() {
      var input = document.getElementById('pfNameIn'), m = document.getElementById('pfMail2');
      if (saved && !pfName.textContent.trim()) {
        pfName.textContent = saved;
        var sp = document.getElementById('spName');
        if (sp && !sp.textContent.trim()) sp.textContent = saved;
      }
      if (saved && input && !input.value) { input.value = saved; input.dataset.orig = saved; }
      if (mail && m && !m.textContent.trim()) m.textContent = mail;
    }
    new MutationObserver(fill).observe(pfName, { childList: true, characterData: true, subtree: true });
    function load() {
      window.GOYAME_CLIENT().then(function (c) { return c.auth.getSession(); }).then(function (r) {
        var s = r.data.session;
        if (!s) return;
        var m = s.user.user_metadata || {}, url = m.custom_cover;
        mail = s.user.email || '';
        saved = m.custom_name || m.full_name || m.name || m.user_name || mail.split('@')[0];
        fill();
        bio(m.custom_bio || '');
        show(/^https:\/\//i.test(url || '') ? url : '');
      }).catch(function () {});
    }
    /* a new cover picked on the Edit page shows on the profile right away */
    new MutationObserver(function () {
      var img = page.querySelector('.ep-cover img');
      if (img) show(img.getAttribute('src'));
    }).observe(page, { childList: true, subtree: true });
    /* keep the cover in place when Edit opens, so the default picture does not flash */
    new MutationObserver(function () {
      var box = page.querySelector('.ep-cover'), img = page.querySelector('#pfView .gp-cover img');
      if (page.classList.contains('editing') && box && img && !box.firstChild) box.appendChild(img.cloneNode());
    }).observe(page, { attributes: true, attributeFilter: ['class'] });
    var wasOpen = false;
    function opened() {
      var open = document.body.classList.contains('pf-open');
      if (open && !wasOpen) {
        load();
        /* after a refresh only the profile comes back: open Settings under it, as usual,
           so the account is loaded (the photo upload needs it) */
        if (!document.body.classList.contains('sp-open')) document.getElementById('spTab').click();
      }
      wasOpen = open;
    }
    new MutationObserver(opened).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    opened();
  }
  if (document.readyState === 'complete') setTimeout(init, 200);
  else window.addEventListener('load', function () { setTimeout(init, 200); });
})();
