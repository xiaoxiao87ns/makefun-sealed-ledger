// VERSION COMPARISON: build X vs build Y (any bot + v1/v2/v3) against the
// same 3 opponents on the same seeds. Score diffs per opponent plus the
// list of orders whose outcome changed between builds.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;
  var esc = SL.fmt.esc;

  function run() {
    var c = SL.app.compare;
    c.result = SL.compare.compareBuilds(
      SL.botCore.getBot(c.botX, c.versionX),
      SL.botCore.getBot(c.botY, c.versionY));
    render();
  }
  function ensure() {
    if (!SL.app.compare.result) run();
    return SL.app.compare.result;
  }
  function buildLabel(botId, version) {
    var card = SL.state.botById(botId);
    return (card ? card.name : botId) + ' ' + version;
  }
  function buildCard(botId, version, side) {
    var card = SL.state.botById(botId);
    var v = card.versions[version];
    return '<div class="build-card ' + side + '">' + SL.portraits.portraitSvg(card, 84) +
      '<div><div class="build-name">' + esc(card.name) + ' <span>' + version + '</span></div>' +
      '<div class="build-note">' + esc(v.note) + '</div>' +
      '<div class="build-tag">' + esc(card.tagline) + '</div></div></div>';
  }

  function render() {
    var c = SL.app.compare;
    var r = ensure();
    var maxScore = Math.max.apply(null, r.perOpponent.map(function (o) { return Math.max(o.scoreX, o.scoreY); }).concat([1]));
    var oppRows = r.perOpponent.map(function (o) {
      var opp = SL.state.botById(o.opponent);
      return '<div class="cmp-row">' +
        '<div class="cmp-opp">' + SL.portraits.portraitSvg(opp, 40) + '<span>vs <b>' + esc(opp.name) + '</b><small>' + o.duels + ' duels · ' + o.changedOrders + ' orders changed</small></span></div>' +
        '<div class="cmp-bars">' +
          '<div class="cmp-bar teal"><span>' + esc(buildLabel(c.botX, c.versionX)) + '</span><div class="cmp-track"><div style="width:' + Math.round(100 * o.scoreX / maxScore) + '%"></div></div><b>' + o.scoreX + '</b></div>' +
          '<div class="cmp-bar coral"><span>' + esc(buildLabel(c.botY, c.versionY)) + '</span><div class="cmp-track"><div style="width:' + Math.round(100 * o.scoreY / maxScore) + '%"></div></div><b>' + o.scoreY + '</b></div>' +
        '</div>' +
        '<div class="cmp-diff ' + (o.diff > 0 ? 'pos' : o.diff < 0 ? 'neg' : '') + '">' + SL.fmt.signed(o.diff) + '</div>' +
      '</div>';
    }).join('');
    var changedRows = r.changed.slice(0, 8).map(function (ch) {
      var opp = SL.state.botById(ch.opponent);
      var fmtBid = function (bid, won, profit) {
        return (bid === null ? 'pass' : 'bid ' + bid) + (won ? ' · won +' + profit : ' · no win');
      };
      return '<tr><td>vs ' + esc(opp.name) + '</td><td>' + esc(ch.seed) + '</td>' +
        '<td>leg ' + ch.leg + ' · order ' + (ch.index + 1) + '</td>' +
        '<td>size ' + ch.size + ' · ceiling ' + ch.ceiling + '</td>' +
        '<td class="teal-text">' + fmtBid(ch.bidX, ch.wonX, ch.profitX) + '</td>' +
        '<td class="coral-text">' + fmtBid(ch.bidY, ch.wonY, ch.profitY) + '</td></tr>';
    }).join('');
    document.getElementById('screen-compare').innerHTML =
      '<div class="controls">' +
        '<label>BUILD X <select id="cmp-bot-x">' + SL.hud.botOptionsHtml(c.botX) + '</select></label>' +
        '<label><select id="cmp-ver-x">' + SL.hud.versionOptionsHtml(c.versionX) + '</select></label>' +
        '<span class="vs">VS</span>' +
        '<label>BUILD Y <select id="cmp-bot-y">' + SL.hud.botOptionsHtml(c.botY) + '</select></label>' +
        '<label><select id="cmp-ver-y">' + SL.hud.versionOptionsHtml(c.versionY) + '</select></label>' +
        '<button id="cmp-run" class="btn primary">COMPARE</button>' +
        '<span class="screen-note">Same 3 opponents, same seeds (' + r.seeds.join(', ') + ') for both builds.</span>' +
      '</div>' +
      '<div class="cmp-head">' + buildCard(c.botX, c.versionX, 'teal') +
        '<div class="cmp-total"><span>TOTAL DIFF (Y − X)</span><b class="' + (r.totalDiff > 0 ? 'pos' : r.totalDiff < 0 ? 'neg' : '') + '">' +
          SL.fmt.signed(r.totalDiff) + '</b><small>' + r.totalX + ' → ' + r.totalY + ' over ' +
          (r.perOpponent.length * r.seeds.length) + ' duels each · ' + r.changed.length + ' orders changed</small></div>' +
        buildCard(c.botY, c.versionY, 'coral') + '</div>' +
      '<div class="cmp-rows">' + oppRows + '</div>' +
      '<h3 class="section-title">ORDERS WHERE THE RESULT CHANGED <span>(first 8 of ' + r.changed.length + ')</span></h3>' +
      '<table class="changed-table"><thead><tr><th>OPPONENT</th><th>SEED</th><th>ORDER</th><th>TERMS</th>' +
      '<th>' + esc(buildLabel(c.botX, c.versionX)) + '</th><th>' + esc(buildLabel(c.botY, c.versionY)) + '</th></tr></thead>' +
      '<tbody>' + changedRows + '</tbody></table>';
    var bindSel = function (id, key) {
      document.getElementById(id).addEventListener('change', function (e) { c[key] = e.target.value; run(); });
    };
    bindSel('cmp-bot-x', 'botX'); bindSel('cmp-ver-x', 'versionX');
    bindSel('cmp-bot-y', 'botY'); bindSel('cmp-ver-y', 'versionY');
    document.getElementById('cmp-run').addEventListener('click', run);
  }

  SL.screens = SL.screens || {};
  SL.screens.compare = { render: render, run: run };
})(typeof window !== 'undefined' ? window : globalThis);
