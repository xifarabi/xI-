/* Limit for password-reset codes (per email address, counted in Supabase, so a page reload does not reset it):
   - at most 2 codes in any 60 minutes (the first code + one "Send code again"); after that the person waits
     until the oldest of those two codes is 60 minutes old
   - after a code is sent, 60 seconds must pass before the next one
   Supabase side: table code_send_log, functions code_send_gate (check) and code_send_record (count a sent code).
   To change the numbers, change v_max / v_window / v_cool inside code_send_gate in Supabase.
   Supabase's own per-person 60-second limit stays on as a second guard.
   This file wraps auth.resetPasswordForEmail, so Forgot password (login page), Send code again and Change password
   (Settings) all follow the same limit with no change in signup.js. It must load after app.js (it is loaded last). */
(function () {
  'use strict';

  function waitText(sec) {
    sec = Math.max(1, Math.ceil(sec));
    if (sec <= 90) return 'Please wait ' + sec + ' sec before asking for a new code.';
    return 'You have already asked for the code twice. Please wait about ' + Math.ceil(sec / 60) + ' minutes and try again.';
  }

  function patch(c) {
    if (!c || !c.auth || !c.rpc || c.auth.__rl) return c;
    c.auth.__rl = true;
    var send = c.auth.resetPasswordForEmail.bind(c.auth);
    c.auth.resetPasswordForEmail = function (email, opts) {
      var em = String(email || '').trim().toLowerCase();
      return Promise.resolve(c.rpc('code_send_gate', { p_email: em, p_kind: 'recovery' })).then(function (g) {
        if (g.error) return { data: null, error: g.error };
        var d = g.data || {};
        if (!d.ok) return { data: null, error: new Error(waitText(Number(d.wait) || 60)) };
        return send(email, opts).then(function (r) {
          if (r && r.error) return r;
          /* the code was really sent: count it, then give the answer back */
          return Promise.resolve(c.rpc('code_send_record', { p_email: em, p_kind: 'recovery' })).then(function () { return r; }, function () { return r; });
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
