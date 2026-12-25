// Deterministic seeded RNG. Same seed string/number -> same stream, everywhere.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  // FNV-1a 32-bit over a string: turns any seed text into a uint32.
  function seedToUint(seed) {
    var s = String(seed);
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  // mulberry32: small, fast, fully deterministic PRNG.
  function makeRng(seed) {
    var a = seedToUint(seed);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // A private stream for one bot on one order, so a bot's "random" choice is
  // still a pure function of (duel seed, bot id, leg, order index).
  function botRng(seed, botId, leg, orderIndex) {
    return makeRng(String(seed) + '|' + botId + '|' + leg + '|' + orderIndex);
  }

  SL.rng = { seedToUint: seedToUint, makeRng: makeRng, botRng: botRng };
})(typeof window !== 'undefined' ? window : globalThis);
