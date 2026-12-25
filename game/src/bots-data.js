// The 8 reference bots: identity cards, personalities, version parameters.
// Strategies live in bots-*.js and register by id. Every bot is deterministic
// given the seed and the public history.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};

  function versions(v1, v2, v3, notes) {
    return {
      v1: { label: 'v1', note: notes[0], params: v1 },
      v2: { label: 'v2', note: notes[1], params: v2 },
      v3: { label: 'v3', note: notes[2], params: v3 }
    };
  }

  SL.BOTS = [
    {
      id: 'pennyhawk', name: 'PENNYHAWK', shape: 'hawk', color: '#ffb02e',
      tagline: 'Low-bid volume. Eats everything, thin.',
      blurb: 'Bids a whisker over cost on almost every order and trusts volume to beat margin. Starves its own capacity by order twenty — and does not care.',
      stats: { aggression: 95, patience: 15, adaptation: 30 },
      versions: versions({ margin: 2 }, { margin: 3 }, { margin: 4 },
        ['Margin 2: pure volume', 'Margin 3: league build', 'Margin 4: slightly fed hawk'])
    },
    {
      id: 'margin-moth', name: 'MARGIN MOTH', shape: 'moth', color: '#c792ff',
      tagline: 'Only fat margins. Drawn to the ceiling.',
      blurb: 'Bids just under the ceiling and only when the margin is fat. Loses most auctions, wins feasts. Capacity lasts all leg.',
      stats: { aggression: 25, patience: 90, adaptation: 20 },
      versions: versions({ minMargin: 6, shade: 0 }, { minMargin: 7, shade: 1 }, { minMargin: 9, shade: 1 },
        ['Takes margin 6+', 'Margin 7+, shades 1', 'Only margin 9+ feasts'])
    },
    {
      id: 'adaptive-ada', name: 'ADAPTIVE ADA', shape: 'ada', color: '#2ee6c8',
      tagline: 'Reads your history, bids one under it.',
      blurb: 'Tracks the rival\u2019s revealed margins and shades just below their average. The longer the leg, the better her read.',
      stats: { aggression: 65, patience: 55, adaptation: 95 },
      versions: versions({ shade: 0, floor: 2 }, { shade: 1, floor: 2 }, { shade: 2, floor: 1 },
        ['Matches rival average', 'One under rival average', 'Two under, floor 1'])
    },
    {
      id: 'seeded-spectre', name: 'SEEDED SPECTRE', shape: 'spectre', color: '#8fd0ff',
      tagline: 'Pseudo-random, but replayable to the digit.',
      blurb: 'Every bid is drawn from a stream seeded by the duel seed, bot, leg and order. Chaotic to face, identical on replay.',
      stats: { aggression: 55, patience: 45, adaptation: 10 },
      versions: versions({ passRate: 0.1 }, { passRate: 0.2 }, { passRate: 0.35 },
        ['Passes 10% of orders', 'Passes 20%', 'Passes 35%, ghostlier'])
    },
    {
      id: 'hoarder', name: 'HOARDER', shape: 'vault', color: '#ffd94d',
      tagline: 'Sits on 24 units until the endgame.',
      blurb: 'Passes the early orders almost on principle, then spends its untouched capacity when rivals are running on fumes.',
      stats: { aggression: 35, patience: 98, adaptation: 40 },
      versions: versions({ wakeAt: 15 }, { wakeAt: 12 }, { wakeAt: 9 },
        ['Wakes at order 15', 'Wakes at order 12', 'Wakes at order 9'])
    },
    {
      id: 'sniper', name: 'SNIPER', shape: 'scope', color: '#ff6b81',
      tagline: 'Only big orders. One clean shot.',
      blurb: 'Ignores small fry. When a size-4 or size-5 order lands with headroom, it bids lean and takes the whole thing.',
      stats: { aggression: 60, patience: 80, adaptation: 25 },
      versions: versions({ minSize: 4, margin: 2 }, { minSize: 3, margin: 3 }, { minSize: 3, margin: 4 },
        ['Size 4+, margin 2', 'Size 3+, margin 3', 'Size 3+, margin 4'])
    },
    {
      id: 'copycat', name: 'COPYCAT', shape: 'mirror', color: '#7dff8a',
      tagline: 'Your last bid, minus one.',
      blurb: 'Mirrors the rival\u2019s previous margin and shaves a point off it. Devastating against predictable bots, lost against ghosts.',
      stats: { aggression: 70, patience: 40, adaptation: 85 },
      versions: versions({ shave: 0 }, { shave: 1 }, { shave: 2 },
        ['Exact copy', 'Copy minus 1', 'Copy minus 2'])
    },
    {
      id: 'oracle-ev', name: 'ORACLE-EV', shape: 'eye', color: '#4dc3ff',
      tagline: 'Expected value, priced per unit of capacity.',
      blurb: 'Models the rival margin distribution, prices its own capacity, and picks the margin with the best expected value. Passes when the maths says pass.',
      stats: { aggression: 58, patience: 62, adaptation: 78 },
      versions: versions({ capacityPrice: 0.4 }, { capacityPrice: 0.8 }, { capacityPrice: 1.4 },
        ['Cheap capacity', 'Priced capacity', 'Dear capacity'])
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
