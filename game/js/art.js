'use strict';
/* All art is drawn here as layered SVG shapes: no image files, no network.
   Each foe kind gets a silhouette, a face and a tell; each card suit gets
   its own little scene so a hand reads at a glance. */
function svgWrap(viewBox, inner, cls) {
  return '<svg class="' + (cls || 'art-svg') + '" viewBox="' + viewBox +
    '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + inner + '</svg>';
}
function flameShape(cx, cy, s, fill) {
  return '<path d="M' + cx + ' ' + (cy - 34 * s) + ' C ' + (cx + 20 * s) + ' ' + (cy - 8 * s) +
    ' ' + (cx + 16 * s) + ' ' + (cy + 16 * s) + ' ' + cx + ' ' + (cy + 24 * s) +
    ' C ' + (cx - 16 * s) + ' ' + (cy + 16 * s) + ' ' + (cx - 20 * s) + ' ' + (cy - 8 * s) +
    ' ' + cx + ' ' + (cy - 34 * s) + ' Z" fill="' + fill + '"/>';
}
function eyePair(cx, cy, gap, r, fill) {
  return '<circle cx="' + (cx - gap) + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"/>' +
    '<circle cx="' + (cx + gap) + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"/>' +
    '<circle cx="' + (cx - gap + r * 0.35) + '" cy="' + (cy - r * 0.35) + '" r="' + (r * 0.38) + '" fill="#fff8e7"/>' +
    '<circle cx="' + (cx + gap + r * 0.35) + '" cy="' + (cy - r * 0.35) + '" r="' + (r * 0.38) + '" fill="#fff8e7"/>';
}
function wingShape(cx, cy, s, fill, flip) {
  const d = flip ? -1 : 1;
  return '<path d="M' + cx + ' ' + cy + ' C ' + (cx + 52 * s * d) + ' ' + (cy - 44 * s) + ' ' +
    (cx + 66 * s * d) + ' ' + (cy + 6 * s) + ' ' + (cx + 30 * s * d) + ' ' + (cy + 26 * s) +
    ' C ' + (cx + 14 * s * d) + ' ' + (cy + 16 * s) + ' ' + cx + ' ' + (cy + 10 * s) + ' ' + cx + ' ' + cy +
    ' Z" fill="' + fill + '" opacity="0.92"/>' +
    '<circle cx="' + (cx + 38 * s * d) + '" cy="' + (cy - 8 * s) + '" r="' + 7 * s + '" fill="#fff3d6" opacity="0.85"/>';
}
function foePortrait(foe) {
  const h = foe.hue;
  const body = 'hsl(' + h + ',62%,46%)', dark = 'hsl(' + h + ',58%,27%)';
  const pale = 'hsl(' + h + ',78%,78%)', glow = '#ffd166';
  let inner = '<ellipse cx="100" cy="172" rx="62" ry="12" fill="rgba(20,12,4,.35)"/>';
  const kind = foe.art;
  if (kind === 'moth' || kind === 'matron' || kind === 'bat') {
    inner += wingShape(96, 92, 1.25, body, false) + wingShape(104, 92, 1.25, body, true);
    inner += '<ellipse cx="100" cy="104" rx="27" ry="44" fill="' + dark + '"/>';
    inner += '<path d="M88 62 Q70 30 52 26 M112 62 Q130 30 148 26" stroke="' + dark + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    inner += '<circle cx="52" cy="26" r="7" fill="' + glow + '"/><circle cx="148" cy="26" r="7" fill="' + glow + '"/>';
    inner += eyePair(100, 92, 12, 7, glow);
    if (kind === 'matron') inner += '<path d="M78 52 L88 30 L100 48 L112 30 L122 52 Z" fill="#ffd166" stroke="#8a5a00" stroke-width="2"/>';
  } else if (kind === 'hound' || kind === 'fox') {
    inner += '<ellipse cx="100" cy="122" rx="58" ry="36" fill="' + body + '"/>';
    inner += '<path d="M52 96 L34 52 L72 74 Z M148 96 L166 52 L128 74 Z" fill="' + dark + '"/>';
    inner += '<circle cx="100" cy="94" r="40" fill="' + body + '"/>';
    inner += '<ellipse cx="100" cy="116" rx="20" ry="14" fill="' + pale + '"/>';
    inner += eyePair(100, 88, 15, 6, '#241203');
    inner += '<path d="M88 124 L94 136 L100 124 L106 136 L112 124" fill="#fff8e7"/>';
    inner += flameShape(100, 40, 0.55, '#ff8c42') + flameShape(100, 44, 0.32, '#ffd166');
  } else if (kind === 'tortoise' || kind === 'golem' || kind === 'knight') {
    inner += '<path d="M38 156 L48 76 Q100 34 152 76 L162 156 Z" fill="' + body + '"/>';
    inner += '<path d="M58 150 L64 88 Q100 60 136 88 L142 150 Z" fill="' + dark + '"/>';
    inner += '<rect x="76" y="104" width="48" height="40" rx="8" fill="#2b1608"/>';
    inner += flameShape(100, 126, 0.8, '#ff8c42') + flameShape(100, 130, 0.45, '#ffd166');
    inner += '<circle cx="100" cy="62" r="24" fill="' + pale + '"/>' + eyePair(100, 60, 9, 5, '#241203');
    inner += '<rect x="30" y="52" width="14" height="54" rx="6" fill="' + dark + '"/><rect x="156" y="52" width="14" height="54" rx="6" fill="' + dark + '"/>';
    if (kind === 'knight') inner += '<path d="M84 40 L100 14 L116 40 Z" fill="#ffd166"/>';
  } else if (kind === 'auditor' || kind === 'grandclerk' || kind === 'clerk' || kind === 'cultist' || kind === 'ringer') {
    inner += '<path d="M58 168 L68 92 Q100 72 132 92 L142 168 Z" fill="' + dark + '"/>';
    inner += '<path d="M84 92 L100 140 L116 92 L108 84 L92 84 Z" fill="#f7ead1"/>';
    inner += '<circle cx="100" cy="58" r="30" fill="' + pale + '"/>';
    inner += '<path d="M66 48 Q100 14 134 48 L126 34 Q100 22 74 34 Z" fill="' + body + '"/>';
    inner += eyePair(100, 58, 11, 5.5, '#241203');
    inner += '<path d="M86 76 Q100 84 114 76" stroke="#5a3210" stroke-width="4" fill="none" stroke-linecap="round"/>';
    inner += '<rect x="126" y="104" width="42" height="52" rx="4" fill="#f7ead1" stroke="' + dark + '" stroke-width="3" transform="rotate(8 147 130)"/>';
    inner += '<path d="M134 118 h26 M134 130 h26 M134 142 h18" stroke="#8a6a3b" stroke-width="3"/>';
    inner += '<circle cx="58" cy="122" r="15" fill="#d00000"/><text x="58" y="129" text-anchor="middle" font-size="16" fill="#fff3d6" font-weight="bold">§</text>';
    if (kind === 'auditor') {
      inner += '<path d="M72 30 L84 6 L100 24 L116 6 L128 30 Z" fill="#ffd166" stroke="#8a5a00" stroke-width="2"/>';
      inner += flameShape(40, 70, 0.7, '#ff8c42') + flameShape(160, 70, 0.7, '#ff8c42');
    }
    if (kind === 'cultist' || kind === 'ringer') inner += flameShape(100, 16, 0.6, '#ffb703');
  } else if (kind === 'widow') {
    inner += '<path d="M100 26 Q150 70 142 168 L58 168 Q50 70 100 26 Z" fill="' + dark + '"/>';
    inner += '<circle cx="100" cy="74" r="27" fill="' + pale + '"/>' + eyePair(100, 72, 10, 5.5, '#241203');
    inner += '<path d="M64 120 Q30 140 22 168 M136 120 Q170 140 178 168" stroke="' + body + '" stroke-width="9" fill="none" stroke-linecap="round"/>';
    inner += '<circle cx="100" cy="124" r="13" fill="' + body + '"/><circle cx="100" cy="124" r="6" fill="' + glow + '"/>';
  } else {
    inner += '<ellipse cx="100" cy="112" rx="46" ry="54" fill="' + body + '"/>';
    inner += '<path d="M62 76 L44 34 L82 58 Z M138 76 L156 34 L118 58 Z" fill="' + dark + '"/>';
    inner += eyePair(100, 98, 16, 8, glow);
    inner += '<path d="M78 132 Q100 146 122 132" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round"/>';
    inner += flameShape(100, 52, 0.85, '#ff8c42') + flameShape(100, 58, 0.48, '#ffd166');
    inner += '<circle cx="58" cy="128" r="12" fill="' + dark + '"/><circle cx="142" cy="128" r="12" fill="' + dark + '"/>';
  }
  return svgWrap('0 0 200 185', inner, 'foe-svg');
}
function keeperPortrait() {
  let inner = '<ellipse cx="100" cy="172" rx="58" ry="11" fill="rgba(20,12,4,.35)"/>';
  inner += '<path d="M56 168 L66 94 Q100 74 134 94 L144 168 Z" fill="#14535c"/>';
  inner += '<path d="M82 94 L100 146 L118 94 L109 86 L91 86 Z" fill="#f7ead1"/>';
  inner += '<circle cx="100" cy="58" r="29" fill="#f2c79b"/>';
  inner += '<path d="M68 52 Q72 20 100 18 Q128 20 132 52 Q116 38 100 40 Q84 38 68 52Z" fill="#3a2410"/>';
  inner += eyePair(100, 58, 11, 5.5, '#241203');
  inner += '<path d="M88 76 Q100 82 112 76" stroke="#8a4b1d" stroke-width="4" fill="none" stroke-linecap="round"/>';
  inner += '<rect x="128" y="96" width="44" height="56" rx="5" fill="#8a3324" transform="rotate(7 150 124)"/>';
  inner += '<rect x="135" y="103" width="30" height="42" rx="3" fill="#f7ead1" transform="rotate(7 150 124)"/>';
  inner += flameShape(48, 96, 0.95, '#ff8c42') + flameShape(48, 102, 0.55, '#ffd166');
  inner += '<path d="M38 118 h20 l-4 26 h-12 Z" fill="#5a3210"/>';
  return svgWrap('0 0 200 185', inner, 'foe-svg');
}
function cardArtwork(suit) {
  const sky = '<rect width="120" height="74" fill="hsl(196,52%,24%)"/>' +
    '<circle cx="98" cy="16" r="10" fill="#ffe8b3"/><circle cx="24" cy="14" r="2.4" fill="#fff3d6"/>' +
    '<circle cx="52" cy="10" r="1.8" fill="#fff3d6"/><circle cx="76" cy="24" r="1.8" fill="#fff3d6"/>';
  const ground = '<path d="M0 62 Q30 50 60 60 T120 58 V74 H0Z" fill="hsl(24,45%,26%)"/>';
  let scene = '';
  if (suit === 'flame') {
    scene = flameShape(60, 44, 1.05, '#ff8c42') + flameShape(60, 50, 0.62, '#ffd166') +
      '<rect x="34" y="60" width="52" height="7" rx="3" fill="#5a3210" transform="rotate(-6 60 63)"/>' +
      '<rect x="34" y="60" width="52" height="7" rx="3" fill="#7a451a" transform="rotate(7 60 63)"/>';
  } else if (suit === 'shield') {
    scene = '<path d="M60 10 L92 20 V42 Q92 62 60 70 Q28 62 28 42 V20Z" fill="#2a9d8f" stroke="#d9f2ec" stroke-width="3"/>' +
      flameShape(60, 42, 0.62, '#ffd166');
  } else if (suit === 'ledger') {
    scene = '<rect x="30" y="12" width="60" height="50" rx="5" fill="#f7ead1" stroke="#8a3324" stroke-width="4"/>' +
      '<path d="M40 26 h40 M40 36 h40 M40 46 h26" stroke="#8a6a3b" stroke-width="3.4"/>' +
      '<circle cx="80" cy="52" r="10" fill="#d00000"/><text x="80" y="57" text-anchor="middle" font-size="12" fill="#fff3d6" font-weight="bold">§</text>';
  } else if (suit === 'smoke') {
    scene = '<path d="M34 64 Q20 44 38 36 Q26 22 46 14" stroke="#cfd8dc" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M64 64 Q52 42 72 34 Q60 20 80 12" stroke="#90a4ae" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>' +
      flameShape(96, 56, 0.55, '#ff8c42');
  } else if (suit === 'bell') {
    scene = '<path d="M60 8 v8 M38 54 Q40 24 60 18 Q80 24 82 54 L88 62 H32Z" fill="#e9c46a" stroke="#8a5a00" stroke-width="3"/>' +
      '<circle cx="60" cy="66" r="6" fill="#8a5a00"/><path d="M24 30 Q16 44 24 58 M96 30 Q104 44 96 58" stroke="#ffe8b3" stroke-width="3.4" fill="none"/>';
  } else if (suit === 'moth') {
    scene = wingShape(57, 40, 0.62, '#b5179e', false) + wingShape(63, 40, 0.62, '#7b2d8b', true) +
      '<ellipse cx="60" cy="44" rx="9" ry="19" fill="#3a2410"/>' + eyePair(60, 34, 5, 3.4, '#ffd166');
  } else {
    scene = '<circle cx="60" cy="40" r="24" fill="none" stroke="#e9c46a" stroke-width="9" stroke-dasharray="10 7"/>' +
      '<circle cx="60" cy="40" r="10" fill="#14535c" stroke="#ffe8b3" stroke-width="3"/>' +
      flameShape(60, 42, 0.4, '#ffd166');
  }
  return svgWrap('0 0 120 74', sky + scene + ground, 'card-art-svg');
}
