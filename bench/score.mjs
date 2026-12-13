#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { lint } from '../lib/lint.mjs';
import { loadTasks } from './tasks.mjs';

export function correctness(reply, mustInclude) {
  if (mustInclude.length === 0) return 1;
  const text = reply.toLowerCase();
  return mustInclude.filter((f) => text.includes(f.toLowerCase())).length / mustInclude.length;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const round = (x) => Math.round(x * 1000) / 1000;

export function bootstrapCI(values, { iterations = 2000, seed = 1 } = {}) {
  if (values.length === 0) return [0, 0];
  const rand = mulberry32(seed);
  const means = [];
  for (let i = 0; i < iterations; i++) {
    let sum = 0;
    for (let j = 0; j < values.length; j++) sum += values[Math.floor(rand() * values.length)];
    means.push(sum / values.length);
  }
  means.sort((a, b) => a - b);
  return [round(means[Math.floor(iterations * 0.025)]), round(means[Math.ceil(iterations * 0.975) - 1])];
}

export function score(rows, tasks) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const groups = new Map();
  for (const row of rows) {
    const task = byId.get(row.task_id);
    if (!task) throw new Error(`Unknown task id "${row.task_id}".`);
    const key = `${row.model}\t${row.arm}`;
    if (!groups.has(key)) groups.set(key, { model: row.model, arm: row.arm, correct: [], format: [] });
    const g = groups.get(key);
    g.correct.push(correctness(row.reply, task.must_include));
    g.format.push(lint(row.reply).score);
  }
  return [...groups.values()].map((g) => ({
    model: g.model,
    arm: g.arm,
    n: g.correct.length,
    correctness: round(mean(g.correct)),
    correctness_ci: bootstrapCI(g.correct),
    format: round(mean(g.format)),
    format_ci: bootstrapCI(g.format)
  }));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node bench/score.mjs <results.jsonl>');
    process.exit(2);
  }
  const rows = readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const table = score(rows, loadTasks());
  console.log('| model | arm | n | correctness (95% CI) | format (95% CI) |');
  console.log('| --- | --- | --- | --- | --- |');
  for (const r of table) {
    console.log(`| ${r.model} | ${r.arm} | ${r.n} | ${r.correctness} (${r.correctness_ci.join('–')}) | ${r.format} (${r.format_ci.join('–')}) |`);
  }
}
