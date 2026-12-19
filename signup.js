/* Create account: first name -> date of birth -> password -> email -> email code -> done.
   The account is created after the email step (signUp); the code from the email confirms it.
   Each step slides to the right. Needs Supabase: Email provider on, "Confirm email" on,
   "Allow new users to sign up" on, and the Confirm signup email template must contain {{ .Token }} (the code). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

  function inp(id, type, ph, extra) {
    return '<input class="su-i' + ((extra || '').indexOf('pw') > -1 ? ' pw' : '') + '" id="' + id + '" type="' + type + '" placeholder="' + ph + '" aria-label="' + ph + '" ' + (extra || '').replace(' pw', '') + '>';
  }
  function pg(n, title, sub, body, bar) {
    return '<form class="su-pg" data-s="' + n + '" novalidate><h2 class="su-t">' + title + '</h2><p class="su-u">' + sub + '</p>' + body +
      '<div class="su-bar">' + (bar || '') + '<button type="submit" class="su-next">' + (n === 6 ? 'Go to Galaxy' : 'Next') + '</button></div></form>';
  }
  var eyeBtn = '<button type="button" class="su-eye" aria-label="Show password">' + EYE + '</button>';
  var HTML =
    pg(1, 'Create an account', 'Enter your name',
      '<div class="su-f">' + inp('suFn', 'text', 'First name', 'autocomplete="given-name" maxlength="40"') + '</div>' +
      '<div class="su-f">' + inp('suLn', 'text', 'Last name (optional)', 'autocomplete="family-name" maxlength="40"') + '</div>',
      '<button type="button" class="su-lk" data-act="exit">Sign in instead</button>') +
    pg(2, 'Date of birth', 'Enter your birthday',
      '<div class="su-f">' + inp('suDob', 'date', 'Date of birth', 'autocomplete="bday"') + '</div>') +
    pg(3, 'Create a password', 'Use 8 or more characters',
      '<div class="su-f">' + inp('suPw', 'password', 'Password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>' +
      '<div class="su-f">' + inp('suPw2', 'password', 'Confirm password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>') +
    pg(4, 'Enter your email', 'We will use it to sign you in',
      '<div class="su-f">' + inp('suEm', 'email', 'Email', 'inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="180"') + '</div><p class="su-h">We will send you a code</p>') +
    pg(5, 'Verify your email', 'Enter the code we sent to <b id="suSent"></b>',
      '<div class="su-f">' + inp('suCode', 'text', 'Code', 'inputmode="numeric" autocomplete="one-time-code" maxlength="10" spellcheck="false"') + '</div><p class="su-h"><button type="button" class="su-lk" data-act="resend">Send code again</button></p>') +
    pg(6, 'You are all set', 'Your account is ready', '');

  var root = document.createElement('div');
  root.id = 'su';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Create account');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = HTML;
  document.body.appendChild(root);
  var pgs = [].slice.call(root.querySelectorAll('.su-pg'));
  var ok = document.createElement('div');
  ok.className = 'su-ok';
  ok.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  pgs[5].insertBefore(ok, pgs[5].firstChild);

  var st = { cur: 0, fn: '', ln: '', dob: '', pw: '', email: '', sent: 0, busy: false };
  function toast(t, x, k) { if (window.showToast) window.showToast(t, x, k || 'err'); }
  function client() { return window.GOYAME_CLIENT(); }

  /* every move goes to the right: the old page leaves to the right, the next one comes in from the left */
  function go(n) {
    var cur = pgs[st.cur - 1], nx = pgs[n - 1];
    if (cur === nx) return;
    if (cur) {
      cur.classList.remove('on');
      cur.classList.add('out');
      setTimeout(function () {
        cur.classList.add('nt'); cur.classList.remove('out'); void cur.offsetWidth; cur.classList.remove('nt');
      }, 420);
    }
    nx.classList.remove('out');
    void nx.offsetWidth;
    nx.classList.add('on');
    st.cur = n;
    setTimeout(function () { var i = nx.querySelector('input'); if (i && st.cur === n) i.focus(); }, 400);
  }
  function open() {
    var h = document.querySelector('header');
    root.style.top = (h ? Math.round(h.getBoundingClientRect().bottom) : 0) + 'px';
    [].forEach.call(root.querySelectorAll('input'), function (i) { i.value = ''; if (i.classList.contains('pw')) i.type = 'password'; });
    [].forEach.call(root.querySelectorAll('.su-eye'), function (b) { b.innerHTML = EYE; });
    st.fn = ''; st.ln = ''; st.dob = ''; st.pw = ''; st.email = ''; st.cur = 0;
    root.classList.add('on');
    root.setAttribute('aria-hidden', 'false');
    go(1);
  }
  function close() {
    var p = pgs[st.cur - 1];
    if (p) { p.classList.remove('on'); p.classList.add('out'); }
    setTimeout(function () {
      root.classList.remove('on');
      root.setAttribute('aria-hidden', 'true');
      pgs.forEach(function (x) { x.classList.add('nt'); x.classList.remove('on', 'out'); void x.offsetWidth; x.classList.remove('nt'); });
      st.cur = 0;
      st.pw = '';
    }, 400);
  }

  function msg(e) {
    var m = String((e && e.message) || '');
    if (/signups? not allowed|not allowed for this/i.test(m)) return 'New accounts are turned off right now.';
    if (/rate limit|too many|seconds|security purposes/i.test(m)) return 'Too many tries. Wait a moment and try again.';
    if (/provider.*(disabled|not enabled)|email.*disabled/i.test(m)) return 'Email sign-up is not turned on yet.';
    if (/fetch|network|timeout/i.test(m)) return 'Could not reach the server. Check your internet and try again.';
    return m || 'Please try again.';
  }
  function run(btn, fn) {
    if (st.busy) return;
    if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
    st.busy = true; btn.disabled = true;
    Promise.resolve().then(fn).catch(function (e) { toast('Something Went Wrong', msg(e)); }).then(function () { st.busy = false; btn.disabled = false; });
  }

  var steps = {
    1: function () {
      var f = $('#suFn').value.trim(), l = $('#suLn').value.trim();
      if (!f) { toast('Something Went Wrong', 'Enter your first name.'); return; }
      st.fn = f; st.ln = l;
      go(2);
    },
    2: function () {
      var d = $('#suDob').value, today = new Date().toISOString().slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today || d < '1900-01-01') { toast('Something Went Wrong', 'Enter a valid date of birth.'); return; }
      st.dob = d;
      go(3);
    },
    3: function () {
      var a = $('#suPw').value, b = $('#suPw2').value;
      if (a.length < 8) { toast('Something Went Wrong', 'Use 8 or more characters.'); return; }
      if (a !== b) { toast('Something Went Wrong', 'The passwords do not match.'); return; }
      st.pw = a;
      go(4);
    },
    4: function () {
      var em = $('#suEm').value.trim().toLowerCase();
      if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em) || em.length > 180) { toast('Something Went Wrong', 'Enter a valid email.'); return; }
      var meta = { first_name: st.fn, last_name: st.ln, custom_name: (st.fn + ' ' + st.ln).trim(), birth_date: st.dob };
      return client().then(function (c) {
        return c.auth.signUp({ email: em, password: st.pw, options: { data: meta } });
      }).then(function (r) {
        if (r && r.error) throw r.error;
        var u = r && r.data && r.data.user;
        if (u && u.identities && u.identities.length === 0) {
          toast('Something Went Wrong', 'This email already has an account. Sign in instead.');
          return;
        }
        st.email = em;
        st.pw = '';
        st.sent = Date.now();
        if (r && r.data && r.data.session) { go(6); return; }
        $('#suSent').textContent = em;
        go(5);
      });
    },
    5: function () {
      var code = $('#suCode').value.replace(/\D/g, '');
      if (code.length < 6) { toast('Something Went Wrong', 'Enter the code from your email.'); return; }
      return client().then(function (c) { return c.auth.verifyOtp({ email: st.email, token: code, type: 'signup' }); }).then(function (r) {
        if (r && r.error) {
          if (/fetch|network|timeout/i.test(String(r.error.message))) throw r.error;
          toast('Something Went Wrong', 'Wrong code. Please try again.');
          return;
        }
        go(6);
      });
    },
    6: function () { window.location.replace(window.location.pathname); }
  };

  pgs.forEach(function (p) {
    p.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = Number(p.getAttribute('data-s'));
      run(p.querySelector('.su-next'), steps[n]);
    });
  });
  root.addEventListener('click', function (e) {
    var eye = e.target.closest('.su-eye');
    if (eye) {
      var i = eye.parentNode.querySelector('input'), show = i.type === 'password';
      i.type = show ? 'text' : 'password';
      eye.innerHTML = show ? EYE_OFF : EYE;
      eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      return;
    }
    var a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.getAttribute('data-act') === 'exit') close();
    else if (a.getAttribute('data-act') === 'resend') {
      if (Date.now() - st.sent < 30000) { toast('Please Wait', 'Wait a few seconds before asking for a new code.', 'inf'); return; }
      run(a, function () {
        return client().then(function (c) { return c.auth.resend({ type: 'signup', email: st.email }); }).then(function (r) {
          if (r && r.error) throw r.error;
          st.sent = Date.now();
          toast('Code Sent', 'We sent you a new code.', 'ok');
        });
      });
    }
  });

  /* entry on the login page */
  var choice = document.getElementById('authChoice');
  if (choice) {
    var p = document.createElement('p');
    p.className = 'su-entry';
    p.innerHTML = 'New to Galaxy? <button type="button" class="su-lk">Create account</button>';
    p.querySelector('button').addEventListener('click', function () {
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      open();
    });
    choice.appendChild(p);
  }
})();
