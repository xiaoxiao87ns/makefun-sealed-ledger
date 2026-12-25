// MARGIN MOTH + HOARDER: patience as a weapon.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  var C = SL.botCore;

  // Only bids when the possible margin is fat, and bids near the ceiling:
  // it would rather lose nine auctions than win one thin order.
  SL.strategies['margin-moth'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var top = C.maxMargin(state);
    if (top < p.minMargin) return null;
    return C.bidAtMargin(state, top - p.shade);
  };

  // Sleeps through the early orders (unless a small order is a feast), then
  // spends its full 24 capacity against rivals who have already burned theirs.
  // Late margin tightens as the end approaches: unspent capacity scores zero.
  SL.strategies['hoarder'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var top = C.maxMargin(state);
    var awake = state.orderIndex >= p.wakeAt;
    if (!awake) {
      var feast = top >= 10 && state.order.size <= 2;
      return feast ? C.bidAtMargin(state, Math.min(6, top)) : null;
    }
    var urgency = state.ordersRemaining <= 6 ? 1 : 3;
    var margin = Math.min(urgency, top);
    if (margin < 1) return null;
    return C.bidAtMargin(state, margin);
  };
})(typeof window !== 'undefined' ? window : globalThis);
