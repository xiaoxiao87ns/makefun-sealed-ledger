// Duel engine: 30 seeded orders, two seat-swapped legs, one hashable log.
// Pure and deterministic: runDuel(seed, botP, botQ) always returns the same
// log for the same inputs, which is what makes every duel replayable.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  // The visible state handed to a bot. This object IS the bot interface:
  // order, own/rival capacity and score, public history, tie seat, and a
  // seeded rand() so even "random" bots replay exactly.
  function visibleState(seed, leg, order, seat, own, rival, history) {
    return {
      seed: seed, leg: leg, orderIndex: order.index,
      ordersRemaining: SL.orders.ORDER_COUNT - order.index,
      order: { size: order.size, ceiling: order.ceiling, cost: order.cost },
      seat: seat, tieSeat: SL.rules.tieSeatForLeg(leg),
      ownCapacity: own.capacity, rivalCapacity: rival.capacity,
      ownScore: own.score, rivalScore: rival.score,
      history: history,
      rand: SL.rng.botRng(seed, own.bot.id, leg, order.index)
    };
  }

  function safeBid(bot, state) {
    try {
      var bid = bot.bid(state);
      return bid === undefined ? null : bid;
    } catch (err) {
      return null; // a crashing bot passes; the duel never crashes
    }
  }

  function runLeg(seed, leg, orders, botA, botB) {
    var sideA = { bot: botA, capacity: SL.orders.START_CAPACITY, score: 0 };
    var sideB = { bot: botB, capacity: SL.orders.START_CAPACITY, score: 0 };
    var histA = [], histB = [], entries = [];
    orders.forEach(function (order) {
      var bidA = safeBid(botA, visibleState(seed, leg, order, 'A', sideA, sideB, histA));
      var bidB = safeBid(botB, visibleState(seed, leg, order, 'B', sideB, sideA, histB));
      var capBeforeA = sideA.capacity, capBeforeB = sideB.capacity;
      var r = SL.rules.resolveOrder(order, bidA, bidB, capBeforeA, capBeforeB, leg);
      if (r.winner === 'A') { sideA.capacity -= order.size; sideA.score += r.profit; }
      if (r.winner === 'B') { sideB.capacity -= order.size; sideB.score += r.profit; }
      entries.push({
        leg: leg, index: order.index, size: order.size, ceiling: order.ceiling, cost: order.cost,
        bidA: bidA, bidB: bidB,
        validA: r.validA.valid, validB: r.validB.valid,
        reasonA: r.validA.reason, reasonB: r.validB.reason,
        winner: r.winner, how: r.how, profit: r.profit,
        capA: sideA.capacity, capB: sideB.capacity,
        capBeforeA: capBeforeA, capBeforeB: capBeforeB,
        scoreA: sideA.score, scoreB: sideB.score
      });
      histA.push({ index: order.index, size: order.size, ceiling: order.ceiling, cost: order.cost,
        ownBid: bidA, rivalBid: bidB,
        winner: r.winner === 'A' ? 'own' : r.winner === 'B' ? 'rival' : null,
        ownProfit: r.winner === 'A' ? r.profit : 0, rivalProfit: r.winner === 'B' ? r.profit : 0 });
      histB.push({ index: order.index, size: order.size, ceiling: order.ceiling, cost: order.cost,
        ownBid: bidB, rivalBid: bidA,
        winner: r.winner === 'B' ? 'own' : r.winner === 'A' ? 'rival' : null,
        ownProfit: r.winner === 'B' ? r.profit : 0, rivalProfit: r.winner === 'A' ? r.profit : 0 });
    });
    return { leg: leg, seatA: botA.id, seatB: botB.id, tieSeat: SL.rules.tieSeatForLeg(leg),
      entries: entries, scoreA: sideA.score, scoreB: sideB.score,
      capLeftA: sideA.capacity, capLeftB: sideB.capacity };
  }

  // Leg 1: botP in seat A, botQ in seat B, ties to seat A.
  // Leg 2: seats swapped (botQ in A, botP in B), ties to seat B.
  // Same 30 orders both legs; capacity resets to 24 each leg.
  function runDuel(seed, botP, botQ) {
    seed = String(seed);
    var orders = SL.orders.generateOrders(seed);
    var leg1 = runLeg(seed, 1, orders, botP, botQ);
    var leg2 = runLeg(seed, 2, orders, botQ, botP);
    var totalP = leg1.scoreA + leg2.scoreB;
    var totalQ = leg1.scoreB + leg2.scoreA;
    var log = {
      format: 'sealed-ledger/duel/v1',
      seed: seed,
      botP: botP.id, botQ: botQ.id,
      versionP: botP.version || 'v2', versionQ: botQ.version || 'v2',
      orders: orders,
      legs: [leg1, leg2],
      totalP: totalP, totalQ: totalQ,
      winner: totalP > totalQ ? 'P' : totalQ > totalP ? 'Q' : 'draw'
    };
    log.hash = SL.hash.hashOf(logCore(log));
    return log;
  }

  // The hashed core: everything that defines the duel, nothing derived twice.
  function logCore(log) {
    return {
      format: log.format, seed: log.seed, botP: log.botP, botQ: log.botQ,
      versionP: log.versionP, versionQ: log.versionQ,
      orders: log.orders,
      legs: log.legs.map(function (l) {
        return { leg: l.leg, seatA: l.seatA, seatB: l.seatB, entries: l.entries.map(function (e) {
          return [e.index, e.bidA, e.bidB, e.winner, e.profit, e.capA, e.capB, e.scoreA, e.scoreB];
        }) };
      }),
      totalP: log.totalP, totalQ: log.totalQ, winner: log.winner
    };
  }

  function verifyLog(log) {
    if (!log || log.format !== 'sealed-ledger/duel/v1') return { ok: false, why: 'not a sealed-ledger duel log' };
    var recomputed = SL.hash.hashOf(logCore(log));
    return recomputed === log.hash
      ? { ok: true, why: 'hash ' + log.hash + ' verified' }
      : { ok: false, why: 'hash mismatch: log says ' + log.hash + ', recomputed ' + recomputed };
  }

  // Flat 60-step view (leg 1 orders 1-30, then leg 2) for arena + replay.
  function flatEntries(log) {
    var out = [];
    log.legs.forEach(function (l) { l.entries.forEach(function (e) { out.push(e); }); });
    return out;
  }

  SL.duel = { runDuel: runDuel, runLeg: runLeg, logCore: logCore, verifyLog: verifyLog, flatEntries: flatEntries };
})(typeof window !== 'undefined' ? window : globalThis);
