/* Create account: first name -> date of birth -> password -> email -> email code -> done.
   The account is created after the email step (signUp); the code from the email confirms it.
   Each step slides to the right. Needs Supabase: Email provider on, "Confirm email" on,
   "Allow new users to sign up" on, and the Confirm signup email template must contain {{ .Token }} (the code).

   Forgot password (same dialog, pages 7-10): email -> code from the email -> new password -> done.
   Needs the Supabase "Reset password" email template to contain {{ .Token }} (the code), like the signup one.
   The code proves the email is theirs, so after the new password is saved the person is signed in.

   Login page: email + password form on top, "Forgot password?" under it, then the Google / GitHub buttons.
   After a good login the page reloads; app.js sees the saved session and opens the app (same as Google / GitHub). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

  /* ---- Password strength: 8 bars. The password is accepted only when all 8 bars are full (green). ----
     Mix these and all 8 bars fill: 8+ characters, a small letter, a capital letter, a number, a symbol (like @ or !).
     Example that fills all 8 bars: Abcd@123
     Letters of every language count (Bengali too): checks use Unicode classes, not just A-Z.
     Bengali has no small/capital letters, so a Bengali letter counts for both of those bars.
     Passwords are normalized (NFC) so the same Bengali text typed on different keyboards is the same password.
     Supabase (bcrypt) keeps only the first 72 BYTES of a password; a Bengali letter is 3 bytes, so we check bytes. */
  function re(src, fb) { try { return new RegExp(src, 'u'); } catch (e) { return new RegExp(fb); } }
  var R_LOWER = re('\\p{Ll}', '[a-z]');
  var R_UPPER = re('\\p{Lu}', '[A-Z]');
  var R_CASELESS = re('\\p{Lo}', '[\\u0980-\\u09FF]');
  var R_DIGIT = re('\\p{Nd}', '[0-9\\u09E6-\\u09EF]');
  var R_SYMBOL = re('[\\p{P}\\p{S}]', '[^A-Za-z0-9\\u0980-\\u09FF\\s]');
  var COMMON = ['password', '12345678', '123456789', '1234567890', 'qwertyui', 'qwerty123', 'iloveyou', '11111111', 'abc12345', 'password1', 'admin123', 'letmein1', 'welcome1', '12341234'];
  var HINTS = [
    'Use at least 8 characters',
    'Add a small letter',
    'Add a capital letter',
    'Add a number',
    'Add a symbol like ! or @',
    'Use at least 5 different characters',
    'This password is too common',
    'Mix a small letter, capital letter, number and symbol'
  ];
  function nfc(s) { return s && s.normalize ? s.normalize('NFC') : s; }
  function utf8Len(s) {
    try { return new TextEncoder().encode(s).length; } catch (e) { return unescape(encodeURIComponent(s)).length; }
  }
  function pwCheck(p) {
    var chars = Array.from(p), n = chars.length, low = p.toLowerCase(), seen = {}, u = 0;
    chars.forEach(function (c) { if (!seen[c]) { seen[c] = 1; u++; } });
    var hasLow = R_LOWER.test(p) || R_CASELESS.test(p);
    var hasUp = R_UPPER.test(p) || R_CASELESS.test(p);
    var hasNum = R_DIGIT.test(p);
    var hasSym = R_SYMBOL.test(p);
    var ok = [
      n >= 8,
      hasLow,
      hasUp,
      hasNum,
      hasSym,
      u >= 5,
      n >= 6 && COMMON.indexOf(low) < 0,
      hasLow && hasUp && hasNum && hasSym
    ];
    var score = 0, hint = '';
    ok.forEach(function (v, i) { if (v) score++; else if (!hint) hint = HINTS[i]; });
    return { score: score, hint: hint, tooLong: utf8Len(p) > 72 };
  }
  var TOO_LONG = 'Too long. Bengali letters take more space, so use a shorter password.';

  function inp(id, type, ph, extra) {
    return '<input class="su-i' + ((extra || '').indexOf('pw') > -1 ? ' pw' : '') + '" id="' + id + '" type="' + type + '" placeholder="' + ph + '" aria-label="' + ph + '" ' + (extra || '').replace(' pw', '') + '>';
  }
  function pg(n, title, sub, body, bar) {
    return '<form class="su-pg" data-s="' + n + '" novalidate><h2 class="su-t">' + title + '</h2><p class="su-u">' + sub + '</p>' + body +
      '<div class="su-bar">' + (bar || '') + '<button type="submit" class="su-next">' + (n === 6 || n === 10 ? 'Go to Galaxy' : 'Next') + '</button></div></form>';
  }
  var eyeBtn = '<button type="button" class="su-eye" aria-label="Show password">' + EYE + '</button>';
  function meter(a, b) {
    return '<div class="su-m" id="' + a + '" data-l="0" role="img" aria-label="Password strength"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="su-mt" id="' + b + '" aria-live="polite"></p>';
  }
  var HTML =
    pg(1, 'Create an account', 'Enter your name',
      '<div class="su-f">' + inp('suFn', 'text', 'First name', 'autocomplete="given-name" maxlength="40"') + '</div>' +
      '<div class="su-f">' + inp('suLn', 'text', 'Last name (optional)', 'autocomplete="family-name" maxlength="40"') + '</div>',
      '<button type="button" class="su-lk" data-act="exit">Sign in instead</button>') +
    pg(2, 'Date of birth', 'Enter your birthday',
      '<div class="su-f">' + inp('suDob', 'date', 'Date of birth', 'autocomplete="bday"') + '</div>') +
    pg(3, 'Create a password', 'Fill all 8 bars to continue',
      '<div class="su-f">' + inp('suPw', 'password', 'Password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>' +
      meter('suMeter', 'suMeterT') +
      '<div class="su-f">' + inp('suPw2', 'password', 'Confirm password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>') +
    pg(4, 'Enter your email', 'We will use it to sign you in',
      '<div class="su-f">' + inp('suEm', 'email', 'Email', 'inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="180"') + '</div><p class="su-h">We will send you a code</p>') +
    pg(5, 'Verify your email', 'Enter the code we sent to <b id="suSent"></b>',
      '<div class="su-f">' + inp('suCode', 'text', 'Code', 'inputmode="numeric" autocomplete="one-time-code" maxlength="10" spellcheck="false"') + '</div><p class="su-h"><button type="button" class="su-lk" data-act="resend">Send code again</button></p>') +
    pg(6, 'You are all set', 'Your account is ready', '') +
    /* ---- Forgot password ---- */
    pg(7, 'Forgot password', 'Enter your email and we will send you a code',
      '<div class="su-f">' + inp('suFe', 'email', 'Email', 'inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="180"') + '</div><p class="su-h">We will send you a code</p>',
      '<button type="button" class="su-lk" data-act="exit">Back to sign in</button>') +
    pg(8, 'Check your email', 'Enter the code we sent to <b id="suSentF"></b>',
      '<div class="su-f">' + inp('suFc', 'text', 'Code', 'inputmode="numeric" autocomplete="one-time-code" maxlength="10" spellcheck="false"') + '</div><p class="su-h"><button type="button" class="su-lk" data-act="fresend">Send code again</button></p>') +
    pg(9, 'New password', 'Fill all 8 bars to continue',
      '<div class="su-f">' + inp('suNp', 'password', 'New password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>' +
      meter('suMeter2', 'suMeterT2') +
      '<div class="su-f">' + inp('suNp2', 'password', 'Confirm new password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>') +
    pg(10, 'Password changed', 'You are signed in with your new password', '');

  var root = document.createElement('div');
  root.id = 'su';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Create account');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = HTML;
  document.body.appendChild(root);
  var pgs = [].slice.call(root.querySelectorAll('.su-pg'));
  var OK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  [5, 9].forEach(function (i) {
    var ok = document.createElement('div');
    ok.className = 'su-ok';
    ok.innerHTML = OK_SVG;
    pgs[i].insertBefore(ok, pgs[i].firstChild);
  });

  var st = { cur: 0, fn: '', ln: '', dob: '', pw: '', email: '', sent: 0, fem: '', fsent: 0, busy: false };
  function toast(t, x, k) { if (window.showToast) window.showToast(t, x, k || 'err'); }
  function client() { return window.GOYAME_CLIENT(); }

  /* fills the 8 bars (red -> orange -> yellow -> green) and shows what to fix next */
  function paintMeter(p, mid, tid) {
    var m = $('#' + mid, root), t = $('#' + tid, root);
    if (!m || !t) return;
    var r = pwCheck(p || '');
    var score = p ? r.score : 0;
    [].forEach.call(m.children, function (b, i) { b.className = i < score ? 'on' : ''; });
    m.setAttribute('data-l', String(score));
    m.setAttribute('aria-label', 'Password strength: ' + score + ' of 8');
    t.textContent = !p ? 'Type a password' : r.tooLong ? TOO_LONG : score === 8 ? 'Strong password' : r.hint;
  }
  /* the same checks for the signup password and the new password */
  function pwProblem(a, b) {
    var r = pwCheck(a);
    if (r.tooLong) return TOO_LONG;
    if (r.score < 8) return 'Fill all 8 bars first. ' + (r.hint || 'Make the password stronger') + '.';
    if (a !== b) return 'The passwords do not match.';
    return '';
  }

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
  /* first = 1 opens Create account, 7 opens Forgot password */
  function open(first) {
    var h = document.querySelector('header');
    root.style.top = (h ? Math.round(h.getBoundingClientRect().bottom) : 0) + 'px';
    root.setAttribute('aria-label', first === 7 ? 'Forgot password' : 'Create account');
    [].forEach.call(root.querySelectorAll('input'), function (i) { i.value = ''; if (i.classList.contains('pw')) i.type = 'password'; });
    [].forEach.call(root.querySelectorAll('.su-eye'), function (b) { b.innerHTML = EYE; });
    st.fn = ''; st.ln = ''; st.dob = ''; st.pw = ''; st.email = ''; st.fem = ''; st.cur = 0;
    paintMeter('', 'suMeter', 'suMeterT');
    paintMeter('', 'suMeter2', 'suMeterT2');
    root.classList.add('on');
    root.setAttribute('aria-hidden', 'false');
    go(first || 1);
  }
  function close() {
    var p = pgs[st.cur - 1];
    /* closed after the code was accepted but before the new password was saved: do not stay signed in */
    if (st.cur === 9) { try { client().then(function (c) { return c.auth.signOut({ scope: 'local' }); }).catch(function () {}); } catch (e) {} }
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
    if (/invalid login credentials/i.test(m)) return 'Wrong email or password.';
    if (/email not confirmed/i.test(m)) return 'Your email is not confirmed yet. Check your inbox for the code.';
    if (/signups? not allowed|not allowed for this/i.test(m)) return 'New accounts are turned off right now.';
    if (/rate limit|too many|seconds|security purposes/i.test(m)) return 'Too many tries. Wait a moment and try again.';
    if (/provider.*(disabled|not enabled)|email.*disabled/i.test(m)) return 'Email sign-up is not turned on yet.';
    if (/different from the old|same_password|same password/i.test(m)) return 'Choose a password you have not used before.';
    if (/fetch|network|timeout/i.test(m)) return 'Could not reach the server. Check your internet and try again.';
    return m || 'Please try again.';
  }
  /* wait = a short loading (spinner on the button) before the step runs and the page slides */
  function run(btn, fn, wait) {
    if (st.busy) return;
    if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
    st.busy = true; btn.disabled = true; btn.classList.add('ld');
    new Promise(function (r) { setTimeout(r, wait || 0); }).then(function () { return fn(); })
      .catch(function (e) { toast('Something Went Wrong', msg(e)); })
      .then(function () { st.busy = false; btn.disabled = false; btn.classList.remove('ld'); });
  }
  function validEmail(em) { return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em) && em.length <= 180; }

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
      var a = nfc($('#suPw').value), b = nfc($('#suPw2').value), bad = pwProblem(a, b);
      if (bad) { toast('Something Went Wrong', bad); return; }
      st.pw = a;
      go(4);
    },
    4: function () {
      var em = $('#suEm').value.trim().toLowerCase();
      if (!validEmail(em)) { toast('Something Went Wrong', 'Enter a valid email.'); return; }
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
    6: function () { window.location.replace(window.location.pathname); },
    /* forgot password: email -> code */
    7: function () {
      var em = $('#suFe').value.trim().toLowerCase();
      if (!validEmail(em)) { toast('Something Went Wrong', 'Enter a valid email.'); return; }
      return client().then(function (c) { return c.auth.resetPasswordForEmail(em); }).then(function (r) {
        if (r && r.error) throw r.error;
        st.fem = em;
        st.fsent = Date.now();
        $('#suSentF').textContent = em;
        go(8);
      });
    },
    /* forgot password: code -> new password page */
    8: function () {
      var code = $('#suFc').value.replace(/\D/g, '');
      if (code.length < 6) { toast('Something Went Wrong', 'Enter the code from your email.'); return; }
      return client().then(function (c) { return c.auth.verifyOtp({ email: st.fem, token: code, type: 'recovery' }); }).then(function (r) {
        if (r && r.error) {
          if (/fetch|network|timeout/i.test(String(r.error.message))) throw r.error;
          toast('Something Went Wrong', 'Wrong code. Please try again.');
          return;
        }
        go(9);
      });
    },
    /* forgot password: save the new password */
    9: function () {
      var a = nfc($('#suNp').value), b = nfc($('#suNp2').value), bad = pwProblem(a, b);
      if (bad) { toast('Something Went Wrong', bad); return; }
      return client().then(function (c) { return c.auth.updateUser({ password: a }); }).then(function (r) {
        if (r && r.error) throw r.error;
        go(10);
      });
    },
    10: function () { window.location.replace(window.location.pathname); }
  };

  pgs.forEach(function (p) {
    p.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = Number(p.getAttribute('data-s'));
      run(p.querySelector('.su-next'), steps[n], n < 4 ? 550 : 0);
    });
  });
  /* the meters follow every kind of change: typing, keyboard suggestions, autofill, Bengali keyboards */
  function onPw(e) {
    var id = e.target && e.target.id;
    if (id === 'suPw') paintMeter(nfc(e.target.value), 'suMeter', 'suMeterT');
    else if (id === 'suNp') paintMeter(nfc(e.target.value), 'suMeter2', 'suMeterT2');
  }
  ['input', 'keyup', 'change', 'compositionend', 'paste'].forEach(function (ev) {
    root.addEventListener(ev, function (e) { if (ev === 'paste') setTimeout(function () { onPw(e); }, 0); else onPw(e); });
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
    var act = a.getAttribute('data-act');
    if (act === 'exit') close();
    else if (act === 'resend') {
      if (Date.now() - st.sent < 30000) { toast('Please Wait', 'Wait a few seconds before asking for a new code.', 'inf'); return; }
      run(a, function () {
        return client().then(function (c) { return c.auth.resend({ type: 'signup', email: st.email }); }).then(function (r) {
          if (r && r.error) throw r.error;
          st.sent = Date.now();
          toast('Code Sent', 'We sent you a new code.', 'ok');
        });
      });
    } else if (act === 'fresend') {
      if (Date.now() - st.fsent < 30000) { toast('Please Wait', 'Wait a few seconds before asking for a new code.', 'inf'); return; }
      run(a, function () {
        return client().then(function (c) { return c.auth.resetPasswordForEmail(st.fem); }).then(function (r) {
          if (r && r.error) throw r.error;
          st.fsent = Date.now();
          toast('Code Sent', 'We sent you a new code.', 'ok');
        });
      });
    }
  });

  /* ---- Login page: email + password on top, "Forgot password?" under it, then Google / GitHub ---- */
  var choice = document.getElementById('authChoice');
  if (choice) {
    var form = document.createElement('form');
    form.className = 'lg-form';
    form.setAttribute('novalidate', '');
    form.innerHTML =
      '<div class="su-f">' + inp('lgEm', 'email', 'Email', 'inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="180"') + '</div>' +
      '<div class="su-f">' + inp('lgPw', 'password', 'Password', 'autocomplete="current-password" maxlength="72" pw') + eyeBtn + '</div>' +
      '<button type="submit" class="auth-btn lg-go"><span>Log in</span></button>' +
      '<p class="lg-fp"><button type="button" class="su-lk">Forgot password?</button></p>';
    var or = document.createElement('div');
    or.className = 'auth-or';
    or.setAttribute('role', 'separator');
    or.setAttribute('aria-label', 'or');
    or.innerHTML = '<span>OR</span>';
    choice.insertBefore(or, choice.firstChild);
    choice.insertBefore(form, choice.firstChild);

    var lgEye = form.querySelector('.su-eye'), lgPw = form.querySelector('#lgPw'), lgEm = form.querySelector('#lgEm'), lgGo = form.querySelector('.lg-go'), lgBusy = false;
    lgEye.addEventListener('click', function () {
      var show = lgPw.type === 'password';
      lgPw.type = show ? 'text' : 'password';
      lgEye.innerHTML = show ? EYE_OFF : EYE;
      lgEye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
    form.querySelector('.lg-fp .su-lk').addEventListener('click', function () {
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      open(7);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (lgBusy) return;
      var em = lgEm.value.trim().toLowerCase(), pw = nfc(lgPw.value);
      if (!validEmail(em)) { toast('Something Went Wrong', 'Enter a valid email.'); return; }
      if (!pw) { toast('Something Went Wrong', 'Enter your password.'); return; }
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      lgBusy = true; lgGo.disabled = true; lgGo.classList.add('ld');
      var good = false;
      client().then(function (c) { return c.auth.signInWithPassword({ email: em, password: pw }); }).then(function (r) {
        if (r && r.error) throw r.error;
        good = true;
        /* the session is saved; reloading lets app.js check access and open the app */
        window.location.replace(window.location.pathname);
      }).catch(function (err) {
        toast('Something Went Wrong', msg(err));
      }).then(function () {
        if (good) return;
        lgBusy = false; lgGo.disabled = false; lgGo.classList.remove('ld');
      });
    });
  }

  /* entry on the login page: "Create account" in the bottom right corner */
  var login = document.getElementById('login') || choice;
  if (login) {
    var p = document.createElement('p');
    p.className = 'su-entry';
    p.innerHTML = 'New to Galaxy? <button type="button" class="su-lk">Create account</button>';
    p.querySelector('button').addEventListener('click', function () {
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      open(1);
    });
    login.appendChild(p);
  }
})();
