/* Add a social link: type the site in the box, it is checked and its logo shows beside it -> Add ->
   account link or username in the same box -> Save. */
(function () {
  var SITES = {
    facebook: /(^|\.)(facebook\.com|fb\.com)$/, instagram: /(^|\.)instagram\.com$/, x: /^(www\.)?(x|twitter)\.com$/,
    tiktok: /(^|\.)tiktok\.com$/, youtube: /(^|\.)(youtube\.com|youtu\.be)$/, messenger: /^(m\.me|(www\.)?messenger\.com)$/,
    whatsapp: /(^|\.)(wa\.me|whatsapp\.com)$/, telegram: /^(t\.me|telegram\.me|(www\.)?telegram\.org)$/, linkedin: /(^|\.)linkedin\.com$/,
    github: /^(www\.)?github\.com$/, snapchat: /(^|\.)snapchat\.com$/, pinterest: /(^|\.)pinterest\.com$/,
    reddit: /(^|\.)reddit\.com$/, threads: /(^|\.)threads\.(net|com)$/, discord: /(^|\.)(discord\.gg|discord\.com)$/,
    twitch: /(^|\.)twitch\.tv$/, spotify: /(^|\.)spotify\.com$/, email: /^(www\.|mail\.)?gmail\.com$/
  };
  var BEFORE = { tiktok: '@', youtube: '@', threads: '@', snapchat: 'add/', linkedin: 'in/', reddit: 'user/', spotify: 'user/' };
  /* where the real logo is taken from, when it is not the address of the link itself */
  var LOGO_OF = { whatsapp: 'whatsapp.com', telegram: 'telegram.org', messenger: 'messenger.com', youtube: 'youtube.com', email: 'mail.google.com' };
  /* how big the logo is drawn in the round badge: above 1 cuts off its empty edge or square corners,
     below 1 keeps a wide logo whole */
  var ZOOM = { x: 1.3, instagram: 1.3, tiktok: 1.3, linkedin: 1.3, snapchat: 1.2, whatsapp: 1.12, facebook: 1.05, telegram: 1.05, youtube: 0.8, email: 0.68 };
  function parse(v) {
    try {
      var u = new URL('https://' + v.trim().replace(/^https?:\/\//i, ''));
      return /\s/.test(v.trim()) || !/\.[a-z]{2,}$/i.test(u.hostname) || u.username ? null : u;
    } catch (e) { return null; }
  }
  function keyOf(host) { return Object.keys(SITES).filter(function (k) { return SITES[k].test(host); })[0] || 'website'; }
  function bare(host) { return host.replace(/^(www|m)\./, ''); }
  function title(host) { var n = bare(host).split('.')[0]; return n.charAt(0).toUpperCase() + n.slice(1); }

  /* fills the round badge with the site's own logo. done(false): no logo found, the badge is left as it was */
  function logo(a, host, key, done) {
    var img = new Image();
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;transform:scale(' + (ZOOM[key] || 1) + ')';
    img.onload = function () {
      var found = img.naturalWidth > 16; /* a 16px picture is the service's "unknown site" globe */
      if (found) { var b = a.querySelector('.soc'); b.textContent = ''; b.style.background = '#fff'; b.style.overflow = 'hidden'; b.style.border = '0'; b.appendChild(img); }
      if (done) done(found);
    };
    img.onerror = function () { if (done) done(false); };
    img.src = 'https://www.google.com/s2/favicons?sz=128&domain=' + encodeURIComponent(host);
  }

  /* a tap on a logo opens the link the normal way, so the phone can open its app */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a.gp-s')) e.stopPropagation();
  }, true);

  function start() {
    var soc = window.GX_SOC, box = document.getElementById('pfSoc');
    if (!soc || !box) return;
    var entries = soc.entries, link = soc.link;
    soc.entries = function (links) {
      return entries(links).map(function (e) {
        var u = e.k === 'email' ? null : parse(e.url);
        if (e.k === 'email' && /@gmail\.com$/i.test(e.url)) { e.n = 'Gmail'; e.logo = LOGO_OF.email; }
        if (u) e.logo = LOGO_OF[e.k] || u.hostname;
        if (u && e.k === 'website') { e.n = title(u.hostname); e.p = { k: 'website', c: '#2563eb', i: '<b style="font-size:26px">' + e.n.charAt(0) + '</b>' }; }
        return e;
      });
    };
    soc.link = function (e) { var a = link(e); if (e.logo) logo(a, e.logo, e.k); return a; };
    window.__socRow = function (el, links) {
      el.textContent = '';
      soc.entries(links).forEach(function (e) { el.appendChild(soc.link(e)); });
    };

    var st = document.createElement('style');
    st.textContent = '#pfSoc .sl-add,#pfSoc .sl-prev,#pfPage:not(.editing) .sf{display:none}'
      + 'html .gp-s .soc{width:calc(var(--u,1px) * 92);height:calc(var(--u,1px) * 92)}'
      + '.sf{display:flex;flex-direction:column;gap:10px;padding:10px 4px}'
      + '.sf-row{display:flex;align-items:center;gap:12px}'
      + '.sf-logo{flex:none;width:64px;min-height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}'
      + 'html .sf-logo .gp-s{min-width:0;gap:4px;pointer-events:none}'
      + 'html .sf-logo .soc{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center}'
      + 'html .sf-logo .gp-sn,.sf-note{font-size:11px;color:#8e8e93;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.sf-icon{width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.6)}'
      + '.sf-icon svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
      + '.sf-load{display:flex;gap:5px}.sf-load i{width:8px;height:8px;border-radius:50%;background:#fff;animation:sfdot .9s ease-in-out infinite}'
      + '.sf-load i:nth-child(2){animation-delay:.15s}.sf-load i:nth-child(3){animation-delay:.3s}'
      + '@keyframes sfdot{0%,80%,100%{opacity:.25;transform:scale(.7)}40%{opacity:1;transform:scale(1)}}';
    document.head.appendChild(st);

    function mk(tag, cls, text) { var n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; }
    var f = mk('div', 'sf'), row = mk('div', 'sf-row'), input = mk('input', 'pf-in sl-in'), slot = mk('div', 'sf-logo'),
      go = mk('button', 'sl-btn no-rip'), back = mk('button', 'sl-btn no-rip', 'Cancel');
    go.type = back.type = 'button'; input.autocapitalize = 'none';
    row.appendChild(input); row.appendChild(slot);
    f.appendChild(row); f.appendChild(go); f.appendChild(back); box.appendChild(f);
    var step = 0, host = '', key = '', timer = 0, turn = 0;
    function show(n) { slot.textContent = ''; slot.appendChild(n); }
    function note(path, text) {
      var i = mk('div', 'sf-icon'); i.innerHTML = '<svg viewBox="0 0 24 24">' + path + '</svg>';
      show(i); slot.appendChild(mk('span', 'sf-note', text));
    }
    function idle() {
      turn++; clearTimeout(timer); go.disabled = true;
      note('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>', 'No site');
    }
    function reset() {
      step = 0; input.value = ''; input.placeholder = 'Site URL (example.com)';
      go.textContent = 'Add'; back.hidden = true; idle();
    }
    function bad(msg) { window.showToast('Wrong Link', msg, 'err'); }
    /* runs a moment after typing stops */
    function find() {
      var u = parse(input.value), mine = turn;
      var missing = '<path d="M9.2 9a3 3 0 1 1 4.3 2.7c-1 .5-1.5 1.2-1.5 2.3M12 18h.01"/><circle cx="12" cy="12" r="10"/>';
      if (!u) { note(missing, 'Not found'); return; }
      host = u.hostname; key = keyOf(host); show(mk('div', 'sf-load')); slot.firstChild.innerHTML = '<i></i><i></i><i></i>';
      var probe = {}; probe[key] = key === 'email' ? 'mailto:a@gmail.com' : 'https://' + host + '/a';
      var e = soc.entries(probe)[0];
      var a = link({ p: e.p, n: e.n, url: '#', handle: '' });
      function ready(found) {
        if (mine !== turn) return;
        turn++; clearTimeout(timer); go.disabled = false;
        if (found) show(a); else note(missing, 'Not found');
      }
      /* a known app still shows if its logo cannot load */
      logo(a, e.logo || host, key, function (found) { ready(found || key !== 'website'); });
      timer = setTimeout(function () { ready(key !== 'website'); }, 8000);
    }
    function account() {
      var v = input.value.trim();
      if (!v) return null;
      if (key === 'email') {
        var mail = v.indexOf('@') < 0 ? v + '@gmail.com' : v;
        return /^[^\s@\/:]+@[^\s@\/]+\.[^\s@\/]+$/.test(mail) ? 'mailto:' + mail : null;
      }
      var u = parse(v);
      if (u && (v.indexOf('/') >= 0 || bare(u.hostname) === bare(host))) {
        var same = bare(u.hostname) === bare(host) || (key !== 'website' && keyOf(u.hostname) === key);
        return same ? u.href : null;
      }
      v = v.replace(/^@/, '');
      if (/[\s\/?#@]/.test(v)) return null;
      if (key === 'whatsapp') return 'https://wa.me/' + v.replace(/\D/g, '');
      return 'https://' + host + '/' + (BEFORE[key] || '') + encodeURIComponent(v);
    }
    function save() {
      var url = account();
      if (!url || url.length > 190) return bad('Type your account link on this site, or your username.');
      go.disabled = true;
      window.GOYAME_RPC('goyame_my_profile').then(function (no) {
        return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) });
      }).then(function (links) {
        links = links || {};
        links[key] = url;
        return window.GOYAME_RPC('goyame_socials_set', { p_links: links });
      }).then(function () {
        window.showToast('Saved', 'Your link was added.', 'ok');
        setTimeout(function () { location.reload(); }, 1200);
      }).catch(function () { go.disabled = false; window.showToast('Something Went Wrong', 'Could not save the link.', 'err'); });
    }
    function next() {
      if (go.disabled) return;
      if (step) return save();
      step = 1; input.value = ''; input.placeholder = 'Account URL or username';
      go.textContent = 'Save'; back.hidden = false; input.focus();
    }
    go.addEventListener('click', next);
    back.addEventListener('click', reset);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } });
    input.addEventListener('input', function () {
      if (step) return;
      idle();
      if (input.value.trim()) timer = setTimeout(find, 700);
    });
    reset();
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
