import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../lib/build.mjs';
import { lint } from '../lib/lint.mjs';

const fixtures = (kind) => {
  const dir = join(ROOT, 'test/fixtures/replies', kind);
  return readdirSync(dir).map((f) => ({ name: f, text: readFileSync(join(dir, f), 'utf8') }));
};
const rules = (r) => r.findings.map((f) => f.rule);

test('flags preamble on line 1', () => {
  const r = lint('Great question! Here is how.\n\nNext: try it.');
  assert.deepEqual(r.findings.find((f) => f.rule === 'answer-first')?.line, 1);
});

test('flags closer', () => {
  const r = lint('Use `git stash -u`.\n\nHope this helps!\n\nNext: stash.');
  assert.deepEqual(rules(r), ['no-closer']);
  assert.equal(r.findings[0].line, 3);
});

test('flags list over 5 items', () => {
  const r = lint('Options:\n\n- a\n- b\n- c\n- d\n- e\n- f\n\nNext: pick one.');
  assert.deepEqual(rules(r), ['list-max-5']);
  assert.equal(r.findings[0].line, 3);
});

test('allows a list of exactly 5 items', () => {
  assert.equal(lint('Options:\n\n- a\n- b\n- c\n- d\n- e\n\nNext: pick one.').score, 1);
});

test('flags unfenced command', () => {
  const r = lint('Run npm test to see the failures.\n\nNext: fix them.');
  assert.deepEqual(rules(r), ['commands-fenced']);
});

test('accepts commands in inline code and fenced blocks', () => {
  assert.equal(lint('Run `npm test`.\n\n```sh\ngit status\n```\n\nNext: read the output.').score, 1);
});

test('flags missing Next line and a reply ending in a code block', () => {
  assert.deepEqual(rules(lint('Done.')), ['ends-with-next']);
  assert.deepEqual(rules(lint('Run:\n\n```sh\nls\n```')), ['ends-with-next']);
});

test('flags bulleted and paragraph steps', () => {
  assert.deepEqual(rules(lint('Do this.\n\n- First, a.\n- Then, b.\n\nNext: a.')), ['numbered-steps']);
  assert.deepEqual(rules(lint('Do this. First, a. Then, b.\n\nNext: a.')), ['numbered-steps']);
});

test('handles CRLF line endings', () => {
  assert.equal(lint('Use `npm ci`.\r\n\r\nNext: push.\r\n').score, 1);
});

test('same input gives the same result', () => {
  const text = fixtures('bad').map((f) => f.text).join('\n');
  assert.deepEqual(lint(text), lint(text));
});

for (const f of fixtures('good')) {
  test(`good fixture ${f.name} scores 1`, () => {
    const r = lint(f.text);
    assert.equal(r.score, 1, JSON.stringify(r.findings));
  });
}

for (const f of fixtures('bad')) {
  test(`bad fixture ${f.name} scores below 1`, () => {
    assert.ok(lint(f.text).score < 1);
  });
}
