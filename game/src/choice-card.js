// The numbered OR choice card: the core tension of every order, with live
// numbers. Both branches framed as gains; no penalties, no hardening.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function choiceCardHtml(order, capA, capB, nameA, nameB) {
    var thinBid = order.cost + 2;
    var thinProfit = 2;
    var feast = order.ceiling - order.cost;
    return '<div class="choice-card">' +
      '<div class="choice-opt undercut"><div class="choice-num">1</div><div>' +
        '<div class="choice-title">UNDERCUT — win thin, burn capacity</div>' +
        '<div class="choice-math">bid ' + thinBid + ' → profit +' + thinProfit + ', spends ' + order.size +
        ' of ' + capA + '/' + capB + ' units</div></div></div>' +
      '<div class="choice-or">OR</div>' +
      '<div class="choice-opt pass"><div class="choice-num">2</div><div>' +
        '<div class="choice-title">PASS — keep your units, rival eats</div>' +
        '<div class="choice-math">capacity stays whole; rival can take up to +' + feast +
        ' on this order</div></div></div>' +
      '</div>';
  }

  SL.choiceCard = { choiceCardHtml: choiceCardHtml };
})(typeof window !== 'undefined' ? window : globalThis);
