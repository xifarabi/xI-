/* Login page link (bottom right): "Already have an account?" opens this dialog on the Log in form (page 11).
   Log in form: email + password. Right under them, on the left: "Forgot password?", and a bit lower "Create account" (opens page 1).
   The dialog covers the whole screen (no site name on top) on every page.
   The back arrow at the top of each page (su-back.js) and the phone's own Back button step back
   (Create account / Forgot password -> Log in -> login page).

   Create account (pages 1-6): first name -> birthday + gender -> password -> email -> email code -> done.
   Page 2 has four separate boxes in one line: day, month, year and gender. Under 18 is not allowed:
   the message comes as the same site notification as every other message (slides up from the bottom).
   The account is created after the email step (signUp); the code from the email confirms it.
   Going forward, the page on screen slides out to the LEFT and the next page comes in from the RIGHT.
   Going back (the phone's Back button, Cancel, Back to log in) it is the other way round: the page on screen slides out
   to the RIGHT and the previous page comes in from the LEFT. Needs Supabase: Email provider on, "Confirm email" on,
   "Allow new users to sign up" on, and the Confirm signup email template must contain {{ .Token }} (the code).

   Forgot password (pages 7-10): email -> code from the email -> new password -> done.
   Needs the Supabase "Reset password" email template to contain {{ .Token }} (the code), like the signup one.
   The code proves the email is theirs, so after the new password is saved the person is signed in.

   Settings (side panel in the app): one row is added under Language, "Change password" (there is no separate Forgot password row).
   - Change password is page 12: current password + new password (8 bars) + confirm, then page 10 ("Password changed").
     The current password is checked with a separate short-lived client, so the person's own sign-in is not touched.
     On page 12, right under the Confirm password box (on the left, with a small gap), is "Forgot password?": it opens the
     SAME pages 7-10 as the login page (one flow), with the person's own email already filled in. Back returns to page 12.
   - People who signed in only with Google or GitHub have no password: "Change password" opens the Forgot password pages
     (7-10) straight away, with their email filled in, so they can set one with the code from the email.
   These pages open above the settings panel (higher z-index). The back arrow / the phone's Back button returns to the settings panel.

   Bot check (Cloudflare Turnstile): sign up, log in, forgot password and "send code again" send a Turnstile token
   to Supabase (captchaToken). The token is made in the background as soon as the dialog opens (and again right after
   each use), so the button does not wait for the check. The Site key below is public. The Secret key is NOT in this file
   and must never be put on GitHub: it only goes into Supabase (Authentication > Attack Protection > Captcha protection > Turnstile).

   Steadiness fixes (sign-up):
   - A step that gets no answer for 45 seconds stops with "Could not reach the server" and the button works again
     (before, a slow network could leave the button spinning until the page was reloaded).
   - Going Back from the code page and pressing Next again with the same email and password does NOT create the account
     a second time (a second sign-up sent a new code, made the first code useless and hit Supabase's 60-second limit).
     It just returns to the code page.
   - "Send code again" waits 60 seconds (Supabase's own limit for one person), not 30, and says how many seconds are left.

   Refresh keeps the page (this tab only, sessionStorage key gx_su_keep):
   - While the dialog is open, the page number and what was typed (names, birthday, gender, emails, the code page's email) are
     saved. After a refresh the dialog opens again on the same page with the same answers, so nobody starts from the login page again.
     The page is simply THERE (no slide) and the dialog fades in softly, so there is no sudden black flash.
   - PASSWORDS ARE NEVER SAVED. If the refresh happens on the email page (4), which needs the password from page 3,
     the dialog returns to the password page (3) and says so. Pages 6, 9, 10 and 12 are not restored
     (the person is already signed in there, or the page only makes sense inside the app).
   - The saved page is removed when the dialog is closed, after a good login or sign-up, and when it was opened from Settings.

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
  /* a drop-down box; opts = [[value, label], ...] */
  function sel(id, ph, opts) {
    return '<select class="su-i su-sel" id="' + id + '" aria-label="' + ph + '" required><option value="" selected disabled hidden>' + ph + '</option>' +
      opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>';
  }
  /* short month names, so the month box fits next to day, year and gender in one line */
  var DAYS = [], MONTHS = [], YEARS = [], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  (function () {
    var y, i, now = new Date().getFullYear();
    for (i = 1; i <= 31; i++) DAYS.push([i, i]);
    for (i = 0; i < 12; i++) MONTHS.push([i + 1, MN[i]]);
    for (y = now; y >= 1900; y--) YEARS.push([y, y]);
  })();
  var GENDERS = [['male', 'Male'], ['female', 'Female'], ['other', 'Other']];
  function pg(n, title, sub, body, bar) {
    return '<form class="su-pg" data-s="' + n + '" novalidate><h2 class="su-t">' + title + '</h2><p class="su-u">' + sub + '</p>' + body +
      '<div class="su-bar">' + (bar || '') + '<button type="submit" class="su-next">' + (n === 6 || n === 10 ? 'Go to Galaxy' : n === 11 ? 'Log in' : n === 12 ? 'Save' : 'Next') + '</button></div></form>';
  }
  var eyeBtn = '<button type="button" class="su-eye" aria-label="Show password">' + EYE + '</button>';
  function meter(a, b) {
    return '<div class="su-m" id="' + a + '" data-l="0" role="img" aria-label="Password strength"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="su-mt" id="' + b + '" aria-live="polite"></p>';
  }
  var HTML =
    pg(1, 'Create an account', 'Enter your name',
      '<div class="su-f">' + inp('suFn', 'text', 'First name', 'autocomplete="given-name" maxlength="40"') + '</div>' +
      '<div class="su-f">' + inp('suLn', 'text', 'Last name (optional)', 'autocomplete="family-name" maxlength="40"') + '</div>') +
    pg(2, 'Date of birth', 'Enter your birthday and gender',
      '<div class="su-row"><div class="su-f">' + sel('suD', 'Day', DAYS) + '</div><div class="su-f">' + sel('suM', 'Month', MONTHS) + '</div><div class="su-f">' + sel('suY', 'Year', YEARS) + '</div><div class="su-f">' + sel('suG', 'Gender', GENDERS) + '</div></div>') +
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
      '<div class="su-f">' + inp('suFe', 'email', 'Email', 'inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="180"') + '</div><p class="su-h">We will send you a code</p>') +
    pg(8, 'Check your email', 'Enter the code we sent to <b id="suSentF"></b>',
      '<div class="su-f">' + inp('suFc', 'text', 'Code', 'inputmode="numeric" autocomplete="one-time-code" maxlength="10" spellcheck="false"') + '</div><p class="su-h"><button type="button" class="su-lk" data-act="fresend">Send code again</button></p>') +
    pg(9, 'New password', 'Fill all 8 bars to continue',
      '<div class="su-f">' + inp('suNp', 'password', 'New password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>' +
      meter('suMeter2', 'suMeterT2') +
      '<div class="su-f">' + inp('suNp2', 'password', 'Confirm new password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>') +
    pg(10, 'Password changed', 'You are signed in with your new password', '') +
    /* ---- Log in: Forgot password right under the fields (left), Create account a bigger gap lower ---- */
    pg(11, 'Log in', 'Enter your email and password',
      '<div class="su-f">' + inp('suLe', 'email', 'Email', 'inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="180"') + '</div>' +
      '<div class="su-f">' + inp('suLp', 'password', 'Password', 'autocomplete="current-password" maxlength="72" pw') + eyeBtn + '</div>',
      '<div class="su-lc"><button type="button" class="su-lk" data-act="forgot">Forgot password?</button><button type="button" class="su-lk" data-act="signup">Create account</button></div>') +
    /* ---- Change password (opened from Settings): current password, new password, confirm.
       "Forgot password?" sits right under the Confirm password box, on the left, with a small gap ---- */
    pg(12, 'Change password', 'Enter your current password and a new one',
      '<div class="su-f">' + inp('suCp', 'password', 'Current password', 'autocomplete="current-password" maxlength="72" pw') + eyeBtn + '</div>' +
      '<div class="su-f">' + inp('suCn', 'password', 'New password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>' +
      meter('suMeter3', 'suMeterT3') +
      '<div class="su-f">' + inp('suCn2', 'password', 'Confirm new password', 'autocomplete="new-password" maxlength="72" pw') + eyeBtn + '</div>' +
      '<p class="su-h" style="margin:16px 0 0;text-align:left"><button type="button" class="su-lk" data-act="cpforgot">Forgot password?</button></p>');

  var root = document.createElement('div');
  root.id = 'su';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Log in');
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

  /* app = true while the dialog was opened from the Settings panel (the person is already signed in)
     fromCp = true while the Forgot password pages were opened from the Change password page (Back returns there)
     pwSent = the password the account was created with in this dialog (kept only in memory, cleared when the dialog closes);
     it lets "Back, then Next" on the email page return to the code page without creating the account a second time */
  var st = { cur: 0, fn: '', ln: '', dob: '', gender: '', pw: '', pwSent: '', email: '', sent: 0, fem: '', fsent: 0, busy: false, app: false, fromCp: false };
  /* every message (wrong password, under 18, wrong code ...) uses the site notification that slides up from the bottom */
  function toast(t, x, k) { if (window.showToast) window.showToast(t, x, k || 'err'); }
  function client() { return window.GOYAME_CLIENT(); }

  /* ---- Refresh keeps the page ----
     The page number and what was typed are saved in this tab (sessionStorage), never any password.
     Pages that must not come back after a refresh: 6, 9, 10 (the person is signed in there) and 12 (needs the app). */
  var KEEP = 'gx_su_keep';
  var SAVE_IDS = ['suFn', 'suLn', 'suD', 'suM', 'suY', 'suG', 'suEm', 'suFe', 'suLe'];
  var NOKEEP = { 6: 1, 9: 1, 10: 1, 12: 1 };
  function keepGet() { try { return JSON.parse(sessionStorage.getItem(KEEP) || 'null'); } catch (e) { return null; } }
  function keepClear() { try { sessionStorage.removeItem(KEEP); } catch (e) {} }
  function keepSave() {
    if (!st.cur || NOKEEP[st.cur] || st.app) { keepClear(); return; }
    var f = {};
    SAVE_IDS.forEach(function (id) { var el = document.getElementById(id); if (el && el.value) f[id] = el.value; });
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({
        p: st.cur, f: f,
        s: { fn: st.fn, ln: st.ln, dob: st.dob, gender: st.gender, email: st.email, fem: st.fem, sent: st.sent, fsent: st.fsent }
      }));
    } catch (e) {}
  }

  /* ---- Cloudflare Turnstile (bot check) ----
     The check is invisible; a small box shows above the buttons only if Cloudflare wants the person to tap.
     If the check cannot run (blocked, offline, wrong key), no token is sent and Supabase decides:
     with Captcha protection off the action works, with it on Supabase refuses it.
     A token works once and lives about 5 minutes, so one is made in the background when the dialog opens
     and a new one right after each use: pressing Log in / Next does not wait for the check. */
  var TS_KEY = '0x4AAAAAAG4XGeryDBVumm0d';
  var TS_FRESH = 240000;
  var tsBox = document.createElement('div');
  tsBox.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:5';
  root.appendChild(tsBox);
  var tsLoad = null, tsPre = null, tsAt = 0;
  function tsScript() {
    if (window.turnstile) return Promise.resolve();
    if (tsLoad) return tsLoad;
    tsLoad = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { tsLoad = null; rej(new Error('script')); };
      document.head.appendChild(s);
    });
    return tsLoad;
  }
  /* runs one check and gives back its token ('' if it could not be done) */
  function captchaRun() {
    return tsScript().then(function () {
      return new Promise(function (res) {
        var id = null, done = false, timer = 0;
        function end(tok) {
          if (done) return;
          done = true; clearTimeout(timer);
          try { if (id !== null) window.turnstile.remove(id); } catch (e) {}
          tsBox.innerHTML = '';
          res(tok || '');
        }
        timer = setTimeout(function () { end(''); }, 40000);
        try {
          id = window.turnstile.render(tsBox, {
            sitekey: TS_KEY, theme: 'dark', appearance: 'interaction-only',
            callback: function (t) { end(t); },
            'error-callback': function () { end(''); return true; }
          });
        } catch (e) { end(''); }
      });
    }).catch(function () { return ''; });
  }
  /* starts a check in the background (does nothing if one is already waiting and still fresh) */
  function tsWarm() {
    if (tsPre && Date.now() - tsAt < TS_FRESH) return;
    tsAt = Date.now();
    tsPre = captchaRun();
  }
  /* takes the ready token (or waits for the one that is being made, or makes one now), then starts the next one */
  function captcha() {
    var p = (tsPre && Date.now() - tsAt < TS_FRESH) ? tsPre : captchaRun();
    tsPre = null;
    return p.then(function (tok) {
      if (root.classList.contains('on')) setTimeout(tsWarm, 0);
      return tok;
    });
  }
  /* gets a token (each one works once), then runs fn(supabaseClient, token) */
  function withCap(fn) {
    return captcha().then(function (tok) {
      return client().then(function (c) { return fn(c, tok || undefined); });
    });
  }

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

  /* Going forward (back = false): the page on screen leaves to the LEFT and the next page comes in from the RIGHT.
     Going back (back = true): the page on screen leaves to the RIGHT and the previous page comes in from the LEFT.
     inst = true: the page is simply there, with no slide (used when the dialog is opened again after a refresh).
     Classes (see signup.css): .on = on screen, .out = leaving (to the left), .out.rv = leaving to the right,
     .lf = waiting on the left (so a page can come in from the left), .nt = no animation (used to jump to a start position). */
  function go(n, back, inst) {
    var cur = pgs[st.cur - 1], nx = pgs[n - 1];
    if (cur === nx) return;
    /* leaving the new-password page after the code was accepted: do not stay signed in
       (not when the person was already signed in and came from Settings) */
    if (st.cur === 9 && n !== 10 && !st.app) { try { client().then(function (c) { return c.auth.signOut({ scope: 'local' }); }).catch(function () {}); } catch (e) {} }
    if (cur) {
      cur.classList.remove('on');
      if (back) cur.classList.add('rv'); else cur.classList.remove('rv');
      cur.classList.add('out');
      setTimeout(function () {
        cur.classList.add('nt'); cur.classList.remove('out', 'rv', 'lf'); void cur.offsetWidth; cur.classList.remove('nt');
      }, 420);
    }
    /* put the incoming page at its start position without animation: left when going back, right (the default) when going forward */
    nx.classList.remove('out', 'rv');
    nx.classList.add('nt');
    if (back) nx.classList.add('lf'); else nx.classList.remove('lf');
    void nx.offsetWidth;
    if (inst) {
      /* no slide: the page jumps to its place while animations are off, then animations come back */
      nx.classList.remove('lf');
      nx.classList.add('on');
      void nx.offsetWidth;
      nx.classList.remove('nt');
    } else {
      nx.classList.remove('nt');
      nx.classList.add('on');
    }
    st.cur = n;
    keepSave();
    setTimeout(function () { var i = nx.querySelector('input'); if (i && st.cur === n) i.focus(); }, inst ? 50 : 400);
  }
  /* the phone's Back button: one history entry is kept while the dialog is open */
  function push() { try { history.pushState({ su: 1 }, ''); } catch (e) {} }
  /* first = 11 opens Log in (the default), 1 opens Create account, 7 Forgot password, 12 Change password.
     app = true when opened from the Settings panel: the dialog then sits above that panel.
     keep = true when the dialog is opened again after a refresh (the history entry is already there,
     the page is shown at once without a slide and the dialog fades in softly). */
  function open(first, app, keep) {
    st.app = !!app;
    st.fromCp = false;
    root.style.zIndex = app ? '5000' : '';
    root.setAttribute('aria-label', first === 1 ? 'Create account' : first === 12 ? 'Change password' : first === 7 ? 'Forgot password' : 'Log in');
    [].forEach.call(root.querySelectorAll('input'), function (i) { i.value = ''; i.readOnly = false; if (i.classList.contains('pw')) i.type = 'password'; });
    [].forEach.call(root.querySelectorAll('select'), function (s) { s.selectedIndex = 0; });
    [].forEach.call(root.querySelectorAll('.su-eye'), function (b) { b.innerHTML = EYE; });
    st.fn = ''; st.ln = ''; st.dob = ''; st.gender = ''; st.pw = ''; st.pwSent = ''; st.email = ''; st.sent = 0; st.fem = ''; st.fsent = 0; st.cur = 0;
    paintMeter('', 'suMeter', 'suMeterT');
    paintMeter('', 'suMeter2', 'suMeterT2');
    paintMeter('', 'suMeter3', 'suMeterT3');
    if (keep) {
      root.classList.add('su-fade');
      setTimeout(function () { root.classList.remove('su-fade'); }, 600);
    }
    root.classList.add('on');
    root.setAttribute('aria-hidden', 'false');
    if (!keep) push();
    go(first || 11, false, keep);
    /* start the bot check now, while the person is still typing */
    tsWarm();
  }
  function close() {
    var p = pgs[st.cur - 1];
    keepClear();
    /* closing is a step back: the page leaves to the right */
    if (p) { p.classList.remove('on'); p.classList.add('rv', 'out'); }
    setTimeout(function () {
      root.classList.remove('on');
      root.setAttribute('aria-hidden', 'true');
      root.style.zIndex = '';
      pgs.forEach(function (x) { x.classList.add('nt'); x.classList.remove('on', 'out', 'rv', 'lf'); void x.offsetWidth; x.classList.remove('nt'); });
      st.cur = 0;
      st.pw = '';
      st.pwSent = '';
      st.app = false;
      st.fromCp = false;
    }, 400);
  }
  /* where the phone's Back button goes from each page (Log in closes the dialog) */
  var BACK = { 1: 11, 2: 1, 3: 2, 4: 3, 5: 4, 7: 11, 8: 7, 9: 7, 11: 0, 12: 0 };
  window.addEventListener('popstate', function () {
    var n = st.cur;
    if (!n || !root.classList.contains('on')) return;
    var to = BACK[n];
    /* from Settings, the first Forgot password page goes back to Change password (if it was opened from there) or to the settings panel */
    if (st.app && n === 7) to = st.fromCp ? 12 : 0;
    /* the "all set" pages have no way back */
    if (n === 6 || n === 10) { push(); return; }
    if (to) { push(); go(to, true); } else close();
  });

  function msg(e) {
    var m = String((e && e.message) || '');
    if (/captcha/i.test(m)) return 'The security check failed. Please try again.';
    if (/invalid login credentials/i.test(m)) return 'Wrong email or password.';
    if (/email not confirmed/i.test(m)) return 'Your email is not confirmed yet. Check your inbox for the code.';
    if (/signups? not allowed|not allowed for this/i.test(m)) return 'New accounts are turned off right now.';
    if (/rate limit|too many|seconds|security purposes/i.test(m)) return 'Too many tries. Wait a moment and try again.';
    if (/provider.*(disabled|not enabled)|email.*disabled/i.test(m)) return 'Email sign-up is not turned on yet.';
    if (/different from the old|same_password|same password/i.test(m)) return 'Choose a password you have not used before.';
    if (/fetch|network|timeout/i.test(m)) return 'Could not reach the server. Check your internet and try again.';
    return m || 'Please try again.';
  }
  /* wait = a short loading (spinner on the button) before the step runs and the page slides.
     If a step gets no answer for 45 seconds it stops ("timeout") so the button is never stuck spinning. */
  function run(btn, fn, wait) {
    if (st.busy) return;
    if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
    st.busy = true; btn.disabled = true; btn.classList.add('ld');
    var stuck = 0;
    new Promise(function (r) { setTimeout(r, wait || 0); }).then(function () {
      return Promise.race([
        Promise.resolve(fn()),
        new Promise(function (_, rej) { stuck = setTimeout(function () { rej(new Error('timeout')); }, 45000); })
      ]);
    })
      .catch(function (e) { toast('Something Went Wrong', msg(e)); })
      .then(function () { clearTimeout(stuck); st.busy = false; btn.disabled = false; btn.classList.remove('ld'); });
  }
  function validEmail(em) { return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em) && em.length <= 180; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  /* the signed-in person (from the saved session, no network) or null */
  function me() {
    return client().then(function (c) { return c.auth.getSession(); }).then(function (r) {
      return (r && r.data && r.data.session && r.data.session.user) || null;
    });
  }
  /* puts the signed-in person's own email in the Forgot password box (it cannot be changed) */
  function fillOwnEmail(u) {
    var f = $('#suFe');
    f.value = u.email;
    f.readOnly = true;
  }

  var steps = {
    1: function () {
      var f = $('#suFn').value.trim(), l = $('#suLn').value.trim();
      if (!f) { toast('Something Went Wrong', 'Enter your first name.'); return; }
      st.fn = f; st.ln = l;
      go(2);
    },
    /* birthday (day, month, year) + gender; the person must be at least 18 */
    2: function () {
      var d = Number($('#suD').value), m = Number($('#suM').value), y = Number($('#suY').value), g = $('#suG').value;
      if (!d || !m || !y) { toast('Something Went Wrong', 'Choose your day, month and year.'); return; }
      var dt = new Date(y, m - 1, d);
      if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) { toast('Something Went Wrong', 'This date does not exist.'); return; }
      var now = new Date();
      if (dt > new Date(now.getFullYear() - 18, now.getMonth(), now.getDate())) { toast('Age Limit', 'You must be at least 18 years old to create an account.'); return; }
      if (!g) { toast('Something Went Wrong', 'Choose your gender.'); return; }
      st.dob = y + '-' + two(m) + '-' + two(d);
      st.gender = g;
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
      /* Back from the code page, then Next again with the same email and password: the account and its code already exist,
         so do not sign up a second time (that would send a new code and make the first one useless) */
      if (st.sent && st.email === em && st.pwSent && st.pwSent === st.pw) {
        $('#suSent').textContent = em;
        go(5);
        return;
      }
      var meta = { first_name: st.fn, last_name: st.ln, custom_name: (st.fn + ' ' + st.ln).trim(), birth_date: st.dob, gender: st.gender };
      return withCap(function (c, tok) {
        return c.auth.signUp({ email: em, password: st.pw, options: { data: meta, captchaToken: tok } });
      }).then(function (r) {
        if (r && r.error) throw r.error;
        var u = r && r.data && r.data.user;
        if (u && u.identities && u.identities.length === 0) {
          toast('Something Went Wrong', 'This email already has an account. Log in instead.');
          return;
        }
        st.email = em;
        st.pwSent = st.pw;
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
    6: function () { keepClear(); window.location.replace(window.location.pathname); },
    /* forgot password: email -> code */
    7: function () {
      var em = $('#suFe').value.trim().toLowerCase();
      if (!validEmail(em)) { toast('Something Went Wrong', 'Enter a valid email.'); return; }
      return withCap(function (c, tok) { return c.auth.resetPasswordForEmail(em, { captchaToken: tok }); }).then(function (r) {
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
    10: function () { keepClear(); window.location.replace(window.location.pathname); },
    /* log in with email + password */
    11: function () {
      var em = $('#suLe').value.trim().toLowerCase(), pw = nfc($('#suLp').value);
      if (!validEmail(em)) { toast('Something Went Wrong', 'Enter a valid email.'); return; }
      if (!pw) { toast('Something Went Wrong', 'Enter your password.'); return; }
      return withCap(function (c, tok) { return c.auth.signInWithPassword({ email: em, password: pw, options: { captchaToken: tok } }); }).then(function (r) {
        if (r && r.error) throw r.error;
        /* the session is saved; reloading lets app.js check access and open the app */
        keepClear();
        window.location.replace(window.location.pathname);
      });
    },
    /* change password (from Settings): the current password is checked first, then the new one is saved */
    12: function () {
      var cur = nfc($('#suCp').value), a = nfc($('#suCn').value), b = nfc($('#suCn2').value);
      if (!cur) { toast('Something Went Wrong', 'Enter your current password.'); return; }
      var bad = pwProblem(a, b);
      if (bad) { toast('Something Went Wrong', bad); return; }
      if (a === cur) { toast('Something Went Wrong', 'Choose a new password that is different from the current one.'); return; }
      return withCap(function (c, tok) {
        return me().then(function (u) {
          if (!u || !u.email) throw new Error('Please log out and log in again.');
          /* a separate client that keeps nothing, so checking the old password does not touch the real sign-in */
          var vc = c;
          try {
            if (window.supabase && window.supabase.createClient && c.supabaseUrl && c.supabaseKey) {
              vc = window.supabase.createClient(c.supabaseUrl, c.supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            }
          } catch (e) { vc = c; }
          return vc.auth.signInWithPassword({ email: u.email, password: cur, options: { captchaToken: tok } });
        }).then(function (r) {
          if (r && r.error) {
            if (/invalid login credentials/i.test(String(r.error.message))) { toast('Something Went Wrong', 'Your current password is wrong.'); return null; }
            throw r.error;
          }
          return c.auth.updateUser({ password: a });
        });
      }).then(function (r) {
        if (!r) return;
        if (r.error) throw r.error;
        go(10);
      });
    }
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
    else if (id === 'suCn') paintMeter(nfc(e.target.value), 'suMeter3', 'suMeterT3');
  }
  ['input', 'keyup', 'change', 'compositionend', 'paste'].forEach(function (ev) {
    root.addEventListener(ev, function (e) { if (ev === 'paste') setTimeout(function () { onPw(e); }, 0); else onPw(e); });
  });
  /* what was typed is saved as it changes, so a refresh keeps it (passwords are skipped, see SAVE_IDS) */
  ['input', 'change'].forEach(function (ev) { root.addEventListener(ev, keepSave); });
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
    if (act === 'forgot') go(7);
    else if (act === 'signup') go(1);
    else if (act === 'cpforgot') {
      /* "Forgot password?" on the Change password page: the same pages 7-10, with the person's own email filled in */
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      me().then(function (u) {
        if (!u || !u.email) { toast('Something Went Wrong', 'Please log out and log in again.'); return; }
        fillOwnEmail(u);
        st.fromCp = true;
        go(7);
      }).catch(function (x) { toast('Something Went Wrong', msg(x)); });
    }
    else if (act === 'resend') {
      /* Supabase allows one new code per person every 60 seconds, so wait the same here and say how long is left */
      var left = Math.ceil((60000 - (Date.now() - st.sent)) / 1000);
      if (left > 0) { toast('Please Wait', 'Wait ' + left + ' seconds before asking for a new code.', 'inf'); return; }
      run(a, function () {
        return withCap(function (c, tok) { return c.auth.resend({ type: 'signup', email: st.email, options: { captchaToken: tok } }); }).then(function (r) {
          if (r && r.error) throw r.error;
          st.sent = Date.now();
          keepSave();
          toast('Code Sent', 'We sent you a new code.', 'ok');
        });
      });
    } else if (act === 'fresend') {
      if (Date.now() - st.fsent < 30000) { toast('Please Wait', 'Wait a few seconds before asking for a new code.', 'inf'); return; }
      run(a, function () {
        return withCap(function (c, tok) { return c.auth.resetPasswordForEmail(st.fem, { captchaToken: tok }); }).then(function (r) {
          if (r && r.error) throw r.error;
          st.fsent = Date.now();
          keepSave();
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
    p.innerHTML = '<button type="button" class="su-lk">Already have an account?</button>';
    p.querySelector('button').addEventListener('click', function () {
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      open(11);
    });
    login.appendChild(p);
  }

  /* ---- Settings panel: one row, "Change password" (added under Language). Forgot password is inside it. ---- */
  var spBody = $('.sp-body'), langWrap = document.getElementById('langWrap');
  if (spBody) {
    var LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    var rows = document.createElement('div');
    rows.innerHTML =
      '<button type="button" class="sp-row" id="spChangePw">' + LOCK + '<span class="sp-label">Change password</span></button>';
    if (langWrap && langWrap.parentNode === spBody) spBody.insertBefore(rows, langWrap.nextSibling);
    else spBody.appendChild(rows);

    document.getElementById('spChangePw').addEventListener('click', function () {
      if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.'); return; }
      me().then(function (u) {
        if (!u) { toast('Something Went Wrong', 'Please log out and log in again.'); return; }
        var prov = (u.app_metadata && u.app_metadata.providers) || [];
        if (prov.indexOf('email') < 0) {
          /* signed in only with Google or GitHub: there is no password yet, so go straight to the code pages to set one */
          if (!u.email) { toast('Something Went Wrong', 'Please log out and log in again.'); return; }
          open(7, true);
          fillOwnEmail(u);
          toast('Set a Password', 'You sign in with Google or GitHub, so there is no password yet. We will email you a code to set one.', 'inf');
          return;
        }
        open(12, true);
      }).catch(function (e) { toast('Something Went Wrong', msg(e)); });
    });
  }

  /* ---- After a refresh: open the dialog again on the page the person was on, with the same answers ---- */
  function restore() {
    var k = keepGet();
    if (!k || !k.p) return;
    /* signed in (or signing in): there is nothing to come back to */
    if (document.documentElement.classList.contains('mfl-on') || document.body.classList.contains('in-app')) { keepClear(); return; }
    var s = k.s || {}, f = k.f || {}, p = k.p;
    /* the email page needs the password from the password page, which is never saved: go back one page */
    if (p === 4) p = 3;
    if ([1, 2, 3, 5, 7, 8, 11].indexOf(p) < 0) { keepClear(); return; }
    if ((p === 2 || p === 3) && !s.fn) p = 1;
    if (p === 5 && !s.email) p = 3;
    if (p === 8 && !s.fem) p = 7;
    open(p, false, true);
    st.fn = s.fn || ''; st.ln = s.ln || ''; st.dob = s.dob || ''; st.gender = s.gender || '';
    st.email = s.email || ''; st.fem = s.fem || '';
    st.sent = s.sent || 0; st.fsent = s.fsent || 0;
    SAVE_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && f[id] !== undefined) el.value = f[id];
    });
    if (p === 5) $('#suSent').textContent = st.email;
    if (p === 8) $('#suSentF').textContent = st.fem;
    /* the history entry for the phone's Back button is still there after a refresh; add one only if it is not */
    if (!(history.state && history.state.su)) push();
    if (k.p === 4) toast('Enter Password Again', 'For your safety the password is never saved. Please type it again.', 'inf');
    keepSave();
  }
  restore();
})();
