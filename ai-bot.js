/* AI chatbot on the home page. Answers come from Google Gemini through the Supabase Edge Function "gemini-chat"
   (the Gemini key stays on the server). Loaded by bg-video.js. */
(function () {
  'use strict';
  var home = document.getElementById('success');
  if (!home || document.getElementById('aiFab')) return;

  var css = document.createElement('style');
  css.textContent = '@property --aiA{syntax:"<angle>";inherits:false;initial-value:0deg}'
    + '@keyframes aiSpin{to{--aiA:360deg}}'
    + '.ai-ring{border:2px solid transparent!important;background:linear-gradient(#000,#000) padding-box,conic-gradient(from var(--aiA),#00e5ff,#222 20% 50%,#ff2bd6,#222 70% 100%) border-box!important;animation:aiSpin 2.5s linear infinite}'
    + '#aiFab{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:3400;display:none;width:58px;height:58px;padding:0;border-radius:50%;color:#fff;font-size:17px}'
    + 'body.in-app:has(#success:not(.hidden)):not(.ch-open):not(.on-search):not(.sp-open):not(.pf-open) #aiFab{display:block}'
    + '#aiPage{position:fixed;left:0;right:0;top:0;height:100%;z-index:4250;display:none;flex-direction:column;background:#000;color:#fff}'
    + '#aiPage.on{display:flex}'
    + '.ai-top{display:flex;align-items:center;gap:12px;padding:22px 14px 12px;border-bottom:1px solid #222;font-size:17px;font-weight:700}'
    + '#aiPage button{width:44px;height:44px;flex:none;padding:0;border-radius:50%;background:#000;color:#fff;border:1px solid #333;font-size:19px}'
    + '.ai-list{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:14px;text-align:left}'
    + '.ai-m{max-width:92%;flex:none;font-size:16px;line-height:1.6;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text}'
    + '.ai-m.me{align-self:flex-end;max-width:80%;padding:8px 14px;border:1px solid #666;border-radius:20px}'
    + '.ai-m span{animation:aiIn .6s ease-out both}@keyframes aiIn{from{opacity:0}}'
    + '.ai-note{text-align:center;font-size:11px;color:#777}'
    + '.ai-bar{display:flex;align-items:flex-end;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px))}'
    + '#aiPage textarea{flex:1;min-width:0;height:46px;max-height:132px;padding:10px 16px;border-radius:23px;outline:0;resize:none;color:#fff;font:inherit;font-size:16px;line-height:22px}';
  document.head.appendChild(css);

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, label) { var b = el('button', cls, text); b.type = 'button'; b.setAttribute('aria-label', label); return b; }

  var fab = btn('ai-ring', 'AI', 'AI chat'); fab.id = 'aiFab';
  var page = el('div'); page.id = 'aiPage';
  var top = el('div', 'ai-top'), back = btn('', '←', 'Back');
  top.appendChild(back); top.appendChild(el('span', '', 'Galaxy AI'));
  var list = el('div', 'ai-list');
  var bar = el('div', 'ai-bar'), input = el('textarea', 'ai-ring'), send = btn('ai-ring', '➤', 'Send');
  input.rows = 1; input.maxLength = 3000; input.placeholder = 'Ask Galaxy AI';
  bar.appendChild(input); bar.appendChild(send);
  page.appendChild(top); page.appendChild(list); page.appendChild(el('div', 'ai-note', 'AI can make mistakes. Do not share private information.')); page.appendChild(bar);
  document.body.appendChild(fab); document.body.appendChild(page);

  var history_ = [], busy = false, session = 0;

  function add(cls, text) {
    var m = el('div', 'ai-m ' + cls, text);
    list.appendChild(m); list.scrollTop = list.scrollHeight;
    return m;
  }
  /* a few words at a time, like the chat messages */
  function reveal(node, text) {
    var words = text.match(/\s*\S+\s*/g) || [text], i = 0, size = Math.max(3, Math.ceil(words.length / 30));
    node.textContent = '';
    (function step() {
      var near = list.scrollHeight - list.scrollTop - list.clientHeight < 90;
      node.appendChild(el('span', '', words.slice(i, i + size).join('')));
      i += size;
      if (near) list.scrollTop = list.scrollHeight;
      if (i < words.length) setTimeout(step, 200);
    })();
  }
  /* the function takes one text, so the last turns of the talk are sent along with the question */
  function prompt_() {
    var lines = history_.slice(-10).map(function (t) { return t.who + ': ' + t.text; }).join('\n');
    return 'You are Galaxy AI, a friendly assistant inside a chat app. Answer in the language of the user, in plain text without Markdown.\n\n'
      + lines.slice(-7000) + '\nAssistant:';
  }
  async function ask() {
    var text = input.value.trim();
    if (!text || busy) return;
    var mine = session;
    busy = true; input.value = ''; input.style.height = '';
    add('me', text);
    history_.push({ who: 'User', text: text });
    var wait = add('', '✦ …');
    try {
      var c = await window.GOYAME_CLIENT();
      var r = await c.functions.invoke('gemini-chat', { body: { message: prompt_() } });
      if (r.error) {
        var detail = '';
        try { detail = (await r.error.context.json()).error || ''; } catch (e) {}
        throw new Error(detail || r.error.message);
      }
      var answer = String((r.data && r.data.reply) || '').replace(/\*\*/g, '').trim();
      if (!answer) throw new Error('Empty answer');
      if (mine !== session) return;
      history_.push({ who: 'Assistant', text: answer });
      reveal(wait, answer);
    } catch (e) {
      if (mine !== session) return;
      history_.pop();
      wait.textContent = 'Sorry, the AI could not answer. ' + String((e && e.message) || '');
    } finally {
      if (mine === session) busy = false;
    }
  }

  function close(fromPop) {
    if (!page.classList.contains('on')) return;
    page.classList.remove('on'); input.blur();
    if (!fromPop && history.state && history.state.gai) history.back();
  }
  fab.addEventListener('click', function () {
    page.classList.add('on');
    if (!list.firstChild) add('', 'Hello! How can I help you?');
    try { history.pushState({ gai: 1 }, ''); } catch (e) {}
  });
  back.addEventListener('click', function () { close(false); });
  window.addEventListener('popstate', function () { close(true); });
  send.addEventListener('mousedown', function (e) { e.preventDefault(); });
  send.addEventListener('click', ask);
  input.addEventListener('input', function () { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 4, 132) + 'px'; });
  if (window.visualViewport) {
    var fit = function () { page.style.height = visualViewport.height + 'px'; page.style.top = visualViewport.offsetTop + 'px'; };
    visualViewport.addEventListener('resize', fit);
    visualViewport.addEventListener('scroll', fit);
  }
  window.addEventListener('galaxy:logout', function () {
    session++; busy = false; history_ = []; list.textContent = ''; input.value = ''; page.classList.remove('on');
  });
})();
