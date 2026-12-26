/* Back arrow at the top of the Log in, Create account, Forgot password and Change password pages.
   It does the same as the phone's Back button (signup.js handles that step).
   It has its own row, so it never sits on top of any text. */
(function () {
  'use strict';
  function add() {
    var root = document.getElementById('su');
    if (!root || root.querySelector('.su-back')) return;

    var css = document.createElement('style');
    css.textContent = '.su-pg{overflow-y:auto}'
      + '.su-pg .su-back{order:-1;align-self:flex-start;flex:none;display:flex;align-items:center;justify-content:center;'
      + 'width:44px;height:44px;margin:0 0 10px -10px;padding:0;border:0;border-radius:50%;background:none;color:#fff;box-shadow:none;filter:none}'
      + '.su-back svg{width:26px;height:26px;pointer-events:none}'
      /* opened from the reset email: there is no earlier step to go back to */
      + 'html.gx-rec .su-pg .su-back{display:none}';
    document.head.appendChild(css);

    /* pages 6 and 10 are the finished pages: no way back from them */
    [1, 2, 3, 4, 5, 7, 8, 9, 11, 12].forEach(function (n) {
      var page = root.querySelector('.su-pg[data-s="' + n + '"]');
      if (!page) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'su-back';
      b.setAttribute('aria-label', 'Back');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
      b.addEventListener('click', function () { history.back(); });
      page.insertBefore(b, page.firstChild);
    });
  }
  /* signup.js builds the pages, so wait until every script of the page has run */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();

/* Chat: a newly arrived message from the other person appears a few words at a time.
   Messages already there when the chat opens (.static) and voice messages are left as they are.
   When many arrive together only two are animated at a time, the rest appear at once, so the page stays fast.
   When it has finished, the original text node is put back, so copy and edit in chat.js work as before. */
(function () {
  'use strict';
  var list = document.getElementById('chList');
  if (!list || !window.MutationObserver) return;

  var css = document.createElement('style');
  css.textContent = '.ch-words span{animation:chWords .6s ease-out both}@keyframes chWords{from{opacity:0}}'
    /* blurring behind every bubble is heavy with many messages, and cannot be seen on black */
    + '#chPage .ch-msg{-webkit-backdrop-filter:none;backdrop-filter:none}';
  document.head.appendChild(css);

  var running = 0;
  function reveal(msg) {
    var text = msg.firstChild;
    if (running >= 2 || !text || text.nodeType !== 3) return;
    var words = text.nodeValue.match(/\s*\S+\s*/g);
    if (!words || words.length < 4) return;
    var box = document.createElement('span'), i = 0;
    /* long messages take bigger steps, so no message needs more than 20 */
    var size = Math.max(3, Math.ceil(words.length / 20));
    var near = list.scrollHeight - list.scrollTop - list.clientHeight < 150;
    running++;
    box.className = 'ch-words';
    msg.replaceChild(box, text);
    (function step() {
      var part = document.createElement('span');
      part.textContent = words.slice(i, i + size).join('');
      box.appendChild(part);
      i += size;
      if (near) list.scrollTop = list.scrollHeight;
      if (i < words.length && msg.parentNode) setTimeout(step, 300);
      else setTimeout(function () { running--; if (box.parentNode === msg) msg.replaceChild(text, box); }, 600);
    })();
  }

  new MutationObserver(function (changes) {
    changes.forEach(function (change) {
      change.addedNodes.forEach(function (node) {
        var c = node.classList;
        if (c && c.contains('ch-msg') && c.contains('their') && !c.contains('static') && !c.contains('voice')) reveal(node);
      });
    });
  }).observe(list, { childList: true });
})();

/* Chat: the time (with AM/PM) sits on the bottom border of a message when the bubble is wide enough for it,
   and just under the bubble when it is not (very short messages). Only voice messages show the profile
   picture, and the length of a voice message stands next to its play button. */
(function () {
  'use strict';
  var list = document.getElementById('chList');
  if (!list || !window.MutationObserver) return;

  var css = document.createElement('style');
  css.textContent = '#chList{padding-bottom:30px}'
    + '#chList .ch-msg{position:relative;margin-bottom:10px}'
    + '#chList .ch-msg:not(.voice){padding:6px 13px 9px}'
    /* the black behind the time cuts the border line, leaving a small gap on both sides */
    + '#chList .ch-msg time{position:absolute;right:12px;bottom:-8px;left:auto;display:block;height:14px;margin:0;padding:0 7px;'
    + 'background:#000;color:#bbb;opacity:1;font-size:0;line-height:14px;white-space:nowrap}'
    + '#chList .ch-msg time::after{content:attr(data-h);font-size:11px}'
    + '#chList .ch-msg time i{font-size:11px}'
    /* too narrow for the time: it goes under the bubble */
    + '#chList .ch-msg.gx-out{margin-bottom:18px}'
    + '#chList .ch-msg.gx-out time{top:calc(100% + 3px);bottom:auto;right:0;padding:0 3px}'
    + '#chList .ch-msg.gx-out.their time{right:auto;left:0}'
    /* voice: the picture, a bit more than half outside, with the time beside it */
    + '#chList .ch-msg.voice{min-width:268px;margin-bottom:18px;padding:8px 12px 14px}'
    + '#chList .ch-msg.voice time{right:48px}'
    + '#chList .ch-msg .vc-ava{position:absolute;right:14px;bottom:-21px;width:30px;height:30px}'
    + '#chList .ch-msg .vc-ava .av{width:30px;height:30px;font-size:13px;background-color:#000}'
    + '#chList .vc-line .vc-dur{flex:none;margin:0}';
  document.head.appendChild(css);

  /* does the time fit on the border? checked again whenever the bubble changes size */
  function fit(msg) {
    var time = msg.querySelector('time');
    if (!time || !msg.offsetWidth || msg.classList.contains('voice')) return;
    msg.classList.toggle('gx-out', msg.offsetWidth < time.offsetWidth + 26);
  }
  var sizes = window.ResizeObserver && new ResizeObserver(function (all) {
    all.forEach(function (one) { fit(one.target); });
  });

  function dress(msg) {
    var time = msg.querySelector('time'), date = new Date(msg.dataset.t);
    /* kept in an attribute, so it stays when chat.js writes the time again (sent, edited) */
    if (time && !isNaN(date)) time.setAttribute('data-h', date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
    if (msg.classList.contains('voice')) {
      var line = msg.querySelector('.vc-line'), length = msg.querySelector('.vc-dur');
      if (line && length) line.insertBefore(length, line.querySelector('.vc-track'));
    } else {
      fit(msg);
      if (sizes) sizes.observe(msg);
    }
  }

  function isMessage(node) { return node.classList && node.classList.contains('ch-msg'); }
  [].filter.call(list.children, isMessage).forEach(dress);
  new MutationObserver(function (changes) {
    changes.forEach(function (change) {
      [].filter.call(change.addedNodes, isMessage).forEach(dress);
    });
  }).observe(list, { childList: true });
})();

/* Round Create account / Log in buttons and the half sheet (see account-sheet.js). */
document.head.appendChild(Object.assign(document.createElement('script'), { src: '/account-sheet.js' }));

/* Scheduled number change on the profile (see number-change.js). */
document.head.appendChild(Object.assign(document.createElement('script'), { src: '/number-change.js' }));
