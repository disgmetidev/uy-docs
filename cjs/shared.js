'use strict';
// Generated from src/ by scripts/build-cjs.js. Do not edit.
// Checked on the raw string before any other work, so oversized input costs O(1).
const MAX_LENGTH = 64;

const MESSAGES = {
  INVALID_TYPE: 'Input must be a string.',
  TOO_LONG: 'Input is longer than 64 characters.',
  EMPTY: 'Input has no digits or letters.',
  INVALID_CHARACTERS: 'Input has a character that is not allowed here.',
  INVALID_LENGTH: 'Wrong number of characters.',
  INVALID_CHECK_DIGIT: 'Check digit does not match.',
  UNSUPPORTED_FORMAT: 'Not a supported format.',
};

// Messages are constants: input may be personal data and must not reach logs.
function failure(code) {
  return Object.freeze({ ok: false, error: Object.freeze({ code, message: MESSAGES[code] }) });
}

function success(value) {
  return Object.freeze({ ok: true, value: Object.freeze(value) });
}

// Numbers are refused because they drop leading zeros.
function assertString(input) {
  if (typeof input !== 'string') throw new TypeError(MESSAGES.INVALID_TYPE);
}

// Keeps ASCII digits and letters (upper-cased) and drops the listed separators.
// Everything else, including every non-ASCII character, is an error: full-width
// or Arabic-Indic digits and bidi controls never pass as ordinary digits.
function clean(input, separators, allowPlus = false) {
  if (typeof input !== 'string') return { error: 'INVALID_TYPE' };
  if (input.length > MAX_LENGTH) return { error: 'TOO_LONG' };
  let text = '';
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if ((char >= '0' && char <= '9') || (char >= 'A' && char <= 'Z')) text += char;
    else if (char >= 'a' && char <= 'z') text += char.toUpperCase();
    else if (allowPlus && char === '+' && text === '') text += char;
    else if (!separators.includes(char)) return { error: 'INVALID_CHARACTERS' };
  }
  if (text === '' || text === '+') return { error: 'EMPTY' };
  return { text };
}

function isDigits(text) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] < '0' || text[i] > '9') return false;
  }
  return true;
}

// For as-you-type formatting: at most MAX_LENGTH characters are looked at.
function pickDigits(input) {
  assertString(input);
  const head = input.slice(0, MAX_LENGTH);
  let digits = '';
  for (let i = 0; i < head.length; i++) {
    if (head[i] >= '0' && head[i] <= '9') digits += head[i];
  }
  return digits;
}

function group(text, sizes, joiners) {
  let out = '';
  let start = 0;
  for (let i = 0; i < sizes.length && start < text.length; i++) {
    if (i > 0) out += joiners[i - 1];
    out += text.slice(start, start + sizes[i]);
    start += sizes[i];
  }
  return out;
}

// The requested count is clamped to max, so no option can reveal the whole value.
function visibleCount(options, fallback, max) {
  const visible = options?.visible ?? fallback;
  if (!Number.isInteger(visible) || visible < 0) {
    throw new RangeError('visible must be a non-negative integer.');
  }
  return Math.min(visible, Math.max(max, 0));
}

// Replaces with '*' every digit whose position (counted over digits only) is
// rejected by keep.
function maskDigits(formatted, keep) {
  let out = '';
  let index = 0;
  for (const char of formatted) {
    if (char < '0' || char > '9') out += char;
    else out += keep(index++) ? char : '*';
  }
  return out;
}

Object.assign(exports, { failure, success, assertString, clean, isDigits, pickDigits, group, visibleCount, maskDigits });
