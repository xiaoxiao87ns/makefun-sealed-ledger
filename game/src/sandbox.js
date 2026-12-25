// Paste-your-bot sandbox: compile a user bid(state) function in-page,
// validate it against a sample state, then register it as a playable bot.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  var EXAMPLE_BOT = [
    'function bid(state) {',
    '  var order = state.order;',
    '  if (state.ownCapacity < order.size) return null; // pass',
    '  var maxMargin = order.ceiling - order.cost;',
    '  // Bid lean early, leaner still when capacity is precious.',
    '  var margin = state.ordersRemaining > 10 ? 3 : 2;',
    '  if (margin > maxMargin) return null;',
    '  return order.cost + margin; // integer bid, or null to pass',
    '}'
  ].join('\n');

  function sampleState() {
    return {
      seed: 'sandbox', leg: 1, orderIndex: 0, ordersRemaining: 30,
      order: { size: 3, ceiling: 20, cost: 9 }, seat: 'A', tieSeat: 'A',
      ownCapacity: 24, rivalCapacity: 24, ownScore: 0, rivalScore: 0,
      history: [], rand: SL.rng.makeRng('sandbox')
    };
  }

  // Returns { ok, fn, why, sampleBid }. Accepts `function bid(state){...}`
  // (the documented form). The function is only ever called with visible
  // state, exactly like the reference bots.
  function compileBot(code) {
    var fn;
    try {
      fn = new Function('"use strict";\n' + code + '\n;return bid;')();
    } catch (err) {
      return { ok: false, why: 'compile error: ' + err.message };
    }
    if (typeof fn !== 'function') return { ok: false, why: 'no bid function found — define function bid(state) { ... }' };
    var sample;
    try { sample = fn(sampleState()); } catch (err) {
      return { ok: false, why: 'bid(state) threw on the sample state: ' + err.message };
    }
    if (sample !== null && sample !== undefined && !Number.isInteger(sample)) {
      return { ok: false, why: 'bid(state) must return an integer or null; sample returned ' + JSON.stringify(sample) };
    }
    return { ok: true, fn: fn, sampleBid: sample === undefined ? null : sample,
      why: 'valid bot — sample state bid: ' + (sample === null || sample === undefined ? 'pass' : sample) };
  }

  // Register (or replace) the custom bot so every screen can pick it.
  function registerCustomBot(name, fn) {
    var id = 'custom-bot';
    SL.BOTS = SL.BOTS.filter(function (b) { return b.id !== id; });
    var params = {};
    SL.BOTS.push({
      id: id, name: (name || 'CUSTOM BOT').toUpperCase().slice(0, 24), shape: 'custom', color: '#ffb02e',
      tagline: 'Your pasted bot, running in the arena.',
      blurb: 'Compiled in-page from the Developer sandbox. Deterministic only if your code is: use state.rand(), never Math.random().',
      stats: { aggression: 50, patience: 50, adaptation: 50 },
      versions: {
        v1: { label: 'v1', note: 'pasted code', params: params },
        v2: { label: 'v2', note: 'pasted code', params: params },
        v3: { label: 'v3', note: 'pasted code', params: params }
      }
    });
    SL.strategies[id] = function (state) { return fn(state); };
    return id;
  }

  SL.sandbox = { EXAMPLE_BOT: EXAMPLE_BOT, compileBot: compileBot, registerCustomBot: registerCustomBot, sampleState: sampleState };
})(typeof window !== 'undefined' ? window : globalThis);
