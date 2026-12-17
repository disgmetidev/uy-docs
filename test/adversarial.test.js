import test from 'node:test';
import assert from 'node:assert/strict';
import * as lib from '../src/index.js';

const NAMES = ['Ci', 'Rut', 'Matricula', 'Telefono'];

const HOSTILE = [
  '1'.repeat(1 << 20),
  '.-'.repeat(1 << 19),
  '('.repeat(1 << 20),
  '１２３４５６７２', // full-width digits
  '١٢٣٤٥٦٧٢', // Arabic-Indic digits
  '‮12345672',
  '1234567‏2',
  '1234567\u00002',
  '12345672\n',
  '1234567 2',
  '__proto__',
  'constructor',
];

test('hostile strings are rejected quickly and without throwing', () => {
  const start = process.hrtime.bigint();
  for (let round = 0; round < 50; round++) {
    for (const name of NAMES) {
      for (const input of HOSTILE) {
        assert.equal(lib[`parse${name}`](input).ok, false);
        assert.equal(lib[`isValid${name}`](input), false);
        assert.equal(lib[`normalize${name}`](input), null);
        assert.equal(lib[`format${name}`](input), null);
        assert.equal(lib[`mask${name}`](input), null);
        lib[`formatAsYouType${name}`](input);
        lib.detectDocument(input);
      }
    }
  }
  const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
  assert.ok(elapsedMs < 2000, `${elapsedMs} ms`);
});

test('objects with hostile conversions are never coerced', () => {
  let calls = 0;
  const trap = { toString: () => { calls++; return '12345672'; }, valueOf: () => { calls++; return 1; } };
  const proto = JSON.parse('{"__proto__": {"visible": 9}}');
  for (const name of NAMES) {
    assert.equal(lib[`parse${name}`](trap).error.code, 'INVALID_TYPE');
    assert.equal(lib[`parse${name}`](proto).error.code, 'INVALID_TYPE');
    assert.throws(() => lib[`isValid${name}`](trap), TypeError);
    assert.throws(() => lib[`formatAsYouType${name}`](trap), TypeError);
  }
  assert.throws(() => lib.detectDocument(trap), TypeError);
  assert.equal(calls, 0);
  assert.equal({}.visible, undefined);
});
