'use strict';
/* Rendering the fight: intents over heads, illustrated hand at the
   bottom, piles and energy where a deckbuilder player expects them. */
function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function topbarHtml() {
  const hpPct = Math.max(0, Math.round((G.hp / G.maxHp) * 100));
  const relics = G.relics.map(function (id) {
    const relic = RELIC_BY_ID[id];
    return '<div class="relic-badge" title="' + esc(relic.name + ' — ' + relic.text) + '">' + relic.glyph + '</div>';
  }).join('');
  const potions = G.potions.map(function (potion, i) {
    if (!potion) return '<div class="potion-badge empty" title="Empty potion slot">⚗</div>';
    const def = POTION_BY_ID[potion.id];
    return '<button class="potion-badge" title="' + esc(def.name + ' — ' + def.text) +
      '" onclick="clickPotion(' + i + ')">' + def.glyph + '</button>';
  }).join('');
  return '<div class="topbar">' +
    '<div class="logo">EMBER LEDGER<small>burn your deck to feed the furnace</small></div>' +
    '<div class="hud-chip">♥ ' + G.hp + '/' + G.maxHp +
      '<span class="hpbar"><i style="width:' + hpPct + '%"></i></span></div>' +
    '<div class="hud-chip">🪙 ' + G.gold + ' gold</div>' +
    '<div class="hud-chip">Floor ' + Math.max(1, G.floor) + '/15</div>' +
    '<div class="hud-chip">seed ' + esc(G.seed) + '</div>' +
    '<div class="relic-row">' + relics + '</div>' +
    '<div class="potion-row">' + potions + '</div>' +
    '<button class="deck-button" onclick="openDeckOverlay()">Deck ' + G.deck.length + '</button>' +
    '</div>';
}
function bannerHtml() {
  if (!G.banner) return '';
  return '<div class="banner"><h2>' + esc(G.banner.text) + '</h2><p>' + esc(G.banner.sub) + '</p></div>';
}
function floaterHtml() {
  const spots = { player: [21, 33], 'foe-0': [43, 27], 'foe-1': [63, 24], 'foe-2': [83, 27] };
  return '<div class="floaters">' + G.floaters.map(function (floater, i) {
    const spot = spots[floater.anchor] || [50, 35];
    const jitter = ((i * 37) % 5 - 2) * 1.6;
    return '<div class="floater ' + floater.cls + '" style="left:' + (spot[0] + jitter) +
      '%;top:' + (spot[1] + (i % 3) * 5.5) + '%">' + esc(floater.text) + '</div>';
  }).join('') + '</div>';
}
function logHtml() {
  return '<div class="log-feed"><h4>LEDGER LOG</h4>' +
    G.log.slice(0, 3).map(function (line) { return '<p>' + esc(line) + '</p>'; }).join('') + '</div>';
}
function cardHtml(instance, options) {
  const opts = options || {};
  const card = CARD_BY_ID[instance.id];
  const cost = card.cost > 90 ? '—' : card.cost;
  const classes = ['game-card', 'rarity-' + card.rarity, 'type-' + card.type.toLowerCase()];
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  const tilt = opts.tilt ? ' style="--tilt:' + opts.tilt + 'deg"' : '';
  const click = opts.onclick ? ' onclick="' + opts.onclick + '"' : '';
  return '<div class="' + classes.join(' ') + '"' + tilt + click + '>' +
    '<div class="card-cost">' + cost + '</div>' +
    '<div class="card-name">' + esc(card.name) +
      (instance.up ? '<span class="card-upgraded">+</span>' : '') + '</div>' +
    '<div class="card-art">' + cardArtwork(card.suit) + '</div>' +
    '<span class="card-type ' + card.type.toLowerCase() + '">' + card.type +
      (card.rarity === 'rare' ? ' ★' : '') + '</span>' +
    '<div class="card-text">' + esc(cardDisplayText(card, instance.up)) + '</div>' +
    (opts.keyHint ? '<div class="card-key">[' + opts.keyHint + ']</div>' : '') +
    '</div>';
}
function foeChipsHtml(foe) {
  const chips = [];
  if (foe.block > 0) chips.push('<span class="status-chip">🛡 Block ' + foe.block + '</span>');
  if (foe.smoke > 0) chips.push('<span class="status-chip bad">☁ Smoke ' + foe.smoke + '</span>');
  if (foe.vuln > 0) chips.push('<span class="status-chip bad">▼ Vulnerable ' + foe.vuln + '</span>');
  if (foe.weak > 0) chips.push('<span class="status-chip good">▼ Weak ' + foe.weak + '</span>');
  if (foe.str > 0) chips.push('<span class="status-chip bad">▲ Strength ' + foe.str + '</span>');
  return '<div class="foe-chips">' + chips.join('') + '</div>';
}
function foeCardHtml(foe, index) {
  const c = G.combat;
  const intent = foeIntent(foe);
  const hpPct = Math.max(0, Math.round((foe.hp / foe.maxHp) * 100));
  const targetable = foe.hp > 0 && (c.selected !== null || c.potionTargeting !== null);
  const classes = ['foe-card'];
  if (foe.def.tier === 'boss') classes.push('boss');
  if (foe.hp <= 0) classes.push('dead');
  if (targetable) classes.push('targetable');
  if (c.lastHitFoe === index && foe.hp > 0) classes.push('hit-shake');
  return '<div class="' + classes.join(' ') + '" onclick="clickFoe(' + index + ')">' +
    '<div class="intent-badge ' + intentClass(intent) + '">' +
      (foe.hp > 0 ? esc(intentLabel(intent, foe.str)) : '✝ FILED') + '</div>' +
    '<div class="foe-art">' + foePortrait(foe.def) + '</div>' +
    '<div class="foe-nameplate"><h3>' + esc(foe.def.name) + '</h3>' +
    '<div class="blurb">' + esc(foe.def.blurb) + '</div>' +
    '<div class="foe-hpbar"><i style="width:' + hpPct + '%"></i><span>♥ ' + foe.hp + ' / ' + foe.maxHp + '</span></div>' +
    foeChipsHtml(foe) + '</div></div>';
}
function playerPanelHtml() {
  const c = G.combat;
  const pips = [];
  for (let i = 0; i < 12; i++) pips.push('<span class="heat-pip' + (i < c.heat ? ' lit' : '') + '"></span>');
  const chips = [];
  if (c.block > 0) chips.push('<span class="status-chip good">🛡 Block ' + c.block + '</span>');
  if (c.str > 0) chips.push('<span class="status-chip good">▲ Strength ' + c.str + '</span>');
  if (c.smoke > 0) chips.push('<span class="status-chip bad">☁ Smoke ' + c.smoke + '</span>');
  if (c.vuln > 0) chips.push('<span class="status-chip bad">▼ Vulnerable ' + c.vuln + '</span>');
  if (c.weak > 0) chips.push('<span class="status-chip bad">▼ Weak ' + c.weak + '</span>');
  if (c.powers.smoke > 0) chips.push('<span class="status-chip">☁ Soot Pact ' + c.powers.smoke + '</span>');
  if (c.powers.energy > 0) chips.push('<span class="status-chip">⚡ Furnace Heart</span>');
  if (c.powers.burnDraw) chips.push('<span class="status-chip">🪶 Phoenix Ledger</span>');
  return '<div class="player-panel"><h3>YOU — THE KEEPER</h3>' + keeperPortrait() +
    '<div class="stat-line"><span>♥ HP</span><span>' + G.hp + ' / ' + G.maxHp + '</span></div>' +
    '<div class="stat-line"><span>🛡 Block</span><span>' + c.block + '</span></div>' +
    '<div class="stat-line"><span>♨ Heat</span><span>' + c.heat + ' / 12</span></div>' +
    '<div class="heat-meter">' + pips.join('') + '</div>' +
    '<div class="chip-row">' + chips.join('') + '</div>' +
    '<div class="plan-panel"><h4>THE PLAN</h4><ul>' +
    '<li><b>Burn</b> cards → Ledger Strike &amp; Final Entry grow.</li>' +
    '<li><b>Smoke</b> ticks every foe turn. Double it.</li>' +
    '<li><b>Block</b> becomes Ash Avalanche damage.</li>' +
    '<li><b>Heat</b> spends on Backdraft / Pressure Valve.</li>' +
    '</ul></div></div>';
}
function handHtml() {
  const c = G.combat;
  const middle = (c.hand.length - 1) / 2;
  const cards = c.hand.map(function (instance, i) {
    return cardHtml(instance, {
      tilt: Math.round((i - middle) * 2.4),
      selected: c.selected === i,
      unaffordable: effectiveCardCost(instance) > c.energy,
      keyHint: i + 1,
      onclick: 'clickHandCard(' + i + ')'
    });
  }).join('');
  const orbs = [];
  const orbTotal = Math.max(c.maxEnergy + c.powers.energy, c.energy);
  for (let i = 0; i < orbTotal; i++) {
    orbs.push('<div class="energy-orb' + (i < c.energy ? '' : ' spent') + '">⚡</div>');
  }
  return '<div class="hand-zone"><div class="hand">' + cards + '</div></div>' +
    '<div class="pile-stack draw-pile"><div class="pile-card"><span class="pile-glyph">🂠</span>' +
      '<span class="pile-count">' + c.draw.length + '</span></div><div class="pile-label">Draw deck</div></div>' +
    '<div class="energy-orb-wrap"><div class="energy-orbs">' + orbs.join('') + '</div>' +
      '<div class="energy-label">ENERGY ' + c.energy + '/' + (c.maxEnergy + c.powers.energy) + '</div></div>' +
    '<div class="pile-stack discard-pile"><div class="pile-card"><span class="pile-glyph">♻</span>' +
      '<span class="pile-count">' + c.discard.length + '</span></div><div class="pile-label">Discard</div></div>' +
    '<div class="pile-stack burnt-pile"><div class="pile-card"><span class="pile-glyph">♨</span>' +
      '<span class="pile-count">' + c.burnt.length + '</span></div><div class="pile-label">Burnt</div></div>' +
    '<button class="end-turn-button" onclick="endTurn()">END TURN ▸<small>Space — foes act on their intents</small></button>' +
    (c.selected !== null || c.potionTargeting !== null
      ? '<div class="targeting-hint">🎯 Choose a target foe (click it)</div>' : '');
}
function combatHtml() {
  const incoming = incomingDamageTotal();
  return topbarHtml() + bannerHtml() + playerPanelHtml() + logHtml() +
    (incoming > 0 ? '<div class="incoming-strip">⚠ Incoming next: ' + incoming +
      ' damage — you have ' + G.combat.block + ' Block</div>' : '') +
    '<div class="foe-row">' + G.combat.foes.map(foeCardHtml).join('') + '</div>' +
    handHtml() + floaterHtml();
}
