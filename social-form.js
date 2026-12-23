/* Add a social link in steps, in one box: site address -> loading -> logo and name -> Add ->
   account link or username -> Save. */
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
  function parse(v) {
    try {
      var u = new URL('https://' + v.trim().replace(/^https?:\/\//i, ''));
      return /\s/.test(v.trim()) || !/\./.test(u.hostname) || u.username ? null : u;
    } catch (e) { return null; }
  }
  function keyOf(host) { return Object.keys(SITES).filter(function (k) { return SITES[k].test(host); })[0] || 'website'; }
  function bare(host) { return host.replace(/^(www|m)\./, ''); }
  function title(host) { var n = bare(host).split('.')[0]; return n.charAt(0).toUpperCase() + n.slice(1); }

  /* the site's own icon; the letter stays if the site has none */
  function favicon(link, host, done) {
    var img = new Image();
    img.style.cssText = 'width:55%;height:55%;border-radius:6px';
    img.onload = function () { var b = link.querySelector('.soc'); b.textContent = ''; b.appendChild(img); if (done) done(); };
    img.onerror = done || null;
    img.src = 'https://' + host + '/favicon.ico';
  }

  /* a tap on a logo opens the link the normal way, so the phone can open its app */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a.gp-s')) e.stopPropagation();
  }, true);

  function start() {
    var soc = window.GX_SOC, box = document.getElementById('pfSoc');
    if (!soc || !box) return;
    var entries = soc.entries, link = soc.link;
    function letter(name) { return { k: 'website', c: '#2563eb', i: '<b style="font-size:26px">' + name.charAt(0) + '</b>' }; }
    soc.entries = function (links) {
      return entries(links).map(function (e) {
        if (e.k === 'email') { if (/@gmail\.com$/i.test(e.url)) e.n = 'Gmail'; return e; }
        var u = parse(e.url);
        if (u && e.k === 'website') { e.n = title(u.hostname); e.p = letter(e.n); e.host = u.hostname; }
        return e;
      });
    };
    soc.link = function (e) { var a = link(e); if (e.host) favicon(a, e.host); return a; };
    window.__socRow = function (el, links) {
      el.textContent = '';
      soc.entries(links).forEach(function (e) { el.appendChild(soc.link(e)); });
    };

    var st = document.createElement('style');
    st.textContent = '#pfSoc .sl-add,#pfSoc .sl-prev,#pfPage:not(.editing) .sf{display:none}'
      + 'html .gp-s .soc{width:calc(var(--u,1px) * 92);height:calc(var(--u,1px) * 92)}'
      + '.sf{display:flex;flex-direction:column;gap:12px;padding:10px 4px}'
      + 'html .sf .gp-s{align-self:center;pointer-events:none}html .sf .gp-s .soc{width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center}'
      + 'html .sf .gp-sn{font-size:13px}'
      + '.sf-spin{align-self:center;width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,255,255,.2);border-top-color:#fff;animation:sfspin .8s linear infinite}'
      + '@keyframes sfspin{to{transform:rotate(360deg)}}';
    document.head.appendChild(st);

    function mk(tag, cls, text) { var n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; }
    var f = mk('div', 'sf'), show = mk('div', 'sf'), input = mk('input', 'pf-in sl-in'),
      go = mk('button', 'sl-btn no-rip'), back = mk('button', 'sl-btn no-rip', 'Cancel');
    show.style.padding = '0';
    go.type = back.type = 'button'; input.autocapitalize = 'none';
    f.appendChild(show); f.appendChild(input); f.appendChild(go); f.appendChild(back); box.appendChild(f);
    var step = 0, host = '', key = '', timer = 0, turn = 0;
    function reset() {
      step = 0; turn++; clearTimeout(timer); show.textContent = ''; input.value = '';
      input.placeholder = 'Site URL (example.com)'; go.textContent = 'Next'; go.disabled = false; back.hidden = true;
    }
    function bad(msg) { window.showToast('Wrong Link', msg, 'err'); }
    function find() {
      var u = parse(input.value);
      if (!u) return bad('Type a site address like instagram.com');
      var mine = ++turn;
      host = u.hostname; key = keyOf(host); go.disabled = true; back.hidden = false;
      show.textContent = ''; show.appendChild(mk('div', 'sf-spin'));
      var probe = {}; probe[key] = key === 'email' ? 'mailto:a@gmail.com' : 'https://' + host + '/a';
      var e = soc.entries(probe)[0];
      var a = link({ p: e.p, n: e.n, url: '#', handle: '' });
      function ready() {
        if (mine !== turn || step) return;
        clearTimeout(timer); step = 1; show.textContent = ''; show.appendChild(a);
        go.textContent = 'Add'; go.disabled = false;
      }
      if (e.host) { favicon(a, host, ready); timer = setTimeout(ready, 3000); }
      else timer = setTimeout(ready, 800);
    }
    function account() {
      var v = input.value.trim(), site = 'https://' + host;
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
      return site + '/' + (BEFORE[key] || '') + encodeURIComponent(v);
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
      if (step === 0) find();
      else if (step === 1) { step = 2; input.value = ''; input.placeholder = 'Account URL or username'; go.textContent = 'Save'; input.focus(); }
      else save();
    }
    go.addEventListener('click', next);
    back.addEventListener('click', reset);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } });
    input.addEventListener('input', function () { if (step < 2 && (step || back.hidden === false)) { var v = input.value; reset(); input.value = v; } });
    reset();
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
