/* Two boxes for profile links: the site (example.com) and the username. https:// is added here. */
(function () {
  var SITES = {
    facebook: /(^|\.)(facebook\.com|fb\.com)$/, instagram: /(^|\.)instagram\.com$/, x: /^(www\.)?(x|twitter)\.com$/,
    tiktok: /(^|\.)tiktok\.com$/, youtube: /(^|\.)youtube\.com$/, messenger: /^(m\.me|(www\.)?messenger\.com)$/,
    whatsapp: /(^|\.)(wa\.me|whatsapp\.com)$/, telegram: /^(t\.me|telegram\.me)$/, linkedin: /(^|\.)linkedin\.com$/,
    github: /^(www\.)?github\.com$/, snapchat: /(^|\.)snapchat\.com$/, pinterest: /(^|\.)pinterest\.com$/,
    reddit: /(^|\.)reddit\.com$/, threads: /(^|\.)threads\.(net|com)$/, discord: /(^|\.)(discord\.gg|discord\.com)$/,
    twitch: /(^|\.)twitch\.tv$/, spotify: /(^|\.)spotify\.com$/
  };
  /* what some sites put before the username */
  var BEFORE = { tiktok: '@', youtube: '@', threads: '@', snapchat: 'add/', linkedin: 'in/', reddit: 'user/', spotify: 'user/' };
  function read(siteRaw, userRaw) {
    var site = siteRaw.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, ''), user = userRaw.trim();
    var mail = /^[^\s@\/:#]+@[^\s@\/#]+\.[^\s@\/#]+$/;
    if (mail.test(user)) return { key: 'email', url: 'mailto:' + user };
    user = user.replace(/^@/, '');
    if (/[\s\/?#]/.test(user) || /\s/.test(site)) return null;
    if (/^gmail(\.com)?$/i.test(site) && user) return { key: 'email', url: 'mailto:' + user + '@gmail.com' };
    var u;
    try { u = new URL('https://' + site); } catch (e) { return null; }
    if (!/\./.test(u.hostname) || u.username) return null;
    var key = Object.keys(SITES).filter(function (k) { return SITES[k].test(u.hostname); })[0] || 'website';
    var url = u.href;
    if (user) {
      if (key === 'whatsapp') url = 'https://wa.me/' + user.replace(/\D/g, '');
      else url = url.replace(/\/+$/, '') + '/' + (BEFORE[key] || '') + encodeURIComponent(user);
    }
    return { key: key, url: url };
  }
  function start() {
    var box = document.getElementById('pfSoc');
    if (!window.GX_SOC || !box) return;
    var st = document.createElement('style');
    st.textContent = '#pfSoc .sl-add,#pfSoc .sl-prev,#pfPage:not(.editing) .sf{display:none}'
      + '.sf{display:flex;flex-direction:column;gap:10px;padding:10px 4px}';
    document.head.appendChild(st);
    var f = document.createElement('div'), site = document.createElement('input'),
      user = document.createElement('input'), add = document.createElement('button');
    f.className = 'sf';
    site.className = user.className = 'pf-in sl-in';
    site.placeholder = 'Site (example.com)';
    user.placeholder = 'Username';
    site.autocapitalize = user.autocapitalize = 'none';
    add.type = 'button'; add.className = 'sl-btn no-rip'; add.textContent = 'Add link';
    f.appendChild(site); f.appendChild(user); f.appendChild(add); box.appendChild(f);
    add.addEventListener('click', function () {
      var r = read(site.value, user.value);
      if (!r || r.url.length > 190) return window.showToast('Wrong Link', 'Type a site like example.com and a username without spaces.', 'err');
      add.disabled = true;
      window.GOYAME_RPC('goyame_my_profile').then(function (no) {
        return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) });
      }).then(function (links) {
        links = links || {};
        links[r.key] = r.url;
        return window.GOYAME_RPC('goyame_socials_set', { p_links: links });
      }).then(function () {
        window.showToast('Saved', 'Your link was added.', 'ok');
        setTimeout(function () { location.reload(); }, 1200);
      }).catch(function () {
        add.disabled = false;
        window.showToast('Something Went Wrong', 'Could not save the link.', 'err');
      });
    });
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
