#!/usr/bin/env node
import * as lib from '../src/index.js';

const HELP = `usage: uy-docs <ci|rut|matricula|tel> <value> [--json] [--mask]
       uy-docs <type> --stdin [--json] [--mask]
       uy-docs ci --check-digit <base> [--json]

Exit status: 0 valid, 1 invalid, 2 usage error.
Arguments are kept in shell history; use --stdin for real documents.
Validation covers structure and check digit only, never existence.
`;

const NAMES = { ci: 'Ci', rut: 'Rut', matricula: 'Matricula', tel: 'Telefono' };
const FLAGS = ['--json', '--mask', '--stdin', '--check-digit'];

// One value only. Input past the limit is drained and left for the parser to
// reject, so the process never holds an unbounded string.
async function readStdin() {
  let text = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    if (text.length <= 1024) text += chunk.slice(0, 1025);
  }
  return text.replace(/^﻿/, '').replace(/[\r\n]+$/, '');
}

function usage() {
  process.stderr.write(HELP);
  process.exitCode = 2;
}

function report(result, json, line) {
  if (!result.ok) process.exitCode = 1;
  if (json) process.stdout.write(`${JSON.stringify(result)}\n`);
  else if (result.ok) process.stdout.write(`${line}\n`);
  else process.stderr.write(`invalid: ${result.error.code} ${result.error.message}\n`);
}

async function main(args) {
  if (args.includes('--help') || args.includes('-h')) return void process.stdout.write(HELP);
  const [command, ...rest] = args;
  if (!Object.hasOwn(NAMES, command ?? '')) return usage();
  const flags = new Set(rest.filter((arg) => arg.startsWith('--')));
  const words = rest.filter((arg) => !arg.startsWith('--'));
  if ([...flags].some((flag) => !FLAGS.includes(flag))) return usage();
  if (flags.has('--stdin') === words.length > 0) return usage();
  if (flags.has('--check-digit') && (command !== 'ci' || flags.has('--mask'))) return usage();

  // Words are joined so that an unquoted "099 123 456" works.
  const input = flags.has('--stdin') ? await readStdin() : words.join(' ');
  const json = flags.has('--json');
  const name = NAMES[command];

  if (flags.has('--check-digit')) {
    const checkDigit = lib.checkDigitCi(input);
    const result = checkDigit === null
      ? { ok: false, error: { code: 'INVALID_LENGTH', message: 'Expected six or seven digits.' } }
      : { ok: true, checkDigit };
    return report(result, json, checkDigit);
  }

  const parsed = lib[`parse${name}`](input);
  if (parsed.ok && flags.has('--mask')) {
    const masked = lib[`mask${name}`](input);
    return report({ ok: true, masked }, json, masked);
  }
  if (!json && parsed.value?.checkDigitMatches === false) {
    process.stderr.write('warning: check digit does not match (unconfirmed rule)\n');
  }
  return report(parsed, json, parsed.value?.formatted);
}

await main(process.argv.slice(2));
