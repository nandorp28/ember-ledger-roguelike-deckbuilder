'use strict';
/* Tiny WebAudio synth: card snaps, bell tolls and furnace rumbles.
   No audio files; the context only starts after a real user gesture. */
let audioContext = null;
function ensureAudio() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  } catch (err) { audioContext = null; }
  return audioContext;
}
function playTone(freq, seconds, type, gain, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  amp.gain.setValueAtTime(gain || 0.06, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(amp); amp.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + seconds + 0.02);
}
function soundCardSnap() { playTone(660, 0.09, 'triangle', 0.05, 990); }
function soundHit() { playTone(160, 0.16, 'sawtooth', 0.07, 70); }
function soundBlock() { playTone(320, 0.14, 'square', 0.035, 240); }
function soundBurn() { playTone(220, 0.32, 'sawtooth', 0.045, 880); }
function soundBell() { playTone(523, 0.5, 'sine', 0.07); playTone(784, 0.4, 'sine', 0.04); }
function soundCoin() { playTone(1180, 0.12, 'triangle', 0.05, 1560); }
function soundHurt() { playTone(110, 0.25, 'sawtooth', 0.08, 60); }
