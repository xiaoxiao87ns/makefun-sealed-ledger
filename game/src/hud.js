// Shared HUD pieces: counts strip, seed+hash chip, capacity bar, stat bars.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function countsStripHtml() {
    return '<div class="counts-strip"><span><b>8</b> BOTS</span><span class="dot">·</span>' +
      '<span><b>30</b> ORDERS</span><span class="dot">·</span>' +
      '<span><b>56</b> LEAGUE DUELS</span><span class="dot">·</span>' +
      '<span><b>2</b> SEAT-SWAPPED LEGS</span></div>';
  }

  function seedHashHtml(seed, hash, big) {
    return '<div class="seed-hash' + (big ? ' big' : '') + '">SEED <b>' + SL.fmt.esc(seed) +
      '</b> <span class="sh-sep">·</span> LOG HASH <b class="hash">' + SL.fmt.esc(hash) + '</b></div>';
  }

  function capacityBarHtml(capacity, side) {
    var pct = Math.round((capacity / SL.orders.START_CAPACITY) * 100);
    var pips = '';
    for (var i = 0; i < SL.orders.START_CAPACITY; i++) {
      pips += '<span class="pip' + (i < capacity ? ' on' : '') + '"></span>';
    }
    return '<div class="cap-wrap"><div class="cap-head"><span>CAPACITY</span><b>' + capacity +
      ' / ' + SL.orders.START_CAPACITY + '</b></div>' +
      '<div class="cap-bar ' + side + '"><div class="cap-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="cap-pips">' + pips + '</div></div>';
  }

  function statBarsHtml(stats) {
    function row(label, v) {
      return '<div class="stat-row"><span>' + label + '</span><div class="stat-bar"><div style="width:' + v + '%"></div></div><b>' + v + '</b></div>';
    }
    return '<div class="stat-bars">' + row('AGGRESSION', stats.aggression) +
      row('PATIENCE', stats.patience) + row('ADAPTATION', stats.adaptation) + '</div>';
  }

  function botOptionsHtml(selectedId) {
    return SL.BOTS.map(function (b) {
      return '<option value="' + b.id + '"' + (b.id === selectedId ? ' selected' : '') + '>' + SL.fmt.esc(b.name) + '</option>';
    }).join('');
  }

  function versionOptionsHtml(selected) {
    return ['v1', 'v2', 'v3'].map(function (v) {
      return '<option value="' + v + '"' + (v === selected ? ' selected' : '') + '>' + v + '</option>';
    }).join('');
  }

  SL.hud = {
    countsStripHtml: countsStripHtml, seedHashHtml: seedHashHtml,
    capacityBarHtml: capacityBarHtml, statBarsHtml: statBarsHtml,
    botOptionsHtml: botOptionsHtml, versionOptionsHtml: versionOptionsHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
