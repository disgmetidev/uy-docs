import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as esm from '../src/index.js';
import { build } from '../scripts/build-cjs.js';

const require = createRequire(import.meta.url);
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('CommonJS build is current and exports the same names', () => {
  for (const [path, contents] of build()) assert.equal(read(path), contents, `${path} is stale: npm run build`);
  const cjs = require('uy-docs');
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
  assert.equal(cjs.formatCi('12345672'), '1.234.567-2');
});

test('subpath exports resolve in both module systems', async () => {
  for (const [name, fn] of [['ci', 'parseCi'], ['rut', 'parseRut'], ['matricula', 'parseMatricula'], ['telefono', 'parseTelefono']]) {
    assert.equal(typeof require(`uy-docs/${name}`)[fn], 'function');
    assert.equal(typeof (await import(`uy-docs/${name}`))[fn], 'function');
  }
});

test('type declarations name every runtime export', () => {
  const declared = [...read('index.d.ts').matchAll(/export declare function (\w+)/g)].map((m) => m[1]);
  assert.deepEqual(declared.sort(), Object.keys(esm).sort());
});

test('runtime sources use no forbidden capability', () => {
  for (const file of readdirSync(new URL('../src/', import.meta.url))) {
    const source = read(`src/${file}`);
    assert.doesNotMatch(source, /\beval\b|\bFunction\(|process\.|console\.|\bfetch\(|import\(|require\(|node:|new RegExp/, file);
  }
  const manifest = JSON.parse(read('package.json'));
  assert.equal(manifest.dependencies, undefined);
  assert.deepEqual(Object.keys(manifest.scripts).filter((s) => /^(pre|post)|install|prepare|prepack/.test(s)), []);
});
