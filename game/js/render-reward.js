'use strict';
/* Draft, shop, rest, event, start and end screens — every button here
   changes the run, there are no dead ends. */
function rewardHtml() {
  const reward = G.reward;
  const loot = ['<span class="loot-chip">🪙 +' + reward.gold + ' gold</span>'];
  if (reward.relic) {
    const relic = RELIC_BY_ID[reward.relic];
    loot.push('<span class="loot-chip">' + relic.glyph + ' RELIC: ' + esc(relic.name) +
      ' — ' + esc(relic.text) + '</span>');
  }
  if (reward.potion) {
    const potion = POTION_BY_ID[reward.potion];
    loot.push('<span class="loot-chip">' + potion.glyph + ' Potion: ' + esc(potion.name) + '</span>');
  }
  const cards = reward.cards.map(function (id, i) {
    return cardHtml(makeCardInstance(id), { onclick: 'chooseRewardCard(' + i + ')' });
  }).join('');
  return topbarHtml() + bannerHtml() +
    '<div class="center-card" style="top:57%"><h2>' + esc(reward.title) + '</h2>' +
    '<p class="sub">Draft 1 of 3 into your ' + G.deck.length + '-card deck — or skip and stay lean.</p>' +
    '<div class="reward-loot-row">' + loot.join('') + '</div>' +
    (cards ? '<div class="big-card-row">' + cards + '</div>' : '') +
    '<div><button class="ghost-button" onclick="skipRewardCard()">Skip card — keep the deck lean ▸</button></div>' +
    '</div>' + logHtml();
}
function shopHtml() {
  const shop = G.shop;
  const cards = shop.cards.map(function (item, i) {
    const afford = G.gold >= item.price && !item.sold;
    return '<div class="shop-item">' +
      cardHtml(makeCardInstance(item.id), { unaffordable: !afford }) +
      '<div><span class="price-tag' + (afford ? '' : ' cant') + '">' +
      (item.sold ? 'SOLD' : '🪙 ' + item.price) + '</span></div>' +
      (item.sold ? '' : '<button class="ghost-button" style="padding:7px 18px;font-size:15px" ' +
        (afford ? '' : 'disabled') + ' onclick="shopBuyCard(' + i + ')">Buy</button>') + '</div>';
  }).join('');
  const relic = shop.relic ? RELIC_BY_ID[shop.relic] : null;
  const potion = POTION_BY_ID[shop.potion];
  return topbarHtml() +
    '<div class="center-card" style="width:1180px;top:53%"><h2>§ THE ASH MARKET</h2>' +
    '<p class="sub">You have 🪙 ' + G.gold + ' gold. The clerk does not haggle; the furnace does not wait.</p>' +
    '<div class="shop-grid">' + cards + '</div>' +
    '<div class="shop-shelf">' +
    '<div class="shelf-item"><h4>' + (relic ? relic.glyph + ' ' + esc(relic.name) : 'Relic shelf empty') + '</h4>' +
      '<p>' + (relic ? esc(relic.text) : 'You own them all.') + '</p>' +
      '<button ' + (relic && !shop.relicSold && G.gold >= shop.relicPrice ? '' : 'disabled') +
      ' onclick="shopBuyRelic()">' + (shop.relicSold ? 'SOLD' : 'Buy relic · 🪙 ' + shop.relicPrice) + '</button></div>' +
    '<div class="shelf-item"><h4>' + potion.glyph + ' ' + esc(potion.name) + '</h4><p>' + esc(potion.text) + '</p>' +
      '<button ' + (!shop.potionSold && G.gold >= shop.potionPrice ? '' : 'disabled') +
      ' onclick="shopBuyPotion()">' + (shop.potionSold ? 'SOLD' : 'Buy potion · 🪙 ' + shop.potionPrice) + '</button></div>' +
    '<div class="shelf-item"><h4>♨ Card removal</h4><p>The moth eats one card from your deck, forever. Lean decks win.</p>' +
      '<button ' + (!shop.removeUsed && G.gold >= shop.removePrice ? '' : 'disabled') +
      ' onclick="startDeckPick(\'shop-remove\',\'Choose a card for the moth\')">' +
      (shop.removeUsed ? 'DONE' : 'Remove a card · 🪙 ' + shop.removePrice) + '</button></div>' +
    '</div><div><button class="primary-button" onclick="backToMap()">Leave the market ▸</button></div></div>' + logHtml();
}
function restHtml() {
  const healAmount = Math.round(G.maxHp * 0.3);
  return topbarHtml() +
    '<div class="center-card" style="width:760px"><h2>♨ A QUIET LANDING</h2>' +
    '<p class="sub">The bellows sigh. Somewhere above, a stamp is being inked with your name on it.</p>' +
    '<button class="choice-button" onclick="restHeal()">Rest by the flue<small>Heal ' + healAmount +
      ' HP (30% of max) — you are at ' + G.hp + '/' + G.maxHp + '.</small></button>' +
    '<button class="choice-button" onclick="restUpgrade()">Work the anvil<small>Upgrade one card in your ' +
      G.deck.length + '-card deck, permanently.</small></button>' +
    '</div>' + logHtml();
}
function eventHtml() {
  const event = G.event;
  const choices = event.choices.map(function (choice, i) {
    return '<button class="choice-button" onclick="chooseEvent(' + i + ')">' + esc(choice.label) + '</button>';
  }).join('');
  return topbarHtml() +
    '<div class="center-card" style="width:820px"><h2>? ' + esc(event.title) + '</h2>' +
    '<p class="sub">' + esc(event.body) + '</p>' + choices + '</div>' + logHtml();
}
function startHtml() {
  return topbarHtml() +
    '<div class="start-hero"><div class="start-copy">' +
    '<h1>EMBER LEDGER</h1>' +
    '<p class="tagline">Burn your own deck as fuel, climb 15 floors, and close your account with the Auditor-General.</p>' +
    '<ul>' +
    '<li><b>Read the intents</b> — every foe telegraphs its next move with numbers.</li>' +
    '<li><b>Burn cards on purpose</b> — the Burnt pile powers Ledger Strike, Ashen Choir and The Final Entry.</li>' +
    '<li><b>Four plans</b> — Burn, Smoke, Ash-Block and Heat — draft 1 of 3 after every fight.</li>' +
    '<li><b>Permadeath</b> — branching map of fights, elites, rests, shops and events; the boss ends the run.</li>' +
    '</ul>' +
    '<div class="spec-strip"><span>44 cards</span><span>16 foes</span><span>12 relics</span>' +
    '<span>6 potions</span><span>15 floors</span><span>3 elites</span><span>1 boss</span></div>' +
    '<div class="seed-row"><input id="seed-input" placeholder="seed word (optional)" maxlength="24">' +
    '<button class="primary-button" style="margin:0" onclick="startRunFromInput()">Begin the climb ▸</button></div>' +
    '<p style="font-size:13.5px;color:#6b4a1f;margin-top:10px">Mouse or keys 1–9 to play cards, Space ends the turn, D views your deck.</p>' +
    '</div><div class="start-keeper">' + keeperPortrait() +
    '<p>The Keeper, last auditor of the furnace-city.<br>Her deck is her fuel. Her fuel is her deck.</p></div></div>';
}
function endHtml(won) {
  const minutes = Math.max(1, Math.round((Date.now() - G.startedAt) / 60000));
  return topbarHtml() + bannerHtml() +
    '<div class="center-card" style="width:820px;top:54%"><h2>' +
    (won ? '♛ ACCOUNT CLOSED — YOU WIN' : '✝ THE LEDGER CLOSES') + '</h2>' +
    '<p class="sub">' + (won
      ? 'The Auditor-General stamps your page: PAID IN FULL. The furnace bows.'
      : 'Permadeath. The furnace keeps your deck and your name, in that order.') + '</p>' +
    '<div class="end-stats">' +
    '<div><b>' + Math.max(1, G.floor) + '/15</b><span>floor reached</span></div>' +
    '<div><b>' + G.kills + '</b><span>foes filed</span></div>' +
    '<div><b>' + G.cardsBurntRun + '</b><span>cards burnt</span></div>' +
    '<div><b>' + G.deck.length + '</b><span>deck size</span></div>' +
    '<div><b>' + G.relics.length + '</b><span>relics</span></div>' +
    '<div><b>' + minutes + 'm</b><span>run time</span></div></div>' +
    '<p style="font-size:15px">Seed <b>' + esc(G.seed) + '</b> — replay it, or let the furnace choose.</p>' +
    '<button class="primary-button" onclick="restartRun(true)">New run, same seed</button>' +
    '<button class="ghost-button" onclick="restartRun(false)">New run, new seed ▸</button>' +
    '</div>' + logHtml();
}
function deckOverlayHtml() {
  if (G.overlay !== 'deck') return '';
  const picking = G.pickMode !== null;
  const cards = G.deck.map(function (instance) {
    return cardHtml(instance, picking ? { onclick: 'deckPickCard(' + instance.uid + ')' } : {});
  }).join('');
  return '<div class="overlay-backdrop"><div class="deck-overlay"><h2>🂠 YOUR DECK — ' +
    G.deck.length + ' CARDS</h2><p class="sub">' +
    (picking ? esc(G.pickMode.title) + ' (click a card)' :
      'Every card you have drafted, bought or been cursed with.') + '</p>' +
    '<div class="deck-grid">' + cards + '</div>' +
    (picking ? '' : '<div style="text-align:center"><button class="primary-button" ' +
      'onclick="closeDeckOverlay()">Close (Esc)</button></div>') +
    '</div></div>';
}
function openDeckOverlay() { G.overlay = 'deck'; renderGame(); }
function closeDeckOverlay() { G.overlay = null; G.pickMode = null; renderGame(); }
