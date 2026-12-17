import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, describe, typed } from '../src/describe.js';

const row = (result, label) => result.rows.find(([name]) => name === label)?.[1];

test('every type has a sample that reads as valid', () => {
  assert.deepEqual(TYPES.map((t) => t.id), ['ci', 'rut', 'matricula', 'telefono']);
  for (const t of TYPES) assert.equal(describe(t.id, t.sample).state, 'ok', t.id);
});

test('an empty field shows nothing, and pasted blanks are trimmed', () => {
  assert.deepEqual(describe('ci', '   '), { state: 'empty', label: 'Sin datos', message: '', rows: [] });
  assert.equal(describe('ci', '\t1.234.567-2 \n').state, 'ok');
});

test('a cedula shows its canonical and masked forms', () => {
  const result = describe('ci', '12345672');
  assert.equal(row(result, 'Formateada'), '1.234.567-2');
  assert.equal(row(result, 'Para guardar'), '12345672');
  assert.equal(row(result, 'Para mostrar'), '1.234.***-*');
});

test('errors are explained in Spanish', () => {
  assert.equal(describe('ci', '1.234.567-3').message, 'El dígito verificador no coincide.');
  assert.equal(describe('ci', '1'.repeat(70)).message, 'Es demasiado largo.');
  assert.equal(describe('telefono', 'hola').state, 'error');
});

test('a RUT digit that does not match warns instead of rejecting', () => {
  const result = describe('rut', '211763350019');
  assert.equal(result.state, 'warn');
  assert.match(result.message, /no es oficial/);
  assert.equal(row(result, 'Para guardar'), '211763350019');
});

test('department appears only for category plates', () => {
  assert.equal(row(describe('matricula', 'CTX 1234'), 'Departamento'), 'Rocha');
  assert.equal(row(describe('matricula', 'SBC 1234'), 'Departamento'), undefined);
});

test('formatting while typing leaves deletions alone', () => {
  assert.equal(typed('ci', '12345672', false), '1.234.567-2');
  assert.equal(typed('ci', '1.234.', true), '1.234.');
});

test('each state has a short label', () => {
  assert.equal(describe('ci', '12345672').label, 'Válido');
  assert.equal(describe('ci', '12345673').label, 'No válido');
  assert.equal(describe('rut', '211763350019').label, 'Revisar');
  assert.equal(describe('ci', '').label, 'Sin datos');
});
