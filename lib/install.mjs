import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderBlock, targets } from './build.mjs';
import { extractBlock, removeBlock, upsertBlock } from './markers.mjs';

export function resolveAgents(spec = 'all') {
  const all = targets();
  const names = spec === 'all' ? Object.keys(all) : spec.split(',').map((s) => s.trim()).filter(Boolean);
  for (const n of names) {
    if (!all[n]) throw new Error(`Unknown agent "${n}". Use one of: all, ${Object.keys(all).join(', ')}.`);
  }
  return names.map((n) => ({ name: n, ...all[n] }));
}

function preview(path, before, after) {
  const oldBlock = extractBlock(before);
  const newBlock = extractBlock(after);
  const lines = [`--- ${path}`, `+++ ${path}`];
  if (oldBlock) for (const l of oldBlock.split('\n')) lines.push(`-${l}`);
  if (newBlock) for (const l of newBlock.split('\n')) lines.push(`+${l}`);
  return lines.join('\n');
}

function apply({ agent = 'all', cwd = process.cwd(), dryRun = false, mode }) {
  const results = [];
  const block = renderBlock();
  for (const t of resolveAgents(agent)) {
    const path = join(cwd, t.file);
    const exists = existsSync(path);
    const before = exists ? readFileSync(path, 'utf8') : '';
    const after = mode === 'install' ? upsertBlock(before, block) : removeBlock(before);
    let action = 'unchanged';
    if (after !== before) action = mode === 'install' ? (exists ? 'updated' : 'created') : 'removed';
    if (action !== 'unchanged' && !dryRun) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, after);
    }
    results.push({ agent: t.name, file: t.file, action, diff: action === 'unchanged' ? '' : preview(t.file, before, after) });
  }
  return results;
}

export function install(opts = {}) {
  return apply({ ...opts, mode: 'install' });
}

export function uninstall(opts = {}) {
  return apply({ ...opts, mode: 'uninstall' });
}
