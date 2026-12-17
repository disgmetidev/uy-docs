// Each document exists in English and Spanish. These tests keep the pairs in step:
// same sections, same code (comments aside) and links that lead somewhere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const PAIRS = ['README', 'CHANGELOG', 'CONTRIBUTING', 'docs/EXAMPLES', 'docs/SOURCES'];
const url = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(url(path), 'utf8').replace(/\r\n/g, '\n');

const headings = (text) => [...text.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^(#+) /gm)].map((m) => m[1].length);
// Comments may be translated; code and `// =>` values may not.
const code = (text) => [...text.matchAll(/^```(\w*)\n([\s\S]*?)^```/gm)].map(([, lang, body]) =>
  [lang, body.replace(/(^|\s)\/\/(?! =>).*$/gm, '').replace(/[ \t]+$/gm, '')]);

for (const name of PAIRS) {
  const [english, spanish] = [`${name}.md`, `${name}.es.md`];

  test(`${name}: both languages have the same sections and code`, () => {
    assert.deepEqual(headings(read(spanish)), headings(read(english)));
    assert.deepEqual(code(read(spanish)), code(read(english)));
  });

  test(`${name}: each version links to the other and its local links exist`, () => {
    const base = name.split('/').pop();
    assert.ok(read(english).includes(`(${base}.es.md)`), english);
    assert.ok(read(spanish).includes(`(${base}.md)`), spanish);
    for (const file of [english, spanish]) {
      const folder = file.includes('/') ? 'docs/' : '';
      for (const [, target] of read(file).matchAll(/\]\((?!https?:|#)([^)#]+)/g)) {
        assert.ok(existsSync(url(folder + target)), `${file} -> ${target}`);
      }
    }
  });
}
