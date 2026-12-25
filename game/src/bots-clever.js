// SEEDED SPECTRE + ORACLE-EV: seeded chaos and expected-value maths.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  var C = SL.botCore;

  // Draws from state.rand(), a stream seeded by (duel seed, bot, leg, order).
  // Looks random across the table; replays identically forever.
  SL.strategies['seeded-spectre'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var top = C.maxMargin(state);
    if (top < 1) return null;
    if (state.rand() < p.passRate) return null;
    var margin = 1 + Math.floor(state.rand() * top);
    return C.bidAtMargin(state, margin);
  };

  // For each candidate margin m: EV = P(win at m) * m - capacityPrice*size.
  // P(win) is estimated from the rival's revealed margins (a smooth prior
  // before any read). Bids the argmax margin if its EV is positive.
  SL.strategies['oracle-ev'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var top = C.maxMargin(state);
    if (top < 1) return null;
    var rival = C.rivalMargins(state);
    function winProb(m) {
      if (!rival.length) return Math.max(0.05, 1 - m / (top + 4));
      var beats = 0;
      rival.forEach(function (r) { if (m < r) beats += 1; else if (m === r) beats += 0.5; });
      // Blend the empirical read with a prior so early orders stay sane.
      var empirical = beats / rival.length;
      var prior = Math.max(0.05, 1 - m / (top + 4));
      var w = Math.min(1, rival.length / 8);
      return empirical * w + prior * (1 - w);
    }
    var price = p.capacityPrice * (0.5 + C.capacityPressure(state));
    var best = null, bestEv = 0.15; // pass unless EV clears a small bar
    for (var m = 1; m <= top; m++) {
      var ev = winProb(m) * m - price * state.order.size;
      if (ev > bestEv) { bestEv = ev; best = m; }
    }
    return best === null ? null : C.bidAtMargin(state, best);
  };
})(typeof window !== 'undefined' ? window : globalThis);
