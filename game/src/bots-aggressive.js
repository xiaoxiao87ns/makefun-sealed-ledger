// PENNYHAWK + SNIPER: the volume eater and the big-order specialist.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  var C = SL.botCore;

  // Bids cost+margin on nearly everything it can carry. Only stops when the
  // tank is empty or the ceiling leaves no room for its margin.
  SL.strategies['pennyhawk'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var margin = Math.min(p.margin, C.maxMargin(state));
    if (margin < 1) return null;
    return C.bidAtMargin(state, margin);
  };

  // Waits for size >= minSize (or a very fat ceiling), then bids lean.
  SL.strategies['sniper'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var fat = C.maxMargin(state) >= 11;
    if (state.order.size < p.minSize && !fat) return null;
    var margin = Math.min(p.margin, C.maxMargin(state));
    if (margin < 1) return null;
    return C.bidAtMargin(state, margin);
  };
})(typeof window !== 'undefined' ? window : globalThis);
