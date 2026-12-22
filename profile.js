/* Profile page: cover, photo, name, number and social buttons. The pencil opens the edit form. */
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
      facebook: svg('<path d="M24 12a12 12 0 1 0-13.9 11.85v-8.39H7.08V12h3.02V9.36c0-2.98 1.78-4.63 4.5-4.63 1.3 0 2.66.23 2.66.23v2.93h-1.5c-1.48 0-1.94.92-1.94 1.86V12h3.3l-.53 3.46h-2.77v8.39A12 12 0 0 0 24 12z"/>'),
      instagram: svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><path d="M17.4 6.6h.01"/>', 1),
      x: svg('<path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/>'),
      tiktok: svg('<path d="M12.5 2h3.4c.3 2.6 1.9 4.4 4.6 4.7v3.4a8 8 0 0 1-4.6-1.5v6.9a6.5 6.5 0 1 1-6.5-6.5l1 .1v3.5a3.1 3.1 0 1 0 2.1 2.9z"/>'),
      youtube: svg('<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.900.5 8.900.5 8.900.5s7 0 8.900-.5a3 3 0 0 0 2.100-2.100 31 31 0 0 0 .5-4.800 31 31 0 0 0-.5-4.800zM9.800 15.300V8.700l5.800 3.300z"/>'),
      messenger: svg('<path d="M12 3c-5.1 0-9 3.7-9 8.6 0 2.600 1.100 4.800 2.900 6.400v3l2.800-1.500c1 .3 2.100.5 3.300.5 5.100 0 9-3.700 9-8.600S17.100 3 12 3z"/><path d="M7 14l3.500-3.500 3 2.500L17 9.500"/>', 1),
      whatsapp: svg('<path d="M3 21l1.600-4.700A9 9 0 1 1 7.900 19.500z"/><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l1-1.500-2.300-1-1 1c-1.200-.5-2.200-1.500-2.700-2.700l1-1-1-2.300z"/>', 1),
      email: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', 1),
      website: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.500 2.700 3.800 5.700 3.800 9s-1.300 6.300-3.800 9c-2.500-2.700-3.800-5.700-3.800-9S9.500 5.700 12 3z"/>', 1),
      menu: svg('<path d="M4 6h16M4 12h16M4 18h16"/>', 1),
      share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', 1),
      pen: svg('<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', 1),
      copy: svg('<rect x="9" y="7" width="11" height="14" rx="2"/><path d="M5 17V5a2 2 0 0 1 2-2h8"/>', 1)
    };
    var ORDER = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['x', 'X'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['messenger', 'Messenger'], ['whatsapp', 'WhatsApp'], ['email', 'Email'], ['website', 'Website']];
    var EXTRA = { x: 'https://x.com/', tiktok: 'https://tiktok.com/@', youtube: 'https://youtube.com/@' };
    var links = {}, inputs = {}, loaded = false;
    var COLOR = { facebook: '#1877f2', instagram: 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', x: '#000', tiktok: '#000', youtube: '#ff0000', messenger: 'linear-gradient(0deg,#0062ff,#a033ff,#ff5c87)', whatsapp: '#25d366', email: '#ea4335', website: '#2563eb' };

    var css = document.createElement('style');
    css.textContent =
      '#pfView{--u:calc(min(100vw,480px) / 672);position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;background:#000;color:#fff;text-align:left;z-index:2}'
      + '#pfPage.editing #pfView{display:none}#pfPage:not(.editing) .pf-top,#pfPage:not(.editing) .pf-body{visibility:hidden}'
      + '.gp-box{position:relative;width:calc(var(--u) * 672);margin:0 auto}'
      + '.gp-cover{height:calc(var(--u) * 391);border-radius:calc(var(--u) * 28);background:linear-gradient(105deg,transparent 55%,rgba(0,0,0,.65)),linear-gradient(60deg,#1f74ad,#465bc4 38%,#7043dd 62%,#3b2468)}'
      + '#pfView button,#pfView a.gp-soc{display:flex;align-items:center;justify-content:center;width:auto;margin:0;padding:0;border:0;color:#fff;font:inherit;text-decoration:none;filter:none;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}'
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
      + '.gp-socs{display:flex;gap:calc(var(--u) * 35);overflow-x:auto;padding:calc(var(--u) * 40) calc(var(--u) * 39) 24px;scrollbar-width:none}.gp-socs::-webkit-scrollbar{display:none}'
      + '#pfView a.gp-soc{flex:none;width:calc(var(--u) * 108);height:calc(var(--u) * 108);border-radius:50%;box-sizing:border-box;border:1px solid rgba(255,255,255,.18);color:#fff}'
      + '.gp-soc svg{width:44%;height:44%}'
      /* another person's profile */
      + '.pv.gp{--u:calc(min(100vw,480px) / 672);display:block;padding:0;overflow-x:hidden;background:#000;-webkit-backdrop-filter:none;backdrop-filter:none}'
      + '.pv.gp .pv-card{position:relative;width:calc(var(--u) * 672);margin:0 auto;text-align:left}'
      + '.pv.gp .pv-card>.av{position:absolute;left:calc(var(--u) * 26);top:calc(var(--u) * 326);width:calc(var(--u) * 131);height:calc(var(--u) * 131);box-sizing:border-box;border:5px solid #000;margin:0;font-size:calc(var(--u) * 52)}'
      + '.pv.gp .pv-card>b{margin:calc(var(--u) * 80) calc(var(--u) * 26) 0;padding-right:calc(var(--u) * 260);font-size:calc(var(--u) * 34)}'
      + '.pv.gp .pv-seen{margin:0 calc(var(--u) * 26);min-height:1.3em;font-size:calc(var(--u) * 24)}'
      + '.pv.gp .pv-card span.pv-no,.pv.gp .gp-mask{position:absolute;right:calc(var(--u) * 26);top:calc(var(--u) * 471);display:flex;align-items:center;height:calc(var(--u) * 66);margin:0;padding:0 calc(var(--u) * 20);border-radius:calc(var(--u) * 14);background:#1c1c1e;color:#fff;font-size:calc(var(--u) * 28);font-weight:700;letter-spacing:0}'
      + '.pv.gp .gp-mask:empty{display:none}'
      + '.pv.gp .pv-soc{flex-wrap:nowrap;justify-content:flex-start;gap:calc(var(--u) * 35);overflow-x:auto;margin:0;padding:calc(var(--u) * 40) calc(var(--u) * 39) 24px;scrollbar-width:none}.pv.gp .pv-soc:empty{display:none}'
      + '.pv.gp .pv-soc .soc{flex:none;width:calc(var(--u) * 108);height:calc(var(--u) * 108)}'
      + '.pv.gp .pv-soc .soc svg{width:48%;height:48%}.pv.gp .pv-soc .soc-img svg{width:100%;height:100%}'
      + '.pv.gp .pv-back,.pv.gp .gp-send{position:absolute;top:calc(var(--u) * 36);width:calc(var(--u) * 72);height:calc(var(--u) * 72);display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;border-radius:50%;background:rgba(20,20,26,.82);color:#fff;z-index:5}'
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
    var socs = mk('div', 'gp-socs');
    who.appendChild(name); who.appendChild(user); row.appendChild(who); row.appendChild(no);
    [mk('div', 'gp-cover'), menu, $('pfViews'), share, edit, av, row, socs].forEach(function (n) { if (n) box.appendChild(n); });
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
    function paint() {
      socs.textContent = '';
      /* only the saved links, each in its own colour */
      ORDER.forEach(function (r) {
        var url = links[r[0]];
        if (!url) return;
        var n = mk('a', 'gp-soc no-rip', ICON[r[0]], r[1]);
        n.href = url; n.target = '_blank'; n.rel = 'noopener noreferrer';
        n.style.background = COLOR[r[0]];
        socs.appendChild(n);
      });
      sync();
    }

    menu.addEventListener('click', function () { $('pfBack').click(); });
    edit.addEventListener('click', function () { $('pfPen').click(); });
    av.addEventListener('click', function () { $('pfPen').click(); });
    no.addEventListener('click', function () { if (number()) copy(number()); });
    share.addEventListener('click', function () {
      var lines = [name.textContent];
      if (number() && !$('pfHide').checked) lines.push('Number: ' + number());
      ORDER.forEach(function (r) { if (links[r[0]]) lines.push(r[1] + ': ' + links[r[0]].replace(/^mailto:/, '')); });
      lines.push(location.origin);
      var text = lines.join('\n');
      if (navigator.share) navigator.share({ text: text }).catch(function () {});
      else copy(text);
    });

    /* X, TikTok and YouTube fields in the edit form */
    var IC = { x: '#000', tiktok: '#000', youtube: '#ff0000' };
    function badge(k, tag) {
      var n = document.createElement(tag); n.className = 'soc soc-website'; n.style.background = IC[k]; n.innerHTML = ICON[k]; return n;
    }
    var web = $('pfSoc').querySelector('input[aria-label="Website"]');
    Object.keys(EXTRA).forEach(function (k) {
      var r = mk('div', 'pf-soc'), i = mk('input', 'pf-in');
      i.type = 'text'; i.maxLength = 190; i.placeholder = 'Profile link or username'; i.autocomplete = 'off'; i.autocapitalize = 'none';
      i.setAttribute('aria-label', k);
      /* tells the Save button that something changed */
      i.addEventListener('input', function () {
        if (web) { web.dataset.orig = web.value.trim() + '\u0001'; web.dispatchEvent(new Event('input')); }
      });
      inputs[k] = i; r.appendChild(badge(k, 'span')); r.appendChild(i); $('pfSoc').appendChild(r);
    });
    function fill() {
      Object.keys(EXTRA).forEach(function (k) { inputs[k].value = links[k] || ''; });
    }
    function norm(k, v) {
      v = v.trim();
      if (!v) return '';
      if (/^https?:\/\//i.test(v)) v = 'https://' + v.replace(/^https?:\/\//i, '');
      else if (/^@?[\w.\-]+$/.test(v)) v = EXTRA[k] + v.replace(/^@/, '');
      return /^https:\/\/[^\s<>"']{4,190}$/.test(v) ? v : null;
    }

    var rpc = window.GOYAME_RPC, mine = '', mask = null;
    window.GOYAME_RPC = function (fn, args) {
      if (fn === 'goyame_socials_set') {
        var all = Object.assign({}, args.p_links);
        for (var k in EXTRA) {
          var u = norm(k, inputs[k].value);
          if (u === null) return Promise.reject(new Error('bad link'));
          if (u) all[k] = u;
        }
        return rpc(fn, { p_links: all }).then(function (r) { links = all; loaded = true; fill(); paint(); return r; });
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
          links = l || {}; loaded = true; fill(); paint();
        }, function () {});
      }
      return p;
    };
    function load() {
      rpc('goyame_my_profile').then(function (n) {
        mine = String(n || '');
        if (mine && !number()) $('pfNo').textContent = mine;
        return rpc('goyame_socials_get', { p_no: mine });
      }).then(function (l) { links = l || {}; loaded = true; fill(); paint(); }).catch(function () {});
    }
    new MutationObserver(function () {
      var open = document.body.classList.contains('pf-open');
      if (open && !init.open) { view.scrollTop = 0; sync(); load(); }
      init.open = open;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    /* Another person's profile (from a chat) shows these three too */
    var socRow = window.__socRow;
    if (socRow) window.__socRow = function (target, l) {
      socRow(target, l);
      Object.keys(EXTRA).forEach(function (k) {
        var u = l && l[k];
        if (typeof u !== 'string' || u.indexOf('https://') !== 0) return;
        var a = badge(k, 'a'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', k); target.appendChild(a);
      });
    };
    $('pfPen').addEventListener('click', function () { if (!page.classList.contains('editing')) fill(); });
    /* opening a social link: the page slides away to the left first */
    function slideOnVisit(root, box) {
      box.style.transition = 'transform .3s ease';
      root.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a) return;
        e.preventDefault();
        box.style.transform = 'translateX(-100%)';
        setTimeout(function () {
          if (a.href.indexOf('mailto:') === 0) location.href = a.href;
          else window.open(a.href, '_blank', 'noopener,noreferrer');
          setTimeout(function () { box.style.transform = ''; }, 500);
        }, 300);
      });
    }
    slideOnVisit(socs, box);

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
        card.querySelectorAll('.pv-soc a[href]').forEach(function (a) { lines.push(a.href.replace(/^mailto:/, '')); });
        var text = lines.join('\n');
        if (navigator.share) navigator.share({ text: text }).catch(function () {});
        else copy(text);
      });
      slideOnVisit(card.querySelector('.pv-soc'), card);
      new MutationObserver(function () { if (!pv.classList.contains('show')) card.style.transform = ''; }).observe(pv, { attributes: true, attributeFilter: ['class'] });
    }

    paint(); sync();
    if (document.body.classList.contains('pf-open')) { init.open = true; load(); }
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();
