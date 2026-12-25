// Tiny WebAudio blips for envelope reveals. Off until the user enables it;
// never required, never blocks play.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  var ctx = null, enabled = false;

  function setEnabled(on) {
    enabled = !!on;
    if (enabled && !ctx && typeof window !== 'undefined' && window.AudioContext) {
      try { ctx = new window.AudioContext(); } catch (e) { ctx = null; }
    }
  }
  function blip(freq, dur, type) {
    if (!enabled || !ctx) return;
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }
  SL.audio = {
    setEnabled: setEnabled,
    isEnabled: function () { return enabled; },
    reveal: function () { blip(660, 0.12, 'triangle'); },
    win: function () { blip(880, 0.18, 'triangle'); setTimeout(function () { blip(1174, 0.2, 'triangle'); }, 90); },
    pass: function () { blip(330, 0.12, 'sine'); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
