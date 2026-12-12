'use strict';
/* Run state: one object G holds the whole climb, so every screen renders
   from the same truth and a seed fully describes a run. */
let G = null;
let uidSerial = 1;
function makeCardInstance(id, upgraded) {
  return { id: id, up: Boolean(upgraded), uid: uidSerial++ };
}
function newRun(seedWord) {
  const seed = seedWord || randomSeedWord(makeRng(String(Date.now())));
  const rng = makeRng(seed);
  G = {
    screen: 'map', seed: seed, rng: rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: starterDeckIds().map(function (id) { return makeCardInstance(id); }),
    relics: [], potions: [makePotionInstance('fire-tonic'), null, null],
    map: generateRunMap(rng), currentNodeId: null, visited: [],
    floor: 0, combat: null, reward: null, shop: null, event: null,
    overlay: null, pickMode: null, log: [], banner: null, floaters: [],
    kills: 0, cardsBurntRun: 0, startedAt: Date.now()
  };
  pushLog('The furnace door opens. Seed ' + seed + ' — climb 15 floors.');
  return G;
}
function makePotionInstance(id) { return { id: id, uid: uidSerial++ }; }
function hasRelic(id) { return G.relics.indexOf(id) >= 0; }
function pushLog(line) {
  G.log.unshift(line);
  if (G.log.length > 7) G.log.length = 7;
}
function showBanner(text, sub) { G.banner = { text: text, sub: sub || '' }; }
function addFloater(anchor, text, cls) {
  G.floaters.push({ anchor: anchor, text: text, cls: cls || 'dmg' });
  if (G.floaters.length > 9) G.floaters.shift();
}
function healPlayer(amount) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  return G.hp - before;
}
function hurtPlayerRaw(amount) {
  G.hp -= amount;
  if (G.hp <= 0) { G.hp = 0; G.screen = 'dead'; showBanner('THE LEDGER CLOSES', 'Permadeath — the furnace keeps your deck.'); }
}
function gainGold(amount) {
  G.gold += amount;
  pushLog('+' + amount + ' gold (purse ' + G.gold + ').');
}
function grantRelic(relicId) {
  if (hasRelic(relicId)) { gainGold(40); return; }
  G.relics.push(relicId);
  const relic = RELIC_BY_ID[relicId];
  pushLog('Relic gained: ' + relic.name + ' — ' + relic.text);
  if (relicId === 'kiln-heart') { G.maxHp += 12; healPlayer(12); }
}
function randomUnownedRelic() {
  const pool = RELIC_LIBRARY.filter(function (r) { return !hasRelic(r.id); });
  return pool.length ? G.rng.pick(pool).id : null;
}
function grantPotion(potionId) {
  const slot = G.potions.indexOf(null);
  if (slot < 0) { pushLog('Potion belt full — left behind.'); return false; }
  G.potions[slot] = makePotionInstance(potionId || G.rng.pick(POTION_LIBRARY).id);
  pushLog('Potion gained: ' + POTION_BY_ID[G.potions[slot].id].name + '.');
  return true;
}
function addCardToDeck(id, upgraded) {
  G.deck.push(makeCardInstance(id, upgraded));
  pushLog('Deck grows: ' + CARD_BY_ID[id].name + ' (' + G.deck.length + ' cards).');
}
function weightedRewardCard() {
  const roll = G.rng.float();
  const rarity = roll < 0.55 ? 'common' : (roll < 0.88 ? 'uncommon' : 'rare');
  const pool = rewardCardPool().filter(function (c) { return c.rarity === rarity; });
  return G.rng.pick(pool).id;
}
function enterNode(nodeId) {
  const node = mapNodeById(G.map, nodeId);
  if (!node) return;
  G.currentNodeId = nodeId;
  G.floor = node.floor;
  node.done = true;
  G.visited.push(nodeId);
  G.banner = null; G.floaters = [];
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(node.kind);
  } else if (node.kind === 'rest') {
    G.screen = 'rest';
    pushLog('A quiet landing. The bellows sigh.');
  } else if (node.kind === 'shop') {
    openShop();
  } else if (node.kind === 'event') {
    G.event = G.rng.pick(EVENT_LIBRARY);
    G.screen = 'event';
  } else if (node.kind === 'treasure') {
    const relicId = randomUnownedRelic();
    G.reward = { gold: 30, cards: [], potion: null, relic: relicId, title: 'A relic in the ash' };
    gainGold(30);
    G.screen = 'reward';
  }
  renderGame();
}
function backToMap() {
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.pickMode = null; G.overlay = null;
  G.screen = 'map';
  renderGame();
}
function openShop() {
  const cards = [];
  for (let i = 0; i < 5; i++) {
    const id = weightedRewardCard();
    const rarity = CARD_BY_ID[id].rarity;
    cards.push({ id: id, price: rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55, sold: false });
  }
  G.shop = {
    cards: cards,
    relic: randomUnownedRelic(), relicPrice: 165, relicSold: false,
    potion: G.rng.pick(POTION_LIBRARY).id, potionPrice: 45, potionSold: false,
    removePrice: 75, removeUsed: false
  };
  G.screen = 'shop';
  pushLog('The Ash Market: everything priced, nothing forgiven.');
}
function shopBuyCard(index) {
  const item = G.shop.cards[index];
  if (!item || item.sold || G.gold < item.price) return;
  G.gold -= item.price; item.sold = true;
  addCardToDeck(item.id);
  soundCoin(); renderGame();
}
function shopBuyRelic() {
  if (!G.shop.relic || G.shop.relicSold || G.gold < G.shop.relicPrice) return;
  G.gold -= G.shop.relicPrice; G.shop.relicSold = true;
  grantRelic(G.shop.relic); soundBell(); renderGame();
}
function shopBuyPotion() {
  if (G.shop.potionSold || G.gold < G.shop.potionPrice) return;
  if (!grantPotion(G.shop.potion)) return;
  G.gold -= G.shop.potionPrice; G.shop.potionSold = true;
  soundCoin(); renderGame();
}
function startDeckPick(mode, title) {
  G.pickMode = { mode: mode, title: title };
  G.overlay = 'deck';
  renderGame();
}
function deckPickCard(uid) {
  const index = G.deck.findIndex(function (c) { return c.uid === uid; });
  if (index < 0) return;
  const mode = G.pickMode ? G.pickMode.mode : null;
  if (mode === 'remove' || mode === 'shop-remove') {
    if (mode === 'shop-remove') {
      if (G.gold < G.shop.removePrice) return;
      G.gold -= G.shop.removePrice; G.shop.removeUsed = true;
    }
    pushLog('Removed ' + CARD_BY_ID[G.deck[index].id].name + ' from the deck.');
    G.deck.splice(index, 1);
  } else if (mode === 'upgrade') {
    G.deck[index].up = true;
    pushLog('Upgraded ' + CARD_BY_ID[G.deck[index].id].name + '+ at the anvil.');
    soundBell();
    G.pickMode = null; G.overlay = null;
    backToMap(); return;
  }
  G.pickMode = null; G.overlay = null;
  renderGame();
}
function restHeal() {
  const healed = healPlayer(Math.round(G.maxHp * 0.3));
  pushLog('You rest by the flue. +' + healed + ' HP.');
  soundBell(); backToMap();
}
function restUpgrade() { startDeckPick('upgrade', 'Choose a card to upgrade'); }
function chooseEvent(index) {
  const choice = G.event.choices[index];
  const fx = choice.fx;
  pushLog(G.event.title + ': ' + choice.label);
  if (fx.hp) hurtPlayerRaw(-fx.hp);
  if (fx.heal) healPlayer(fx.heal);
  if (fx.gold) gainGold(fx.gold);
  if (fx.maxHp) { G.maxHp += fx.maxHp; healPlayer(fx.maxHp); }
  if (fx.addCard) addCardToDeck(fx.addCard);
  if (fx.rareCard) addCardToDeck(G.rng.pick(rewardCardPool().filter(function (c) { return c.rarity === 'rare'; })).id);
  if (fx.uncommonCard) addCardToDeck(G.rng.pick(rewardCardPool().filter(function (c) { return c.rarity === 'uncommon'; })).id);
  if (fx.potion) grantPotion();
  if (fx.potions) { grantPotion(); grantPotion(); grantPotion(); }
  if (fx.relic) { const id = randomUnownedRelic(); if (id) grantRelic(id); }
  if (fx.upgradeRandom) {
    const plain = G.deck.filter(function (c) { return !c.up; });
    if (plain.length) { const c = G.rng.pick(plain); c.up = true; pushLog(CARD_BY_ID[c.id].name + ' upgraded.'); }
  }
  if (G.screen === 'dead') { renderGame(); return; }
  if (fx.removeCard) {
    G.event = null; G.screen = 'map';
    startDeckPick('remove', 'The moth eats one card — choose');
    return;
  }
  backToMap();
}
function chooseRewardCard(index) {
  if (!G.reward || !G.reward.cards[index]) return;
  addCardToDeck(G.reward.cards[index]);
  finishReward();
}
function skipRewardCard() { pushLog('You skip the card. A lean deck is a fast deck.'); finishReward(); }
function finishReward() {
  if (G.reward && G.reward.relic) grantRelic(G.reward.relic);
  if (G.reward && G.reward.potion) grantPotion(G.reward.potion);
  backToMap();
}
function deckSummaryCounts() {
  const counts = {};
  G.deck.forEach(function (c) {
    const key = c.id + (c.up ? '+' : '');
    counts[key] = (counts[key] || 0) + 1;
  });
  return counts;
}
