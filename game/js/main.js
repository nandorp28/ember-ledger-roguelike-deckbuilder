'use strict';
/* Boot, screen dispatch, keyboard play and stage scaling.
   44 cards · 16 foes · 12 relics · 15 floors · 1 boss. */
function renderGame() {
  const stage = document.getElementById('stage');
  let html = '';
  if (G.screen === 'start') html = startHtml();
  else if (G.screen === 'map') html = mapHtml();
  else if (G.screen === 'combat') html = combatHtml();
  else if (G.screen === 'reward') html = rewardHtml();
  else if (G.screen === 'shop') html = shopHtml();
  else if (G.screen === 'rest') html = restHtml();
  else if (G.screen === 'event') html = eventHtml();
  else if (G.screen === 'victory') html = endHtml(true);
  else if (G.screen === 'dead') html = endHtml(false);
  stage.innerHTML = html + deckOverlayHtml();
  fitStageToWindow();
}
function fitStageToWindow() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = 'scale(' + scale + ')';
}
function startRunFromInput() {
  const input = document.getElementById('seed-input');
  const seed = input && input.value.trim() ? input.value.trim() : null;
  ensureAudio();
  soundBell();
  newRun(seed);
  G.screen = 'map';
  showBanner('FLOOR 1 — CHOOSE A ROOM', 'Glowing rooms are reachable. The boss waits on floor 15.');
  renderGame();
}
function restartRun(sameSeed) {
  const seed = sameSeed ? G.seed : null;
  ensureAudio();
  newRun(seed);
  G.screen = 'map';
  renderGame();
}
function handleKeydown(event) {
  if (!G) return;
  if (event.key === 'Escape') {
    if (G.overlay) closeDeckOverlay();
    else if (G.combat) { G.combat.selected = null; G.combat.potionTargeting = null; renderGame(); }
    return;
  }
  if (event.key === 'd' || event.key === 'D') {
    if (G.overlay) closeDeckOverlay(); else openDeckOverlay();
    return;
  }
  if (G.screen !== 'combat' || G.overlay) return;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    endTurn();
    return;
  }
  const number = parseInt(event.key, 10);
  if (number >= 1 && number <= 9) clickHandCard(number - 1);
}
function bootGame() {
  window.addEventListener('resize', fitStageToWindow);
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('pointerdown', ensureAudio, { once: true });
  if (!applyShotParam()) {
    newRun('ember-ledger-7');
    G.screen = 'start';
    G.banner = null;
  }
  renderGame();
}
bootGame();
