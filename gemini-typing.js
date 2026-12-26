/* Waiting animation in the AI chat (ai-bot.js) and Help support chat (help.js): a big and a small four-pointed
   star glide into each other's places, one passing in front and one behind. Replies have no border.
   Friends' chats are not touched. Loaded by social-strip.js. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent = '#aiPage .ai-dots span{display:none}'
    + '#hpPage .hp-m{border:0}'
    + '#hpPage .hp-m:not(.me){max-width:100%;padding:4px 2px;border-radius:0;background:none}'
    + '.gx-stars{display:block;width:34px;height:34px;overflow:visible}';
  document.head.appendChild(css);

  var NS = 'http://www.w3.org/2000/svg', count = 0;
  var STAR = 'M0-32C3.5-11 11-3.5 32 0C11 3.5 3.5 11 0 32C-3.5 11-11 3.5-32 0C-11-3.5-3.5-11 0-32Z';
  function make(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }
  function stars(box) {
    var id = 'gxStar' + (++count);
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'gx-stars');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'typing');
    var grad = make('linearGradient', { id: id, x1: 0, y1: 0, x2: 1, y2: 1 }, make('defs', {}, svg));
    var stops = [0, 0.5, 1].map(function (o) { return make('stop', { offset: o }, grad); });
    var pair = [0, 1].map(function () { return make('path', { d: STAR, fill: 'url(#' + id + ')' }, svg); });
    box.appendChild(svg);
    var shown = false;
    function frame(ms) {
      /* stop when the answer has replaced the animation */
      if (svg.isConnected) shown = true; else if (shown) return;
      var t = ms / 1000, a = t * 3.2 + Math.sin(t * 1.7) * 1.1;   /* a little faster, now and then slower */
      stops.forEach(function (s, i) { s.setAttribute('stop-color', 'hsl(' + ((190 + i * 62 + t * 28) % 360) + ',100%,' + (64 - i * 2) + '%)'); });
      pair.forEach(function (star, i) {
        var q = a + i * Math.PI, p = (1 - Math.cos(q)) / 2, d = Math.sin(q), bend = d * 4;
        star.setAttribute('transform', 'translate(' + (38 + 36 * p + bend) + ' ' + (38 + 36 * p - bend) + ') scale(' + ((1 - 0.55 * p) * (1 + 0.3 * d)) + ')');
        star.setAttribute('opacity', d < 0 ? 1 + d * 0.35 : 1);
      });
      var front = Math.sin(a) > 0 ? pair[0] : pair[1];
      if (svg.lastChild !== front) svg.appendChild(front);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function dress(node) {
    var c = node.classList;
    if (!c) return;
    if (c.contains('ai-dots')) stars(node);
    else if (c.contains('hp-m') && node.textContent === '\u2026') { node.textContent = ''; stars(node); }
  }
  new MutationObserver(function (changes) {
    changes.forEach(function (change) { [].forEach.call(change.addedNodes, dress); });
  }).observe(document.body, { childList: true, subtree: true });
})();
