import test from 'node:test';
import assert from 'node:assert/strict';
import { highlight } from '../src/highlight.js';
import { EXAMPLES } from '../src/examples.js';

test('highlighting never changes the code that is shown', () => {
  for (const code of Object.values(EXAMPLES).flatMap(Object.values)) {
    assert.equal(highlight(code).map((t) => t[1]).join(''), code);
  }
});

test('keywords, strings and comments are told apart', () => {
  const tokens = highlight("const a = 'x // no'; // si\nparseCi(a);").filter((t) => t[0]);
  assert.deepEqual(tokens, [['keyword', 'const'], ['string', "'x // no'"], ['comment', '// si']]);
});
