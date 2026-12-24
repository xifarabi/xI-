/* Login page: two round buttons (Create account, Log in) and a half-height sliding sheet for the account pages.
   signup.js is not changed. Change password inside the app (body.in-app) stays as before. */
(function () {
  'use strict';
  function init() {
    var su = document.getElementById('su'), box = document.getElementById('authChoice');
    var entry = document.querySelector('.su-entry .su-lk');
    if (!su || !box || !entry || document.getElementById('gxTwo')) return;

    var S = 'body:not(.in-app) #su', P = S + ' .su-pg', css = document.createElement('style'), dots = '', i;
    css.textContent = '#login>.su-entry{display:none}#login{padding-bottom:0}'
      + '#gxTwo{display:flex;justify-content:space-evenly;margin-top:14px}'
      + '#gxTwo button{width:50px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;border:0;background:none;box-shadow:none;filter:none;color:#ddd;font:700 13px Arial;white-space:nowrap;cursor:pointer;overflow:visible;min-height:0;height:auto;border-radius:0;margin:0}'
      + '#gxTwo span{display:flex;align-items:center;justify-content:center;width:50px;height:50px;flex:none;border-radius:50%;background:#000;border:1px solid #888;color:#fff}'
      + '#gxTwo svg{width:24px;height:24px;fill:none;stroke:currentColor}'
      /* half sheet */
      + S + '{top:auto;height:min(100%,max(64%,500px));background:#0d0d0d;border-top:1px solid #555;border-radius:26px 26px 0 0;animation:gxUp .45s cubic-bezier(.2,.8,.2,1);transition:transform .4s ease;text-shadow:none}'
      + S + '.gx-down{transform:translateY(105%)}@keyframes gxUp{from{transform:translateY(100%)}}'
      + '#gxShade{display:none;position:fixed;inset:0;z-index:39;background:rgba(0,0,0,.6)}body:not(.in-app):has(#su.on) #gxShade{display:block}'
      + 'html body:has(#su.on):not(.in-app) #login,html body:has(#su.on):not(.in-app) header,html body:has(#su.on):not(.in-app) footer{visibility:visible}'
      /* forward: the page leaves to the right, the next one comes from the left; back is the opposite */
      + P + '{transform:translateX(-100%)}' + P + '.lf{transform:translateX(100%)}' + P + '.on{transform:none}'
      + P + '.out{transform:translateX(100%)}' + P + '.out.rv{transform:translateX(-100%)}'
      + P + '.nt,' + S + '.gx-now .su-pg{transition:none}'
      /* round boxes, white border when tapped (no yellow) */
      + S + ' .su-i{border-radius:27px;-webkit-tap-highlight-color:transparent}'
      + S + ' .su-i:focus,' + S + ' .su-i:focus-visible{outline:0;border-color:#fff;box-shadow:none}'
      + S + ' .su-i:-webkit-autofill{-webkit-text-fill-color:#fff;box-shadow:0 0 0 60px #0d0d0d inset;border-color:#fff}'
      + S + ' .su-next{border-radius:24px}'
      /* no jump from Log in to Create account (still in the page: the round button uses it) */
      + S + ' .su-pg[data-s="11"] .su-lc .su-lk:last-child{display:none}'
      /* ball loader, top left */
      + '#gxBalls{display:none;position:absolute;left:24px;top:22px;width:44px;height:44px;z-index:6}'
      + '#gxBalls i{position:absolute;left:18px;top:18px;width:7px;height:7px;border-radius:50%;background:#fff;opacity:0;transform:translateY(-15px);transform-origin:50% 50%;animation:gxR 2.1s cubic-bezier(.65,0,.35,1) infinite,gxF 2.1s linear infinite}'
      + '@keyframes gxR{0%{rotate:0deg}80%,100%{rotate:360deg}}@keyframes gxF{0%{opacity:0}8%,72%{opacity:1}80%,100%{opacity:0}}'
      + S + '.gx-load #gxBalls,' + S + ':has(.su-next.ld) #gxBalls{display:block}'
      + S + '.gx-load .su-back,' + S + ':has(.su-next.ld) .su-back{visibility:hidden}'
      + S + ' .su-next.ld{color:#111}' + S + ' .su-next.ld::after{display:none}';
    document.head.appendChild(css);

    var balls = document.createElement('div');
    balls.id = 'gxBalls';
    for (i = 0; i < 5; i++) dots += '<i style="animation-delay:' + (i * 0.15) + 's"></i>';
    balls.innerHTML = dots;
    su.appendChild(balls);

    /* a tap outside the sheet is the same as the phone's Back button */
    var shade = document.createElement('div');
    shade.id = 'gxShade';
    shade.addEventListener('click', function () { history.back(); });
    document.body.appendChild(shade);

    function icon(d) { return '<span><svg viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg></span>'; }
    var two = document.createElement('div');
    two.id = 'gxTwo';
    two.innerHTML = '<button type="button" class="no-rip" data-n="1">' + icon('<path d="M13 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4M3 7l8 6 8-6M19 14v8M15 18h8"/>') + 'Create account</button>'
      + '<button type="button" class="no-rip" data-n="11">' + icon('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 11-5.7M13 18h9m-4-4 4 4-4 4"/>') + 'Log in</button>';
    box.appendChild(two);

    two.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      /* no typing box is focused while the sheet slides up, so the keyboard does not cover it */
      var fields = su.querySelectorAll('input');
      [].forEach.call(fields, function (f) { f.disabled = true; });
      setTimeout(function () { [].forEach.call(fields, function (f) { f.disabled = false; }); }, 700);
      su.classList.add('gx-now');
      entry.click(); /* signup.js opens Log in */
      if (su.classList.contains('on') && b.getAttribute('data-n') === '1') {
        var link = [].filter.call(su.querySelectorAll('.su-pg[data-s="11"] button'), function (x) { return x.textContent.trim() === 'Create account'; })[0];
        if (link) link.click();
      }
      setTimeout(function () { su.classList.remove('gx-now'); }, 500);
    });

    /* Log in and Create account are separate: Back on the first Create account page closes the sheet.
       signup.js (which runs first) has just stepped to Log in, so go back once more. */
    function has(n, c) { var p = su.querySelector('.su-pg[data-s="' + n + '"]'); return !!p && p.classList.contains(c); }
    window.addEventListener('popstate', function () {
      if (document.body.classList.contains('in-app') || !(has(1, 'out') && has(1, 'rv') && has(11, 'on'))) return;
      su.classList.add('gx-now');
      history.back();
      setTimeout(function () { su.classList.remove('gx-now'); }, 500);
    });

    /* pages 1-3 change at once, so show the balls for a moment first */
    var pass = false, waiting = false;
    window.addEventListener('submit', function (e) {
      var form = e.target;
      if (pass || document.body.classList.contains('in-app') || !form.matches('#su .su-pg') || ['1', '2', '3'].indexOf(form.getAttribute('data-s')) < 0) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (waiting) return;
      waiting = true;
      su.classList.add('gx-load');
      setTimeout(function () {
        waiting = false;
        su.classList.remove('gx-load');
        if (!form.classList.contains('on')) return;
        pass = true;
        form.requestSubmit();
        pass = false;
      }, 900);
    }, true);

    /* closing (no page is on screen any more): the sheet slides down */
    new MutationObserver(function () {
      su.classList.toggle('gx-down', su.classList.contains('on') && !su.querySelector('.su-pg.on'));
    }).observe(su, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  if (document.querySelector('.su-entry')) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
