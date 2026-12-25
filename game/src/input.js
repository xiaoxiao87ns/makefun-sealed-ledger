// Keyboard control: space play/pause, arrows step, 1-5 switch screens.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;

  function init(handlers) {
    document.addEventListener('keydown', function (ev) {
      var tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.code === 'Space') { ev.preventDefault(); handlers.togglePlay(); }
      else if (ev.key === 'ArrowRight') handlers.step(1);
      else if (ev.key === 'ArrowLeft') handlers.step(-1);
      else if (['1', '2', '3', '4', '5'].indexOf(ev.key) >= 0) {
        handlers.screen(['arena', 'replay', 'leaderboard', 'compare', 'developer'][Number(ev.key) - 1]);
      }
    });
  }
  SL.input = { init: init };
})(typeof window !== 'undefined' ? window : globalThis);
