// Tiny formatting helpers shared by every screen.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function signed(n) { return (n > 0 ? '+' : '') + n; }
  function pct(n, d) { return d ? Math.round((100 * n) / d) + '%' : '—'; }
  function avg(n, d) { return d ? (n / d).toFixed(1) : '0.0'; }
  SL.fmt = { esc: esc, signed: signed, pct: pct, avg: avg };
})(typeof window !== 'undefined' ? window : globalThis);
