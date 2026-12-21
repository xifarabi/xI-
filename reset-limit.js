/* Password helpers (loaded last, after signup.js). Four parts:

   PART 1 - Limit for password-reset emails (per email address, counted in Supabase, so a page reload does not reset it):
   - at most 2 emails in any 60 minutes (the first one + one "Send link again"); after that the person waits
     until the oldest of those two is 60 minutes old
   - after one is sent, 60 seconds must pass before the next one
   Supabase side: table code_send_log, functions code_send_gate (check) and code_send_record (count a sent email).
   To change the numbers, change v_max / v_window / v_cool inside code_send_gate in Supabase.
   Supabase's own per-person 60-second limit stays on as a second guard.
   This part wraps auth.resetPasswordForEmail, so Forgot password (login page), Send link again and Change password
   (Settings) all follow the same limit with no change in signup.js. The wrapper also adds redirectTo (this site),
   so the link in the email comes back here. Needs this site's address in Supabase: Authentication > URL Configuration >
   Redirect URLs (https://your-site/**).
   Timer: it belongs to ONE email. After an email is typed on the login page (or for the signed-in email on the
   Change password page), "Forgot password?" shows a small spinner while Supabase is asked about that email.
   Blocked = a red countdown (mm:ss) that cannot be tapped. Not blocked = the normal "Forgot password?" text.
   An empty or unfinished email never shows a timer.

   PART 2 - Reset by link: the reset email has a "Get Started" button (no code).
   Tapping it opens this site with #access_token=...&type=recovery in the address. Supabase turns that into a
   signed-in session, and the app would open straight away without asking for a new password. So when the address says
   type=recovery, this file hides the app and opens the "New password" page (page 9 of signup.js: 8 bars, confirm box).
   After the password is saved, "Password changed" opens, and "Go to Galaxy" reloads the site (signed in).
   The marker is kept in localStorage until the password is saved, so a reload or another tab of this browser
   shows the page again. It is cleared if the person is no longer signed in.

   PART 3 - Wording for the link-only email: signup.js was written for a code email, so the Forgot password pages
   (7 and 8) are changed here: no code box and no Next button on page 8, and the texts say "link" instead of "code".
   Sign-up (pages 1-6) still uses a code and is not touched. The Reset Password template in Supabase must NOT
   be the code version: it has the Get Started button with {{ .ConfirmationURL }}.

   PART 4 - Settings > "Change password" (row made in signup.js) is shown only to people who have a password
   (their sign-in methods include "email"). People who sign in only with Google or GitHub do not see the row at all.
   It is hidden by default and shown once the saved session says the person has a password, so it never flashes.
   (signup.js still has an old branch for password-less people in that row's click handler; it can no longer be reached.) */
(function () {
  'use strict';

  /* ================= PART 1: limit + red timer per email ================= */
  var seen = Object.create(null); /* email -> { until: end of the block (0 = free), at: when it was checked, busy } */
  var typed = '', typedAt = 0;
  var own = '', ownAt = 0;

  try { localStorage.removeItem('gx_reset_wait'); } catch (e) {} /* the old shared timer */

  function entry(em) { return seen[em] || (seen[em] = { until: 0, at: 0, busy: false }); }
  function setWait(em, sec) {
    var s = entry(em);
    s.until = sec > 0 ? Date.now() + Math.ceil(sec) * 1000 : 0;
    s.at = Date.now();
  }
  function fmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function waitText(sec) {
    sec = Math.max(1, Math.ceil(sec));
    if (sec <= 90) return 'Please wait ' + sec + ' sec before asking for a new email.';
    return 'You have already asked for the reset email twice. Please wait about ' + Math.ceil(sec / 60) + ' minutes and try again.';
  }

  var css = document.createElement('style');
  css.textContent = '#su .su-lk.rl-wait{color:#ff4d4f!important;cursor:default;font-variant-numeric:tabular-nums;opacity:1}' +
    '#su .su-lk.rl-load{cursor:default;opacity:1}' +
    '#su .su-lk.rl-load::after{content:"";display:inline-block;width:12px;height:12px;margin-left:8px;vertical-align:-1px;border:2px solid #777;border-top-color:transparent;border-radius:50%;animation:rlspin .7s linear infinite}' +
    '@keyframes rlspin{to{transform:rotate(360deg)}}';
  document.head.appendChild(css);

  function check(em) {
    var s = entry(em);
    if (s.busy) return;
    s.busy = true;
    Promise.resolve(window.GOYAME_CLIENT()).then(function (c) {
      return c.rpc('code_send_gate', { p_email: em, p_kind: 'recovery' });
    }).then(function (g) {
      var d = g && g.data;
      setWait(em, d && !d.ok ? Number(d.wait) || 0 : 0);
    }).catch(function () { setWait(em, 0); /* sending checks again */ }).then(function () { s.busy = false; tick(); });
  }
  function loginEmail() {
    var f = document.getElementById('suLe'), v = f ? f.value.trim().toLowerCase() : '';
    return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(v) && v.length <= 180 ? v : '';
  }
  function ownEmail() {
    if (Date.now() - ownAt > 3000) {
      ownAt = Date.now();
      Promise.resolve(window.GOYAME_CLIENT()).then(function (c) { return c.auth.getSession(); }).then(function (r) {
        var u = r && r.data && r.data.session && r.data.session.user;
        own = String((u && u.email) || '').toLowerCase();
      }).catch(function () { own = ''; });
    }
    return own;
  }
  /* state: '' = normal, 'load' = checking, 'wait' = blocked */
  function paint(b, state, text) {
    if (!b.hasAttribute('data-rl-txt')) b.setAttribute('data-rl-txt', b.textContent);
    var t = state === 'wait' ? text : b.getAttribute('data-rl-txt');
    if (b.textContent !== t) b.textContent = t;
    b.classList.toggle('rl-load', state === 'load');
    b.classList.toggle('rl-wait', state === 'wait');
    b.disabled = state !== '';
  }
  function update(b, em) {
    if (!em) { paint(b, ''); return; }
    var s = seen[em], now = Date.now();
    /* a new email, a finished timer or an old answer: ask Supabase (wait until typing has stopped) */
    var stale = !s || !s.at || (s.until && s.until <= now) || (!s.until && now - s.at > 20000);
    if (stale && now - typedAt > 600) check(em);
    if (s && s.until > now) paint(b, 'wait', fmt(s.until - now));
    else if (!s || !s.at || s.until) paint(b, 'load');
    else paint(b, '');
  }
  function tick() {
    var root = document.getElementById('su');
    if (!root || !root.classList.contains('on') || !window.GOYAME_CLIENT) return;
    var em = loginEmail();
    if (em !== typed) { typed = em; typedAt = Date.now(); }
    var f = root.querySelector('.su-pg.on [data-act="forgot"]');
    if (f) update(f, em);
    var c = root.querySelector('.su-pg.on [data-act="cpforgot"]');
    if (c) update(c, ownEmail());
  }
  setInterval(tick, 250);

  function patch(c) {
    if (!c || !c.auth || !c.rpc || c.auth.__rl) return c;
    c.auth.__rl = true;
    var send = c.auth.resetPasswordForEmail.bind(c.auth);
    c.auth.resetPasswordForEmail = function (email, opts) {
      var em = String(email || '').trim().toLowerCase();
      /* the link in the email comes back to this site */
      var o = {};
      for (var k in (opts || {})) o[k] = opts[k];
      if (!o.redirectTo) o.redirectTo = window.location.origin + window.location.pathname;
      return Promise.resolve(c.rpc('code_send_gate', { p_email: em, p_kind: 'recovery' })).then(function (g) {
        if (g.error) return { data: null, error: g.error };
        var d = g.data || {};
        if (!d.ok) {
          setWait(em, Number(d.wait) || 60);
          tick();
          return { data: null, error: new Error(waitText(Number(d.wait) || 60)) };
        }
        return send(email, o).then(function (r) {
          if (r && r.error) return r;
          /* the email was really sent: count it, then ask how long the next wait is */
          return Promise.resolve(c.rpc('code_send_record', { p_email: em, p_kind: 'recovery' })).then(function () {
            return c.rpc('code_send_gate', { p_email: em, p_kind: 'recovery' });
          }).then(function (n) {
            var nd = n && n.data;
            if (nd && !nd.ok) setWait(em, Number(nd.wait) || 60);
            tick();
          }).then(function () { return r; }, function () { return r; });
        });
      });
    };
    return c;
  }

  function install() {
    var orig = window.GOYAME_CLIENT;
    if (typeof orig !== 'function' || orig.__rl) return;
    var wrapped = function () {
      return Promise.resolve(orig.apply(this, arguments)).then(patch);
    };
    wrapped.__rl = true;
    window.GOYAME_CLIENT = wrapped;
  }
  install();
  window.addEventListener('load', install);

  /* ================= PART 3: wording for the link-only email ================= */
  function linkWording() {
    var root = document.getElementById('su');
    if (!root) return;
    var p7 = root.querySelector('.su-pg[data-s="7"]'), p8 = root.querySelector('.su-pg[data-s="8"]');
    if (p7) {
      var u7 = p7.querySelector('.su-u'), h7 = p7.querySelector('.su-h');
      if (u7) u7.textContent = 'Enter your email and we will send you a link';
      if (h7) h7.textContent = 'We will send you a link';
    }
    if (p8) {
      var u8 = p8.querySelector('.su-u'), code = p8.querySelector('#suFc'), nx = p8.querySelector('.su-next'), rs = p8.querySelector('[data-act="fresend"]');
      if (u8) u8.innerHTML = 'We sent a link to <b id="suSentF"></b>. Tap Get Started in the email to set a new password.';
      if (code && code.parentNode) code.parentNode.style.display = 'none';
      if (nx) nx.style.display = 'none';
      if (rs) rs.textContent = 'Send link again';
    }
  }
  /* the messages that signup.js shows on page 8 say "code": change them to "link" (sign-up page 5 keeps "code") */
  function wrapToast() {
    var orig = window.showToast;
    if (typeof orig !== 'function' || orig.__rl) return;
    var w = function (title, text, kind) {
      var p = document.querySelector('#su .su-pg.on');
      if (p && p.getAttribute('data-s') === '8') {
        if (title === 'Code Sent') { title = 'Link Sent'; text = 'We sent you a new link.'; }
        else if (title === 'Please Wait' && /new code/.test(String(text))) text = 'Wait a few seconds before asking for a new link.';
      }
      return orig.call(this, title, text, kind);
    };
    w.__rl = true;
    window.showToast = w;
  }
  try { linkWording(); wrapToast(); } catch (e) {}

  /* ================= PART 4: "Change password" only for people who have a password ================= */
  function pwRow() {
    var hideCss = document.createElement('style');
    hideCss.textContent = '#spChangePw:not(.gx-pw){display:none!important}';
    document.head.appendChild(hideCss);
    function refresh() {
      var row = document.getElementById('spChangePw');
      if (!row) return;
      Promise.resolve(window.GOYAME_CLIENT()).then(function (c) { return c.auth.getSession(); }).then(function (r) {
        var u = r && r.data && r.data.session && r.data.session.user;
        var prov = (u && u.app_metadata && u.app_metadata.providers) || [];
        row.classList.toggle('gx-pw', prov.indexOf('email') > -1);
      }).catch(function () { row.classList.remove('gx-pw'); });
    }
    var panel = document.getElementById('spPanel');
    if (panel) new MutationObserver(refresh).observe(panel, { attributes: true, attributeFilter: ['aria-hidden', 'class'] });
    refresh();
  }
  try { pwRow(); } catch (e) {}

  /* ================= PART 2: reset by link ================= */
  var REC = 'gx_recovery';
  function markerOn() { try { return localStorage.getItem(REC) === '1'; } catch (e) { return false; } }
  function markerOff() { try { localStorage.removeItem(REC); } catch (e) {} }

  /* the marker only counts while someone is signed in: after a sign-out the normal login page must come back */
  function watchSession() {
    Promise.resolve(window.GOYAME_CLIENT()).then(function (c) {
      return c.auth.getSession().then(function (r) {
        /* an error (for example no internet) keeps the marker */
        if (r && !r.error && !(r.data && r.data.session)) { markerOff(); window.location.replace(window.location.pathname); }
      });
    }).catch(function () {});
  }

  /* other open tabs: reload when the reset starts (show the password page) and when it ends (unlock) */
  window.addEventListener('storage', function (e) {
    if (e.key === REC) window.location.replace(window.location.pathname);
  });

  function openNewPassword(tries) {
    var root = document.getElementById('su');
    var p9 = root && root.querySelector('.su-pg[data-s="9"]');
    var p10 = root && root.querySelector('.su-pg[data-s="10"]');
    if (!p9 || !p10) {
      /* the sign-up dialog is not there (yet): wait a little, then give up and let the app open normally */
      if (tries < 30) { setTimeout(function () { openNewPassword(tries + 1); }, 100); return; }
      markerOff();
      document.documentElement.classList.remove('gx-rec');
      return;
    }
    root.classList.add('on');
    root.setAttribute('aria-hidden', 'false');
    p9.classList.remove('out');
    void p9.offsetWidth;
    p9.classList.add('on');
    /* when "Password changed" opens, page 9 slides away and the marker is cleared (the app stays hidden until the reload) */
    new MutationObserver(function () {
      if (!p10.classList.contains('on')) return;
      this.disconnect();
      markerOff();
      p9.classList.remove('on');
      p9.classList.add('out');
      setTimeout(function () { p9.classList.add('nt'); p9.classList.remove('out'); void p9.offsetWidth; p9.classList.remove('nt'); }, 420);
    }).observe(p10, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { var i = p9.querySelector('input'); if (i) i.focus(); }, 400);
  }

  try {
    if (/[#&]type=recovery(&|$)/.test(window.location.hash)) { try { localStorage.setItem(REC, '1'); } catch (e) {} }
    if (markerOn()) {
      var hide = document.createElement('style');
      hide.textContent = 'html.gx-rec body>*:not(#su):not(#toast):not(script):not(style){display:none!important}';
      document.head.appendChild(hide);
      document.documentElement.classList.add('gx-rec');
      openNewPassword(0);
      watchSession();
    }
  } catch (e) {}
})();
