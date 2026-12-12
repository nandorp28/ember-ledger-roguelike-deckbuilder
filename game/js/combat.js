'use strict';
/* Combat: energy, hand, intents, Smoke/Vulnerable/Weak, Heat and the
   Burnt pile. Cards resolve from their fx tables in cards.js. */
function pickFoesForRoom(kind) {
  const floor = G.floor;
  if (kind === 'boss') return ['auditor-general', 'ember-sprite'];
  if (kind === 'elite') {
    const elite = G.rng.pick(foesOfTier('elite')).id;
    return floor >= 9 ? [elite, 'ember-sprite'] : [elite];
  }
  const normals = foesOfTier('normal').filter(function (f) {
    return floor < 5 ? f.hp <= 40 : true;
  });
  const count = floor === 1 ? 1 : floor === 2 ? G.rng.int(1, 2)
    : (floor <= 8 ? 2 : G.rng.int(2, 3));
  const picked = [];
  for (let i = 0; i < count; i++) picked.push(G.rng.pick(normals).id);
  return picked;
}
function makeFoeInstance(id) {
  const def = FOE_BY_ID[id];
  const scale = def.tier === 'boss' ? 1 : 1 + Math.max(0, G.floor - 3) * 0.045;
  const hp = Math.round(def.hp * scale);
  return { def: def, hp: hp, maxHp: hp, block: 0, str: 0,
           smoke: 0, vuln: 0, weak: 0, moveIdx: G.rng.int(0, def.moves.length - 1) };
}
function foeIntent(foe) { return foe.def.moves[foe.moveIdx % foe.def.moves.length]; }
function livingFoes() { return G.combat.foes.filter(function (f) { return f.hp > 0; }); }
function startCombat(kind) {
  const deckCopy = G.rng.shuffle(G.deck.map(function (c) { return makeCardInstance(c.id, c.up); }));
  G.combat = {
    kind: kind, foes: pickFoesForRoom(kind).map(makeFoeInstance),
    draw: deckCopy, hand: [], discard: [], burnt: [],
    energy: 3, maxEnergy: 3, heat: hasRelic('brass-bellows') ? 4 : 0,
    block: hasRelic('moth-lantern-relic') ? 10 : 0,
    str: 0, smoke: 0, vuln: 0, weak: 0, turn: 0,
    energyNext: 0, selected: null, potionTargeting: null,
    powers: { smoke: 0, energy: 0, burnDraw: false },
    firstAttackUsed: false, firstBurnUsed: false, burntThisTurn: false,
    cardsThisTurn: 0, over: false, lastHitFoe: -1
  };
  G.screen = 'combat';
  showBanner(kind === 'boss' ? 'THE AUDITOR-GENERAL' : kind === 'elite' ? 'ELITE FIGHT' : 'FLOOR ' + G.floor,
    G.combat.foes.map(function (f) { return f.def.name; }).join(' + ') + ' — read the intents!');
  pushLog('Fight on floor ' + G.floor + ': ' +
    G.combat.foes.map(function (f) { return f.def.name + ' (' + f.hp + ' HP)'; }).join(', ') + '.');
  beginPlayerTurn(true);
}
function drawCards(count) {
  const c = G.combat;
  let attacksDrawn = 0;
  for (let i = 0; i < count; i++) {
    if (c.draw.length === 0) {
      if (c.discard.length === 0) break;
      c.draw = G.rng.shuffle(c.discard);
      c.discard = [];
      pushLog('Discard reshuffled into the deck.');
    }
    const card = c.draw.pop();
    c.hand.push(card);
    if (CARD_BY_ID[card.id].type === 'Attack') attacksDrawn++;
  }
  return attacksDrawn;
}
function beginPlayerTurn(firstTurn) {
  const c = G.combat;
  c.turn++;
  c.cardsThisTurn = 0;
  c.burntThisTurn = false;
  c.block = 0;
  if (c.smoke > 0) {
    hurtPlayerRaw(c.smoke);
    addFloater('player', '☁ -' + c.smoke, 'smoke');
    pushLog('Smoke chokes you for ' + c.smoke + '.');
    c.smoke = Math.max(0, c.smoke - 1);
    if (G.screen === 'dead') return;
  }
  if (c.powers.smoke > 0) {
    livingFoes().forEach(function (foe) { applySmoke(foe, c.powers.smoke); });
  }
  c.energy = c.maxEnergy + c.powers.energy + c.energyNext +
    (firstTurn && hasRelic('second-furnace') ? 1 : 0);
  c.energyNext = 0;
  const drawCount = 5 + (firstTurn && hasRelic('ashen-abacus') ? 1 : 0);
  drawCards(drawCount);
  pushLog('Turn ' + c.turn + ' — ' + c.energy + ' energy, hand of ' + c.hand.length + '.');
}
function applySmoke(foe, stacks) {
  const total = stacks + (hasRelic('smoke-bottle') ? 1 : 0);
  foe.smoke += total;
  addFloater('foe-' + G.combat.foes.indexOf(foe), '☁ Smoke ' + foe.smoke, 'smoke');
}
function damageFoe(foe, raw, pierce, isAttack) {
  const c = G.combat;
  let amount = raw;
  if (isAttack) {
    amount += c.str;
    if (!c.firstAttackUsed && hasRelic('iron-stamp')) { amount += 6; c.firstAttackUsed = true; }
    if (c.weak > 0) amount = Math.floor(amount * 0.75);
  }
  if (foe.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  let dealt = amount;
  if (!pierce && foe.block > 0) {
    const absorbed = Math.min(foe.block, amount);
    foe.block -= absorbed;
    dealt = amount - absorbed;
    if (absorbed > 0) addFloater('foe-' + G.combat.foes.indexOf(foe), '🛡 -' + absorbed, 'block');
  }
  foe.hp -= dealt;
  c.lastHitFoe = G.combat.foes.indexOf(foe);
  addFloater('foe-' + c.lastHitFoe, '-' + dealt, dealt >= 18 ? 'crit' : 'dmg');
  soundHit();
  if (foe.hp <= 0) {
    foe.hp = 0;
    G.kills++;
    pushLog(foe.def.name + ' is filed away. (' + G.kills + ' kills this run)');
    addFloater('foe-' + c.lastHitFoe, 'FILED!', 'crit');
  }
  return dealt;
}
function burnHandCard(instance) {
  const c = G.combat;
  const index = c.hand.indexOf(instance);
  if (index >= 0) c.hand.splice(index, 1);
  c.burnt.push(instance);
  c.burntThisTurn = true;
  G.cardsBurntRun++;
  addFloater('player', '♨ BURNT: ' + CARD_BY_ID[instance.id].name, 'burn');
  pushLog('Burnt ' + CARD_BY_ID[instance.id].name + ' — the furnace approves (' + c.burnt.length + ' burnt).');
  soundBurn();
  if (!c.firstBurnUsed && hasRelic('phoenix-quill')) {
    c.firstBurnUsed = true;
    drawCards(2);
    pushLog('Phoenix Quill: first burn draws 2.');
  }
  if (c.powers.burnDraw) {
    drawCards(1);
    c.heat = Math.min(12, c.heat + (G.combat.phoenixPlus ? 2 : 1));
  }
}
function effectiveCardCost(instance) {
  const card = CARD_BY_ID[instance.id];
  let cost = card.cost;
  if (hasRelic('auditors-seal') && G.combat.burntThisTurn) cost = Math.max(0, cost - 1);
  return cost;
}
function clickHandCard(handIndex) {
  const c = G.combat;
  if (!c || c.over) return;
  const instance = c.hand[handIndex];
  if (!instance) return;
  const card = CARD_BY_ID[instance.id];
  const fx = upgradedFx(card, instance.up);
  if (fx.unplayable) { pushLog(card.name + ' is unplayable. It just sits there, accruing.'); renderGame(); return; }
  if (effectiveCardCost(instance) > c.energy) {
    pushLog('Not enough energy for ' + card.name + ' (needs ' + effectiveCardCost(instance) + ').');
    renderGame(); return;
  }
  if (cardNeedsTarget(card) && livingFoes().length > 1) {
    c.selected = c.selected === handIndex ? null : handIndex;
    c.potionTargeting = null;
    pushLog(c.selected === null ? 'Selection cancelled.' : card.name + ' — choose a target foe.');
    renderGame(); return;
  }
  const target = livingFoes()[0];
  playCard(handIndex, target ? G.combat.foes.indexOf(target) : -1);
}
function clickFoe(foeIndex) {
  const c = G.combat;
  if (!c || c.over) return;
  if (c.potionTargeting !== null) { usePotion(c.potionTargeting, foeIndex); return; }
  if (c.selected !== null) playCard(c.selected, foeIndex);
}
function playCard(handIndex, foeIndex) {
  const c = G.combat;
  const instance = c.hand[handIndex];
  if (!instance) return;
  const card = CARD_BY_ID[instance.id];
  const fx = upgradedFx(card, instance.up);
  const cost = effectiveCardCost(instance);
  if (cost > c.energy || fx.unplayable) return;
  const foe = foeIndex >= 0 ? c.foes[foeIndex] : livingFoes()[0];
  c.energy -= cost;
  c.selected = null;
  c.hand.splice(handIndex, 1);
  c.cardsThisTurn++;
  soundCardSnap();
  pushLog('Played ' + card.name + (instance.up ? '+' : '') + ' (' + cost + '⚡).');
  resolveCardFx(instance, card, fx, foe);
  if (!fx.burnSelf) c.discard.push(instance);
  if (c.cardsThisTurn >= 3) {
    showBanner('COMBO ×' + c.cardsThisTurn + ' — BURN CHAIN!', 'Cards feeding cards: that is the plan working.');
  }
  afterPlayerAction();
}
function resolveCardFx(instance, card, fx, foe) {
  const c = G.combat;
  const aliveBefore = livingFoes().length;
  if (fx.burnRandom && c.hand.length) {
    burnHandCard(G.rng.pick(c.hand));
  }
  if (fx.heat) c.heat = Math.max(0, Math.min(12, c.heat + fx.heat));
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.powerStr) { c.str += fx.powerStr; pushLog('Strength +' + fx.powerStr + ' (now ' + c.str + ').'); }
  if (fx.powerSmoke) c.powers.smoke += fx.powerSmoke;
  if (fx.powerEnergy) c.powers.energy += fx.powerEnergy;
  if (fx.powerBurnDraw) { c.powers.burnDraw = true; if (instance.up) c.phoenixPlus = true; }
  if (fx.doubleBlock) c.block *= 2;
  if (fx.block) { c.block += fx.block; addFloater('player', '🛡 +' + fx.block + ' Block', 'block'); soundBlock(); }
  if (fx.blockPerBurnt) {
    const gained = Math.min(fx.blockPerBurnt * 4, fx.blockPerBurnt * c.burnt.length);
    c.block += gained;
    addFloater('player', '🛡 +' + gained + ' Ash Block', 'block');
  }
  if (fx.blockPerHeat) {
    const gained = c.heat * fx.blockPerHeat;
    c.block += gained;
    addFloater('player', '🛡 +' + gained + ' (' + c.heat + ' Heat spent)', 'block');
    c.heat = 0;
  }
  if (fx.draw) {
    const attacks = drawCards(fx.draw);
    if (fx.heatPerAttackDrawn) c.heat = Math.min(12, c.heat + attacks * fx.heatPerAttackDrawn);
  }
  if (fx.discardRandom && c.hand.length) {
    const lost = G.rng.pick(c.hand);
    c.hand.splice(c.hand.indexOf(lost), 1);
    c.discard.push(lost);
    pushLog('Discarded ' + CARD_BY_ID[lost.id].name + ' at random.');
  }
  if (fx.returnBurnt && c.burnt.length) {
    const back = c.burnt.pop();
    c.hand.push(back);
    pushLog(CARD_BY_ID[back.id].name + ' rises from the Burnt pile!');
  }
  if (fx.addDebt) c.discard.push(makeCardInstance('debt'));
  const hits = fx.hits || 1;
  for (let h = 0; h < hits; h++) {
    if (fx.dmg && foe && foe.hp > 0) {
      let raw = fx.dmg + (fx.dmgPerBurnt ? fx.dmgPerBurnt * c.burnt.length : 0);
      if (fx.dmgIfHeat && c.heat >= fx.dmgIfHeat[0]) raw += fx.dmgIfHeat[1];
      damageFoe(foe, raw, fx.pierce, card.type === 'Attack');
      if (fx.vulnPerHit && foe.hp > 0) foe.vuln += fx.vulnPerHit;
    }
  }
  if (fx.dmgAll) livingFoes().forEach(function (f) { damageFoe(f, fx.dmgAll, false, true); });
  if (fx.dmgPerBurntAll) {
    const raw = fx.dmgPerBurntAll * c.burnt.length;
    livingFoes().forEach(function (f) { damageFoe(f, raw, false, true); });
    pushLog('Ashen Choir sings for ' + raw + ' to all (' + c.burnt.length + ' burnt).');
  }
  if (fx.dmgFromBlockAll) {
    const raw = c.block + (fx.dmg || 0);
    livingFoes().forEach(function (f) { damageFoe(f, raw, false, true); });
    pushLog('Ash Avalanche: ' + raw + ' damage from ' + c.block + ' Block.');
  }
  if (fx.dmgPerHeatAll) {
    const raw = c.heat * fx.dmgPerHeatAll;
    livingFoes().forEach(function (f) { damageFoe(f, raw, false, true); });
    pushLog('Backdraft spends ' + c.heat + ' Heat for ' + raw + ' to all.');
    c.heat = 0;
  }
  if (foe && foe.hp > 0) {
    if (fx.smoke) applySmoke(foe, fx.smoke);
    if (fx.vuln) { foe.vuln += fx.vuln; addFloater('foe-' + c.foes.indexOf(foe), '▼ Vulnerable ' + foe.vuln, 'hex'); }
    if (fx.weak) { foe.weak += fx.weak; addFloater('foe-' + c.foes.indexOf(foe), '▼ Weak ' + foe.weak, 'hex'); }
    if (fx.doubleSmoke) { foe.smoke *= 2; addFloater('foe-' + c.foes.indexOf(foe), '☁ Smoke doubled: ' + foe.smoke, 'smoke'); }
    if (fx.stealStr && foe.str > 0) {
      const stolen = Math.min(fx.stealStr, foe.str);
      foe.str -= stolen; c.str += stolen;
      pushLog('Stole ' + stolen + ' Strength.');
    }
  }
  if (fx.smokeAll) livingFoes().forEach(function (f) { applySmoke(f, fx.smokeAll); });
  if (fx.weakAll) livingFoes().forEach(function (f) { f.weak += fx.weakAll; });
  if (fx.burnSelf) burnHandCard(instance);
  const killed = aliveBefore - livingFoes().length;
  if (killed > 0 && fx.goldOnKill) gainGold(fx.goldOnKill * killed);
  if (killed > 0 && fx.energyOnKill) c.energy += fx.energyOnKill;
}
function afterPlayerAction() {
  if (livingFoes().length === 0) { winCombat(); return; }
  renderGame();
}
function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  c.selected = null;
  const kept = [];
  c.hand.forEach(function (instance) {
    const fx = upgradedFx(CARD_BY_ID[instance.id], instance.up);
    if (fx.retain) kept.push(instance); else c.discard.push(instance);
  });
  c.hand = kept;
  showBanner('FOE TURN', 'Intents resolve — did your Block math hold?');
  enemyTurn();
  if (G.screen === 'dead') { renderGame(); return; }
  if (livingFoes().length === 0) { winCombat(); return; }
  decayStatuses();
  beginPlayerTurn(false);
  renderGame();
}
function decayStatuses() {
  const c = G.combat;
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
  c.foes.forEach(function (foe) {
    if (foe.vuln > 0) foe.vuln--;
    if (foe.weak > 0) foe.weak--;
  });
}
function enemyTurn() {
  const c = G.combat;
  c.foes.forEach(function (foe, index) {
    if (foe.hp <= 0 || G.screen === 'dead') return;
    if (foe.smoke > 0) {
      foe.hp -= foe.smoke;
      addFloater('foe-' + index, '☁ -' + foe.smoke, 'smoke');
      pushLog(foe.def.name + ' chokes on Smoke for ' + foe.smoke + '.');
      foe.smoke = Math.max(0, foe.smoke - 1);
      if (foe.hp <= 0) { foe.hp = 0; G.kills++; pushLog(foe.def.name + ' suffocates. Filed.'); return; }
    }
    foe.block = 0;
    const move = foeIntent(foe);
    foe.moveIdx++;
    if (move.kind === 'atk' || move.kind === 'multi') {
      const hits = move.kind === 'multi' ? move.hits : 1;
      for (let h = 0; h < hits; h++) foeHitsPlayer(foe, move.n);
    } else if (move.kind === 'block') {
      foe.block += move.n;
      addFloater('foe-' + index, '🛡 +' + move.n, 'block');
      pushLog(foe.def.name + ' gains ' + move.n + ' Block.');
    } else if (move.kind === 'buff') {
      foe.str += move.n;
      addFloater('foe-' + index, '▲ Strength ' + foe.str, 'hex');
      pushLog(foe.def.name + ' stokes itself: Strength ' + foe.str + '.');
    } else if (move.kind === 'charge') {
      addFloater('foe-' + index, '◎ CHARGING…', 'crit');
      pushLog(foe.def.name + ' is CHARGING — next hit is huge. Block or kill it!');
    } else if (move.kind === 'debuff') {
      if (move.what === 'weak') c.weak += move.n;
      if (move.what === 'vuln') c.vuln += move.n;
      if (move.what === 'smoke') c.smoke += move.n;
      addFloater('player', '▼ ' + move.what + ' ' + move.n, 'hex');
      pushLog(foe.def.name + ' hexes you: ' + move.what + ' ' + move.n + '.');
    }
  });
}
function foeHitsPlayer(foe, base) {
  const c = G.combat;
  let amount = base + foe.str;
  if (foe.weak > 0) amount = Math.floor(amount * 0.75);
  if (c.vuln > 0) amount = Math.floor(amount * 1.5);
  const absorbed = Math.min(c.block, amount);
  c.block -= absorbed;
  const dealt = amount - absorbed;
  if (absorbed > 0) addFloater('player', '🛡 blocked ' + absorbed, 'block');
  if (dealt > 0) {
    addFloater('player', '-' + dealt + ' HP', 'hurt');
    soundHurt();
    pushLog(foe.def.name + ' hits you for ' + dealt + (absorbed ? ' (' + absorbed + ' blocked)' : '') + '.');
    hurtPlayerRaw(dealt);
  } else {
    pushLog(foe.def.name + "'s hit breaks on your Block.");
    soundBlock();
  }
}
function clickPotion(slot) {
  const c = G.combat;
  if (!G.potions[slot]) return;
  if (!c || G.screen !== 'combat') {
    const potion = POTION_BY_ID[G.potions[slot].id];
    if (potion.fx.heal) { healPlayer(potion.fx.heal); G.potions[slot] = null; pushLog('Drank ' + potion.name + '.'); renderGame(); }
    return;
  }
  const potion = POTION_BY_ID[G.potions[slot].id];
  if (potion.fx.dmg && livingFoes().length > 1) {
    c.potionTargeting = slot; c.selected = null;
    pushLog(potion.name + ' — choose a target.');
    renderGame(); return;
  }
  usePotion(slot, livingFoes().length ? G.combat.foes.indexOf(livingFoes()[0]) : -1);
}
function usePotion(slot, foeIndex) {
  const potion = POTION_BY_ID[G.potions[slot].id];
  G.potions[slot] = null;
  const c = G.combat;
  if (c) c.potionTargeting = null;
  pushLog('Used potion: ' + potion.name + '.');
  soundCoin();
  if (potion.fx.heal) healPlayer(potion.fx.heal);
  if (c) {
    if (potion.fx.dmg && c.foes[foeIndex]) damageFoe(c.foes[foeIndex], potion.fx.dmg, true, false);
    if (potion.fx.block) c.block += potion.fx.block;
    if (potion.fx.draw) drawCards(potion.fx.draw);
    if (potion.fx.heat) c.heat = Math.min(12, c.heat + potion.fx.heat);
    if (potion.fx.energy) c.energy += potion.fx.energy;
    if (potion.fx.smokeAll) livingFoes().forEach(function (f) { applySmoke(f, potion.fx.smokeAll); });
  }
  afterPlayerAction();
}
function winCombat() {
  const c = G.combat;
  c.over = true;
  if (c.kind === 'boss') {
    G.screen = 'victory';
    showBanner('ACCOUNT CLOSED — YOU WIN', 'The Auditor-General stamps your ledger: PAID IN FULL.');
    soundBell();
    renderGame();
    return;
  }
  let gold = c.kind === 'elite' ? G.rng.int(55, 80) : G.rng.int(18, 38);
  if (hasRelic('gilded-ledger')) gold = Math.round(gold * 1.25);
  gainGold(gold);
  if (hasRelic('quiet-bell')) healPlayer(4);
  const cards = [];
  const seen = {};
  while (cards.length < 3) {
    const id = weightedRewardCard();
    if (!seen[id]) { seen[id] = true; cards.push(id); }
  }
  G.reward = {
    gold: gold, cards: cards,
    potion: G.rng.chance(0.35) || (c.kind === 'elite' && hasRelic('ember-flask'))
      ? G.rng.pick(POTION_LIBRARY).id : null,
    relic: c.kind === 'elite' ? randomUnownedRelic() : null,
    title: c.kind === 'elite' ? 'Elite filed — take your due' : 'Room cleared — choose a card'
  };
  G.screen = 'reward';
  showBanner('ROOM CLEARED', '+' + gold + ' gold — draft 1 of 3, or skip for a lean deck.');
  soundBell();
  renderGame();
}
function incomingDamageTotal() {
  if (!G.combat) return 0;
  let total = 0;
  livingFoes().forEach(function (foe) {
    const move = foeIntent(foe);
    if (move.kind === 'atk') total += move.n + foe.str;
    if (move.kind === 'multi') total += (move.n + foe.str) * move.hits;
    if (move.kind === 'charge') {
      const next = foe.def.moves[(foe.moveIdx + 1) % foe.def.moves.length];
      if (next.kind === 'atk') total += next.n + foe.str;
    }
  });
  return total;
}
