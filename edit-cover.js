/* Default cover (white and black) and default photo (white-grey); shows your own cover on the profile (loaded by config.js). */
(function () {
  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  var lines = '';
  for (var i = 0; i < 14; i++) {
    lines += '<path d="M-20 ' + (250 + i * 11) + 'C170 ' + (150 + i * 14) + ' 330 ' + (420 - i * 6) + ' 692 ' + (40 + i * 17) + '" opacity="' + (0.75 - i * 0.045).toFixed(2) + '"/>';
  }
  var cover = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 672 391" preserveAspectRatio="xMidYMid slice">'
    + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dcdcde"/></linearGradient></defs>'
    + '<rect width="672" height="391" fill="url(#g)"/><path d="M230 391C420 350 470 190 672 150V391Z" fill="#0b0b0c"/>'
    + '<g fill="none" stroke="#111" stroke-width="1.2">' + lines + '</g></svg>');
  var person = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e9e9eb"/>'
    + '<g fill="#a6a6ad"><circle cx="50" cy="39" r="18"/><path d="M17 100c0-22 15-35 33-35s33 13 33 35z"/></g></svg>');

  var css = document.createElement('style');
  css.textContent =
    '#pfPage #epView .pf-cam{color:#fff;z-index:2}'
    /* the Edit page sits exactly where the profile sits, with the same shapes */
    + '#pfPage.editing .pf-body{position:static!important;transform:none!important;animation:none!important}'
    + '#pfPage.editing #epView{position:absolute;top:0;bottom:0;left:0;right:0;margin:0 auto!important;overflow-y:auto;overflow-x:hidden;background:#000}'
    + '#pfPage #epView .ep-top{margin:0 0 calc(var(--u) * 80)!important}'
    + '#pfPage #epView .ep-cover{border-radius:calc(var(--u) * 28)!important}'
    /* back arrow: same place and size as the menu button of the profile */
    + '#pfPage #epView .ep-back{left:calc(var(--u) * 36)!important;top:calc(var(--u) * 36)!important;width:calc(var(--u) * 72)!important;height:calc(var(--u) * 72)!important;background:rgba(20,20,26,.82)!important}'
    + '#pfPage #epView #pfAvBtn{overflow:visible!important;padding:0!important}'
    + '#pfPage #epView #pfAv{width:calc(100% - 10px)!important;height:calc(100% - 10px)!important;margin:5px!important}'
    + '#pfPage .ep-cover,#pfPage #pfView .gp-cover,.pv.gp .pv-card .gp-cover{background:' + cover + ' center/cover}'
    + '#pfPage .gp-cover{overflow:hidden}#pfPage .gp-cover img{display:block;width:100%;height:100%;object-fit:cover}'
    + '#pfPage #pfAv:not(:has(img)),#pfPage #pfView .gp-av .av:not(:has(img)),.pv.gp .pv-card>.av:not(:has(img)){background:' + person + ' center/cover!important;font-size:0!important}'
    + '#pfPage .av:not(:has(img)) svg,.pv.gp .pv-card>.av:not(:has(img)) svg{display:none}';
  document.head.appendChild(css);

  function init() {
    var page = document.getElementById('pfPage');
    if (!page || !window.GOYAME_CLIENT) return;
    function show(url) {
      var box = page.querySelector('#pfView .gp-cover');
      if (!box) return;
      var old = box.querySelector('img');
      if ((old ? old.getAttribute('src') : '') === url) return;
      box.textContent = '';
      if (url) { var img = new Image(); img.alt = ''; img.src = url; box.appendChild(img); }
    }
    function load() {
      window.GOYAME_CLIENT().then(function (c) { return c.auth.getSession(); }).then(function (r) {
        var s = r.data.session, url = s && s.user.user_metadata && s.user.user_metadata.custom_cover;
        show(/^https:\/\//i.test(url || '') ? url : '');
      }).catch(function () {});
    }
    /* a new cover picked on the Edit page shows on the profile right away */
    new MutationObserver(function () {
      var img = page.querySelector('.ep-cover img');
      if (img) show(img.getAttribute('src'));
    }).observe(page, { childList: true, subtree: true });
    var wasOpen = false;
    function opened() {
      var open = document.body.classList.contains('pf-open');
      if (open && !wasOpen) load();
      wasOpen = open;
    }
    new MutationObserver(opened).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    opened();
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', function () { setTimeout(init, 0); });
})();
