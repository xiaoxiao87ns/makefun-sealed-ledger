// ADAPTIVE ADA + COPYCAT: bots that bid off the rival's revealed history.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  var C = SL.botCore;

  // Shades below the rival's average revealed margin. With no read yet she
  // opens at a middle margin; capacity pressure pushes her margin up (she
  // would rather win fewer, fatter orders than starve).
  SL.strategies['adaptive-ada'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var top = C.maxMargin(state);
    var rival = C.rivalMargins(state);
    var target;
    if (!rival.length) target = Math.max(p.floor, Math.round(top * 0.45));
    else target = Math.round(C.mean(rival, 4)) - p.shade;
    target += Math.round(C.capacityPressure(state) * 2);
    target = Math.max(p.floor, Math.min(target, top));
    if (target < 1) return null;
    return C.bidAtMargin(state, target);
  };

  // Copies the rival's most recent margin, shaved. If the rival passed last
  // time, copycat takes a comfortable middle margin instead.
  SL.strategies['copycat'] = function (state, p) {
    if (!C.canAfford(state)) return null;
    var top = C.maxMargin(state);
    var last = null;
    for (var i = state.history.length - 1; i >= 0; i--) {
      if (state.history[i].rivalBid !== null && state.history[i].rivalBid !== undefined) {
        last = state.history[i].rivalBid - state.history[i].cost;
        break;
      }
    }
    var target = last === null ? Math.max(2, Math.round(top * 0.5)) : last - p.shave;
    target = Math.max(1, Math.min(target, top));
    return C.bidAtMargin(state, target);
  };
})(typeof window !== 'undefined' ? window : globalThis);
