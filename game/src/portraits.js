// Procedural bot portraits: one bold SVG emblem per bot, drawn from code.
// Big, flat, readable at thumbnail size; seat colour frames them in the UI.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  var SHAPES = {
    hawk: function (c) {
      return '<path d="M100 22 L138 78 L196 70 L150 118 L162 178 L100 142 L38 178 L50 118 L4 70 L62 78 Z" fill="' + c + '"/>' +
        '<path d="M100 96 L128 138 L100 176 L72 138 Z" fill="#0b1020"/>' +
        '<circle cx="74" cy="88" r="10" fill="#0b1020"/><circle cx="126" cy="88" r="10" fill="#0b1020"/>' +
        '<circle cx="77" cy="85" r="3.5" fill="#fff"/><circle cx="129" cy="85" r="3.5" fill="#fff"/>';
    },
    moth: function (c) {
      return '<ellipse cx="52" cy="82" rx="48" ry="66" fill="' + c + '" transform="rotate(-24 52 82)"/>' +
        '<ellipse cx="148" cy="82" rx="48" ry="66" fill="' + c + '" transform="rotate(24 148 82)"/>' +
        '<ellipse cx="60" cy="150" rx="34" ry="42" fill="' + c + '" opacity="0.65" transform="rotate(20 60 150)"/>' +
        '<ellipse cx="140" cy="150" rx="34" ry="42" fill="' + c + '" opacity="0.65" transform="rotate(-20 140 150)"/>' +
        '<rect x="90" y="52" width="20" height="118" rx="10" fill="#0b1020"/>' +
        '<path d="M94 54 Q64 16 40 22 M106 54 Q136 16 160 22" stroke="' + c + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<circle cx="52" cy="84" r="13" fill="#0b1020" opacity="0.55"/><circle cx="148" cy="84" r="13" fill="#0b1020" opacity="0.55"/>';
    },
    ada: function (c) {
      var teeth = '';
      for (var i = 0; i < 8; i++) {
        var a = (i * Math.PI) / 4;
        teeth += '<rect x="92" y="6" width="16" height="30" rx="4" fill="' + c + '" transform="rotate(' + (i * 45) + ' 100 100)"/>';
      }
      return teeth + '<circle cx="100" cy="100" r="66" fill="' + c + '"/>' +
        '<circle cx="100" cy="100" r="50" fill="#0b1020"/>' +
        '<circle cx="80" cy="92" r="11" fill="' + c + '"/><circle cx="120" cy="92" r="11" fill="' + c + '"/>' +
        '<path d="M72 128 Q100 148 128 128" stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        '<line x1="100" y1="34" x2="100" y2="12" stroke="' + c + '" stroke-width="7"/><circle cx="100" cy="10" r="8" fill="#fff"/>';
    },
    spectre: function (c) {
      return '<path d="M100 14 C150 14 172 58 172 108 L172 186 L146 162 L124 186 L100 162 L76 186 L54 162 L28 186 L28 108 C28 58 50 14 100 14 Z" fill="' + c + '" opacity="0.92"/>' +
        '<ellipse cx="72" cy="92" rx="13" ry="20" fill="#0b1020"/><ellipse cx="128" cy="92" rx="13" ry="20" fill="#0b1020"/>' +
        '<ellipse cx="100" cy="140" rx="12" ry="17" fill="#0b1020"/>' +
        '<circle cx="48" cy="52" r="5" fill="#fff" opacity="0.8"/><circle cx="158" cy="40" r="4" fill="#fff" opacity="0.7"/>';
    },
    vault: function (c) {
      return '<rect x="26" y="26" width="148" height="148" rx="20" fill="' + c + '"/>' +
        '<rect x="44" y="44" width="112" height="112" rx="14" fill="#0b1020"/>' +
        '<circle cx="100" cy="100" r="38" fill="none" stroke="' + c + '" stroke-width="11"/>' +
        '<path d="M100 62 L100 138 M62 100 L138 100 M73 73 L127 127 M127 73 L73 127" stroke="' + c + '" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="100" cy="100" r="12" fill="#fff"/>';
    },
    scope: function (c) {
      return '<circle cx="100" cy="100" r="82" fill="none" stroke="' + c + '" stroke-width="13"/>' +
        '<circle cx="100" cy="100" r="46" fill="none" stroke="' + c + '" stroke-width="8" opacity="0.75"/>' +
        '<path d="M100 2 L100 58 M100 142 L100 198 M2 100 L58 100 M142 100 L198 100" stroke="' + c + '" stroke-width="11" stroke-linecap="round"/>' +
        '<circle cx="100" cy="100" r="15" fill="#ff4757"/><circle cx="100" cy="100" r="6" fill="#fff"/>';
    },
    mirror: function (c) {
      return '<path d="M92 24 L92 176 L26 140 L44 100 L26 60 Z" fill="' + c + '"/>' +
        '<path d="M108 24 L108 176 L174 140 L156 100 L174 60 Z" fill="' + c + '" opacity="0.55"/>' +
        '<rect x="96" y="14" width="8" height="172" rx="4" fill="#fff"/>' +
        '<circle cx="66" cy="84" r="9" fill="#0b1020"/><circle cx="134" cy="84" r="9" fill="#0b1020"/>' +
        '<path d="M52 128 Q66 140 82 128 M118 128 Q134 140 148 128" stroke="#0b1020" stroke-width="7" fill="none" stroke-linecap="round"/>';
    },
    eye: function (c) {
      return '<path d="M6 100 Q100 6 194 100 Q100 194 6 100 Z" fill="#f4f7ff"/>' +
        '<circle cx="100" cy="100" r="47" fill="' + c + '"/>' +
        '<circle cx="100" cy="100" r="24" fill="#0b1020"/>' +
        '<circle cx="88" cy="86" r="9" fill="#fff"/>' +
        '<path d="M40 52 L24 30 M100 34 L100 8 M160 52 L176 30" stroke="' + c + '" stroke-width="9" stroke-linecap="round"/>';
    },
    custom: function (c) {
      return '<rect x="34" y="34" width="132" height="132" rx="18" fill="' + c + '"/>' +
        '<path d="M70 34 L70 14 M100 34 L100 14 M130 34 L130 14 M70 186 L70 166 M100 186 L100 166 M130 186 L130 166" stroke="' + c + '" stroke-width="10" stroke-linecap="round"/>' +
        '<text x="100" y="138" font-size="96" font-weight="900" text-anchor="middle" fill="#0b1020" font-family="Arial, sans-serif">?</text>';
    }
  };

  function portraitSvg(bot, size) {
    var draw = SHAPES[bot.shape] || SHAPES.custom;
    return '<svg class="portrait" width="' + size + '" height="' + size + '" viewBox="0 0 200 200" role="img" aria-label="' +
      SL.fmt.esc(bot.name) + ' portrait">' + draw(bot.color) + '</svg>';
  }

  SL.portraits = { portraitSvg: portraitSvg };
})(typeof window !== 'undefined' ? window : globalThis);
