'use strict';
// Generated from src/ by scripts/build-cjs.js. Do not edit.
// Free text can fit several document types (eight digits may be a cedula or a
// landline), so every candidate is returned and none is ranked as certain.

const { assertString } = require('./shared.js');
const { parseCi } = require('./ci.js');
const { parseRut } = require('./rut.js');
const { parseMatricula } = require('./matricula.js');
const { parseTelefono } = require('./telefono.js');

function detectDocument(input) {
  assertString(input);
  const candidates = [];
  for (const parse of [parseCi, parseRut, parseMatricula, parseTelefono]) {
    const { value } = parse(input);
    if (!value) continue;
    const { type, canonical, formatted } = value;
    let checkDigit = 'none';
    if (type === 'ci') checkDigit = 'matched';
    if (type === 'rut') checkDigit = `${value.checkDigitMatches ? 'matched' : 'mismatched'}-unconfirmed`;
    candidates.push(Object.freeze({ type, canonical, formatted, checkDigit }));
  }
  return Object.freeze(candidates);
}

Object.assign(exports, { detectDocument });
