// Replay timeline: a physical rail of 30 order stamps per leg. Each stamp
// shows who took the order; the current stamp is raised and ringed.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function stampClass(entry, state) {
    var cls = 'stamp';
    if (state === 'future') cls += ' future';
    else if (entry.winner === 'A') cls += ' won-a';
    else if (entry.winner === 'B') cls += ' won-b';
    else cls += ' unfilled';
    if (state === 'current') cls += ' current';
    return cls;
  }

  // legEntries: 30 entries; currentIndex: -1..29 within the leg;
  // revealedUpTo: stamps before this are settled. dataAttrs for click wiring.
  function railHtml(legEntries, leg, currentIndex, revealedUpTo, clickable) {
    var stamps = legEntries.map(function (e, i) {
      var state = i === currentIndex ? 'current' : i < revealedUpTo ? 'past' : 'future';
      var mark = state === 'future' ? '·' : e.winner === 'A' ? 'A' : e.winner === 'B' ? 'B' : '—';
      var title = 'Order ' + (i + 1) + ': size ' + e.size + ', ceiling ' + e.ceiling +
        (state === 'future' ? '' : ', bids ' + (e.bidA === null ? 'pass' : e.bidA) + ' vs ' + (e.bidB === null ? 'pass' : e.bidB));
      return '<button type="button" class="' + stampClass(e, state) + '" title="' + SL.fmt.esc(title) + '"' +
        (clickable ? ' data-leg="' + leg + '" data-index="' + i + '"' : ' disabled') + '>' +
        '<span class="stamp-n">' + (i + 1) + '</span><span class="stamp-m">' + mark + '</span></button>';
    }).join('');
    return '<div class="rail"><div class="rail-label">LEG ' + leg + '</div><div class="rail-stamps">' + stamps + '</div></div>';
  }

  SL.timeline = { railHtml: railHtml };
})(typeof window !== 'undefined' ? window : globalThis);
