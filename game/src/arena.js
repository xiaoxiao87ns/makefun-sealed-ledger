// ARENA: live duel. Pick two bots + seed, then play / pause / step through
// 60 sealed-envelope reveals (30 orders x 2 seat-swapped legs).
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;
  var esc = SL.fmt.esc;

  function ensureLog() {
    var a = SL.app.arena;
    if (!a.log) {
      a.log = SL.duel.runDuel(a.seed, SL.botCore.getBot(a.botP), SL.botCore.getBot(a.botQ));
    }
    return a.log;
  }
  function newDuel() {
    var a = SL.app.arena;
    stop();
    a.log = SL.duel.runDuel(a.seed, SL.botCore.getBot(a.botP), SL.botCore.getBot(a.botQ));
    a.step = 0; a.revealed = false;
    render();
  }
  function stop() {
    var a = SL.app.arena;
    a.playing = false;
    if (a.timer) { clearInterval(a.timer); a.timer = null; }
  }
  function atEnd() {
    var a = SL.app.arena;
    return a.step >= 59 && a.revealed;
  }
  function next() {
    var a = SL.app.arena;
    if (atEnd()) { stop(); render(); return; }
    if (!a.revealed) {
      a.revealed = true;
      var e = SL.duel.flatEntries(ensureLog())[a.step];
      if (e.winner) SL.audio.win(); else SL.audio.pass();
    } else {
      a.step = Math.min(59, a.step + 1);
      a.revealed = false;
      SL.audio.reveal();
    }
    render();
  }
  function prev() {
    var a = SL.app.arena;
    stop();
    if (a.revealed) a.revealed = false;
    else if (a.step > 0) { a.step -= 1; a.revealed = true; }
    render();
  }
  function togglePlay() {
    var a = SL.app.arena;
    if (a.playing) { stop(); render(); return; }
    if (atEnd()) { a.step = 0; a.revealed = false; }
    a.playing = true;
    a.timer = setInterval(next, 1500 / a.speed);
    render();
  }

  function totalsSoFar(log, step, revealed) {
    var flat = SL.duel.flatEntries(log);
    var p = 0, q = 0;
    for (var i = 0; i < step || (i === step && revealed); i++) {
      var e = flat[i];
      if (!e.winner) continue;
      var winnerIsP = (e.leg === 1 && e.winner === 'A') || (e.leg === 2 && e.winner === 'B');
      if (winnerIsP) p += e.profit; else q += e.profit;
    }
    return { p: p, q: q };
  }

  function botPanel(log, entry, seat, revealed) {
    var names = SL.state.seatNames(log, entry.leg);
    var card = SL.state.botById(seat === 'A' ? names.idA : names.idB);
    var side = seat === 'A' ? 'teal' : 'coral';
    var capacity = revealed ? (seat === 'A' ? entry.capA : entry.capB)
                             : (seat === 'A' ? entry.capBeforeA : entry.capBeforeB);
    var score = revealed ? (seat === 'A' ? entry.scoreA : entry.scoreB)
      : (entry.index === 0 ? 0 : log.legs[entry.leg - 1].entries[entry.index - 1][seat === 'A' ? 'scoreA' : 'scoreB']);
    var history = SL.intent.historyForSeat(log, entry.leg, seat, entry.index);
    return '<div class="bot-panel ' + side + '">' +
      '<div class="bot-seat">SEAT ' + seat + (SL.rules.tieSeatForLeg(entry.leg) === seat ? ' · TIE PRIORITY' : '') + '</div>' +
      SL.portraits.portraitSvg(card, 136) +
      '<div class="bot-name">' + esc(card.name) + '</div>' +
      '<div class="bot-tag">' + esc(card.tagline) + '</div>' +
      '<div class="bot-score"><span>LEG SCORE</span><b>' + score + '</b></div>' +
      SL.hud.capacityBarHtml(capacity, side) +
      '<div class="telegraph">READ: ' + esc(SL.intent.telegraph(card.name, history)) + '</div>' +
      '</div>';
  }

  function arithmeticLine(log, entry, revealed) {
    var names = SL.state.seatNames(log, entry.leg);
    if (!revealed) {
      return 'Envelopes sealed. Lowest valid bid wins; ties go to seat ' +
        SL.rules.tieSeatForLeg(entry.leg) + ' in leg ' + entry.leg + '.';
    }
    if (!entry.winner) return 'No valid bid — order unfilled. Nobody spends capacity.';
    var winName = entry.winner === 'A' ? names.A : names.B;
    var winBid = entry.winner === 'A' ? entry.bidA : entry.bidB;
    var capBefore = entry.winner === 'A' ? entry.capBeforeA : entry.capBeforeB;
    var capAfter = entry.winner === 'A' ? entry.capA : entry.capB;
    var how = entry.how === 'tie-priority' ? ' (tie — seat ' + entry.winner + ' priority)'
      : entry.how === 'only-valid' ? ' (only valid bid)' : '';
    return winName + ' bid ' + winBid + ' − cost ' + entry.cost + ' = <b>+' + entry.profit +
      ' profit</b>' + how + ' · capacity ' + capBefore + ' → ' + capAfter;
  }

  function render() {
    var a = SL.app.arena;
    var log = ensureLog();
    var flat = SL.duel.flatEntries(log);
    var entry = flat[a.step];
    var names = SL.state.seatNames(log, entry.leg);
    var totals = totalsSoFar(log, a.step, a.revealed);
    var pCard = SL.state.botById(log.botP), qCard = SL.state.botById(log.botQ);
    var sizePips = '';
    for (var i = 0; i < 5; i++) sizePips += '<span class="size-pip' + (i < entry.size ? ' on' : '') + '"></span>';
    var finalBanner = '';
    if (atEnd()) {
      var winnerText = log.winner === 'draw' ? 'DRAW — ' + log.totalP + ' : ' + log.totalQ
        : (log.winner === 'P' ? pCard.name : qCard.name) + ' WINS ' + log.totalP + ' : ' + log.totalQ;
      finalBanner = '<div class="final-banner">' + esc(winnerText) + ' · hash ' + log.hash + '</div>';
    }
    var el = document.getElementById('screen-arena');
    el.innerHTML =
      '<div class="controls">' +
        '<label>BOT P <select id="arena-bot-p">' + SL.hud.botOptionsHtml(a.botP) + '</select></label>' +
        '<span class="vs">VS</span>' +
        '<label>BOT Q <select id="arena-bot-q">' + SL.hud.botOptionsHtml(a.botQ) + '</select></label>' +
        '<label>SEED <input id="arena-seed" value="' + esc(a.seed) + '" size="7"></label>' +
        '<button id="arena-new" class="btn primary">NEW DUEL</button>' +
        '<span class="ctl-sep"></span>' +
        '<button id="arena-prev" class="btn" title="Step back (←)">◀ STEP</button>' +
        '<button id="arena-play" class="btn primary">' + (a.playing ? '❚❚ PAUSE' : '▶ PLAY') + '</button>' +
        '<button id="arena-next" class="btn" title="Step forward (→)">' + (a.revealed ? 'NEXT ▶' : 'OPEN BIDS ▶') + '</button>' +
        '<label>SPEED <select id="arena-speed">' +
          [0.5, 1, 2, 4].map(function (s) { return '<option value="' + s + '"' + (a.speed === s ? ' selected' : '') + '>' + s + '×</option>'; }).join('') +
        '</select></label>' +
        '<label class="sound-toggle"><input type="checkbox" id="arena-sound"' + (SL.audio.isEnabled() ? ' checked' : '') + '> SOUND</label>' +
      '</div>' +
      '<div class="duel-head">' +
        '<div class="duel-total teal"><span>' + esc(pCard.name) + ' TOTAL</span><b>' + totals.p + '</b></div>' +
        '<div class="duel-meta">' + SL.hud.seedHashHtml(log.seed, log.hash) +
          '<div class="duel-sub">Leg ' + entry.leg + ' of 2 · seats ' + (entry.leg === 1 ? 'as picked' : 'swapped') +
          ' · tie priority seat ' + SL.rules.tieSeatForLeg(entry.leg) + '</div></div>' +
        '<div class="duel-total coral"><span>' + esc(qCard.name) + ' TOTAL</span><b>' + totals.q + '</b></div>' +
      '</div>' +
      finalBanner +
      '<div class="arena-stage">' +
        botPanel(log, entry, 'A', a.revealed) +
        '<div class="arena-center">' +
          '<div class="order-card">' +
            '<div class="order-head">ORDER ' + (entry.index + 1) + ' / 30 · LEG ' + entry.leg + '</div>' +
            '<div class="order-nums">' +
              '<div><span>SIZE</span><b>' + entry.size + '</b><div class="size-pips">' + sizePips + '</div></div>' +
              '<div><span>CEILING</span><b class="amber">' + entry.ceiling + '</b></div>' +
              '<div><span>COST 3×' + entry.size + '</span><b>' + entry.cost + '</b></div>' +
              '<div><span>MAX PROFIT</span><b class="teal-text">+' + (entry.ceiling - entry.cost) + '</b></div>' +
            '</div>' +
          '</div>' +
          '<div class="envelopes">' +
            SL.envelopes.envelopeHtml({ side: 'teal', name: names.A, bid: entry.bidA, revealed: a.revealed,
              winner: a.revealed && entry.winner === 'A', valid: entry.validA, reason: entry.reasonA }) +
            '<div class="env-vs">VS</div>' +
            SL.envelopes.envelopeHtml({ side: 'coral', name: names.B, bid: entry.bidB, revealed: a.revealed,
              winner: a.revealed && entry.winner === 'B', valid: entry.validB, reason: entry.reasonB }) +
          '</div>' +
          '<div class="arith-line">' + arithmeticLine(log, entry, a.revealed) + '</div>' +
          SL.choiceCard.choiceCardHtml(entry, entry.capBeforeA, entry.capBeforeB, names.A, names.B) +
        '</div>' +
        botPanel(log, entry, 'B', a.revealed) +
      '</div>' +
      '<div class="arena-rails">' +
        SL.timeline.railHtml(log.legs[0].entries, 1, entry.leg === 1 ? entry.index : -1,
          entry.leg === 1 ? entry.index + (a.revealed ? 1 : 0) : 30, true) +
        SL.timeline.railHtml(log.legs[1].entries, 2, entry.leg === 2 ? entry.index : -1,
          entry.leg === 2 ? entry.index + (a.revealed ? 1 : 0) : 0, true) +
      '</div>';
    bind();
  }

  function bind() {
    var a = SL.app.arena;
    document.getElementById('arena-bot-p').addEventListener('change', function (e) { a.botP = e.target.value; newDuel(); });
    document.getElementById('arena-bot-q').addEventListener('change', function (e) { a.botQ = e.target.value; newDuel(); });
    document.getElementById('arena-new').addEventListener('click', function () {
      a.seed = document.getElementById('arena-seed').value.trim() || '42';
      newDuel();
    });
    document.getElementById('arena-prev').addEventListener('click', prev);
    document.getElementById('arena-next').addEventListener('click', function () { stop(); next(); });
    document.getElementById('arena-play').addEventListener('click', togglePlay);
    document.getElementById('arena-speed').addEventListener('change', function (e) {
      a.speed = Number(e.target.value);
      if (a.playing) { stop(); togglePlay(); }
    });
    document.getElementById('arena-sound').addEventListener('change', function (e) { SL.audio.setEnabled(e.target.checked); });
    Array.prototype.forEach.call(document.querySelectorAll('#screen-arena .stamp'), function (btn) {
      btn.addEventListener('click', function () {
        stop();
        a.step = (Number(btn.getAttribute('data-leg')) - 1) * 30 + Number(btn.getAttribute('data-index'));
        a.revealed = true;
        render();
      });
    });
  }

  SL.screens = SL.screens || {};
  SL.screens.arena = { render: render, next: next, prev: prev, togglePlay: togglePlay, newDuel: newDuel, stop: stop };
})(typeof window !== 'undefined' ? window : globalThis);
