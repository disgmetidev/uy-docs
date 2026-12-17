'use strict';
// Generated from src/ by scripts/build-cjs.js. Do not edit.
// Cedula de identidad. Decreto 501/978 art. 2: sequential numbers starting at
// one, followed by a modulo 10 check digit. The decree does not give the
// weights; see docs/SOURCES.md. A match says nothing about whether the number
// was ever issued, is current, or belongs to anyone.

const { assertString, clean, failure, group, isDigits, maskDigits, pickDigits, success, visibleCount } = require('./shared.js');
const { integerSource } = require('./random.js');

const SEPARATORS = ' .-';
const WEIGHTS = [2, 9, 8, 7, 6, 3, 4];

// A six-digit base is weighted as if it had a leading zero.
function digitFor(base) {
  const offset = WEIGHTS.length - base.length;
  let sum = 0;
  for (let i = 0; i < base.length; i++) sum += WEIGHTS[i + offset] * (base.charCodeAt(i) - 48);
  return (10 - (sum % 10)) % 10;
}

function formatParts(base, checkDigit) {
  const body = base.length === 7 ? group(base, [1, 3, 3], ['.', '.']) : group(base, [3, 3], ['.']);
  return `${body}-${checkDigit}`;
}

function checkDigitCi(base) {
  assertString(base);
  const { text } = clean(base, SEPARATORS);
  if (text === undefined || !isDigits(text) || text.length < 6 || text.length > 7) return null;
  return digitFor(text);
}

function parseCi(input) {
  const { text, error } = clean(input, SEPARATORS);
  if (error) return failure(error);
  if (!isDigits(text)) return failure('INVALID_CHARACTERS');
  if (text.length < 7 || text.length > 8) return failure('INVALID_LENGTH');
  let base = text.slice(0, -1);
  if (base.length === 7 && base[0] === '0') base = base.slice(1);
  if (base[0] === '0') return failure('INVALID_LENGTH');
  const checkDigit = Number(text[text.length - 1]);
  if (digitFor(base) !== checkDigit) return failure('INVALID_CHECK_DIGIT');
  return success({
    type: 'ci',
    canonical: `${base}${checkDigit}`,
    base,
    checkDigit,
    rule: base.length === 7 ? 'seven-digit' : 'legacy-unverified',
    formatted: formatParts(base, checkDigit),
  });
}

function isValidCi(input) {
  assertString(input);
  return parseCi(input).ok;
}

function normalizeCi(input) {
  assertString(input);
  return parseCi(input).value?.canonical ?? null;
}

function formatCi(input) {
  assertString(input);
  return parseCi(input).value?.formatted ?? null;
}

function maskCi(input, options) {
  assertString(input);
  const { value } = parseCi(input);
  if (!value) return null;
  // The check digit follows from the base, so at least three base digits stay hidden.
  const visible = visibleCount(options, 4, value.base.length - 3);
  return maskDigits(value.formatted, (i) => i < visible);
}

function formatAsYouTypeCi(partial) {
  const digits = pickDigits(partial).slice(0, 8);
  // "123.456-7" already carries its dash; regrouping it would move the dots.
  const dash = partial.lastIndexOf('-');
  if (digits.length === 7 && dash >= 0 && pickDigits(partial.slice(dash + 1)).length === 1) {
    return formatParts(digits.slice(0, 6), digits[6]);
  }
  return group(digits, [1, 3, 3, 1], ['.', '.', '-']);
}

// Test data only: the result may coincide with a real person's number.
function generateCi(options) {
  const next = integerSource(options);
  const base = String(1000000 + next(9000000));
  return `${base}${digitFor(base)}`;
}

Object.assign(exports, { checkDigitCi, parseCi, isValidCi, normalizeCi, formatCi, maskCi, formatAsYouTypeCi, generateCi });
