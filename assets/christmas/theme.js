/* Weird Little Games -- Christmas seasonal layer loader.
   Active Dec 1-31 (local date, so it ends naturally at Dec 31 23:59:59
   and is simply gone on Jan 1). Sets data-theme="christmas" on <html>
   (decorations only, see the note in theme.css about why this never
   recolors --pink/--ink) and injects falling snow behind page content.

   Lights strip, santa sleigh, and the decoratable tree are not wired
   up yet -- their source images turned out to be watermarked stock
   previews, so they're on hold until clean/licensed versions are in
   assets/christmas/img/. Snow is the only art asset here that's clean.

   Does nothing outside the season -- no DOM changes, no CSS loaded. */
(function () {
  'use strict';

  function isChristmasSeason() {
    try {
      var override = new URLSearchParams(location.search).get('season');
      if (override === 'christmas') return true;
      if (override === 'off') return false;
    } catch (e) {}
    var now = new Date();
    return now.getMonth() === 11; // December, 0-indexed
  }

  if (!isChristmasSeason()) return;

  document.documentElement.setAttribute('data-theme', 'christmas');

  // bump this alongside the script tag's ?v= query string whenever
  // theme.css changes, so a stale cached copy can never linger.
  var cssHref = '/assets/christmas/theme.css?v=1';
  if (!document.querySelector('link[href="' + cssHref + '"]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssHref;
    document.head.appendChild(link);
  }

  function init() {
    var isMobile = window.innerWidth < 640;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function syncDelay(durationSec, offsetSec) {
      var phase = ((Date.now() / 1000) + (offsetSec || 0)) % durationSec;
      return '-' + phase.toFixed(2) + 's';
    }

    var layer = document.createElement('div');
    layer.id = 'wlg-christmas-layer';
    layer.setAttribute('aria-hidden', 'true');
    if (document.getElementById('fitWrapper')) {
      layer.style.zIndex = '2';
    }

    // ---- falling snow: a few tiled columns scrolling down, synced to
    // wall clock so a reload doesn't restart the drift from scratch ----
    if (!reduceMotion) {
      var colWidth = isMobile ? 340 : 500;
      var colCount = Math.ceil(window.innerWidth / colWidth) + 1;
      for (var i = 0; i < colCount; i++) {
        var col = document.createElement('div');
        col.className = 'wlg-x-snow-col';
        var duration = 22 + (i % 3) * 6;
        col.style.left = (i * colWidth) + 'px';
        col.style.animationDuration = duration + 's';
        col.style.animationDelay = syncDelay(duration, i * 3.3);
        layer.appendChild(col);
      }
    }

    document.body.insertBefore(layer, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
