// App state: one object every screen reads. The duel log is always the
// source of truth; screens only move a step pointer over it.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  SL.app = {
    screen: 'arena',
    arena: {
      botP: 'adaptive-ada', botQ: 'pennyhawk', seed: '42',
      log: null, step: 0, revealed: false, playing: false, speed: 1, timer: null
    },
    replay: {
      botP: 'oracle-ev', botQ: 'margin-moth', seed: '42',
      log: null, step: 0, imported: false
    },
    league: { baseSeed: 'league', result: null },
    compare: {
      botX: 'adaptive-ada', versionX: 'v1',
      botY: 'adaptive-ada', versionY: 'v3', result: null
    },
    customBotName: null
  };

  function botById(id) {
    var found = null;
    SL.BOTS.forEach(function (b) { if (b.id === id) found = b; });
    return found;
  }
  // Seat-aware names for a log entry: leg 1 P=A/Q=B, leg 2 seats swapped.
  function seatNames(log, leg) {
    var p = botById(log.botP), q = botById(log.botQ);
    var pName = p ? p.name : log.botP, qName = q ? q.name : log.botQ;
    return leg === 1 ? { A: pName, B: qName, idA: log.botP, idB: log.botQ }
                     : { A: qName, B: pName, idA: log.botQ, idB: log.botP };
  }

  SL.state = { botById: botById, seatNames: seatNames };
})(typeof window !== 'undefined' ? window : globalThis);
