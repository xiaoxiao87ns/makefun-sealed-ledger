// LEADERBOARD: 56-duel round-robin (every pair, both seat orders),
// 3/1/0 league points, podium, click a row to load that bot in the arena.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;
  var esc = SL.fmt.esc;

  function ensure() {
    var l = SL.app.league;
    if (!l.result) l.result = SL.league.runLeague(l.baseSeed);
    return l.result;
  }

  function podiumHtml(rows) {
    var order = [rows[1], rows[0], rows[2]];
    var heights = ['podium-2', 'podium-1', 'podium-3'];
    var medals = ['2ND', 'CHAMPION', '3RD'];
    return '<div class="podium">' + order.map(function (row, i) {
      var card = SL.state.botById(row.id);
      return '<button type="button" class="podium-slot ' + heights[i] + '" data-bot="' + row.id + '">' +
        SL.portraits.portraitSvg(card, i === 1 ? 100 : 80) +
        '<div class="podium-medal">' + medals[i] + '</div>' +
        '<div class="podium-name">' + esc(card.name) + '</div>' +
        '<div class="podium-pts">' + row.points + ' pts · ' + row.won + 'W ' + row.drawn + 'D ' + row.lost + 'L</div>' +
        '<div class="podium-block">' + row.rank + '</div></button>';
    }).join('') + '</div>';
  }

  function render() {
    var l = SL.app.league;
    var result = ensure();
    var rowsHtml = result.rows.map(function (row) {
      var card = SL.state.botById(row.id);
      return '<tr data-bot="' + row.id + '" class="league-row' + (row.rank <= 3 ? ' top3' : '') + '" title="Load ' + esc(card.name) + ' in the arena">' +
        '<td class="rank">' + row.rank + '</td>' +
        '<td class="bot-cell">' + SL.portraits.portraitSvg(card, 36) +
          '<span><b>' + esc(card.name) + '</b><small>' + esc(card.tagline) + '</small></span></td>' +
        '<td>' + row.played + '</td><td>' + row.won + '</td><td>' + row.drawn + '</td><td>' + row.lost + '</td>' +
        '<td class="points">' + row.points + '</td>' +
        '<td>' + row.avgScore.toFixed(1) + '</td>' +
        '<td>' + SL.fmt.signed(row.scoreFor - row.scoreAgainst) + '</td></tr>';
    }).join('');
    document.getElementById('screen-leaderboard').innerHTML =
      '<div class="controls">' +
        '<span class="screen-note">Round-robin: 8 bots, every pair in <b>both seat orders</b> = <b>56 duels</b>. Win 3 pts, draw 1. Click a bot to load it in the arena.</span>' +
        '<label>LEAGUE SEED <input id="league-seed" value="' + esc(l.baseSeed) + '" size="10"></label>' +
        '<button id="league-run" class="btn primary">RUN LEAGUE</button>' +
      '</div>' +
      podiumHtml(result.rows) +
      '<table class="league-table"><thead><tr><th>#</th><th>BOT</th><th>P</th><th>W</th><th>D</th><th>L</th>' +
      '<th>POINTS</th><th>AVG SCORE</th><th>DIFF</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '<p class="fine-print">Every league duel is replayable: seed “' + esc(l.baseSeed) + '-&lt;botP&gt;-vs-&lt;botQ&gt;” rebuilds its exact log and hash in the Replay screen.</p>';
    document.getElementById('league-run').addEventListener('click', function () {
      l.baseSeed = document.getElementById('league-seed').value.trim() || 'league';
      l.result = SL.league.runLeague(l.baseSeed);
      render();
    });
    Array.prototype.forEach.call(document.querySelectorAll('#screen-leaderboard [data-bot]'), function (el) {
      el.addEventListener('click', function () {
        SL.app.arena.botP = el.getAttribute('data-bot');
        SL.app.arena.log = null;
        SL.app.arena.step = 0; SL.app.arena.revealed = false;
        SL.main.showScreen('arena');
      });
    });
  }

  SL.screens = SL.screens || {};
  SL.screens.leaderboard = { render: render };
})(typeof window !== 'undefined' ? window : globalThis);
