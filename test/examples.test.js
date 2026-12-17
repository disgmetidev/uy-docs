// Runs every example in docs/EXAMPLES.md. In js blocks `expr; // => literal` is
// asserted; in console blocks the lines after `$ npx uy-docs ...` are the output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const blocks = (lang) => ['docs/EXAMPLES.md', 'docs/EXAMPLES.es.md'].flatMap((file) => [...read(file).matchAll(new RegExp(`^\`\`\`${lang}\\n([\\s\\S]*?)^\`\`\``, 'gm'))].map((m) => m[1]));

test('JavaScript examples give the results they show', () => {
  const sources = blocks('js');
  assert.ok(sources.length > 5);
  for (const source of sources) {
    const esm = !source.includes('require(');
    const header = esm ? "import __assert from 'node:assert/strict';\n" : "const __assert = require('node:assert/strict');\n";
    const code = header + source.replace(/^(.+?);\s*\/\/ => (.+)$/gm, '__assert.deepEqual($1, $2);');
    const run = spawnSync(process.execPath, [`--input-type=${esm ? 'module' : 'commonjs'}`], { cwd: root, input: code, encoding: 'utf8' });
    assert.equal(run.status, 0, `${source}\n${run.stderr}`);
  }
});

test('command line examples print what they show', () => {
  const commands = blocks('console').flatMap((block) => block.split(/^\$ /m).filter(Boolean));
  assert.ok(commands.length > 3);
  for (const entry of commands) {
    const [command, ...output] = entry.trimEnd().split('\n');
    const args = command.replace(/^npx uy-docs /, '').split(' ');
    const run = spawnSync(process.execPath, ['bin/uy-docs.js', ...args], { cwd: root, encoding: 'utf8' });
    assert.equal((run.stdout + run.stderr).trimEnd(), output.join('\n'), command);
  }
});

test('the examples ship with the package', () => {
  assert.ok(JSON.parse(read('package.json')).files.includes('docs/EXAMPLES.md'));
});
