'use strict';
/* Screenshot states (?shot=cover|map|reward|boss): rich mid/late-run
   moments built with the real run/combat code, then dressed with the
   floaters and banners a real turn would have produced. */
function dressRunForShot() {
  newRun('ember-ledger-7');
  G.maxHp = 84; G.hp = 57; G.gold = 187;
  ['brass-bellows', 'ashen-abacus', 'moth-lantern-relic', 'phoenix-quill', 'iron-stamp']
    .forEach(function (id) { G.relics.push(id); });
  G.potions = [makePotionInstance('fire-tonic'), makePotionInstance('ash-draught'),
               makePotionInstance('smoke-bomb')];
  ['feed-the-furnace', 'ledger-strike', 'chimney-sweep', 'ash-avalanche', 'moth-swarm',
   'smoke-signal', 'iron-ledger', 'debt-collector', 'ember-waltz', 'white-heat']
    .forEach(function (id) { G.deck.push(makeCardInstance(id)); });
  G.deck[11].up = true;
  G.kills = 14; G.cardsBurntRun = 11;
}
function shotCover() {
  dressRunForShot();
  G.floor = 9;
  startCombat('elite');
  const c = G.combat;
  c.foes = [makeFoeInstance('furnace-knight'), makeFoeInstance('moth-matron')];
  c.foes[0].hp = 41; c.foes[0].smoke = 5; c.foes[0].vuln = 2; c.foes[0].moveIdx = 0;
  c.foes[1].hp = 48; c.foes[1].smoke = 3; c.foes[1].block = 10; c.foes[1].moveIdx = 0;
  c.hand = [makeCardInstance('kindle'), makeCardInstance('paper-offering'),
            makeCardInstance('ledger-strike', true), makeCardInstance('ash-avalanche'),
            makeCardInstance('funeral-bell'), makeCardInstance('moth-swarm')];
  c.draw = G.deck.slice(0, 9);
  c.discard = G.deck.slice(9, 15);
  c.burnt = [makeCardInstance('coal-shovel'), makeCardInstance('ash-ward'),
             makeCardInstance('cinder-lash'), makeCardInstance('clinker')];
  c.energy = 3; c.heat = 7; c.block = 14; c.str = 2; c.turn = 4; c.cardsThisTurn = 3;
  c.selected = 2;
  G.log = ['Played Paper Offering — Burnt it, drew 2, +1 Energy.',
           'Cinder Lash hits Furnace Knight for 18 (Vulnerable!).',
           'Smoke ticks: Knight -5, Matron -3 at foe turn.',
           'Phoenix Quill: first burn drew 2 cards.',
           'Turn 4 — 3 energy, hand of 6. Intents: 13 + 4×3.'];
  showBanner('COMBO ×3 — BURN CHAIN!', 'Burnt pile: 4 — Ledger Strike+ now deals 7 + 3×4 = 19');
  G.floaters = [
    { anchor: 'foe-0', text: '-18', cls: 'crit' },
    { anchor: 'foe-0', text: '☁ Smoke 5', cls: 'smoke' },
    { anchor: 'foe-1', text: '-9', cls: 'dmg' },
    { anchor: 'player', text: '♨ BURNT!', cls: 'burn' },
    { anchor: 'player', text: '🛡 +14 Block', cls: 'block' }
  ];
  G.screen = 'combat';
}
function shotMap() {
  dressRunForShot();
  let node = G.map[0][1];
  for (let step = 0; step < 6; step++) {
    node.done = true;
    G.visited.push(node.id);
    G.currentNodeId = node.id;
    G.floor = node.floor;
    const nextId = node.next[step % node.next.length];
    node = mapNodeById(G.map, nextId);
  }
  G.log = ['Floor 6 cleared — drafted Ash Avalanche.',
           'Elite ahead on the left fork; a Rest on the right.',
           'Deck: 20 cards. Burn plan online.'];
  G.screen = 'map';
}
function shotReward() {
  dressRunForShot();
  G.floor = 10;
  G.reward = {
    gold: 72,
    cards: ['the-final-entry', 'phoenix-ledger', 'backdraft'],
    potion: 'ember-vial', relic: 'auditors-seal',
    title: 'Elite filed — take your due'
  };
  G.log = ['The Grand Clerk is filed away. (15 kills this run)',
           'Elite reward: relic + potion + draft 1 of 3.'];
  showBanner('ROOM CLEARED', '+72 gold — draft 1 of 3, or skip for a lean deck.');
  G.screen = 'reward';
}
function shotBoss() {
  dressRunForShot();
  G.floor = 15; G.hp = 38;
  G.relics.push('second-furnace', 'quiet-bell');
  startCombat('boss');
  const c = G.combat;
  c.foes[0].hp = 96; c.foes[0].smoke = 8; c.foes[0].vuln = 2; c.foes[0].str = 2;
  c.foes[0].moveIdx = 4;
  c.foes[1].hp = 11; c.foes[1].smoke = 4; c.foes[1].moveIdx = 0;
  c.hand = [makeCardInstance('the-final-entry'), makeCardInstance('cathedral-bell'),
            makeCardInstance('ashen-choir'), makeCardInstance('kindle'),
            makeCardInstance('glass-cathedral'), makeCardInstance('grand-audit')];
  c.draw = G.deck.slice(0, 7);
  c.discard = G.deck.slice(7, 14);
  c.burnt = G.deck.slice(14, 20);
  c.energy = 4; c.heat = 9; c.block = 18; c.str = 3; c.turn = 6; c.cardsThisTurn = 2;
  G.log = ['THE AUDITOR-GENERAL is CHARGING — 26 damage next!',
           'Smoke 8 will tick before he swings. Block 18 up.',
           'Burnt pile: 6 — The Final Entry deals 10 + 4×6 = 34.'];
  showBanner('⚠ HE IS CHARGING!', 'Next swing 28 — Final Entry for 34, or Cathedral Bell and pray?');
  G.floaters = [
    { anchor: 'foe-0', text: '☁ -8', cls: 'smoke' },
    { anchor: 'foe-1', text: '-12', cls: 'dmg' },
    { anchor: 'player', text: '🛡 +18 Block', cls: 'block' }
  ];
  G.screen = 'combat';
}
function applyShotParam() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'cover') shotCover();
  else if (shot === 'map') shotMap();
  else if (shot === 'reward') shotReward();
  else if (shot === 'boss') shotBoss();
  else return false;
  return true;
}
