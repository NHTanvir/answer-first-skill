import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../lib/build.mjs';
import { bootstrapCI, correctness, score } from '../bench/score.mjs';
import { loadTasks } from '../bench/tasks.mjs';

test('bench has 40 tasks with unique ids and required facts', () => {
  const tasks = loadTasks();
  assert.equal(tasks.length, 40);
  assert.equal(new Set(tasks.map((t) => t.id)).size, 40);
  for (const t of tasks) assert.ok(t.prompt && t.must_include.length > 0, t.id);
});

test('bench score math on a fixed fixture', () => {
  const tasks = [
    { id: 'a', prompt: 'p', must_include: ['git reset', '--soft'] },
    { id: 'b', prompt: 'p', must_include: ['npm ci'] }
  ];
  const rows = readFileSync(join(ROOT, 'test/fixtures/bench/results.jsonl'), 'utf8')
    .trim().split('\n').map((l) => JSON.parse(l));
  const [base, af] = score(rows, tasks);
  assert.equal(base.arm, 'baseline');
  assert.equal(base.n, 2);
  assert.equal(base.correctness, 0.75);
  assert.equal(base.format, 0.667);
  assert.equal(af.correctness, 1);
  assert.equal(af.format, 1);
  assert.deepEqual(af.correctness_ci, [1, 1]);
});

test('correctness is case-insensitive fraction of facts', () => {
  assert.equal(correctness('Use NPM CI', ['npm ci', 'lockfile']), 0.5);
});

test('bootstrap CI is deterministic and brackets the mean', () => {
  const xs = [0, 0.5, 1, 1];
  const ci = bootstrapCI(xs);
  assert.deepEqual(ci, bootstrapCI(xs));
  assert.ok(ci[0] <= 0.625 && ci[1] >= 0.625);
});

test('bench run without an API key exits 2', () => {
  const env = { ...process.env };
  delete env.ANTHROPIC_API_KEY;
  delete env.OPENAI_API_KEY;
  const r = spawnSync(process.execPath, [join(ROOT, 'bench/run.mjs'), '--models', 'any'], { env, encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /ANTHROPIC_API_KEY is not set/);
});
