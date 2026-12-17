import test from 'node:test';
import assert from 'node:assert/strict';
import * as rutModule from '../src/rut.js';
import { parseRut, isValidRut, normalizeRut, formatRut, maskRut, formatAsYouTypeRut } from '../src/rut.js';

// Public bodies, as printed in the URSEA registry of regulated companies
// (gub.uy), the RUPE documentation and ANCAP tender documents
// (comprasestatales.gub.uy). See docs/SOURCES.md.
const PUBLIC_BODIES = [
  '211763350018', // Intendencia de Montevideo
  '212472100013', // ANEP, Consejo de Educacion Tecnico Profesional
  '214125340012', // Ministerio de Ganaderia, Agricultura y Pesca
  '210475730011', // ANCAP
  '215119370019', // example in the RUPE documentation
];

// The check-digit function is private, so tests find the digit through the parser.
const completions = (body) => [...'0123456789'].filter((d) => parseRut(body + d).value.checkDigitMatches);

test('published public-body numbers match', () => {
  for (const rut of PUBLIC_BODIES) assert.equal(parseRut(rut).value.checkDigitMatches, true, rut);
});

test('value exposes the structure reported by DGI', () => {
  const { value } = parseRut('21-176335-001-8');
  assert.deepEqual(value, {
    type: 'rut', canonical: '211763350018', prefix: '21', series: '176335', suffix: '001',
    checkDigit: 8, checkDigitMatches: true, checkDigitStatus: 'unconfirmed', formatted: '21 176335 001 8',
  });
  assert.ok(Object.isFrozen(value));
});

test('eleven digits are read with the leading zero restored', () => {
  const body = '09000000001';
  const [digit] = completions(body);
  assert.notEqual(digit, undefined);
  assert.equal(normalizeRut(`${body.slice(1)}${digit}`), `${body}${digit}`);
});

// The rule is not official, so it must never be the reason to reject a number.
test('a check digit that does not match is reported, not rejected', () => {
  const { ok, value } = parseRut('211763350019');
  assert.equal(ok, true);
  assert.equal(value.checkDigitMatches, false);
  assert.equal(isValidRut('211763350019'), true);
  assert.equal(normalizeRut('21 176335 001 9'), '211763350019');
});

test('every single-digit substitution is flagged', () => {
  const valid = PUBLIC_BODIES[0];
  for (let i = 0; i < 12; i++) {
    for (let d = 0; d < 10; d++) {
      if (String(d) === valid[i]) continue;
      assert.equal(parseRut(valid.slice(0, i) + d + valid.slice(i + 1)).value.checkDigitMatches, false);
    }
  }
});

test('a body whose digit would be 10 matches no check digit', () => {
  let body;
  for (let n = 0; body === undefined; n++) {
    const candidate = `21${String(n).padStart(6, '0')}001`;
    if (completions(candidate).length === 0) body = candidate;
  }
  assert.deepEqual(completions(body), []);
  assert.equal(isValidRut(`${body}0`), true);
});

test('structure errors', () => {
  const code = (input) => parseRut(input).error?.code;
  assert.equal(code('2117633500'), 'INVALID_LENGTH');
  assert.equal(code('2117633500180'), 'INVALID_LENGTH');
  assert.equal(code('21176335001A'), 'INVALID_CHARACTERS');
  assert.equal(code(''), 'EMPTY');
  assert.equal(code(null), 'INVALID_TYPE');
  assert.equal(formatRut('1'), null);
  assert.equal(maskRut('1'), null);
  assert.equal(normalizeRut('1'), null);
  assert.throws(() => formatAsYouTypeRut(1), TypeError);
});

test('mask keeps at least three series digits hidden', () => {
  assert.equal(maskRut('211763350018'), '21 17**** *** *');
  assert.equal(maskRut('211763350018', { visible: 12 }), '21 176*** *** *');
  assert.equal(maskRut('211763350018', { visible: 0 }), '** ****** *** *');
});

test('format as you type', () => {
  assert.equal(formatAsYouTypeRut('21'), '21');
  assert.equal(formatAsYouTypeRut('211'), '21 1');
  assert.equal(formatAsYouTypeRut('211763350'), '21 176335 0');
  assert.equal(formatAsYouTypeRut('211763350018999'), '21 176335 001 8');
  assert.equal(formatRut('211763350018'), '21 176335 001 8');
});

// DGI reserved the algorithm to stop valid-looking numbers being manufactured.
test('there is no way to produce a RUT: no generator, no check-digit function', () => {
  assert.equal('generateRut' in rutModule, false);
  assert.equal('checkDigitRut' in rutModule, false);
});
