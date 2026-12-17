'use strict';
// Generated from src/ by scripts/build-cjs.js. Do not edit.
// License plates. Format check only: no registry is consulted and nothing says
// the plate is assigned to a vehicle. Department letters and category codes are
// taken from the SUCIVE list of agreed plate types, which states them for category
// plates; see docs/SOURCES.md.

const { assertString, clean, failure, isDigits, maskDigits, success, visibleCount } = require('./shared.js');
const { integerSource } = require('./random.js');

const SEPARATORS = ' -';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const DEPARTMENTS = {
  A: 'Canelones', B: 'Maldonado', C: 'Rocha', D: 'Treinta y Tres', E: 'Cerro Largo',
  F: 'Rivera', G: 'Artigas', H: 'Salto', I: 'Paysandu', J: 'Rio Negro', K: 'Soriano',
  L: 'Colonia', M: 'San Jose', N: 'Flores', O: 'Florida', P: 'Lavalleja', Q: 'Durazno',
  R: 'Tacuarembo', S: 'Montevideo',
};

// Second and third letters.
const CATEGORIES = {
  DI: 'discapacitados', ME: 'medicos', CC: 'cuerpo consular', CD: 'cuerpo diplomatico',
  OI: 'organismos internacionales', OF: 'oficial', ED: 'edil', ID: 'intendencia departamental',
  JD: 'junta departamental', PL: 'poder legislativo', PE: 'poder ejecutivo', PJ: 'poder judicial',
  MD: 'ministerio de defensa', MI: 'ministerio del interior', AL: 'alquiler',
  TP: 'transporte pesado', RE: 'remise', ES: 'escolar', TX: 'taxi', AM: 'ambulancia',
  TU: 'turismo', TC: 'transporte colectivo', TI: 'transporte interurbano',
  AT: 'admision temporaria', PR: 'prueba', DP: 'deportivo',
};

function parseMatricula(input) {
  const { text, error } = clean(input, SEPARATORS);
  if (error) return failure(error);
  if (text.length < 6 || text.length > 7) return failure('INVALID_LENGTH');
  const letters = text.slice(0, 3);
  const digits = text.slice(3);
  if (![...letters].every((c) => LETTERS.includes(c)) || !isDigits(digits)) {
    return failure('UNSUPPORTED_FORMAT');
  }
  const value = {
    type: 'matricula',
    canonical: text,
    letters,
    digits,
    shape: digits.length === 4 ? 'LLLNNNN' : 'LLLNNN',
  };
  // The SUCIVE note covers four-digit plates; three-digit ones get no metadata.
  const code = letters.slice(1);
  if (digits.length === 4 && Object.hasOwn(DEPARTMENTS, letters[0]) && Object.hasOwn(CATEGORIES, code)) {
    value.department = DEPARTMENTS[letters[0]];
    value.category = Object.freeze({ code, name: CATEGORIES[code] });
  }
  value.formatted = `${letters} ${digits}`;
  return success(value);
}

function isValidMatricula(input) {
  assertString(input);
  return parseMatricula(input).ok;
}

function normalizeMatricula(input) {
  assertString(input);
  return parseMatricula(input).value?.canonical ?? null;
}

function formatMatricula(input, options) {
  assertString(input);
  const { value } = parseMatricula(input);
  if (!value) return null;
  return options?.space === false ? value.canonical : value.formatted;
}

function maskMatricula(input, options) {
  assertString(input);
  const { value } = parseMatricula(input);
  if (!value) return null;
  const length = value.digits.length;
  const visible = visibleCount(options, 2, length - 2);
  return maskDigits(value.formatted, (i) => i >= length - visible);
}

function formatAsYouTypeMatricula(partial) {
  assertString(partial);
  let letters = '';
  let digits = '';
  for (const char of partial.slice(0, 64).toUpperCase()) {
    if (letters.length < 3) {
      if (LETTERS.includes(char)) letters += char;
    } else if (digits.length < 4 && char >= '0' && char <= '9') {
      digits += char;
    }
  }
  return digits ? `${letters} ${digits}` : letters;
}

// Test data only: the result may be the plate of a real vehicle.
function generateMatricula(options) {
  const shape = options?.shape ?? 'LLLNNNN';
  if (shape !== 'LLLNNNN' && shape !== 'LLLNNN') throw new RangeError('shape must be LLLNNNN or LLLNNN.');
  const next = integerSource(options);
  const departments = Object.keys(DEPARTMENTS);
  const size = shape.length - 3;
  const letters = departments[next(departments.length)] + LETTERS[next(26)] + LETTERS[next(26)];
  return letters + String(next(10 ** size)).padStart(size, '0');
}

Object.assign(exports, { parseMatricula, isValidMatricula, normalizeMatricula, formatMatricula, maskMatricula, formatAsYouTypeMatricula, generateMatricula });
