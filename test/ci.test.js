import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCi, isValidCi, normalizeCi, formatCi, maskCi, formatAsYouTypeCi, checkDigitCi, generateCi } from '../src/ci.js';

test('reference case 1.234.567-2 in every spelling', () => {
  for (const input of ['1.234.567-2', '12345672', ' 1 234 567 2 ', '1234567-2', '1-234-567-2']) {
    assert.equal(normalizeCi(input), '12345672', input);
  }
  const { ok, value } = parseCi('12345672');
  assert.equal(ok, true);
  assert.deepEqual(value, {
    type: 'ci', canonical: '12345672', base: '1234567', checkDigit: 2,
    rule: 'seven-digit', formatted: '1.234.567-2',
  });
  assert.ok(Object.isFrozen(value));
});

// Independent formulation: the weights complemented to 10, added without the
// final subtraction. (10 - w)*d and -w*d are congruent modulo 10.
function complementDigit(base) {
  const weights = [8, 1, 2, 3, 4, 7, 6];
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += weights[i] * (base.charCodeAt(i) - 48);
  return sum % 10;
}

test('all 10,000,000 seven-digit bases agree with the second formulation and round-trip', () => {
  let failures = 0;
  for (let n = 0; n < 10_000_000; n++) {
    const base = String(n).padStart(7, '0');
    const digit = checkDigitCi(base);
    if (digit !== complementDigit(base)) failures++;
    if (n < 100_000) continue;
    const canonical = `${n}${digit}`;
    if (normalizeCi(formatCi(canonical)) !== canonical) failures++;
  }
  assert.equal(failures, 0);
});

test('six-digit bases are accepted and flagged as legacy', () => {
  const digit = checkDigitCi('123456');
  assert.equal(digit, checkDigitCi('0123456'));
  // The 1,2,3,4,7,6 weights quoted elsewhere give the same digit.
  assert.equal(digit, [1, 2, 3, 4, 7, 6].reduce((s, w, i) => s + w * (i + 1), 0) % 10);
  const { value } = parseCi(`123.456-${digit}`);
  assert.equal(value.rule, 'legacy-unverified');
  assert.equal(value.base, '123456');
  assert.equal(value.formatted, `123.456-${digit}`);
  assert.equal(normalizeCi(`0123456-${digit}`), `123456${digit}`);
});

test('rejections carry stable codes', () => {
  const code = (input) => parseCi(input).error?.code;
  assert.equal(code('1.234.567-3'), 'INVALID_CHECK_DIGIT');
  assert.equal(code(''), 'EMPTY');
  assert.equal(code(' .- '), 'EMPTY');
  assert.equal(code('123456'), 'INVALID_LENGTH');
  assert.equal(code('123456789'), 'INVALID_LENGTH');
  assert.equal(code('00123456'), 'INVALID_LENGTH');
  assert.equal(code('1234567a'), 'INVALID_CHARACTERS');
  assert.equal(code('CI: 12345672'), 'INVALID_CHARACTERS');
  assert.equal(code('1'.repeat(65)), 'TOO_LONG');
  assert.equal(code(12345672), 'INVALID_TYPE');
});

test('non-result functions throw TypeError on non-strings', () => {
  for (const fn of [isValidCi, normalizeCi, formatCi, maskCi, formatAsYouTypeCi, checkDigitCi]) {
    for (const bad of [12345672, null, undefined, {}, ['12345672']]) {
      assert.throws(() => fn(bad), TypeError);
    }
  }
  assert.equal(isValidCi('12345672'), true);
  assert.equal(isValidCi('12345673'), false);
  assert.equal(formatCi('x'), null);
  assert.equal(maskCi('x'), null);
  assert.equal(checkDigitCi('12345'), null);
  assert.equal(checkDigitCi('1.234.567'), 2);
});

test('mask never shows more than base length minus three', () => {
  assert.equal(maskCi('12345672'), '1.234.***-*');
  assert.equal(maskCi('12345672', { visible: 99 }), '1.234.***-*');
  assert.equal(maskCi('12345672', { visible: 1 }), '1.***.***-*');
  assert.equal(maskCi('12345672', { visible: 0 }), '*.***.***-*');
  assert.equal(maskCi(`123456${checkDigitCi('123456')}`), '123.***-*');
  for (const bad of [-1, 1.5, '4', NaN]) assert.throws(() => maskCi('12345672', { visible: bad }), RangeError);
});

test('format as you type', () => {
  const steps = ['1', '1.2', '1.23', '1.234', '1.234.5', '1.234.56', '1.234.567', '1.234.567-2'];
  steps.forEach((expected, i) => assert.equal(formatAsYouTypeCi('12345672'.slice(0, i + 1)), expected));
  assert.equal(formatAsYouTypeCi(''), '');
  assert.equal(formatAsYouTypeCi('CI 1.234.567-2 999'), '1.234.567-2');
  assert.equal(formatAsYouTypeCi('123.456-7'), '123.456-7');
});

test('generated values are valid and reproducible with a seed', () => {
  assert.equal(generateCi({ seed: 7 }), generateCi({ seed: 7 }));
  for (let seed = 0; seed < 500; seed++) assert.ok(isValidCi(generateCi({ seed })));
  assert.equal(generateCi({ rng: () => 0 }), `1000000${checkDigitCi('1000000')}`);
  assert.equal(generateCi({ rng: () => 0.9999999999 }), `9999999${checkDigitCi('9999999')}`);
  assert.ok(isValidCi(generateCi()));
  assert.throws(() => generateCi({ rng: () => 1 }), RangeError);
  assert.throws(() => generateCi({ seed: 1.5 }), RangeError);
});

test('generators still work where globalThis.crypto is missing', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true });
  try {
    assert.ok(isValidCi(generateCi()));
  } finally {
    // Node 18 scripts have no globalThis.crypto, so there may be nothing to restore.
    if (descriptor) Object.defineProperty(globalThis, 'crypto', descriptor);
    else delete globalThis.crypto;
  }
});
