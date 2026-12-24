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
    window.GXProfile.refresh();
  }
  function closeSP() {
    closeLangMenu();
    window.GXProfile.close();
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
