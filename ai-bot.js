/* AI chatbot on the home page. Answers come from Google Gemini through the Supabase Edge Function "gemini-chat"
   (the Gemini key stays on the server). Loaded by bg-video.js.
   Icons under each message: copy, listen, try again. Bin at the top clears the whole talk.
   The talk is kept on this device until log out. */
(function () {
  'use strict';
  var home = document.getElementById('success');
  if (!home || document.getElementById('aiFab')) return;

  var css = document.createElement('style');
  css.textContent = '#aiFab{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:3400;display:none;width:62px;height:62px;padding:0;border-radius:50%;background:#000;color:#fff;border:1px solid #555}'
    + 'body.in-app:has(#success:not(.hidden)):not(.ch-open):not(.on-search):not(.sp-open):not(.pf-open) #aiFab{display:flex;align-items:center;justify-content:center}'
    + '#aiFab svg{width:100%;height:100%}#aiFab path{fill:#fff;transform-box:fill-box;transform-origin:center;animation:aiFloat 1.8s ease-in-out infinite}'
    + '#aiFab path+path{animation-delay:.35s}@keyframes aiFloat{50%{translate:0 -4px}}'
    + '#aiPage{position:fixed;left:0;right:0;top:0;height:100%;z-index:4250;display:none;flex-direction:column;background:#000;color:#fff}'
    + '#aiPage.on{display:flex}'
    + '.ai-top{display:flex;align-items:center;gap:12px;padding:22px 14px 12px;border-bottom:1px solid #222;font-size:17px;font-weight:700}.ai-top span{flex:1;text-align:left}'
    + '#aiPage button{display:flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;padding:0;border-radius:50%;background:#000;color:#fff;border:1px solid #333;font-size:19px}'
    + '#aiPage button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '#aiPage .ai-top button.sure{width:auto;padding:0 14px;border-radius:99px;font-size:14px;color:#ff5a5a}'
    + '.ai-list{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:14px;text-align:left}'
    + '.ai-m{max-width:92%;flex:none;font-size:16px;line-height:1.6;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text}'
    + '.ai-m.me{align-self:flex-end;max-width:80%;padding:8px 14px;border:1px solid #666;border-radius:20px}'
    + '.ai-m span{animation:aiIn .6s ease-out both}@keyframes aiIn{from{opacity:0}}'
    + '.ai-dots span{display:inline-block;width:7px;height:7px;margin-right:5px;border-radius:50%;background:#fff;animation:aiDot 1s ease-in-out infinite}'
    + '.ai-dots span:nth-child(2){animation-delay:.15s}.ai-dots span:nth-child(3){animation-delay:.3s}@keyframes aiDot{0%,100%{opacity:.2}50%{opacity:1}}'
    + '.ai-acts{display:flex;gap:2px;flex:none;margin-top:-10px}.ai-acts.me{align-self:flex-end}'
    + '#aiPage .ai-acts button{width:34px;height:34px;border:0;color:#999}#aiPage .ai-acts button svg{width:17px;height:17px}'
    + '#aiPage .ai-acts button.on{color:#fff;background:#222}'
    + '.ai-tips{display:flex;flex-wrap:wrap;gap:8px;flex:none}#aiPage .ai-tips button{width:auto;height:32px;padding:0 12px;border-radius:99px;font-size:13px;color:#bbb}'
    + '.ai-note{text-align:center;font-size:11px;color:#777}'
    + '.ai-bar{display:flex;align-items:flex-end;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px))}'
    + '#aiPage textarea{flex:1;min-width:0;height:46px;max-height:132px;padding:11px 16px;border:1px solid #444;border-radius:23px;background:#000;outline:0;resize:none;color:#fff;font:inherit;font-size:16px;line-height:22px}';
  document.head.appendChild(css);

  function svg(body) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + body + '</svg>'; }
  var I = {
    copy: svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
    done: svg('<path d="M4 12l5 5L20 6"/>'),
    listen: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'),
    stop: svg('<rect x="7" y="7" width="10" height="10" rx="1"/>'),
    again: svg('<path d="M20 11a8 8 0 1 0-2.3 6"/><path d="M20 4v7h-7"/>'),
    bin: svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>'),
    send: svg('<path d="M4 12l16-8-6 16-2.5-6.5z"/>'),
    back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>')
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

  var KEY = 'gx_ai_talk', talk = [], busy = false, session = 0, speaking = null;
  try { talk = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(talk)) talk = []; } catch (e) { talk = []; }
  function save() { talk = talk.slice(-40); try { localStorage.setItem(KEY, JSON.stringify(talk)); } catch (e) {} }

  var fab = btn(STARS, 'AI chat'); fab.id = 'aiFab';
  var page = el('div'); page.id = 'aiPage';
  var top = el('div', 'ai-top'), back = btn(I.back, 'Back'), bin = btn(I.bin, 'Clear all');
  top.appendChild(back); top.appendChild(el('span', '', 'Galaxy AI')); top.appendChild(bin);
  var list = el('div', 'ai-list');
  var bar = el('div', 'ai-bar'), input = el('textarea'), send = btn(I.send, 'Send');
  input.rows = 1; input.maxLength = 3000; input.placeholder = 'Ask Galaxy AI';
  bar.appendChild(input); bar.appendChild(send);
  page.appendChild(top); page.appendChild(list); page.appendChild(el('div', 'ai-note', 'AI can make mistakes. Do not share private information.')); page.appendChild(bar);
  document.body.appendChild(fab); document.body.appendChild(page);

  function down() { list.scrollTop = list.scrollHeight; }
  function add(cls, text) { var m = el('div', 'ai-m ' + cls, text); list.appendChild(m); down(); return m; }

  /* ---- listen: the phone reads the text aloud ---- */
  function quiet() {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (speaking) { speaking.innerHTML = I.listen; speaking.classList.remove('on'); speaking = null; }
  }
  function listen(text, b) {
    var same = speaking === b;
    quiet();
    if (same) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = /[\u0980-\u09FF]/.test(text) ? 'bn-BD' : 'en-US';
    u.onend = u.onerror = function () { if (speaking === b) quiet(); };
    speaking = b; b.innerHTML = I.stop; b.classList.add('on');
    speechSynthesis.speak(u);
  }
  function copy(text, b) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(function () { b.innerHTML = I.done; setTimeout(function () { b.innerHTML = I.copy; }, 1200); }).catch(function () {});
  }
  /* the icons under one message */
  function acts(who, text, last) {
    var row = el('div', 'ai-acts' + (who === 'User' ? ' me' : ''));
    if (text) {
      var c = btn(I.copy, 'Copy', function () { copy(text, c); }); row.appendChild(c);
      if (window.speechSynthesis) { var s = btn(I.listen, 'Listen', function () { listen(text, s); }); row.appendChild(s); }
    }
    if (last) row.appendChild(btn(I.again, 'Try again', retry));
    list.appendChild(row);
  }
  function draw() {
    quiet();
    list.textContent = '';
    talk.forEach(function (t, i) {
      add(t.who === 'User' ? 'me' : '', t.text);
      acts(t.who, t.text, !busy && t.who === 'Assistant' && i === talk.length - 1);
    });
    if (!talk.length) {
      add('', 'Hello! How can I help you?');
      var tips = el('div', 'ai-tips');
      ['Write a message to a friend', 'Translate into English', 'Give me an idea', 'Explain something simply'].forEach(function (s) {
        tips.appendChild(btn(s, s, function () { input.value = s + ': '; fit_(); input.focus(); }));
      });
      list.appendChild(tips);
    } else if (!busy && talk[talk.length - 1].who === 'User') acts('Assistant', '', true);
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
      else { setBusy(false); draw(); }
    })();
  }
  /* the function takes one text, so the last turns of the talk are sent along with the question */
  function prompt_() {
    var lines = talk.slice(-10).map(function (t) { return t.who + ': ' + t.text; }).join('\n');
    return 'You are Galaxy AI, a friendly assistant inside a chat app. Answer in the language of the user, in plain text without Markdown.\n\n'
      + lines.slice(-7000) + '\nAssistant:';
  }
  async function answer() {
    var mine = ++session;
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
      talk.push({ who: 'Assistant', text: text }); save();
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
  function fit_() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 2, 132) + 'px'; }

  /* clear everything: the first tap asks, the second tap clears */
  var sureTimer = 0;
  function calmBin() { clearTimeout(sureTimer); bin.classList.remove('sure'); bin.innerHTML = I.bin; }
  bin.addEventListener('click', function () {
    if (!bin.classList.contains('sure')) {
      bin.classList.add('sure'); bin.textContent = 'Clear all?';
      sureTimer = setTimeout(calmBin, 3000);
      return;
    }
    calmBin(); session++; setBusy(false); talk = []; save(); draw();
  });

  function close(fromPop) {
    if (!page.classList.contains('on')) return;
    page.classList.remove('on'); input.blur(); quiet(); calmBin();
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
    session++; setBusy(false); quiet(); talk = []; try { localStorage.removeItem(KEY); } catch (e) {}
    list.textContent = ''; input.value = ''; page.classList.remove('on');
  });
})();
