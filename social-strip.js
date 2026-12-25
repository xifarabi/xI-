/* Social links page: one row of grey app logos with names, moving by itself just under the Back button.
   The coloured icon grid is hidden for now: delete the loader line in bg-video.js to bring it back. */
(function () {
  function add() {
    var page = document.getElementById('scPage');
    if (!page || document.getElementById('scStrip')) return !!page;
    var items = [].map.call(page.querySelectorAll('.sc-pick'), function (w) {
      return '<span class="st-i">' + w.querySelector('svg').outerHTML + w.textContent + '</span>';
    }).join('');
    var css = document.createElement('style');
    css.textContent = '#scPage .sc-grid,#scPage #scForm{display:none}'
      + '#scStrip{margin:8px -16px 0;overflow:hidden;border-top:1px solid #262626;border-bottom:1px solid #262626}'
      + '#scStrip div{display:flex;width:max-content;animation:scRun 28s linear infinite}'
      + '#scStrip .st-i{display:flex;align-items:center;justify-content:center;gap:8px;width:140px;height:56px;color:#727272;font-size:14px;font-weight:700;white-space:nowrap}'
      + '#scStrip svg{width:22px;height:22px;fill:currentColor}'
      + '@keyframes scRun{to{transform:translateX(-50%)}}';
    document.head.appendChild(css);
    var strip = document.createElement('div');
    strip.id = 'scStrip';
    strip.innerHTML = '<div>' + items + items + '</div>';
    var top = page.querySelector('.pf-top');
    page.insertBefore(strip, top ? top.nextSibling : page.firstChild);
    return true;
  }
  /* social.js builds the page after the site has loaded */
  var tries = 0, timer = setInterval(function () { if (add() || ++tries > 100) clearInterval(timer); }, 200);
})();
