/* GALAXY PROFILE: the profile's page, styles and code are all in this one file (loaded by index.html).
   0. PAGE AND BASE STYLES
   1. PROFILE PAGE (mine and other people)
   2. SOCIAL LINKS
   3. SOCIAL LOGO LOOK
   4. EDIT PROFILE PAGE
   5. DEFAULT COVER AND PHOTO, NAME AND BIO
   6. VIDEO PHOTO AND VIDEO COVER
   7. MY PROFILE (photo, name, save, views)
   8. ANOTHER PERSON'S PROFILE
   Colours: change them in C below. */
var GX_PROFILE_COLORS = {
  bg: '#000',
  text: '#fff',
  box: '#1c1c1e',
  muted: '#8e8e93',
  soft: '#aaa',
  ring: '#55555c',
  coverEmpty: '#111',
  avatarBg: '#e9e9eb',
  avatarFg: '#a6a6ad',
  coverA: '#0b1026',
  coverB: '#2a1f5c',
  coverC: '#0f4c5c',
  glow1: '#8b5cf6',
  glow2: '#22d3ee',
  selected: '#34c759'
};
(function () {
  for (var k in GX_PROFILE_COLORS) document.documentElement.style.setProperty('--gx-' + k, GX_PROFILE_COLORS[k]);
})();

/* ================= 0. PAGE AND BASE STYLES ================= */
window.GXProfile = {};
(function () {
  var style = document.createElement('style');
  style.textContent = [
    '.pv { position: fixed; inset: 0; z-index: 4600; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding: calc(78px + env(safe-area-inset-top, 0px)) 20px 20px; overflow-y: auto; background: rgba(0, 0, 0, .72); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); opacity: 0; visibility: hidden; transition: opacity .3s ease, visibility 0s linear .3s; }',
    '.pv.show { opacity: 1; visibility: visible; transition: opacity .3s ease; }',
    '.pv-card { width: min(360px, 100%); padding: 0; text-align: center; background: none; border: 0; border-radius: 0; box-shadow: none; transform: translateY(10px); transition: transform .35s var(--ease); }',
    '.pv .pv-back { position: absolute; top: 22px; left: 14px; right: auto; margin: 0; z-index: 5; }',
    '.pv-seen { display: block; margin-top: 6px; font-size: 13px; color: rgba(255, 255, 255, .5); }',
    '.pv-seen.st-on { color: #34d27b; font-size: 13px; }',
    '.pv-no { margin-top: 6px; cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    '.pv-no.hid { display: none !important; }',
    '.pv-no svg { width: 14px; height: 14px; margin-left: 8px; vertical-align: -2px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }',
    '.pf-chk { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 54px; padding: 0 4px; font-size: 15px; cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    '.pv.show .pv-card { transform: none; }',
    '.pv-card .av { width: 96px; height: 96px; font-size: 38px; margin: 0 auto 16px; }',
    '.pv-card b { display: block; font-size: 22px; color: var(--gx-text); word-break: break-word; }',
    '.pv-card span.pv-no { display: block; margin: 6px 0 22px; font-size: 14px; letter-spacing: 1px; color: rgba(255, 255, 255, .6); }',
    '.pv-card { width: min(360px, 100%); }',
    '.pv-card span.pv-no { margin-bottom: 18px; }',
    '.pf-views { margin-left: auto; display: flex; align-items: center; flex: none; height: 38px; padding: 0 4px; border: 0; background: none; color: var(--gx-text); -webkit-tap-highlight-color: transparent; }',
    '.pf-views[hidden] { display: none; }',
    '.pf-views .av { width: 28px; height: 28px; margin-left: -9px; font-size: 12px; border: 2px solid var(--gx-bg); }',
    '.pf-views .av:first-child { margin-left: 0; }',
    '.pf-views .vcnt { margin-left: 6px; font-size: 12px; font-weight: 600; opacity: .7; }',
    '.pf-views:not([hidden]) + .pf-pen { margin-left: 8px; }',
    '.vw-h { padding: 2px 4px 10px; font-size: 17px; font-weight: 700; }',
    '.vw-list { max-height: 60vh; overflow-y: auto; }',
    '.vw-row { display: flex; align-items: center; gap: 12px; padding: 10px 4px; border-bottom: 1px solid rgba(255, 255, 255, .08); }',
    '.vw-row .av { flex: none; width: 44px; height: 44px; font-size: 18px; }',
    '.vw-row b { display: block; font-size: 15px; }',
    '.vw-row span { font-size: 12px; color: rgba(255, 255, 255, .5); }',
    '.sp-prof { display: flex; flex-direction: column; align-items: center; width: 100%; margin: 0 0 22px; padding: 6px 0 14px; border: 0; background: transparent; color: var(--gx-text); font: inherit; -webkit-tap-highlight-color: transparent; }',
    '.sp-prof:active { opacity: .7; }',
    '.pf-page { position: fixed; inset: 0; z-index: 4200; display: flex; flex-direction: column; background: var(--gx-bg); color: var(--gx-text); overflow-y: auto; padding: 0 16px calc(24px + env(safe-area-inset-bottom, 0px)); transform: translateX(100%); visibility: hidden; transition: transform .38s var(--ease), visibility 0s linear .38s; }',
    'body.pf-open .pf-page { transform: none; visibility: visible; transition: transform .38s var(--ease); }',
    '.pf-top { display: flex; align-items: center; gap: 12px; padding: 26px 0 8px; }',
    '.pf-back { position: static; display: flex; flex: none; }',
    '.pf-head { font-size: 18px; font-weight: 700; }',
    '.pf-body { width: 100%; max-width: 480px; margin: 0 auto; padding-top: 22px; text-align: center; }',
    '.pf-av { width: 104px; height: 104px; margin: 0 auto; font-size: 40px; }',
    '.pf-name { margin-top: 14px; font-size: 21px; font-weight: 700; word-break: break-word; }',
    '.pf-mail { margin-top: 4px; font-size: 14px; color: rgba(255, 255, 255, .6); word-break: break-all; }',
    '.pf-pen { margin-left: auto; position: static; display: flex; flex: none; }',
    '.pf-page:not(.editing) .pf-cam, .pf-page:not(.editing) #pfReset, .pf-page:not(.editing) .pf-save, .pf-page:not(.editing) .pf-hidecard { display: none; }',
    '.pf-page:not(.editing) .pf-avbtn, .pf-page:not(.editing) .pf-in { pointer-events: none; }',
    '.pf-page:not(.editing) .pf-in::placeholder { color: transparent; }',
    '.pf-card { margin-top: 22px; text-align: left; border: 0; border-radius: 0; background: none; }',
    '.pf-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 54px; padding: 0 4px; font-size: 15px; }',
    '.pf-row + .pf-row { border-top: 1px solid rgba(255, 255, 255, .16); }',
    '.pf-k { flex: none; width: 96px; color: rgba(255, 255, 255, .55); }',
    '.pf-avbtn { position: relative; display: block; margin: 0 auto; padding: 0; border: 0; background: transparent; border-radius: 50%; -webkit-tap-highlight-color: transparent; }',
    '.pf-avbtn, .sp-prof, .pf-link { filter: none !important; }',
    '.pf-avbtn:active { opacity: .8; }',
    '.pf-cam { position: absolute; right: -2px; bottom: -2px; display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%; background: var(--gx-text); color: var(--gx-bg); border: 3px solid var(--gx-bg); }',
    '.pf-cam svg { width: 17px; height: 17px; }',
    '.pf-link { display: block; margin: 10px auto 0; padding: 4px 8px; border: 0; background: transparent; color: rgba(255, 255, 255, .6); font: inherit; font-size: 13px; text-decoration: underline; }',
    '.pf-link.hidden { display: none; }',
    '.pf-in { flex: 1; min-width: 0; padding: 0; border: 0; outline: 0; background: transparent; color: var(--gx-text); font: inherit; font-size: 15px; text-align: right; }',
    '.pf-in::placeholder { color: rgba(255, 255, 255, .35); }',
    '.pf-save { display: block; width: 100%; margin-top: 18px; padding: 14px; border: 0; border-radius: 14px; background: var(--gx-text); color: var(--gx-bg); font: inherit; font-size: 15px; font-weight: 700; }',
    '.pf-save:disabled { opacity: .35; }',
    '.pf-save:not(:disabled):active { transform: scale(.98); }',
    '.pf-v { flex: 1; min-width: 0; text-align: right; word-break: break-all; }',
    '.pf-num { font-weight: 700; letter-spacing: .08em; font-variant-numeric: tabular-nums; }',
    '.pf-em { display: flex; align-items: center; justify-content: flex-end; gap: 8px; color: rgba(255, 255, 255, .6); font-size: 14px; }',
    '.pf-prov { flex: none; display: flex; }',
    '.pf-prov:empty { display: none; }',
    '.pf-prov svg { width: 18px; height: 18px; }'
  ].join('\n');
  /* right after style.css, so the order of the rules stays as before */
  var sheet = document.querySelector('link[href="/style.css"]');
  document.head.insertBefore(style, sheet ? sheet.nextSibling : null);
  var chat = document.getElementById('chPage');
  chat.insertAdjacentHTML('beforebegin', [
    '<div class="pf-page" id="pfPage" role="dialog" aria-modal="true" aria-label="Profile" aria-hidden="true" inert>',
    '  <div class="pf-top">',
    '    <button type="button" class="sr-btn pf-back" id="pfBack" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>',
    '    <div class="pf-head">Profile</div>',
    '    <button type="button" class="pf-views no-rip" id="pfViews" aria-label="Profile views" hidden></button>',
    '    <button type="button" class="sr-btn pf-pen no-rip" id="pfPen" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>',
    '  </div>',
    '  <div class="pf-body">',
    '    <button type="button" class="pf-avbtn" id="pfAvBtn" aria-label="Change photo"><span class="av pf-av" id="pfAv"></span><span class="pf-cam"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/></svg></span></button>',
    '    <input type="file" id="pfFile" accept="image/*" hidden>',
    '    <button type="button" class="pf-link hidden" id="pfReset">Use sign-in photo</button>',
    '    <div class="pf-name" id="pfName"></div>',
    '    <div class="pf-card">',
    '      <div class="pf-row"><span class="pf-k">Your number</span><span class="pf-v pf-num" id="pfNo">-</span></div>',
    '      <div class="pf-row"><span class="pf-k">Name</span><input class="pf-in" id="pfNameIn" type="text" maxlength="60" autocomplete="name" placeholder="Your name"></div>',
    '      <div class="pf-row"><span class="pf-k">Email</span><span class="pf-v pf-em"><span class="pf-prov" id="pfProv"></span><span id="pfMail2"></span></span></div>',
    '    </div>',
    '    <div class="pf-card pf-hidecard" style="margin-top:10px"><label class="pf-chk"><span id="pfHideT">Hide my number</span><input type="checkbox" id="pfHide" class="sw-in"><span class="sw" aria-hidden="true"></span></label></div>',
    '    <button type="button" class="pf-save" id="pfSave" disabled>Save</button>',
    '  </div>',
    '</div>'
  ].join('\n'));
})();

/* ================= 1. PROFILE PAGE (mine and other people) ================= */
/* Profile page: cover, photo, name and number. The pencil opens the edit form. */
(function () {
  function init() {
    var page = document.getElementById('pfPage');
    if (!page || document.getElementById('pfView') || !window.GOYAME_RPC) return;
    var $ = function (id) { return document.getElementById(id); };
    var T = function (s) { return window.T ? window.T(s) : s; };
    function svg(d, line) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" ' + (line ? 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"') + '>' + d + '</svg>';
    }
    var ICON = {
      menu: svg('<path d="M4 6h16M4 12h16M4 18h16"/>', 1),
      share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', 1),
      pen: svg('<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', 1),
      copy: svg('<rect x="9" y="7" width="11" height="14" rx="2"/><path d="M5 17V5a2 2 0 0 1 2-2h8"/>', 1)
    };
    var links = {}, loaded = false;

    var css = document.createElement('style');
    css.textContent =
      '#pfView{--u:calc(min(100vw,480px) / 672);position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;background:var(--gx-bg);color:var(--gx-text);text-align:left;z-index:2}'
      + '#pfPage.editing #pfView{display:none}#pfPage:not(.editing) .pf-top,#pfPage:not(.editing) .pf-body{visibility:hidden}'
      + '.gp-box{position:relative;width:calc(var(--u) * 672);margin:0 auto}'
      + '.gp-cover{height:calc(var(--u) * 391);border-radius:calc(var(--u) * 28);background:linear-gradient(105deg,transparent 55%,rgba(0,0,0,.65)),linear-gradient(60deg,#1f74ad,#465bc4 38%,#7043dd 62%,#3b2468)}'
      + '#pfView button{display:flex;align-items:center;justify-content:center;width:auto;margin:0;padding:0;border:0;color:var(--gx-text);font:inherit;text-decoration:none;filter:none;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}'
      + '#pfView .gp-top{position:absolute;top:calc(var(--u) * 36);width:calc(var(--u) * 72);height:calc(var(--u) * 72);border-radius:50%;background:rgba(20,20,26,.82)}'
      + '.gp-top svg{width:52%;height:52%}'
      + '#pfView #pfViews{position:absolute;right:calc(var(--u) * 218);top:calc(var(--u) * 43)}#pfView #pfViews[hidden]{display:none}'
      + '#pfView .gp-av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);border-radius:50%;background:var(--gx-bg)}'
      + '.gp-av .av{width:calc(100% - 10px);height:calc(100% - 10px);margin:0;font-size:calc(var(--u) * 52);font-weight:700}'
      + '.gp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:calc(var(--u) * 80) calc(var(--u) * 26) 0;min-height:calc(var(--u) * 75)}'
      + '.gp-who{min-width:0}.gp-name{font-size:calc(var(--u) * 34);font-weight:700;line-height:1.25;word-break:break-word}'
      + '.gp-user{font-size:calc(var(--u) * 24);font-weight:600;color:var(--gx-muted);word-break:break-all}'
      + '#pfView .gp-no{flex:none;gap:calc(var(--u) * 18);height:calc(var(--u) * 66);padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:var(--gx-box);font-size:calc(var(--u) * 28);font-weight:700}'
      + '.gp-no svg{width:calc(var(--u) * 34);height:calc(var(--u) * 34);color:var(--gx-soft)}'
      /* another person's profile */
      + '.pv.gp{--u:calc(min(100vw,480px) / 672);display:block;padding:0;overflow-x:hidden;background:var(--gx-bg);-webkit-backdrop-filter:none;backdrop-filter:none}'
      + '.pv.gp .pv-card{position:relative;width:calc(var(--u) * 672);margin:0 auto;text-align:left}'
      + '.pv.gp .pv-card>.av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);box-sizing:border-box;border:5px solid var(--gx-bg);margin:0;font-size:calc(var(--u) * 52)}'
      + '.pv.gp .pv-card>b{margin:calc(var(--u) * 80) calc(var(--u) * 26) 0;padding-right:calc(var(--u) * 260);font-size:calc(var(--u) * 34)}'
      + '.pv.gp .pv-seen{margin:0 calc(var(--u) * 26);min-height:1.3em;font-size:calc(var(--u) * 24)}'
      + '.pv.gp .pv-card span.pv-no,.pv.gp .gp-mask{position:absolute;right:calc(var(--u) * 26);top:calc(var(--u) * 471);display:flex;align-items:center;height:calc(var(--u) * 66);margin:0;padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:var(--gx-box);color:var(--gx-text);font-size:calc(var(--u) * 28);font-weight:700;letter-spacing:0}'
      + '.pv.gp .gp-mask:empty{display:none}'
      + '.pv.gp .pv-back,.pv.gp .gp-send{position:absolute;top:calc(var(--u) * 36);width:calc(var(--u) * 72);height:calc(var(--u) * 72);display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;border-radius:50%;background:rgba(20,20,26,.82);color:var(--gx-text);z-index:5}'
      + '.pv.gp .pv-back{left:calc(50% - var(--u) * 300)}.pv.gp .gp-send{width:calc(var(--u) * 72);right:calc(50% - var(--u) * 300)}'
      + '.pv.gp .gp-send svg,.pv.gp .pv-back svg{width:52%;height:52%}';
    document.head.appendChild(css);

    function mk(tag, cls, html, label) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (html) n.innerHTML = html;
      if (tag === 'button') n.type = 'button';
      if (label) n.setAttribute('aria-label', label);
      return n;
    }
    var view = mk('div'), box = mk('div', 'gp-box');
    view.id = 'pfView';
    var menu = mk('button', 'gp-top no-rip', ICON.menu, 'Menu');
    var share = mk('button', 'gp-top no-rip', ICON.share, 'Share');
    var edit = mk('button', 'gp-top no-rip', ICON.pen, 'Edit');
    menu.style.left = 'calc(var(--u) * 36)';
    share.style.right = 'calc(var(--u) * 128)';
    edit.style.right = 'calc(var(--u) * 36)';
    var av = mk('button', 'gp-av no-rip', '<span class="av"></span>', 'Change photo');
    var row = mk('div', 'gp-row'), who = mk('div', 'gp-who'), name = mk('div', 'gp-name'), user = mk('div', 'gp-user');
    var no = mk('button', 'gp-no no-rip', '<span></span>' + ICON.copy, 'Copy number');
    who.appendChild(name); who.appendChild(user); row.appendChild(who); row.appendChild(no);
    [mk('div', 'gp-cover'), menu, $('pfViews'), share, edit, av, row].forEach(function (n) { if (n) box.appendChild(n); });
    view.appendChild(box); page.appendChild(view);

    function number() { var v = $('pfNo').textContent.trim(); return /\d/.test(v) ? v : ''; }
    function sync() {
      av.firstChild.innerHTML = $('pfAv').innerHTML;
      name.textContent = $('pfName').textContent || 'Name';
      var mail = $('pfMail2').textContent;
      user.textContent = mail.indexOf('@') > 0 ? mail.split('@')[0] : '';
      var n = number();
      /* full number, or only the first digit when "Hide my number" is saved */
      var hide = !loaded || links.hide_no === '1';
      no.firstChild.textContent = !n ? '-' : hide ? n.charAt(0) + new Array(n.length).join('*') : n;
    }
    var watch = new MutationObserver(sync);
    ['pfAv', 'pfName', 'pfMail2', 'pfNo'].forEach(function (id) { watch.observe($(id), { childList: true, characterData: true, subtree: true }); });

    function toast(title, msg) {
      var t = mk('div'); t.textContent = T(msg || title);
      t.style.cssText = 'position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:999;padding:10px 18px;border-radius:20px;background:var(--gx-text);color:var(--gx-bg);font-size:14px;white-space:nowrap';
      document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800);
    }
    function copy(text) {
      if (!navigator.clipboard) return toast('Could not copy');
      navigator.clipboard.writeText(text).then(function () { toast('Copied'); }, function () { toast('Could not copy'); });
    }
    menu.addEventListener('click', function () { $('pfBack').click(); });
    edit.addEventListener('click', function () { $('pfPen').click(); });
    av.addEventListener('click', function () { $('pfPen').click(); });
    no.addEventListener('click', function () { if (number()) copy(number()); });
    share.addEventListener('click', function () {
      var lines = [name.textContent];
      if (number() && !$('pfHide').checked) lines.push('Number: ' + number());
      lines.push(location.origin);
      var text = lines.join('\n');
      if (navigator.share) navigator.share({ text: text }).catch(function () {});
      else copy(text);
    });

    var rpc = window.GOYAME_RPC, mine = '', mask = null;
    window.GOYAME_RPC = function (fn, args) {
      if (fn === 'goyame_socials_set') {
        return rpc(fn, args).then(function (r) { links = args.p_links || {}; loaded = true; sync(); return r; });
      }
      var p = rpc.apply(this, arguments);
      if (fn === 'goyame_socials_get') {
        var no0 = String(args.p_no), other = no0 !== mine && no0 !== number();
        if (other && mask) mask.textContent = '';
        p.then(function (l) {
          if (other) {
            /* hidden number: only the first digit, and it cannot be copied */
            if (mask) mask.textContent = l && l.hide_no === '1' ? no0.charAt(0) + new Array(no0.length).join('*') : '';
            return;
          }
          links = l || {}; loaded = true; sync();
        }, function () {});
      }
      return p;
    };
    function load() {
      rpc('goyame_my_profile').then(function (n) {
        mine = String(n || '');
        if (mine && !number()) $('pfNo').textContent = mine;
        return rpc('goyame_socials_get', { p_no: mine });
      }).then(function (l) { links = l || {}; loaded = true; sync(); }).catch(function () {});
    }
    new MutationObserver(function () {
      var open = document.body.classList.contains('pf-open');
      if (open && !init.open) { view.scrollTop = 0; sync(); load(); }
      init.open = open;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    /* Another person's profile: the same design, without menu and edit */
    var pv = document.querySelector('.pv');
    if (pv) {
      var card = pv.querySelector('.pv-card');
      pv.classList.add('gp');
      card.insertBefore(mk('div', 'gp-cover'), card.firstChild);
      mask = mk('span', 'gp-mask'); card.appendChild(mask);
      var send = mk('button', 'gp-send no-rip', ICON.share, 'Share');
      pv.appendChild(send);
      send.addEventListener('click', function () {
        var lines = [card.querySelector('b').textContent], n = card.querySelector('.pv-no');
        if (!n.classList.contains('hid')) lines.push('Number: ' + n.textContent.trim());
        var text = lines.join('\n');
        if (navigator.share) navigator.share({ text: text }).catch(function () {});
        else copy(text);
      });
    }

    sync();
    if (document.body.classList.contains('pf-open')) { init.open = true; load(); }
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();

/* ================= 2. SOCIAL LINKS ================= */
/* Social links: everything for this feature is in this one file (loaded by config.js).
   Logos: Simple Icons 13.21.0 (https://simpleicons.org). */
(function () {
  /* k = key on the server, n = name, c = brand colour, f = logo colour, h = allowed sites, b = address for a user name */
  var P = [
    { k: 'facebook', n: 'Facebook', c: '#0866ff', h: ['facebook.com', 'fb.com', 'fb.me'], b: 'https://facebook.com/', d: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
    { k: 'instagram', n: 'Instagram', c: 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', h: ['instagram.com', 'instagr.am'], b: 'https://instagram.com/', d: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
    { k: 'whatsapp', n: 'WhatsApp', c: '#25d366', h: ['wa.me', 'whatsapp.com'], b: 'https://wa.me/', d: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z' },
    { k: 'telegram', n: 'Telegram', c: '#26a5e4', h: ['t.me', 'telegram.me'], b: 'https://t.me/', d: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z' },
    { k: 'messenger', n: 'Messenger', c: '#00b2ff', h: ['m.me', 'messenger.com'], b: 'https://m.me/', d: 'M.001 11.639C.001 4.949 5.241 0 12.001 0S24 4.95 24 11.639c0 6.689-5.24 11.638-12 11.638-1.21 0-2.38-.16-3.47-.46a.96.96 0 00-.64.05l-2.39 1.05a.96.96 0 01-1.35-.85l-.07-2.14a.97.97 0 00-.32-.68A11.39 11.389 0 01.002 11.64zm8.32-2.19l-3.52 5.6c-.35.53.32 1.139.82.75l3.79-2.87c.26-.2.6-.2.87 0l2.8 2.1c.84.63 2.04.4 2.6-.48l3.52-5.6c.35-.53-.32-1.13-.82-.75l-3.79 2.87c-.25.2-.6.2-.86 0l-2.8-2.1a1.8 1.8 0 00-2.61.48z' },
    { k: 'tiktok', n: 'TikTok', c: '#000', h: ['tiktok.com'], b: 'https://tiktok.com/@', d: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
    { k: 'youtube', n: 'YouTube', c: '#ff0000', h: ['youtube.com', 'youtu.be'], b: 'https://youtube.com/@', d: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' },
    { k: 'x', n: 'X', c: '#000', h: ['x.com', 'twitter.com'], b: 'https://x.com/', d: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z' },
    { k: 'snapchat', n: 'Snapchat', c: '#fffc00', f: '#000', h: ['snapchat.com'], b: 'https://snapchat.com/add/', d: 'M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z' },
    { k: 'linkedin', n: 'LinkedIn', c: '#0a66c2', h: ['linkedin.com', 'lnkd.in'], b: 'https://linkedin.com/in/', d: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
    { k: 'discord', n: 'Discord', c: '#5865f2', h: ['discord.gg', 'discord.com'], b: 'https://discord.gg/', d: 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z' },
    { k: 'threads', n: 'Threads', c: '#000', h: ['threads.net', 'threads.com'], b: 'https://threads.net/@', d: 'M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z' }
  ];

  /* what was typed (a full link or a user name) -> a safe https link, or '' */
  function parse(p, raw) {
    var v = String(raw || '').trim(), url = '';
    if (/^https?:\/\//i.test(v) || v.indexOf('/') > 0) {
      try {
        var u = new URL(/^https?:\/\//i.test(v) ? v.replace(/^http:/i, 'https:') : 'https://' + v);
        var host = u.hostname.toLowerCase();
        if (p.h.some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) url = 'https://' + host + u.pathname + u.search;
      } catch (e) {}
    } else if (p.k === 'whatsapp') {
      var n = v.replace(/[\s()+\-]/g, '');
      if (/^[1-9]\d{6,14}$/.test(n)) url = p.b + n;
    } else if (/^@?[A-Za-z0-9._\-]{1,60}$/.test(v)) {
      url = p.b + v.replace(/^@/, '');
    }
    return url.length <= 190 ? url : '';
  }
  function saved(links, p) { var u = links && links[p.k]; return typeof u === 'string' && /^https:\/\//i.test(u) ? u : ''; }

  function init() {
    var $ = function (id) { return document.getElementById(id); };
    var body = document.querySelector('.sp-body');
    if (!body || !window.GOYAME_RPC || $('scEdit')) return;
    var rpc = window.GOYAME_RPC;
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
    function toast(a, b, kind) { if (window.showToast) window.showToast(a, b, kind); }
    function logo(p, tag) {
      var n = el(tag, 'sc-ic no-rip');
      n.style.background = p.c; n.style.color = p.f || '#fff';
      n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p.d + '"/></svg>';
      n.setAttribute('aria-label', p.n);
      return n;
    }
    var css = el('style');
    css.textContent =
      '.sc-row{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;padding:22px 16px}.sc-row:empty{display:none}'
      + '.sc-item{display:flex;flex-direction:column;align-items:center;gap:6px;width:64px;font-size:11px;color:var(--gx-muted);text-decoration:none;text-align:center}'
      + '#scPage .sc-ic,.sc-row .sc-ic{display:flex;align-items:center;justify-content:center;flex:none;width:48px;height:48px;margin:0;padding:0;border:1px solid rgba(255,255,255,.2);border-radius:50%;box-shadow:none;filter:none}'
      + '.sc-ic svg{width:56%;height:56%;fill:currentColor}'
      + '#scPage{position:fixed;inset:0;z-index:4200;display:none;overflow-y:auto;background:var(--gx-bg);color:var(--gx-text);padding:0 16px calc(24px + env(safe-area-inset-bottom,0px))}'
      + '#scPage.on{display:block}#scEdit{max-width:480px;margin:0 auto;padding-top:12px}'
      + '.sc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px}'
      + '.sc-pick{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;color:var(--gx-muted)}.sc-pick.on{color:var(--gx-selected);font-weight:700}'
      + '#scForm{margin-top:14px}#scForm[hidden]{display:none}'
      + '#scForm input{width:100%;padding:12px 14px;border:1px solid rgba(255,255,255,.3);border-radius:10px;background:transparent;color:var(--gx-text);font:inherit;font-size:16px}'
      + '.sc-acts{display:flex;gap:10px;margin-top:10px}'
      + '#scPage .sc-acts button{flex:1;padding:12px;border:1px solid rgba(255,255,255,.3);border-radius:10px;background:var(--gx-bg);color:var(--gx-text)}'
      + '#scPage .sc-acts .sc-save{background:var(--gx-text);color:var(--gx-bg)}';
    document.head.appendChild(css);

    /* editor: its own page, opened from Settings */
    var box = el('div'), grid = el('div', 'sc-grid'), form = el('div'), input = el('input');
    box.id = 'scEdit'; form.id = 'scForm'; form.hidden = true;
    input.type = 'text'; input.maxLength = 190; input.autocomplete = 'off'; input.autocapitalize = 'none'; input.spellcheck = false;
    var acts = el('div', 'sc-acts'), bDel = el('button', 'no-rip', 'Remove'), bSave = el('button', 'sc-save no-rip', 'Add');
    bDel.type = bSave.type = 'button';
    acts.appendChild(bDel); acts.appendChild(bSave); form.appendChild(input); form.appendChild(acts);
    box.appendChild(grid); box.appendChild(form);

    function icon(paths) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>'; }
    var row = el('button', 'sp-row'), page = el('div'), top = el('div', 'pf-top'), back = el('button', 'sr-btn pf-back');
    row.type = back.type = 'button'; page.id = 'scPage'; back.setAttribute('aria-label', 'Back');
    row.innerHTML = icon('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>') + '<span class="sp-label">Social links</span>';
    back.innerHTML = icon('<path d="M15 18l-6-6 6-6"/>');
    top.appendChild(back); top.appendChild(el('div', 'pf-head', 'Social links'));
    page.appendChild(top); page.appendChild(box); body.appendChild(row); document.body.appendChild(page);

    var mineRow = el('div', 'sc-row'), links = {}, cur = null, busy = false, ownSeq = 0, otherSeq = 0, picks = {};
    function fillRow(row, data) {
      row.textContent = '';
      P.forEach(function (p) {
        var u = saved(data, p); if (!u) return;
        var a = el('a', 'sc-item'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.appendChild(logo(p, 'span')); a.appendChild(el('span', '', p.n)); row.appendChild(a);
      });
    }
    function paint() {
      var view = document.querySelector('#pfView .gp-box');
      if (view && mineRow.parentNode !== view) view.appendChild(mineRow);
      fillRow(mineRow, links);
      P.forEach(function (p) { picks[p.k].classList.toggle('on', !!saved(links, p)); });
    }
    P.forEach(function (p) {
      var w = el('div', 'sc-pick'), b = logo(p, 'button');
      b.type = 'button'; picks[p.k] = w;
      w.appendChild(b); w.appendChild(el('span', '', p.n)); grid.appendChild(w);
      b.addEventListener('click', function () {
        if (!loaded) return;
        cur = p; form.hidden = false;
        input.value = saved(links, p);
        input.placeholder = p.k === 'whatsapp' ? 'Number with country code' : p.n + ' link or username';
        bDel.hidden = !input.value; bSave.textContent = input.value ? 'Save' : 'Add';
        input.focus();
      });
    });

    function fetchLinks() {
      return rpc('goyame_my_profile').then(function (no) { return rpc('goyame_socials_get', { p_no: String(no) }); });
    }
    var loaded = false, pageSeq = 0;
    function closePage() { pageSeq++; page.classList.remove('on'); }
    row.addEventListener('click', function () {
      var my = ++pageSeq;
      links = {}; cur = null; loaded = false; form.hidden = true; paint();
      page.classList.add('on'); page.scrollTop = 0;
      try { history.pushState({ gsocial: 1 }, ''); } catch (e) {}
      fetchLinks().then(function (l) { if (my === pageSeq) { links = l || {}; loaded = true; paint(); } })
        .catch(function () { if (my === pageSeq) toast('Something Went Wrong', 'Check your internet and try again.', 'err'); });
    });
    back.addEventListener('click', function () { if (history.state && history.state.gsocial) history.back(); else closePage(); });
    window.addEventListener('popstate', closePage);
    window.addEventListener('galaxy:logout', closePage);

    /* read what is on the server first, then change only this one key (hide_no stays) */
    function change(key, url) {
      if (busy) return;
      busy = true;
      var data;
      fetchLinks().then(function (l) {
        data = Object.assign({}, l);
        if (url) data[key] = url; else delete data[key];
        return window.GOYAME_RPC('goyame_socials_set', { p_links: data });
      }).then(function () {
        links = data; form.hidden = true; paint();
        toast('Saved', 'Your profile was updated.', 'ok');
      }).catch(function () {
        toast('Something Went Wrong', 'Could not save. Check your internet and try again.', 'err');
      }).then(function () { busy = false; });
    }
    bSave.addEventListener('click', function () {
      if (!cur) return;
      var url = parse(cur, input.value);
      if (!url) return toast('Something Went Wrong', 'Check the ' + cur.n + ' link.', 'err');
      change(cur.k, url);
    });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); bSave.click(); } });
    bDel.addEventListener('click', function () { if (cur) change(cur.k, ''); });

    var wasOpen = false;
    function onBody() {
      var open = document.body.classList.contains('pf-open');
      if (open && !wasOpen) {
        var my = ++ownSeq;
        links = {}; cur = null; form.hidden = true; paint();
        fetchLinks().then(function (l) { if (my === ownSeq) { links = l || {}; paint(); } }).catch(function () {});
      }
      wasOpen = open;
    }
    new MutationObserver(onBody).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    onBody();
    window.addEventListener('galaxy:logout', function () { ownSeq++; otherSeq++; links = {}; paint(); });

    /* another person's profile: show their links when the app asks the server for them */
    var card = document.querySelector('.pv .pv-card'), otherRow = el('div', 'sc-row');
    if (!card) return;
    card.appendChild(otherRow);
    window.GOYAME_RPC = function (fn, args) {
      var result = rpc.apply(this, arguments);
      if (fn === 'goyame_socials_get' && !document.body.classList.contains('pf-open')) {
        var my = ++otherSeq;
        otherRow.textContent = '';
        result.then(function (l) { if (my === otherSeq) fillRow(otherRow, l); }, function () {});
      }
      return result;
    };
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();

/* ================= 3. SOCIAL LOGO LOOK ================= */
/* Make the logos look like the real ones. */
(function () {
  var el = document.createElement('style');
  el.textContent =
    /* no ring: it made a pale line along the edge of the gradient logos */
    '#scPage .sc-ic,.sc-row .sc-ic{border:0!important}'
    + '.sc-ic[aria-label="Messenger"]{background:radial-gradient(circle at 20% 100%,#0099ff 0%,#a033ff 60%,#ff5280 90%,#ff7061 100%)!important}'
    + '.sc-ic[aria-label="Instagram"]{background:radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)!important}'
    + '.sc-ic[aria-label="TikTok"] svg{filter:drop-shadow(-1.5px -1px 0 #25f4ee) drop-shadow(1.5px 1px 0 #fe2c55)}'
    /* these two shapes are already a full circle: coloured circle, white letter or plane */
    + '.sc-ic[aria-label="Facebook"]{background:var(--gx-text)!important;color:#0866ff!important}'
    + '.sc-ic[aria-label="Telegram"]{background:var(--gx-text)!important;color:#26a5e4!important}'
    + '.sc-ic[aria-label="Facebook"] svg,.sc-ic[aria-label="Telegram"] svg{width:100%;height:100%}'
    /* white ghost with a black outline */
    + '.sc-ic[aria-label="Snapchat"] svg{width:66%;height:66%;overflow:visible}'
    + '.sc-ic[aria-label="Snapchat"] path{fill:#fff;stroke:#000;stroke-width:1.3px;stroke-linejoin:round}';
  document.head.appendChild(el);
})();

/* ================= 4. EDIT PROFILE PAGE ================= */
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
      + '#edView{--u:calc(min(100vw,480px) / 672);position:absolute;inset:0;z-index:3;overflow-y:auto;overflow-x:hidden;background:var(--gx-bg);color:var(--gx-text);text-align:left}'
      + '#edView button{display:flex;align-items:center;justify-content:center;width:auto;margin:0;padding:0;border:0;color:var(--gx-text);font:inherit;filter:none;box-shadow:none;cursor:pointer}'
      + '#edView .gp-top{position:absolute;width:calc(var(--u) * 72);height:calc(var(--u) * 72);border-radius:50%;background:rgba(20,20,26,.82)}'
      + '#edView .gp-av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);border-radius:50%;background:var(--gx-bg)}'
      + '#edView .gp-av .av{display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%}'
      + '#edView .gp-av .av img{width:100%;height:100%;object-fit:cover}'
      + '#edView .ed-pc{position:absolute;right:calc(var(--u) * -10);bottom:calc(var(--u) * -10);width:calc(var(--u) * 56);height:calc(var(--u) * 56);display:flex;align-items:center;justify-content:center;border-radius:50%;background:var(--gx-box);border:2px solid var(--gx-bg)}'
      + '#edView .ed-pc svg{width:58%;height:58%}'
      + '#edView .ed-name{flex:1;min-width:0;display:flex;align-items:center;gap:8px;height:calc(var(--u) * 75);box-sizing:border-box;padding:0 12px;border-radius:calc(var(--u) * 14);background:var(--gx-box)}'
      + '#edView .ed-name input{flex:1;min-width:0;width:auto;margin:0;padding:0;border:0;outline:0;background:none;box-shadow:none;color:var(--gx-text);font:inherit;font-size:calc(var(--u) * 34);font-weight:700;text-align:left}'
      + '#edView .ed-name svg{flex:none;width:20px;height:20px;color:var(--gx-text)}'
      + '#edView .gp-no{flex:none;gap:calc(var(--u) * 18);height:calc(var(--u) * 75);padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:var(--gx-box);font-size:calc(var(--u) * 28);font-weight:700}'
      + '#edView .ed-box{margin:16px calc(var(--u) * 26) 0;padding:12px 14px;border-radius:14px;background:var(--gx-box);font-size:13px;color:var(--gx-muted)}'
      + '#edView textarea{display:block;width:100%;box-sizing:border-box;margin:6px 0 0;padding:0;border:0;outline:0;background:none;box-shadow:none;color:var(--gx-text);font:inherit;font-size:16px;resize:none}'
      + '#edView .ed-n{text-align:right}#edView .ed-hide{display:flex;justify-content:space-between;align-items:center;color:var(--gx-text);font-size:15px}'
      + '#edView .ed-save{display:block;width:calc(100% - var(--u) * 52);margin:16px auto 32px;padding:14px;border-radius:14px;background:var(--gx-text);color:var(--gx-bg);font-weight:700;font-size:16px}';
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
      if (!b) { b = document.createElement('div'); b.className = 'gp-bio'; b.style.cssText = 'margin:10px calc(var(--u) * 26) 0;color:var(--gx-soft);font-size:14px;white-space:pre-wrap;word-break:break-word'; row.parentNode.insertBefore(b, row.nextSibling); }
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

/* ================= 5. DEFAULT COVER AND PHOTO, NAME AND BIO ================= */
/* Default cover (navy and violet) and default photo (white-grey); shows your own cover on the profile;
   puts the saved name and bio back after a refresh; bio under the social logos; logo borders;
   fixes for taps and the camera buttons (loaded by config.js). */
(function () {
  var C = GX_PROFILE_COLORS;
  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  var cover = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 672 391" preserveAspectRatio="xMidYMid slice">'
    + '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + C.coverA + '"/><stop offset=".55" stop-color="' + C.coverB + '"/><stop offset="1" stop-color="' + C.coverC + '"/></linearGradient>'
    + '<radialGradient id="a"><stop stop-color="' + C.glow1 + '" stop-opacity=".7"/><stop offset="1" stop-color="' + C.glow1 + '" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="b"><stop stop-color="' + C.glow2 + '" stop-opacity=".5"/><stop offset="1" stop-color="' + C.glow2 + '" stop-opacity="0"/></radialGradient></defs>'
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
  var person = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="' + C.avatarBg + '"/>'
    + '<g fill="' + C.avatarFg + '"><circle cx="50" cy="39" r="18"/><path d="M17 100c0-22 15-35 33-35s33 13 33 35z"/></g></svg>');

  var css = document.createElement('style');
  css.textContent =
    'html:not(.gx-owncover) #pfPage .ep-cover,html:not(.gx-owncover) #pfPage #pfView .gp-cover,.pv.gp .pv-card .gp-cover{background:' + cover + ' center/cover}'
    + 'html.gx-owncover #pfPage .ep-cover,html.gx-owncover #pfPage #pfView .gp-cover{background:var(--gx-coverEmpty)}'
    + '#pfPage .gp-cover{overflow:hidden}#pfPage .gp-cover img{display:block;width:100%;height:100%;object-fit:cover}'
    + '#pfPage #pfAv:not(:has(img)),#pfPage #pfView .gp-av .av:not(:has(img)),.pv.gp .pv-card>.av:not(:has(img)){background:' + person + ' center/cover!important;font-size:0!important}'
    + '#pfPage .av:not(:has(img)) svg,.pv.gp .pv-card>.av:not(:has(img)) svg{display:none}'
    /* the logos stay under the name; the bio comes after them */
    + '#pfPage #pfView .gp-box{display:flex;flex-direction:column}'
    + '#pfPage #pfView .gp-bio{order:2;text-align:center;margin:4px calc(var(--u) * 26) 24px!important}'
    /* a light grey ring so dark logos stand out on black */
    + 'html #pfView .sc-row .sc-ic,html .pv .sc-row .sc-ic,html body #scPage .sc-ic{border:1px solid var(--gx-ring)!important}'
    /* camera on the photo: small, white, never cut off */
    + '#pfPage #edView .gp-av{display:flex;align-items:center;justify-content:center;overflow:visible!important;cursor:pointer}'
    + '#pfPage #edView .ed-pc{right:0;bottom:0;width:calc(var(--u) * 44);height:calc(var(--u) * 44);background:var(--gx-text);color:var(--gx-bg);border:2px solid var(--gx-bg);z-index:2}'
    + '#pfPage #edView .ed-pc svg{width:60%;height:60%;stroke-width:2.2}'
    /* one tap is enough */
    + '#pfPage #edView [data-a]{z-index:5;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
    + '#pfPage #edView label.gp-top{display:flex;align-items:center;justify-content:center;cursor:pointer}'
    /* the number cannot be edited: plain grey text, no box */
    + '#pfPage #edView .gp-no{display:flex;align-items:center;padding:0;background:none;color:var(--gx-muted);pointer-events:none;user-select:none}';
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
      if (!b) { b = document.createElement('div'); b.className = 'gp-bio'; b.style.cssText = 'color:var(--gx-soft);font-size:14px;white-space:pre-wrap;word-break:break-word'; row.parentNode.insertBefore(b, row.nextSibling); }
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

/* ================= 6. VIDEO PHOTO AND VIDEO COVER ================= */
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

/* ================= 7. MY PROFILE: photo, name, number, save, views, open and close ================= */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function T(s) { return window.tr ? window.tr(s) : s; }
  function loadSupabase() { return window.GOYAME_CLIENT(); }
  function showToast(a, b, k) { window.showToast(a, b, k); }

  function avatarOf(u) {
    var m = (u && u.user_metadata) || {};
    var url = m.custom_avatar || m.avatar_url || m.picture || '';
    if (!url && u && u.identities) {
      for (var i = 0; i < u.identities.length && !url; i++) {
        var d = u.identities[i].identity_data || {};
        url = d.avatar_url || d.picture || '';
      }
    }
    return /^https:\/\//i.test(url) ? url : '';
  }
  function setAvatar(el, url, name) {
    el.textContent = '';
    if (url) {
      var img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.onerror = function () { setAvatar(el, '', name); };
      img.src = url;
      el.appendChild(img);
    } else if (name) {
      el.textContent = (Array.from(name.trim())[0] || '').toUpperCase();
    } else {
      el.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0z"/></svg>';
    }
  }
  var PROV_LOGO = {
    google: '<svg viewBox="0 0 48 48" aria-label="Google"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-label="GitHub" fill="#fff"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
  };
  var curUser = null;
  function fillProfile() {
    return loadSupabase().then(function (c) { return c.auth.getSession(); }).then(function (r) {
      applyUser(r && r.data && r.data.session && r.data.session.user);
    }).catch(function () {});
  }
  function applyUser(u) {
    {
      if (!u) return;
      curUser = u;
      var m = u.user_metadata || {};
      var email = u.email || m.email || '';
      var name = m.custom_name || m.full_name || m.name || m.user_name || m.preferred_username || (email ? email.split('@')[0] : '');
      var prov = (u.app_metadata && u.app_metadata.provider) || '';
      var provName = prov ? prov.charAt(0).toUpperCase() + prov.slice(1) : '';
      var url = avatarOf(u);
      setAvatar($('spAv'), url, name); setAvatar($('pfAv'), url, name);
      window.__myAvatar = { url: url, name: name };
      Array.prototype.forEach.call(document.querySelectorAll('.vc-ava[data-me] .av'), function (n) { setAvatar(n, url, name); });
      $('spName').textContent = name; $('spMail').textContent = email;
      $('pfName').textContent = name;
      $('pfNameIn').value = name; $('pfNameIn').dataset.orig = name;
      $('pfMail2').textContent = email || '-';
      $('pfProv').innerHTML = PROV_LOGO[prov] || ''; $('pfProv').title = provName;
      $('pfReset').classList.toggle('hidden', !m.custom_avatar);
      $('pfSave').disabled = true;
    }
  }
  function loadMyNo() {
    return loadSupabase().then(function (c) { return c.rpc('goyame_my_profile'); }).then(function (r) {
      if (r && !r.error && r.data) $('pfNo').textContent = String(r.data);
    }).catch(function () {});
  }
  /* ----- view / edit mode ----- */
  var pfEditing = false, PEN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>', X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  function setEdit(on, revert) {
    pfEditing = on; $('pfPage').classList.toggle('editing', on);
    $('pfNameIn').readOnly = !on; $('pfHide').disabled = !on;
    if (revert) {
      $('pfNameIn').value = $('pfNameIn').dataset.orig || '';
      $('pfHide').checked = $('pfHide').dataset.orig === '1';
      syncSave();
    }
    $('pfPen').innerHTML = on ? X_SVG : PEN_SVG; $('pfPen').setAttribute('aria-label', on ? 'Cancel' : 'Edit');
  }
  $('pfPen').addEventListener('click', function () { setEdit(!pfEditing, pfEditing); });
  /* ----- who looked at my profile ----- */
  var vwRows = [], vwSheet = null;
  function vwMk(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function vwAv(row) { var a = vwMk('span', 'av'); if (window.__setAvatar) window.__setAvatar(a, /^https:\/\//i.test(row.avatar || '') ? row.avatar : '', row.name || ''); return a; }
  function vwAgo(iso) {
    var m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (!(m >= 1)) return T('just now');
    if (m < 60) return String(T('{n} min')).replace('{n}', m);
    var h = Math.floor(m / 60);
    if (h < 24) return String(T('{n} h')).replace('{n}', h);
    return String(T('{n} d')).replace('{n}', Math.floor(h / 24));
  }
  function paintViews() {
    var b = $('pfViews'); b.textContent = '';
    if (!vwRows.length) { b.hidden = true; return; }
    b.hidden = false;
    vwRows.slice(0, 3).forEach(function (r) { b.appendChild(vwAv(r)); });
    if (vwRows.length > 3) b.appendChild(vwMk('span', 'vcnt', '+' + (vwRows.length - 3)));
  }
  function loadViewers() {
    return window.GOYAME_RPC('goyame_profile_viewers').then(function (rows) { vwRows = rows || []; paintViews(); if (vwSheet && vwSheet.classList.contains('show')) fillViews(); }).catch(function () {});
  }
  function fillViews() {
    var list = vwSheet.querySelector('.vw-list'); list.textContent = '';
    vwRows.forEach(function (r) {
      var row = vwMk('div', 'vw-row'), info = vwMk('div');
      info.appendChild(vwMk('b', '', r.name || 'User'));
      info.appendChild(vwMk('span', '', vwAgo(r.last_at) + (r.cnt > 1 ? ' · ' + r.cnt + ' ' + T('views') : '')));
      row.appendChild(vwAv(r)); row.appendChild(info); list.appendChild(row);
    });
  }
  function showViews() {
    if (!vwSheet) {
      vwSheet = vwMk('div', 'cd-wrap');
      var sh = vwMk('div', 'cd-sheet'); sh.appendChild(vwMk('div', 'vw-h')); sh.appendChild(vwMk('div', 'vw-list'));
      vwSheet.appendChild(sh); document.body.appendChild(vwSheet);
      vwSheet.addEventListener('click', function (e) { if (e.target === vwSheet) hideViews(); });
    }
    vwSheet.querySelector('.vw-h').textContent = T('Profile views') + ' · ' + vwRows.length;
    fillViews(); vwSheet.classList.add('show');
    loadViewers();
  }
  function hideViews() { if (vwSheet) vwSheet.classList.remove('show'); }
  $('pfViews').addEventListener('click', showViews);

  var pfOpen = false;
  function openPF() {
    if (pfOpen) return;
    pfOpen = true;
    loadViewers();
    document.body.classList.add('pf-open');
    $('pfPage').removeAttribute('inert');
    setEdit(false, true);
    loadHide();
    $('pfPage').setAttribute('aria-hidden', 'false');
    try { history.pushState({ gprofile: 1 }, ''); } catch (e) {}
  }
  function closePF(fromPop) {
    if (!pfOpen) return;
    pfOpen = false; hideViews();
    document.body.classList.remove('pf-open');
    $('pfPage').setAttribute('inert', '');
    $('pfPage').setAttribute('aria-hidden', 'true');
    if (!fromPop && history.state && history.state.gprofile) history.back();
  }
  /* ----- edit profile ----- */
  var AV_BUCKET = 'avatars';
  function updateMeta(data) {
    return loadSupabase().then(function (c) { return c.auth.updateUser({ data: data }); }).then(function (r) {
      if (r && r.error) throw r.error;
      applyUser(r.data.user);
      return r.data.user;
    });
  }
  function shrinkImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var S = 256, w = img.naturalWidth, h = img.naturalHeight, side = Math.min(w, h);
        var cv = document.createElement('canvas'); cv.width = S; cv.height = S;
        cv.getContext('2d').drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, S, S);
        URL.revokeObjectURL(url);
        cv.toBlob(function (b) { b ? resolve(b) : reject(new Error('image')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image')); };
      img.src = url;
    });
  }
  function nameChanged() { var i = $('pfNameIn'); return i.value.trim() !== (i.dataset.orig || ''); }
  function hideChanged() { return $('pfHide').checked !== ($('pfHide').dataset.orig === '1'); }
  $('pfHide').addEventListener('change', syncSave);
  function syncSave() { $('pfSave').disabled = !(nameChanged() || hideChanged()); }
  function getHide() {
    return window.GOYAME_RPC('goyame_my_profile').then(function (no) { return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) }); });
  }
  function loadHide() {
    getHide().then(function (l) {
      $('pfHide').checked = !!(l && l.hide_no === '1'); $('pfHide').dataset.orig = $('pfHide').checked ? '1' : '0';
      syncSave();
    }).catch(function () {});
  }
  /* the server keeps "Hide my number" in an older shared record: change only hide_no and leave the rest */
  function saveHide(hide) {
    return getHide().then(function (l) {
      var data = Object.assign({}, l);
      if (hide) data.hide_no = '1'; else delete data.hide_no;
      return window.GOYAME_RPC('goyame_socials_set', { p_links: data });
    });
  }
  $('pfNameIn').addEventListener('input', syncSave);
  $('pfSave').addEventListener('click', function () {
    var v = $('pfNameIn').value.trim();
    var hide = $('pfHide').checked;
    $('pfSave').disabled = true;
    showToast('Please Wait', 'Saving…', 'load');
    Promise.resolve(nameChanged() ? updateMeta({ custom_name: v || null }) : null).then(function () {
      return hideChanged() ? saveHide(hide) : null;
    }).then(function () {
      $('pfHide').dataset.orig = hide ? '1' : '0';
      syncSave(); setEdit(false, false);
      showToast('Saved', 'Your profile was updated.', 'ok');
    }).catch(function () {
      syncSave();
      showToast('Something Went Wrong', 'Could not save. Check your internet and try again.', 'err');
    });
  });
  $('pfAvBtn').addEventListener('click', function () { $('pfFile').click(); });
  $('pfFile').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f || !curUser) return;
    if (!/^image\//.test(f.type)) { showToast('Something Went Wrong', 'Please choose an image.', 'err'); return; }
    showToast('Please Wait', 'Uploading…', 'load');
    var uid = curUser.id;
    shrinkImage(f).then(function (blob) {
      return loadSupabase().then(function (c) {
        var path = uid + '/avatar.jpg';
        return c.storage.from(AV_BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' }).then(function (r) {
          if (r.error) throw r.error;
          var pub = c.storage.from(AV_BUCKET).getPublicUrl(path).data.publicUrl;
          return updateMeta({ custom_avatar: pub + '?v=' + Date.now() });
        });
      });
    }).then(function () {
      showToast('Saved', 'Your photo was updated.', 'ok');
    }).catch(function (e) {
      var nb = e && /bucket|not found|row-level|policy|security/i.test(String(e.message || ''));
      showToast('Something Went Wrong', nb ? 'Photo upload is not set up on the server yet.' : 'Could not upload the photo. Please try again.', 'err');
    });
  });
  $('pfReset').addEventListener('click', function () {
    showToast('Please Wait', 'Saving…', 'load');
    updateMeta({ custom_avatar: null }).then(function () {
      showToast('Saved', 'Your photo was updated.', 'ok');
    }).catch(function () {
      showToast('Something Went Wrong', 'Could not reach the server. Check your internet and try again.', 'err');
    });
  });
  $('spProfile').addEventListener('click', openPF);
  $('pfBack').addEventListener('click', function () { closePF(false); });
  window.addEventListener('popstate', function () { if (pfOpen) closePF(true); });
  window.addEventListener('galaxy:logout', function () { if (pfOpen) closePF(true); });

  window.__setAvatar = setAvatar;
  window.GXProfile.refresh = function () { fillProfile(); loadMyNo(); };
  window.GXProfile.close = function () { if (pfOpen) closePF(false); };
})();

/* ================= 8. ANOTHER PERSON'S PROFILE (opened from a chat) ================= */
window.GXProfile.other = function (deps) {
  var el = deps.el, T = deps.T, rpc = deps.rpc, avatarInto = deps.avatarInto, seenOf = deps.seenOf, fetchPresence = deps.fetchPresence;
  function showToast(a, b, k) { window.showToast(a, b, k); }
  /* ---------- other person's profile ---------- */
  var pv = el('div', 'pv'), pvCard = el('div', 'pv-card'), pvAv = el('span', 'av'), pvName = el('b'), pvNo = el('span', 'pv-no hid'), pvSeen = el('span', 'pv-seen'), pvClose = el('button', 'sr-btn ch-back no-rip pv-back');
  pvClose.type = 'button'; pvClose.setAttribute('aria-label', 'Back');
  pvClose.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
  pvCard.appendChild(pvAv); pvCard.appendChild(pvName); pvCard.appendChild(pvSeen); pvCard.appendChild(pvNo);
  pv.appendChild(pvClose); pv.appendChild(pvCard);
  pv.setAttribute('role', 'dialog'); pv.setAttribute('aria-modal', 'true'); document.body.appendChild(pv);
  pvNo.setAttribute('role', 'button');
  pvNo.addEventListener('click', function () {
    var t = String(deps.peer() && deps.peer().no || ''); if (!t) return;
    var done = function () { showToast('Copied', 'Number copied.', 'ok'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(function () {});
    else { var x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); done(); } catch (e) {} x.remove(); }
  });
  var pvOpen = false;
  function paintPv() {
    var peer = deps.peer(), s = peer && seenOf(peer.no);
    if (!s) { pvSeen.textContent = ''; pvSeen.className = 'pv-seen'; return; }
    pvSeen.textContent = s.online ? T('Online') : s.text; pvSeen.className = 'pv-seen' + (s.online ? ' st-on' : '');
  }
  function openProfile() {
    var peer = deps.peer();
    if (!peer || pvOpen) return;
    pvName.textContent = peer.name || 'User'; pvNo.className = 'pv-no hid'; pvSeen.textContent = ''; pvSeen.className = 'pv-seen';
    var who0 = peer.no; fetchPresence([who0]).then(function () { if (pvOpen && deps.peer() && deps.peer().no === who0) paintPv(); });
    avatarInto(pvAv, peer.avatar, peer.name);
    var who = peer.no;
    rpc('goyame_socials_get', { p_no: String(who) }).then(function (l) { if (!(pvOpen && deps.peer() && deps.peer().no === who)) return;
      if (!(l && l.hide_no === '1')) { pvNo.textContent = who; pvNo.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'); pvNo.className = 'pv-no'; }
    }).catch(function () {});
    pvOpen = true; pv.classList.add('show');
    
    rpc('goyame_profile_view', { p_peer_no: String(who) }).catch(function () {});   // so they can see who looked at their profile
    try { history.pushState({ gprof2: 1 }, ''); } catch (e) {}
  }
  function closeProfile(fromPop) {
    if (!pvOpen) return;
    pvOpen = false; pv.classList.remove('show');
    if (!fromPop && history.state && history.state.gprof2) { deps.backing(); history.back(); }
  }
  pvClose.addEventListener('click', function () { closeProfile(false); });
  return { open: openProfile, close: closeProfile, paint: paintPv, isOpen: function () { return pvOpen; } };
};
