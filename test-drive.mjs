// SEALED LEDGER test drive: rules fidelity, determinism, league math,
// comparison, export/import roundtrip, bot interface, counts, offline purity.
// Run: node test-drive.mjs   (exit 1 on any failure)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const CORE = ['rng', 'hash', 'orders', 'rules', 'format', 'bots-core', 'bots-data',
  'bots-aggressive', 'bots-patient', 'bots-adaptive', 'bots-clever',
  'duel', 'league', 'compare', 'export', 'intent', 'sandbox'];
for (const f of CORE) {
  // Classic scripts attach to globalThis.SL, exactly as in the browser.
  eval(readFileSync(join(here, 'game/src', f + '.js'), 'utf8'));
}
const SL = globalThis.SL;

let passed = 0, failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
function eq(name, a, b) { check(name, a === b, `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`); }

console.log('== counts: 8 bots / 30 orders / 56 league duels / 2 legs ==');
eq('8 reference bots', SL.BOTS.length, 8);
eq('30 orders per duel', SL.orders.ORDER_COUNT, 30);
eq('start capacity 24', SL.orders.START_CAPACITY, 24);
eq('cost 3 per unit', SL.orders.COST_PER_UNIT, 3);
const league = SL.league.runLeague('league');
eq('56 league duels', league.duels.length, 56);
check('every ordered pair exactly once',
  new Set(league.duels.map(d => d.botP + '>' + d.botQ)).size === 56);

console.log('== order generation ==');
for (const seed of ['1', '42', 'hello', 'league-x']) {
  const orders = SL.orders.generateOrders(seed);
  eq(`seed ${seed}: 30 orders`, orders.length, 30);
  check(`seed ${seed}: sizes 1-5, ceilings 8-28, cost=3*size`,
    orders.every(o => o.size >= 1 && o.size <= 5 && o.ceiling >= 8 && o.ceiling <= 28 && o.cost === 3 * o.size));
}
check('same seed -> same orders',
  JSON.stringify(SL.orders.generateOrders('42')) === JSON.stringify(SL.orders.generateOrders('42')));
check('different seed -> different orders',
  JSON.stringify(SL.orders.generateOrders('42')) !== JSON.stringify(SL.orders.generateOrders('43')));

console.log('== bid validity edges ==');
const order = { index: 0, size: 3, ceiling: 20, cost: 9 };
eq('bid == cost invalid', SL.rules.validateBid(9, order, 24).reason, 'at-or-below-cost');
eq('bid below cost invalid', SL.rules.validateBid(5, order, 24).reason, 'at-or-below-cost');
eq('bid == cost+1 valid', SL.rules.validateBid(10, order, 24).valid, true);
eq('bid == ceiling valid', SL.rules.validateBid(20, order, 24).valid, true);
eq('bid above ceiling invalid', SL.rules.validateBid(21, order, 24).reason, 'above-ceiling');
eq('capacity == size valid', SL.rules.validateBid(12, order, 3).valid, true);
eq('capacity < size invalid', SL.rules.validateBid(12, order, 2).reason, 'insufficient-capacity');
eq('non-integer invalid', SL.rules.validateBid(12.5, order, 24).reason, 'not-an-integer');
eq('string bid invalid', SL.rules.validateBid('12', order, 24).reason, 'not-an-integer');
eq('null is a pass', SL.rules.validateBid(null, order, 24).reason, 'pass');

console.log('== winner resolution + tie priority ==');
eq('tie seat leg 1 is A', SL.rules.tieSeatForLeg(1), 'A');
eq('tie seat leg 2 is B', SL.rules.tieSeatForLeg(2), 'B');
let r = SL.rules.resolveOrder(order, 12, 12, 24, 24, 1);
eq('leg 1 tie -> seat A', r.winner, 'A'); eq('leg 1 tie how', r.how, 'tie-priority');
r = SL.rules.resolveOrder(order, 12, 12, 24, 24, 2);
eq('leg 2 tie -> seat B', r.winner, 'B'); eq('leg 2 tie how', r.how, 'tie-priority');
r = SL.rules.resolveOrder(order, 15, 11, 24, 24, 1);
eq('lowest valid wins', r.winner, 'B'); eq('profit = bid - cost', r.profit, 2);
r = SL.rules.resolveOrder(order, null, null, 24, 24, 1);
eq('both pass -> unfilled', r.winner, null); eq('unfilled profit 0', r.profit, 0);
r = SL.rules.resolveOrder(order, 9, 18, 24, 24, 1);
eq('invalid low bid cannot win', r.winner, 'B'); eq('only-valid how', r.how, 'only-valid');
r = SL.rules.resolveOrder(order, 10, 25, 24, 24, 2);
eq('above-ceiling cannot win', r.winner, 'A');

console.log('== duel structure: seat swap, same sequence, capacity reset ==');
const ada = SL.botCore.getBot('adaptive-ada'), hawk = SL.botCore.getBot('pennyhawk');
const log = SL.duel.runDuel('42', ada, hawk);
eq('2 legs', log.legs.length, 2);
eq('leg 1 seats P=A Q=B', log.legs[0].seatA + log.legs[0].seatB, 'adaptive-ada' + 'pennyhawk');
eq('leg 2 seats swapped', log.legs[1].seatA + log.legs[1].seatB, 'pennyhawk' + 'adaptive-ada');
check('same order sequence both legs',
  log.legs[0].entries.every((e, i) => e.size === log.legs[1].entries[i].size && e.ceiling === log.legs[1].entries[i].ceiling));
check('capacity starts at 24 each leg',
  log.legs.every(l => l.entries[0].capBeforeA === 24 && l.entries[0].capBeforeB === 24));
check('capacity never negative, winner spends exactly size',
  log.legs.every(l => l.entries.every(e =>
    e.capA >= 0 && e.capB >= 0 &&
    (e.winner === 'A' ? e.capBeforeA - e.capA === e.size && e.capB === e.capBeforeB
      : e.winner === 'B' ? e.capBeforeB - e.capB === e.size && e.capA === e.capBeforeA
      : e.capA === e.capBeforeA && e.capB === e.capBeforeB))));
check('scores accumulate profit only',
  log.legs.every(l => l.entries.every((e, i) => {
    const prevA = i === 0 ? 0 : l.entries[i - 1].scoreA;
    const prevB = i === 0 ? 0 : l.entries[i - 1].scoreB;
    return e.scoreA === prevA + (e.winner === 'A' ? e.profit : 0) &&
           e.scoreB === prevB + (e.winner === 'B' ? e.profit : 0);
  })));
eq('totalP = leg1 A + leg2 B', log.totalP, log.legs[0].scoreA + log.legs[1].scoreB);
eq('totalQ = leg1 B + leg2 A', log.totalQ, log.legs[0].scoreB + log.legs[1].scoreA);
check('winner matches totals',
  log.winner === (log.totalP > log.totalQ ? 'P' : log.totalQ > log.totalP ? 'Q' : 'draw'));

console.log('== determinism: same seed + bots = same log + hash (100 seeds) ==');
let deterministic = true, hashes = new Set();
for (let i = 0; i < 100; i++) {
  const a = SL.duel.runDuel('seed-' + i, SL.botCore.getBot('seeded-spectre'), SL.botCore.getBot('oracle-ev'));
  const b = SL.duel.runDuel('seed-' + i, SL.botCore.getBot('seeded-spectre'), SL.botCore.getBot('oracle-ev'));
  if (a.hash !== b.hash || JSON.stringify(a) !== JSON.stringify(b)) deterministic = false;
  hashes.add(a.hash);
}
check('100 seeds replay identically', deterministic);
check('hashes differ across seeds', hashes.size > 95, 'unique=' + hashes.size);
check('hash is 12 hex chars', /^[0-9A-F]{12}$/.test(log.hash), log.hash);
for (const bot of SL.BOTS) {
  const l1 = SL.duel.runDuel('mirror', SL.botCore.getBot(bot.id), SL.botCore.getBot(bot.id));
  const l2 = SL.duel.runDuel('mirror', SL.botCore.getBot(bot.id), SL.botCore.getBot(bot.id));
  check(bot.id + ' self-duel deterministic', l1.hash === l2.hash);
  check(bot.id + ' has v1/v2/v3 versions',
    ['v1', 'v2', 'v3'].every(v => bot.versions[v] && bot.versions[v].params));
}

console.log('== league points math ==');
check('each bot played 14', league.rows.every(r => r.played === 14));
check('W+D+L = played', league.rows.every(r => r.won + r.drawn + r.lost === r.played));
check('points = 3W + D', league.rows.every(r => r.points === 3 * r.won + r.drawn));
check('rows sorted by points', league.rows.every((r, i) => i === 0 || league.rows[i - 1].points >= r.points));
check('avg score = scoreFor / played',
  league.rows.every(r => Math.abs(r.avgScore - r.scoreFor / r.played) < 1e-9));
const league2 = SL.league.runLeague('league');
check('league deterministic', JSON.stringify(league.rows) === JSON.stringify(league2.rows));

console.log('== version comparison ==');
const cmp = SL.compare.compareBuilds(SL.botCore.getBot('adaptive-ada', 'v1'), SL.botCore.getBot('adaptive-ada', 'v3'));
eq('3 opponents', cmp.perOpponent.length, 3);
check('diff = scoreY - scoreX per opponent',
  cmp.perOpponent.every(o => o.diff === o.scoreY - o.scoreX));
eq('total diff sums opponents', cmp.totalDiff, cmp.perOpponent.reduce((s, o) => s + o.diff, 0));
check('changed orders listed with real differences',
  cmp.changed.length > 0 && cmp.changed.every(ch => ch.bidX !== ch.bidY || ch.wonX !== ch.wonY || ch.profitX !== ch.profitY));
const cmpSame = SL.compare.compareBuilds(SL.botCore.getBot('sniper', 'v2'), SL.botCore.getBot('sniper', 'v2'));
eq('identical builds: zero diff', cmpSame.totalDiff, 0);
eq('identical builds: no changed orders', cmpSame.changed.length, 0);

console.log('== export / import roundtrip + tamper detection ==');
const json = SL.exportLog.exportJson(log);
const back = SL.exportLog.importJson(json);
check('roundtrip ok', back.ok, back.why);
eq('roundtrip hash preserved', back.log && back.log.hash, log.hash);
check('roundtrip log identical', JSON.stringify(back.log) === JSON.stringify(log));
const tampered = JSON.parse(json);
tampered.legs[0].entries[3].bidA = 999;
check('tampered bid fails hash', !SL.exportLog.importJson(JSON.stringify(tampered)).ok);
check('garbage JSON refused', !SL.exportLog.importJson('not json').ok);
check('wrong format refused', !SL.exportLog.importJson('{"format":"other"}').ok);

console.log('== bot interface + sandbox ==');
const compiled = SL.sandbox.compileBot(SL.sandbox.EXAMPLE_BOT);
check('example bot compiles + validates', compiled.ok, compiled.why);
const customId = SL.sandbox.registerCustomBot('TEST BOT', compiled.fn);
const customLog = SL.duel.runDuel('42', SL.botCore.getBot(customId), hawk);
check('custom bot plays a full duel', customLog.legs.every(l => l.entries.length === 30));
eq('league stays 56 duels after custom bot registers', SL.league.runLeague('league').duels.length, 56);
check('broken code refused', !SL.sandbox.compileBot('function bid(state) {').ok);
check('non-integer return refused', !SL.sandbox.compileBot('function bid(state) { return 1.5; }').ok);
check('missing bid refused', !SL.sandbox.compileBot('var x = 1;').ok);
const crashBot = { id: 'crasher', version: 'v2', bid() { throw new Error('boom'); } };
const crashLog = SL.duel.runDuel('42', crashBot, hawk);
check('crashing bot passes, duel completes', crashLog.legs[0].entries.every(e => e.bidA === null));

console.log('== intent telegraph ==');
const hist = SL.intent.historyForSeat(log, 1, 'A', 10);
eq('history length', hist.length, 10);
check('telegraph mentions bot', SL.intent.telegraph('ADAPTIVE ADA', hist).includes('ADAPTIVE ADA'));

console.log('== offline purity + file inventory ==');
const gameFiles = [];
(function walk(dir, rel) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name), r = rel ? rel + '/' + name : name;
    if (statSync(p).isDirectory()) walk(p, r); else gameFiles.push(r);
  }
})(join(here, 'game'), '');
const srcFiles = gameFiles.filter(f => f.startsWith('src/') && f.endsWith('.js'));
check('30+ single-job source files', srcFiles.length >= 30, 'count=' + srcFiles.length);
let external = [], chinese = [];
for (const f of gameFiles) {
  const text = readFileSync(join(here, 'game', f), 'utf8');
  if (/https?:\/\//.test(text) || /src\s*=\s*["']\/\//.test(text) || /@import/.test(text)) external.push(f);
  if (/[\u4e00-\u9fff]/.test(text)) chinese.push(f);
}
check('no external URLs / imports in game/', external.length === 0, external.join(','));
check('no Chinese text in game/', chinese.length === 0, chinese.join(','));
const index = readFileSync(join(here, 'game/index.html'), 'utf8');
check('index loads classic scripts only (file:// safe)',
  !index.includes('type="module"') && index.includes('./src/main.js'));
check('all 5 screens present',
  ['arena', 'replay', 'leaderboard', 'compare', 'developer'].every(s => index.includes('screen-' + s)));
check('counts strip text in hud', readFileSync(join(here, 'game/src/hud.js'), 'utf8').includes('56'));

console.log('== screenshots: exactly 4, each <= 262144 bytes ==');
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter(f => !f.startsWith('.')).sort() : [];
eq('exactly 4 screenshots', shots.length, 4);
eq('screenshot names', shots.join(','), '1-live.jpg,2-replay.jpg,3-leaderboard.jpg,4-compare.jpg');
for (const s of shots) {
  const bytes = statSync(join(shotsDir, s)).size;
  check(s + ' <= 262144B (' + bytes + ')', bytes <= 262144 && bytes > 4000);
  const head = readFileSync(join(shotsDir, s)).subarray(0, 3);
  check(s + ' is JPEG', head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff);
}

console.log('== repo contract files ==');
const owner = JSON.parse(readFileSync(join(here, 'owner.json'), 'utf8'));
eq('owner.json wallet', owner.wallet, 'FPdq3g8rnXdteUc6PkjxLf8GjxPb2Y4Ad4SjJzfQ9wrh');
const owner2 = JSON.parse(readFileSync(join(here, '.makefun/owner.json'), 'utf8'));
eq('.makefun/owner.json wallet', owner2.wallet, owner.wallet);
const mainTs = readFileSync(join(here, 'main.ts'), 'utf8');
check('main.ts output = MAKEFUN_OUTPUT_DIR || cwd/output',
  mainTs.includes("process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), 'output')"));
check('LICENSE is MIT', readFileSync(join(here, 'LICENSE'), 'utf8').includes('MIT License'));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
