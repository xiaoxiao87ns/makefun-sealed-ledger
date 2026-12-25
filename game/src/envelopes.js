// The sealed envelope: the arena's central object. Sealed -> opened to a
// giant bid number (or PASS), winner stamped. Pure HTML string builder.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function envelopeHtml(opts) {
    // opts: { side:'teal'|'coral', name, bid, revealed, winner, valid, reason }
    var cls = 'envelope ' + opts.side + (opts.revealed ? ' open' : ' sealed') + (opts.winner ? ' winner' : '');
    var inner;
    if (!opts.revealed) {
      inner = '<div class="env-seal">SEALED</div><div class="env-q">?</div>';
    } else if (opts.bid === null || opts.bid === undefined) {
      inner = '<div class="env-bid pass">PASS</div><div class="env-sub">keeps its capacity</div>';
    } else {
      inner = '<div class="env-bid">' + opts.bid + '</div>' +
        '<div class="env-sub">' + (opts.valid ? 'points bid' : SL.fmt.esc(SL.rules.REASON_TEXT[opts.reason] || 'invalid')) + '</div>';
    }
    var stamp = opts.revealed && opts.winner ? '<div class="env-stamp">WINS ORDER</div>' : '';
    return '<div class="' + cls + '"><div class="env-flap"></div>' + inner + stamp +
      '<div class="env-name">' + SL.fmt.esc(opts.name) + '</div></div>';
  }

  SL.envelopes = { envelopeHtml: envelopeHtml };
})(typeof window !== 'undefined' ? window : globalThis);
