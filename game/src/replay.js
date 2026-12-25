// REPLAY: step through a finished duel order by order. Seed + log hash are
// displayed huge; every order explains exactly why it was won, lost or left
// unfilled. Same seed + same bots always rebuilds the identical log.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;
  var esc = SL.fmt.esc;

  function ensureLog() {
    var r = SL.app.replay;
    if (!r.log) {
      r.log = SL.duel.runDuel(r.seed, SL.botCore.getBot(r.botP), SL.botCore.getBot(r.botQ));
      r.imported = false;
    }
    return r.log;
  }
  function load() {
    var r = SL.app.replay;
    r.log = SL.duel.runDuel(r.seed, SL.botCore.getBot(r.botP), SL.botCore.getBot(r.botQ));
    r.imported = false;
    r.step = 0;
    render();
  }
  function setStep(step) {
    var r = SL.app.replay;
    r.step = Math.max(0, Math.min(59, step));
    render();
  }

  function whyText(log, e) {
    var names = SL.state.seatNames(log, e.leg);
    var bidText = function (bid) { return bid === null || bid === undefined ? 'pass' : String(bid); };
    var lines = [];
    lines.push(names.A + ' (seat A) bid ' + bidText(e.bidA) + ' — ' + SL.rules.REASON_TEXT[e.reasonA] +
      (e.validA ? ' (margin ' + (e.bidA - e.cost) + ')' : '') + '.');
    lines.push(names.B + ' (seat B) bid ' + bidText(e.bidB) + ' — ' + SL.rules.REASON_TEXT[e.reasonB] +
      (e.validB ? ' (margin ' + (e.bidB - e.cost) + ')' : '') + '.');
    if (!e.winner) {
      lines.push('No valid bid, so the order is unfilled. Capacity and scores are untouched.');
    } else if (e.how === 'tie-priority') {
      lines.push('Equal valid bids at ' + e.bidA + '. Fixed tie priority for leg ' + e.leg +
        ' is seat ' + SL.rules.tieSeatForLeg(e.leg) + ', so ' + (e.winner === 'A' ? names.A : names.B) + ' takes it.');
    } else if (e.how === 'only-valid') {
      lines.push('Only one valid bid, so ' + (e.winner === 'A' ? names.A : names.B) + ' wins by default.');
    } else {
      var winBid = e.winner === 'A' ? e.bidA : e.bidB;
      var loseBid = e.winner === 'A' ? e.bidB : e.bidA;
      lines.push('Lowest valid bid wins: ' + winBid + ' undercuts ' + loseBid + ' by ' + (loseBid - winBid) + '.');
    }
    if (e.winner) {
      var winBid2 = e.winner === 'A' ? e.bidA : e.bidB;
      lines.push('Winner arithmetic: bid ' + winBid2 + ' − cost ' + e.cost + ' = +' + e.profit +
        ' profit; capacity ' + (e.winner === 'A' ? e.capBeforeA + ' → ' + e.capA : e.capBeforeB + ' → ' + e.capB) + '.');
    }
    return lines;
  }

  function render() {
    var r = SL.app.replay;
    var log = ensureLog();
    var flat = SL.duel.flatEntries(log);
    var e = flat[r.step];
    var names = SL.state.seatNames(log, e.leg);
    var pCard = SL.state.botById(log.botP), qCard = SL.state.botById(log.botQ);
    var el = document.getElementById('screen-replay');
    el.innerHTML =
      '<div class="controls">' +
        '<label>BOT P <select id="replay-bot-p">' + SL.hud.botOptionsHtml(r.botP) + '</select></label>' +
        '<span class="vs">VS</span>' +
        '<label>BOT Q <select id="replay-bot-q">' + SL.hud.botOptionsHtml(r.botQ) + '</select></label>' +
        '<label>SEED <input id="replay-seed" value="' + esc(r.seed) + '" size="7"></label>' +
        '<button id="replay-load" class="btn primary">LOAD REPLAY</button>' +
        '<span class="ctl-sep"></span>' +
        '<button id="replay-prev" class="btn">◀ PREV</button>' +
        '<input type="range" id="replay-slider" min="0" max="59" value="' + r.step + '" class="step-slider">' +
        '<button id="replay-next" class="btn">NEXT ▶</button>' +
        '<span class="step-read">STEP ' + (r.step + 1) + ' / 60</span>' +
      '</div>' +
      '<div class="replay-banner">' +
        '<div class="replay-matchup">' + esc(pCard ? pCard.name : log.botP) + ' <span>vs</span> ' + esc(qCard ? qCard.name : log.botQ) +
          ' <span class="replay-final">final ' + log.totalP + ' : ' + log.totalQ +
          (log.winner === 'draw' ? ' · draw' : ' · ' + esc(log.winner === 'P' ? (pCard || {}).name : (qCard || {}).name) + ' wins') + '</span></div>' +
        SL.hud.seedHashHtml(log.seed, log.hash, true) +
        (r.imported ? '<div class="imported-note">Imported log — hash verified on import. Rebuild it any time from the seed above.</div>' : '') +
      '</div>' +
      '<div class="replay-rails">' +
        SL.timeline.railHtml(log.legs[0].entries, 1, e.leg === 1 ? e.index : -1, 30, true) +
        SL.timeline.railHtml(log.legs[1].entries, 2, e.leg === 2 ? e.index : -1, 30, true) +
      '</div>' +
      '<div class="replay-detail">' +
        '<div class="replay-order">' +
          '<div class="order-head">LEG ' + e.leg + ' · ORDER ' + (e.index + 1) + ' / 30 · TIE SEAT ' + SL.rules.tieSeatForLeg(e.leg) + '</div>' +
          '<div class="order-nums">' +
            '<div><span>SIZE</span><b>' + e.size + '</b></div>' +
            '<div><span>CEILING</span><b class="amber">' + e.ceiling + '</b></div>' +
            '<div><span>COST</span><b>' + e.cost + '</b></div>' +
            '<div><span>MAX PROFIT</span><b class="teal-text">+' + (e.ceiling - e.cost) + '</b></div>' +
          '</div>' +
          '<div class="envelopes small">' +
            SL.envelopes.envelopeHtml({ side: 'teal', name: names.A, bid: e.bidA, revealed: true, winner: e.winner === 'A', valid: e.validA, reason: e.reasonA }) +
            '<div class="env-vs">VS</div>' +
            SL.envelopes.envelopeHtml({ side: 'coral', name: names.B, bid: e.bidB, revealed: true, winner: e.winner === 'B', valid: e.validB, reason: e.reasonB }) +
          '</div>' +
          '<div class="replay-scores">' +
            '<span class="teal-text">' + esc(names.A) + ' leg score ' + e.scoreA + ' · capacity ' + e.capA + '</span>' +
            '<span class="coral-text">' + esc(names.B) + ' leg score ' + e.scoreB + ' · capacity ' + e.capB + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="replay-why"><h3>WHY THIS ORDER LANDED THIS WAY</h3>' +
          whyText(log, e).map(function (line) { return '<p>' + esc(line) + '</p>'; }).join('') +
          '<p class="why-foot">Deterministic: seed ' + esc(log.seed) + ' + these two bots always produce log hash ' + log.hash + '.</p>' +
        '</div>' +
      '</div>';
    bind();
  }

  function bind() {
    var r = SL.app.replay;
    document.getElementById('replay-bot-p').addEventListener('change', function (e) { r.botP = e.target.value; load(); });
    document.getElementById('replay-bot-q').addEventListener('change', function (e) { r.botQ = e.target.value; load(); });
    document.getElementById('replay-load').addEventListener('click', function () {
      r.seed = document.getElementById('replay-seed').value.trim() || '42';
      load();
    });
    document.getElementById('replay-prev').addEventListener('click', function () { setStep(r.step - 1); });
    document.getElementById('replay-next').addEventListener('click', function () { setStep(r.step + 1); });
    document.getElementById('replay-slider').addEventListener('input', function (e) { setStep(Number(e.target.value)); });
    Array.prototype.forEach.call(document.querySelectorAll('#screen-replay .stamp'), function (btn) {
      btn.addEventListener('click', function () {
        setStep((Number(btn.getAttribute('data-leg')) - 1) * 30 + Number(btn.getAttribute('data-index')));
      });
    });
  }

  SL.screens = SL.screens || {};
  SL.screens.replay = { render: render, setStep: setStep, load: load };
})(typeof window !== 'undefined' ? window : globalThis);
