// Short duel-log hash: two FNV variants over canonical JSON -> 12 hex chars.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function canonical(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
    var keys = Object.keys(value).sort();
    return '{' + keys.map(function (k) { return JSON.stringify(k) + ':' + canonical(value[k]); }).join(',') + '}';
  }

  function fnv(str, offset, prime, xorFirst) {
    var h = offset;
    for (var i = 0; i < str.length; i++) {
      if (xorFirst) { h ^= str.charCodeAt(i); h = Math.imul(h, prime); }
      else { h = Math.imul(h, prime); h ^= str.charCodeAt(i); }
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  // 12-char fingerprint of any JSON-able value. Same input -> same hash, always.
  function hashOf(value) {
    var s = canonical(value);
    var a = fnv(s, 0x811c9dc5, 0x01000193, true);   // FNV-1a
    var b = fnv(s, 0x9e3779b1, 0x85ebca6b, false);  // FNV-1, different basis
    return (a + b.slice(0, 4)).toUpperCase();
  }

  SL.hash = { canonical: canonical, hashOf: hashOf };
})(typeof window !== 'undefined' ? window : globalThis);
