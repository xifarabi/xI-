(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var reducedMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* =====================================================================
     Language
     The site is English only for now.
     To add a language later: add one line to LANGS below, like
       { id: 'xx', name: 'Native name', flag: '<svg shapes of the flag>' }
     and put the translation API key in config.js. translate.js then translates the texts of texts.js.
     ===================================================================== */
  var LANG_KEY = 'gox_lang';
  var FLAG_OPEN = '<svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
  var LANGS = [
    { id: 'en', name: 'English', flag: '<rect width="60" height="40" fill="#012169"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="8"/><path d="M0 0 60 40M60 0 0 40" stroke="#C8102E" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#C8102E" stroke-width="8"/>' }
  ];
  window.GX_LANGS = LANGS.map(function (l) { return l.id; });   // translate.js reads this list
  var TICK_SVG = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

  var curLang = 'en';
  try {
    var savedLang = localStorage.getItem(LANG_KEY);
    if (LANGS.some(function (l) { return l.id === savedLang; })) curLang = savedLang;
  } catch (e) {}
  document.documentElement.lang = curLang;

  // Texts are shown as they are; translate.js (translation API) swaps them on the page when a language other than English is chosen
  function tr(s) { return s; }
  var T = tr;

  function flagHtml(l) { return '<span class="flag">' + FLAG_OPEN + l.flag + '</svg></span>'; }

  function renderLangUi() {
    var cur = LANGS.filter(function (l) { return l.id === curLang; })[0] || LANGS[0];
    $('langCur').textContent = cur.name;
    var menu = $('langMenu');
    menu.innerHTML = '';
    LANGS.forEach(function (l) {
      var opt = document.createElement('div');
      opt.className = 'lang-opt' + (l.id === curLang ? ' selected' : '');
      opt.setAttribute('role', 'option');
      opt.setAttribute('aria-selected', l.id === curLang ? 'true' : 'false');
      opt.innerHTML = flagHtml(l) + '<span class="lang-opt-name"></span>' + TICK_SVG;
      opt.querySelector('.lang-opt-name').textContent = l.name;
      opt.addEventListener('click', function () { closeLangMenu(); chooseLang(l.id); });
      menu.appendChild(opt);
    });
  }
  function chooseLang(id) {
    if (!LANGS.some(function (l) { return l.id === id; })) return;
    curLang = id;
    try { localStorage.setItem(LANG_KEY, id); } catch (e) {}
    document.documentElement.lang = id;   // translate.js watches this and translates the page
    renderLangUi();
  }
  function closeLangMenu() {
    $('langMenu').classList.add('hidden');
    $('langBtn').setAttribute('aria-expanded', 'false');
  }
  $('langBtn').addEventListener('click', function () {
    var menu = $('langMenu');
    var open = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !open);
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('#langWrap')) closeLangMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLangMenu(); });

  renderLangUi();

  /* =====================================================================
     Loader, pages, toast
     ===================================================================== */
  var startupDone = false;


  function showPage(id) {
    if ((id === 'success' || id === 'search') && !hasSavedSession() && !entering) id = 'login';
    closeSP();
    document.querySelectorAll('.page').forEach(function (p) { p.classList.toggle('hidden', p.id !== id); });
    document.body.classList.toggle('in-app', id === 'success' || id === 'search');
    document.body.classList.toggle('on-search', id === 'search');
    window.scrollTo(0, 0);
  }

  var TOAST_ICONS = {
    load: '<span class="tb"><i></i><i></i><i></i></span>',
    ok: '<svg viewBox="0 0 24 24"><circle class="ring" pathLength="1" cx="12" cy="12" r="10"/><path class="mark" pathLength="1" d="M7.5 12.6l3 3L16.6 9"/></svg>',
    err: '<svg viewBox="0 0 24 24"><circle class="ring" pathLength="1" cx="12" cy="12" r="10"/><path class="mark" pathLength="1" d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4"/></svg>',
    inf: '<svg viewBox="0 0 24 24"><circle class="ring" pathLength="1" cx="12" cy="12" r="10"/><path class="mark" pathLength="1" d="M12 11v5.2"/><circle class="dot" cx="12" cy="7.9" r="1.1"/></svg>'
  };

  function toastKind(title) {
    var t = String(title || '');
    if (/wrong|invalid|fail|not (saved|supported|changed)|error|incorrect|denied|blocked|restricted/i.test(t)) return 'err';
    if (/saved|changed|added|copied|deleted|removed|restored|unlocked|success|signed|welcome/i.test(t)) return 'ok';
    return 'inf';
  }

  var toastTimer, toastArm;
  function hideToast() {
    clearTimeout(toastTimer);
    clearTimeout(toastArm);
    $('toast').classList.remove('show');
    document.removeEventListener('pointerdown', hideToast, true);
  }
  function showToast(title, text, kind) {
    var k = kind;
    if (!k) {
      var busy = !/…|\.\.\./.test(String(text)) ? false : /^(please wait|signing|logging|sending|checking|verifying|creating|loading|opening)/i.test(String(title));
      var failed = /wait one minute|too many|try again|could not|failed/i.test(String(text));
      k = (busy && !failed) ? 'load' : toastKind(title);
    }
    $('toast').classList.remove('confirm');
    $('toastTitle').textContent = title;
    $('toastText').textContent = text;
    var icon = $('toastIcon');
    icon.className = 'toast-icon ' + k;
    icon.innerHTML = TOAST_ICONS[k];
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    clearTimeout(toastArm);
    document.removeEventListener('pointerdown', hideToast, true);
    toastArm = setTimeout(function () { document.addEventListener('pointerdown', hideToast, true); }, 700);
    toastTimer = setTimeout(hideToast, 5000);
  }

  // Confirm notification with Cancel (black) and OK (white) buttons
  function showConfirm(title, text, onOk, okLabel, onCancel) {
    showToast(title, text, 'inf');
    clearTimeout(toastTimer);
    clearTimeout(toastArm);
    document.removeEventListener('pointerdown', hideToast, true);
    $('toast').classList.add('confirm');
    $('toastOk').textContent = okLabel || 'OK';
    $('toastCancel').textContent = 'Cancel';
    $('toastCancel').onclick = function () { hideToast(); if (onCancel) onCancel(); };
    $('toastOk').onclick = function () { hideToast(); if (onOk) onOk(); };
  }

  /* =====================================================================
     Network status
     ===================================================================== */
  var net = { off: navigator.onLine ? 0 : 1, slow: 0, err: 0, cn: 0 };
  var netPill = $('netPill');
  var netText = netPill.querySelector('span');

  function netRender() {
    var down = net.off || net.err;
    var slow = net.slow || net.cn;
    if (down || slow) {
      netText.textContent = tr(down ? 'No internet connection' : 'Slow connection…');
      netPill.classList.remove('hidden');
    } else {
      netPill.classList.add('hidden');
    }
  }
  function netSet(key, on) { net[key] = on ? 1 : 0; netRender(); }

  (function watchConnection() {
    var conn = navigator.connection || navigator.mozConnection;
    if (conn) {
      var update = function () { net.cn = /(^|-)2g$/.test(conn.effectiveType || '') ? 1 : 0; netRender(); };
      try { conn.addEventListener('change', update); } catch (e) {}
      update();
    }
    var nativeFetch = window.fetch;
    if (nativeFetch) {
      var inflight = 0, slowTimer = null;
      window.fetch = function (input, init) {
        var url = String((input && input.url) || input || '');
        var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        var tracked = (method === 'GET' || method === 'HEAD') && !/\/storage\/v1\//.test(url) && !/^(blob|data):/.test(url);
        function done() {
          if (!tracked) return;
          inflight = Math.max(0, inflight - 1);
          if (!inflight) {
            clearTimeout(slowTimer);
            slowTimer = null;
            if (net.slow) netSet('slow', false);
          }
        }
        if (tracked) {
          inflight++;
          if (!slowTimer) slowTimer = setTimeout(function () { if (inflight > 0) netSet('slow', true); }, 4000);
        }
        return nativeFetch.apply(this, arguments).then(function (res) {
          done();
          if (net.err) netSet('err', false);
          return res;
        }, function (err) {
          done();
          if (!(err && err.name === 'AbortError') && !/^(blob|data):/.test(url)) netSet('err', true);
          throw err;
        });
      };
    }
    netRender();
  })();

  window.addEventListener('offline', function () {
    if (startupDone) {
      netSet('off', true);
    } else {
      
      
    }
  });
  window.addEventListener('online', function () {
    
    netSet('off', false);
    netSet('err', false);
    if (startupDone) {
      
      showToast('Back Online', 'The internet is back. You can continue.', 'ok');
    }
  });

  /* =====================================================================
     Sign in (Supabase)
     ===================================================================== */
  var SB_URL = window.GX_CONFIG.SB_URL;   // set in config.js
  var SB_KEY = window.GX_CONFIG.SB_KEY;   // set in config.js
  var sbClient = null, sbPromise = null;

  // Bad internet: give up after a short time instead of hanging for minutes
  function fetchT(url, opts, ms) {
    opts = opts || {};
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, ms);
    if (opts.signal) {
      if (opts.signal.aborted) ctl.abort();
      else opts.signal.addEventListener('abort', function () { ctl.abort(); }, { once: true });
    }
    var o = {};
    for (var k in opts) o[k] = opts[k];
    o.signal = ctl.signal;
    return fetch(url, o).then(function (r) { clearTimeout(timer); return r; },
                              function (e) { clearTimeout(timer); throw e; });
  }
  function sbFetch(url, opts) {
    var u = String(url && url.url ? url.url : url);
    return fetchT(url, opts, /\/(auth|rest)\/v1\//.test(u) ? 12000 : 60000);
  }
  var authUser = null;
  var entering = false;
  var attempts = [];

  function loadSupabase() {
    if (sbPromise) return sbPromise;
    sbPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
      s.onload = function () {
        clearTimeout(slow);
        try {
          sbClient = window.supabase.createClient(SB_URL, SB_KEY, { global: { fetch: sbFetch } });
          sbClient.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') forceLogout(); });
          resolve(sbClient);
        }
        catch (e) { reject(e); }
      };
      var slow = setTimeout(function () { if (!sbClient) { sbPromise = null; s.onload = s.onerror = null; reject(new Error('Could not load the sign-in service. network timeout')); } }, 12000);
      s.onerror = function () { clearTimeout(slow); sbPromise = null; reject(new Error('Could not load the sign-in service.')); };
      document.head.appendChild(s);
    });
    return sbPromise;
  }

  function providerId(user) {
    var m = (user && user.user_metadata) || {};
    return String(m.provider_id || m.sub || '');
  }
  function isEmailUser(user) {
    return !!(user && user.app_metadata && user.app_metadata.provider === 'email');
  }
  function isOwner(user) { return !!user && window.__ownSrv === true; }

  function isAuthRejected(err) {
    var msg = String((err && (err.message || err.name)) || '');
    if (err && err.name === 'AuthRetryableFetchError') return false;
    if (/fetch|network|retry|timeout/i.test(msg)) return false;
    var code = err && err.status;
    return code === 401 || code === 403 || code === 404 || /session|jwt|token|expired|not found|user/i.test(msg);
  }

  function authBusy(on) {
    document.querySelectorAll('#login button').forEach(function (b) { b.disabled = on; });
  }
  function clearLoading() {
    document.querySelectorAll('#login .auth-btn.loading').forEach(function (b) { b.classList.remove('loading'); });
  }

  // Returns the session if the person is allowed in, otherwise null.
  // strict = true: network failures throw, and a failed access check still lets a saved session resume.
  async function checkSession(strict) {
    var client = await loadSupabase();
    var res = await client.auth.getSession();
    var session = res && res.data && res.data.session;
    if (!session) {
      if (strict && res && res.error && /fetch|network|retry|timeout/i.test(String(res.error.message || res.error.name || ''))) {
        throw new Error('network');
      }
      return null;
    }

    // Run all the server checks at the same time (was one after another = slow)
    var needAllow = !!(providerId(session.user) || isEmailUser(session.user));
    var rs = await Promise.all([
      client.auth.getUser(),
      Promise.resolve(client.rpc('goyame_is_owner')).catch(function () { return null; }),
      needAllow ? Promise.resolve(client.rpc('am_i_allowed')) : Promise.resolve(null),
      Promise.resolve(client.rpc('my_access_status')).catch(function () { return null; })
    ]);
    var who = rs[0], o = rs[1], allowed = rs[2], acc = rs[3];

    // Is this session still valid (logged out everywhere / revoked)?
    if (who && who.error) {
      if (isAuthRejected(who.error)) {
        try { await client.auth.signOut({ scope: 'local' }); } catch (e) {}
        return null;
      }
      if (strict) throw new Error('network');
    } else if (who && who.data && !who.data.user) {
      try { await client.auth.signOut({ scope: 'local' }); } catch (e) {}
      return null;
    }

    window.__ownSrv = !!(o && !o.error && o.data === true);

    var owner = isOwner(session.user);
    var status = 'ok';
    if (needAllow) {
      if (allowed.error) { if (!owner) status = 'error'; }
      else status = allowed.data;
    } else {
      status = 'blocked';
    }

    if (status === 'ok' && !owner) {
      if (acc && !acc.error && acc.data && (acc.data.blocked || acc.data.sign_in_off)) status = 'acoff';
    }

    if (status === 'error' && strict) { authUser = session.user; return session; }
    if (status !== 'ok') {
      await client.auth.signOut();
      if (status === 'acoff') showToast('Access Blocked', 'The owner turned off sign in for this account.', 'err');
      else if (status === 'restricted') showToast('Access Restricted', 'Only people approved by the owner can sign in right now.', 'err');
      else if (status === 'error') showToast('Please Try Again', 'Could not check your access. Check your internet and try again.', 'err');
      else showToast('Access Blocked', 'The owner has removed your access to Galaxy.', 'err');
      return null;
    }
    authUser = session.user;
    return session;
  }

  /* Back button inside the app: never lead back to the login / OAuth pages.
     Two history entries are made on the first tap (Chrome only keeps entries added after a user tap);
     pressing back from the home screen just stays in the app. */
  var appGuard = false, guardArmed = false;
  function armAppGuard() {
    if (appGuard || guardArmed) return;
    guardArmed = true;
    var go = function () {
      document.removeEventListener('pointerdown', go, true);
      document.removeEventListener('keydown', go, true);
      guardArmed = false;
      if (appGuard || !document.body.classList.contains('in-app')) return;
      appGuard = true;
      try {
        history.replaceState({ gapp: 'base' }, '', window.location.pathname);
        history.pushState({ gapp: 'top' }, '', window.location.pathname);
      } catch (e) { appGuard = false; }
    };
    document.addEventListener('pointerdown', go, true);
    document.addEventListener('keydown', go, true);
  }
  function resetAppGuard() { appGuard = false; }
  function onSignedIn(silent) {
    armAppGuard();
    authBusy(false);
    if (silent) {
      showPage('success');
      
      return;
    }
    showPage('success');
  }

  async function enterSite() {
    if (entering) return;
    var login = $('login');
    if (login.classList.contains('hidden')) return;
    entering = true;
    onSignedIn(false);
  }

  async function startLogin(provider, label, btn) {
    var now = Date.now();
    attempts = attempts.filter(function (t) { return now - t < 60000; });
    if (attempts.length >= 5) {
      showToast('Please Wait', 'Too many sign-in tries. Wait one minute and try again.', 'inf');
      return;
    }
    attempts.push(now);
    var dog = 0;

    try {
      if (navigator.onLine === false) {
        showToast('No Internet', 'Connect to the internet and try again.', 'err');
        return;
      }
      authBusy(true);
      btn.classList.add('loading');
      showToast('Please Wait', 'Opening ' + label + '…', 'load');
      dog = setTimeout(function () {
        authBusy(false);
        btn.classList.remove('loading');
        showToast('Something Went Wrong', 'Could not reach the server. Check your internet and try again.', 'err');
      }, 20000);

      if (await checkSession()) {
        clearTimeout(dog);
        authBusy(false);
        btn.classList.remove('loading');
        await enterSite();
        return;
      }

      if (provider === 'google') {
        try {
          var r = await fetchT(SB_URL + '/auth/v1/settings', { headers: { apikey: SB_KEY } }, 8000);
          if (r.ok) {
            var cfg = await r.json();
            if (cfg && cfg.external && cfg.external.google === false) {
              authBusy(false);
              btn.classList.remove('loading');
              showToast('Google Not Ready', 'Google sign-in is not turned on yet. Please try GitHub or come back later.', 'inf');
              return;
            }
          }
        } catch (e) {}
      }

      var options = { redirectTo: window.location.origin + window.location.pathname };
      if (provider === 'google') options.queryParams = { prompt: 'select_account' };
      var client = await loadSupabase();
      var out = await client.auth.signInWithOAuth({ provider: provider, options: options });
      clearTimeout(dog);
      if (out && out.error) throw out.error;
    } catch (err) {
      clearTimeout(dog);
      authBusy(false);
      btn.classList.remove('loading');
      var msg = String((err && err.message) || '');
      showToast('Something Went Wrong',
        /fetch|network|failed to|timeout/i.test(msg) ? 'Could not reach the server. Check your internet and try again.'
          : /not enabled|unsupported provider/i.test(msg) ? label + ' sign-in is not turned on yet.'
          : msg || 'Please try again.',
        'err');
    }
  }

  $('googleBtn').addEventListener('click', function () { startLogin('google', 'Google', this); });
  $('githubBtn').addEventListener('click', function () { startLogin('github', 'GitHub', this); });

  function hasSavedSession() {
    try {
      if (/[?#&](code|access_token)=/.test(window.location.search + window.location.hash)) return true;
      return Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k); });
    } catch (e) { return false; }
  }

  async function resumeSession() {
    try {
      var fromRedirect = /[?#&](code|access_token)=/.test(window.location.search + window.location.hash);
      await loadSupabase();
      var session = null;
      for (var i = 0; i < 3; i++) {
        try { session = await checkSession(true); break; }
        catch (e) { if (i === 2) throw e; await sleep(2000); }
      }
      if (fromRedirect && window.history && history.replaceState) history.replaceState(null, '', window.location.pathname);
      if (!session) return false;
      entering = true;
      onSignedIn(!fromRedirect);
      return true;
    } catch (e) {
      entering = false;
      return false;
    }
  }

  async function signOutLocal() {
    entering = false;
    authUser = null;
    window.__ownSrv = false;
    try {
      var client = await Promise.race([loadSupabase(), sleep(4000).then(function () { throw new Error('slow'); })]);
      await Promise.race([client.auth.signOut({ scope: 'local' }), sleep(4000)]);
    } catch (e) {}
    try {
      Object.keys(localStorage).forEach(function (k) { if (/^sb-/.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
  }

  function logoutReason(err) {
    var msg = String((err && (err.message || err.code)) || '');
    if (/user.*(not exist|not found|deleted)|not found/i.test(msg)) return 'Your account could not be found. It may have been removed. Contact support.';
    if (/session|expired|jwt|token/i.test(msg)) return 'Your session expired or was closed from another device. Please sign in again.';
    return 'You were signed out of your account. Please sign in again.';
  }
  async function forceLogout(err) {
    if (!entering) return;
    var text = logoutReason(err && err.message !== undefined ? err : null);
    window.dispatchEvent(new Event('galaxy:logout'));   // stop chat, live connection, polling, pop-ups at once
    resetAppGuard();
    await signOutLocal();
    showPage('login');
    var lg = $('login');
    lg.classList.remove('slide-up'); void lg.offsetWidth; lg.classList.add('slide-up');
    setTimeout(function () { lg.classList.remove('slide-up'); }, 700);
    // back button must never lead to the signed-in pages again
    try { history.replaceState({ glogin: 1 }, '', window.location.pathname); history.pushState({ glogin: 1 }, '', window.location.pathname); } catch (e) {}
    authBusy(false);
    clearLoading();
    setTimeout(function () { showToast('Session Ended', text, 'inf'); }, 450);
  }
  async function verifySignedIn() {
    if (!entering || !document.body.classList.contains('in-app') || !navigator.onLine) return;
    try {
      var client = await loadSupabase();
      var r = await client.auth.getUser();
      if (r && r.error && isAuthRejected(r.error)) await forceLogout(r.error);
      else if (r && r.data && !r.data.user && !r.error) await forceLogout();
    } catch (e) {}
  }
  window.addEventListener('storage', function (e) { if (e.key && /^sb-.*-auth-token$/.test(e.key) && !e.newValue) forceLogout(); });
  setInterval(verifySignedIn, 8000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) verifySignedIn(); });
  window.addEventListener('online', verifySignedIn);

  async function logout() {
    await signOutLocal();
    showPage('login');
    resetAppGuard();
    try { history.replaceState({ glogin: 1 }, '', window.location.pathname); history.pushState({ glogin: 1 }, '', window.location.pathname); } catch (e) {}
    authBusy(false);
    clearLoading();
    showToast('Logged Out', 'You are logged out. Sign in again to continue.', 'ok');
  }

  // Coming back from the OAuth page with the back button
  window.addEventListener('pageshow', function (e) {
    if (e && e.persisted) { authBusy(false); clearLoading(); }
    // Back button after signing in: the browser may bring back the old login screen from memory.
    // Signed in already → reload, which takes you straight into the app.
    if (e && e.persisted && hasSavedSession() && !document.body.classList.contains('in-app') && !entering) { window.location.replace(window.location.pathname); return; }
    // Back button after logout: the browser may restore the old logged-in screen from memory.
    // If there is no saved session any more, always show the login page.
    if (!hasSavedSession() && document.body.classList.contains('in-app')) {
      entering = false;
      authUser = null;
      window.__ownSrv = false;
      showPage('login');
      authBusy(false);
      clearLoading();
    }
  });
  window.addEventListener('popstate', function () {
    if (!document.body.classList.contains('in-app') && !entering && hasSavedSession() && !$('login').classList.contains('hidden')) window.location.replace(window.location.pathname);
  });
  // Same check when the tab becomes visible again (covers restored pages on some phones)
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (!hasSavedSession() && document.body.classList.contains('in-app')) {
      entering = false;
      authUser = null;
      window.__ownSrv = false;
      showPage('login');
    }
  });

  // Error message sent back by the sign-in provider
  (function showRedirectError() {
    var m = (window.location.search + window.location.hash).match(/[?#&]error_description=([^&]*)/);
    if (!m) return;
    if (window.history && history.replaceState) history.replaceState(null, '', window.location.pathname);
    var text;
    try { text = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { text = m[1]; }
    setTimeout(function () { showToast('Something Went Wrong', text, 'err'); }, 1500);
  })();

  loadSupabase().catch(function () {});

  /* ===== Settings + Profile side panel ===== */
  var spOpen = false;
  function openSP() {
    if (spOpen) return;
    spOpen = true;
    document.body.classList.add('sp-open');
    $('spPanel').removeAttribute('inert');
    $('spPanel').setAttribute('aria-hidden', 'false');
    $('spTab').setAttribute('aria-expanded', 'true');
    fillProfile();
    loadMyNo();
  }
  function avatarOf(u) {
    var m = (u && u.user_metadata) || {};
    var url = m.custom_avatar || m.avatar_url || m.picture || '';
    if (!url && u && u.identities) {
      for (var i = 0; i < u.identities.length && !url; i++) {
        var d = u.identities[i].identity_data || {};
        url = d.avatar_url || d.picture || '';
      }
    }
    return /^https:\/\//i.test(url) ? url : '';
  }
  function setAvatar(el, url, name) {
    el.textContent = '';
    if (url) {
      var img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.onerror = function () { setAvatar(el, '', name); };
      img.src = url;
      el.appendChild(img);
    } else if (name) {
      el.textContent = (Array.from(name.trim())[0] || '').toUpperCase();
    } else {
      el.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0z"/></svg>';
    }
  }
  var PROV_LOGO = {
    google: '<svg viewBox="0 0 48 48" aria-label="Google"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-label="GitHub" fill="#fff"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
  };
  var curUser = null;
  function fillProfile() {
    return loadSupabase().then(function (c) { return c.auth.getSession(); }).then(function (r) {
      applyUser(r && r.data && r.data.session && r.data.session.user);
    }).catch(function () {});
  }
  function applyUser(u) {
    {
      if (!u) return;
      curUser = u;
      var m = u.user_metadata || {};
      var email = u.email || m.email || '';
      var name = m.custom_name || m.full_name || m.name || m.user_name || m.preferred_username || (email ? email.split('@')[0] : '');
      var prov = (u.app_metadata && u.app_metadata.provider) || '';
      var provName = prov ? prov.charAt(0).toUpperCase() + prov.slice(1) : '';
      var url = avatarOf(u);
      setAvatar($('spAv'), url, name); setAvatar($('pfAv'), url, name);
      window.__myAvatar = { url: url, name: name };
      Array.prototype.forEach.call(document.querySelectorAll('.vc-ava[data-me] .av'), function (n) { setAvatar(n, url, name); });
      $('spName').textContent = name; $('spMail').textContent = email;
      $('pfName').textContent = name;
      $('pfNameIn').value = name; $('pfNameIn').dataset.orig = name;
      $('pfMail2').textContent = email || '-';
      $('pfProv').innerHTML = PROV_LOGO[prov] || ''; $('pfProv').title = provName;
      $('pfReset').classList.toggle('hidden', !m.custom_avatar);
      $('pfSave').disabled = true;
    }
  }
  function loadMyNo() {
    return loadSupabase().then(function (c) { return c.rpc('goyame_my_profile'); }).then(function (r) {
      if (r && !r.error && r.data) $('pfNo').textContent = String(r.data);
    }).catch(function () {});
  }
  /* ----- view / edit mode ----- */
  var pfEditing = false, PEN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>', X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  function pfRefreshView() {
    var show = pfEditing || socEntries(socLinks).length > 0;
    $('pfSoc').previousElementSibling.hidden = !show; $('pfSoc').hidden = !show;
  }
  function setEdit(on, revert) {
    pfEditing = on; $('pfPage').classList.toggle('editing', on);
    $('pfNameIn').readOnly = !on; $('pfHide').disabled = !on;
    if (revert) {
      $('pfNameIn').value = $('pfNameIn').dataset.orig || '';
      socLinks = socPick(socOrigLinks); slIn.value = ''; socRender(); socPreview();
      $('pfHide').checked = $('pfHide').dataset.orig === '1';
      syncSave();
    }
    $('pfPen').innerHTML = on ? X_SVG : PEN_SVG; $('pfPen').setAttribute('aria-label', on ? 'Cancel' : 'Edit');
    pfRefreshView();
  }
  $('pfPen').addEventListener('click', function () { setEdit(!pfEditing, pfEditing); });
  /* ----- who looked at my profile ----- */
  var vwRows = [], vwSheet = null;
  function vwMk(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function vwAv(row) { var a = vwMk('span', 'av'); if (window.__setAvatar) window.__setAvatar(a, /^https:\/\//i.test(row.avatar || '') ? row.avatar : '', row.name || ''); return a; }
  function vwAgo(iso) {
    var m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (!(m >= 1)) return T('just now');
    if (m < 60) return String(T('{n} min')).replace('{n}', m);
    var h = Math.floor(m / 60);
    if (h < 24) return String(T('{n} h')).replace('{n}', h);
    return String(T('{n} d')).replace('{n}', Math.floor(h / 24));
  }
  function paintViews() {
    var b = $('pfViews'); b.textContent = '';
    if (!vwRows.length) { b.hidden = true; return; }
    b.hidden = false;
    vwRows.slice(0, 3).forEach(function (r) { b.appendChild(vwAv(r)); });
    if (vwRows.length > 3) b.appendChild(vwMk('span', 'vcnt', '+' + (vwRows.length - 3)));
  }
  function loadViewers() {
    return window.GOYAME_RPC('goyame_profile_viewers').then(function (rows) { vwRows = rows || []; paintViews(); if (vwSheet && vwSheet.classList.contains('show')) fillViews(); }).catch(function () {});
  }
  function fillViews() {
    var list = vwSheet.querySelector('.vw-list'); list.textContent = '';
    vwRows.forEach(function (r) {
      var row = vwMk('div', 'vw-row'), info = vwMk('div');
      info.appendChild(vwMk('b', '', r.name || 'User'));
      info.appendChild(vwMk('span', '', vwAgo(r.last_at) + (r.cnt > 1 ? ' · ' + r.cnt + ' ' + T('views') : '')));
      row.appendChild(vwAv(r)); row.appendChild(info); list.appendChild(row);
    });
  }
  function showViews() {
    if (!vwSheet) {
      vwSheet = vwMk('div', 'cd-wrap');
      var sh = vwMk('div', 'cd-sheet'); sh.appendChild(vwMk('div', 'vw-h')); sh.appendChild(vwMk('div', 'vw-list'));
      vwSheet.appendChild(sh); document.body.appendChild(vwSheet);
      vwSheet.addEventListener('click', function (e) { if (e.target === vwSheet) hideViews(); });
    }
    vwSheet.querySelector('.vw-h').textContent = T('Profile views') + ' · ' + vwRows.length;
    fillViews(); vwSheet.classList.add('show');
    loadViewers();
  }
  function hideViews() { if (vwSheet) vwSheet.classList.remove('show'); }
  $('pfViews').addEventListener('click', showViews);

  var pfOpen = false;
  function openPF() {
    if (pfOpen) return;
    pfOpen = true;
    loadViewers();
    document.body.classList.add('pf-open');
    $('pfPage').removeAttribute('inert');
    setEdit(false, true);
    loadSocials();
    $('pfPage').setAttribute('aria-hidden', 'false');
    try { history.pushState({ gprofile: 1 }, ''); } catch (e) {}
  }
  function closePF(fromPop) {
    if (!pfOpen) return;
    pfOpen = false; hideViews();
    document.body.classList.remove('pf-open');
    $('pfPage').setAttribute('inert', '');
    $('pfPage').setAttribute('aria-hidden', 'true');
    if (!fromPop && history.state && history.state.gprofile) history.back();
  }
  /* ----- edit profile ----- */
  var AV_BUCKET = 'avatars';
  function updateMeta(data) {
    return loadSupabase().then(function (c) { return c.auth.updateUser({ data: data }); }).then(function (r) {
      if (r && r.error) throw r.error;
      applyUser(r.data.user);
      return r.data.user;
    });
  }
  function shrinkImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var S = 256, w = img.naturalWidth, h = img.naturalHeight, side = Math.min(w, h);
        var cv = document.createElement('canvas'); cv.width = S; cv.height = S;
        cv.getContext('2d').drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, S, S);
        URL.revokeObjectURL(url);
        cv.toBlob(function (b) { b ? resolve(b) : reject(new Error('image')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image')); };
      img.src = url;
    });
  }
  /* ----- social links: paste any link and the logo and the name appear by themselves ----- */
  /* icons carry their own colours, so the site's other styles cannot change them */
  function sv(d, line) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" style="' + (line ? 'fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round' : 'fill:currentColor;stroke:none') + '">' + d + '</svg>';
  }
  /* k = key saved on the server, n = name shown, c = colour of the round logo, f = icon colour, h = web addresses of the site, at = handle starts with @ */
  var PLAT = [
    { k: 'facebook', n: 'Facebook', c: '#1877f2', h: ['facebook.com', 'fb.com', 'fb.me', 'fb.watch'], i: sv('<path d="M24 12a12 12 0 1 0-13.9 11.85v-8.39H7.08V12h3.02V9.36c0-2.98 1.78-4.63 4.5-4.63 1.3 0 2.66.23 2.66.23v2.93h-1.5c-1.48 0-1.94.92-1.94 1.86V12h3.3l-.53 3.46h-2.77v8.39A12 12 0 0 0 24 12z"/>') },
    { k: 'instagram', n: 'Instagram', c: 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', h: ['instagram.com', 'instagr.am'], at: 1, i: sv('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><path d="M17.4 6.6h.01"/>', 1) },
    { k: 'x', n: 'X', c: '#000', h: ['x.com', 'twitter.com'], at: 1, i: sv('<path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/>') },
    { k: 'tiktok', n: 'TikTok', c: '#000', h: ['tiktok.com'], at: 1, i: sv('<path d="M12.5 2h3.4c.3 2.6 1.9 4.4 4.6 4.7v3.4a8 8 0 0 1-4.6-1.5v6.9a6.5 6.5 0 1 1-6.5-6.5l1 .1v3.5a3.1 3.1 0 1 0 2.1 2.9z"/>') },
    { k: 'youtube', n: 'YouTube', c: '#ff0000', h: ['youtube.com', 'youtu.be'], i: sv('<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.3V8.7l5.8 3.3z"/>') },
    { k: 'messenger', n: 'Messenger', c: 'linear-gradient(0deg,#0062ff,#a033ff,#ff5c87)', h: ['m.me', 'messenger.com'], i: sv('<path d="M12 3c-5.1 0-9 3.7-9 8.6 0 2.6 1.1 4.8 2.9 6.4v3l2.8-1.5c1 .3 2.1.5 3.3.5 5.1 0 9-3.7 9-8.6S17.1 3 12 3z"/><path d="M7 14l3.5-3.5 3 2.5L17 9.5"/>', 1) },
    { k: 'whatsapp', n: 'WhatsApp', c: '#25d366', h: ['wa.me', 'whatsapp.com'], i: sv('<path d="M3 21l1.6-4.7A9 9 0 1 1 7.9 19.5z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2.3-1-1 1c-1.2-.5-2.2-1.5-2.7-2.7l1-1-1-2.3z"/>', 1) },
    { k: 'telegram', n: 'Telegram', c: '#229ed9', h: ['t.me', 'telegram.me', 'telegram.org'], at: 1, i: sv('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>', 1) },
    { k: 'linkedin', n: 'LinkedIn', c: '#0a66c2', h: ['linkedin.com', 'lnkd.in'], i: sv('<path d="M4.98 3.5C4.98 4.881 3.87 6 2.5 6S.02 4.881.02 3.5C.02 2.12 1.13 1 2.5 1s2.48 1.12 2.48 2.5zM5 8H0v16h5V8zm7.982 0H8.014v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0V24H24V13.869c0-7.88-8.922-7.593-11.018-3.714V8z"/>') },
    { k: 'github', n: 'GitHub', c: '#2b3137', h: ['github.com'], at: 1, i: sv('<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>') },
    { k: 'snapchat', n: 'Snapchat', c: '#fffc00', f: '#000', h: ['snapchat.com'], at: 1, i: sv('<path d="M12 3c-3 0-4.5 2.2-4.5 5v2.2c-.8.2-1.5.4-2.2.7.6 1 1.7 1.1 2.4 1.1-.5 1.8-1.7 3-3 3.7.7.7 2 1 3 1.1.3.7.6 1.3 1.2 1.3.8 0 1.6-.8 3.1-.8s2.3.8 3.1.8c.6 0 .9-.6 1.2-1.3 1-.1 2.3-.4 3-1.1-1.3-.7-2.5-1.9-3-3.7.7 0 1.8-.1 2.4-1.1-.7-.3-1.4-.5-2.2-.7V8c0-2.8-1.5-5-4.5-5z"/>', 1) },
    { k: 'pinterest', n: 'Pinterest', c: '#e60023', h: ['pinterest.com', 'pin.it'], i: sv('<path d="M9 21l2-9"/><path d="M8.5 13.5C7 9.5 9.5 6.5 13 6.5s5 2.5 4.5 5c-.5 2.7-2.5 4-4.5 3.3"/>', 1) },
    { k: 'reddit', n: 'Reddit', c: '#ff4500', h: ['reddit.com', 'redd.it'], i: sv('<circle cx="12" cy="14" r="6.5"/><circle cx="9.5" cy="13.5" r=".6"/><circle cx="14.5" cy="13.5" r=".6"/><path d="M9.5 16.5c1.5 1 3.500 1 5 0M13 7.5l1-4 3.5 1"/><circle cx="18" cy="4.7" r="1.2"/>', 1) },
    { k: 'threads', n: 'Threads', c: '#000', h: ['threads.net', 'threads.com'], at: 1, i: sv('<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>', 1) },
    { k: 'discord', n: 'Discord', c: '#5865f2', h: ['discord.gg', 'discord.com'], i: sv('<path d="M8 8.5c2.6-1 5.4-1 8 0M7 17c3 1.7 7 1.7 10 0"/><path d="M8 8.5 6 17M16 8.5 18 17"/><circle cx="9.5" cy="13" r="1"/><circle cx="14.5" cy="13" r="1"/>', 1) },
    { k: 'twitch', n: 'Twitch', c: '#9146ff', h: ['twitch.tv'], at: 1, i: sv('<path d="M21 2H3v16h5v4l4-4h5l4-4V2zM11 11V7M16 11V7"/>', 1) },
    { k: 'spotify', n: 'Spotify', c: '#1db954', h: ['spotify.com'], i: sv('<circle cx="12" cy="12" r="10"/><path d="M7 9.5c3.5-1 7.5-.7 10.5 1M7.5 12.8c3-.8 6-.5 8.5 1M8 16c2.4-.6 4.6-.4 6.5.7"/>', 1) },
    { k: 'email', n: 'Email', c: '#ea4335', h: [], i: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', 1) },
    { k: 'website', n: 'Website', c: '#2563eb', h: [], i: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>', 1) }
  ];
  var PBY = {};
  PLAT.forEach(function (p) { PBY[p.k] = p; });
  /* reads a pasted link: works out the site, the account name and the clean link to save. Gives { err } if it cannot. */
  function socParse(raw) {
    var v = String(raw || '').trim();
    if (!v) return { empty: true };
    if (/^mailto:/i.test(v)) v = v.slice(7).trim();
    if (/^[^\s@<>"'\/:]+@[^\s@<>"'\/]+\.[^\s@<>"'\/]+$/.test(v)) {
      return v.length < 180 ? { key: 'email', p: PBY.email, url: 'mailto:' + v, handle: v } : { err: 'This email is too long.' };
    }
    var digits = v.replace(/[\s().\-]/g, '').replace(/^\+/, '');
    if (/^\+?[\d\s().\-]+$/.test(v) && /^\d{7,15}$/.test(digits)) return { key: 'whatsapp', p: PBY.whatsapp, url: 'https://wa.me/' + digits, handle: '+' + digits };
    if (!/^https?:\/\//i.test(v)) {
      if (/\s/.test(v) || !/^[^\s\/]+\.[^\s\/]+/.test(v)) return { err: 'Paste the full link, like https://instagram.com/name' };
      v = 'https://' + v;
    }
    var u;
    try { u = new URL(v.replace(/^http:\/\//i, 'https://')); } catch (e) { return { err: 'This link does not look right.' }; }
    if (u.protocol !== 'https:' || !/\./.test(u.hostname)) return { err: 'This link does not look right.' };
    var host = u.hostname.toLowerCase().replace(/^(www|m|mobile|web|open|api|l)\.(?=[^.]+\.)/, '');
    var p = PBY.website;
    PLAT.forEach(function (q) { if (q.h.some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) p = q; });
    var segs = u.pathname.split('/').filter(Boolean).map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } });
    var s0 = segs[0] || '', s1 = segs[1] || '', h = '';
    if (p.k === 'whatsapp') h = /^\d{5,}$/.test(s0) ? '+' + s0 : '';
    else if (p.k === 'youtube') h = s0.charAt(0) === '@' ? s0 : /^(channel|c|user)$/.test(s0) ? s1 : '';
    else if (p.k === 'linkedin') h = /^(in|company|school)$/.test(s0) ? s1 : '';
    else if (p.k === 'reddit') h = /^(u|user)$/.test(s0) ? 'u/' + s1 : s0 === 'r' ? 'r/' + s1 : '';
    else if (p.k === 'snapchat') h = s0 === 'add' ? s1 : '';
    else if (p.k === 'spotify') h = s0 === 'user' ? s1 : '';
    else if (p.k === 'facebook') h = s0 === 'profile.php' ? '' : /^(share|sharer|groups|pages|people)$/.test(s0) ? s1 : s0;
    else if (p.k === 'discord') h = '';
    else if (p.k === 'website') h = host;
    else h = s0;
    if (p.at && h) h = '@' + h.replace(/^@/, '');
    if (h.length > 40) h = h.slice(0, 40) + '…';
    var url = 'https://' + u.hostname + (u.port ? ':' + u.port : '') + u.pathname.replace(/\/+$/, '') + (/^(website|facebook|youtube)$/.test(p.k) ? u.search : '');
    if (!/^https:\/\/[^\s<>"']{4,190}$/.test(url)) return { err: 'This link is too long or has a strange character.' };
    return { key: p.k, p: p, url: url, handle: h };
  }
  function socBadge(p, tag) {
    var n = document.createElement(tag || 'span');
    n.className = 'soc soc-' + p.k;
    n.style.background = p.c; n.style.color = p.f || '#fff';
    n.innerHTML = p.i;
    return n;
  }
  /* the saved links of a person, in a fixed order: [{ p, k, n, url, handle }] */
  function socEntries(links) {
    var out = [];
    PLAT.forEach(function (p) {
      var u = links && links[p.k];
      if (typeof u !== 'string' || !/^(https:\/\/|mailto:)/i.test(u)) return;
      var r = socParse(u);
      out.push({ p: p, k: p.k, n: p.n, url: u, handle: (r && r.handle) || '' });
    });
    return out;
  }
  /* a round logo with its name under it, as a link (profile page and another person's profile) */
  function socLink(e) {
    var a = document.createElement('a');
    a.className = 'gp-s';
    a.href = e.url;
    a.setAttribute('aria-label', e.n + (e.handle ? ' ' + e.handle : ''));
    if (e.url.indexOf('https') === 0) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.appendChild(socBadge(e.p, 'span'));
    var s = document.createElement('span');
    s.className = 'gp-sn';
    s.textContent = e.n;
    a.appendChild(s);
    return a;
  }
  window.GX_SOC = { entries: socEntries, link: socLink };
  window.__socRow = function (box, links) {
    box.textContent = '';
    socEntries(links).forEach(function (e) { box.appendChild(socLink(e)); });
  };

  var socLinks = {}, socOrigLinks = {}, slList, slIn, slBtn, slPrev;
  function socSnap(l) { return JSON.stringify(socEntries(l).map(function (e) { return [e.k, e.url]; })); }
  function socPick(l) { var o = {}; socEntries(l).forEach(function (e) { o[e.k] = e.url; }); return o; }
  function socRow(p, handle, onRemove) {
    var row = document.createElement('div');
    row.className = 'sl-row';
    row.appendChild(socBadge(p, 'span'));
    var t = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    t.className = 'sl-t'; b.textContent = p.n; s.textContent = handle || '';
    t.appendChild(b); t.appendChild(s); row.appendChild(t);
    if (onRemove) {
      var x = document.createElement('button');
      x.type = 'button'; x.className = 'sl-x no-rip'; x.setAttribute('aria-label', 'Remove ' + p.n);
      x.innerHTML = X_SVG;
      x.addEventListener('click', onRemove);
      row.appendChild(x);
    }
    return row;
  }
  /* the list of added links (each with a remove button) */
  function socRender() {
    slList.textContent = '';
    socEntries(socLinks).forEach(function (e) {
      slList.appendChild(socRow(e.p, e.handle, function () { delete socLinks[e.k]; socRender(); syncSave(); pfRefreshView(); }));
    });
  }
  /* under the box: the logo and name of the link being typed, as soon as it is recognised */
  function socPreview() {
    var r = socParse(slIn.value);
    slPrev.textContent = '';
    slBtn.disabled = true;
    if (r.empty) { slPrev.textContent = 'Paste a link and its logo and name appear here.'; return r; }
    if (r.err) { slPrev.textContent = r.err; return r; }
    slPrev.appendChild(socRow(r.p, r.handle, null));
    slBtn.disabled = false;
    return r;
  }
  /* adds the typed link to the list; false only if something was typed that cannot be used */
  function socAdd() {
    var r = socParse(slIn.value);
    if (r.empty) return true;
    if (r.err) { showToast('Something Went Wrong', r.err, 'err'); return false; }
    socLinks[r.key] = r.url;
    slIn.value = '';
    socRender(); socPreview(); syncSave(); pfRefreshView();
    return true;
  }
  (function socBuild() {
    var st = document.createElement('style');
    st.textContent =
      '.gp-s{flex:none;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u,1px) * 12);min-width:calc(var(--u,1px) * 108);color:#fff;text-decoration:none;-webkit-tap-highlight-color:transparent}'
      + '.gp-s .soc{width:calc(var(--u,1px) * 108);height:calc(var(--u,1px) * 108);box-sizing:border-box;border:1px solid rgba(255,255,255,.18)}'
      + '.gp-s .soc svg{width:44%;height:44%}'
      + '.gp-sn{font-size:calc(var(--u,1px) * 22);color:#8e8e93;white-space:nowrap}'
      + '.gp-s:active .soc{transform:scale(.92)}'
      + '.sl-row{display:flex;align-items:center;gap:14px;padding:8px 4px}'
      + '.sl-row+.sl-row{border-top:1px solid rgba(255,255,255,.16)}'
      + '.sl-row .soc{width:40px;height:40px;box-sizing:border-box;border:1px solid rgba(255,255,255,.18)}'
      + '.sl-row .soc svg{width:22px;height:22px}'
      + '.sl-t{flex:1;min-width:0;text-align:left}'
      + '.sl-t b{display:block;font-size:15px;font-weight:600}'
      + '.sl-t span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:rgba(255,255,255,.55)}'
      + '.sl-x{flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;margin:0;padding:0;border:0;border-radius:50%;background:none;color:rgba(255,255,255,.6);box-shadow:none;filter:none}'
      + '.sl-x svg{width:18px;height:18px}'
      + '.sl-add{display:flex;align-items:center;gap:10px;padding:10px 4px 4px}'
      + '.pf-in.sl-in{flex:1;min-width:0;padding:12px 14px;border:1px solid rgba(255,255,255,.3);border-radius:10px;text-align:left}'
      + '.sl-btn{flex:none;width:auto;height:44px;margin:0;padding:0 18px;border:0;border-radius:10px;background:#fff;color:#000;font:inherit;font-weight:700;box-shadow:none;filter:none}'
      + '.sl-btn:disabled{opacity:.4}'
      + '.sl-prev{min-height:48px;padding:8px 4px;font-size:13px;color:rgba(255,255,255,.55);text-align:left}'
      + '.sl-prev .sl-row{padding:0}'
      + '#pfPage:not(.editing) .sl-add,#pfPage:not(.editing) .sl-prev,#pfPage:not(.editing) .sl-x{display:none}';
    document.head.appendChild(st);
    var box = $('pfSoc'), add = document.createElement('div');
    add.className = 'sl-add';
    slList = document.createElement('div');
    slList.className = 'sl-list';
    slIn = document.createElement('input');
    slIn.className = 'pf-in sl-in'; slIn.type = 'text'; slIn.maxLength = 300; slIn.placeholder = 'Paste a link';
    slIn.setAttribute('aria-label', 'Link'); slIn.autocomplete = 'off'; slIn.autocapitalize = 'none'; slIn.spellcheck = false; slIn.setAttribute('inputmode', 'url');
    slBtn = document.createElement('button');
    slBtn.type = 'button'; slBtn.className = 'sl-btn no-rip'; slBtn.textContent = 'Add'; slBtn.disabled = true;
    slPrev = document.createElement('div');
    slPrev.className = 'sl-prev'; slPrev.setAttribute('aria-live', 'polite');
    add.appendChild(slIn); add.appendChild(slBtn);
    box.appendChild(slList); box.appendChild(add); box.appendChild(slPrev);
    slIn.addEventListener('input', socPreview);
    /* a pasted link is added at once */
    slIn.addEventListener('paste', function () { setTimeout(function () { var r = socParse(slIn.value); if (!r.empty && !r.err) socAdd(); }, 0); });
    slIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); socAdd(); } });
    slBtn.addEventListener('click', socAdd);
    socPreview();
  })();
  function nameChanged() { var i = $('pfNameIn'); return i.value.trim() !== (i.dataset.orig || ''); }
  function socChanged() { return socSnap(socLinks) !== socSnap(socOrigLinks) || $('pfHide').checked !== ($('pfHide').dataset.orig === '1'); }
  $('pfHide').addEventListener('change', syncSave);
  function syncSave() { $('pfSave').disabled = !(nameChanged() || socChanged()); }
  function loadSocials() {
    window.GOYAME_RPC('goyame_my_profile').then(function (no) { return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) }); }).then(function (l) {
      socOrigLinks = socPick(l); socLinks = socPick(l);
      socRender(); socPreview();
      $('pfHide').checked = !!(l && l.hide_no === '1'); $('pfHide').dataset.orig = $('pfHide').checked ? '1' : '0';
      syncSave(); pfRefreshView();
    }).catch(function () {});
  }
  $('pfNameIn').addEventListener('input', syncSave);
  $('pfSave').addEventListener('click', function () {
    var v = $('pfNameIn').value.trim();
    if (!socAdd()) return;
    var links = socPick(socLinks);
    if ($('pfHide').checked) links.hide_no = '1';
    $('pfSave').disabled = true;
    showToast('Please Wait', 'Saving…', 'load');
    Promise.resolve(nameChanged() ? updateMeta({ custom_name: v || null }) : null).then(function () {
      return socChanged() ? window.GOYAME_RPC('goyame_socials_set', { p_links: links }) : null;
    }).then(function () {
      socOrigLinks = socPick(socLinks);
      $('pfHide').dataset.orig = $('pfHide').checked ? '1' : '0';
      syncSave(); setEdit(false, false);
      showToast('Saved', 'Your profile was updated.', 'ok');
    }).catch(function () {
      syncSave();
      showToast('Something Went Wrong', 'Could not save. Check your internet and the links, then try again.', 'err');
    });
  });
  $('pfAvBtn').addEventListener('click', function () { $('pfFile').click(); });
  $('pfFile').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f || !curUser) return;
    if (!/^image\//.test(f.type)) { showToast('Something Went Wrong', 'Please choose an image.', 'err'); return; }
    showToast('Please Wait', 'Uploading…', 'load');
    var uid = curUser.id;
    shrinkImage(f).then(function (blob) {
      return loadSupabase().then(function (c) {
        var path = uid + '/avatar.jpg';
        return c.storage.from(AV_BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' }).then(function (r) {
          if (r.error) throw r.error;
          var pub = c.storage.from(AV_BUCKET).getPublicUrl(path).data.publicUrl;
          return updateMeta({ custom_avatar: pub + '?v=' + Date.now() });
        });
      });
    }).then(function () {
      showToast('Saved', 'Your photo was updated.', 'ok');
    }).catch(function (e) {
      var nb = e && /bucket|not found|row-level|policy|security/i.test(String(e.message || ''));
      showToast('Something Went Wrong', nb ? 'Photo upload is not set up on the server yet.' : 'Could not upload the photo. Please try again.', 'err');
    });
  });
  $('pfReset').addEventListener('click', function () {
    showToast('Please Wait', 'Saving…', 'load');
    updateMeta({ custom_avatar: null }).then(function () {
      showToast('Saved', 'Your photo was updated.', 'ok');
    }).catch(function () {
      showToast('Something Went Wrong', 'Could not reach the server. Check your internet and try again.', 'err');
    });
  });
  $('spProfile').addEventListener('click', openPF);
  $('pfBack').addEventListener('click', function () { closePF(false); });
  window.addEventListener('popstate', function () { if (pfOpen) closePF(true); });
  window.addEventListener('galaxy:logout', function () { if (pfOpen) closePF(true); });
  function closeSP() {
    closeLangMenu();
    if (pfOpen) closePF(false);
    if (!spOpen) return;
    spOpen = false;
    document.body.classList.remove('sp-open');
    $('spPanel').setAttribute('inert', '');
    $('spPanel').setAttribute('aria-hidden', 'true');
    $('spTab').setAttribute('aria-expanded', 'false');
  }
  $('spTab').addEventListener('click', openSP);
  $('spBackdrop').addEventListener('click', closeSP);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSP(); });
  $('spLogout').addEventListener('click', function () {
    closeSP();
    showConfirm('Log Out?', 'Are you sure you want to log out?', logout);
  });

  window.__showPage = showPage;
  window.__setAvatar = setAvatar;
  window.showToast = showToast;
  window.showConfirm = showConfirm;
  window.tr = tr;
  window.logout = logout;
  window.GOYAME_CLIENT = loadSupabase;
  window.GOYAME_SB = loadSupabase;
  window.GOYAME_RPC = async function (name, args) {
    var client = await loadSupabase();
    var res = await client.rpc(name, args || {});
    if (res.error) {
      if (res.status === 401 || res.status === 403 || /jwt|not signed in|session/i.test(String(res.error.message || ''))) verifySignedIn();
      throw res.error;
    }
    return res.data;
  };

  /* =====================================================================
     Startup
     ===================================================================== */
  (async function startup() {
    if (hasSavedSession()) $('login').classList.add('hidden');
    if (hasSavedSession()) loadSupabase().catch(function () {});   // start downloading the sign-in library right away

    if (!navigator.onLine) {
      
      await new Promise(function (resolve) { window.addEventListener('online', resolve, { once: true }); });
    }

    var resumed = false;
    if (hasSavedSession()) {
      resumed = await Promise.race([resumeSession(), sleep(15000).then(function () { return false; })]).catch(function () { return false; });
    }
    startupDone = true;
    if (!resumed) {
      showPage('login');
      
    }
  })();

  /* =====================================================================
     Tap feedback (short vibration)
     ===================================================================== */
  document.addEventListener('pointerdown', function (e) {
    var btn = e.target.closest('button');
    if (!btn || btn.closest('.pf-avbtn, .sp-prof, .pf-link, .no-rip')) return;
    if (navigator.vibrate) navigator.vibrate(12);
  });

  /* =====================================================================
     Block copy / cut / text selection (inputs stay usable)
     ===================================================================== */
  ['selectstart', 'copy', 'cut'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var el = e.target;
      if (el && el.nodeType === 3) el = el.parentNode;
      if (el && el.closest && el.closest('input,textarea,[contenteditable=true],[contenteditable=""]')) return;
      e.preventDefault();
    }, true);
  });

  // Remove any old service worker (including the retired push one) so no stale copy of the site is served
  try {
    if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then(function (list) { list.forEach(function (r) { r.unregister(); }); }).catch(function () {});
    if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () {});
  } catch (e) {}

})();
