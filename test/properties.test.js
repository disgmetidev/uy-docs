import test from 'node:test';
import assert from 'node:assert/strict';
import * as lib from '../src/index.js';

const NAMES = ['Ci', 'Rut', 'Matricula', 'Telefono'];

// RUT has no generator, so its samples are published public-body numbers.
const RUTS = ['211763350018', '212472100013', '214125340012', '210475730011', '215119370019'];
const sample = (name, seed) => (name === 'Rut' ? RUTS[seed % RUTS.length] : lib[`generate${name}`]({ seed }));

test('normalize is idempotent and format is its inverse on valid values', () => {
  for (const name of NAMES) {
    for (let seed = 0; seed < 1000; seed++) {
      const value = sample(name, seed);
      const canonical = lib[`normalize${name}`](value);
      assert.notEqual(canonical, null);
      assert.equal(lib[`normalize${name}`](canonical), canonical);
      assert.equal(lib[`normalize${name}`](lib[`format${name}`](canonical)), canonical);
      const typed = lib[`formatAsYouType${name}`](canonical);
      assert.equal(lib[`formatAsYouType${name}`](typed), typed);
    }
  }
});

test('mask always hides at least two digits', () => {
  for (const name of NAMES) {
    for (let seed = 0; seed < 200; seed++) {
      const masked = lib[`mask${name}`](sample(name, seed), { visible: 1000 });
      assert.ok(masked.split('*').length - 1 >= 2, masked);
    }
  }
});

test('errors never echo the input', () => {
  const inputs = ['1.234.567-3', '211763350019', 'QWE99999', '+54 911 5555 4444', 'secret-4821'];
  for (const name of NAMES) {
    for (const input of inputs) {
      const result = lib[`parse${name}`](input);
      if (result.ok) continue;
      assert.ok(Object.isFrozen(result) && Object.isFrozen(result.error));
      assert.doesNotMatch(result.error.message, /4821|5555|9999|4567|763350/);
    }
  }
});

test('detectDocument returns every candidate', () => {
  const types = (input) => lib.detectDocument(input).map((c) => c.type);
  assert.deepEqual(types(`2123456${lib.checkDigitCi('2123456')}`), ['ci', 'telefono']);
  assert.deepEqual(types('099 123 456'), ['telefono']);
  assert.deepEqual(types('211763350018'), ['rut']);
  assert.deepEqual(types('abc 1234'), ['matricula']);
  assert.deepEqual(types('nothing here'), []);
  assert.deepEqual(types('x'.repeat(1000)), []);
  assert.ok(Object.isFrozen(lib.detectDocument('099123456')));
  assert.throws(() => lib.detectDocument(5), TypeError);
});

test('detectDocument says whether a RUT check digit matched', () => {
  const rut = (input) => lib.detectDocument(input).find((c) => c.type === 'rut').checkDigit;
  assert.equal(rut('211763350018'), 'matched-unconfirmed');
  assert.equal(rut('211763350019'), 'mismatched-unconfirmed');
});
