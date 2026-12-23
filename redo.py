import re, os
def rd(f): return open(f, encoding='utf-8').read()
def wr(f, s): open(f, 'w', encoding='utf-8').write(s)
def cut(s, a, b, new=''):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
def sub(s, a, b):
    assert a in s, a; return s.replace(a, b)

# index.html: the old edit form goes; only data holders and the photo picker stay
h = rd('index.html')
h = cut(h, '  <div class="pf-top">', '<div class="ch-page"', '''  <button type="button" id="pfBack" hidden></button>
  <button type="button" class="pf-views no-rip" id="pfViews" aria-label="Profile views" hidden></button>
  <input type="file" id="pfFile" accept="image/*" hidden>
  <div hidden><span id="pfAv"></span><span id="pfName"></span><span id="pfNo">-</span><span id="pfMail2"></span></div>
</div>

''')
wr('index.html', h)

a = rd('app.js')
a = cut(a, "      $('pfNameIn').value = name;", "      $('pfMail2')")
a = cut(a, "      $('pfProv').innerHTML", "    }\n  }\n  function loadMyNo", "      window.__customAvatar = !!m.custom_avatar;\n")
a = cut(a, "  /* ----- view / edit mode ----- */", "  /* ----- who looked")
a = sub(a, "    setEdit(false, true);\n    loadHide();\n", "")
a = cut(a, "  function nameChanged()", "  $('pfFile').addEventListener")
a = cut(a, "  $('pfReset').addEventListener", "  $('spProfile')", """  window.GX_PROFILE = {
    rename: function (v) { return updateMeta({ custom_name: v || null }); },
    resetPhoto: function () { return updateMeta({ custom_avatar: null }); }
  };
""")
wr('app.js', a)

P = re.search(r"  var P = \[\n.*?\n  \];\n", rd('social.js'), re.S).group(0)
js = rd('profile.js')
js = sub(js, "  function init() {\n", P + "  function init() {\n")
js = sub(js, "The pencil opens the edit form.", "Tap the name to edit, tap the circles for social links. Logos: Simple Icons.")
js = sub(js, "+ '#pfPage.editing #pfView{display:none}#pfPage:not(.editing) .pf-top,#pfPage:not(.editing) .pf-body{visibility:hidden}'\n      ", "")
js = sub(js, "menu: svg('<path d=\"M4 6h16M4 12h16M4 18h16\"/>', 1),", "back: svg('<path d=\"M19 12H5M12 19l-7-7 7-7\"/>', 1),")
js = sub(js, "[mk('div', 'gp-cover'), menu, $('pfViews'), share, edit, av, row]", "[mk('div', 'gp-cover'), back, $('pfViews'), av, row, stack]")
js = cut(js, "    var menu = mk(", "    var av = mk(", """    var back = mk('button', 'gp-top no-rip', ICON.back, 'Back');
    back.style.left = 'calc(var(--u) * 36)';
    var stack = mk('button', 'gx-stack no-rip', '', 'Social links');
""")
js = sub(js, "who.appendChild(name); who.appendChild(user);", "name.setAttribute('role', 'button'); name.tabIndex = 0; who.appendChild(name); who.appendChild(user);")
js = cut(js, "    menu.addEventListener", "    no.addEventListener", """    back.addEventListener('click', function () { $('pfBack').click(); });
    av.addEventListener('click', function () { $('pfFile').click(); });
    name.addEventListener('click', editSheet);
    name.addEventListener('keydown', function (e) { if (e.key === 'Enter') editSheet(); });
    stack.addEventListener('click', socialSheet);
""")
js = cut(js, "    share.addEventListener('click'", "    var rpc = window.GOYAME_RPC", r"""    function share() {
      var lines = [name.textContent];
      if (number() && links.hide_no !== '1') lines.push('Number: ' + number());
      P.forEach(function (p) { if (saved(links, p)) lines.push(p.n + ': ' + saved(links, p)); });
      lines.push(location.origin);
      var text = lines.join('\n');
      if (navigator.share) navigator.share({ text: text }).catch(function () {});
      else copy(text);
    }

    function saved(l, p) { var u = l && l[p.k]; return typeof u === 'string' && /^https:\/\//i.test(u) ? u : ''; }
    function parse(p, raw) {
      var v = String(raw || '').trim(), url = '';
      if (v.indexOf('/') > 0) {
        try {
          var u = new URL(/^https?:\/\//i.test(v) ? v.replace(/^http:/i, 'https:') : 'https://' + v), host = u.hostname.toLowerCase();
          if (p.h.some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) url = 'https://' + host + u.pathname + u.search;
        } catch (e) {}
      } else if (p.k === 'whatsapp') {
        var n = v.replace(/[\s()+\-]/g, '');
        if (/^[1-9]\d{6,14}$/.test(n)) url = p.b + n;
      } else if (/^@?[A-Za-z0-9._\-]{1,60}$/.test(v)) url = p.b + v.replace(/^@/, '');
      return url.length <= 190 ? url : '';
    }
    function logo(p) {
      var n = mk('span', 'gx-ic gx-' + p.k, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p.d + '"/></svg>');
      n.style.background = p.c; n.style.color = p.f || '#fff';
      return n;
    }
    function paintStack() {
      var mine = P.filter(function (p) { return saved(links, p); });
      stack.textContent = '';
      mine.slice(0, 4).forEach(function (p) { stack.appendChild(logo(p)); });
      for (var i = mine.length; i < 3; i++) stack.appendChild(mk('span', 'gx-ic gx-empty'));
      stack.appendChild(mk('span', 'gx-more', mine.length > 4 ? '+' + (mine.length - 4) : mine.length ? 'Edit' : 'Add links'));
    }
    var sheet = mk('div', 'gx-wrap'), panel = mk('div', 'gx-sheet');
    panel.setAttribute('role', 'dialog'); sheet.appendChild(panel); page.appendChild(sheet);
    function close() { sheet.classList.remove('show'); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    function open(title) {
      panel.textContent = '';
      var head = mk('div', 'gx-head', '<b>' + title + '</b>'), x = mk('button', 'gx-btn no-rip', 'Done');
      x.addEventListener('click', close); head.appendChild(x); panel.appendChild(head);
      sheet.classList.add('show'); panel.scrollTop = 0;
    }
    function done(p, msg) {
      return p.then(function () { window.showToast('Saved', msg, 'ok'); }, function (e) {
        window.showToast('Something Went Wrong', 'Could not save. Check your internet and try again.', 'err'); throw e;
      });
    }
    /* read the server copy first, then change only one key */
    function change(key, value) {
      return rpc('goyame_socials_get', { p_no: mine || number() }).then(function (l) {
        var data = Object.assign({}, l);
        if (value) data[key] = value; else delete data[key];
        return window.GOYAME_RPC('goyame_socials_set', { p_links: data });
      });
    }
    function socialSheet() {
      if (!loaded) return toast('Please wait');
      open('Social links');
      P.forEach(function (p) {
        var u = saved(links, p), item = mk('div', 'gx-item');
        var head = mk('button', 'gx-line no-rip'), text = mk('span', 'gx-t'), small = mk('small');
        small.textContent = u ? u.replace(/^https:\/\/(www\.)?/, '') : 'Not added';
        text.appendChild(mk('b', '', p.n)); text.appendChild(small);
        head.appendChild(logo(p)); head.appendChild(text); head.appendChild(mk('i', '', u ? 'Edit' : 'Add'));
        var form = mk('div', 'gx-form'), input = mk('input'), ok = mk('button', 'gx-btn gx-main no-rip', 'Save'), del = mk('button', 'gx-btn no-rip', 'Remove');
        input.value = u; input.maxLength = 190; input.autocapitalize = 'none'; input.spellcheck = false;
        input.placeholder = p.k === 'whatsapp' ? 'Number with country code' : p.n + ' link or username';
        form.appendChild(input); form.appendChild(ok); if (u) form.appendChild(del);
        form.hidden = true;
        head.addEventListener('click', function () {
          var was = form.hidden;
          panel.querySelectorAll('.gx-form').forEach(function (f) { f.hidden = true; });
          form.hidden = !was; if (was) input.focus();
        });
        function save(value) {
          ok.disabled = del.disabled = true;
          done(change(p.k, value), 'Your links were updated.').then(function () { if (sheet.classList.contains('show')) socialSheet(); }, function () { ok.disabled = del.disabled = false; });
        }
        ok.addEventListener('click', function () {
          var url = parse(p, input.value);
          if (!url) return window.showToast('Something Went Wrong', 'Check the ' + p.n + ' link.', 'err');
          save(url);
        });
        del.addEventListener('click', function () { save(''); });
        item.appendChild(head); item.appendChild(form); panel.appendChild(item);
      });
    }
    function editSheet() {
      if (!loaded) return toast('Please wait');
      open('Edit profile');
      var input = mk('input'), ok = mk('button', 'gx-btn gx-main no-rip', 'Save name');
      input.value = name.textContent; input.maxLength = 60; input.placeholder = 'Your name';
      var f = mk('div', 'gx-form'); f.appendChild(input); f.appendChild(ok); panel.appendChild(f);
      ok.addEventListener('click', function () { done(window.GX_PROFILE.rename(input.value.trim()), 'Your name was updated.').then(close, function () {}); });
      var hide = mk('label', 'gx-line', '<span class="gx-t"><b>Hide my number</b></span><input type="checkbox">'), box2 = hide.lastChild;
      box2.checked = links.hide_no === '1';
      box2.addEventListener('change', function () { done(change('hide_no', box2.checked ? '1' : ''), 'Your profile was updated.').catch(function () { box2.checked = !box2.checked; }); });
      panel.appendChild(hide);
      function row(label, fn) { var b = mk('button', 'gx-line no-rip', '<span class="gx-t"><b>' + label + '</b></span>'); b.addEventListener('click', fn); panel.appendChild(b); }
      row('Change photo', function () { $('pfFile').click(); });
      if (window.__customAvatar) row('Use sign-in photo', function () { done(window.GX_PROFILE.resetPhoto(), 'Your photo was updated.').then(close, function () {}); });
      row('Share profile', share);
      var mail = mk('div', 'gx-mail'); mail.textContent = 'Signed in as ' + $('pfMail2').textContent; panel.appendChild(mail);
    }

    css.textContent +=
      '.gp-name{cursor:pointer}.gp-name::after{content:"\\270E";margin-left:8px;font-size:.7em;color:#8e8e93}'
      + '#pfView .gx-stack{justify-content:flex-start;margin:0 calc(var(--u) * 26);padding:2px;background:none}#pfView .gp-row{margin-bottom:calc(var(--u) * 30)}'
      + '.gx-ic{display:flex;flex:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;box-shadow:0 0 0 2px #000}.gx-ic svg{width:56%;height:56%;fill:currentColor}'
      + '.gx-stack .gx-ic+.gx-ic,.pv .gx-row .gx-ic+.gx-ic{margin-left:-10px}.gx-empty{background:#2c2c2e}.gx-more{margin-left:10px;font-size:14px;color:#8e8e93}'
      + '.gx-x,.gx-tiktok{border:1px solid #333}.gx-tiktok svg{filter:drop-shadow(-1.5px -1px 0 #25f4ee) drop-shadow(1.5px 1px 0 #fe2c55)}'
      + '.gx-messenger{background:radial-gradient(circle at 20% 100%,#09f,#a033ff 60%,#ff5280 90%)!important}.gx-instagram{background:radial-gradient(circle at 30% 107%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)!important}'
      + '.gx-facebook,.gx-telegram{background:#fff!important}.gx-facebook{color:#0866ff!important}.gx-telegram{color:#26a5e4!important}.gx-facebook svg,.gx-telegram svg{width:100%;height:100%}'
      + '.gx-snapchat svg{width:66%;height:66%;overflow:visible;fill:#fff;stroke:#000;stroke-width:1.3px}'
      + '.gx-wrap{position:fixed;inset:0;z-index:50;display:flex;align-items:flex-end;background:rgba(0,0,0,.6);visibility:hidden;opacity:0;transition:.25s}.gx-wrap.show{visibility:visible;opacity:1}'
      + '.gx-sheet{width:100%;max-width:480px;max-height:85%;overflow-y:auto;margin:0 auto;padding:0 18px 28px;border-radius:22px 22px 0 0;background:#141416;color:#fff;text-align:left;transform:translateY(40px);transition:transform .25s}.show .gx-sheet{transform:none}'
      + '.gx-head{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:16px 0 10px;background:#141416;font-size:18px}'
      + '.gx-wrap button{width:auto;margin:0;box-shadow:none;filter:none;font:inherit;cursor:pointer}'
      + '.gx-wrap .gx-line{display:flex;align-items:center;gap:14px;width:100%;padding:11px 0;border:0;background:none;color:#fff;text-align:left}'
      + '.gx-t{flex:1;min-width:0}.gx-t b{display:block;font-size:15px}.gx-t small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#8e8e93;font-size:13px}.gx-line i{font-style:normal;font-size:13px;color:#8e8e93}'
      + '.gx-line input{appearance:none;width:46px;height:28px;border-radius:14px;margin:0;background:radial-gradient(circle at 14px,#fff 11px,transparent 12px) #3a3a3c}.gx-line input:checked{background:radial-gradient(circle at 32px,#fff 11px,transparent 12px) #34c759}'
      + '.gx-form{display:flex;flex-wrap:wrap;gap:8px;padding:6px 0 12px}.gx-form[hidden]{display:none}.gx-form input{width:100%;padding:12px;border:1px solid #3a3a3c;border-radius:10px;background:#000;color:#fff;font:inherit;font-size:16px}'
      + '.gx-wrap .gx-btn{flex:none;padding:9px 16px;border:0;border-radius:10px;background:#2c2c2e;color:#fff}.gx-wrap .gx-main{flex:1;background:#fff;color:#000;font-weight:700}'
      + '.gx-mail{padding-top:14px;font-size:13px;color:#8e8e93;word-break:break-all}'
      + '.pv .gx-row{display:flex;margin:calc(var(--u) * 30) calc(var(--u) * 26)}.gx-row a{display:contents}';

""")
js = sub(js, "no.firstChild.textContent = !n ? '-' : hide ? n.charAt(0) + new Array(n.length).join('*') : n;", "no.firstChild.textContent = !n ? '-' : hide ? n.charAt(0) + new Array(n.length).join('*') : n;\n      paintStack();")
js = sub(js, "      if (open && !init.open) {", "      if (!open) close();\n      if (open && !init.open) { links = {}; loaded = false;")
# another person's links
js = sub(js, "mask = mk('span', 'gp-mask'); card.appendChild(mask);", "mask = mk('span', 'gp-mask'); card.appendChild(mask);\n      others = mk('div', 'gx-row'); card.appendChild(others);")
js = sub(js, "mine = '', mask = null;", "mine = '', mask = null, others = null;")
js = sub(js, "if (other && mask) mask.textContent = '';", "if (other && mask) { mask.textContent = ''; others.textContent = ''; }")
js = sub(js, "          if (other) {\n", """          if (other) {
            if (others) { others.textContent = ''; P.forEach(function (p) {
              if (!saved(l, p)) return;
              var link = mk('a'); link.href = saved(l, p); link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-label', p.n);
              link.appendChild(logo(p)); others.appendChild(link);
            }); }
""")
wr('profile.js', js)

c = rd('config.js')
wr('config.js', c[:c.index('/* Social links (see social.js). */')].rstrip() + '\n')
os.remove('social.js')

s = rd('style.css')
s = re.sub(r'(?m)^\.pf-(top|back|head|body|av|name|mail|pen|card|row|k|avbtn|cam|link|in|save|v|num|em|prov|chk)\b[^{}\n]*\{[^{}\n]*\}\n', '', s)
s = re.sub(r'(?m)^\.pf-page:not\(\.editing\)[^{}\n]*\{[^{}\n]*\}\n', '', s)
wr('style.css', s)
