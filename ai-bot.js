/* AI chatbot on the home page. Answers come from Google Gemini through the Supabase Edge Function "gemini-chat"
   (the Gemini key stays on the server). Loaded by bg-video.js.
   Three-dot menu: new chat, older chats, search, copy, share, text size, read aloud, delete.
   Chats are kept on this device until log out. */
(function () {
  'use strict';
  var home = document.getElementById('success');
  if (!home || document.getElementById('aiFab')) return;

  var css = document.createElement('style');
  css.textContent = '#aiFab{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:3400;display:none;width:62px;height:62px;padding:0;border-radius:50%;background:#000;color:#fff;border:1px solid #555;transition:transform .15s}'
    + '#aiFab:active{transform:scale(.88)}'
    + 'body.in-app:has(#success:not(.hidden)):not(.ch-open):not(.on-search):not(.sp-open):not(.pf-open) #aiFab{display:flex;align-items:center;justify-content:center}'
    + '#aiFab svg{width:100%;height:100%}#aiFab path{fill:#fff;transform-box:fill-box;transform-origin:center;animation:aiFloat 1.8s ease-in-out infinite}'
    + '#aiFab path+path{animation-delay:.35s}@keyframes aiFloat{50%{translate:0 -4px}}'
    + '#aiPage{position:fixed;left:0;right:0;top:0;height:100%;z-index:4250;display:none;flex-direction:column;background:#212121;color:#ececec}'
    + '#aiPage.on{display:flex;animation:aiUp .25s ease-out}@keyframes aiUp{from{opacity:0;translate:0 24px}}'
    + '#aiPage [hidden]{display:none!important}'
    + '#aiPage button{display:flex;align-items:center;justify-content:center;width:40px;height:40px;flex:none;margin:0;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;filter:none;color:inherit;font:inherit;transition:transform .15s,background-color .2s}'
    + '#aiPage button:active{transform:scale(.82);background:#444}'
    + '#aiPage button svg{width:21px;height:21px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
    + '.ai-top{display:flex;align-items:center;gap:8px;padding:18px 10px 8px;font-size:18px;font-weight:700}.ai-top span{flex:1;text-align:left}'
    + '#aiPage .ai-find{flex:none;margin:0 12px 6px;padding:9px 16px;border:0;border-radius:20px;outline:0;background:#303030;color:inherit;font:inherit;font-size:16px}'
    + '#aiPage .ai-menu{position:absolute;top:64px;right:10px;z-index:2;width:240px;max-height:70%;overflow-y:auto;padding:6px;border-radius:16px;background:#303030;box-shadow:0 8px 30px rgba(0,0,0,.55);animation:aiPop .18s ease-out;transform-origin:top right}'
    + '@keyframes aiPop{from{opacity:0;scale:.85}}'
    + '#aiPage .ai-menu button{width:100%;height:44px;justify-content:flex-start;gap:12px;padding:0 12px;border-radius:10px;font-size:15px;white-space:nowrap;overflow:hidden}'
    + '.ai-list{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:14px;text-align:left}'
    + '.ai-list.big{font-size:20px}'
    + '.ai-m{max-width:94%;flex:none;line-height:1.6;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text}'
    + '.ai-m.me{align-self:flex-end;max-width:80%;padding:9px 16px;border-radius:22px;background:#303030}'
    + '.ai-m span{animation:aiIn .6s ease-out both}@keyframes aiIn{from{opacity:0}}'
    + '.ai-dots span{display:inline-block;width:7px;height:7px;margin-right:5px;border-radius:50%;background:#fff;animation:aiDot 1s ease-in-out infinite}'
    + '.ai-dots span:nth-child(2){animation-delay:.15s}.ai-dots span:nth-child(3){animation-delay:.3s}@keyframes aiDot{0%,100%{opacity:.2}50%{opacity:1}}'
    + '.ai-acts{display:flex;flex:none;margin-top:-10px;color:#b4b4b4}.ai-acts.me{align-self:flex-end}'
    + '#aiPage .ai-acts button{width:34px;height:34px}#aiPage .ai-acts button svg{width:17px;height:17px}'
    + '#aiPage .ai-acts button.on{color:#fff;background:#444;animation:aiBounce .35s ease}@keyframes aiBounce{50%{scale:1.3}}'
    + '.ai-note{text-align:center;font-size:11px;color:#8a8a8a}'
    + '.ai-bar{display:flex;align-items:flex-end;gap:8px;margin:8px 12px calc(12px + env(safe-area-inset-bottom,0px));padding:6px;border-radius:28px;background:#303030}'
    + '#aiPage textarea{flex:1;min-width:0;height:40px;max-height:132px;padding:9px 12px;border:0;outline:0;background:none;resize:none;color:inherit;font:inherit;font-size:16px;line-height:22px}'
    + '#aiPage .ai-bar button{background:#fff;color:#000}';
  document.head.appendChild(css);

  function svg(body) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + body + '</svg>'; }
  var I = {
    back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
    dots: svg('<path d="M12 5h.01M12 12h.01M12 19h.01" style="stroke-width:3"/>'),
    fresh: svg('<path d="M12 4H5v15h15v-7M9 15l1-4 8-8 3 3-8 8z"/>'),
    old: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    find: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
    copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>'),
    share: svg('<path d="M12 15V4M7 8l5-5 5 5M5 13v7h14v-7"/>'),
    size: svg('<path d="M3 18 8 6l5 12M5 14h6M15 18l3-7 3 7M16 16h4"/>'),
    speak: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>'),
    mute: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'),
    bin: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    bins: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
    yes: svg('<path d="M4 12l5 5L20 6"/>'),
    no: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    like: svg('<path d="M7 11v9H4v-9zM7 11l4-8c3 0 3 3 2 6h6c1 0 2 1 1.5 2.500L19 19c-.3.7-1 1-2 1H7"/>'),
    dislike: svg('<path d="M17 13V4h3v9zM17 13l-4 8c-3 0-3-3-2-6H5c-1 0-2-1-1.500-2.500L5 5c.3-.7 1-1 2-1h10"/>'),
    again: svg('<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>'),
    send: svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    stop: svg('<rect x="7" y="7" width="10" height="10" rx="1"/>')
  };
  /* two four-pointed stars: the big one above, the small one below */
  var STARS = '<svg viewBox="0 0 64 64" aria-hidden="true">'
    + '<path d="M28 10C30.9 23.1 30.9 23.1 44 26C30.9 28.9 30.9 28.9 28 42C25.1 28.9 25.1 28.9 12 26C25.1 23.1 25.1 23.1 28 10Z"/>'
    + '<path d="M45 38C46.3 43.7 46.3 43.7 52 45C46.3 46.3 46.3 46.3 45 52C43.7 46.3 43.7 46.3 38 45C43.7 43.7 43.7 43.7 45 38Z"/></svg>';

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(icon, label, fn) {
    var b = el('button'); b.type = 'button'; b.innerHTML = icon; b.title = label; b.setAttribute('aria-label', label);
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function read(key, other) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? other : v; } catch (e) { return other; } }
  function keep(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  /* every chat is a list of turns: { who: 'User' or 'Assistant', text } */
  var KEY = 'gx_ai_chats', chats = read(KEY, []), busy = false, session = 0, speaking = null;
  if (!Array.isArray(chats)) chats = [];
  if (!chats.length) chats = [read('gx_ai_talk', [])];
  if (!Array.isArray(chats[chats.length - 1])) chats = [[]];
  var talk = chats[chats.length - 1], big = read('gx_ai_big', false), auto = read('gx_ai_auto', false);
  function save() { if (talk.length > 40) talk.splice(0, talk.length - 40); chats = chats.slice(-15); keep(KEY, chats); try { localStorage.removeItem('gx_ai_talk'); } catch (e) {} }

  var fab = btn(STARS, 'AI chat'); fab.id = 'aiFab';
  var page = el('div'); page.id = 'aiPage';
  var top = el('div', 'ai-top'), back = btn(I.back, 'Back'), dots = btn(I.dots, 'Menu');
  top.appendChild(back); top.appendChild(el('span', '', 'Galaxy AI')); top.appendChild(dots);
  var find = el('input', 'ai-find'); find.type = 'search'; find.placeholder = 'Search in this chat'; find.hidden = true;
  var menu = el('div', 'ai-menu'); menu.hidden = true;
  var list = el('div', 'ai-list' + (big ? ' big' : ''));
  var bar = el('div', 'ai-bar'), input = el('textarea'), send = btn(I.send, 'Send');
  input.rows = 1; input.maxLength = 3000; input.placeholder = 'Ask Galaxy AI';
  bar.appendChild(input); bar.appendChild(send);
  [top, find, list, el('div', 'ai-note', 'AI can make mistakes. Do not share private information.'), bar, menu].forEach(function (n) { page.appendChild(n); });
  document.body.appendChild(fab); document.body.appendChild(page);

  function down() { list.scrollTop = list.scrollHeight; }
  function add(cls, text) { var m = el('div', 'ai-m ' + cls, text); list.appendChild(m); down(); return m; }

  /* ---- listen: the phone reads the text aloud ---- */
  function quiet() {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (speaking) { speaking.classList.remove('on'); speaking = null; }
  }
  function listen(text, b) {
    if (!window.speechSynthesis) return;
    var same = b && speaking === b;
    quiet();
    if (same) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = /[\u0980-\u09FF]/.test(text) ? 'bn-BD' : 'en-US';
    u.onend = u.onerror = function () { if (b && speaking === b) quiet(); };
    if (b) { speaking = b; b.classList.add('on'); }
    speechSynthesis.speak(u);
  }
  function copy(text, b) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(function () {
      if (!b) return;
      b.innerHTML = I.yes; setTimeout(function () { b.innerHTML = I.copy; }, 1200);
    }).catch(function () {});
  }
  /* the icons under one message */
  function acts(t, last) {
    var row = el('div', 'ai-acts' + (t.who === 'User' ? ' me' : ''));
    if (t.text) {
      var c = btn(I.copy, 'Copy', function () { copy(t.text, c); }); row.appendChild(c);
      if (t.who === 'Assistant') {
        var up = btn(I.like, 'Like'), no = btn(I.dislike, 'Dislike');
        var mark = function (v) { t.mark = t.mark === v ? 0 : v; up.classList.toggle('on', t.mark === 1); no.classList.toggle('on', t.mark === -1); save(); };
        up.classList.toggle('on', t.mark === 1); no.classList.toggle('on', t.mark === -1);
        up.addEventListener('click', function () { mark(1); }); no.addEventListener('click', function () { mark(-1); });
        row.appendChild(up); row.appendChild(no);
      }
      var s = btn(I.speak, 'Listen', function () { listen(t.text, s); }); row.appendChild(s);
    }
    if (last) row.appendChild(btn(I.again, 'Try again', retry));
    list.appendChild(row);
  }
  function draw() {
    quiet();
    list.textContent = '';
    var q = find.hidden ? '' : find.value.trim().toLowerCase();
    talk.forEach(function (t, i) {
      if (q && t.text.toLowerCase().indexOf(q) < 0) return;
      add(t.who === 'User' ? 'me' : '', t.text);
      acts(t, !busy && t.who === 'Assistant' && i === talk.length - 1);
    });
    if (!talk.length) add('', 'Hello! How can I help you?');
    else if (!busy && !q && talk[talk.length - 1].who === 'User') acts({ who: 'Assistant', text: '' }, true);
    down();
  }
  function setBusy(on) { busy = on; send.innerHTML = on ? I.stop : I.send; send.setAttribute('aria-label', on ? 'Stop' : 'Send'); }

  /* a few words at a time, like the chat messages */
  function reveal(node, text, mine) {
    var words = text.match(/\s*\S+\s*/g) || [text], i = 0, size = Math.max(3, Math.ceil(words.length / 30));
    node.textContent = ''; node.className = 'ai-m';
    (function step() {
      if (mine !== session) return;
      var near = list.scrollHeight - list.scrollTop - list.clientHeight < 90;
      node.appendChild(el('span', '', words.slice(i, i + size).join('')));
      i += size;
      if (near) down();
      if (i < words.length) setTimeout(step, 200);
      else { setBusy(false); draw(); if (auto && page.classList.contains('on')) listen(text); }
    })();
  }
  /* the function takes one text, so the last turns of the talk are sent along with the question */
  function prompt_() {
    var lines = talk.slice(-10).map(function (t) { return t.who + ': ' + t.text; }).join('\n');
    return 'You are Galaxy AI, a friendly assistant inside a chat app. Answer in the language of the user, in plain text without Markdown.\n\n'
      + lines.slice(-7000) + '\nAssistant:';
  }
  async function answer() {
    var mine = ++session, chat = talk;
    find.hidden = true;
    setBusy(true); draw();
    var wait = add('ai-dots', '');
    for (var i = 0; i < 3; i++) wait.appendChild(el('span'));
    down();
    try {
      var c = await window.GOYAME_CLIENT();
      var r = await c.functions.invoke('gemini-chat', { body: { message: prompt_() } });
      if (r.error) {
        var detail = '';
        try { detail = (await r.error.context.json()).error || ''; } catch (e) {}
        throw new Error(detail || r.error.message);
      }
      var text = String((r.data && r.data.reply) || '').replace(/\*\*/g, '').trim();
      if (!text) throw new Error('Empty answer');
      if (mine !== session) return;
      chat.push({ who: 'Assistant', text: text }); save();
      reveal(wait, text, mine);
    } catch (e) {
      if (mine !== session) return;
      setBusy(false); draw();
      add('', 'Sorry, the AI could not answer. ' + String((e && e.message) || ''));
    }
  }
  function ask() {
    var text = input.value.trim();
    if (!text || busy) return;
    input.value = ''; input.style.height = '';
    talk.push({ who: 'User', text: text }); save();
    answer();
  }
  function retry() {
    if (busy) return;
    if (talk.length && talk[talk.length - 1].who === 'Assistant') { talk.pop(); save(); }
    if (talk.length) answer(); else draw();
  }
  function stop() { session++; setBusy(false); draw(); }
  function fit_() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 132) + 'px'; }

  /* ---- the three-dot menu ---- */
  function show(items) {
    menu.textContent = '';
    items.forEach(function (it) {
      var b = btn(it[0], it[1], function () { menu.hidden = true; it[2](); });
      b.appendChild(el('span', '', it[1]));
      menu.appendChild(b);
    });
    /* restart the pop animation */
    menu.hidden = true; void menu.offsetWidth; menu.hidden = false;
  }
  function open_(chat) {
    stop();
    chats = chats.filter(function (c) { return c !== chat && c.length; });
    chats.push(chat); talk = chat; find.hidden = true; save(); draw();
  }
  function whole() { return talk.map(function (t) { return (t.who === 'User' ? 'Me: ' : 'AI: ') + t.text; }).join('\n\n'); }
  function olds() {
    show(chats.filter(function (c) { return c.length; }).reverse().map(function (c) {
      return [c === talk ? I.yes : I.old, c[0].text.slice(0, 24), function () { open_(c); }];
    }).concat([[I.no, 'Close', function () {}]]));
  }
  function sure(label, fn) { show([[I.yes, label, fn], [I.no, 'Cancel', function () {}]]); }
  function main() {
    show([
      [I.fresh, 'New chat', function () { open_([]); }],
      [I.old, 'Older chats', olds],
      [I.find, 'Search', function () { find.hidden = false; find.value = ''; draw(); find.focus(); }],
      [I.copy, 'Copy chat', function () { copy(whole()); }],
      [I.share, 'Share chat', function () { if (navigator.share) navigator.share({ text: whole() }).catch(function () {}); else copy(whole()); }],
      [I.size, big ? 'Smaller text' : 'Bigger text', function () { big = !big; keep('gx_ai_big', big); list.classList.toggle('big', big); }],
      [auto ? I.speak : I.mute, auto ? 'Read aloud: on' : 'Read aloud: off', function () { auto = !auto; keep('gx_ai_auto', auto); if (!auto) quiet(); }],
      [I.bin, 'Delete this chat', function () { sure('Yes, delete', function () { stop(); chats = chats.filter(function (c) { return c !== talk; }); open_([]); }); }],
      [I.bins, 'Delete all chats', function () { sure('Yes, delete all', function () { stop(); chats = []; open_([]); }); }]
    ]);
  }
  dots.addEventListener('click', function () { if (menu.hidden) main(); else menu.hidden = true; });
  list.addEventListener('click', function () { menu.hidden = true; });
  find.addEventListener('input', draw);

  function close(fromPop) {
    if (!page.classList.contains('on')) return;
    page.classList.remove('on'); input.blur(); quiet(); menu.hidden = true; find.hidden = true;
    if (!fromPop && history.state && history.state.gai) history.back();
  }
  fab.addEventListener('click', function () {
    page.classList.add('on');
    if (!busy) draw();
    try { history.pushState({ gai: 1 }, ''); } catch (e) {}
  });
  back.addEventListener('click', function () { close(false); });
  window.addEventListener('popstate', function () { close(true); });
  send.addEventListener('mousedown', function (e) { e.preventDefault(); });
  send.addEventListener('click', function () { if (busy) stop(); else ask(); });
  input.addEventListener('input', fit_);
  if (window.visualViewport) {
    var fit = function () { page.style.height = visualViewport.height + 'px'; page.style.top = visualViewport.offsetTop + 'px'; };
    visualViewport.addEventListener('resize', fit);
    visualViewport.addEventListener('scroll', fit);
  }
  window.addEventListener('galaxy:logout', function () {
    session++; setBusy(false); quiet(); talk = []; chats = [talk];
    try { localStorage.removeItem(KEY); localStorage.removeItem('gx_ai_talk'); } catch (e) {}
    list.textContent = ''; input.value = ''; menu.hidden = true; page.classList.remove('on');
  });
})();
