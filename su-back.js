/* Back arrow at the top of the Log in, Create account, Forgot password and Change password pages.
   It does the same as the phone's Back button (signup.js handles that step).
   It has its own row, so it never sits on top of any text. */
(function () {
  'use strict';
  function add() {
    var root = document.getElementById('su');
    if (!root || root.querySelector('.su-back')) return;

    var css = document.createElement('style');
    css.textContent = '.su-pg{overflow-y:auto}'
      + '.su-pg .su-back{order:-1;align-self:flex-start;flex:none;display:flex;align-items:center;justify-content:center;'
      + 'width:44px;height:44px;margin:0 0 10px -10px;padding:0;border:0;border-radius:50%;background:none;color:#fff;box-shadow:none;filter:none}'
      + '.su-back svg{width:26px;height:26px;pointer-events:none}'
      /* the arrow replaces the "Back to log in" / "Cancel" links at the bottom */
      + '.su-pg [data-act="tologin"],.su-pg [data-act="cancel"]{display:none}'
      /* opened from the reset email: there is no earlier step to go back to */
      + 'html.gx-rec .su-pg .su-back{display:none}';
    document.head.appendChild(css);

    /* pages 6 and 10 are the finished pages: no way back from them */
    [1, 2, 3, 4, 5, 7, 8, 9, 11, 12].forEach(function (n) {
      var page = root.querySelector('.su-pg[data-s="' + n + '"]');
      if (!page) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'su-back';
      b.setAttribute('aria-label', 'Back');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
      b.addEventListener('click', function () { history.back(); });
      page.insertBefore(b, page.firstChild);
    });
  }
  /* signup.js builds the pages, so wait until every script of the page has run */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();
