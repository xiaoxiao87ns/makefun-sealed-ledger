// Duel-log JSON export / import with hash verification on the way back in.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function exportJson(log) {
    return JSON.stringify(log, null, 2);
  }

  // Parse + structurally validate + hash-verify an imported log.
  // Returns { ok, log, why }. A tampered log fails the hash check.
  function importJson(text) {
    var log;
    try { log = JSON.parse(text); } catch (e) { return { ok: false, why: 'not valid JSON: ' + e.message }; }
    if (!log || typeof log !== 'object') return { ok: false, why: 'log is not an object' };
    if (!Array.isArray(log.orders) || log.orders.length !== 30) return { ok: false, why: 'log must carry exactly 30 orders' };
    if (!Array.isArray(log.legs) || log.legs.length !== 2) return { ok: false, why: 'log must carry exactly 2 legs' };
    for (var i = 0; i < 2; i++) {
      if (!log.legs[i] || !Array.isArray(log.legs[i].entries) || log.legs[i].entries.length !== 30) {
        return { ok: false, why: 'leg ' + (i + 1) + ' must carry exactly 30 entries' };
      }
    }
    var v = SL.duel.verifyLog(log);
    if (!v.ok) return { ok: false, why: v.why };
    return { ok: true, log: log, why: v.why };
  }

  SL.exportLog = { exportJson: exportJson, importJson: importJson };
})(typeof window !== 'undefined' ? window : globalThis);
