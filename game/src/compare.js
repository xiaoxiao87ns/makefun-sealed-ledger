// Version comparison: two builds (any bot + version) against the same
// 3 opponents on the same seeds. Reports score diffs and every order whose
// outcome changed between the two builds.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  var COMPARE_SEEDS = ['cmp-11', 'cmp-42', 'cmp-97'];

  function defaultOpponents(idX, idY) {
    return SL.botCore.botIds().filter(function (id) { return id !== idX && id !== idY; }).slice(0, 3);
  }

  function compareBuilds(buildX, buildY, opponents, seeds) {
    opponents = opponents || defaultOpponents(buildX.id, buildY.id);
    seeds = seeds || COMPARE_SEEDS;
    var perOpponent = [], changed = [];
    var totalX = 0, totalY = 0;
    opponents.forEach(function (oppId) {
      var opp = SL.botCore.getBot(oppId);
      var sumX = 0, sumY = 0, oppChanged = 0;
      seeds.forEach(function (seed) {
        var duelSeed = seed + '-vs-' + oppId;
        var logX = SL.duel.runDuel(duelSeed, buildX, opp);
        var logY = SL.duel.runDuel(duelSeed, buildY, opp);
        sumX += logX.totalP; sumY += logY.totalP;
        var flatX = SL.duel.flatEntries(logX), flatY = SL.duel.flatEntries(logY);
        flatX.forEach(function (ex, i) {
          var ey = flatY[i];
          // Compare from the tested build's seat: build is P, so leg 1 seat A, leg 2 seat B.
          var bidX = ex.leg === 1 ? ex.bidA : ex.bidB;
          var bidY = ey.leg === 1 ? ey.bidA : ey.bidB;
          var wonX = ex.winner === (ex.leg === 1 ? 'A' : 'B');
          var wonY = ey.winner === (ey.leg === 1 ? 'A' : 'B');
          var profitX = wonX ? ex.profit : 0, profitY = wonY ? ey.profit : 0;
          if (bidX !== bidY || wonX !== wonY || profitX !== profitY) {
            oppChanged++;
            changed.push({
              opponent: oppId, seed: duelSeed, leg: ex.leg, index: ex.index,
              size: ex.size, ceiling: ex.ceiling,
              bidX: bidX, bidY: bidY, wonX: wonX, wonY: wonY,
              profitX: profitX, profitY: profitY
            });
          }
        });
      });
      totalX += sumX; totalY += sumY;
      perOpponent.push({ opponent: oppId, duels: seeds.length, scoreX: sumX, scoreY: sumY, diff: sumY - sumX, changedOrders: oppChanged });
    });
    return {
      buildX: { id: buildX.id, version: buildX.version },
      buildY: { id: buildY.id, version: buildY.version },
      opponents: opponents, seeds: seeds,
      perOpponent: perOpponent, totalX: totalX, totalY: totalY,
      totalDiff: totalY - totalX, changed: changed
    };
  }

  SL.compare = { compareBuilds: compareBuilds, defaultOpponents: defaultOpponents, COMPARE_SEEDS: COMPARE_SEEDS };
})(typeof window !== 'undefined' ? window : globalThis);
