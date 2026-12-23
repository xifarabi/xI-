/* Settings > Social links: its own page, separate from Edit profile (loaded by config.js, uses the logos made by social.js). */
(function () {
  /* name: [key on the server, address for a user name, allowed sites] */
  var P = {
    Facebook: ['facebook', 'https://facebook.com/', 'facebook.com fb.com fb.me'],
    Instagram: ['instagram', 'https://instagram.com/', 'instagram.com instagr.am'],
    WhatsApp: ['whatsapp', 'https://wa.me/', 'wa.me whatsapp.com'],
    Telegram: ['telegram', 'https://t.me/', 't.me telegram.me'],
    Messenger: ['messenger', 'https://m.me/', 'm.me messenger.com'],
    TikTok: ['tiktok', 'https://tiktok.com/@', 'tiktok.com'],
    YouTube: ['youtube', 'https://youtube.com/@', 'youtube.com youtu.be'],
    X: ['x', 'https://x.com/', 'x.com twitter.com'],
    Snapchat: ['snapchat', 'https://snapchat.com/add/', 'snapchat.com'],
    LinkedIn: ['linkedin', 'https://linkedin.com/in/', 'linkedin.com lnkd.in'],
    Discord: ['discord', 'https://discord.gg/', 'discord.gg discord.com'],
    Threads: ['threads', 'https://threads.net/@', 'threads.net threads.com']
  };
  function parse(p, raw) {
    var v = String(raw || '').trim(), url = '';
    if (/^https?:\/\//i.test(v) || v.indexOf('/') > 0) {
      try {
        var u = new URL(/^https?:\/\//i.test(v) ? v.replace(/^http:/i, 'https:') : 'https://' + v);
        var host = u.hostname.toLowerCase();
        if (p[2].split(' ').some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) url = 'https://' + host + u.pathname + u.search;
      } catch (e) {}
    } else if (p[0] === 'whatsapp') {
      var n = v.replace(/[\s()+\-]/g, '');
      if (/^[1-9]\d{6,14}$/.test(n)) url = p[1] + n;
    } else if (/^@?[A-Za-z0-9._\-]{1,60}$/.test(v)) url = p[1] + v.replace(/^@/, '');
    return url.length <= 190 ? url : '';
  }

  function init() {
    var spBody = document.querySelector('.sp-body'), src = document.querySelector('#scEdit .sc-grid');
    if (!spBody || !src) return setTimeout(init, 300);
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
    function toast(a, b, k) { if (window.showToast) window.showToast(a, b, k); }
    var css = el('style');
    css.textContent = '#pfPage #scEdit{display:none!important}'
      + '#scPage{position:fixed;inset:0;z-index:4200;display:none;overflow-y:auto;background:#000;color:#fff;padding:0 16px calc(24px + env(safe-area-inset-bottom,0px))}'
      + '#scPage.on{display:block}#scPage .sc-wrap{max-width:480px;margin:0 auto;padding-top:24px}'
      + '#scPage .sc-ic{display:flex;align-items:center;justify-content:center;width:48px;height:48px;margin:0;padding:0;border:0;border-radius:50%}'
      + '#scPage .sc-acts button{flex:1;padding:12px;border:1px solid rgba(255,255,255,.3);border-radius:10px;background:#000;color:#fff}'
      + '#scPage .sc-acts .sc-save{background:#fff;color:#000}';
    document.head.appendChild(css);

    var row = el('button', 'sp-row');
    row.type = 'button';
    row.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg><span class="sp-label">Social links</span>';
    spBody.appendChild(row);

    var page = el('div'), top = el('div', 'pf-top'), back = el('button', 'sr-btn pf-back'), wrap = el('div', 'sc-wrap');
    page.id = 'scPage'; back.type = 'button'; back.setAttribute('aria-label', 'Back');
    back.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
    top.appendChild(back); top.appendChild(el('div', 'pf-head', 'Social links'));
    var grid = src.cloneNode(true), form = el('div'), input = el('input'), acts = el('div', 'sc-acts');
    var del = el('button', 'no-rip', 'Remove'), save = el('button', 'sc-save no-rip', 'Add');
    form.id = 'scForm'; form.hidden = true; del.type = save.type = 'button';
    input.type = 'text'; input.maxLength = 190; input.autocomplete = 'off'; input.autocapitalize = 'none'; input.spellcheck = false;
    acts.appendChild(del); acts.appendChild(save); form.appendChild(input); form.appendChild(acts);
    wrap.appendChild(grid); wrap.appendChild(form); page.appendChild(top); page.appendChild(wrap);
    document.body.appendChild(page);

    var picks = [].slice.call(grid.children), links = {}, cur = null, busy = false, loaded = false, seq = 0;
    function nameOf(w) { return w.querySelector('.sc-ic').getAttribute('aria-label'); }
    function paint() { picks.forEach(function (w) { w.classList.toggle('on', !!links[P[nameOf(w)][0]]); }); }
    function read() {
      return window.GOYAME_RPC('goyame_my_profile').then(function (no) { return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) }); });
    }
    picks.forEach(function (w) {
      var name = nameOf(w);
      w.querySelector('.sc-ic').addEventListener('click', function () {
        if (!loaded) return;
        cur = name; form.hidden = false;
        input.value = links[P[name][0]] || '';
        input.placeholder = name === 'WhatsApp' ? 'Number with country code' : name + ' link or username';
        del.hidden = !input.value; save.textContent = input.value ? 'Save' : 'Add';
        input.focus();
      });
    });
    /* read the server first, then change only this one key (hide_no stays) */
    function change(key, url) {
      if (busy) return;
      busy = true;
      var data;
      read().then(function (l) {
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
    save.addEventListener('click', function () {
      if (!cur) return;
      var url = parse(P[cur], input.value);
      if (!url) return toast('Something Went Wrong', 'Check the ' + cur + ' link.', 'err');
      change(P[cur][0], url);
    });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save.click(); } });
    del.addEventListener('click', function () { if (cur) change(P[cur][0], ''); });

    function close() { seq++; page.classList.remove('on'); }
    row.addEventListener('click', function () {
      var my = ++seq;
      links = {}; loaded = false; form.hidden = true; paint();
      page.classList.add('on'); page.scrollTop = 0;
      try { history.pushState({ gsocial: 1 }, ''); } catch (e) {}
      read().then(function (l) { if (my === seq) { links = l || {}; loaded = true; paint(); } })
        .catch(function () { if (my === seq) toast('Something Went Wrong', 'Check your internet and try again.', 'err'); });
    });
    back.addEventListener('click', function () { if (history.state && history.state.gsocial) history.back(); else close(); });
    window.addEventListener('popstate', close);
    window.addEventListener('galaxy:logout', close);
  }
  init();
})();
