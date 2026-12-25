// Shared bot helpers + assembly. A bot is a pure function of visible state:
// bid(state) -> integer bid, or null to pass. No hidden state, no clock,
// no Math.random: the same seed and history always produce the same bid.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  SL.strategies = SL.strategies || {};

  function maxMargin(state) { return state.order.ceiling - state.order.cost; }
  function canAfford(state) { return state.ownCapacity >= state.order.size; }

  // Bid at an exact profit margin over cost, or pass if that margin is
  // impossible (above the ceiling) or the capacity is not there.
  function bidAtMargin(state, margin) {
    if (!canAfford(state)) return null;
    margin = Math.round(margin);
    if (margin < 1 || margin > maxMargin(state)) return null;
    return state.order.cost + margin;
  }

  // How precious is one unit of capacity right now? Rises as capacity runs
  // low relative to the orders still to come. Bots price this into bids.
  function capacityPressure(state) {
    var left = Math.max(1, state.ordersRemaining);
    return Math.max(0, 1 - state.ownCapacity / (left * 2.2));
  }

  function rivalMargins(state) {
    var out = [];
    state.history.forEach(function (h) {
      if (h.rivalBid !== null && h.rivalBid !== undefined) out.push(h.rivalBid - h.cost);
    });
    return out;
  }
  function ownMargins(state) {
    var out = [];
    state.history.forEach(function (h) {
      if (h.ownBid !== null && h.ownBid !== undefined) out.push(h.ownBid - h.cost);
    });
    return out;
  }
  function mean(xs, fallback) {
    if (!xs.length) return fallback;
    return xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
  }

  // Assemble a playable bot from its data card + registered strategy.
  // version defaults to 'v2' (the league build); v1/v3 are parameter variants
  // used by the version-comparison screen.
  function getBot(id, version) {
    var card = null;
    SL.BOTS.forEach(function (b) { if (b.id === id) card = b; });
    if (!card) throw new Error('unknown bot: ' + id);
    version = version || 'v2';
    var v = card.versions[version] || card.versions.v2;
    var strategy = SL.strategies[id];
    if (!strategy) throw new Error('no strategy registered for ' + id);
    return {
      id: card.id, name: card.name, version: version,
      versionLabel: v.label, versionNote: v.note,
      tagline: card.tagline, blurb: card.blurb, color: card.color,
      shape: card.shape, stats: card.stats, params: v.params,
      bid: function (state) { return strategy(state, v.params); }
    };
  }

  function botIds() { return SL.BOTS.map(function (b) { return b.id; }); }

  SL.botCore = {
    maxMargin: maxMargin, canAfford: canAfford, bidAtMargin: bidAtMargin,
    capacityPressure: capacityPressure, rivalMargins: rivalMargins,
    ownMargins: ownMargins, mean: mean, getBot: getBot, botIds: botIds
  };
})(typeof window !== 'undefined' ? window : globalThis);
