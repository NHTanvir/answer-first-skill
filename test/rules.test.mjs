import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, renderAll, rulesBody } from '../lib/build.mjs';

test('rules are under 200 words', () => {
  const words = readFileSync(join(ROOT, 'src/rules.md'), 'utf8').split(/\s+/).filter(Boolean).length;
  assert.ok(words <= 200, `rules.md has ${words} words`);
});

test('rules have exactly 8 numbered rules', () => {
  assert.equal(rulesBody().split('\n').filter((l) => /^\d+\. /.test(l)).length, 8);
});

test('build outputs match committed files', () => {
  for (const [rel, content] of Object.entries(renderAll())) {
    const onDisk = readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(onDisk, content, `${rel} is stale; run npm run build`);
  }
});

test('build is deterministic', () => {
  assert.deepEqual(renderAll(), renderAll());
});

test('output style frontmatter has name, description and keep-coding-instructions', () => {
  const text = readFileSync(join(ROOT, 'output-styles/answer-first.md'), 'utf8');
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(fm, 'missing frontmatter');
  assert.match(fm[1], /^name: answer-first$/m);
  assert.match(fm[1], /^description: ".+"$/m);
  assert.match(fm[1], /^keep-coding-instructions: true$/m);
});

test('skill frontmatter has name and description', () => {
  const text = readFileSync(join(ROOT, 'skills/answer-first/SKILL.md'), 'utf8');
  assert.match(text, /^---\nname: answer-first\ndescription: ".+"\n---\n/);
});

test('plugin manifests are valid and versions match package.json', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const plugin = JSON.parse(readFileSync(join(ROOT, '.claude-plugin/plugin.json'), 'utf8'));
  const market = JSON.parse(readFileSync(join(ROOT, '.claude-plugin/marketplace.json'), 'utf8'));
  assert.equal(plugin.name, 'answer-first-skill');
  assert.equal(plugin.version, pkg.version);
  assert.equal(market.plugins[0].version, pkg.version);
});
