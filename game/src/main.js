// Boot + screen navigation. Five screens, one deterministic engine.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;

  var SCREENS = ['arena', 'replay', 'leaderboard', 'compare', 'developer'];

  function showScreen(name) {
    if (SCREENS.indexOf(name) < 0) name = 'arena';
    if (SL.app.screen === 'arena' && name !== 'arena') SL.screens.arena.stop();
    SL.app.screen = name;
    SCREENS.forEach(function (s) {
      document.getElementById('screen-' + s).classList.toggle('active', s === name);
      document.querySelector('[data-nav="' + s + '"]').classList.toggle('active', s === name);
    });
    SL.screens[name].render();
    window.scrollTo(0, 0);
  }

  function init() {
    document.getElementById('counts-strip').innerHTML = SL.hud.countsStripHtml();
    Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (btn) {
      btn.addEventListener('click', function () { showScreen(btn.getAttribute('data-nav')); });
    });
    SL.input.init({
      togglePlay: function () { if (SL.app.screen === 'arena') SL.screens.arena.togglePlay(); },
      step: function (dir) {
        if (SL.app.screen === 'arena') { if (dir > 0) { SL.screens.arena.stop(); SL.screens.arena.next(); } else SL.screens.arena.prev(); }
        else if (SL.app.screen === 'replay') SL.screens.replay.setStep(SL.app.replay.step + dir);
      },
      screen: showScreen
    });
    showScreen(SL.shots.applyShot() || 'arena');
  }

  SL.main = { showScreen: showScreen, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
