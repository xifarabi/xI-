/* Galaxy AI can put real site buttons in the chat. The AI writes a tag such as [[search]] in its answer
   (the list is in the gemini-chat function) and the tag is shown here as a button that does the thing. */
(function () {
  'use strict';
  function q(s) { return document.querySelector(s); }
  function row(name) {
    return [].filter.call(document.querySelectorAll('.sp-row'), function (r) { return r.textContent.trim().indexOf(name) === 0; })[0];
  }
  function tap(e) { if (e) e.click(); }
  var ACTIONS = {
    search: ['Search', function () { tap(q('#srTab')); }],
    settings: ['Settings and Profile', function () { tap(q('#spTab')); }],
    profile: ['My profile', function () { tap(q('#spProfile')); }],
    edit_profile: ['Edit profile', function () { tap(q('#spProfile')); setTimeout(function () { tap(q('#pfView [aria-label="Edit"]')); }, 600); }],
    social_links: ['Social links', function () { tap(row('Social links')); }],
    security: ['Two-step verification', function () { tap(row('Security')); }],
    password: ['Change password', function () { tap(q('#spChangePw')); }],
    logout: ['Log Out', function () { tap(q('#spLogout')); }] /* the site asks "are you sure?" first */
  };
  var TAG = /\[\[([a-z_]+)\]\]/g;

  /* close the chat first, then press the real button */
  function run(fn) {
    var back = q('#aiPage .ai-top button[aria-label="Back"]'), done = false;
    function go() {
      if (done) return;
      done = true;
      window.removeEventListener('popstate', go);
      setTimeout(fn, 120);
    }
    window.addEventListener('popstate', go);
    tap(back);
    setTimeout(go, 600);
  }

  function dress(msg) {
    if (msg.classList.contains('me')) return;
    var parts = msg.querySelectorAll(':scope > span');
    if (parts.length) { /* still being typed: only hide the tags, the buttons come when it is finished */
      [].forEach.call(parts, function (s) { if (s.textContent.indexOf('[[') >= 0) s.textContent = s.textContent.replace(TAG, ''); });
      return;
    }
    var text = msg.textContent, ids = [], m;
    TAG.lastIndex = 0;
    while ((m = TAG.exec(text))) if (ACTIONS.hasOwnProperty(m[1]) && ids.indexOf(m[1]) < 0) ids.push(m[1]);
    if (text.search(TAG) < 0) return;
    msg.textContent = text.replace(TAG, '').trim();
    if (!ids.length) return;
    var box = document.createElement('div');
    box.className = 'ai-gos';
    ids.forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ai-go no-rip';
      b.textContent = ACTIONS[id][0];
      b.addEventListener('click', function () { run(ACTIONS[id][1]); });
      box.appendChild(b);
    });
    msg.appendChild(box);
  }

  var tries = 0, timer = setInterval(function () {
    var list = q('#aiPage .ai-list');
    if (!list) { if (++tries > 100) clearInterval(timer); return; }
    clearInterval(timer);
    var css = document.createElement('style');
    css.textContent = '.ai-gos{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;white-space:normal;-webkit-user-select:none;user-select:none}'
      + '#aiPage button.ai-go{width:auto;height:40px;padding:0 18px;border-radius:20px;background:#fff;color:#000;font-size:14px;font-weight:700}';
    document.head.appendChild(css);
    function all() { [].forEach.call(list.querySelectorAll('.ai-m'), dress); }
    new MutationObserver(all).observe(list, { childList: true, subtree: true });
    all();
  }, 200);
})();
