/* Keyboard: never let the page slide up when an input is focused */
(function () {
  var vv = window.visualViewport;
  function lock() {
    if (!document.body.classList.contains('in-app')) return;
    var a = document.activeElement;
    if (!a || !/^(INPUT|TEXTAREA)$/.test(a.tagName)) return;
    if (window.scrollY || document.documentElement.scrollTop || document.body.scrollTop) window.scrollTo(0, 0);
  }
  document.addEventListener('focusin', function (e) {
    if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    [0, 60, 160, 320, 600].forEach(function (t) { setTimeout(lock, t); });
  });
  window.addEventListener('scroll', lock, { passive: true });
  if (vv) { vv.addEventListener('resize', lock); vv.addEventListener('scroll', lock); }
})();
(function () {
  'use strict';
  var page = document.getElementById('search');
  var inp = document.getElementById('suIn'), res = document.getElementById('suRes');
  var tabBtn = document.getElementById('srTab');
  function T(x) { return window.tr ? window.tr(x) : x; }
  function showP(id) { if (window.__showPage) window.__showPage(id); }
  function rpc(name, args) { return window.GOYAME_RPC(name, args); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function avatarInto(node, url, name) { if (window.__setAvatar) window.__setAvatar(node, /^https:\/\//i.test(url || '') ? url : '', name || ''); }
  function clock(t) { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function day(t) {
    try {
      var d = new Date(t), n = new Date();
      if (d.toDateString() === n.toDateString()) return clock(t);
      return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
    } catch (e) { return ''; }
  }
  function onSearchPage() { return !page.classList.contains('hidden') && !document.hidden; }
  function button(node, fn) {
    node.setAttribute('role', 'button'); node.tabIndex = 0;
    node.addEventListener('click', fn);
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }

  var myNo = '';
  function loadMyNo() { if (myNo) return Promise.resolve(myNo); return rpc('goyame_my_profile').then(function (n) { myNo = String(n || ''); return myNo; }).catch(function () { return ''; }); }

  /* ---------- deleted chats (per person; a chat cleared at time X hides everything up to X) ---------- */
  var clears = {};
  function clearedAt(no) { return clears[String(no)] || 0; }
  function isHidden(no, t) { var c = clearedAt(no); return !!c && !(new Date(t).getTime() > c); }
  function loadClears() {
    return rpc('goyame_chat_clears_get').then(function (rows) {
      var m = {};
      (rows || []).forEach(function (r) { var t = new Date(r.cleared_at).getTime(); if (t) m[String(r.peer_no)] = t; });
      clears = m;
    }).catch(function () {});
  }
  function fetchInbox() {
    return loadClears().then(function () { return rpc('goyame_inbox'); }).then(function (rows) {
      return (rows || []).filter(function (r) { return !(r.last_at && isHidden(r.user_no, r.last_at)); });
    });
  }
  function applyClears() {
    if (!chatOpen || !peer) return;
    var gone = false;
    chList.querySelectorAll('.ch-msg').forEach(function (d) { if (isHidden(peer.no, d.dataset.t)) { d.remove(); gone = true; } });
    if (gone && !chList.querySelector('.ch-msg') && !chList.querySelector('.ch-empty')) chList.appendChild(el('div', 'ch-empty', T('Say hello!')));
  }

  /* ---------- search + inbox ---------- */
  var seq = 0, timer = 0;
  function note(text) { res.textContent = ''; res.appendChild(el('div', 'su-none', T(text))); }

  function showUser(row) {
    res.textContent = '';
    if (!row) { note('No user found'); return; }
    var card = el('div', 'su-card'), av = el('span', 'av'), info = el('div', 'su-info');
    info.appendChild(el('b', '', row.name || 'User')); info.appendChild(el('span', '', row.user_no));
    card.appendChild(av); card.appendChild(info); res.appendChild(card);
    avatarInto(av, row.avatar, row.name);
    if (row.user_no !== myNo) {
      button(card, function () { openChat({ no: row.user_no, name: row.name, avatar: row.avatar }); });
      var sv = el('span', 'su-save'); sv.innerHTML = BOOKMARK;
      var paint = function () { var on = isSaved(row.user_no); sv.classList.toggle('on', on); sv.setAttribute('aria-label', T(on ? 'Remove from home' : 'Save to home')); sv.setAttribute('aria-pressed', on ? 'true' : 'false'); };
      sv.setAttribute('role', 'button'); sv.tabIndex = 0; paint();
      var tog = function (e) { e.stopPropagation(); e.preventDefault(); toggleSaved({ no: row.user_no, name: row.name, avatar: row.avatar }); paint(); };
      sv.addEventListener('click', tog);
      sv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') tog(e); });
      card.appendChild(sv);
    }
  }
  async function find(v, my) {
    try {
      await loadMyNo();
      var rows = await rpc('goyame_find_user', { q: v });
      if (my !== seq) return;
      showUser(rows && rows[0]);
    } catch (e) { if (my === seq) note('Could not reach the server. Check your internet and try again.'); }
  }

  function loadInbox() { return refreshHome(); }
  function clearSearch() { clearTimeout(timer); seq++; inp.value = ''; res.textContent = ''; }

  inp.addEventListener('input', function () {
    var v = inp.value.replace(/\D/g, '').slice(0, 10);
    if (inp.value !== v) inp.value = v;
    clearTimeout(timer); var my = ++seq;
    if (!v) { res.textContent = ''; return; }
    timer = setTimeout(function () { find(v, my); }, 250);
  });

  /* ---------- unread dot on the search button ---------- */
  function checkUnread() {
    var any = (homeRows || []).some(function (r) { return r.unread > 0; });
    tabBtn.classList.toggle('has-unread', any && document.body.classList.contains('in-app'));
  }
  setInterval(checkUnread, 15000);

  /* ---------- live: online (realtime presence) + typing ---------- */
  var live = null, liveOn = {}, typingAt = {}, lastTypeSent = 0;
  function isLive(no) { return !!liveOn[String(no)]; }
  function isTyping(no) { return Date.now() - (typingAt[String(no)] || 0) < 3500; }
  function onLiveChange() {
    paintHome();
    if (chatOpen) paintChat();
    if (pvOpen) paintPv();
  }
  function startLive() {
    if (live || !myNo || !window.GOYAME_SB) return;
    live = 'pending';
    window.GOYAME_SB().then(function (c) {
      var ch = c.channel('galaxy-live', { config: { presence: { key: myNo }, broadcast: { self: false } } });
      ch.on('presence', { event: 'sync' }, function () { liveOn = ch.presenceState() || {}; onLiveChange(); });
      ch.on('broadcast', { event: 'typing' }, function (m) {
        var d = (m && m.payload) || {};
        if (String(d.to) !== myNo || !d.from) return;
        typingAt[String(d.from)] = Date.now();
        onLiveChange();
        setTimeout(onLiveChange, 3700);
      });
      ch.subscribe(function (st) { if (st === 'SUBSCRIBED') ch.track({ no: myNo }); });
      live = ch;
    }).catch(function () { live = null; });
  }
  function stopLive() {
    var ch = live; live = null; liveOn = {}; typingAt = {};
    if (ch && ch !== 'pending' && window.GOYAME_SB) window.GOYAME_SB().then(function (c) { c.removeChannel(ch); }).catch(function () {});
  }
  function sendTyping() {
    if (!live || live === 'pending' || !peer || !myNo) return;
    var now = Date.now(); if (now - lastTypeSent < 2000) return;
    lastTypeSent = now;
    live.send({ type: 'broadcast', event: 'typing', payload: { from: myNo, to: peer.no } });
  }
  setInterval(function () {
    var inApp = document.body.classList.contains('in-app');
    if (inApp && !live) loadMyNo().then(startLive);
    if (!inApp && live) stopLive();
  }, 3000);

  /* ---------- online / last active ---------- */
  var BOOKMARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>';
  var pres = {}, ONLINE_SECS = 75, lastPing = 0;
  function fill(t, k, v) { return T(t).replace('{' + k + '}', v); }
  function agoText(sec) {
    var m = Math.floor(sec / 60);
    if (m < 1) return T('Active just now');
    if (m < 60) return fill('Active {t} ago', 't', fill('{n} min', 'n', m));
    var h = Math.floor(m / 60);
    if (h < 24) return fill('Active {t} ago', 't', fill('{n} h', 'n', h));
    return fill('Active {t} ago', 't', fill('{n} d', 'n', Math.floor(h / 24)));
  }
  function seenOf(no) {
    if (isLive(no)) return { online: true, text: '' };
    var p = pres[no]; if (!p) return null;
    var sec = p.ago + (Date.now() - p.at) / 1000;
    return sec < ONLINE_SECS ? { online: true, text: '' } : { online: false, text: agoText(sec) };
  }
  function fetchPresence(nos) {
    nos = (nos || []).filter(Boolean).slice(0, 60);
    if (!nos.length) return Promise.resolve();
    return rpc('goyame_last_seen', { p_nos: nos }).then(function (rows) {
      (rows || []).forEach(function (r) { pres[String(r.user_no)] = { ago: Number(r.ago) || 0, at: Date.now() }; });
    }).catch(function () {});
  }
  function ping(force) {
    if (document.hidden || !document.body.classList.contains('in-app')) return;
    if (!force && Date.now() - lastPing < 25000) return;
    lastPing = Date.now(); rpc('goyame_ping').catch(function () {});
  }
  setInterval(function () { ping(false); }, 30000);
  setTimeout(function () { ping(true); }, 2000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) ping(true); });

  /* chat header */
  function paintChat() {
    var st = document.getElementById('chSt'), no = document.getElementById('chNo'), ty = document.getElementById('chTyping');
    if (!peer) return;
    var s = seenOf(peer.no), typing = isTyping(peer.no);
    st.hidden = !(typing || (s && s.online)); st.textContent = typing ? T('typing…') : ((s && s.online) ? T('Online') : '');
    ty.hidden = !typing;
    if (typing && near()) chList.scrollTop = chList.scrollHeight;
    no.textContent = peer.no + (s && !s.online ? '  ·  ' + s.text : '');
  }
  function refreshChatPresence() { if (peer) { var who = peer.no; fetchPresence([who]).then(function () { if (peer && peer.no === who) paintChat(); }); } }
  setInterval(function () { if (chatOpen && !document.hidden) refreshChatPresence(); }, 15000);
  window.__chatPresence = function () { paintChat(); refreshChatPresence(); };

  /* ---------- home: saved + messages ---------- */
  var hm = document.getElementById('hm'), homeEl = document.getElementById('success'), homeRows = [], homeSig = '';
  function savedKey() { return 'galaxy_saved_' + (myNo || 'x'); }
  function getSaved() { try { var a = JSON.parse(localStorage.getItem(savedKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function putSaved(a) { try { localStorage.setItem(savedKey(), JSON.stringify(a.slice(0, 100))); } catch (e) {} }
  function isSaved(no) { return getSaved().some(function (x) { return x.no === String(no); }); }
  function toggleSaved(u) {
    var a = getSaved(), no = String(u.no);
    if (a.some(function (x) { return x.no === no; })) a = a.filter(function (x) { return x.no !== no; });
    else a.unshift({ no: no, name: u.name || '', avatar: /^https:\/\//i.test(u.avatar || '') ? u.avatar : '' });
    putSaved(a); homeSig = ''; renderHome();
  }
  function homeRow(r, saved) {
    var row = el('div', 'su-row' + (r.unread > 0 ? ' unread' : '')), av = el('span', 'av'), info = el('div', 'su-info');
    row.dataset.no = r.user_no;
    var b = el('b'), nm = el('span', 'nm'); nm.appendChild(el('span', '', r.name || 'User'));
    var st = el('i', 'st-on'); st.hidden = true; nm.appendChild(st); b.appendChild(nm);
    if (r.last_at) b.appendChild(el('em', '', day(r.last_at)));
    info.appendChild(b);
    info.appendChild(el('span', '', r.last_body != null && r.last_body !== '' ? (r.last_mine ? T('You') + ': ' : '') + (parseVoice(r.last_body) ? '🎤 ' + T('Voice message') : r.last_body) : r.user_no));
    info.appendChild(el('span', 'seen'));
    row.appendChild(av); row.appendChild(info);
    if (r.unread > 0) row.appendChild(el('span', 'su-badge', String(r.unread)));
    if (saved) {
      var x = el('span', 'hm-x'); x.innerHTML = BOOKMARK; x.setAttribute('role', 'button'); x.tabIndex = 0; x.setAttribute('aria-label', T('Remove from home'));
      var rm = function (e) { e.stopPropagation(); e.preventDefault(); toggleSaved({ no: r.user_no }); };
      x.addEventListener('click', rm); x.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') rm(e); });
      row.appendChild(x);
    }
    avatarInto(av, r.avatar, r.name);
    button(row, function () { openChat({ no: r.user_no, name: r.name, avatar: r.avatar }); });
    return row;
  }
  function paintHome() {
    hm.querySelectorAll('.su-row[data-no]').forEach(function (row) {
      var s = seenOf(row.dataset.no), st = row.querySelector('.st-on'), sn = row.querySelector('.seen');
      var ty = isTyping(row.dataset.no);
      st.hidden = !(ty || (s && s.online)); st.textContent = ty ? T('typing…') : ((s && s.online) ? T('Online') : '');
      sn.textContent = s && !s.online ? s.text : '';
    });
  }
  function renderHome() {
    var saved = getSaved(), byNo = {};
    (homeRows || []).forEach(function (r) { byNo[String(r.user_no)] = r; });
    var savedRows = saved.map(function (u) {
      var r = byNo[u.no];
      return r ? r : { user_no: u.no, name: u.name, avatar: u.avatar, unread: 0 };
    });
    var rest = (homeRows || []).filter(function (r) { return !isSaved(r.user_no); });
    var sig = JSON.stringify([savedRows, rest]);
    if (sig === homeSig) { paintHome(); return; }
    homeSig = sig; hm.textContent = '';
    if (savedRows.length) {
      hm.appendChild(el('div', 'su-h', T('Saved chats')));
      savedRows.forEach(function (r) { hm.appendChild(homeRow(r, true)); });
    }
    hm.appendChild(el('div', 'su-h', T('Messages')));
    if (!rest.length && !savedRows.length) {
      hm.appendChild(el('div', 'su-none', T('No messages yet')));
      hm.appendChild(el('div', 'su-none', T('Search a number to start a chat.')));
    } else if (!rest.length) hm.appendChild(el('div', 'su-none', T('No messages yet')));
    rest.forEach(function (r) { hm.appendChild(homeRow(r, false)); });
    paintHome();
    var nos = savedRows.concat(rest).map(function (r) { return String(r.user_no); });
    fetchPresence(nos).then(paintHome);
  }
  function refreshHome() {
    return loadMyNo().then(fetchInbox).then(function (rows) {
      homeRows = rows || [];
      
    }).then(function () { renderHome(); checkUnread(); }).catch(function () { renderHome(); });
  }
  new MutationObserver(function () { if (!homeEl.classList.contains('hidden')) refreshHome(); }).observe(homeEl, { attributes: true, attributeFilter: ['class'] });
  setInterval(function () { if (!homeEl.classList.contains('hidden') && !document.hidden) { fetchPresence((homeRows || []).map(function (r) { return String(r.user_no); }).concat(getSaved().map(function (u) { return u.no; }))).then(paintHome); } }, 20000);

  /* ---------- other person's profile ---------- */
  var pv = el('div', 'pv'), pvCard = el('div', 'pv-card'), pvAv = el('span', 'av'), pvName = el('b'), pvNo = el('span', 'pv-no hid'), pvSeen = el('span', 'pv-seen'), pvSoc = el('div', 'pv-soc'), pvClose = el('button', 'sr-btn ch-back no-rip pv-back');
  pvClose.type = 'button'; pvClose.setAttribute('aria-label', 'Back');
  pvClose.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
  pvCard.appendChild(pvAv); pvCard.appendChild(pvName); pvCard.appendChild(pvSeen); pvCard.appendChild(pvNo); pvCard.appendChild(pvSoc);
  pv.appendChild(pvClose); pv.appendChild(pvCard);
  pv.setAttribute('role', 'dialog'); pv.setAttribute('aria-modal', 'true'); document.body.appendChild(pv);
  pvNo.setAttribute('role', 'button');
  pvNo.addEventListener('click', function () {
    var t = String(peer && peer.no || ''); if (!t) return;
    var done = function () { showToast('Copied', 'Number copied.', 'ok'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(function () {});
    else { var x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); done(); } catch (e) {} x.remove(); }
  });
  var pvOpen = false;
  function paintPv() {
    var s = peer && seenOf(peer.no);
    if (!s) { pvSeen.textContent = ''; pvSeen.className = 'pv-seen'; return; }
    pvSeen.textContent = s.online ? T('Online') : s.text; pvSeen.className = 'pv-seen' + (s.online ? ' st-on' : '');
  }
  function openProfile() {
    if (!peer || pvOpen) return;
    pvName.textContent = peer.name || 'User'; pvNo.className = 'pv-no hid'; pvSeen.textContent = ''; pvSeen.className = 'pv-seen';
    var who0 = peer.no; fetchPresence([who0]).then(function () { if (pvOpen && peer && peer.no === who0) paintPv(); });
    avatarInto(pvAv, peer.avatar, peer.name);
    pvSoc.textContent = ''; var who = peer.no;
    rpc('goyame_socials_get', { p_no: String(who) }).then(function (l) { if (!(pvOpen && peer && peer.no === who)) return;
      if (window.__socRow) window.__socRow(pvSoc, l);
      if (!(l && l.hide_no === '1')) { pvNo.textContent = who; pvNo.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'); pvNo.className = 'pv-no'; }
    }).catch(function () {});
    pvOpen = true; pv.classList.add('show');
    
    rpc('goyame_profile_view', { p_peer_no: String(who) }).catch(function () {});   // so they can see who looked at their profile
    try { history.pushState({ gprof2: 1 }, ''); } catch (e) {}
  }
  function closeProfile(fromPop) {
    if (!pvOpen) return;
    pvOpen = false; pv.classList.remove('show');
    if (!fromPop && history.state && history.state.gprof2) { skipPop = true; history.back(); }
  }
  pvClose.addEventListener('click', function () { closeProfile(false); });
  button(document.getElementById('chAv'), openProfile);
  button(document.querySelector('#chPage .ch-who'), openProfile);



  /* ---------- keep the message list fresh ---------- */
  var checking = false;
  async function checkNew() {
    if (checking || document.hidden || !document.body.classList.contains('in-app')) return;
    checking = true;
    try {
      var rows = await fetchInbox();
      homeRows = rows || [];
      if (!homeEl.classList.contains('hidden')) renderHome();
      checkUnread();
    } catch (e) {}
    checking = false;
  }
  setInterval(checkNew, 6000);
  setTimeout(checkNew, 1500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkNew(); });
  new MutationObserver(function () {
    if (!document.body.classList.contains('in-app')) closeProfile(true);
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', checkUnread);
  new MutationObserver(function () { if (onSearchPage()) loadMyNo(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  setTimeout(checkUnread, 2500);
  setInterval(function () { if (onSearchPage() && !chatOpen && !inp.value) loadInbox(); }, 8000);

  /* ---------- chat ---------- */
  var chPage = document.getElementById('chPage'), chList = document.getElementById('chList');
  var chIn = document.getElementById('chIn'), chSend = document.getElementById('chSend');
  var chatOpen = false, peer = null, lastId = 0, poll = 0, busy = false, skipPop = false;

  function near() { return chList.scrollHeight - chList.scrollTop - chList.clientHeight < 90; }
  function addMsgs(rows, first) {
    if (rows && peer) rows = rows.filter(function (m) { return !isHidden(peer.no, m.created_at); });
    if (!rows || !rows.length) return;
    var stick = first || near();
    var empty = chList.querySelector('.ch-empty'); if (empty) empty.remove();
    if (rows.some(function (m) { return !m.mine; }) && peer) { typingAt[String(peer.no)] = 0; document.getElementById('chTyping').hidden = true; }
    rows.forEach(function (m) {
      if (chList.querySelector('.ch-msg[data-id="' + m.id + '"]')) { if (m.id > lastId) lastId = m.id; return; }   // already on screen: never draw it twice
      if (m.mine) {   // the bubble the sender already sees: just confirm it, no second bubble
        var mine = chList.querySelectorAll('.ch-msg[data-opt="1"]'), hit = null;
        for (var q = 0; q < mine.length; q++) { if (mine[q].dataset.body === m.body) { hit = mine[q]; break; } }
        if (hit) {
          delete hit.dataset.opt; hit.classList.remove('pending'); hit.dataset.t = m.created_at; hit.dataset.id = m.id;
          var tm = hit.querySelector('time'); if (tm) tm.textContent = clock(m.created_at);
          if (m.id > lastId) lastId = m.id;
          return;
        }
      }
      var vc = parseVoice(m.body);
      var d = el('div', 'ch-msg ' + (m.mine ? 'mine' : 'their') + (first ? ' static' : ''), vc ? null : m.body);
      if (vc) buildVoice(d, vc);
      d.dataset.t = m.created_at; d.dataset.id = m.id;
      d.appendChild(el('time', '', clock(m.created_at)));
      chList.appendChild(d);
      if (m.id > lastId) lastId = m.id;
    });
    applyMeta();
    if (stick) chList.scrollTop = chList.scrollHeight;
  }
  async function pull(first) {
    if (!peer || busy) return;
    busy = true;
    var mine = peer.no;
    try {
      var rows = await rpc('goyame_thread', { p_peer_no: mine, p_after: lastId });
      if (peer && peer.no === mine) {
        addMsgs(rows, first);
        if (first && !chList.querySelector('.ch-msg')) chList.appendChild(el('div', 'ch-empty', T('Say hello!')));
      }
    } catch (e) {}
    busy = false;
  }
  function openChat(p) {
    peer = p; lastId = 0; busy = false; meta = { edits: {}, dels: {} }; stopEdit();
    chList.textContent = ''; chIn.value = ''; syncBtns(); endRec(false);
    document.getElementById('chName').textContent = p.name || 'User';
    document.getElementById('chNo').textContent = p.no;
    avatarInto(document.getElementById('chAv'), p.avatar, p.name);
    chatOpen = true;
    document.body.classList.add('ch-open');
    chPage.removeAttribute('inert'); chPage.setAttribute('aria-hidden', 'false');
    try { history.pushState({ gchat: 1 }, ''); } catch (e) {}
    loadClears().then(function () { if (peer === p) return pull(true); }).then(function () { if (peer === p) loadMeta(); });
    if (window.__chatPresence) window.__chatPresence();
    clearInterval(poll);
    var tick = 0;
    poll = setInterval(function () {
      if (document.hidden) return;
      pull(false);
      if (++tick % 4 === 0) loadMeta();
      if (tick % 8 === 0) loadClears().then(applyClears);   // picks up "delete for everyone" from the other person
    }, 1200);
  }
  function closeChat(fromPop) {
    if (!chatOpen) return;
    chatOpen = false; peer = null; stopEdit(); hideMenu(); hidePop(); endRec(false);
    clearInterval(poll);
    document.body.classList.remove('ch-open');
    chPage.setAttribute('inert', ''); chPage.setAttribute('aria-hidden', 'true');
    chIn.blur();
    if (!fromPop && history.state && history.state.gchat) { skipPop = true; history.back(); }
    checkUnread();
    if (onSearchPage() && !inp.value) loadInbox();
  }

  /* ---------- message actions: hold = menu (copy / edit / delete), double-tap = copy ---------- */
  var meta = { edits: {}, dels: {} }, editing = null;
  function msgText(d) { var n = d.firstChild; return n && n.nodeType === 3 ? n.nodeValue : ''; }
  function paintTime(d) {
    var tm = d.querySelector('time'); if (!tm) return;
    tm.textContent = '';
    if (meta.edits[d.dataset.id] != null) tm.appendChild(el('i', '', T('Edited') + ' · '));
    tm.appendChild(document.createTextNode(clock(d.dataset.t)));
  }
  function applyMeta() {
    var gone = false;
    chList.querySelectorAll('.ch-msg[data-id]').forEach(function (d) {
      var id = d.dataset.id;
      if (meta.dels[id]) { if (editing && editing.el === d) stopEdit(); d.remove(); gone = true; return; }
      var b = meta.edits[id];
      if (b != null && msgText(d) !== b) { if (d.firstChild && d.firstChild.nodeType === 3) d.firstChild.nodeValue = b; paintTime(d); }
      else if (b != null && !d.querySelector('time i')) paintTime(d);
    });
    if (gone && !chList.querySelector('.ch-msg') && !chList.querySelector('.ch-empty')) chList.appendChild(el('div', 'ch-empty', T('Say hello!')));
  }
  function loadMeta() {
    if (!peer) return Promise.resolve();
    var who = peer.no, snap = lastId;
    return rpc('goyame_msg_sync', { p_peer_no: who }).then(function (rows) {
      if (!peer || peer.no !== who) return;
      rows = rows || [];
      var m = { edits: {}, dels: {} }, have = {}, minId = 0;
      Object.keys(meta.dels).forEach(function (k) { m.dels[k] = 1; });
      rows.forEach(function (r) { have[String(r.id)] = 1; if (r.edited) m.edits[String(r.id)] = r.body; });
      if (rows.length >= 200) minId = Number(rows[0].id);
      chList.querySelectorAll('.ch-msg[data-id]').forEach(function (d) {   // gone on the server (deleted by the other person, or on my other device)
        var id = Number(d.dataset.id);
        if (id <= snap && id >= minId && !have[d.dataset.id]) m.dels[d.dataset.id] = 1;
      });
      meta = m; applyMeta();
    }).catch(function () {});
  }

  function copyText(t) {
    if (!t) return;
    var done = function () { if (window.showToast) window.showToast('Copied', T('Copied'), 'ok'); };
    var fallback = function () {
      var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(x); x.select(); try { document.execCommand('copy'); done(); } catch (e) {} x.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  }

  var mm = el('div', 'cd-wrap'), mms = el('div', 'cd-sheet'), mmTarget = null;
  mm.setAttribute('role', 'dialog'); mm.setAttribute('aria-modal', 'true');
  mm.appendChild(mms); document.body.appendChild(mm);
  mm.addEventListener('click', function (e) { if (e.target === mm) hideMenu(); });
  function hideMenu() { mm.classList.remove('show'); if (mmTarget) mmTarget.classList.remove('sel'); mmTarget = null; }
  var IC = {
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>'
  };
  function mmBtn(cls, label, fn, icon) {
    var b = el('button', 'cd-btn ic ' + cls); b.type = 'button';
    if (icon) b.insertAdjacentHTML('afterbegin', icon);
    b.appendChild(el('span', '', label));
    b.addEventListener('click', function () { var d = mmTarget; hideMenu(); if (d) fn(d); });
    mms.appendChild(b);
  }
  function showMenu(d) {
    if (!peer || !d.dataset.id) return;
    hideMenu(); mmTarget = d; d.classList.add('sel');
    mms.textContent = '';
    var mine = d.classList.contains('mine');
    var isV = !!d._v;
    if (!isV) mmBtn('', T('Copy'), function (m) { copyText(msgText(m)); }, IC.copy);
    if (mine && !isV) mmBtn('', T('Edit'), startEdit, IC.edit);
    mmBtn(mine ? '' : 'danger', T('Delete for me'), function (m) { doDeleteMsg(m, false); }, IC.del);
    if (mine) mmBtn('danger', T('Delete for everyone'), function (m) { doDeleteMsg(m, true); }, IC.del);
    var c = el('button', 'cd-btn cancel', T('Cancel')); c.type = 'button'; c.addEventListener('click', hideMenu); mms.appendChild(c);
    mm.classList.add('show');
  }

  function startEdit(d) {
    editing = { id: d.dataset.id, el: d, orig: msgText(d) };
    chIn.value = editing.orig; syncBtns();
    document.getElementById('chEditingT').textContent = T('Editing message');
    document.getElementById('chEditing').hidden = false;
    chIn.focus();
    try { chIn.setSelectionRange(chIn.value.length, chIn.value.length); } catch (e) {}
  }
  function stopEdit() {
    if (!editing) return;
    editing = null; chIn.value = ''; syncBtns();
    document.getElementById('chEditing').hidden = true;
  }
  document.getElementById('chEditingX').addEventListener('click', function () { stopEdit(); });
  async function doEdit(text) {
    var ed = editing; if (!ed || !peer) return;
    var who = peer.no;
    if (text === ed.orig) { stopEdit(); return; }
    try {
      await rpc('goyame_msg_edit', { p_id: Number(ed.id), p_body: text });
      if (peer && peer.no === who) { meta.edits[ed.id] = text; applyMeta(); }
      stopEdit();
    } catch (e) {
      if (window.showToast) window.showToast('Something Went Wrong', T('Could not update the message. Please try again.'), 'err');
    }
  }
  async function doDeleteMsg(d, both) {
    if (!peer) return;
    var who = peer.no, id = d.dataset.id;
    try {
      await rpc(both ? 'goyame_msg_delete' : 'goyame_msg_hide', { p_id: Number(id) });
      if (both && d._v && d._v.path) { window.GOYAME_CLIENT().then(function (c) { return c.storage.from('voice').remove([d._v.path]); }).catch(function () {}); }
      if (peer && peer.no === who) { meta.dels[id] = 1; applyMeta(); }
    } catch (e) {
      if (window.showToast) window.showToast('Something Went Wrong', T('Could not delete the message. Please try again.'), 'err');
    }
  }

  (function gestures() {
    var timer = 0, sx = 0, sy = 0, tgt = null, long = false, moved = false, lastEl = null, lastAt = 0;
    function msgOf(e) { var d = e.target && e.target.closest ? e.target.closest('.ch-msg') : null; return d && !d.dataset.opt && d.dataset.id ? d : null; }
    chList.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var d = msgOf(e); if (!d) return;
      tgt = d; long = false; moved = false; sx = e.clientX; sy = e.clientY;
      clearTimeout(timer);
      timer = setTimeout(function () {
        long = true; lastEl = null; d._lp = Date.now();
        if (navigator.vibrate) { try { navigator.vibrate(15); } catch (x) {} }
        showMenu(d);
      }, 450);
    });
    chList.addEventListener('pointermove', function (e) {
      if (!tgt) return;
      if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) { moved = true; clearTimeout(timer); }
    });
    function end(cancelled) {
      clearTimeout(timer);
      var d = tgt; tgt = null;
      if (!d || long || moved || cancelled) return;
      var now = Date.now();
      if (lastEl === d && now - lastAt < 350) {        // double tap → copy
        lastEl = null; copyText(msgText(d));
        d.classList.add('flash'); setTimeout(function () { d.classList.remove('flash'); }, 180);
      } else { lastEl = d; lastAt = now; }
    }
    chList.addEventListener('pointerup', function () { end(false); });
    chList.addEventListener('pointercancel', function () { end(true); });
    chList.addEventListener('pointerleave', function () { clearTimeout(timer); });
    chList.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.ch-msg')) e.preventDefault(); });
  })();

  /* ---------- delete chat sheet ---------- */
  var cd = el('div', 'cd-wrap'), cds = el('div', 'cd-sheet');
  cd.setAttribute('role', 'dialog'); cd.setAttribute('aria-modal', 'true');
  function cdBtn(cls, label, sub, fn) {
    var b = el('button', 'cd-btn ' + cls, label); b.type = 'button';
    if (sub) b.appendChild(el('small', '', sub));
    b.addEventListener('click', fn); cds.appendChild(b); return b;
  }
  cds.appendChild(el('h3', '', T('Delete chat')));
  cdBtn('', T('Delete for me'), T('Removed from your side only. The other person still sees it.'), function () { doDelete(false); });
  cdBtn('danger', T('Delete for everyone'), T('Removed for both of you.'), function () { doDelete(true); });
  cdBtn('cancel', T('Cancel'), '', hideSheet);
  cd.appendChild(cds); document.body.appendChild(cd);
  cd.addEventListener('click', function (e) { if (e.target === cd) hideSheet(); });
  function showSheet() {
    if (!peer) return;
    var keys = [['Delete chat'], ['Delete for me', 'Removed from your side only. The other person still sees it.'], ['Delete for everyone', 'Removed for both of you.'], ['Cancel']];   // re-translate in the current language
    cds.querySelector('h3').textContent = T(keys[0][0]);
    cds.querySelectorAll('.cd-btn').forEach(function (b, i) { var k = keys[i + 1]; b.textContent = T(k[0]); if (k[1]) b.appendChild(el('small', '', T(k[1]))); });
    cd.classList.add('show');
  }
  function hideSheet() { cd.classList.remove('show'); }
  var pop = el('div', 'ch-pop'), popBtn = el('button', ''), chDelBtn = document.getElementById('chDel');
  popBtn.type = 'button';
  popBtn.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>');
  var popT = el('span', '', T('Clear chat')); popBtn.appendChild(popT); pop.appendChild(popBtn); document.body.appendChild(pop);
  function hidePop() { pop.classList.remove('show'); }
  chDelBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (pop.classList.contains('show')) { hidePop(); return; }
    popT.textContent = T('Clear chat');
    var r = chDelBtn.getBoundingClientRect(); pop.style.top = (r.bottom + 4) + 'px';
    pop.classList.add('show');
  });
  popBtn.addEventListener('click', function () { hidePop(); showSheet(); });
  document.addEventListener('click', function (e) { if (!pop.contains(e.target)) hidePop(); });
  chList.addEventListener('scroll', hidePop, { passive: true });
  async function doDelete(both) {
    if (!peer) return;
    var who = String(peer.no); hideSheet();
    try {
      await rpc('goyame_chat_clear', { p_peer_no: who, p_both: !!both });
      await loadClears();
      applyClears();
      homeSig = ''; refreshHome();
      if (window.showToast) window.showToast('Done', T('Chat deleted.'), 'ok');
    } catch (e) {
      if (window.showToast) window.showToast('Something Went Wrong', T('Could not delete the chat. Please try again.'), 'err');
    }
  }


  /* ---------- voice messages ---------- */
  var chMic = document.getElementById('chMic'), chBox = document.getElementById('chBox'), chRec = document.getElementById('chRec');
  function syncBtns() {
    var has = !!chIn.value.trim(), on = !!rec;
    chSend.hidden = on || !has; chMic.hidden = on || has; document.getElementById('chRecSend').hidden = !on;
  }
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/></svg>';
  function fmtDur(n) { n = Math.max(0, Math.round(n || 0)); return Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2); }
  function parseVoice(b) { var m = /^\[voice\]([^|]+)\|(\d+)(?:\|([0-9a-z]{8,80}))?$/.exec(String(b || '')); return m ? { path: m[1], secs: Number(m[2]), peaks: m[3] || '' } : null; }
  var playing = null;
  function voiceUrl(v) {
    if (v.url && Date.now() - (v.urlAt || 0) < 50 * 60 * 1000) return Promise.resolve(v.url);
    if (!v.path) return Promise.reject(new Error('no file'));
    return window.GOYAME_CLIENT().then(function (c) { return c.storage.from('voice').createSignedUrl(v.path, 3600); }).then(function (r) {
      if (r.error || !r.data) throw (r.error || new Error('no url'));
      v.url = r.data.signedUrl; v.urlAt = Date.now(); return v.url;
    });
  }
  var NB = 40;
  var MIC_S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/></svg>';
  function peaksOf(v) {
    var out = [], i;
    if (v.peaks && v.peaks.length >= 8) { for (i = 0; i < NB; i++) out.push(Math.max(0.12, parseInt(v.peaks.charAt(Math.floor(i * v.peaks.length / NB)), 36) / 35)); return out; }
    var seed = 0, str = String(v.path || v.secs); for (i = 0; i < str.length; i++) seed = (seed * 31 + str.charCodeAt(i)) % 9973;
    for (i = 0; i < NB; i++) out.push(0.2 + 0.8 * Math.abs(Math.sin(seed + i * 1.7) * Math.cos(i * 0.9 + seed)));
    return out;
  }
  function makePeaks(levels) {
    if (!levels || !levels.length) return '';
    var bins = [], max = 0.05, i, j;
    for (i = 0; i < NB; i++) {
      var a0 = Math.floor(i * levels.length / NB), a1 = Math.max(a0 + 1, Math.floor((i + 1) * levels.length / NB)), sum = 0, cnt = 0;
      for (j = a0; j < a1 && j < levels.length; j++) { sum += levels[j]; cnt++; }
      var v = cnt ? sum / cnt : 0; bins.push(v); if (v > max) max = v;
    }
    return bins.map(function (v) { return Math.max(3, Math.min(35, Math.round(Math.pow(v / max, 0.8) * 35))).toString(36); }).join('');
  }
  function ownAvatarInto(av) {
    var my = window.__myAvatar;
    if (my && window.__setAvatar) { window.__setAvatar(av, my.url, my.name); return; }
    var src = document.getElementById('pfAv');
    if (src) av.innerHTML = src.innerHTML;
  }
  function buildVoice(d, v) {
    d.classList.add('voice');
    var mine = d.classList.contains('mine');
    var main = el('div', 'vc-main'), wrap = el('span', 'vc-ava'), av = el('span', 'av');
    wrap.appendChild(av);
    if (mine) { wrap.dataset.me = '1'; ownAvatarInto(av); } else if (peer) avatarInto(av, peer.avatar, peer.name);
    var body = el('div', 'vc-body'), line = el('div', 'vc-line'), btn = el('button', 'vc-btn'), tr = el('div', 'vc-track'), bars = el('div', 'vc-bars'), knob = el('i', 'vc-knob'), dur = el('div', 'vc-dur', fmtDur(v.secs));
    btn.type = 'button'; btn.innerHTML = PLAY; btn.setAttribute('aria-label', T('Voice message'));
    var pk = peaksOf(v), bs = [];
    pk.forEach(function (h) { var b = el('b'); b.style.height = Math.round(14 + h * 86) + '%'; bars.appendChild(b); bs.push(b); });
    bars.appendChild(knob); tr.appendChild(bars); line.appendChild(btn); line.appendChild(tr);
    body.appendChild(line); body.appendChild(dur); main.appendChild(body); d.appendChild(main); d.appendChild(wrap);
    v.audio = null; v.btn = btn; v.dur = dur; d._v = v;
    function paint(p) {
      p = Math.max(0, Math.min(1, p || 0));
      var on = Math.round(p * NB);
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', i < on);
      knob.style.left = (p * 100) + '%';
    }
    paint(0);
    if (v.path && !v.url) voiceUrl(v).catch(function () {});   // get the link ready so the first tap can play at once
    function reset() { btn.innerHTML = PLAY; paint(0); dur.textContent = fmtDur(v.secs); }
    function wire(a) {
      a.addEventListener('timeupdate', function () { var t = v.secs || a.duration || 0; if (t) paint(a.currentTime / t); dur.textContent = fmtDur(a.currentTime); });
      a.addEventListener('play', function () { btn.innerHTML = PAUSE; });
      a.addEventListener('pause', function () { if (!a.ended) btn.innerHTML = PLAY; });
      a.addEventListener('ended', function () { reset(); if (playing === v) playing = null; });
      a.addEventListener('error', function () { v.audio = null; v.url = ''; reset(); });
    }
    function start() {
      if (playing && playing !== v && playing.audio) playing.audio.pause();
      playing = v; var p = v.audio.play(); if (p && p.catch) p.catch(function () { if (window.showToast) window.showToast('Something Went Wrong', T('Could not play the voice message.'), 'err'); });
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (Date.now() - (d._lp || 0) < 900) return;   // this release ended a long-press that opened the menu
      if (v.audio) { if (v.audio.paused) start(); else v.audio.pause(); return; }
      if (v.url && Date.now() - (v.urlAt || Date.now()) < 50 * 60 * 1000) { v.audio = new Audio(v.url); wire(v.audio); start(); return; }
      voiceUrl(v).then(function (u) { v.audio = new Audio(u); wire(v.audio); start(); }).catch(function () {
        if (window.showToast) window.showToast('Something Went Wrong', T('Could not play the voice message.'), 'err');
      });
    });
  }

  var rec = null;
  function recMime() {
    var c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < c.length; i++) { try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(c[i])) return c[i]; } catch (e) {} }
    return '';
  }
  function recElapsed(r) { return (r.paused ? r.pausedAt : Date.now()) - r.t0 - r.pausedTotal; }
  var wave = document.getElementById('chWave'), recDot = document.getElementById('chRecDot'), recPause = document.getElementById('chRecPause');
  var PAUSE_IC = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/></svg>', RESUME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/></svg>';
  function setPauseUI(paused) {
    recPause.querySelector('.rp-i').innerHTML = paused ? RESUME_IC : PAUSE_IC;
    document.getElementById('chRecPT').textContent = T(paused ? 'Resume' : 'Pause');
    recDot.classList.toggle('paused', paused);
  }
  function drawWave(levels) {
    var dpr = window.devicePixelRatio || 1, w = wave.clientWidth, h = wave.clientHeight;
    if (!w || !h) return;
    if (wave.width !== Math.round(w * dpr)) { wave.width = Math.round(w * dpr); wave.height = Math.round(h * dpr); }
    var g = wave.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    var bw = 3, gap = 3, n = Math.floor((w + gap) / (bw + gap)), start = Math.max(0, levels.length - n);
    g.fillStyle = '#fff';
    for (var i = 0; i < n; i++) {
      var lv = levels[start + i - Math.max(0, n - levels.length)]; if (lv == null) lv = 0;
      var bh = Math.max(3, Math.min(h, lv * h * 1.6)), x = i * (bw + gap);
      g.beginPath(); if (g.roundRect) g.roundRect(x, (h - bh) / 2, bw, bh, 1.5); else g.rect(x, (h - bh) / 2, bw, bh); g.fill();
    }
  }
  async function startRec() {
    if (!peer || rec) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      if (window.showToast) window.showToast('Something Went Wrong', T('Voice messages are not supported on this device.'), 'err'); return;
    }
    var stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { if (window.showToast) window.showToast('Something Went Wrong', T('Allow microphone access to send voice messages.'), 'err'); return; }
    var mime = recMime(), mr;
    try { mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
    catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); if (window.showToast) window.showToast('Something Went Wrong', T('Voice messages are not supported on this device.'), 'err'); return; }
    if (!peer || !chatOpen) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
    var r = rec = { mr: mr, stream: stream, chunks: [], t0: Date.now(), pausedTotal: 0, pausedAt: 0, paused: false, mime: mr.mimeType || mime || 'audio/webm', to: peer.no, timer: 0, levels: [], ctx: null, an: null, buf: null };
    try {   // live level meter for the wave
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { r.ctx = new AC(); var src = r.ctx.createMediaStreamSource(stream); r.an = r.ctx.createAnalyser(); r.an.fftSize = 256; src.connect(r.an); r.buf = new Uint8Array(r.an.fftSize); }
    } catch (e) { r.ctx = null; r.an = null; }
    mr.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
    mr.start(250);
    document.getElementById('chRecT').textContent = '0:00';
    setPauseUI(false);
    chBox.hidden = true; chRec.hidden = false; syncBtns();
    var tick = 0;
    r.timer = setInterval(function () {
      var sec = recElapsed(r) / 1000;
      document.getElementById('chRecT').textContent = fmtDur(sec);
      if (!r.paused) {
        var lv = 0.05;
        if (r.an) { r.an.getByteTimeDomainData(r.buf); var sum = 0; for (var k = 0; k < r.buf.length; k++) { var v = (r.buf[k] - 128) / 128; sum += v * v; } lv = Math.min(1, Math.sqrt(sum / r.buf.length) * 3.2); }
        else lv = 0.15 + Math.abs(Math.sin(++tick / 3)) * 0.35;
        r.levels.push(lv);
        if (r.levels.length > 400) r.levels.shift();
      }
      drawWave(r.levels);
      if (sec >= 180) endRec(true);   // 3 minutes max
    }, 80);
    drawWave([]);
  }
  function togglePause() {
    var r = rec; if (!r) return;
    try {
      if (!r.paused) { r.mr.pause(); r.paused = true; r.pausedAt = Date.now(); setPauseUI(true); }
      else { r.mr.resume(); r.pausedTotal += Date.now() - r.pausedAt; r.paused = false; setPauseUI(false); }
    } catch (e) {}
  }
  function endRec(send) {
    var r = rec; if (!r) return;
    var held = recElapsed(r);
    rec = null; clearInterval(r.timer);
    chRec.hidden = true; chBox.hidden = false; syncBtns();
    try { if (r.ctx) r.ctx.close(); } catch (e) {}
    r.mr.onstop = function () {
      r.stream.getTracks().forEach(function (t) { t.stop(); });
      if (!send || held < 700 || !r.chunks.length) return;
      sendVoice(new Blob(r.chunks, { type: r.mime }), Math.max(1, Math.round(held / 1000)), r.mime, r.to, makePeaks(r.levels));
    };
    try { if (r.mr.state !== 'inactive') r.mr.stop(); else r.mr.onstop(); } catch (e) { r.stream.getTracks().forEach(function (t) { t.stop(); }); }
  }
  chMic.addEventListener('click', startRec);
  recPause.addEventListener('click', togglePause);
  document.getElementById('chRecX').addEventListener('click', function () { endRec(false); });
  document.getElementById('chRecSend').addEventListener('click', function () { endRec(true); });

  async function sendVoice(blob, secs, mime, to, peaks) {
    var ext = /mp4/.test(mime) ? 'm4a' : /ogg/.test(mime) ? 'ogg' : 'webm';
    var ctype = /mp4/.test(mime) ? 'audio/mp4' : /ogg/.test(mime) ? 'audio/ogg' : 'audio/webm';
    var empty = chList.querySelector('.ch-empty'); if (empty) empty.remove();
    var d = el('div', 'ch-msg mine pending');
    var local = { path: '', secs: secs, peaks: peaks || '', url: URL.createObjectURL(blob), urlAt: Date.now() };
    buildVoice(d, local);
    d.dataset.opt = '1'; d.dataset.body = ''; d.dataset.t = new Date().toISOString();
    d.appendChild(el('time', '', clock(Date.now())));
    chList.appendChild(d); chList.scrollTop = chList.scrollHeight;
    try {
      var c = await window.GOYAME_CLIENT();
      var u = await c.auth.getUser();
      var uid = u && u.data && u.data.user && u.data.user.id;
      if (!uid) throw new Error('not signed in');
      var path = uid + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      var up = await c.storage.from('voice').upload(path, blob, { contentType: ctype, cacheControl: '3600' });
      if (up.error) throw up.error;
      var body = '[voice]' + path + '|' + secs + (peaks ? '|' + peaks : '');
      local.path = path; d.dataset.body = body;
      await rpc('goyame_send', { p_to_no: to, p_body: body });
      d.classList.remove('pending');
      await pull(false);
    } catch (e) {
      d.remove();
      if (peer && !chList.querySelector('.ch-msg')) chList.appendChild(el('div', 'ch-empty', T('Say hello!')));
      var em = String((e && e.message) || ''), tooMany = /too many/i.test(em);
      if (window.showToast) window.showToast('Something Went Wrong', tooMany ? 'Too many messages. Wait a minute and try again.' : T('Could not send the voice message. Please try again.'), 'err');
    }
  }
  syncBtns();

  async function send() {
    var text = chIn.value.trim();
    if (!text || !peer) return;
    if (editing) { doEdit(text); return; }
    var to = peer.no;
    chIn.value = ''; syncBtns(); chIn.focus();
    var empty = chList.querySelector('.ch-empty'); if (empty) empty.remove();
    var d = el('div', 'ch-msg mine pending', text);   // appears at once; the server confirms it a moment later
    d.dataset.opt = '1'; d.dataset.body = text; d.dataset.t = new Date().toISOString();
    d.appendChild(el('time', '', clock(Date.now())));
    chList.appendChild(d); chList.scrollTop = chList.scrollHeight;
    try {
      await rpc('goyame_send', { p_to_no: to, p_body: text });
      d.classList.remove('pending');
      await pull(false);
    } catch (e) {
      d.remove();
      if (peer && peer.no === to && !chIn.value) { chIn.value = text; syncBtns(); }
      if (peer && !chList.querySelector('.ch-msg')) chList.appendChild(el('div', 'ch-empty', T('Say hello!')));
      var em = String((e && e.message) || ''), tooMany = /too many/i.test(em);
      if (window.showToast) window.showToast('Something Went Wrong', tooMany ? 'Too many messages. Wait a minute and try again.' : 'Could not send the message. Please try again.', 'err');
    }
  }
  chSend.addEventListener('mousedown', function (e) { e.preventDefault(); });   // keep the keyboard open (does not cancel the click)
  chSend.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') e.preventDefault(); });
  chSend.addEventListener('click', send);
  chIn.addEventListener('input', function () { syncBtns(); if (chIn.value.trim()) sendTyping(); });
  chIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
  document.getElementById('chBack').addEventListener('click', function () { closeChat(false); });
  // keep the input right on top of the on-screen keyboard (no extra gap)
  if (window.visualViewport) {
    var vv = window.visualViewport;
    var fit = function () {
      var kbOpen = (window.innerHeight - vv.height > 100) || document.activeElement === chIn;
      chPage.classList.toggle('kb', kbOpen);
      chPage.style.height = vv.height + 'px';
      chPage.style.top = vv.offsetTop + 'px';
      if (chatOpen) chList.scrollTop = chList.scrollHeight;
    };
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    chIn.addEventListener('focus', function () { fit(); setTimeout(fit, 300); });
    chIn.addEventListener('blur', function () { setTimeout(fit, 100); });
  }


  /* ---------- typing animation in the search bar ---------- */
  (function () {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var tmr = 0, i = 0, dir = 1, full = '';
    function step() {
      clearTimeout(tmr);
      var txt = T('Search by number');
      if (!onSearchPage() || inp.value) { i = 0; dir = 1; inp.placeholder = txt; tmr = setTimeout(step, 700); return; }
      if (txt !== full) { full = txt; i = 0; dir = 1; }
      i += dir;
      inp.placeholder = txt.slice(0, i);
      var d = 90;
      if (dir === 1 && i >= txt.length) { dir = -1; d = 1600; }
      else if (dir === -1 && i <= 0) { dir = 1; d = 450; }
      else if (dir === -1) d = 35;
      tmr = setTimeout(step, d);
    }
    step();
  })();

  // leaving the app (log out) closes the chat and clears the dot
  new MutationObserver(function () {
    if (!document.body.classList.contains('in-app')) { if (chatOpen) closeChat(true); tabBtn.classList.remove('has-unread'); myNo = ''; }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  /* ---------- open / close the search page ---------- */
  tabBtn.addEventListener('click', function () {
    clearSearch();
    try { history.pushState({ gsearch: 1 }, ''); } catch (e) {}
    showP('search');
    loadMyNo();
  });
  document.getElementById('srBack').addEventListener('click', function () {
    if (history.state && history.state.gsearch) history.back(); else showP('success');
  });
  window.addEventListener('galaxy:logout', function () {
    try { if (chatOpen) closeChat(true); closeProfile(true); } catch (e) {}
    stopLive(); clearInterval(poll);
    peer = null; myNo = ''; homeRows = []; homeSig = ''; hm.textContent = ''; pres = {}; clears = {}; hideSheet(); hideMenu(); hidePop(); stopEdit();
    chList.textContent = '';
  });
  window.addEventListener('popstate', function () {
    if (!document.body.classList.contains('in-app')) return;
    if (history.state && history.state.gapp === 'base') {   // back from the home screen: stay here
      try { history.pushState({ gapp: 'top' }, '', window.location.pathname); } catch (e) {}
      if (chatOpen) closeChat(true); else if (pvOpen) closeProfile(true);
      return;
    }
    if (skipPop) { skipPop = false; return; }
    if (pvOpen) { closeProfile(true); return; }
    if (chatOpen) { closeChat(true); return; }
    if (!page.classList.contains('hidden')) showP('success');
  });
})();
