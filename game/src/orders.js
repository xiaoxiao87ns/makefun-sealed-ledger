// Order generation: exactly 30 delivery orders from a seed, identical every run.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  var ORDER_COUNT = 30;
  var COST_PER_UNIT = 3;
  var START_CAPACITY = 24;

  // Each order: size 1-5 capacity units, price ceiling 8-28 points.
  // The ceiling always leaves at least 2 points of possible margin over cost
  // (cost = 3*size), so every order is winnable in principle; whether it is
  // worth winning is the whole game. Same seed -> same 30 orders, both legs.
  function generateOrders(seed) {
    var rand = SL.rng.makeRng('orders|' + String(seed));
    var orders = [];
    for (var i = 0; i < ORDER_COUNT; i++) {
      var size = 1 + Math.floor(rand() * 5);            // 1..5
      var cost = COST_PER_UNIT * size;
      var headroom = 2 + Math.floor(rand() * 14);       // 2..15 possible margin
      var ceiling = Math.min(28, Math.max(8, cost + headroom));
      orders.push({ index: i, size: size, ceiling: ceiling, cost: cost });
    }
    return orders;
  }

  SL.orders = {
    ORDER_COUNT: ORDER_COUNT,
    COST_PER_UNIT: COST_PER_UNIT,
    START_CAPACITY: START_CAPACITY,
    generateOrders: generateOrders
  };
})(typeof window !== 'undefined' ? window : globalThis);
