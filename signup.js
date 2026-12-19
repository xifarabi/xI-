/* Create account (email, one box at a time) and sign in with email for the login page.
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

  /* ----- create-account steps: one box per step ----- */
  var STEPS = [
    { id: 'suName',  title: 'What is your name?', help: 'Write your full name. This is the name other people will see on your profile.' },
    { id: 'suDob',   title: 'Date of birth', help: 'Choose the day you were born. You must be at least ' + MIN_AGE + ' years old to create an account.' },
    { id: 'suEmail', title: 'Your email', help: 'You will use this email to sign in. We may send a confirmation link to it.' },
    { id: 'suPw',    title: 'Create a password', help: 'Use at least 8 characters. You will need this password every time you sign in with your email.' }
  ];
  var step = 0;
  var form = $('signupForm');

  // one password box is enough: remove the "confirm password" box
  var pw2 = $('suPw2');
  if (pw2 && pw2.closest('label')) pw2.closest('label').remove();

  // a short explanation above each box, and the question written on the border of the box
  STEPS.forEach(function (s) {
    var input = $(s.id);
    var label = input.closest('label');
    s.label = label;
    var span = label.querySelector('span');
    span.className = 'auth-t';
    span.textContent = s.title;
    var box = document.createElement('div');
    box.className = 'auth-box';
    label.insertBefore(box, input);
    box.appendChild(input);
    box.appendChild(span);
    var d = document.createElement('small');
    d.className = 'auth-d';
    d.textContent = s.help;
    label.insertBefore(d, box);
  });
  var stepInfo = document.createElement('div');
  stepInfo.className = 'auth-step';
  stepInfo.setAttribute('aria-live', 'polite');
  form.querySelector('.auth-h').insertAdjacentElement('afterend', stepInfo);

  // Back arrow: top left of the form
  var back = $('suBack');
  back.className = 'auth-back';
  back.setAttribute('aria-label', 'Back');
  back.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  form.insertBefore(back, form.firstChild);

  // Bottom row: "Sign in instead" on the left (first step only), Next on the right
  var actions = document.createElement('div');
  actions.className = 'auth-actions';
  var alt = document.createElement('button');
  alt.type = 'button';
  alt.className = 'auth-link';
  alt.id = 'suAlt';
  alt.textContent = 'Sign in instead';
  actions.appendChild(alt);
  actions.appendChild($('suGo'));
  form.appendChild(actions);

  function render() {
    STEPS.forEach(function (s, i) { s.label.classList.toggle('hidden', i !== step); });
    stepInfo.textContent = 'Step ' + (step + 1) + ' of ' + STEPS.length;
    $('suGo').querySelector('span').textContent = step === STEPS.length - 1 ? 'Create account' : 'Next';
    alt.classList.toggle('hidden', step !== 0);
  }

  /* ----- which part of the login box is visible ----- */
  function show(mode) {
    if (mode === 'signup') { step = 0; render(); }
    $('authChoice').classList.toggle('hidden', mode !== 'choice');
    $('signupForm').classList.toggle('hidden', mode !== 'signup');
    $('emailForm').classList.toggle('hidden', mode !== 'email');
    window.scrollTo(0, 0);
  }
  $('showSignup').addEventListener('click', function () { show('signup'); });
  $('showEmail').addEventListener('click', function () { show('email'); });
  back.addEventListener('click', function () {
    if (step > 0) { step--; render(); $(STEPS[step].id).focus(); }
    else show('choice');
  });
  alt.addEventListener('click', function () { show('email'); });
  $('siCreate').addEventListener('click', function () { show('signup'); });
  $('siBack').addEventListener('click', function () { show('choice'); });
  render();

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

  // returns a message if the box of this step is not filled in correctly, otherwise ''
  function check(i) {
    var id = STEPS[i].id, v = $(id).value;
    if (id === 'suName') {
      if (v.trim().replace(/\s+/g, ' ').length < 2) return 'Please enter your full name.';
    } else if (id === 'suDob') {
      var dob = parseDob(v);
      if (!dob || dob.y < 1900) return 'Please choose your date of birth.';
      if (ageOf(dob) < 0) return 'Your date of birth cannot be in the future.';
      if (ageOf(dob) < MIN_AGE) return 'You must be at least ' + MIN_AGE + ' years old to create an account.';
    } else if (id === 'suEmail') {
      if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v.trim())) return 'Please enter a valid email address.';
    } else if (id === 'suPw') {
      if (v.length < 8) return 'Your password must be at least 8 characters.';
    }
    return '';
  }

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
  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var btn = $('suGo');
    if (btn.disabled) return;

    // "Next": check this box, then show the next one
    var problem = check(step);
    if (problem) { toast('Check Your Details', problem, 'err'); return; }
    if (step < STEPS.length - 1) {
      step++;
      render();
      $(STEPS[step].id).focus();
      return;
    }

    // last step: check everything once more, then create the account
    for (var i = 0; i < STEPS.length; i++) {
      var p = check(i);
      if (p) { step = i; render(); toast('Check Your Details', p, 'err'); return; }
    }
    var name = $('suName').value.trim().replace(/\s+/g, ' ');
    var dobStr = $('suDob').value;
    var email = $('suEmail').value.trim();
    var pw = $('suPw').value;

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
      $('suPw').value = '';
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
