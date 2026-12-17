'use strict';
// Generated from src/ by scripts/build-cjs.js. Do not edit.
// Telephone numbers under URSEC's national numbering plan (8-digit geographic
// and mobile numbers, 7-digit non-geographic ones). The operator is not derived
// from the prefix: number portability (Ley 19.889, Decreto 26/021) breaks that
// link. Nothing here says a number is assigned or reachable.

const { assertString, clean, failure, group, isDigits, maskDigits, pickDigits, success, visibleCount } = require('./shared.js');
const { integerSource } = require('./random.js');

const SEPARATORS = ' .-()';

// Resolucion 765/015, numeral 2.
const SHORT_CODES = ['100', '104', '105', '106', '108', '112', '113', '116', '118', '121', '122', '123', '128', '911'];

// 800 toll free, 805 alternate billing, 900-908 value added, 909 internet access.
// 801-804 and 806-810 are reserved by the plan.
function isNonGeographic(digits) {
  return digits.length === 7 && (digits.startsWith('800') || digits.startsWith('805') || digits.startsWith('90'));
}

function kindOf(national) {
  if (national[0] === '2') return 'landline-montevideo';
  if (national[0] === '4') return 'landline-interior';
  if (national[0] !== '9') return null;
  return national[1] === '0' ? 'service' : 'mobile';
}

function service(nationalNumber, formatted) {
  return success({
    type: 'telefono', kind: 'service', canonical: nationalNumber, nationalNumber,
    e164: null, formatted, international: null,
  });
}

function fromNational(national) {
  const kind = kindOf(national);
  if (kind === null) return failure('UNSUPPORTED_FORMAT');
  const threes = group(national, [2, 3, 3], [' ', ' ']);
  if (kind === 'service') return service(national, `0${threes}`);
  const e164 = `+598${national}`;
  const landline = group(national, [4, 4], [' ']);
  return success({
    type: 'telefono',
    kind,
    canonical: e164,
    nationalNumber: national,
    e164,
    formatted: kind === 'mobile' ? `0${threes}` : landline,
    international: `+598 ${kind === 'mobile' ? threes : landline}`,
  });
}

function fromDialled(digits) {
  if (digits.length === 3) {
    return SHORT_CODES.includes(digits) ? service(digits, digits) : failure('UNSUPPORTED_FORMAT');
  }
  // A leading 0 is the national access prefix.
  const trunk = digits[0] === '0';
  const rest = trunk ? digits.slice(1) : digits;
  if (isNonGeographic(rest)) return service(rest, `0${group(rest, [3, 4], [' '])}`);
  if (rest.length === 8) return fromNational(rest);
  const plausible = digits.length >= 7 && digits.length <= 9;
  return failure(plausible ? 'UNSUPPORTED_FORMAT' : 'INVALID_LENGTH');
}

function parseTelefono(input) {
  const { text, error } = clean(input, SEPARATORS, true);
  if (error) return failure(error);
  const plus = text[0] === '+';
  const digits = plus ? text.slice(1) : text;
  if (!isDigits(digits)) return failure('INVALID_CHARACTERS');
  if (!plus && !digits.startsWith('00598')) return fromDialled(digits);
  const international = plus ? digits : digits.slice(2);
  if (!international.startsWith('598')) return failure('UNSUPPORTED_FORMAT');
  const national = international.slice(3);
  return national.length === 8 ? fromNational(national) : failure('INVALID_LENGTH');
}

function isValidTelefono(input) {
  assertString(input);
  return parseTelefono(input).ok;
}

function normalizeTelefono(input) {
  assertString(input);
  return parseTelefono(input).value?.canonical ?? null;
}

function checkStyle(style) {
  if (style !== 'national' && style !== 'international') {
    throw new RangeError('style must be national or international.');
  }
  return style;
}

function formatTelefono(input, options) {
  assertString(input);
  const style = checkStyle(options?.style ?? 'national');
  const { value } = parseTelefono(input);
  if (!value) return null;
  return style === 'national' ? value.formatted : value.international;
}

function maskTelefono(input, options) {
  assertString(input);
  const style = checkStyle(options?.style ?? 'international');
  const { value } = parseTelefono(input);
  if (!value) return null;
  const shown = (style === 'international' && value.international) || value.formatted;
  const length = value.nationalNumber.length;
  // For 0800-like numbers the first three digits name the service, not the client.
  const nonGeographic = isNonGeographic(value.nationalNumber);
  const prefix = nonGeographic ? 3 : Math.max(0, Math.min(2, length - 3));
  const visible = visibleCount(options, 3, nonGeographic ? 2 : Math.min(3, length - prefix - 3));
  // Country code and access prefix are not part of the number and stay as they are.
  let fixed = 0;
  for (const char of shown) if (char >= '0' && char <= '9') fixed++;
  fixed -= length;
  return maskDigits(shown, (i) => i < fixed + prefix || i >= fixed + length - visible);
}

function typedNational(national) {
  return national[0] === '9'
    ? group(national, [2, 3, 3], [' ', ' '])
    : group(national, [4, 4], [' ']);
}

function typedDomestic(digits) {
  if (SHORT_CODES.includes(digits)) return digits;
  if (digits[0] !== '0') return typedNational(digits);
  if (digits.startsWith('08') || (digits.startsWith('090') && digits.length <= 8)) {
    return group(digits, [4, 4], [' ']);
  }
  if (digits.startsWith('09')) return group(digits, [3, 3, 3], [' ', ' ']);
  return group(digits, [5, 4], [' ']);
}

function formatAsYouTypeTelefono(partial) {
  let digits = pickDigits(partial);
  let plus = partial.slice(0, 64).replaceAll('(', '').trimStart().startsWith('+');
  if (!plus && digits.startsWith('00598')) {
    plus = true;
    digits = digits.slice(2);
  }
  if (!plus) return typedDomestic(digits.slice(0, 9));
  // Other country codes are left ungrouped.
  if (!digits.startsWith('598') || digits.length === 3) return `+${digits.slice(0, 15)}`;
  return `+598 ${typedNational(digits.slice(3, 11))}`;
}

// Test data only: the result may be a subscriber's real number.
function generateTelefono(options) {
  const kind = options?.kind ?? 'mobile';
  const next = integerSource(options);
  const starts = { mobile: `9${1 + next(9)}`, 'landline-montevideo': '2', 'landline-interior': '4' };
  if (!Object.hasOwn(starts, kind)) throw new RangeError('kind must be mobile or a landline kind.');
  let national = starts[kind];
  while (national.length < 8) national += next(10);
  return `+598${national}`;
}

Object.assign(exports, { parseTelefono, isValidTelefono, normalizeTelefono, formatTelefono, maskTelefono, formatAsYouTypeTelefono, generateTelefono });
