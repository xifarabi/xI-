/* Help: a row above Language in Settings, a page with common problems, and a support chat.
   The chat uses the Edge Function "gemini-chat" (website questions only). It cannot send codes or change accounts.
   Loaded by social-strip.js. */
(function () {
  'use strict';
  var lang = document.getElementById('langWrap');
  if (!lang || document.getElementById('hpRow')) return;

  var css = document.createElement('style');
  css.textContent = '#hpPage{position:fixed;inset:0;z-index:4300;display:none;flex-direction:column;background:#000;color:#fff;text-align:left}'
    + '#hpPage.on{display:flex;animation:hpIn .45s cubic-bezier(.22,1,.36,1)}@keyframes hpIn{from{opacity:0;translate:0 24px}}'
    + '#hpPage [hidden]{display:none!important}'
    + '#hpPage button{width:auto;margin:0;padding:13px 16px;border:1px solid #444;border-radius:14px;background:#000;box-shadow:none;filter:none;color:#fff;font:inherit;font-size:15px}'
    + '.hp-top{display:flex;align-items:center;gap:12px;padding:18px 14px 12px;border-bottom:1px solid #222;font-size:18px;font-weight:700}'
    + '#hpPage .hp-top button{width:42px;height:42px;padding:0;border-radius:50%;font-size:22px}'
    + '.hp-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}'
    + '#hpPage .hp-body>button{flex:none;text-align:left;animation:hpUp .45s both}@keyframes hpUp{from{opacity:0;translate:0 14px}}'
    /* chat support: just the icon, bottom right, no border */
    + '#hpPage .hp-body>button.hp-go{display:block;margin:auto 0 0 auto;width:76px;height:76px;padding:0;border:0;background:none}'
    + '#hpPage .hp-go svg{display:block;width:76px;height:76px;overflow:visible}'
    + '.hp-m{flex:none;max-width:88%;padding:10px 14px;border:1px solid #444;border-radius:18px;line-height:1.55;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text}'
    + '.hp-m.me{align-self:flex-end;background:#222}'
    + '.hp-bar{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px))}'
    + '#hpPage input{flex:1;min-width:0;margin:0;padding:12px 16px;border:1px solid #444;border-radius:99px;background:#000;color:#fff;outline:0;font:inherit;font-size:16px}';
  document.head.appendChild(css);

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }

  var row = el('button', 'sp-row');
  row.type = 'button'; row.id = 'hpRow';
  row.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3M18 19c0 2-3 2-5 2"/><rect x="3" y="13" width="4" height="7" rx="1.5"/><rect x="17" y="13" width="4" height="7" rx="1.5"/></svg><span class="sp-label">Help</span>';
  lang.parentNode.insertBefore(row, lang);

  var page = el('div'); page.id = 'hpPage';
  var top = el('div', 'hp-top'), back = btn('', '\u2039', goBack), title = el('span', '', 'Help');
  back.setAttribute('aria-label', 'Back');
  top.appendChild(back); top.appendChild(title);
  var home = el('div', 'hp-body'), list = el('div', 'hp-body'), bar = el('form', 'hp-bar'), input = el('input'), send = el('button', '', '\u27a4');
  input.placeholder = 'Describe your problem'; input.maxLength = 1000; input.setAttribute('aria-label', 'Describe your problem');
  send.type = 'submit'; send.setAttribute('aria-label', 'Send');
  bar.appendChild(input); bar.appendChild(send);
  [top, home, list, bar].forEach(function (n) { page.appendChild(n); });
  document.body.appendChild(page);

  ['Change my number', 'Profile problem', 'Password or log in problem', 'Message or voice problem'].forEach(function (p, i) {
    var b = btn('', p, function () { chat(); ask(p); });
    b.style.animationDelay = (i * 0.12) + 's';
    home.appendChild(b);
  });
  /* two speech bubbles; the one in front holds a big and a small four-pointed star */
  var go = btn('hp-go', '', chat);
  go.setAttribute('aria-label', 'Chat support');
  go.innerHTML = '<svg viewBox="0 0 32 32" fill="#000" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">'
    + '<path d="M2 3h15v10H8l-6 4z"/><path d="M9 9h21v18l-6-4H9z"/>'
    + '<path fill="#fff" stroke="none" d="M17.5 10C18.2 13.9 19.6 15.3 23.5 16C19.6 16.7 18.2 18.1 17.5 22C16.8 18.1 15.4 16.7 11.5 16C15.4 15.3 16.8 13.9 17.5 10Z"/>'
    + '<path fill="#fff" stroke="none" d="M24 17.5C24.3 19.2 25 19.9 26.7 20.2C25 20.5 24.3 21.2 24 22.9C23.7 21.2 23 20.5 21.3 20.2C23 19.9 23.7 19.2 24 17.5Z"/></svg>';
  go.style.animationDelay = '.48s';
  home.appendChild(go);

  var talk = [], busy = false, session = 0;
  function add(cls, text) { var m = el('div', 'hp-m ' + cls, text); list.appendChild(m); list.scrollTop = list.scrollHeight; return m; }
  function view(inChat) { home.hidden = inChat; list.hidden = bar.hidden = !inChat; title.textContent = inChat ? 'Help support' : 'Help'; }
  function chat() { view(true); if (!list.firstChild) add('', 'Hello! Tell me your problem with this website.'); }

  async function ask(text) {
    if (busy || !text) return;
    var mine = session;
    busy = true;
    add('me', text);
    talk.push('User: ' + text);
    var wait = add('', '\u2026');
    try {
      var c = await window.GOYAME_CLIENT();
      var prompt = 'You are "Help support" of the website Galaxy xI. Never say the name Gemini or any AI model, and call yourself Help support. '
        + 'Reply in the language of the user (Bangla if they write Bangla). Help only with problems of this website. '
        + 'You cannot send e-mails or codes and cannot change anything in an account: never claim you did.\n\n'
        + talk.slice(-8).join('\n').slice(-6000) + '\nHelp support:';
      var r = await c.functions.invoke('gemini-chat', { body: { message: prompt } });
      if (r.error) throw r.error;
      var answer = String((r.data && r.data.reply) || '').replace(/\*\*/g, '').trim();
      if (!answer) throw new Error('empty');
      if (mine !== session) return;
      talk.push('Help support: ' + answer);
      wait.textContent = answer;
    } catch (e) {
      if (mine !== session) return;
      talk.pop();
      wait.textContent = 'Sorry, support could not answer right now. Please try again.';
    }
    busy = false;
    list.scrollTop = list.scrollHeight;
  }
  bar.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (busy || !text) return;
    input.value = '';
    ask(text);
  });

  function close() { page.classList.remove('on'); input.blur(); }
  function goBack() {
    if (!list.hidden) return view(false);
    close();
    if (history.state && history.state.ghelp) history.back();
  }
  row.addEventListener('click', function () {
    view(false);
    page.classList.add('on');
    try { history.pushState({ ghelp: 1 }, ''); } catch (e) {}
  });
  window.addEventListener('popstate', close);
  window.addEventListener('galaxy:logout', function () { session++; busy = false; talk = []; list.textContent = ''; close(); });
})();
