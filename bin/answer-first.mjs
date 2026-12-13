#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, renderAll } from '../lib/build.mjs';
import { install, uninstall } from '../lib/install.mjs';
import { lint } from '../lib/lint.mjs';

const HELP = `answer-first <command> [options]

Commands:
  build [--check]                       Regenerate the skill, output style and dist/ blocks
  install [--agent all] [--dry-run]     Add the rules block to agent instruction files
  uninstall [--agent all] [--dry-run]   Remove only the rules block
  lint <file...> [--json] [--min 1]     Score replies against the rules ("-" reads stdin)

Options:
  --agent <list>   all, or a comma list of: claude, agents, gemini, copilot
  --cwd <dir>      Project directory (default: current directory)
`;

function build(check) {
  const stale = [];
  for (const [rel, content] of Object.entries(renderAll())) {
    const path = join(ROOT, rel);
    let current = null;
    try {
      current = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    } catch {}
    if (current === content) continue;
    if (check) {
      stale.push(rel);
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
      console.log(`wrote ${rel}`);
    }
  }
  if (check && stale.length) {
    console.error(`Generated files are stale. Run "npm run build".\n  ${stale.join('\n  ')}`);
    return 1;
  }
  if (check) console.log('Generated files are up to date.');
  return 0;
}

function runInstall(fn, values) {
  const results = fn({ agent: values.agent, cwd: resolve(values.cwd), dryRun: values['dry-run'] });
  for (const r of results) {
    const verb = values['dry-run'] && r.action !== 'unchanged' ? `would be ${r.action}` : r.action;
    console.log(`${r.file}: ${verb}`);
    if (values['dry-run'] && r.diff) console.log(r.diff);
  }
  return 0;
}

function runLint(files, values) {
  if (files.length === 0) {
    console.error('lint needs at least one file, or "-" for stdin.');
    return 2;
  }
  const min = Number(values.min);
  const reports = files.map((f) => ({ file: f, ...lint(readFileSync(f === '-' ? 0 : f, 'utf8')) }));
  if (values.json) {
    console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2));
  } else {
    for (const r of reports) {
      console.log(`${r.file}: score ${r.score} (${r.passed}/${r.total} checks passed)`);
      for (const f of r.findings) console.log(`  line ${f.line}  ${f.rule}  ${f.message}`);
    }
  }
  return reports.every((r) => r.score >= min) ? 0 : 1;
}

function main(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      agent: { type: 'string', default: 'all' },
      cwd: { type: 'string', default: '.' },
      'dry-run': { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      min: { type: 'string', default: '1' },
      help: { type: 'boolean', short: 'h', default: false }
    }
  });
  const [command, ...rest] = positionals;
  if (values.help || !command) {
    console.log(HELP);
    return command || values.help ? 0 : 2;
  }
  if (command === 'build') return build(values.check);
  if (command === 'install') return runInstall(install, values);
  if (command === 'uninstall') return runInstall(uninstall, values);
  if (command === 'lint') return runLint(rest, values);
  console.error(`Unknown command "${command}".\n\n${HELP}`);
  return 2;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (err) {
  console.error(err.message);
  process.exitCode = 2;
}
