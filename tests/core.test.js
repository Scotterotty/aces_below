// Checks of the game rules. Run with: node tests/core.test.js
// The rules live in the <script id="core"> block of the game page, so this reads them from there.
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'index.html'), 'utf8');
const src = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const mod = { exports: {} };
new Function('module', src)(mod);
const C = mod.exports;

// Cards are numbered 0 to 51: rank = n % 13 (0 is a two, 12 is an ace), suit = floor(n / 13). 52 is a wild card.
const card = (rank, suit) => '23456789TJQKA'.indexOf(rank) + 13 * 'shdc'.indexOf(suit);
const hand = text => text.split(' ').map(t => (t === 'W' ? 52 : card(t[0], t[1])));
const rank = name => C.HANDS.indexOf(name);

const cases = [
  ['2s 5h 9d Jc Ks', 'High Card'],
  ['2s 2h 9d Jc Ks', 'One Pair'],
  ['2s 2h 9d 9c Ks', 'Two Pair'],
  ['2s 2h 2d 9c Ks', 'Three of a Kind'],
  ['5s 6h 7d 8c 9s', 'Straight'],
  ['As 2h 3d 4c 5s', 'Straight'],
  ['Ts Jh Qd Kc As', 'Straight'],
  ['Qs Kh Ad 2c 3s', 'High Card'],
  ['2s 5s 9s Js Ks', 'Flush'],
  ['2s 2h 2d 9c 9s', 'Full House'],
  ['2s 2h 2d 2c 9s', 'Four of a Kind'],
  ['5s 6s 7s 8s 9s', 'Straight Flush'],
  ['Ts Js Qs Ks As', 'Royal Flush'],
  ['2s 5h 9d Jc W', 'One Pair'],
  ['2s 2h 9d Jc W', 'Three of a Kind'],
  ['2s 2h 9d 9c W', 'Full House'],
  ['2s 2h 2d 9c W', 'Four of a Kind'],
  ['2s 2h 2d 2c W', 'Five of a Kind'],
  ['5s 6h 8d 9c W', 'Straight'],
  ['2s 5s 9s Js W', 'Flush'],
  ['5s 6s 8s 9s W', 'Straight Flush'],
  ['Ts Js Qs As W', 'Royal Flush'],
  ['2s 2h Jc W W', 'Four of a Kind'],
];
for (const [text, want] of cases) {
  assert.strictEqual(C.evalHand(hand(text)), rank(want), text + ' should be ' + want);
}

// A new board has nine cards in the middle and eight lines that can be finished.
const side = () => C.mkSide({ purse: 60, cap: 60, ai: 2 });
const fresh = C.newBattle(side(), side(), 0, 'run');
assert.strictEqual(fresh.board.filter(c => c !== null).length, 9);
assert.strictEqual(C.playable(fresh.board).length, 8);
assert.strictEqual(fresh.sides[0].hand.length, 4);
assert.strictEqual(fresh.sides[1].hand.length, 4);

// Shields take coins off a hit, and a ward halves what is left.
const attacker = C.mkSide({ t: [0, 4, 6, 8, 10, 12, 16, 22, 32, 40, 50] });
const shielded = C.mkSide({ sh: { flat: 1, low: 2, high: 3, reflect: 0 } });
assert.strictEqual(C.dmgOf(attacker, shielded, 0), 0);
assert.strictEqual(C.dmgOf(attacker, shielded, 1), 1);
assert.strictEqual(C.dmgOf(attacker, shielded, 3), 7);
assert.strictEqual(C.dmgOf(attacker, shielded, 5), 8);
shielded.ward = true;
assert.strictEqual(C.dmgOf(attacker, shielded, 5), 4);

// Every monster can be fought to a finish without a card appearing twice.
function playOut(a, b) {
  const bt = C.newBattle(a, b, 0, 'run');
  C.beginTurn(bt);
  for (let turns = 0; !bt.over && turns < 600; turns++) {
    const si = bt.turn;
    const wild = C.aiJoker(bt, si);
    if (wild >= 0) C.useJoker(bt, si, wild);
    const scroll = C.aiSpell(bt, si);
    if (scroll) C.castSpell(bt, si, scroll);
    if (bt.over) break;
    const move = C.aiMove(bt, si);
    assert.ok(move, 'there is always a line to finish');
    const seen = [...bt.board.filter(c => c !== null), ...bt.sides[0].hand, ...bt.sides[1].hand, ...bt.deck, ...bt.discard].filter(c => c < 52);
    assert.strictEqual(new Set(seen).size, seen.length, 'no card appears twice');
    C.strike(bt, si, move.li, move.p);
    if (bt.over) break;
    C.endTurn(bt);
    for (let guard = 0; guard < 4 && !bt.over; guard++) {
      const t = C.beginTurn(bt);
      if (bt.over || !t.skip) break;
      C.skipTurn(bt);
    }
  }
  assert.ok(bt.over, 'the fight ends');
  return bt;
}
for (const id of Object.keys(C.MONSTERS)) {
  for (const variant of [undefined, 'fierce', 'gilded']) {
    const player = C.playerSide({ cap: 150, weapon: 'kingmaker', shield: 'tower', scrolls: ['mend', 'fresh'] });
    player.human = false;
    playOut(player, C.monsterSide(id, variant));
  }
}
for (let k = 0; k < C.KITS.length; k++) {
  const a = C.kitSide(k, 0, 120), b = C.kitSide((k + 1) % C.KITS.length, 1, 120);
  a.human = b.human = false;
  playOut(a, b);
}

// Every weapon lists damage for all eleven hands, and a high card never hurts.
for (const w of Object.values(C.WEAPONS)) {
  assert.strictEqual(w.t.length, 11, w.n);
  assert.strictEqual(w.t[0], 0, w.n);
}

console.log('All rule checks passed.');
