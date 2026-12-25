// League: round-robin of all 8 bots, each pair in both seat orders.
// 8 * 7 = 56 duels. Win 3 league points, draw 1. Fully deterministic.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function runLeague(baseSeed) {
    baseSeed = String(baseSeed === undefined ? 'league' : baseSeed);
    // The league is the 8 reference bots (56 duels); a pasted custom bot
    // joins the arena/compare pickers but never inflates the league.
    var ids = SL.botCore.botIds().filter(function (id) { return id !== 'custom-bot'; });
    var table = {};
    ids.forEach(function (id) {
      table[id] = { id: id, played: 0, won: 0, drawn: 0, lost: 0, points: 0, scoreFor: 0, scoreAgainst: 0 };
    });
    var duels = [];
    ids.forEach(function (p) {
      ids.forEach(function (q) {
        if (p === q) return;
        var seed = baseSeed + '-' + p + '-vs-' + q;
        var log = SL.duel.runDuel(seed, SL.botCore.getBot(p), SL.botCore.getBot(q));
        duels.push({ seed: seed, botP: p, botQ: q, totalP: log.totalP, totalQ: log.totalQ, winner: log.winner, hash: log.hash });
        var tp = table[p], tq = table[q];
        tp.played++; tq.played++;
        tp.scoreFor += log.totalP; tp.scoreAgainst += log.totalQ;
        tq.scoreFor += log.totalQ; tq.scoreAgainst += log.totalP;
        if (log.winner === 'P') { tp.won++; tq.lost++; tp.points += 3; }
        else if (log.winner === 'Q') { tq.won++; tp.lost++; tq.points += 3; }
        else { tp.drawn++; tq.drawn++; tp.points += 1; tq.points += 1; }
      });
    });
    var rows = ids.map(function (id) { return table[id]; }).sort(function (a, b) {
      return b.points - a.points || (b.scoreFor - b.scoreAgainst) - (a.scoreFor - a.scoreAgainst) || b.scoreFor - a.scoreFor;
    });
    rows.forEach(function (r, i) { r.rank = i + 1; r.avgScore = r.scoreFor / r.played; });
    return { baseSeed: baseSeed, duels: duels, rows: rows };
  }

  SL.league = { runLeague: runLeague };
})(typeof window !== 'undefined' ? window : globalThis);
