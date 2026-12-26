/* "Notifications" row in Settings: asks the browser for permission, gets a Firebase Cloud Messaging token
   and saves it (push_save). The database then calls the chat-push function for every new message. */
(function () {
  'use strict';
  var cfg = self.GX_PUSH, KEY = 'gx_push', SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  if (!cfg || !cfg.vapidKey || !cfg.firebase.apiKey) return;
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !window.Notification) return;
  var lang = document.getElementById('langBtn');
  if (!lang) return;

  var row = document.createElement('button');
  row.type = 'button';
  row.className = 'sp-row';
  row.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0"/></svg><span class="sp-label">Notifications</span><span class="sp-cur"></span>';
  lang.parentNode.insertBefore(row, lang);
  var state = row.querySelector('.sp-cur'), busy = false;

  function isOn() { try { return localStorage.getItem(KEY) === '1' && Notification.permission === 'granted'; } catch (e) { return false; } }
  function setOn(v) { try { if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} }
  function show(text) { state.textContent = text || (isOn() ? 'On' : 'Off'); }

  var sdk = null;
  function load() {
    if (!sdk) sdk = Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-messaging.js')]).then(function (m) {
      return { m: m[1], messaging: m[1].getMessaging(m[0].initializeApp(cfg.firebase)) };
    }).catch(function (e) { sdk = null; throw e; });
    return sdk;
  }

  async function register() {
    var f = await load();
    var reg = await navigator.serviceWorker.register('/push-sw.js');
    await navigator.serviceWorker.ready;
    var token = await f.m.getToken(f.messaging, { vapidKey: cfg.vapidKey, serviceWorkerRegistration: reg });
    var r = await window.GOYAME_RPC('push_save', { p_token: token });
    if (r && r.error) throw r.error;
  }

  async function off() {
    setOn(false);
    try { var f = await load(); await f.m.deleteToken(f.messaging); } catch (e) {}
  }

  row.addEventListener('click', async function () {
    if (busy) return;
    busy = true;
    try {
      if (isOn()) { await off(); show(); }
      else {
        /* the browser only allows the question right after a tap, so ask first */
        if (await Notification.requestPermission() !== 'granted') show('Blocked');
        else { show('...'); await register(); setOn(true); show(); }
      }
    } catch (e) {
      console.error('Notifications', e);
      show('Failed');
    }
    busy = false;
  });

  /* tokens change now and then: save the current one once after each sign in */
  var synced = false;
  function sync() {
    if (!document.body.classList.contains('in-app')) { synced = false; return; }
    if (synced || !isOn()) return;
    synced = true;
    register().catch(function (e) { console.error('Notifications', e); });
  }
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('galaxy:logout', function () { if (isOn()) off().then(function () { show(); }); });
  show();
  sync();
})();
