/* Add a social link: type the site in the box, its logo loads beside it -> Add ->
   account link or username in the same box -> Save. Logos come from Google's favicon service. */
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
  var LOGO_OF = { whatsapp: 'whatsapp.com', telegram: 'telegram.org', messenger: 'messenger.com', youtube: 'youtube.com', email: 'gmail.com' };
  function parse(v) {
    try {
      var u = new URL('https://' + v.trim().replace(/^https?:\/\//i, ''));
      return /\s/.test(v.trim()) || !/\.[a-z]{2,}$/i.test(u.hostname) || u.username ? null : u;
    } catch (e) { return null; }
  }
  function keyOf(host) { return Object.keys(SITES).filter(function (k) { return SITES[k].test(host); })[0] || 'website'; }
  function bare(host) { return host.replace(/^(www|m)\./, ''); }
  function title(host) { var n = bare(host).split('.')[0]; return n.charAt(0).toUpperCase() + n.slice(1); }

  /* puts the site's logo into the round badge; what was there stays if it cannot load */
  function logo(a, domain, done) {
    var img = new Image();
    img.style.cssText = 'width:62%;height:62%;border-radius:6px';
    img.onload = function () { var b = a.querySelector('.soc'); b.textContent = ''; b.style.background = '#fff'; b.appendChild(img); if (done) done(); };
    img.onerror = done || null;
    img.src = 'https://www.google.com/s2/favicons?sz=128&domain=' + encodeURIComponent(domain);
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
        if (e.k === 'email' && /@gmail\.com$/i.test(e.url)) { e.n = 'Gmail'; e.logo = 'gmail.com'; }
        if (u) {
          e.logo = LOGO_OF[e.k] || u.hostname;
          if (e.k === 'website') { e.n = title(u.hostname); e.p = { k: 'website', c: '#2563eb', i: '<b style="font-size:26px">' + e.n.charAt(0) + '</b>' }; }
        }
        return e;
      });
    };
    soc.link = function (e) { var a = link(e); if (e.logo) logo(a, e.logo); return a; };
    window.__socRow = function (el, links) {
      el.textContent = '';
      soc.entries(links).forEach(function (e) { el.appendChild(soc.link(e)); });
    };

    var st = document.createElement('style');
    st.textContent = '#pfSoc .sl-add,#pfSoc .sl-prev,#pfPage:not(.editing) .sf{display:none}'
      + 'html .gp-s .soc{width:calc(var(--u,1px) * 92);height:calc(var(--u,1px) * 92)}'
      + '.sf{display:flex;flex-direction:column;gap:10px;padding:10px 4px}'
      + '.sf-row{display:flex;align-items:center;gap:12px}'
      + '.sf-logo{flex:none;width:60px;min-height:62px;display:flex;flex-direction:column;align-items:center;justify-content:center}'
      + 'html .sf-logo .gp-s{min-width:0;gap:4px;pointer-events:none}'
      + 'html .sf-logo .gp-s .soc{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center}'
      + 'html .sf-logo .gp-sn{font-size:11px;max-width:60px;overflow:hidden;text-overflow:ellipsis}'
      + '.sf-spin,.sf-empty{width:44px;height:44px;box-sizing:border-box;border-radius:50%;border:2px dashed rgba(255,255,255,.25)}'
      + '.sf-spin{border:3px solid rgba(255,255,255,.2);border-top-color:#fff;animation:sfspin .8s linear infinite}'
      + '@keyframes sfspin{to{transform:rotate(360deg)}}';
    document.head.appendChild(st);

    function mk(tag, cls, text) { var n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; }
    var f = mk('div', 'sf'), row = mk('div', 'sf-row'), input = mk('input', 'pf-in sl-in'), slot = mk('div', 'sf-logo'),
      go = mk('button', 'sl-btn no-rip'), back = mk('button', 'sl-btn no-rip', 'Cancel');
    go.type = back.type = 'button'; input.autocapitalize = 'none';
    row.appendChild(input); row.appendChild(slot);
    f.appendChild(row); f.appendChild(go); f.appendChild(back); box.appendChild(f);
    var step = 0, host = '', key = '', timer = 0, turn = 0;
    function show(n) { slot.textContent = ''; slot.appendChild(n); }
    function idle() { turn++; clearTimeout(timer); show(mk('div', 'sf-empty')); go.disabled = true; }
    function reset() {
      step = 0; input.value = ''; input.placeholder = 'Site URL (example.com)';
      go.textContent = 'Add'; back.hidden = true; idle();
    }
    function bad(msg) { window.showToast('Wrong Link', msg, 'err'); }
    /* runs a moment after typing stops */
    function find() {
      var u = parse(input.value), mine = turn;
      if (!u) return;
      host = u.hostname; key = keyOf(host); show(mk('div', 'sf-spin'));
      var probe = {}; probe[key] = key === 'email' ? 'mailto:a@gmail.com' : 'https://' + host + '/a';
      var e = soc.entries(probe)[0];
      var a = link({ p: e.p, n: e.n, url: '#', handle: '' });
      function ready() {
        if (mine !== turn) return;
        turn++; clearTimeout(timer); show(a); go.disabled = false;
      }
      logo(a, LOGO_OF[key] || host, ready);
      timer = setTimeout(ready, 4000);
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
    input.addEventListener('input', function () { if (!step) { idle(); timer = setTimeout(find, 700); } });
    reset();
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
