import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { install, uninstall, resolveAgents } from '../lib/install.mjs';
import { renderBlock } from '../lib/build.mjs';
import { upsertBlock, wrapBlock } from '../lib/markers.mjs';

function tmp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'answer-first-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('install is idempotent and preserves user text', (t) => {
  const cwd = tmp(t);
  const user = '# My project\n\nUse tabs.\n';
  writeFileSync(join(cwd, 'AGENTS.md'), user);
  assert.equal(install({ agent: 'agents', cwd })[0].action, 'updated');
  const once = readFileSync(join(cwd, 'AGENTS.md'), 'utf8');
  assert.ok(once.startsWith(user));
  assert.ok(once.includes(renderBlock()));
  assert.equal(install({ agent: 'agents', cwd })[0].action, 'unchanged');
  assert.equal(readFileSync(join(cwd, 'AGENTS.md'), 'utf8'), once);
});

test('uninstall removes only the block', (t) => {
  const cwd = tmp(t);
  const user = '# My project\n\nUse tabs.\n';
  writeFileSync(join(cwd, 'CLAUDE.md'), user);
  install({ agent: 'claude', cwd });
  assert.equal(uninstall({ agent: 'claude', cwd })[0].action, 'removed');
  assert.equal(readFileSync(join(cwd, 'CLAUDE.md'), 'utf8'), user);
});

test('install replaces an older version block in place', () => {
  const old = `Intro.\n\n${wrapBlock('old rules', '0.0.1')}\n\nOutro.\n`;
  const next = upsertBlock(old, renderBlock());
  assert.ok(next.startsWith('Intro.\n\n'));
  assert.ok(next.endsWith('\n\nOutro.\n'));
  assert.ok(!next.includes('old rules'));
});

test('install all creates every target, including .github/copilot-instructions.md', (t) => {
  const cwd = tmp(t);
  const results = install({ cwd });
  assert.equal(results.length, 4);
  assert.ok(existsSync(join(cwd, '.github/copilot-instructions.md')));
  uninstall({ cwd });
  assert.equal(readFileSync(join(cwd, 'GEMINI.md'), 'utf8'), '');
});

test('dry run writes nothing', (t) => {
  const cwd = tmp(t);
  const [r] = install({ agent: 'claude', cwd, dryRun: true });
  assert.equal(r.action, 'created');
  assert.match(r.diff, /^\+<!-- answer-first-skill:start/m);
  assert.ok(!existsSync(join(cwd, 'CLAUDE.md')));
});

test('unknown agent is rejected', () => {
  assert.throws(() => resolveAgents('vim'), /Unknown agent/);
});
