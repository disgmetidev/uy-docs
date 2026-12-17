import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTelefono, isValidTelefono, normalizeTelefono, formatTelefono, maskTelefono, formatAsYouTypeTelefono, generateTelefono } from '../src/telefono.js';

test('every spelling of a mobile number gives the same E.164', () => {
  for (const input of ['+598 99 123 456', '099123456', '0059899123456', '99123456', '099 123-456',
    '(+598) 99.123.456', '(099) 123 456']) {
    assert.equal(normalizeTelefono(input), '+59899123456', input);
  }
  assert.equal(normalizeTelefono('2 123 4567'), '+59821234567');
});

test('value', () => {
  const { value } = parseTelefono('099123456');
  assert.deepEqual(value, {
    type: 'telefono', kind: 'mobile', canonical: '+59899123456', nationalNumber: '99123456',
    e164: '+59899123456', formatted: '099 123 456', international: '+598 99 123 456',
  });
  assert.ok(Object.isFrozen(value));
});

test('kinds by leading digit', () => {
  const kind = (input) => parseTelefono(input).value?.kind;
  assert.equal(kind('21234567'), 'landline-montevideo');
  assert.equal(kind('42123456'), 'landline-interior');
  for (const b of '123456789') assert.equal(kind(`9${b}123456`), 'mobile');
  assert.equal(kind('90123456'), 'service');
  assert.equal(kind('090123456'), 'service');
});

test('non-geographic and short service numbers', () => {
  for (const [input, canonical, formatted] of [
    ['0800 1234', '8001234', '0800 1234'], ['8051234', '8051234', '0805 1234'],
    ['0900 1234', '9001234', '0900 1234'], ['09091234', '9091234', '0909 1234'],
    ['911', '911', '911'], ['104', '104', '104'],
  ]) {
    const { value } = parseTelefono(input);
    assert.equal(value.kind, 'service', input);
    assert.equal(value.canonical, canonical);
    assert.equal(value.formatted, formatted);
    assert.equal(value.e164, null);
    assert.equal(value.international, null);
    assert.equal(normalizeTelefono(canonical), canonical);
    assert.equal(formatTelefono(input, { style: 'international' }), null);
  }
});

test('rejections', () => {
  const code = (input) => parseTelefono(input).error?.code;
  for (const input of ['12345678', '31234567', '81234567', '0801 1234', '0804 1234', '999', '+54 11 1234 5678',
    '59899123456', '+598 099 123 456', '+598 800 1234']) {
    assert.ok(['UNSUPPORTED_FORMAT', 'INVALID_LENGTH'].includes(code(input)), `${input}: ${code(input)}`);
  }
  assert.equal(code('9912345'), 'UNSUPPORTED_FORMAT');
  assert.equal(code('991234567'), 'UNSUPPORTED_FORMAT');
  assert.equal(code('99+123456'), 'INVALID_CHARACTERS');
  assert.equal(code('++59899123456'), 'INVALID_CHARACTERS');
  assert.equal(code('+'), 'EMPTY');
  assert.equal(code('99 123 45a'), 'INVALID_CHARACTERS');
  assert.equal(code(99123456), 'INVALID_TYPE');
  assert.equal(isValidTelefono('999'), false);
  assert.equal(formatTelefono('999'), null);
  assert.equal(maskTelefono('999'), null);
  assert.throws(() => formatTelefono('099123456', { style: 'x' }), RangeError);
  assert.throws(() => formatAsYouTypeTelefono(1), TypeError);
});

test('format and mask', () => {
  assert.equal(formatTelefono('99123456'), '099 123 456');
  assert.equal(formatTelefono('99123456', { style: 'international' }), '+598 99 123 456');
  assert.equal(formatTelefono('21234567'), '2123 4567');
  assert.equal(formatTelefono('21234567', { style: 'international' }), '+598 2123 4567');
  assert.equal(maskTelefono('099123456'), '+598 99 *** 456');
  assert.equal(maskTelefono('099123456', { visible: 8 }), '+598 99 *** 456');
  assert.equal(maskTelefono('099123456', { visible: 0 }), '+598 99 *** ***');
  assert.equal(maskTelefono('099123456', { style: 'national' }), '099 *** 456');
  assert.equal(maskTelefono('21234567'), '+598 21** *567');
  assert.equal(maskTelefono('911'), '***');
  assert.equal(maskTelefono('0800 1234'), '0800 **34');
});

test('format as you type', () => {
  const run = (s) => formatAsYouTypeTelefono(s);
  assert.equal(run('0'), '0');
  assert.equal(run('099'), '099');
  assert.equal(run('0991'), '099 1');
  assert.equal(run('099123456999'), '099 123 456');
  assert.equal(run('99123456'), '99 123 456');
  assert.equal(run('2123456'), '2123 456');
  assert.equal(run('+'), '+');
  assert.equal(run('+59'), '+59');
  assert.equal(run('+59899'), '+598 99');
  assert.equal(run('+59899123456'), '+598 99 123 456');
  assert.equal(run('+59821234567'), '+598 2123 4567');
  assert.equal(run('0059899123456'), '+598 99 123 456');
  assert.equal(run('+5491112345678'), '+5491112345678');
  assert.equal(run('08001234'), '0800 1234');
  assert.equal(run('911'), '911');
});

test('generated values parse as the requested kind', () => {
  for (const kind of ['mobile', 'landline-montevideo', 'landline-interior']) {
    for (let seed = 0; seed < 100; seed++) {
      assert.equal(parseTelefono(generateTelefono({ seed, kind })).value.kind, kind);
    }
  }
  assert.equal(parseTelefono(generateTelefono({ seed: 1 })).value.kind, 'mobile');
  assert.throws(() => generateTelefono({ kind: 'service' }), RangeError);
});

test('a nine-digit 090 number is grouped like a mobile while typing', () => {
  assert.equal(formatAsYouTypeTelefono('090123456'), '090 123 456');
});
