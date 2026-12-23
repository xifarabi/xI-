import glob, io, re

def read(f):
    return io.open(f, encoding='utf-8', newline='').read()

def write(f, s):
    io.open(f, 'w', encoding='utf-8', newline='').write(s)

def sub(s, old, new='', count=1):
    n = s.count(old)
    assert n == count, (old, n)
    return s.replace(old, new)

def cut(s, start, end, new=''):
    assert s.count(start) == 1, (start, s.count(start))
    assert s.count(end) == 1, (end, s.count(end))
    a, b = s.index(start), s.index(end)
    assert a < b, (start, end)
    return s[:a] + new + s[b:]

def drop_line(s, marker):
    lines = s.split('\n')
    hit = [i for i, l in enumerate(lines) if marker in l]
    assert len(hit) == 1, (marker, len(hit))
    del lines[hit[0]]
    return '\n'.join(lines)

# config.js
s = read('config.js')
s = cut(s, '/* Social links are turned off', '/* Runs before the video loads')
write('config.js', s)

# index.html
s = read('index.html')
s = drop_line(s, '<div class="pf-h">Social links</div>')
s = drop_line(s, 'id="pfSoc"')
write('index.html', s)

# app.js
s = read('app.js')
s = cut(s, '  function pfRefreshView() {', '  function setEdit(on, revert) {')
s = drop_line(s, 'socLinks = socPick(socOrigLinks); slIn.value')
s = sub(s, "    pfRefreshView();\n  }\n  $('pfPen').addEventListener", "  }\n  $('pfPen').addEventListener")
s = sub(s, '    loadSocials();\n', '    loadHide();\n')
s = cut(s, '  /* ----- social links: paste any link', '  function nameChanged() {')
hide = r'''  function hideChanged() { return $('pfHide').checked !== ($('pfHide').dataset.orig === '1'); }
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
'''
s = cut(s, '  function socChanged() {', "  $('pfAvBtn').addEventListener", hide)
write('app.js', s)

# profile.js
s = read('profile.js')
s = sub(s, 'name, number and social buttons.', 'name and number.')
s = drop_line(s, "+ '.gp-socs{display:flex")
s = drop_line(s, "+ '.pv.gp .pv-soc{")
s = drop_line(s, "var socs = mk('div', 'gp-socs');")
s = sub(s, 'av, row, socs]', 'av, row]')
s = cut(s, '    function paint() {', "    menu.addEventListener('click'")
s = drop_line(s, 'window.GX_SOC.entries(links).forEach(function (e) { lines.push')
s = sub(s, 'loaded = true; paint();', 'loaded = true; sync();', 3)
s = cut(s, '    /* opening a social link', "    /* Another person's profile: the same design")
s = drop_line(s, "card.querySelectorAll('.pv-soc a[href]')")
s = drop_line(s, "slideOnVisit(card.querySelector('.pv-soc'), card);")
s = drop_line(s, "card.style.transform = ''; }).observe(pv")
s = sub(s, 'paint(); sync();', 'sync();')
write('profile.js', s)

# chat.js
s = read('chat.js')
s = sub(s, ", pvSoc = el('div', 'pv-soc')")
s = sub(s, ' pvCard.appendChild(pvSoc);')
s = sub(s, "pvSoc.textContent = ''; ")
s = drop_line(s, 'if (window.__socRow) window.__socRow(pvSoc, l);')
write('chat.js', s)

# style.css
s = read('style.css')
keep = '.pv-card { width: min(360px, 100%); }\n.pv-card span.pv-no { margin-bottom: 18px; }\n\n\n'
s = cut(s, '/* ===== Social links ===== */', '/* ===== Home: messages + saved ===== */', keep)
s = drop_line(s, '.pf-soc[hidden] {')
s = drop_line(s, '.pf-soc:not([hidden]) ~ .pf-soc')
write('style.css', s)

# texts.js
s = read('texts.js')
for t in ['Social links', 'Profile link or username', 'm.me link or username', 'Number with country code', 'Check the {x} link.']:
    s = drop_line(s, "['%s']," % t)
s = sub(s, 'Check your internet and the links, then try again.', 'Check your internet and try again.')
write('texts.js', s)

# report anything that still mentions the feature
pat = re.compile(r'GX_SOC|__socRow|pfSoc|pv-soc|gp-soc|gp-sn|socLinks|socEntries|slideOnVisit|pf-soc|pf-h\b|[Ss]ocial')
left = []
for f in sorted(glob.glob('*.js') + glob.glob('*.html') + glob.glob('*.css')):
    for i, line in enumerate(read(f).split('\n'), 1):
        if pat.search(re.sub(r'goyame_socials_(get|set)', '', line)):
            left.append('%s:%d %s' % (f, i, line.strip()[:90]))
write('/tmp/left.txt', 'Leftover references:\n' + ('\n'.join(left) or 'none'))
