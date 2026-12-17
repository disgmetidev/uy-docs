// Free text can fit several document types (eight digits may be a cedula or a
// landline), so every candidate is returned and none is ranked as certain.

import { assertString } from './shared.js';
import { parseCi } from './ci.js';
import { parseRut } from './rut.js';
import { parseMatricula } from './matricula.js';
import { parseTelefono } from './telefono.js';

export function detectDocument(input) {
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
