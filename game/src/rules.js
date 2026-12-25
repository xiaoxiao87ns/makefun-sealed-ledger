// The brief's rules, exactly: bid validity, winner resolution, tie priority.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  // Tie priority is fixed by leg: seat A wins ties in leg 1, seat B in leg 2.
  // Bots swap seats between legs, so the first-named bot holds tie priority
  // in both legs of one duel; the league plays both seat orders to balance it.
  function tieSeatForLeg(leg) { return leg === 1 ? 'A' : 'B'; }

  // A bid is valid iff it is an integer, strictly above cost (3 points/unit),
  // at or below the ceiling, and the bot still has capacity for the order.
  // null / undefined / 'pass' is a pass, which is always legal.
  function validateBid(bid, order, capacity) {
    if (bid === null || bid === undefined || bid === 'pass') {
      return { valid: false, pass: true, reason: 'pass' };
    }
    if (typeof bid !== 'number' || !Number.isInteger(bid)) {
      return { valid: false, pass: false, reason: 'not-an-integer' };
    }
    if (bid <= order.cost) return { valid: false, pass: false, reason: 'at-or-below-cost' };
    if (bid > order.ceiling) return { valid: false, pass: false, reason: 'above-ceiling' };
    if (capacity < order.size) return { valid: false, pass: false, reason: 'insufficient-capacity' };
    return { valid: true, pass: false, reason: 'valid' };
  }

  var REASON_TEXT = {
    'valid': 'valid bid',
    'pass': 'passed',
    'not-an-integer': 'invalid: not an integer',
    'at-or-below-cost': 'invalid: bid must be above cost',
    'above-ceiling': 'invalid: bid above the ceiling',
    'insufficient-capacity': 'invalid: not enough capacity left'
  };

  // Lowest valid bid wins. Equal valid bids -> the leg's fixed tie seat.
  // No valid bid -> the order is unfilled and nobody spends capacity.
  function resolveOrder(order, bidA, bidB, capA, capB, leg) {
    var va = validateBid(bidA, order, capA);
    var vb = validateBid(bidB, order, capB);
    var winner = null, how = 'unfilled';
    if (va.valid && vb.valid) {
      if (bidA < bidB) { winner = 'A'; how = 'lower-bid'; }
      else if (bidB < bidA) { winner = 'B'; how = 'lower-bid'; }
      else { winner = tieSeatForLeg(leg); how = 'tie-priority'; }
    } else if (va.valid) { winner = 'A'; how = 'only-valid'; }
    else if (vb.valid) { winner = 'B'; how = 'only-valid'; }
    var winBid = winner === 'A' ? bidA : winner === 'B' ? bidB : null;
    return {
      winner: winner, how: how,
      validA: va, validB: vb,
      profit: winner ? winBid - order.cost : 0,
      margin: winner ? Math.abs((va.valid ? bidA : 0) - (vb.valid ? bidB : 0)) : 0
    };
  }

  SL.rules = {
    tieSeatForLeg: tieSeatForLeg,
    validateBid: validateBid,
    resolveOrder: resolveOrder,
    REASON_TEXT: REASON_TEXT
  };
})(typeof window !== 'undefined' ? window : globalThis);
