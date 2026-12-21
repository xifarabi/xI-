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
   Timer: while the limit is running, the "Forgot password?" text (login page and Change password page) is replaced
   by a grey countdown (mm:ss) and the link cannot be tapped. When it reaches 00:00 the text comes back
   (or the countdown continues if the 60-minute wait starts). The end time is kept in localStorage, so a reload keeps it.
   On the login page the timer shows only when the email box is empty or has the email the code was sent to.

   PART 2 - Reset by link: the reset email has a "Get Started" button (no code).
   Tapping it opens this site with #access_token=...&type=recovery in the address. Supabase turns that into a
   signed-in session, and the app would open straight away without asking for a new password. So when the address says
   type=recovery, this file hides the app and opens the "New password" page (page 9 of signup.js: 8 bars, confirm box).
   After the password is saved, "Password changed" opens, and "Go to Galaxy" reloads the site (signed in).
   The marker is kept in sessionStorage until the password is saved, so a reload in between shows the page again.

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

  /* ================= PART 1: limit + grey timer ================= */
  var KEY = 'gx_reset_wait';
  var checking = false;

  function store(v) {
    try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {}
  }
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.e && v.t ? v : null; } catch (e) { return null; }
  }
  function setWait(em, sec) {
    store({ e: em, t: Date.now() + Math.max(1, Math.ceil(sec)) * 1000 });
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
  css.textContent = '#su .su-lk.rl-wait{color:#7a7a7a!important;cursor:default;font-variant-numeric:tabular-nums;opacity:1}';
  document.head.appendChild(css);

  function buttons() {
    return [].slice.call(document.querySelectorAll('#su [data-act="forgot"], #su [data-act="cpforgot"]'));
  }
  function applies(btn, w) {
    if (btn.getAttribute('data-act') !== 'forgot') return true;
    var f = document.getElementById('suLe'), v = f ? f.value.trim().toLowerCase() : '';
    return !v || v === w.e;
  }
  function recheck(w) {
    checking = true;
    Promise.resolve(window.GOYAME_CLIENT()).then(function (c) {
      return c.rpc('code_send_gate', { p_email: w.e, p_kind: 'recovery' });
    }).then(function (g) {
      var d = g && g.data;
      if (d && !d.ok && Number(d.wait) > 0) setWait(w.e, Number(d.wait)); else store(null);
    }).catch(function () { store(null); }).then(function () { checking = false; tick(); });
  }
  function tick() {
    var w = load(), left = w ? w.t - Date.now() : 0;
    buttons().forEach(function (b) {
      var on = w && left > 0 && applies(b, w);
      if (on) {
        if (!b.classList.contains('rl-wait')) {
          b.setAttribute('data-rl-txt', b.textContent);
          b.classList.add('rl-wait');
          b.disabled = true;
        }
        b.textContent = fmt(left);
      } else if (b.classList.contains('rl-wait')) {
        b.textContent = b.getAttribute('data-rl-txt') || 'Forgot password?';
        b.classList.remove('rl-wait');
        b.disabled = false;
      }
    });
    if (w && left <= 0 && !checking) recheck(w);
  }
  setInterval(tick, 1000);
  tick();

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
          /* the email was really sent: count it, then ask how long the next wait is and start the grey timer */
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
  function markerOn() { try { return sessionStorage.getItem(REC) === '1'; } catch (e) { return false; } }
  function markerOff() { try { sessionStorage.removeItem(REC); } catch (e) {} }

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
    if (/[#&]type=recovery(&|$)/.test(window.location.hash)) { try { sessionStorage.setItem(REC, '1'); } catch (e) {} }
    if (markerOn()) {
      var hide = document.createElement('style');
      hide.textContent = 'html.gx-rec body>*:not(#su):not(#toast):not(script):not(style){display:none!important}';
      document.head.appendChild(hide);
      document.documentElement.classList.add('gx-rec');
      openNewPassword(0);
    }
  } catch (e) {}
})();
