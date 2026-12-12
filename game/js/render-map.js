'use strict';
/* The branching climb: 15 floors of rooms, your path stamped in gold,
   reachable rooms glowing, the boss waiting at the top. */
function mapNodePosition(node) {
  const left = 300, right = 940, top = 96, bottom = 640;
  return {
    x: left + node.x * (right - left),
    y: bottom - ((node.floor - 1) / 14) * (bottom - top)
  };
}
function mapEdgesSvg() {
  const reachable = reachableNodeIds(G);
  let edges = '';
  G.map.forEach(function (row) {
    row.forEach(function (node) {
      const from = mapNodePosition(node);
      node.next.forEach(function (nextId) {
        const target = mapNodeById(G.map, nextId);
        const to = mapNodePosition(target);
        const travelled = node.done && target.done;
        const open = node.id === G.currentNodeId || (!G.currentNodeId && reachable.indexOf(target.id) >= 0);
        const stroke = travelled ? '#ffd166' : open ? '#ffe8b3' : 'rgba(255,243,214,.38)';
        const width = travelled || open ? 4 : 2.4;
        edges += '<path d="M' + from.x + ' ' + from.y + ' Q ' + ((from.x + to.x) / 2) + ' ' +
          ((from.y + to.y) / 2 - 8) + ' ' + to.x + ' ' + to.y + '" fill="none" stroke="' + stroke +
          '" stroke-width="' + width + '" stroke-dasharray="' + (travelled ? '0' : '7 6') + '"/>';
      });
    });
  });
  return edges;
}
function mapNodesSvg() {
  const reachable = reachableNodeIds(G);
  let nodes = '';
  G.map.forEach(function (row) {
    row.forEach(function (node) {
      const pos = mapNodePosition(node);
      const kind = ROOM_KINDS[node.kind];
      const isReachable = reachable.indexOf(node.id) >= 0;
      const isCurrent = node.id === G.currentNodeId;
      const radius = node.kind === 'boss' ? 27 : node.kind === 'elite' ? 19 : 16;
      const classes = ['map-node'];
      if (isReachable) classes.push('reachable');
      if (isCurrent) classes.push('current');
      if (node.done && !isCurrent) classes.push('done');
      nodes += '<g class="' + classes.join(' ') + '"' +
        (isReachable ? ' onclick="enterNode(\'' + node.id + '\')"' : '') + '>' +
        '<circle class="node-disc" cx="' + pos.x + '" cy="' + pos.y + '" r="' + radius +
          '" fill="' + kind.color + '" stroke="#2b1608" stroke-width="3"/>' +
        '<text x="' + pos.x + '" y="' + (pos.y + radius * 0.36) + '" text-anchor="middle" font-size="' +
          (radius * 1.05) + '" fill="#fff8e7" font-weight="bold">' + kind.glyph + '</text>' +
        '<text x="' + (pos.x + radius + 5) + '" y="' + (pos.y + 4.5) + '" font-size="12.5" ' +
          'fill="#fff3d6" font-weight="bold" style="text-shadow:0 1px 3px #000">' +
          (node.kind === 'boss' ? 'BOSS · FLOOR 15' : kind.label) + '</text>' +
        (isCurrent ? '<text x="' + pos.x + '" y="' + (pos.y - radius - 8) + '" text-anchor="middle" ' +
          'font-size="14" fill="#ffd166" font-weight="bold">▼ YOU</text>' : '') +
        '</g>';
    });
  });
  return nodes;
}
function mapLegendHtml() {
  const rows = ['fight', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss'].map(function (key) {
    const kind = ROOM_KINDS[key];
    return '<li><span style="color:' + kind.color + '">' + kind.glyph + '</span> ' + kind.label +
      (key === 'elite' ? ' — relic prize' : key === 'rest' ? ' — heal or upgrade' :
       key === 'boss' ? ' — floor 15, ends the run' : '') + '</li>';
  }).join('');
  return '<div class="map-legend"><h4>THE ROAD UP</h4><ul>' + rows + '</ul>' +
    '<p style="font-size:13px;margin-top:6px">Glowing rooms are reachable. ' +
    'Gold dashes are the road you took. Death is permanent.</p></div>';
}
function mapSideHtml() {
  const counts = deckSummaryCounts();
  const topCards = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })
    .slice(0, 6).map(function (key) {
      const id = key.replace('+', '');
      return '<li>' + counts[key] + '× ' + esc(CARD_BY_ID[id].name) + (key.endsWith('+') ? '+' : '') + '</li>';
    }).join('');
  const relicList = G.relics.length
    ? G.relics.map(function (id) { return '<li>' + RELIC_BY_ID[id].glyph + ' ' + esc(RELIC_BY_ID[id].name) + '</li>'; }).join('')
    : '<li>No relics yet — hunt an ELITE.</li>';
  return '<div class="map-side"><h4>YOUR LEDGER</h4>' +
    '<p>♥ ' + G.hp + '/' + G.maxHp + ' · 🪙 ' + G.gold + ' gold · 🂠 ' + G.deck.length + ' cards</p>' +
    '<p>Floor ' + Math.max(1, G.floor) + ' of 15 · ' + G.kills + ' kills · ' + G.cardsBurntRun + ' cards burnt</p>' +
    '<h4>DECK CORE</h4><ul>' + topCards + '</ul>' +
    '<h4>RELICS (' + G.relics.length + '/12)</h4><ul>' + relicList + '</ul></div>';
}
function mapHtml() {
  return topbarHtml() +
    '<div class="screen-panel">' +
    '<svg class="map-svg" viewBox="0 0 1280 666" preserveAspectRatio="none">' +
      mapEdgesSvg() + mapNodesSvg() + '</svg>' +
    '<div class="map-title"><h2>CHOOSE YOUR NEXT ROOM</h2>' +
    '<p>15 floors to the Auditor-General — every fork is a different run.</p></div>' +
    mapLegendHtml() + mapSideHtml() + '</div>' + floaterHtml();
}
