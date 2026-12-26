/* Scheduled number change: the number is struck through, the copy icon turns into a timer,
   and a tap opens a bottom sheet with the time left. Set next_no / change_minutes in Supabase. */
(function () {
  'use strict';
  var CLOCK = '<path d="M12 3a9 9 0 0 1 0 18"/><path d="M12 21a9 9 0 0 1 0-18" stroke-dasharray="2 4.6"/><path d="M12 7.5V12l3 2"/>';
  var COPY = '<rect x="9" y="7" width="11" height="14" rx="2"/><path d="M5 17V5a2 2 0 0 1 2-2h8"/>';

  function start(view, box) {
    var end = 0, busy = false, asked = 0;
    var css = document.createElement('style');
    css.textContent = '#pfView .gp-no{background:none}'
      + '#pfView .gp-no>span{position:relative;transition:color .4s}'
      + '#pfView .gp-no>span::after{content:"";position:absolute;left:-2px;right:-2px;top:50%;height:2px;background:#9a9aa2;transform:scaleX(0);transform-origin:right;transition:transform .5s ease}'
      + '#pfView.cut .gp-no>span{color:#ff453a;transition-delay:.4s}'
      + '#pfView.cut .gp-no>span::after{transform:scaleX(1);transform-origin:left}'
      + '#pfView.was:not(.cut) .gp-no>span{color:#8e8e93;transition-delay:.45s;animation:gpPop .45s .45s cubic-bezier(.34,1.6,.64,1) both}'
      + '#pfView .gp-no>svg.in{animation:ncIn .45s cubic-bezier(.34,1.6,.64,1) both}#pfView .gp-no>svg.out{animation:ncOut .22s ease-in both}'
      + '@keyframes ncIn{from{scale:0;opacity:0}}@keyframes ncOut{40%{scale:1.4}to{scale:0;opacity:0}}'
      + '#ncSheet{position:fixed;inset:0;z-index:8100;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.6);opacity:0;visibility:hidden;transition:.3s}'
      + '#ncSheet.on{opacity:1;visibility:visible}'
      + '#ncSheet>div{width:100%;max-width:480px;box-sizing:border-box;padding:22px 18px calc(18px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:#1c1c1e;color:#fff;text-align:center;transform:translateY(100%);transition:transform .45s cubic-bezier(.32,.72,0,1)}'
      + '#ncSheet.on>div{transform:none}'
      + '#ncSheet h3{margin:0 0 10px;font-size:18px}#ncSheet p{margin:0 0 16px;font-size:14px;line-height:1.6;color:#aaa}'
      + '#ncSheet .nc-row{display:flex;gap:10px}'
      + '#ncSheet button{flex:1;width:auto;height:48px;margin:0;border:0;border-radius:14px;background:#2c2c2e;color:#fff;font:700 15px Arial,sans-serif;box-shadow:none;filter:none}'
      + '#ncSheet [data-a="ok"]{background:#fff;color:#000}'
      /* the warning triangle draws itself, then shakes, like the site's toast icons (style.css) */
      + '#ncSheet .toast-icon{margin:0 auto 12px;width:56px;height:56px;background:rgba(255,69,58,.12)}#ncSheet .toast-icon svg{width:36px;height:36px;stroke:#ff453a}#ncSheet .toast-icon .dot{fill:#ff453a;animation-delay:.95s}'
      + '#ncSheet .toast-icon .ring{animation-delay:.4s}#ncSheet .toast-icon .mark{animation-delay:.75s}#ncSheet .toast-icon.err{animation-delay:1.15s}'
      + '#ncSheet .nc-new{margin:0 0 16px;padding:12px;border-radius:14px;background:#2c2c2e}#ncSheet .nc-new small{display:block;color:#aaa;font-size:12px;margin-bottom:4px}#ncSheet .nc-new b{font-size:22px;letter-spacing:1px}';
    document.head.appendChild(css);

    var sheet = document.createElement('div');
    sheet.id = 'ncSheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Number change scheduled');
    sheet.innerHTML = '<div><div class="toast-icon err" aria-label="Warning"><svg viewBox="0 0 24 24"><path class="ring" pathLength="1" d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path class="mark" pathLength="1" d="M12 9v4"/><circle class="dot" cx="12" cy="17" r="1.1"/></svg></div><h3></h3><p>Your number is scheduled to change. You can cancel before the time runs out and keep your current number.</p><div class="nc-new"><small>Your new number</small><b></b></div>'
      + '<div class="nc-row"><button type="button" data-a="no">Cancel change</button><button type="button" data-a="ok">OK</button></div></div>';
    document.body.appendChild(sheet);

    function left() {
      var s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      var d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
      return (d ? d + 'd ' : '') + (h ? h + 'h ' : '') + m + 'm ' + (s % 60) + 's';
    }
    function title() { sheet.querySelector('h3').textContent = 'Number changes in ' + left(); }
    function icon(html) {
      var s = box.querySelector('svg');
      s.setAttribute('class', 'out');
      setTimeout(function () { s.innerHTML = html; s.setAttribute('class', 'in'); }, 220);
    }
    function show(seconds) {
      end = Date.now() + seconds * 1000;
      if (view.classList.contains('cut')) return;
      view.classList.add('cut');
      icon(CLOCK);
    }
    function hide() {
      sheet.classList.remove('on');
      if (!view.classList.contains('cut')) return;
      view.classList.add('was');
      view.classList.remove('cut');
      end = 0;
      icon(COPY);
    }
    function refresh() {
      if (busy || !window.GOYAME_RPC) return;
      busy = true; asked = Date.now();
      window.GOYAME_RPC('goyame_number_change_get').then(function (r) {
        busy = false;
        if (!r) return;
        var now = document.getElementById('pfNo').textContent.trim();
        /* the number has changed: load the page again so every part of the app uses the new one */
        if (r.changed || (/^\d+$/.test(now) && now !== r.user_no)) return location.reload();
        if (r.seconds_left === null) hide();
        else { sheet.querySelector('.nc-new b').textContent = r.next_no || ''; show(r.seconds_left); }
      }, function () { busy = false; });
    }

    document.addEventListener('click', function (e) {
      if (!view.classList.contains('cut') || !(e.target.closest && e.target.closest('#pfView .gp-no'))) return;
      e.stopPropagation(); e.preventDefault();
      title();
      /* a fresh copy of the icon, so it draws again every time */
      var ic = sheet.querySelector('.toast-icon'); ic.replaceWith(ic.cloneNode(true));
      sheet.classList.add('on');
    }, true);
    sheet.addEventListener('click', function (e) {
      var a = e.target.getAttribute('data-a');
      if (!a && e.target !== sheet) return;
      sheet.classList.remove('on');
      if (a !== 'no') return;
      window.GOYAME_RPC('goyame_number_change_cancel').then(function (ok) { if (ok) hide(); else refresh(); }, refresh);
    });

    var open = false;
    setInterval(function () {
      var now = document.body.classList.contains('pf-open');
      if (now && !open) asked = 0;
      open = now;
      if (!now) { sheet.classList.remove('on'); return; }
      if (sheet.classList.contains('on')) title();
      if (Date.now() - asked > 10000 || (end && Date.now() >= end && Date.now() - asked > 2000)) refresh();
    }, 500);
  }

  var wait = setInterval(function () {
    var view = document.getElementById('pfView'), box = view && view.querySelector('.gp-no');
    if (!box) return;
    clearInterval(wait);
    start(view, box);
  }, 300);
})();
