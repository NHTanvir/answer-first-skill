import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT } from '../lib/build.mjs';

const cli = (...args) => spawnSync(process.execPath, [join(ROOT, 'bin/answer-first.mjs'), ...args], { encoding: 'utf8' });

test('lint exits 0 on a good reply and 1 on a bad one', () => {
  assert.equal(cli('lint', join(ROOT, 'test/fixtures/replies/good/01-single-command.md')).status, 0);
  const bad = cli('lint', '--json', join(ROOT, 'test/fixtures/replies/bad/01-preamble.md'));
  assert.equal(bad.status, 1);
  assert.equal(JSON.parse(bad.stdout).findings[0].rule, 'answer-first');
});

test('lint --min lets a partial score pass', () => {
  assert.equal(cli('lint', '--min', '0.8', join(ROOT, 'test/fixtures/replies/bad/01-preamble.md')).status, 0);
});

test('build --check passes on the committed tree', () => {
  assert.equal(cli('build', '--check').status, 0);
});

test('unknown command exits 2', () => {
  assert.equal(cli('frobnicate').status, 2);
});
