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
      '#pfView{--u:calc(min(100vw,480px) / 672);position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;background:#000;color:#fff;text-align:left;z-index:2}'
      + '#pfPage.editing #pfView{display:none}#pfPage:not(.editing) .pf-top,#pfPage:not(.editing) .pf-body{visibility:hidden}'
      + '.gp-box{position:relative;width:calc(var(--u) * 672);margin:0 auto}'
      + '.gp-cover{height:calc(var(--u) * 391);border-radius:calc(var(--u) * 28);background:linear-gradient(105deg,transparent 55%,rgba(0,0,0,.65)),linear-gradient(60deg,#1f74ad,#465bc4 38%,#7043dd 62%,#3b2468)}'
      + '#pfView button{display:flex;align-items:center;justify-content:center;width:auto;margin:0;padding:0;border:0;color:#fff;font:inherit;text-decoration:none;filter:none;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}'
      + '#pfView .gp-top{position:absolute;top:calc(var(--u) * 36);width:calc(var(--u) * 72);height:calc(var(--u) * 72);border-radius:50%;background:rgba(20,20,26,.82)}'
      + '.gp-top svg{width:52%;height:52%}'
      + '#pfView #pfViews{position:absolute;right:calc(var(--u) * 218);top:calc(var(--u) * 43)}#pfView #pfViews[hidden]{display:none}'
      + '#pfView .gp-av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);border-radius:50%;background:#000}'
      + '.gp-av .av{width:calc(100% - 10px);height:calc(100% - 10px);margin:0;font-size:calc(var(--u) * 52);font-weight:700}'
      + '.gp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:calc(var(--u) * 80) calc(var(--u) * 26) 0;min-height:calc(var(--u) * 75)}'
      + '.gp-who{min-width:0}.gp-name{font-size:calc(var(--u) * 34);font-weight:700;line-height:1.25;word-break:break-word}'
      + '.gp-user{font-size:calc(var(--u) * 24);font-weight:600;color:#8e8e93;word-break:break-all}'
      + '#pfView .gp-no{flex:none;gap:calc(var(--u) * 18);height:calc(var(--u) * 66);padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:#1c1c1e;font-size:calc(var(--u) * 28);font-weight:700}'
      + '.gp-no svg{width:calc(var(--u) * 34);height:calc(var(--u) * 34);color:#aaa}'
      /* another person's profile */
      + '.pv.gp{--u:calc(min(100vw,480px) / 672);display:block;padding:0;overflow-x:hidden;background:#000;-webkit-backdrop-filter:none;backdrop-filter:none}'
      + '.pv.gp .pv-card{position:relative;width:calc(var(--u) * 672);margin:0 auto;text-align:left}'
      + '.pv.gp .pv-card>.av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);box-sizing:border-box;border:5px solid #000;margin:0;font-size:calc(var(--u) * 52)}'
      + '.pv.gp .pv-card>b{margin:calc(var(--u) * 80) calc(var(--u) * 26) 0;padding-right:calc(var(--u) * 260);font-size:calc(var(--u) * 34)}'
      + '.pv.gp .pv-seen{margin:0 calc(var(--u) * 26);min-height:1.3em;font-size:calc(var(--u) * 24)}'
      + '.pv.gp .pv-card span.pv-no,.pv.gp .gp-mask{position:absolute;right:calc(var(--u) * 26);top:calc(var(--u) * 471);display:flex;align-items:center;height:calc(var(--u) * 66);margin:0;padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:#1c1c1e;color:#fff;font-size:calc(var(--u) * 28);font-weight:700;letter-spacing:0}'
      + '.pv.gp .gp-mask:empty{display:none}'
      + '.pv.gp .pv-back,.pv.gp .gp-send{position:absolute;top:calc(var(--u) * 36);width:calc(var(--u) * 72);height:calc(var(--u) * 72);display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;border-radius:50%;background:rgba(20,20,26,.82);color:#fff;z-index:5}'
      + '.pv.gp .pv-back{left:calc(50% - var(--u) * 300)}.pv.gp .gp-send{width:calc(var(--u) * 72);right:calc(50% - var(--u) * 300)}'
      + '.pv.gp .gp-send svg,.pv.gp .pv-back svg{width:52%;height:52%}'
      /* profile photo pops in when a profile opens */
      + 'body.pf-open #pfView .gp-av.pop,.pv.gp.show .pv-card>.av{animation:gpPop .5s .15s cubic-bezier(.34,1.56,.64,1) both}'
      + '@keyframes gpPop{from{scale:.4;opacity:0}}'
      + '@media (prefers-reduced-motion:reduce){body.pf-open #pfView .gp-av.pop,.pv.gp.show .pv-card>.av{animation:none}}'
      /* edit page: parts pop in, and slide out to the right on Back */
      + '#edView .gp-row>*,#edView .ed-box,#edView .ed-save,#edView [data-a=cover]{animation:gpPop .55s cubic-bezier(.34,1.45,.64,1) both;animation-delay:var(--d,0s)}'
      + '#edView .ed-name{--d:.05s}#edView .gp-no{--d:.12s}#edView label.ed-box{--d:.19s}#edView label.ed-hide{--d:.26s}#edView .ed-save{--d:.33s}'
      + '#edView.leaving .gp-row>*,#edView.leaving .ed-box,#edView.leaving .ed-save,#edView.leaving [data-a=cover]{animation:gpOut .34s cubic-bezier(.55,0,.85,.4) both;animation-delay:calc(var(--d,0s) * 2)}'
      + '@keyframes gpOut{to{translate:110vw 0;opacity:0}}'
      /* back on the profile: name, number and bio pop in */
      + '#pfView.pop .gp-row>*,#pfView.pop .gp-bio{animation:gpPop .55s cubic-bezier(.34,1.45,.64,1) both}'
      + '@media (prefers-reduced-motion:reduce){#edView .gp-row>*,#edView .ed-box,#edView .ed-save,#edView [data-a=cover],#pfView.pop .gp-row>*,#pfView.pop .gp-bio{animation:none!important}}';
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
      t.style.cssText = 'position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:999;padding:10px 18px;border-radius:20px;background:#fff;color:#000;font-size:14px;white-space:nowrap';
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
      if (open && !init.open) { av.classList.add('pop'); view.classList.remove('pop'); view.scrollTop = 0; sync(); load(); }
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

    /* the photo pops once per visit, not again after leaving Edit */
    av.addEventListener('animationend', function () { av.classList.remove('pop'); });

    /* Back on the edit page: let the parts slide out first */
    var leaving = false, passing = false;
    document.addEventListener('click', function (e) {
      var back = e.target.closest && e.target.closest('#edView [data-a=back]');
      if (!back || passing) return;
      e.stopPropagation(); e.preventDefault();
      if (leaving) return;
      leaving = true;
      var ed = $('edView');
      ed.classList.add('leaving');
      setTimeout(function () {
        passing = true; back.click(); passing = false; leaving = false;
        ed.classList.remove('leaving');
      }, 1050);
    }, true);
    var editing = false;
    new MutationObserver(function () {
      var on = page.classList.contains('editing');
      if (editing && !on) view.classList.add('pop');
      else if (on) view.classList.remove('pop');
      editing = on;
    }).observe(page, { attributes: true, attributeFilter: ['class'] });

    sync();
    if (document.body.classList.contains('pf-open')) { init.open = true; av.classList.add('pop'); load(); }
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();
