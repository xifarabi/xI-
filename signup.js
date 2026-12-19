/* Create account: first name -> date of birth -> password -> email -> email code -> done.
   The account is created after the email step (signUp); the code from the email confirms it.
   Each step slides to the right. Needs Supabase: Email provider on, "Confirm email" on,
   "Allow new users to sign up" on, and the Confirm signup email template must contain {{ .Token }} (the code). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

  /* ---- Password strength: 8 bars. The password is accepted only when all 8 bars are full (green). ----
     Letters of every language count (Bengali too): checks use Unicode classes, not just A-Z.
     Bengali has no capital letters, so Bengali letters count for the "capital letter" bar.
     Passwords are normalized (NFC) so the same Bengali text typed on different keyboards is the same password.
     Supabase (bcrypt) keeps only the first 72 BYTES of a password; a Bengali letter is 3 bytes, so we check bytes. */
  function re(src, fb) { try { return new RegExp(src, 'u'); } catch (e) { return new RegExp(fb); } }
  var R_LETTER = re('\\p{L}', '[A-Za-z\\u0980-\\u09FF]');
  var R_UPPER = re('\\p{Lu}', '[A-Z]');
  var R_CASELESS = re('\\p{Lo}', '[\\u0980-\\u09FF]');
  var R_DIGIT = re('\\p{Nd}', '[0-9\\u09E6-\\u09EF]');
  var R_SYMBOL = re('[\\p{P}\\p{S}]', '[^A-Za-z0-9\\u0980-\\u09FF\\s]');
  var R_SEQ = /0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv|\u09E6\u09E7\u09E8\u09E9|\u09E7\u09E8\u09E9\u09EA|\u09E8\u09E9\u09EA\u09EB|\u09E9\u09EA\u09EB\u09EC|\u09EA\u09EB\u09EC\u09ED|\u09EB\u09EC\u09ED\u09EE|\u09EC\u09ED\u09EE\u09EF/;
  var COMMON = ['password', '12345678', '123456789', '1234567890', 'qwertyui', 'qwerty123', 'iloveyou', '11111111', 'abc12345', 'password1', 'admin123', 'letmein1', 'welcome1', '12341234'];
  var HINTS = [
    'Use at least 8 characters',
    'Use at least 12 characters',
    'Add a letter',
    'Add a capital letter',
    'Add a number',
    'Add a symbol like ! or @',
    'Avoid repeated or simple patterns',
    'Avoid common words and your name'
  ];
  function nfc(s) { return s && s.normalize ? s.normalize('NFC') : s; }
  function utf8Len(s) {
    try { return new TextEncoder().encode(s).length; } catch (e) { return unescape(encodeURIComponent(s)).length; }
  }
  function pwCheck(p) {
    var chars = Array.from(p), n = chars.length, low = p.toLowerCase(), seen = {}, u = 0;
    var fn = (st.fn || '').toLowerCase();
    chars.forEach(function (c) { if (!seen[c]) { seen[c] = 1; u++; } });
    var ok = [
      n >= 8,
      n >= 12,
      R_LETTER.test(p),
      R_UPPER.test(p) || R_CASELESS.test(p),
      R_DIGIT.test(p),
      R_SYMBOL.test(p),
      u >= 6 && !/(.)\1\1/.test(p) && !R_SEQ.test(low),
      COMMON.indexOf(low) < 0 && low.indexOf('password') < 0 && !(fn.length >= 3 && low.indexOf(fn) > -1)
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
      '<div class="su-bar">' + (bar || '') + '<button type="submit" class="su-next">' + (n === 6 ? 'Go to Galaxy' : 'Next') + '</button></div></form>';
  }
  var eyeBtn = '<button type="button" class="su-eye" aria-label="Show password">' + EYE + '</button>';
  var METER = '<div class="su-m" id="suMeter" data-l="0" role="img" aria-label="Password strength"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="su-mt" id="suMeterT" aria-live="polite"></p>';
  var HTML =
    pg(1, 'Create an account', 'Enter your name',
      '<div class="su-f">' + inp('suFn', 'text', 'First name', 'autocomplete="given-name" maxlength="40"') + '</div>' +
      '<div class="su-f">' + inp('suLn', 'text', 'Last name (optional)', 'autocomplete="family-name" maxlength="40"') + '</div>',
      '<button type="button" class="su-lk" data-act="exit">Sign in instead</button>') +
    pg(2, 'Date of birth', 'Enter your birthday',
      '<div class="su-f">' + inp('suDob', 'date', 'Date of birth', 'autocomplete="bday"') + '</div>') +
    pg(3, 'Create a password', 'Fill all 8 bars to continue',
      '<div class="su-f">' + inp('suPw', 'password', 'Password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>' +
      METER +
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

  /* fills the 8 bars (red -> orange -> yellow -> green) and shows what to fix next */
  function paintMeter(p) {
    var m = $('#suMeter', root), t = $('#suMeterT', root);
    if (!m || !t) return;
    var r = pwCheck(p || '');
    var score = p ? r.score : 0;
    [].forEach.call(m.children, function (b, i) { b.className = i < score ? 'on' : ''; });
    m.setAttribute('data-l', String(score));
    m.setAttribute('aria-label', 'Password strength: ' + score + ' of 8');
    t.textContent = !p ? 'Type a password' : r.tooLong ? TOO_LONG : score === 8 ? 'Strong password' : r.hint;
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
  function open() {
    var h = document.querySelector('header');
    root.style.top = (h ? Math.round(h.getBoundingClientRect().bottom) : 0) + 'px';
    [].forEach.call(root.querySelectorAll('input'), function (i) { i.value = ''; if (i.classList.contains('pw')) i.type = 'password'; });
    [].forEach.call(root.querySelectorAll('.su-eye'), function (b) { b.innerHTML = EYE; });
    st.fn = ''; st.ln = ''; st.dob = ''; st.pw = ''; st.email = ''; st.cur = 0;
    paintMeter('');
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
  /* wait = a short loading (spinner on the button) before the step runs and the page slides */
  function run(btn, fn, wait) {
    if (st.busy) return;
    if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
    st.busy = true; btn.disabled = true; btn.classList.add('ld');
    new Promise(function (r) { setTimeout(r, wait || 0); }).then(function () { return fn(); })
      .catch(function (e) { toast('Something Went Wrong', msg(e)); })
      .then(function () { st.busy = false; btn.disabled = false; btn.classList.remove('ld'); });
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
      var a = nfc($('#suPw').value), b = nfc($('#suPw2').value), r = pwCheck(a);
      if (r.tooLong) { toast('Something Went Wrong', TOO_LONG); return; }
      if (r.score < 8) { toast('Something Went Wrong', 'Fill all 8 bars first. ' + (r.hint || 'Make the password stronger') + '.'); return; }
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
      run(p.querySelector('.su-next'), steps[n], n < 4 ? 550 : 0);
    });
  });
  /* the meter follows every kind of change: typing, keyboard suggestions, autofill, Bengali keyboards */
  function onPw(e) {
    if (e.target && e.target.id === 'suPw') paintMeter(nfc(e.target.value));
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

  /* entry on the login page: bottom right corner of the page */
  var login = document.getElementById('login') || document.getElementById('authChoice');
  if (login) {
    var p = document.createElement('p');
    p.className = 'su-entry';
    p.innerHTML = 'New to Galaxy? <button type="button" class="su-lk">Create account</button>';
    p.querySelector('button').addEventListener('click', function () {
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      open();
    });
    login.appendChild(p);
  }
})();
