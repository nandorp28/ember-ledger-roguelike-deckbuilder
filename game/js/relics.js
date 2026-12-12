'use strict';
/* Twelve relics, six potions and six ledger-events. Every relic hook is
   checked by id in combat.js / state.js, so the text here is the truth. */
function defineRelic(id, name, glyph, text) {
  return { id: id, name: name, glyph: glyph, text: text };
}
const RELIC_LIBRARY = [
  defineRelic('brass-bellows', 'Brass Bellows', '♨', 'Start each fight with 4 Heat.'),
  defineRelic('ashen-abacus', 'Ashen Abacus', '▦', 'Draw +1 card on turn 1.'),
  defineRelic('kiln-heart', 'Kiln Heart', '♥', '+12 Max HP. Heal 12 now.'),
  defineRelic('moth-lantern-relic', 'Moth Lantern', '✦', 'Start each fight with 10 Block.'),
  defineRelic('gilded-ledger', 'Gilded Ledger', '§', 'Gain +25% Gold from fights.'),
  defineRelic('phoenix-quill', 'Phoenix Quill', '✒', 'The first card you Burn each fight draws 2.'),
  defineRelic('smoke-bottle', 'Smoke Bottle', '☁', 'Your Smoke applies +1 extra stack.'),
  defineRelic('iron-stamp', 'Iron Stamp', '⬢', 'Your first Attack each fight deals +6.'),
  defineRelic('ember-flask', 'Ember Flask', '⚗', 'Gain a free potion after elites.'),
  defineRelic('quiet-bell', 'Quiet Bell', '♪', 'Heal 4 HP after every fight.'),
  defineRelic('second-furnace', 'Second Furnace', '♜', '+1 Energy on turn 1 of each fight.'),
  defineRelic('auditors-seal', "Auditor's Seal", '✉', 'Cards cost 1 less on the turn you Burn one (min 0).')
];
const RELIC_BY_ID = {};
RELIC_LIBRARY.forEach(function (relic) { RELIC_BY_ID[relic.id] = relic; });
function definePotion(id, name, glyph, text, fx) {
  return { id: id, name: name, glyph: glyph, text: text, fx: fx };
}
const POTION_LIBRARY = [
  definePotion('fire-tonic', 'Fire Tonic', '🔥', 'Deal 12 damage to a foe.', { dmg: 12 }),
  definePotion('ash-draught', 'Ash Draught', '🛡', 'Gain 14 Block.', { block: 14 }),
  definePotion('swift-ink', 'Swift Ink', '🖋', 'Draw 3 cards.', { draw: 3 }),
  definePotion('ember-vial', 'Ember Vial', '♨', 'Gain 6 Heat and 1 Energy.', { heat: 6, energy: 1 }),
  definePotion('smoke-bomb', 'Smoke Bomb', '☁', 'Apply 6 Smoke to ALL foes.', { smokeAll: 6 }),
  definePotion('mending-tea', 'Mending Tea', '🍵', 'Heal 10 HP.', { heal: 10 })
];
const POTION_BY_ID = {};
POTION_LIBRARY.forEach(function (potion) { POTION_BY_ID[potion.id] = potion; });
function defineEvent(id, title, body, choices) {
  return { id: id, title: title, body: body, choices: choices };
}
const EVENT_LIBRARY = [
  defineEvent('flooded-vault', 'The Flooded Vault',
    'Black water laps at a strongbox. Something inside ticks like a cooling kiln.',
    [{ label: 'Dive in (−8 HP, gain a relic)', fx: { hp: -8, relic: true } },
     { label: 'Fish with a hook (gain 45 Gold)', fx: { gold: 45 } },
     { label: 'Leave it to the water', fx: {} }]),
  defineEvent('moth-confessional', 'The Moth Confessional',
    'A moth the size of a priest asks what you have burned, and whether it was worth it.',
    [{ label: 'Confess (remove a card from your deck)', fx: { removeCard: true } },
     { label: 'Lie beautifully (gain 60 Gold, add a Debt)', fx: { gold: 60, addCard: 'debt' } },
     { label: 'Ask for absolution (heal 14)', fx: { heal: 14 } }]),
  defineEvent('cold-furnace', 'The Cold Furnace',
    'An unlit furnace, older than the city. Its mouth is full of unsent letters.',
    [{ label: 'Burn the letters (upgrade a random card)', fx: { upgradeRandom: true } },
     { label: 'Read one (−6 HP, gain a rare card)', fx: { hp: -6, rareCard: true } },
     { label: 'Warm your hands (heal 8)', fx: { heal: 8 } }]),
  defineEvent('stampede-of-clerks', 'Stampede of Clerks',
    'Four hundred clerks stampede past, chasing a rumour of overtime pay.',
    [{ label: 'Ride the stampede (gain 70 Gold)', fx: { gold: 70 } },
     { label: 'Trip one (−5 HP, gain a potion)', fx: { hp: -5, potion: true } },
     { label: 'Step aside, politely', fx: {} }]),
  defineEvent('glass-orchard', 'The Glass Orchard',
    'Glass apples ring softly. Each one holds a tiny, perfect flame.',
    [{ label: 'Eat one (heal 18)', fx: { heal: 18 } },
     { label: 'Pocket three (gain 3 potions)', fx: { potions: 3 } },
     { label: 'Smash the tree (−10 HP, +8 Max HP)', fx: { hp: -10, maxHp: 8 } }]),
  defineEvent('the-last-librarian', 'The Last Librarian',
    'She is burning the catalogue, one card at a time, to keep the reading room warm.',
    [{ label: 'Help her burn (add Feed the Furnace)', fx: { addCard: 'feed-the-furnace' } },
     { label: 'Save a page (add a random uncommon)', fx: { uncommonCard: true } },
     { label: 'Sit and read (heal 10, gain 25 Gold)', fx: { heal: 10, gold: 25 } }])
];
