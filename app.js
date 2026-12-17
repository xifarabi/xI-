(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var reducedMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* =====================================================================
     Language
     ===================================================================== */
  var LANG_KEY = 'gox_lang';
  var FLAG_OPEN = '<svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
  var LANGS = [
    { id: 'en', name: 'English', flag: '<rect width="60" height="40" fill="#012169"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="8"/><path d="M0 0 60 40M60 0 0 40" stroke="#C8102E" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#C8102E" stroke-width="8"/>' },
    { id: 'bn', name: 'বাংলা', flag: '<rect width="60" height="40" fill="#006A4E"/><circle cx="27" cy="20" r="11" fill="#F42A41"/>' },
    { id: 'hi', name: 'हिन्दी', flag: '<rect width="60" height="40" fill="#fff"/><rect width="60" height="13.4" fill="#FF9933"/><rect y="26.6" width="60" height="13.4" fill="#138808"/><circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1.4"/>' },
    { id: 'es', name: 'Español', flag: '<rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/>' },
    { id: 'fr', name: 'Français', flag: '<rect width="20" height="40" fill="#0055A4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#EF4135"/>' }
  ];
  var TICK_SVG = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

  // Each entry: English text -> [bn, hi, es, fr]
  var DICT = {};
  function T(en, bn, hi, es, fr) { DICT[en] = { bn: bn, hi: hi, es: es, fr: fr }; }
  (window.GX_TEXTS || []).forEach(function (a) { T.apply(null, a); });   // all texts live in texts.js


  var PATTERNS = [
    { re: /^Opening (.+)…$/,
      bn: function (x) { return x + ' খুলছি…'; },
      hi: function (x) { return x + ' खोल रहे हैं…'; },
      es: function (x) { return 'Abriendo ' + x + '…'; },
      fr: function (x) { return 'Ouverture de ' + x + '…'; } }
  ];

  var curLang = 'en';
  try {
    var savedLang = localStorage.getItem(LANG_KEY);
    if (LANGS.some(function (l) { return l.id === savedLang; })) curLang = savedLang;
  } catch (e) {}
  document.documentElement.lang = curLang;

  var trUsed = false;

  function trText(s) {
    if (curLang === 'en') return s;
    var t = s.trim();
    if (!t) return s;
    var hit = DICT[t];
    if (hit && hit[curLang]) return s.replace(t, hit[curLang]);
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = PATTERNS[i].re.exec(t);
      if (m && PATTERNS[i][curLang]) return s.replace(t, PATTERNS[i][curLang](m[1]));
    }
    return s;
  }
  function tr(s) { return trText(s); }

  function trNode(node) {
    var cur = node.nodeValue;
    var base = (node.__tr !== undefined && cur === node.__tr) ? node.__en : cur;
    var out = trText(base);
    if (out !== base) {
      node.__en = base;
      node.__tr = out;
      trUsed = true;
      if (cur !== out) node.nodeValue = out;
    } else {
      if (node.__tr !== undefined && cur === node.__tr) node.nodeValue = base;
      node.__tr = undefined;
    }
  }
  function trTree(el) {
    if (el.nodeType === 3) return trNode(el);
    if (el.nodeType !== 1) return;
    var tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    for (var c = el.firstChild; c; c = c.nextSibling) trTree(c);
  }
  var trQueued = false;
  function trSchedule() {
    if (trQueued || (curLang === 'en' && !trUsed)) return;
    trQueued = true;
    requestAnimationFrame(function () { trQueued = false; trTree(document.body); });
  }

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
    document.documentElement.lang = id;
    trTree(document.body);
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
  if (curLang !== 'en') trTree(document.body);
  new MutationObserver(trSchedule).observe(document.body, { childList: true, subtree: true, characterData: true });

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
    if (window.__stars) window.__stars.sync();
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
    var any = false;
    SOC.forEach(function (r) { var row = socIn[r[0]].parentNode, show = pfEditing || !!socIn[r[0]].value.trim(); row.hidden = !show; if (show) any = true; });
    $('pfSoc').previousElementSibling.hidden = !any; $('pfSoc').hidden = !any;
  }
  function setEdit(on, revert) {
    pfEditing = on; $('pfPage').classList.toggle('editing', on);
    $('pfNameIn').readOnly = !on; $('pfHide').disabled = !on;
    SOC.forEach(function (r) { socIn[r[0]].readOnly = !on; });
    if (revert) {
      $('pfNameIn').value = $('pfNameIn').dataset.orig || '';
      SOC.forEach(function (r) { socIn[r[0]].value = socIn[r[0]].dataset.orig; });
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
  /* ----- social links ----- */
  var SOC = [
    ['facebook', 'Facebook', 'none', 'Profile link or username', '<circle cx="12" cy="12" r="12" fill="#1877f2"/><path fill="#fff" d="M16.67 15.47 17.2 12h-3.33V9.75c0-.95.47-1.88 1.96-1.88h1.52V4.92s-1.37-.23-2.69-.23c-2.74 0-4.53 1.66-4.53 4.67V12H7.08v3.47h3.05v8.39a12.1 12.1 0 0 0 3.75 0v-8.39z"/>'],
    ['messenger', 'Messenger', 'none', 'm.me link or username', '<defs><linearGradient id="@G" x1="12" y1="24" x2="12" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0062ff"/><stop offset=".55" stop-color="#a033ff"/><stop offset="1" stop-color="#ff5c87"/></linearGradient></defs><rect x="5" y="6" width="14" height="11" fill="#fff"/><g fill="url(#@G)"><path d="M12 0C5.24 0 0 4.95 0 11.64c0 3.5 1.44 6.52 3.78 8.6.2.17.32.42.33.69l.07 2.14c.02.68.72 1.13 1.35.85l2.39-1.05c.2-.09.43-.1.64-.05 1.09.3 2.26.46 3.47.46 6.76 0 12-4.95 12-11.64S18.76 0 12 0zm7.2 8.9-3.52 5.6c-.56.88-1.76 1.11-2.6.48l-2.8-2.1a.9.9 0 0 0-1.08 0l-3.79 2.87c-.5.38-1.17-.22-.82-.75l3.52-5.6c.56-.88 1.76-1.11 2.6-.48l2.8 2.1a.9.9 0 0 0 1.08 0l3.79-2.87c.5-.38 1.17.22.82.75z"/></g>'],
    ['instagram', 'Instagram', 'none', 'Profile link or username', '<defs><linearGradient id="@G" x1="2" y1="24" x2="22" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#feda75"/><stop offset=".28" stop-color="#fa7e1e"/><stop offset=".55" stop-color="#d62976"/><stop offset=".78" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect width="24" height="24" rx="6.5" fill="url(#@G)"/><rect x="4.6" y="4.6" width="14.8" height="14.8" rx="4.4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1.05" fill="#fff"/>'],
    ['whatsapp', 'WhatsApp', 'none', 'Number with country code', '<circle cx="12" cy="12" r="12" fill="#25d366"/><g fill="#fff" transform="translate(12 12) scale(.72) translate(-12 -12)"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41z"/></g>'],
    ['email', 'Email', '#000', 'name@example.com', '<path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.2-8 5-8-5V6l8 5 8-5z"/>'],
    ['website', 'Website', '#000', 'https://example.com', '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.95a15.7 15.7 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.9 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a8.2 8.2 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A8 8 0 0 1 5.08 16zM8.03 8H5.08a8 8 0 0 1 4.33-3.56A15.7 15.7 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66a14.7 14.7 0 0 1 0-4h4.68a14.7 14.7 0 0 1 0 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14a16.5 16.5 0 0 0 0-4h3.38a8.2 8.2 0 0 1 0 4z"/>']
  ];
  var SOC_BASE = { facebook: 'https://facebook.com/', messenger: 'https://m.me/', instagram: 'https://instagram.com/' };
  var socN = 0;
  function socBadge(row, tag) {
    var n = document.createElement(tag); n.className = 'soc soc-' + row[0];
    if (row[2] !== 'none') n.style.background = row[2]; else n.classList.add('soc-img');
    n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + row[4].replace(/@G/g, 'sg' + (++socN)) + '</svg>';
    return n;
  }
  function socNorm(k, v) {
    v = (v || '').trim();
    if (!v) return '';
    if (k === 'email') return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v) && v.length < 180 ? 'mailto:' + v : null;
    if (k === 'whatsapp') { var d = v.replace(/\D/g, ''); return d.length >= 7 && d.length <= 15 ? 'https://wa.me/' + d : null; }
    var u = null;
    if (/^https?:\/\//i.test(v)) u = 'https://' + v.replace(/^https?:\/\//i, '');
    else if (k === 'website' && /^[^\s\/]+\.[^\s\/]+/.test(v)) u = 'https://' + v;
    else if (SOC_BASE[k] && /^@?[\w.\-]+$/.test(v)) u = SOC_BASE[k] + v.replace(/^@/, '');
    return u && /^https:\/\/[^\s<>"']{4,190}$/.test(u) ? u : null;
  }
  function socShow(k, u) { return k === 'email' ? String(u || '').replace(/^mailto:/, '') : k === 'whatsapp' ? String(u || '').replace(/^https:\/\/wa\.me\//, '') : (u || ''); }
  window.__socRow = function (box, links) {
    box.textContent = '';
    SOC.forEach(function (r) {
      var u = links && links[r[0]];
      if (typeof u !== 'string' || !/^(https:\/\/|mailto:)/i.test(u)) return;
      var a = socBadge(r, 'a'); a.href = u; a.setAttribute('aria-label', r[1]);
      if (u.indexOf('https') === 0) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      box.appendChild(a);
    });
  };
  var socIn = {};
  SOC.forEach(function (r) {
    var row = document.createElement('div'); row.className = 'pf-soc';
    var inp = document.createElement('input'); inp.className = 'pf-in'; inp.type = r[0] === 'email' ? 'email' : 'text'; inp.maxLength = 190;
    inp.placeholder = r[3]; inp.setAttribute('aria-label', r[1]); inp.autocomplete = 'off'; inp.autocapitalize = 'none'; inp.dataset.orig = '';
    inp.addEventListener('input', syncSave);
    socIn[r[0]] = inp; row.appendChild(socBadge(r, 'span')); row.appendChild(inp); $('pfSoc').appendChild(row);
  });
  function nameChanged() { var i = $('pfNameIn'); return i.value.trim() !== (i.dataset.orig || ''); }
  function socChanged() { return SOC.some(function (r) { return socIn[r[0]].value.trim() !== socIn[r[0]].dataset.orig; }) || $('pfHide').checked !== ($('pfHide').dataset.orig === '1'); }
  $('pfHide').addEventListener('change', syncSave);
  function syncSave() { $('pfSave').disabled = !(nameChanged() || socChanged()); }
  function loadSocials() {
    window.GOYAME_RPC('goyame_my_profile').then(function (no) { return window.GOYAME_RPC('goyame_socials_get', { p_no: String(no) }); }).then(function (l) {
      SOC.forEach(function (r) { var v = socShow(r[0], l && l[r[0]]); socIn[r[0]].value = v; socIn[r[0]].dataset.orig = v; });
      $('pfHide').checked = !!(l && l.hide_no === '1'); $('pfHide').dataset.orig = $('pfHide').checked ? '1' : '0';
      syncSave(); pfRefreshView();
    }).catch(function () {});
  }
  $('pfNameIn').addEventListener('input', syncSave);
  $('pfSave').addEventListener('click', function () {
    var v = $('pfNameIn').value.trim(), links = {}, bad = '';
    SOC.forEach(function (r) { var n = socNorm(r[0], socIn[r[0]].value); if (n === null) bad = bad || r[1]; else if (n) links[r[0]] = n; });
    if (bad) { showToast('Something Went Wrong', 'Check the ' + bad + ' link.', 'err'); return; }
    if ($('pfHide').checked) links.hide_no = '1';
    $('pfSave').disabled = true;
    showToast('Please Wait', 'Saving…', 'load');
    Promise.resolve(nameChanged() ? updateMeta({ custom_name: v || null }) : null).then(function () {
      return socChanged() ? window.GOYAME_RPC('goyame_socials_set', { p_links: links }) : null;
    }).then(function () {
      SOC.forEach(function (r) { var x = socShow(r[0], links[r[0]]); socIn[r[0]].value = x; socIn[r[0]].dataset.orig = x; });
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
     Button ripple + tap feedback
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

  /* =====================================================================
     Star field behind the login page
     ===================================================================== */
  window.__stars = (function () {
    var canvas = document.createElement('canvas');
    canvas.id = 'galaxyBg';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext('2d');
    if (!ctx) return { sync: function () {} };

    var COLORS = ['255,255,255', '255,255,255', '255,255,255', '200,222,255', '255,236,205'];
    var w = 0, h = 0, dpr = 1;
    var stars = [], comets = [];
    var running = false, raf = 0, last = 0, nextComet = 0;

    function rand(a, b) { return a + Math.random() * (b - a); }

    function makeStar() {
      var r = Math.random() < 0.12 ? rand(1.1, 1.9) : rand(0.3, 1);
      return {
        x: rand(0, w), y: rand(0, h), r: r,
        v: (5 + 10 * r + rand(0, 8)) * (Math.random() < 0.5 ? -1 : 1),
        a: rand(0.35, 1), ph: rand(0, 6.28), tw: rand(0.6, 2.2),
        c: COLORS[Math.random() * COLORS.length | 0]
      };
    }
    function makeComet() {
      var dir = Math.random() < 0.5 ? -1 : 1;
      var ang = rand(0.5, 0.75);
      comets.push({
        x: dir < 0 ? rand(0.35 * w, 1.05 * w) : rand(-0.05 * w, 0.65 * w),
        y: rand(-30, 0.12 * h),
        dx: dir * Math.cos(ang), dy: Math.sin(ang),
        v: rand(520, 820), len: rand(110, 200), life: 0
      });
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var alpha = s.a * (reducedMotion ? 1 : 0.6 + 0.4 * Math.sin(t * s.tw + s.ph));
        ctx.fillStyle = 'rgba(' + s.c + ',' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.2832);
        ctx.fill();
      }
      for (var j = 0; j < comets.length; j++) {
        var c = comets[j];
        var tx = c.x - c.dx * c.len, ty = c.y - c.dy * c.len;
        var g = ctx.createLinearGradient(c.x, c.y, tx, ty);
        g.addColorStop(0, 'rgba(255,255,255,.95)');
        g.addColorStop(0.4, 'rgba(190,215,255,.35)');
        g.addColorStop(1, 'rgba(190,215,255,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 1.6, 0, 6.2832);
        ctx.fill();
      }
    }

    function resize() {
      var nw = window.innerWidth, nh = window.innerHeight;
      var widthChanged = nw !== w;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = nw; h = nh;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (widthChanged || !stars.length) {
        var count = Math.min(170, Math.round(w * h / 5200));
        stars = [];
        for (var i = 0; i < count; i++) stars.push(makeStar());
      } else {
        stars.forEach(function (s) { if (s.y > h) s.y = rand(0, h); });
      }
      if (!running) draw(0);
    }

    function tick(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x += s.v * dt;
        if (s.x > w + 3) s.x = -3; else if (s.x < -3) s.x = w + 3;
      }
      if (now >= nextComet) {
        makeComet();
        if (Math.random() < 0.2) setTimeout(function () { if (running) makeComet(); }, rand(250, 600));
        nextComet = now + rand(3500, 8500);
      }
      for (var k = comets.length - 1; k >= 0; k--) {
        var c = comets[k];
        c.x += c.dx * c.v * dt;
        c.y += c.dy * c.v * dt;
        c.life += dt;
        if (c.y - c.dy * c.len > h + 20 || c.x < -c.len - 40 || c.x > w + c.len + 40 || c.life > 4) comets.splice(k, 1);
      }
      draw(now / 1000);
      raf = requestAnimationFrame(tick);
    }

    function sync() {
      var visible = !$('login').classList.contains('hidden') && !document.hidden;
      if (!visible) {
        running = false;
        cancelAnimationFrame(raf);
        comets.length = 0;
        canvas.style.display = 'none';
        return;
      }
      if (running) return;
      canvas.style.display = 'block';
      resize();
      if (reducedMotion) { draw(0); return; }
      running = true;
      last = performance.now();
      nextComet = last + rand(1800, 4000);
      raf = requestAnimationFrame(tick);
    }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { if (canvas.style.display === 'block') resize(); }, 120);
    });
    document.addEventListener('visibilitychange', sync);
    return { sync: sync };
  })();

  /* =====================================================================
     Rotating moon logo
     ===================================================================== */
  (function () {
    var SIZE = 128;            // canvas size
    var TEX_W = 256, TEX_H = 128;
    var TAU = 6.2832;

    function mulberry32(seed) {
      return function () {
        seed = 1831565813 + (seed |= 0) | 0;
        var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }

    var hostEls = document.querySelectorAll('.xl[data-h]');
    if (!hostEls.length) return;

    // Value noise
    var rng = mulberry32(77);
    var perm = [];
    for (var i = 0; i < 512; i++) perm.push(Math.floor(256 * rng()));
    function hash(x, y, z) { return perm[(perm[(perm[x & 255] + y) & 255] + z) & 255] / 255; }
    function smooth(t) { return t * t * (3 - 2 * t); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function noise(x, y, z) {
      var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      var u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi);
      return lerp(
        lerp(lerp(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), lerp(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
        lerp(lerp(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), lerp(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v),
        w
      );
    }
    function fbm(x, y, z) {
      return 0.5 * noise(x, y, z) + 0.25 * noise(2 * x, 2 * y, 2 * z) + 0.15 * noise(4 * x, 4 * y, 4 * z) + 0.1 * noise(8 * x, 8 * y, 8 * z);
    }

    // Moon surface texture (equirectangular): terrain, dark plains and craters
    var texture = new Uint8ClampedArray(TEX_W * TEX_H);
    (function buildTexture() {
      var r = mulberry32(2026), craters = [], n;
      for (n = 0; n < 260; n++) {
        var cz = 2 * r() - 1, ca = TAU * r(), cr = Math.sqrt(1 - cz * cz);
        var rad = 0.018 + 0.2 * Math.pow(r(), 3.2);
        craters.push([cr * Math.cos(ca), cz, cr * Math.sin(ca), rad, Math.cos(1.25 * rad)]);
      }
      for (var row = 0; row < TEX_H; row++) {
        var lat = (0.5 - (row + 0.5) / TEX_H) * Math.PI;
        var cl = Math.cos(lat), sl = Math.sin(lat);
        for (var col = 0; col < TEX_W; col++) {
          var lon = TAU * ((col + 0.5) / TEX_W - 0.5);
          var px = cl * Math.cos(lon), py = sl, pz = cl * Math.sin(lon);
          var v = 0.66 + 0.5 * (fbm(3 * px + 9, 3 * py + 9, 3 * pz + 9) - 0.5);
          var plains = fbm(1.5 * px + 40, 1.5 * py + 40, 1.5 * pz + 40);
          plains = Math.max(0, Math.min(1, (plains - 0.5) / 0.1));
          v -= 0.26 * smooth(plains);
          v += 0.07 * (noise(40 * px, 40 * py, 40 * pz) - 0.5);
          for (n = 0; n < craters.length; n++) {
            var c = craters[n];
            var dot = px * c[0] + py * c[1] + pz * c[2];
            if (dot < c[4]) continue;
            var e = Math.acos(Math.min(1, dot)) / c[3];
            if (e < 1) v -= 0.11 * (1 - e * e) - 0.05 * Math.max(0, e - 0.7);
            else v += 0.1 * (1.25 - e);
          }
          texture[row * TEX_W + col] = Math.max(0, Math.min(255, 255 * v));
        }
      }
    })();

    // Light direction (normalised)
    var lx = -0.52, ly = 0.38, lz = 0.76;
    var ll = Math.sqrt(lx * lx + ly * ly + lz * lz);
    lx /= ll; ly /= ll; lz /= ll;

    function render(g, dt, time) {
      var st = g.st;
      if (!st.drag) {
        st.yaw += (0.22 + st.vy) * dt;
        st.vy *= Math.pow(0.04, dt);
        st.pitch += (0.18 - st.pitch) * Math.min(1, 0.8 * dt);
      }
      var cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
      var cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      var px = g.img.data, idx = 0;

      for (var row = 0; row < SIZE; row++) {
        for (var col = 0; col < SIZE; col++, idx += 4) {
          var x = (col + 0.5 - 64) / 44;
          var y = (64 - row - 0.5) / 44;
          var d2 = x * x + y * y;
          if (d2 > 1.06) { px[idx + 3] = 0; continue; }

          var edge = Math.max(0, Math.min(1, 44 * (1 - Math.sqrt(d2)) + 0.5));
          var z = Math.sqrt(Math.max(0, 1 - d2));
          var q = y * cp + z * sp;
          var e = -y * sp + z * cp;
          var a = x * cy + e * sy;
          var b = -x * sy + e * cy;
          var lon = Math.atan2(b, a);
          var lat = Math.asin(Math.max(-1, Math.min(1, q)));
          var tx = (lon / TAU + 0.5) * TEX_W | 0;
          var ty = (0.5 - lat / Math.PI) * TEX_H | 0;
          if (tx >= TEX_W) tx = TEX_W - 1;
          if (ty >= TEX_H) ty = TEX_H - 1;
          if (ty < 0) ty = 0;

          var tex = texture[ty * TEX_W + tx] / 255;
          var shade = 0.3 + 0.7 * Math.max(0, x * lx + y * ly + z * lz);
          shade *= 0.75 + 0.25 * z;
          var f = Math.min(255, tex * shade * 300);
          px[idx] = f;
          px[idx + 1] = 0.985 * f;
          px[idx + 2] = 0.93 * f;
          px[idx + 3] = 255 * edge;
        }
      }
      g.ctx.putImageData(g.img, 0, 0);

      // Occasional sparkle
      if (!st.sp && time > st.next) {
        var ang = Math.random() * TAU, dist = 44 * (0.25 + 0.6 * Math.random());
        st.sp = { t0: time, x: 64 + Math.cos(ang) * dist, y: 64 + Math.sin(ang) * dist, dur: 900 };
        st.next = time + 7000 + 9000 * Math.random();
      }
      if (st.sp) {
        var k = (time - st.sp.t0) / st.sp.dur;
        if (k >= 1) { st.sp = null; return; }
        var s = Math.sin(k * Math.PI), arm = 22 * s, c = g.ctx;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.translate(st.sp.x, st.sp.y);
        var glow = c.createRadialGradient(0, 0, 0, 0, 0, 9 * s + 1);
        glow.addColorStop(0, 'rgba(255,255,255,' + s + ')');
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = glow;
        c.beginPath();
        c.arc(0, 0, 9 * s + 1, 0, TAU);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,' + 0.9 * s + ')';
        c.lineWidth = 2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-arm, 0); c.lineTo(arm, 0);
        c.moveTo(0, -arm); c.lineTo(0, arm);
        c.stroke();
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-0.5 * arm, -0.5 * arm); c.lineTo(0.5 * arm, 0.5 * arm);
        c.moveTo(-0.5 * arm, 0.5 * arm); c.lineTo(0.5 * arm, -0.5 * arm);
        c.stroke();
        c.restore();
      }
    }

    var globes = [], looping = false, lastFrame = 0;

    function frame(t) {
      if (document.hidden) { looping = false; return; }
      var dt = Math.min(0.1, (t - lastFrame) / 1000);
      if (t - lastFrame >= 33) {
        lastFrame = t;
        for (var i = 0; i < globes.length; i++) {
          if (globes[i].host.offsetParent !== null) render(globes[i], dt, t);
        }
      }
      requestAnimationFrame(frame);
    }
    function startLoop() {
      if (looping) return;
      looping = true;
      lastFrame = performance.now();
      requestAnimationFrame(frame);
    }

    function makeGlobe(host, index) {
      var clipId = 'xc' + index;
      host.style.setProperty('--h', host.getAttribute('data-h') + 'px');
      host.insertAdjacentHTML('afterbegin',
        '<svg viewBox="0 0 82 98" aria-hidden="true"><defs><clipPath id="' + clipId + '"><rect x="0" y="34" width="82" height="62"/></clipPath></defs>' +
        '<g clip-path="url(#' + clipId + ')" stroke="#fff" stroke-width="14" fill="none"><line x1="6" y1="30" x2="57" y2="100"/><line x1="57" y1="30" x2="6" y2="100"/></g>' +
        '<rect x="57" y="34" width="14" height="62" fill="#fff"/></svg>');

      var cv = document.createElement('canvas');
      cv.width = cv.height = SIZE;
      host.appendChild(cv);
      var ctx = cv.getContext('2d');
      var st = {
        yaw: 6 * Math.random(), pitch: 0.18, vy: 0, drag: false, lx: 0, ly: 0,
        sp: null, next: performance.now() + 3500 + 3000 * Math.random()
      };
      var sensitivity = host.classList.contains('xl-big') ? 0.012 : 0.05;

      host.addEventListener('pointerdown', function (e) {
        st.drag = true; st.lx = e.clientX; st.ly = e.clientY; st.vy = 0;
        try { host.setPointerCapture(e.pointerId); } catch (err) {}
        host.style.cursor = 'grabbing';
      });
      host.addEventListener('pointermove', function (e) {
        if (!st.drag) return;
        var dx = e.clientX - st.lx, dy = e.clientY - st.ly;
        st.lx = e.clientX; st.ly = e.clientY;
        st.yaw -= dx * sensitivity;
        st.pitch = Math.max(-1.1, Math.min(1.1, st.pitch + dy * sensitivity));
        st.vy = -dx * sensitivity * 60;
        e.preventDefault();
      });
      var release = function () { st.drag = false; host.style.cursor = 'grab'; };
      host.addEventListener('pointerup', release);
      host.addEventListener('pointercancel', release);

      return { host: host, ctx: ctx, img: ctx.createImageData(SIZE, SIZE), st: st };
    }

    try {
      hostEls.forEach(function (el, i) { globes.push(makeGlobe(el, i)); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) startLoop(); });
      startLoop();
    } catch (err) { console.error(err); }
  })();

})();
