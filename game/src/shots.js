// Deterministic screenshot states: ?shot=live|replay|leaderboard|compare
// Pins bots, seed and step so the four cover images render identically.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;

  function applyShot() {
    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot');
    if (!shot) return null;
    document.body.classList.add('shot');
    if (shot === 'live') {
      var a = SL.app.arena;
      a.botP = 'adaptive-ada'; a.botQ = 'pennyhawk'; a.seed = '42';
      a.log = SL.duel.runDuel(a.seed, SL.botCore.getBot(a.botP), SL.botCore.getBot(a.botQ));
      var flat = SL.duel.flatEntries(a.log);
      a.step = 16;
      for (var i = 10; i < 26; i++) {
        if (flat[i].validA && flat[i].validB && flat[i].winner && flat[i].profit >= 3) { a.step = i; break; }
      }
      a.revealed = true;
      return 'arena';
    }
    if (shot === 'replay') {
      var r = SL.app.replay;
      r.botP = 'oracle-ev'; r.botQ = 'margin-moth'; r.seed = '42';
      r.log = SL.duel.runDuel(r.seed, SL.botCore.getBot(r.botP), SL.botCore.getBot(r.botQ));
      r.step = 41; // leg 2, order 12
      return 'replay';
    }
    if (shot === 'leaderboard') return 'leaderboard';
    if (shot === 'compare') {
      SL.app.compare.botX = 'adaptive-ada'; SL.app.compare.versionX = 'v1';
      SL.app.compare.botY = 'adaptive-ada'; SL.app.compare.versionY = 'v3';
      SL.app.compare.result = null;
      return 'compare';
    }
    return null;
  }

  SL.shots = { applyShot: applyShot };
})(typeof window !== 'undefined' ? window : globalThis);
