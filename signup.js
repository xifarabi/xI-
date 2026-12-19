/* Create account (email) and sign in with email for the login page.
   Uses the same Supabase client as app.js (window.GOYAME_SB).
   After a successful sign-in the page is reloaded, so the normal startup checks
   (blocked accounts, access rules, two-step MFA) run exactly like for Google / GitHub. */
(function () {
  'use strict';

  var MIN_AGE = 13;          // youngest age allowed to create an account
  var tries = [];
  var $ = function (id) { return document.getElementById(id); };
  function toast(title, text, kind) { if (window.showToast) window.showToast(title, text, kind); }

  if (!$('signupForm') || !$('emailForm') || !$('authChoice')) return;

  /* ----- which part of the login box is visible ----- */
  function show(mode) {
    $('authChoice').classList.toggle('hidden', mode !== 'choice');
    $('signupForm').classList.toggle('hidden', mode !== 'signup');
    $('emailForm').classList.toggle('hidden', mode !== 'email');
    window.scrollTo(0, 0);
  }
  $('showSignup').addEventListener('click', function () { show('signup'); });
  $('showEmail').addEventListener('click', function () { show('email'); });
  $('suBack').addEventListener('click', function () { show('email'); });
  $('siCreate').addEventListener('click', function () { show('signup'); });
  $('siBack').addEventListener('click', function () { show('choice'); });

  /* ----- helpers ----- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  var now = new Date();
  $('suDob').max = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());

  function parseDob(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }
  function ageOf(b) {
    var n = new Date();
    var age = n.getFullYear() - b.y;
    var mo = n.getMonth() + 1;
    if (mo < b.m || (mo === b.m && n.getDate() < b.d)) age--;
    return age;
  }
  function limited() {
    var t = Date.now();
    tries = tries.filter(function (x) { return t - x < 60000; });
    if (tries.length >= 5) { toast('Please Wait', 'Too many tries. Wait one minute and try again.', 'inf'); return true; }
    tries.push(t);
    return false;
  }
  function busy(btn, on) { btn.disabled = on; btn.classList.toggle('loading', on); }

  function signupMsg(e) {
    var m = String((e && e.message) || '');
    if (/already (been )?registered|already exists/i.test(m)) return 'This email already has an account. Please sign in.';
    if (/password/i.test(m)) return 'Please choose a stronger password (at least 8 characters).';
    if (/invalid.*email|email.*invalid/i.test(m)) return 'Please enter a valid email address.';
    if ((e && e.status === 429) || /rate limit|too many|after \d+ seconds/i.test(m)) return 'Too many tries. Please wait a few minutes and try again.';
    if (/signups? (are )?(not allowed|disabled)/i.test(m)) return 'Creating accounts with email is turned off right now.';
    if (/fetch|network|timeout|abort/i.test(m)) return 'Could not reach the server. Check your internet and try again.';
    return 'Could not create the account. Please try again.';
  }
  function signinMsg(e) {
    var m = String((e && e.message) || '');
    if (/invalid login|invalid credentials/i.test(m)) return 'Wrong email or password.';
    if (/not confirmed/i.test(m)) return 'Please confirm your email first. Open the link we sent you.';
    if ((e && e.status === 429) || /rate limit|too many/i.test(m)) return 'Too many tries. Please wait a few minutes and try again.';
    if (/fetch|network|timeout|abort/i.test(m)) return 'Could not reach the server. Check your internet and try again.';
    return 'Could not sign in. Please try again.';
  }

  /* ----- create account ----- */
  $('signupForm').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var btn = $('suGo');
    if (btn.disabled) return;

    var name = $('suName').value.trim().replace(/\s+/g, ' ');
    var dobStr = $('suDob').value;
    var dob = parseDob(dobStr);
    var email = $('suEmail').value.trim();
    var pw = $('suPw').value;
    var pw2 = $('suPw2').value;

    var problem = '';
    if (name.length < 2) problem = 'Please enter your full name.';
    else if (!dob || dob.y < 1900) problem = 'Please choose your date of birth.';
    else if (ageOf(dob) < 0) problem = 'Your date of birth cannot be in the future.';
    else if (ageOf(dob) < MIN_AGE) problem = 'You must be at least ' + MIN_AGE + ' years old to create an account.';
    else if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email)) problem = 'Please enter a valid email address.';
    else if (pw.length < 8) problem = 'Your password must be at least 8 characters.';
    else if (pw !== pw2) problem = 'The two passwords are not the same.';
    if (problem) { toast('Check Your Details', problem, 'err'); return; }

    if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.', 'err'); return; }
    if (limited()) return;

    busy(btn, true);
    try {
      var client = await window.GOYAME_SB();
      var out = await client.auth.signUp({
        email: email,
        password: pw,
        options: {
          data: { full_name: name, birth_date: dobStr },
          emailRedirectTo: window.location.origin + window.location.pathname
        }
      });
      if (out && out.error) throw out.error;
      var user = out && out.data && out.data.user;

      // Supabase hides "email already used" by returning a user with no identities
      if (user && Array.isArray(user.identities) && user.identities.length === 0) {
        toast('Already Registered', 'This email already has an account. Please sign in.', 'inf');
        $('siEmail').value = email;
        show('email');
        return;
      }
      // Email confirmation is off: the person is signed in already
      if (out.data && out.data.session) {
        window.location.replace(window.location.pathname);
        return;
      }
      toast('Check Your Email', 'We sent a link to ' + email + '. Open it to finish creating your account, then sign in.', 'inf');
      $('siEmail').value = email;
      $('suPw').value = ''; $('suPw2').value = '';
      show('email');
    } catch (err) {
      toast('Something Went Wrong', signupMsg(err), 'err');
    } finally {
      busy(btn, false);
    }
  });

  /* ----- sign in with email ----- */
  $('emailForm').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var btn = $('siGo');
    if (btn.disabled) return;
    var email = $('siEmail').value.trim();
    var pw = $('siPw').value;
    if (!email || !pw) { toast('Check Your Details', 'Enter your email and password.', 'err'); return; }
    if (navigator.onLine === false) { toast('No Internet', 'Connect to the internet and try again.', 'err'); return; }
    if (limited()) return;

    busy(btn, true);
    try {
      var client = await window.GOYAME_SB();
      var out = await client.auth.signInWithPassword({ email: email, password: pw });
      if (out && out.error) throw out.error;
      window.location.replace(window.location.pathname);   // startup runs the usual access checks
    } catch (err) {
      busy(btn, false);
      toast('Something Went Wrong', signinMsg(err), 'err');
    }
  });
})();
