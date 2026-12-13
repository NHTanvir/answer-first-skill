import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wrapBlock } from './markers.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const DESCRIPTION =
  'Answer-first replies: lead with the answer or next action, number steps, short lists, commands in code blocks, no preamble or closers, end with one Next: line.';

export function readJson(rel) {
  return JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
}

export function version() {
  return readJson('package.json').version;
}

export function rulesBody() {
  const text = readFileSync(join(ROOT, 'src/rules.md'), 'utf8').replace(/\r\n/g, '\n');
  return text.replace(/^# .*\n+/, '').trim();
}

export function targets() {
  return readJson('src/targets.json');
}

export function renderBlock() {
  return wrapBlock(`## Answer-first replies\n\n${rulesBody()}`, version());
}

export function renderSkill() {
  return [
    '---',
    'name: answer-first',
    `description: ${JSON.stringify(`${DESCRIPTION} Use for every reply to the user.`)}`,
    '---',
    '',
    '# Answer-first replies',
    '',
    rulesBody(),
    ''
  ].join('\n');
}

export function renderOutputStyle() {
  return [
    '---',
    'name: answer-first',
    `description: ${JSON.stringify(DESCRIPTION)}`,
    'keep-coding-instructions: true',
    '---',
    '',
    '# Answer-first replies',
    '',
    rulesBody(),
    ''
  ].join('\n');
}

export function renderAll() {
  const out = {
    'skills/answer-first/SKILL.md': renderSkill(),
    'output-styles/answer-first.md': renderOutputStyle()
  };
  const block = renderBlock();
  for (const target of Object.values(targets())) {
    out[target.dist] = `<!-- ${target.intro} Copy the block below into ${target.file}, or run: npx github:NHTanvir/answer-first-skill install -->\n\n${block}\n`;
  }
  return out;
}
