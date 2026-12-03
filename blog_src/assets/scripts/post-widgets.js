// Sizes same-origin iframes (class "post-widget") to fit their content, so embedded
// interactive figures read like inline figures instead of scroll boxes.
(function () {
  function fit(frame) {
    try {
      var doc = frame.contentDocument;
      if (!doc || !doc.body) return;
      var style = doc.defaultView.getComputedStyle(doc.body);
      var h = doc.body.getBoundingClientRect().height +
        parseFloat(style.marginTop || 0) + parseFloat(style.marginBottom || 0);
      if (h > 0) frame.style.height = Math.ceil(h) + 'px';
    } catch (e) { /* cross-origin: keep the CSS height */ }
  }
  function attach(frame) {
    function onLoad() {
      fit(frame);
      try {
        var RO = frame.contentWindow.ResizeObserver || window.ResizeObserver;
        new RO(function () { fit(frame); }).observe(frame.contentDocument.body);
      } catch (e) {}
      setTimeout(function () { fit(frame); }, 500);
      setTimeout(function () { fit(frame); }, 2000);
    }
    frame.addEventListener('load', onLoad);
    if (frame.contentDocument && frame.contentDocument.readyState === 'complete' &&
        frame.contentDocument.body && frame.contentDocument.body.childElementCount) onLoad();
  }
  function init() {
    document.querySelectorAll('iframe.post-widget').forEach(attach);
    document.querySelectorAll('.post-content details').forEach(function (d) {
      d.addEventListener('toggle', function () {
        d.querySelectorAll('iframe.post-widget').forEach(fit);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
