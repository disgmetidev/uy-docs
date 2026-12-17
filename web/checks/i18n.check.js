import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGS, TEXT, languageFrom } from '../src/i18n.js';
import { TYPES, describe } from '../src/describe.js';
import { EXAMPLES } from '../src/examples.js';
import { ICONS } from '../src/icons.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const used = (attribute) => [...html.matchAll(new RegExp(`${attribute}="([^"]+)"`, 'g'))].map((m) => m[1]);

test('both languages have the same texts and examples', () => {
  assert.deepEqual(LANGS, ['es', 'en']);
  assert.deepEqual(Object.keys(TEXT.en).sort(), Object.keys(TEXT.es).sort());
  assert.deepEqual(Object.keys(EXAMPLES.en), Object.keys(EXAMPLES.es));
});

test('every text and icon the page asks for exists', () => {
  const keys = used('data-i18n');
  assert.ok(keys.length > 30);
  for (const key of keys) for (const lang of LANGS) assert.ok(TEXT[lang][key], `${lang}: ${key}`);
  for (const name of used('data-icon')) assert.ok(ICONS[name], name);
  for (const t of TYPES) assert.ok(ICONS[t.id], t.id);
});

test('the language comes from the address and defaults to Spanish', () => {
  assert.equal(languageFrom('?lang=en'), 'en');
  assert.equal(languageFrom('?lang=es'), 'es');
  assert.equal(languageFrom(''), 'es');
  assert.equal(languageFrom('?lang=__proto__'), 'es');
});

test('the tester answers in English', () => {
  const result = describe('rut', '211763350019', 'en');
  assert.equal(result.label, 'Check');
  assert.match(result.message, /not official/);
  assert.deepEqual(result.rows.map(([name]) => name), ['Formatted', 'To store', 'To display', 'Series', 'Check digit']);
  assert.equal(describe('ci', '1.234.567-3', 'en').message, 'The check digit does not match.');
  assert.equal(describe('telefono', '099123456', 'en').rows.at(-1)[1], 'Mobile');
});
