/* Limit for password-reset codes (per email address, counted in Supabase, so a page reload does not reset it):
   - at most 2 codes in any 60 minutes (the first code + one "Send code again"); after that the person waits
     until the oldest of those two codes is 60 minutes old
   - after a code is sent, 60 seconds must pass before the next one
   Supabase side: table code_send_log, functions code_send_gate (check) and code_send_record (count a sent code).
   To change the numbers, change v_max / v_window / v_cool inside code_send_gate in Supabase.
   Supabase's own per-person 60-second limit stays on as a second guard.
   This file wraps auth.resetPasswordForEmail, so Forgot password (login page), Send code again and Change password
   (Settings) all follow the same limit with no change in signup.js. It must load after app.js (it is loaded last).

   Timer: while the limit is running, the "Forgot password?" text (login page and Change password page) is replaced
   by a grey countdown (mm:ss) and the link cannot be tapped. When it reaches 00:00 the text comes back
   (or the countdown continues if the 60-minute wait starts). The end time is kept in localStorage, so a reload keeps it.
   On the login page the timer shows only when the email box is empty or has the email the code was sent to. */
(function () {
  'use strict';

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
    if (sec <= 90) return 'Please wait ' + sec + ' sec before asking for a new code.';
    return 'You have already asked for the code twice. Please wait about ' + Math.ceil(sec / 60) + ' minutes and try again.';
  }

  /* ---- grey countdown in place of "Forgot password?" ---- */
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

  /* ---- the limit itself ---- */
  function patch(c) {
    if (!c || !c.auth || !c.rpc || c.auth.__rl) return c;
    c.auth.__rl = true;
    var send = c.auth.resetPasswordForEmail.bind(c.auth);
    c.auth.resetPasswordForEmail = function (email, opts) {
      var em = String(email || '').trim().toLowerCase();
      return Promise.resolve(c.rpc('code_send_gate', { p_email: em, p_kind: 'recovery' })).then(function (g) {
        if (g.error) return { data: null, error: g.error };
        var d = g.data || {};
        if (!d.ok) {
          setWait(em, Number(d.wait) || 60);
          tick();
          return { data: null, error: new Error(waitText(Number(d.wait) || 60)) };
        }
        return send(email, opts).then(function (r) {
          if (r && r.error) return r;
          /* the code was really sent: count it, then ask how long the next wait is and start the grey timer */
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
})();
