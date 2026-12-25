// DEVELOPER: bot interface docs, paste-your-bot sandbox, and duel-log
// JSON export/import with hash verification.
(function (g) {
  'use strict';
  var SL = g.SL = g.SL || {};
  if (typeof document === 'undefined') return;
  var esc = SL.fmt.esc;
  var status = '';

  var INTERFACE_DOC = [
    'function bid(state) -> integer bid, or null to pass',
    '',
    'state.seed             duel seed (string)',
    'state.leg              1 or 2 (seats swap in leg 2)',
    'state.orderIndex       0..29 within the leg',
    'state.ordersRemaining  orders left including this one',
    'state.order            { size 1-5, ceiling 8-28, cost = 3*size }',
    'state.seat             "A" or "B" (your seat this leg)',
    'state.tieSeat          seat that wins ties this leg (A in leg 1, B in leg 2)',
    'state.ownCapacity      your units left (starts each leg at 24)',
    'state.rivalCapacity    rival units left',
    'state.ownScore         your profit so far this leg',
    'state.rivalScore       rival profit so far this leg',
    'state.history          public past orders this leg:',
    '                       [{ index, size, ceiling, cost, ownBid, rivalBid,',
    '                          winner: "own"|"rival"|null, ownProfit, rivalProfit }]',
    'state.rand()           seeded random in [0,1) — use this, not Math.random(),',
    '                       so your bot replays identically from the seed',
    '',
    'A bid is valid iff: integer, bid > cost, bid <= ceiling,',
    'ownCapacity >= order.size. Lowest valid bid wins the order,',
    'spends size capacity, earns bid - cost. Invalid bids and passes',
    'simply do not win. A bot that throws passes that order.'
  ].join('\n');

  function currentArenaLog() {
    var a = SL.app.arena;
    if (!a.log) a.log = SL.duel.runDuel(a.seed, SL.botCore.getBot(a.botP), SL.botCore.getBot(a.botQ));
    return a.log;
  }

  function render() {
    var log = currentArenaLog();
    document.getElementById('screen-developer').innerHTML =
      '<div class="dev-grid">' +
        '<section class="dev-card"><h3>BOT INTERFACE</h3>' +
          '<p>Every reference bot is one pure function of visible state. Write yours the same way and it can enter the arena, the league and replays.</p>' +
          '<pre class="code">' + esc(INTERFACE_DOC) + '</pre>' +
          '<h3>EXAMPLE BOT</h3><pre class="code">' + esc(SL.sandbox.EXAMPLE_BOT) + '</pre>' +
        '</section>' +
        '<section class="dev-card"><h3>PASTE YOUR BOT</h3>' +
          '<label class="dev-label">BOT NAME <input id="dev-bot-name" value="MY BOT" maxlength="24"></label>' +
          '<textarea id="dev-bot-code" class="code-input" rows="12" spellcheck="false">' + esc(SL.sandbox.EXAMPLE_BOT) + '</textarea>' +
          '<div class="dev-actions"><button id="dev-validate" class="btn">VALIDATE</button>' +
          '<button id="dev-run" class="btn primary">RUN IT IN THE ARENA</button></div>' +
          '<div id="dev-status" class="dev-status">' + esc(status) + '</div>' +
          '<h3>DUEL LOG EXPORT / IMPORT</h3>' +
          '<p>Current arena duel: seed <b>' + esc(log.seed) + '</b> · hash <b class="hash">' + log.hash + '</b>. ' +
          'Export the full JSON log, or import one — the hash is verified before it loads into Replay.</p>' +
          '<div class="dev-actions"><button id="dev-export" class="btn primary">DOWNLOAD LOG JSON</button>' +
          '<button id="dev-copy" class="btn">COPY TO BOX</button>' +
          '<label class="btn file-btn">IMPORT FILE<input type="file" id="dev-file" accept=".json,application/json" hidden></label></div>' +
          '<textarea id="dev-log-box" class="code-input" rows="8" spellcheck="false" placeholder="Paste a duel log JSON here, then verify + load it into Replay."></textarea>' +
          '<div class="dev-actions"><button id="dev-import" class="btn primary">VERIFY + LOAD INTO REPLAY</button></div>' +
          '<div id="dev-import-status" class="dev-status"></div>' +
        '</section>' +
      '</div>';
    bind();
  }

  function setStatus(msg, ok) {
    status = msg;
    var el = document.getElementById('dev-status');
    if (el) { el.textContent = msg; el.className = 'dev-status ' + (ok ? 'ok' : 'bad'); }
  }
  function setImportStatus(msg, ok) {
    var el = document.getElementById('dev-import-status');
    if (el) { el.textContent = msg; el.className = 'dev-status ' + (ok ? 'ok' : 'bad'); }
  }

  function compileFromBox() {
    return SL.sandbox.compileBot(document.getElementById('dev-bot-code').value);
  }

  function importText(text) {
    var result = SL.exportLog.importJson(text);
    if (!result.ok) { setImportStatus('Import refused: ' + result.why, false); return; }
    SL.app.replay.log = result.log;
    SL.app.replay.seed = result.log.seed;
    SL.app.replay.botP = result.log.botP;
    SL.app.replay.botQ = result.log.botQ;
    SL.app.replay.step = 0;
    SL.app.replay.imported = true;
    setImportStatus('Verified: ' + result.why + '. Loading into Replay…', true);
    setTimeout(function () { SL.main.showScreen('replay'); }, 450);
  }

  function bind() {
    document.getElementById('dev-validate').addEventListener('click', function () {
      var r = compileFromBox();
      setStatus(r.why, r.ok);
    });
    document.getElementById('dev-run').addEventListener('click', function () {
      var r = compileFromBox();
      if (!r.ok) { setStatus(r.why, false); return; }
      var name = document.getElementById('dev-bot-name').value.trim() || 'MY BOT';
      var id = SL.sandbox.registerCustomBot(name, r.fn);
      SL.app.customBotName = name;
      SL.app.arena.botP = id;
      SL.app.arena.log = null;
      SL.app.arena.step = 0; SL.app.arena.revealed = false;
      setStatus(r.why + ' — entering the arena as BOT P.', true);
      setTimeout(function () { SL.main.showScreen('arena'); }, 350);
    });
    document.getElementById('dev-export').addEventListener('click', function () {
      var log = currentArenaLog();
      var blob = new Blob([SL.exportLog.exportJson(log)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'sealed-ledger-' + log.seed + '-' + log.hash + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    document.getElementById('dev-copy').addEventListener('click', function () {
      document.getElementById('dev-log-box').value = SL.exportLog.exportJson(currentArenaLog());
      setImportStatus('Current arena log copied into the box. Verify + load to check its hash.', true);
    });
    document.getElementById('dev-import').addEventListener('click', function () {
      importText(document.getElementById('dev-log-box').value);
    });
    document.getElementById('dev-file').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () { importText(String(reader.result)); };
      reader.readAsText(file);
    });
  }

  SL.screens = SL.screens || {};
  SL.screens.developer = { render: render };
})(typeof window !== 'undefined' ? window : globalThis);
