/* Translation is switched off: the site is English only. Add the texts here when translation is turned on. */

/* This file runs before app.js, so it does two things for notifications (push.js):
   app.js removes old service workers at every load; the notification one must stay. */
(function () {
  if (window.ServiceWorkerRegistration) {
    var remove = ServiceWorkerRegistration.prototype.unregister;
    ServiceWorkerRegistration.prototype.unregister = function () {
      var w = this.active || this.waiting || this.installing;
      return w && /\/push-sw\.js$/.test(w.scriptURL) ? Promise.resolve(false) : remove.call(this);
    };
  }
  window.addEventListener('load', function () {
    function add(src, done) { var s = document.createElement('script'); s.src = src; s.onload = done || null; document.head.appendChild(s); }
    add('/push-config.js', function () { add('/push.js'); });
  });
})();
