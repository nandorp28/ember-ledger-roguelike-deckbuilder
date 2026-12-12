'use strict';
/* The climb: 15 floors of branching rooms, ending at the Auditor-General.
   Node x positions are 0..1 across the page; edges always step one floor up. */
const ROOM_KINDS = {
  fight: { glyph: '⚔', label: 'Fight', color: '#e4572e' },
  elite: { glyph: '♞', label: 'ELITE', color: '#b5179e' },
  rest: { glyph: '♨', label: 'Rest', color: '#2a9d8f' },
  shop: { glyph: '§', label: 'Shop', color: '#e9c46a' },
  event: { glyph: '?', label: 'Event', color: '#7b6fd6' },
  treasure: { glyph: '⬢', label: 'Relic', color: '#f4a261' },
  boss: { glyph: '♛', label: 'BOSS', color: '#d00000' },
  start: { glyph: '⌂', label: 'Gate', color: '#8ecae6' }
};
function roomKindForFloor(rng, floor) {
  if (floor === 1) return 'fight';
  if (floor === 14) return rng.chance(0.75) ? 'rest' : 'shop';
  if (floor === 8) return rng.chance(0.6) ? 'treasure' : 'event';
  const roll = rng.float();
  if (floor >= 5 && roll < 0.14) return 'elite';
  if (roll < 0.52) return 'fight';
  if (roll < 0.66) return 'event';
  if (roll < 0.78) return 'rest';
  if (roll < 0.90) return 'shop';
  return 'treasure';
}
function generateRunMap(rng) {
  const floors = [];
  let serial = 0;
  for (let floor = 1; floor <= 15; floor++) {
    const width = floor === 15 ? 1 : (floor % 3 === 0 ? 4 : 3);
    const row = [];
    for (let i = 0; i < width; i++) {
      const spread = width === 1 ? 0.5 : 0.24 + (0.52 * i) / (width - 1);
      row.push({
        id: 'n' + (serial++), floor: floor,
        kind: floor === 15 ? 'boss' : roomKindForFloor(rng, floor),
        x: Math.min(0.92, Math.max(0.08, spread + (rng.float() - 0.5) * 0.07)),
        next: [], done: false
      });
    }
    floors.push(row);
  }
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f], above = floors[f + 1];
    here.forEach(function (node) {
      const sorted = above.slice().sort(function (a, b) {
        return Math.abs(a.x - node.x) - Math.abs(b.x - node.x);
      });
      node.next.push(sorted[0].id);
      if (sorted[1] && Math.abs(sorted[1].x - node.x) < 0.3 && rng.chance(0.5)) node.next.push(sorted[1].id);
    });
    above.forEach(function (target) {
      const reached = here.some(function (n) { return n.next.indexOf(target.id) >= 0; });
      if (!reached) {
        const nearest = here.slice().sort(function (a, b) {
          return Math.abs(a.x - target.x) - Math.abs(b.x - target.x);
        })[0];
        nearest.next.push(target.id);
      }
    });
  }
  return floors;
}
function mapNodeById(map, id) {
  for (let f = 0; f < map.length; f++) {
    for (let i = 0; i < map[f].length; i++) {
      if (map[f][i].id === id) return map[f][i];
    }
  }
  return null;
}
function reachableNodeIds(run) {
  if (!run.currentNodeId) return run.map[0].map(function (n) { return n.id; });
  const current = mapNodeById(run.map, run.currentNodeId);
  return current ? current.next.slice() : [];
}
