import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMatricula, isValidMatricula, normalizeMatricula, formatMatricula, maskMatricula, formatAsYouTypeMatricula, generateMatricula } from '../src/matricula.js';

test('three letters and four digits', () => {
  const { value } = parseMatricula('ctx-1234');
  assert.deepEqual(value, {
    type: 'matricula', canonical: 'CTX1234', letters: 'CTX', digits: '1234', shape: 'LLLNNNN',
    department: 'Rocha', category: { code: 'TX', name: 'taxi' }, formatted: 'CTX 1234',
  });
  assert.ok(Object.isFrozen(value) && Object.isFrozen(value.category));
});

// SUCIVE states the department letter for category plates only.
test('department follows the SUCIVE table and needs a listed category', () => {
  const names = ['Canelones', 'Maldonado', 'Rocha', 'Treinta y Tres', 'Cerro Largo', 'Rivera', 'Artigas',
    'Salto', 'Paysandu', 'Rio Negro', 'Soriano', 'Colonia', 'San Jose', 'Flores', 'Florida', 'Lavalleja',
    'Durazno', 'Tacuarembo', 'Montevideo'];
  [...'ABCDEFGHIJKLMNOPQRS'].forEach((letter, i) => {
    assert.equal(parseMatricula(`${letter}TX1234`).value.department, names[i]);
  });
  assert.equal('department' in parseMatricula('ZBC 1234').value, false);
  assert.equal('department' in parseMatricula('SBC 1234').value, false);
  assert.equal('department' in parseMatricula('ZTX 1234').value, false);
  assert.equal('category' in parseMatricula('ZTX 1234').value, false);
  assert.equal('category' in parseMatricula('SBC 1234').value, false);
});

test('three letters and three digits carry no department or category', () => {
  const { value } = parseMatricula('STX 123');
  assert.equal(value.shape, 'LLLNNN');
  assert.equal('department' in value, false);
  assert.equal('category' in value, false);
});

test('rejections', () => {
  const code = (input) => parseMatricula(input).error?.code;
  assert.equal(code('AB1 1234'), 'UNSUPPORTED_FORMAT');
  assert.equal(code('ABC 12A4'), 'UNSUPPORTED_FORMAT');
  assert.equal(code('1234 ABC'), 'UNSUPPORTED_FORMAT');
  assert.equal(code('ABC 12'), 'INVALID_LENGTH');
  assert.equal(code('ABC 12345'), 'INVALID_LENGTH');
  assert.equal(code('ABC.1234'), 'INVALID_CHARACTERS');
  assert.equal(code('ÑBC1234'), 'INVALID_CHARACTERS');
  assert.equal(code(''), 'EMPTY');
  assert.equal(isValidMatricula('ABC 12'), false);
  assert.equal(formatMatricula('x'), null);
  assert.equal(maskMatricula('x'), null);
  assert.throws(() => formatAsYouTypeMatricula(null), TypeError);
});

test('normalize, format and mask', () => {
  assert.equal(normalizeMatricula(' abc 1234 '), 'ABC1234');
  assert.equal(normalizeMatricula(normalizeMatricula('abc-123')), 'ABC123');
  assert.equal(formatMatricula('abc1234'), 'ABC 1234');
  assert.equal(formatMatricula('abc1234', { space: false }), 'ABC1234');
  assert.equal(maskMatricula('ABC1234'), 'ABC **34');
  assert.equal(maskMatricula('ABC1234', { visible: 9 }), 'ABC **34');
  assert.equal(maskMatricula('ABC1234', { visible: 0 }), 'ABC ****');
  assert.equal(maskMatricula('ABC123'), 'ABC **3');
});

test('format as you type', () => {
  assert.equal(formatAsYouTypeMatricula('a'), 'A');
  assert.equal(formatAsYouTypeMatricula('abc'), 'ABC');
  assert.equal(formatAsYouTypeMatricula('abc1'), 'ABC 1');
  assert.equal(formatAsYouTypeMatricula('abc 1234 zz99'), 'ABC 1234');
  assert.equal(formatAsYouTypeMatricula('12abc'), 'ABC');
});

test('generated values are valid', () => {
  assert.equal(generateMatricula({ seed: 1 }), generateMatricula({ seed: 1 }));
  for (let seed = 0; seed < 200; seed++) {
    assert.equal(parseMatricula(generateMatricula({ seed })).value.shape, 'LLLNNNN');
  }
  assert.equal(parseMatricula(generateMatricula({ seed: 2, shape: 'LLLNNN' })).value.shape, 'LLLNNN');
  assert.throws(() => generateMatricula({ shape: 'x' }), RangeError);
});
