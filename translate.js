/* Automatic translation of the site's own texts.
   - The English texts live in texts.js. Only those texts are ever sent to the translation API.
     Chat messages, names and anything a person types are never sent.
   - The API key goes in config.js (TRANSLATE_API_KEY). With no key, the site simply stays in English.
   - Which languages exist is decided by the LANGS list at the top of app.js (it shares the ids as window.GX_LANGS).
   - Translations are saved in the browser, so each text is translated only once per language. */
(function () {
  'use strict';
  if (window.__gxTr) return;
  window.__gxTr = true;

  var CFG = window.GX_CONFIG || {};
  var KEY = String(CFG.TRANSLATE_API_KEY || '').trim();
  var CUSTOM = String(CFG.TRANSLATE_API_URL || '').trim();
  var API = CUSTOM || 'https://translation.googleapis.com/language/translate/v2';
  var ENABLED = !!(KEY || CUSTOM);
  function known(l) { return (window.GX_LANGS || []).indexOf(l) > -1; }

  /* ---- the list of site texts (English) ---- */
  var exact = {}, templates = [];
  (window.GX_TEXTS || []).forEach(function (a) {
    var k = a && a[0];
    if (typeof k !== 'string' || !k) return;
    if (/\{\w+\}/.test(k)) {
      var names = [];
      var re = '^' + k.split(/\{(\w+)\}/).map(function (p, i) {
        if (i % 2) { names.push(p); return p === 'n' ? '(\\d+)' : '(.+?)'; }
        return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }).join('') + '$';
      templates.push({ key: k, re: new RegExp(re), names: names });
    } else {
      exact[k] = 1;
    }
  });

  function match(t) {
    if (exact[t]) return { key: t };
    for (var i = 0; i < templates.length; i++) {
      var m = templates[i].re.exec(t);
      if (m) return { key: templates[i].key, names: templates[i].names, vals: m.slice(1) };
    }
    return null;
  }
  function fill(tr, m) {
    if (!m.vals) return tr;
    var map = {};
    m.names.forEach(function (n, i) { map[n] = m.vals[i]; });
    return tr.replace(/\{(\w+)\}/g, function (x, n) { return map[n] !== undefined ? map[n] : x; });
  }

  /* ---- saved translations ---- */
  var cache = {};
  function store(l) {
    if (cache[l]) return cache[l];
    var o = {};
    try { o = JSON.parse(localStorage.getItem('gx_tr_' + l) || '{}') || {}; } catch (e) {}
    return (cache[l] = o);
  }
  function persist(l) { try { localStorage.setItem('gx_tr_' + l, JSON.stringify(cache[l])); } catch (e) {} }

  /* ---- talking to the API ---- */
  function toHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\{(\w+)\}/g, '<span class="notranslate">{$1}</span>');
  }
  function fromHtml(s) {
    return new DOMParser().parseFromString(String(s), 'text/html').body.textContent;
  }
  /* XMLHttpRequest on purpose: the site's own fetch watcher would show a false "No internet" if the API failed */
  function post(url, body) {
    return new Promise(function (resolve, reject) {
      var x = new XMLHttpRequest();
      x.open('POST', url);
      x.setRequestHeader('Content-Type', 'application/json');
      x.timeout = 15000;
      x.onload = function () {
        if (x.status < 200 || x.status >= 300) return reject(new Error('http ' + x.status));
        try { resolve(JSON.parse(x.responseText)); } catch (e) { reject(e); }
      };
      x.onerror = function () { reject(new Error('network')); };
      x.ontimeout = function () { reject(new Error('timeout')); };
      x.send(JSON.stringify(body));
    });
  }
  function translateBatch(l, keys) {
    var url = API;
    if (KEY && url.indexOf('key=') < 0) url += (url.indexOf('?') < 0 ? '?' : '&') + 'key=' + encodeURIComponent(KEY);
    return post(url, { q: keys.map(toHtml), source: 'en', target: l, format: 'html' }).then(function (j) {
      var t = j && j.data && j.data.translations;
      if (!t || t.length !== keys.length) throw new Error('bad reply');
      return t.map(function (x) { return fromHtml(x.translatedText); });
    });
  }

  var lang = 'en', pending = {}, flushTimer = 0, busy = false, failUntil = 0, warned = false;

  function want(key) {
    if (!ENABLED || Date.now() < failUntil) return;
    (pending[lang] = pending[lang] || {})[key] = 1;
    if (!flushTimer) flushTimer = setTimeout(flush, 150);
  }
  function flush() {
    flushTimer = 0;
    if (busy) { flushTimer = setTimeout(flush, 300); return; }
    var l = lang, c = store(l);
    var keys = Object.keys(pending[l] || {}).filter(function (k) { return c[k] === undefined; });
    pending[l] = {};
    if (!keys.length) return;
    busy = true;
    var chunks = [];
    for (var i = 0; i < keys.length; i += 100) chunks.push(keys.slice(i, i + 100));
    chunks.reduce(function (p, chunk) {
      return p.then(function () {
        return translateBatch(l, chunk).then(function (out) {
          chunk.forEach(function (k, i) { if (out[i]) c[k] = out[i]; });
          persist(l);
        });
      });
    }, Promise.resolve()).then(function () {
      busy = false;
      if (lang === l) schedule();
    }, function (e) {
      busy = false;
      failUntil = Date.now() + 30000;
      if (!warned) { warned = true; try { console.warn('Translation API failed:', e && e.message); } catch (x) {} }
    });
  }

  /* ---- putting translations on the page ---- */
  var used = false;
  function swap(cur, base, l, setCur) {
    var out = base, t = base.trim();
    if (l !== 'en' && t) {
      var m = match(t);
      if (m) {
        var tr = store(l)[m.key];
        if (tr) out = base.replace(t, function () { return fill(tr, m); });
        else want(m.key);
      }
    }
    return out;
  }
  function doNode(n) {
    var cur = n.nodeValue;
    var base = (n.__gx1 !== undefined && cur === n.__gx1) ? n.__gx0 : cur;
    var out = swap(cur, base, lang);
    if (out !== base) {
      n.__gx0 = base; n.__gx1 = out; used = true;
      if (cur !== out) n.nodeValue = out;
    } else {
      if (n.__gx1 !== undefined && cur === n.__gx1) n.nodeValue = base;
      n.__gx1 = undefined;
    }
  }
  function doPlaceholder(el) {
    var cur = el.getAttribute('placeholder') || '';
    var base = (el.__gp1 !== undefined && cur === el.__gp1) ? el.__gp0 : cur;
    var out = swap(cur, base, lang);
    if (out !== base) {
      el.__gp0 = base; el.__gp1 = out; used = true;
      if (cur !== out) el.setAttribute('placeholder', out);
    } else {
      if (el.__gp1 !== undefined && cur === el.__gp1) el.setAttribute('placeholder', base);
      el.__gp1 = undefined;
    }
  }
  function walk(n) {
    if (n.nodeType === 3) return doNode(n);
    if (n.nodeType !== 1) return;
    var tg = n.tagName;
    if (tg === 'SCRIPT' || tg === 'STYLE' || tg === 'TEXTAREA' || tg === 'NOSCRIPT') return;
    if (n.hasAttribute('placeholder')) doPlaceholder(n);
    for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
  }

  var queued = false;
  function schedule() {
    if (queued || (lang === 'en' && !used)) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; walk(document.body); });
  }

  function readLang() {
    var l = String(document.documentElement.lang || 'en').toLowerCase().slice(0, 2);
    lang = known(l) ? l : 'en';
    if (lang !== 'en' && !ENABLED && !warned) {
      warned = true;
      try { console.info('Translation is off: set TRANSLATE_API_KEY in config.js to turn it on.'); } catch (e) {}
    }
    failUntil = 0;
    schedule();
  }

  new MutationObserver(readLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
  readLang();
})();
