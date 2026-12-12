'use strict';
/* Sixteen foes of the furnace-city: clerks, moths, kiln-beasts, three
   elites and the Auditor-General who waits at the top of the ledger. */
function defineFoe(id, name, hp, tier, art, hue, moves, blurb) {
  return { id: id, name: name, hp: hp, tier: tier, art: art, hue: hue, moves: moves, blurb: blurb };
}
function atk(n) { return { kind: 'atk', n: n }; }
function multi(n, hits) { return { kind: 'multi', n: n, hits: hits }; }
function ward(n) { return { kind: 'block', n: n }; }
function buff(n) { return { kind: 'buff', n: n }; }
function hex(what, n) { return { kind: 'debuff', what: what, n: n }; }
function charge() { return { kind: 'charge' }; }
const FOE_LIBRARY = [
  defineFoe('soot-imp', 'Soot Imp', 28, 'normal', 'imp', 24,
    [atk(6), atk(8), ward(6)], 'Scribbles in your margins.'),
  defineFoe('ledger-moth', 'Ledger Moth', 24, 'normal', 'moth', 46,
    [multi(3, 2), hex('weak', 1), atk(7)], 'Eats the numbers first.'),
  defineFoe('clinker-hound', 'Clinker Hound', 34, 'normal', 'hound', 12,
    [atk(9), charge(), atk(14)], 'Barks sparks. Winds up, then lunges.'),
  defineFoe('flue-bat', 'Flue Bat', 22, 'normal', 'bat', 265,
    [multi(2, 3), atk(6), buff(1)], 'Roosts in the warm dark.'),
  defineFoe('ash-clerk', 'Ash Clerk', 38, 'normal', 'clerk', 200,
    [ward(9), atk(8), hex('vuln', 1)], 'Files your pain in triplicate.'),
  defineFoe('kiln-tortoise', 'Kiln Tortoise', 46, 'normal', 'tortoise', 150,
    [ward(12), atk(10), ward(8)], 'A walking oven with opinions.'),
  defineFoe('bell-ringer', 'Bell Ringer', 36, 'normal', 'ringer', 42,
    [buff(2), multi(4, 2), atk(9)], 'Every toll is a deadline.'),
  defineFoe('smoke-widow', 'Smoke Widow', 40, 'normal', 'widow', 285,
    [hex('smoke', 3), atk(8), multi(3, 3)], 'She mourns in advance.'),
  defineFoe('debt-golem', 'Debt Golem', 52, 'normal', 'golem', 210,
    [atk(11), ward(10), charge(), atk(17)], 'Compound interest, given fists.'),
  defineFoe('candle-cultist', 'Candle Cultist', 32, 'normal', 'cultist', 36,
    [buff(1), atk(7), atk(9), buff(1)], 'The flame told him your name.'),
  defineFoe('glass-fox', 'Glass Fox', 30, 'normal', 'fox', 185,
    [multi(4, 2), hex('weak', 1), atk(10)], 'Transparent about eating you.'),
  defineFoe('furnace-knight', 'Furnace Knight', 68, 'elite', 'knight', 18,
    [atk(13), ward(14), multi(6, 2), buff(2)], 'ELITE — swore an oath to the boiler.'),
  defineFoe('moth-matron', 'Moth Matron', 62, 'elite', 'matron', 320,
    [multi(4, 3), hex('smoke', 4), atk(12), ward(10)], 'ELITE — mother of ten thousand wings.'),
  defineFoe('grand-clerk', 'The Grand Clerk', 74, 'elite', 'grandclerk', 230,
    [hex('vuln', 2), atk(14), ward(16), charge(), atk(21)], 'ELITE — your file is finally open.'),
  defineFoe('auditor-general', 'THE AUDITOR-GENERAL', 150, 'boss', 'auditor', 8,
    [atk(15), multi(6, 3), ward(20), buff(2), charge(), atk(26), hex('vuln', 2)],
    'BOSS — he has come to close your account.'),
  defineFoe('ember-sprite', 'Ember Sprite', 18, 'normal', 'sprite', 30,
    [atk(5), buff(1), multi(3, 2)], 'A spark with a grudge.')
];
const FOE_BY_ID = {};
FOE_LIBRARY.forEach(function (foe) { FOE_BY_ID[foe.id] = foe; });
function foesOfTier(tier) {
  return FOE_LIBRARY.filter(function (foe) { return foe.tier === tier; });
}
function intentLabel(move, strength) {
  if (!move) return '—';
  if (move.kind === 'atk') return '⚔ Attack ' + (move.n + strength);
  if (move.kind === 'multi') return '⚔ Attack ' + (move.n + strength) + '×' + move.hits;
  if (move.kind === 'block') return '🛡 Block ' + move.n;
  if (move.kind === 'buff') return '▲ Strength +' + move.n;
  if (move.kind === 'charge') return '◎ CHARGING…';
  if (move.kind === 'debuff' && move.what === 'weak') return '▼ Weak ' + move.n;
  if (move.kind === 'debuff' && move.what === 'vuln') return '▼ Vulnerable ' + move.n;
  if (move.kind === 'debuff' && move.what === 'smoke') return '☁ Smoke ' + move.n;
  return move.kind;
}
function intentClass(move) {
  if (!move) return 'intent-calm';
  if (move.kind === 'atk' || move.kind === 'multi') return 'intent-attack';
  if (move.kind === 'charge') return 'intent-charge';
  if (move.kind === 'block') return 'intent-block';
  return 'intent-hex';
}
