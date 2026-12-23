/* Two boxes (name, link) for profile links. The server only keeps one https/mailto text per site,
   so the chosen name travels at the end of the link as #n=... */
(function () {
  var SITES = {
    facebook: /(^|\.)(facebook\.com|fb\.com|fb\.me)$/, instagram: /(^|\.)instagram\.com$/, x: /^(www\.)?(x|twitter)\.com$/,
    tiktok: /(^|\.)tiktok\.com$/, youtube: /(^|\.)(youtube\.com|youtu\.be)$/, messenger: /^(m\.me|(www\.)?messenger\.com)$/,
    whatsapp: /(^|\.)(wa\.me|whatsapp\.com)$/, telegram: /^(t\.me|telegram\.me)$/, linkedin: /(^|\.)linkedin\.com$/,
    github: /^(www\.)?github\.com$/, snapchat: /(^|\.)snapchat\.com$/, pinterest: /(^|\.)(pinterest\.com|pin\.it)$/,
    reddit: /(^|\.)reddit\.com$/, threads: /(^|\.)threads\.(net|com)$/, discord: /(^|\.)(discord\.gg|discord\.com)$/,
    twitch: /(^|\.)twitch\.tv$/, spotify: /(^|\.)spotify\.com$/
  };
  function read(raw) {
    var v = raw.trim();
    if (/^[^\s@\/:#]+@[^\s@\/#]+\.[^\s@\/#]+$/.test(v)) return { key: 'email', url: 'mailto:' + v };
    var u;
    try { u = new URL('https://' + v.replace(/^https?:\/\//i, '')); } catch (e) { return null; }
    if (/\s/.test(v) || !/\./.test(u.hostname)) return null;
    var key = Object.keys(SITES).filter(function (k) { return SITES[k].test(u.hostname); })[0];
    return { key: key || 'website', url: u.href.split('#')[0] };
  }
  function start() {
    var soc = window.GX_SOC, box = document.getElementById('pfSoc');
    if (!soc || !box) return;
    var entries = soc.entries;
    soc.entries = function (links) {
      return entries(links).map(function (e) {
        var cut = e.url.split('#n=');
        if (cut[1]) {
          e.url = cut[0];
          try { e.n = decodeURIComponent(cut[1]); } catch (x) {}
        }
        return e;
      });
    };
    var st = document.createElement('style');
    st.textContent = '#pfSoc .sl-add,#pfSoc .sl-prev,#pfPage:not(.editing) .sf{display:none}'
      + '.sf{display:flex;flex-direction:column;gap:10px;padding:10px 4px}';
    document.head.appendChild(st);
    var f = document.createElement('div'), name = document.createElement('input'),
      link = document.createElement('input'), add = document.createElement('button');
    f.className = 'sf';
    name.className = link.className = 'pf-in sl-in';
    name.placeholder = 'Name'; name.maxLength = 20;
    link.placeholder = 'Link (example.com/username)'; link.autocapitalize = 'none';
    add.type = 'button'; add.className = 'sl-btn no-rip'; add.textContent = 'Add link';
    f.appendChild(name); f.appendChild(link); f.appendChild(add); box.appendChild(f);
    add.addEventListener('click', function () {
      var r = read(link.value);
      if (!r) return window.showToast('Wrong Link', 'Type a link like example.com/username', 'err');
      var url = r.url + (name.value.trim() ? '#n=' + encodeURIComponent(name.value.trim()) : '');
      if (url.length > 190) return window.showToast('Wrong Link', 'The link or name is too long.', 'err');
      add.disabled = true;
      window.GOYAME_RPC('goyame_my_profile').then(function (no) {
        return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) });
      }).then(function (links) {
        links = links || {};
        links[r.key] = url;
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
