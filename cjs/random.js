'use strict';
// Generated from src/ by scripts/build-cjs.js. Do not edit.
// Randomness for test-data generators only; nothing here protects a secret.

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Node 18 does not expose globalThis.crypto in scripts, hence the fallback.
function defaultRandom() {
  if (globalThis.crypto?.getRandomValues) {
    return globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  }
  return Math.random();
}

// Returns a function giving integers in [0, n).
function integerSource(options) {
  const { rng, seed } = options ?? {};
  if (seed !== undefined && !Number.isInteger(seed)) throw new RangeError('seed must be an integer.');
  const random = rng ?? (seed === undefined ? defaultRandom : mulberry32(seed));
  return (n) => {
    const x = random();
    if (!(x >= 0 && x < 1)) throw new RangeError('rng must return a number in [0, 1).');
    return Math.floor(x * n);
  };
}

Object.assign(exports, { integerSource });
