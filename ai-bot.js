/* AI chatbot on the home page. Answers come from Google Gemini through the Supabase Edge Function "gemini-chat"
   (the Gemini key stays on the server). Loaded by bg-video.js.
   New chat, suggestions, thinking dots, stop, copy, try again, voice typing, talk kept on this device until log out. */
(function () {
  'use strict';
  var home = document.getElementById('success');
  if (!home || document.getElementById('aiFab')) return;

  var css = document.createElement('style');
  css.textContent = '#aiFab{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:3400;display:none;width:58px;height:58px;padding:0;border-radius:50%;background:#000;color:#fff;border:1px solid #666;font-size:17px}'
    + 'body.in-app:has(#success:not(.hidden)):not(.ch-open):not(.on-search):not(.sp-open):not(.pf-open) #aiFab{display:block}'
    + '#aiPage{position:fixed;left:0;right:0;top:0;height:100%;z-index:4250;display:none;flex-direction:column;background:#000;color:#fff}'
    + '#aiPage.on{display:flex}'
    + '.ai-top{display:flex;align-items:center;gap:12px;padding:22px 14px 12px;border-bottom:1px solid #222;font-size:17px;font-weight:700}.ai-top span{flex:1;text-align:left}'
    + '#aiPage button{width:44px;height:44px;flex:none;padding:0;border-radius:50%;background:#000;color:#fff;border:1px solid #333;font-size:19px}'
    + '.ai-list{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:14px;text-align:left}'
    + '.ai-m{max-width:92%;flex:none;font-size:16px;line-height:1.6;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text}'
    + '.ai-m.me{align-self:flex-end;max-width:80%;padding:8px 14px;border:1px solid #666;border-radius:20px}'
    + '.ai-m span{animation:aiIn .6s ease-out both}@keyframes aiIn{from{opacity:0}}'
    + '.ai-dots span{display:inline-block;width:7px;height:7px;margin-right:5px;border-radius:50%;background:#fff;animation:aiDot 1s ease-in-out infinite}'
    + '.ai-dots span:nth-child(2){animation-delay:.15s}.ai-dots span:nth-child(3){animation-delay:.3s}@keyframes aiDot{0%,100%{opacity:.2}50%{opacity:1}}'
    + '.ai-acts,.ai-tips{display:flex;flex-wrap:wrap;gap:8px;flex:none;margin-top:-6px}'
    + '#aiPage .ai-acts button,#aiPage .ai-tips button{width:auto;height:32px;padding:0 12px;border-radius:99px;font-size:13px;color:#bbb}'
    + '.ai-tips{margin-top:0}'
    + '.ai-note{text-align:center;font-size:11px;color:#777}'
    + '.ai-bar{display:flex;align-items:flex-end;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px))}'
    + '#aiPage textarea{flex:1;min-width:0;height:46px;max-height:132px;padding:11px 16px;border:1px solid #444;border-radius:23px;background:#000;outline:0;resize:none;color:#fff;font:inherit;font-size:16px;line-height:22px}';
  document.head.appendChild(css);

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, label, fn) { var b = el('button', cls, text); b.type = 'button'; b.setAttribute('aria-label', label); if (fn) b.addEventListener('click', fn); return b; }

  var KEY = 'gx_ai_talk', talk = [], busy = false, session = 0;
  try { talk = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(talk)) talk = []; } catch (e) { talk = []; }
  function save() { talk = talk.slice(-40); try { localStorage.setItem(KEY, JSON.stringify(talk)); } catch (e) {} }

  var fab = btn('', 'AI', 'AI chat'); fab.id = 'aiFab';
  var page = el('div'); page.id = 'aiPage';
  var top = el('div', 'ai-top'), back = btn('', '←', 'Back'), fresh = btn('', '+', 'New chat');
  top.appendChild(back); top.appendChild(el('span', '', 'Galaxy AI')); top.appendChild(fresh);
  var list = el('div', 'ai-list');
  var bar = el('div', 'ai-bar'), input = el('textarea'), mic = btn('', '🎤', 'Voice typing'), send = btn('', '➤', 'Send');
  input.rows = 1; input.maxLength = 3000; input.placeholder = 'Ask Galaxy AI';
  bar.appendChild(input); bar.appendChild(mic); bar.appendChild(send);
  page.appendChild(top); page.appendChild(list); page.appendChild(el('div', 'ai-note', 'AI can make mistakes. Do not share private information.')); page.appendChild(bar);
  document.body.appendChild(fab); document.body.appendChild(page);

  function down() { list.scrollTop = list.scrollHeight; }
  function add(cls, text) { var m = el('div', 'ai-m ' + cls, text); list.appendChild(m); down(); return m; }
  function copy(text, b) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1200); }).catch(function () {});
  }
  function clearActs() { list.querySelectorAll('.ai-acts,.ai-tips').forEach(function (n) { n.remove(); }); }
  /* Copy under the last answer, and Try again */
  function acts(text) {
    clearActs();
    var row = el('div', 'ai-acts');
    if (text) { var c = btn('', 'Copy', 'Copy', function () { copy(text, c); }); row.appendChild(c); }
    row.appendChild(btn('', 'Try again', 'Try again', retry));
    list.appendChild(row); down();
  }
  function draw() {
    list.textContent = '';
    talk.forEach(function (t) { add(t.who === 'User' ? 'me' : '', t.text); });
    if (!talk.length) {
      add('', 'Hello! How can I help you?');
      var tips = el('div', 'ai-tips');
      ['Write a message to a friend', 'Translate into English', 'Give me an idea', 'Explain something simply'].forEach(function (s) {
        tips.appendChild(btn('', s, s, function () { input.value = s + ': '; fit_(); input.focus(); }));
      });
      list.appendChild(tips);
    } else if (talk[talk.length - 1].who === 'Assistant') acts(talk[talk.length - 1].text);
    else acts('');
  }
  function setBusy(on) { busy = on; send.textContent = on ? '■' : '➤'; send.setAttribute('aria-label', on ? 'Stop' : 'Send'); }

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
      else { setBusy(false); acts(text); }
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
    setBusy(true); clearActs();
    var wait = add('ai-dots', '');
    for (var i = 0; i < 3; i++) wait.appendChild(el('span'));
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
      wait.className = 'ai-m';
      wait.textContent = 'Sorry, the AI could not answer. ' + String((e && e.message) || '');
      setBusy(false); acts('');
    }
  }
  function ask() {
    var text = input.value.trim();
    if (!text || busy) return;
    if (!talk.length) list.textContent = '';
    input.value = ''; input.style.height = '';
    add('me', text);
    talk.push({ who: 'User', text: text }); save();
    answer();
  }
  function retry() {
    if (busy) return;
    if (talk.length && talk[talk.length - 1].who === 'Assistant') { talk.pop(); save(); }
    if (!talk.length) return draw();
    draw(); answer();
  }
  function stop() { session++; setBusy(false); draw(); }
  function fit_() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 2, 132) + 'px'; }

  /* voice typing, where the phone's browser supports it */
  var Speech = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  if (!Speech) mic.style.display = 'none';
  mic.addEventListener('click', function () {
    if (rec) return rec.stop();
    rec = new Speech(); rec.lang = navigator.language || 'en-US';
    rec.onresult = function (e) { input.value = (input.value + ' ' + e.results[0][0].transcript).trim(); fit_(); };
    rec.onend = function () { rec = null; mic.textContent = '🎤'; };
    mic.textContent = '●';
    rec.start();
  });

  function close(fromPop) {
    if (!page.classList.contains('on')) return;
    page.classList.remove('on'); input.blur(); if (rec) rec.stop();
    if (!fromPop && history.state && history.state.gai) history.back();
  }
  fab.addEventListener('click', function () {
    page.classList.add('on');
    if (!busy) draw();
    try { history.pushState({ gai: 1 }, ''); } catch (e) {}
  });
  back.addEventListener('click', function () { close(false); });
  fresh.addEventListener('click', function () { session++; setBusy(false); talk = []; save(); draw(); });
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
    session++; setBusy(false); talk = []; try { localStorage.removeItem(KEY); } catch (e) {}
    list.textContent = ''; input.value = ''; page.classList.remove('on');
  });
})();
