'use strict';
// Generated from src/ by scripts/build-cjs.js. Do not edit.
// RUT (DGI). Twelve digits: prefix (2), sequential series (6), constant suffix
// (3) and check digit, as reported by DGI in expediente 2024-5-1-0002222.
// DGI classified the check-digit algorithm as reserved (Resolucion 836/2024),
// so the modulo 11 rule below is NOT official. It was matched against published
// numbers only, so it never rejects a number: the result is reported in
// checkDigitMatches. See docs/SOURCES.md.
// There is deliberately no generator and the check-digit function is private:
// preventing made-up numbers that look valid is the reason DGI gave for the
// reservation.

const { assertString, clean, failure, group, isDigits, maskDigits, pickDigits, success, visibleCount } = require('./shared.js');

const SEPARATORS = ' .-';
const WEIGHTS = [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

// null when the rule yields 10: no published number has that remainder.
function checkDigitRut(body) {
  let sum = 0;
  for (let i = 0; i < WEIGHTS.length; i++) sum += WEIGHTS[i] * (body.charCodeAt(i) - 48);
  const digit = (11 - (sum % 11)) % 11;
  return digit === 10 ? null : digit;
}

function formatDigits(digits) {
  return group(digits, [2, 6, 3, 1], [' ', ' ', ' ']);
}

function parseRut(input) {
  const { text, error } = clean(input, SEPARATORS);
  if (error) return failure(error);
  if (!isDigits(text)) return failure('INVALID_CHARACTERS');
  // The leading zero of prefixes 01-09 is often dropped in published lists.
  const digits = text.length === 11 ? `0${text}` : text;
  if (digits.length !== 12) return failure('INVALID_LENGTH');
  const checkDigit = Number(digits[11]);
  return success({
    type: 'rut',
    canonical: digits,
    prefix: digits.slice(0, 2),
    series: digits.slice(2, 8),
    suffix: digits.slice(8, 11),
    checkDigit,
    checkDigitMatches: checkDigitRut(digits) === checkDigit,
    checkDigitStatus: 'unconfirmed',
    formatted: formatDigits(digits),
  });
}

function isValidRut(input) {
  assertString(input);
  return parseRut(input).ok;
}

function normalizeRut(input) {
  assertString(input);
  return parseRut(input).value?.canonical ?? null;
}

function formatRut(input) {
  assertString(input);
  return parseRut(input).value?.formatted ?? null;
}

function maskRut(input, options) {
  assertString(input);
  const { value } = parseRut(input);
  if (!value) return null;
  // Suffix and check digit are predictable; three series digits must stay hidden.
  const visible = visibleCount(options, 4, 5);
  return maskDigits(value.formatted, (i) => i < visible);
}

function formatAsYouTypeRut(partial) {
  return formatDigits(pickDigits(partial).slice(0, 12));
}

Object.assign(exports, { parseRut, isValidRut, normalizeRut, formatRut, maskRut, formatAsYouTypeRut });
