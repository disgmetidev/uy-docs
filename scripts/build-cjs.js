// Writes the CommonJS copy of src/ into cjs/. The sources use only the import
// and export forms handled here; anything else makes the build throw. The output
// is committed because the package has no lifecycle scripts, and a test fails
// when it is stale.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const HEADER = '// Generated from src/ by scripts/build-cjs.js. Do not edit.\n';

const read = (path) => readFileSync(new URL(path, ROOT), 'utf8').replace(/\r\n/g, '\n');

function toCommonJs(source, file) {
  const names = [];
  const body = source
    .replace(/^import (\{[^}]*\}) from ('[^']+');$/gm, 'const $1 = require($2);')
    .replace(/^export \* from ('[^']+');$/gm, 'Object.assign(exports, require($1));')
    .replace(/^export function (\w+)/gm, (_, name) => {
      names.push(name);
      return `function ${name}`;
    });
  if (/^(import|export)\b/m.test(body)) throw new Error(`Unsupported import or export in ${file}`);
  const footer = names.length ? `\nObject.assign(exports, { ${names.join(', ')} });\n` : '';
  return `'use strict';\n${HEADER}${body}${footer}`;
}

export function build() {
  const out = new Map();
  for (const file of readdirSync(new URL('src/', ROOT))) {
    out.set(`cjs/${file}`, toCommonJs(read(`src/${file}`), file));
  }
  out.set('cjs/package.json', '{ "type": "commonjs" }\n');
  out.set('cjs/index.d.ts', HEADER + read('index.d.ts'));
  for (const file of readdirSync(new URL('types/', ROOT))) {
    out.set(`cjs/types/${file}`, HEADER + read(`types/${file}`));
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(new URL('cjs/types/', ROOT), { recursive: true });
  for (const [path, contents] of build()) writeFileSync(new URL(path, ROOT), contents);
}
