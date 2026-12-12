'use strict';
/* Deterministic seeded random: every run is reproducible from its seed word. */
function hashSeedWord(word) {
  let h = 2166136261;
  const text = String(word || 'ember');
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function makeRng(seedWord) {
  let state = hashSeedWord(seedWord) || 123456789;
  function nextFloat() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  }
  return {
    float: nextFloat,
    int: function (lo, hi) { return lo + Math.floor(nextFloat() * (hi - lo + 1)); },
    pick: function (list) { return list[Math.floor(nextFloat() * list.length)]; },
    chance: function (p) { return nextFloat() < p; },
    shuffle: function (list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
      }
      return copy;
    }
  };
}
function randomSeedWord(rng) {
  const first = ['ash', 'coal', 'ember', 'soot', 'kiln', 'flue', 'cinder', 'brass'];
  const second = ['ledger', 'bell', 'moth', 'ledger', 'vault', 'stair', 'oven', 'key'];
  return rng.pick(first) + '-' + rng.pick(second) + '-' + rng.int(10, 99);
}
