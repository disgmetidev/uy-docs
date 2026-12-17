import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const BIN = fileURLToPath(new URL('../bin/uy-docs.js', import.meta.url));
const run = (args, input) => spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8', input });

test('valid input prints the formatted value and exits 0', () => {
  for (const [args, out] of [
    [['ci', '1.234.567-2'], '1.234.567-2\n'],
    [['rut', '211763350018'], '21 176335 001 8\n'],
    [['matricula', 'abc', '1234'], 'ABC 1234\n'],
    [['tel', '099', '123', '456'], '099 123 456\n'],
    [['ci', '12345672', '--mask'], '1.234.***-*\n'],
    [['ci', '--check-digit', '1234567'], '2\n'],
  ]) {
    const result = run(args);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, out);
  }
});

test('--json and --stdin', () => {
  const result = run(['ci', '--stdin', '--json'], '1.234.567-2\r\n');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).value.canonical, '12345672');
  const masked = JSON.parse(run(['ci', '12345672', '--json', '--mask']).stdout);
  assert.deepEqual(masked, { ok: true, masked: '1.234.***-*' });
});

test('invalid input exits 1 and reports on stderr', () => {
  const result = run(['ci', '12345673']);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /INVALID_CHECK_DIGIT/);
  assert.doesNotMatch(result.stderr, /12345673/);
  const json = run(['ci', '12345673', '--json']);
  assert.equal(json.status, 1);
  assert.equal(JSON.parse(json.stdout).error.code, 'INVALID_CHECK_DIGIT');
  assert.equal(run(['ci', '--check-digit', '12']).status, 1);
  assert.equal(run(['ci', '--stdin'], 'x'.repeat(100000)).status, 1);
});

test('usage errors exit 2', () => {
  for (const args of [[], ['nope', '1'], ['ci'], ['ci', '--bogus', '1'], ['ci', '--stdin', '1'],
    ['rut', '--check-digit', '1'], ['ci', '--check-digit', '--mask', '1234567']]) {
    const result = run(args, '');
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.stderr, /usage/i);
  }
  const help = run(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /shell history/);
});

test('a RUT check digit that does not match is a warning, not a failure', () => {
  const result = run(['rut', '211763350019']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '21 176335 001 9\n');
  assert.equal(result.stderr, 'warning: check digit does not match (unconfirmed rule)\n');
  assert.equal(run(['rut', '211763350018']).stderr, '');
});
