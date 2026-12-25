// Intent telegraphs: a readable "tell" for each bot before the envelopes
// open, computed only from public history in the current leg.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  // history is normalized to this bot: ownBid / rivalBid / winner own|rival.
  function telegraph(botName, history) {
    var last5 = history.slice(-5);
    if (!history.length) return botName + ' has shown nothing yet. First envelope sets the tone.';
    var bids = history.filter(function (h) { return h.ownBid !== null && h.ownBid !== undefined; });
    var passes = history.length - bids.length;
    var undercuts = last5.filter(function (h) {
      return h.ownBid !== null && h.rivalBid !== null && h.ownBid !== undefined && h.rivalBid !== undefined && h.ownBid < h.rivalBid;
    }).length;
    var wins = history.filter(function (h) { return h.winner === 'own'; }).length;
    var margins = bids.map(function (h) { return h.ownBid - h.cost; });
    var avgMargin = margins.length ? (margins.reduce(function (a, b) { return a + b; }, 0) / margins.length).toFixed(1) : '—';
    if (passes >= Math.ceil(history.length * 0.6)) {
      return botName + ' has passed ' + passes + ' of ' + history.length + ' — hoarding capacity for later.';
    }
    if (undercuts >= 3) {
      return botName + ' has undercut ' + undercuts + ' of the last ' + last5.length + ' — expect another thin bid.';
    }
    return botName + ': ' + wins + ' wins, average margin ' + avgMargin + ', passed ' + passes + ' of ' + history.length + '.';
  }

  // Normalized history for one seat up to (not including) flat step `upto`.
  function historyForSeat(log, leg, seat, uptoIndex) {
    var entries = log.legs[leg - 1].entries.slice(0, uptoIndex);
    return entries.map(function (e) {
      var ownBid = seat === 'A' ? e.bidA : e.bidB;
      var rivalBid = seat === 'A' ? e.bidB : e.bidA;
      return {
        index: e.index, size: e.size, ceiling: e.ceiling, cost: e.cost,
        ownBid: ownBid, rivalBid: rivalBid,
        winner: e.winner === seat ? 'own' : e.winner ? 'rival' : null
      };
    });
  }

  SL.intent = { telegraph: telegraph, historyForSeat: historyForSeat };
})(typeof window !== 'undefined' ? window : globalThis);
