#!/usr/bin/env node
import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, rulesBody } from '../lib/build.mjs';
import { loadTasks } from './tasks.mjs';

const USAGE = `node bench/run.mjs --models <id,id> [--provider anthropic|openai] [--limit N] [--out file]

Env: ANTHROPIC_API_KEY for --provider anthropic (default),
     OPENAI_API_KEY and optional OPENAI_BASE_URL for --provider openai (any OpenAI-compatible API).`;

async function callAnthropic(model, system, prompt) {
  const body = { model, max_tokens: 1024, messages: [{ role: 'user', content: prompt }] };
  if (system) body.system = system;
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n');
}

async function callOpenAI(model, system, prompt) {
  const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const messages = system ? [{ role: 'system', content: system }] : [];
  messages.push({ role: 'user', content: prompt });
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model, messages })
  });
  if (!res.ok) throw new Error(`OpenAI-compatible API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices[0].message.content;
}

async function main() {
  const { values } = parseArgs({
    options: {
      models: { type: 'string' },
      provider: { type: 'string', default: 'anthropic' },
      limit: { type: 'string' },
      out: { type: 'string' }
    }
  });
  const keyName = values.provider === 'openai' ? 'OPENAI_API_KEY' : 'ANTHROPIC_API_KEY';
  if (!process.env[keyName]) {
    console.error(`${keyName} is not set; the benchmark needs a live API key.\n\n${USAGE}`);
    return 2;
  }
  if (!values.models) {
    console.error(`--models is required.\n\n${USAGE}`);
    return 2;
  }
  const call = values.provider === 'openai' ? callOpenAI : callAnthropic;
  const models = values.models.split(',').map((m) => m.trim()).filter(Boolean);
  const tasks = loadTasks().slice(0, values.limit ? Number(values.limit) : undefined);
  const date = new Date().toISOString().slice(0, 10);
  const out = values.out || join(ROOT, 'bench/results', `${date}.jsonl`);
  mkdirSync(join(out, '..'), { recursive: true });
  const arms = { baseline: null, 'answer-first': rulesBody() };
  for (const model of models) {
    for (const [arm, system] of Object.entries(arms)) {
      for (const task of tasks) {
        const reply = await call(model, system, task.prompt);
        appendFileSync(out, `${JSON.stringify({ date, provider: values.provider, model, arm, task_id: task.id, reply })}\n`);
        console.log(`${model} ${arm} ${task.id}`);
      }
    }
  }
  console.log(`Wrote ${out}. Score it with: node bench/score.mjs ${out}`);
  return 0;
}

process.exitCode = await main().catch((err) => {
  console.error(err.message);
  return 1;
});
