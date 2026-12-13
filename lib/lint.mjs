import { readFileSync } from 'node:fs';

const phrases = JSON.parse(readFileSync(new URL('./phrases.json', import.meta.url), 'utf8'));

export const RULES = [
  'answer-first',
  'no-closer',
  'list-max-5',
  'numbered-steps',
  'commands-fenced',
  'ends-with-next'
];

const TOOLS = 'npm|npx|pnpm|yarn|bun|git|pip|pip3|python|python3|node|deno|docker|kubectl|cargo|go|make|curl|wget|brew|apt|apt-get|composer|wp|gh|terraform|rails|bundle|php|mvn|gradle|dotnet';
const SUBS = 'run|install|uninstall|test|ci|i|add|remove|commit|push|pull|fetch|status|checkout|switch|clone|build|exec|init|start|stop|up|down|apply|plan|rebase|merge|reset|log|diff|stash|tag|publish|login|get|update|upgrade|-m|-c|-v|--version|[\\w./-]+\\.(?:py|js|mjs|cjs|ts|sh|php)';
const COMMAND = new RegExp(`(?:^|[\\s(:])(?:\\$\\s+)?(?:sudo\\s+)?(?:${TOOLS})\\s+(?:${SUBS})(?=\\s|$|[.,;:)])`, 'i');
const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const NEXT_LINE = /^(?:\*\*|__)?next:/i;

function stripMarkup(line) {
  return line.replace(/^\s*(?:[-*+]|\d+[.)]|#+|>)\s*/, '').replace(/[*_`]/g, '').trim().toLowerCase();
}

export function parseLines(text) {
  const raw = text.replace(/\r\n?/g, '\n').split('\n');
  const lines = [];
  let fence = null;
  raw.forEach((content, i) => {
    const marker = content.match(/^\s*(```+|~~~+)/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (content.trim().startsWith(fence)) fence = null;
      lines.push({ no: i + 1, content, code: true });
      return;
    }
    lines.push({ no: i + 1, content, code: fence !== null });
  });
  return lines;
}

function prose(lines) {
  return lines.filter((l) => !l.code && l.content.trim() !== '');
}

function checkAnswerFirst(lines) {
  const first = prose(lines)[0];
  if (!first) return [];
  const text = stripMarkup(first.content);
  const hit = phrases.openers.find((p) => text.startsWith(p));
  return hit ? [{ line: first.no, message: `Opens with preamble "${hit}" instead of the answer.` }] : [];
}

function checkNoCloser(lines) {
  const out = [];
  for (const l of prose(lines)) {
    const text = stripMarkup(l.content);
    const hit = phrases.closers.find((p) => text.includes(p));
    if (hit) out.push({ line: l.no, message: `Recap or closer phrase "${hit}".` });
  }
  return out;
}

function lists(lines) {
  const groups = [];
  let current = null;
  for (const l of lines) {
    const m = !l.code && l.content.match(LIST_ITEM);
    if (m && m[1].length < 2) {
      const ordered = /\d/.test(m[2]);
      if (!current || current.ordered !== ordered) {
        current = { ordered, start: l.no, items: [] };
        groups.push(current);
      }
      current.items.push({ line: l.no, text: m[3] });
    } else if (l.code || l.content.trim() === '' || /^\s{2,}\S/.test(l.content)) {
      continue;
    } else {
      current = null;
    }
  }
  return groups;
}

function checkListMax(lines) {
  return lists(lines)
    .filter((g) => g.items.length > 5)
    .map((g) => ({ line: g.start, message: `List has ${g.items.length} items; keep it to 5 or fewer.` }));
}

function startsWithSequence(text) {
  const t = text.replace(/[*_`]/g, '').trim().toLowerCase();
  return phrases.sequenceWords.some((w) => t.startsWith(`${w} `) || t.startsWith(`${w},`));
}

function checkNumberedSteps(lines) {
  const out = [];
  for (const g of lists(lines)) {
    if (g.ordered) continue;
    if (g.items.filter((it) => startsWithSequence(it.text)).length >= 2) {
      out.push({ line: g.start, message: 'Steps written as bullets; number them.' });
    }
  }
  for (const l of prose(lines)) {
    if (LIST_ITEM.test(l.content) || NEXT_LINE.test(l.content.trim())) continue;
    const sentences = l.content.split(/(?<=[.!?])\s+/);
    if (sentences.filter(startsWithSequence).length >= 2) {
      out.push({ line: l.no, message: 'Steps written as a paragraph; number them.' });
    }
  }
  return out;
}

function checkCommandsFenced(lines) {
  const out = [];
  for (const l of prose(lines)) {
    const outsideSpans = l.content.replace(/`[^`]*`/g, ' ');
    if (COMMAND.test(outsideSpans)) {
      out.push({ line: l.no, message: 'Command outside a code block; fence it so it can be copied.' });
    }
  }
  return out;
}

function checkEndsWithNext(lines) {
  const p = prose(lines);
  if (p.length === 0) return [{ line: 1, message: 'Empty reply.' }];
  const nextLines = p.filter((l) => NEXT_LINE.test(l.content.trim()));
  const last = lines.filter((l) => l.content.trim() !== '').at(-1);
  if (last.code || !NEXT_LINE.test(last.content.trim())) {
    return [{ line: last.no, message: 'Does not end with a "Next:" line.' }];
  }
  if (nextLines.length > 1) {
    return [{ line: nextLines[0].no, message: `Has ${nextLines.length} "Next:" lines; keep one.` }];
  }
  return [];
}

const CHECKS = {
  'answer-first': checkAnswerFirst,
  'no-closer': checkNoCloser,
  'list-max-5': checkListMax,
  'numbered-steps': checkNumberedSteps,
  'commands-fenced': checkCommandsFenced,
  'ends-with-next': checkEndsWithNext
};

export function lint(text) {
  const lines = parseLines(text);
  const findings = [];
  let passed = 0;
  for (const rule of RULES) {
    const found = CHECKS[rule](lines);
    if (found.length === 0) passed += 1;
    for (const f of found) findings.push({ rule, ...f });
  }
  findings.sort((a, b) => a.line - b.line || RULES.indexOf(a.rule) - RULES.indexOf(b.rule));
  return { score: Math.round((passed / RULES.length) * 1000) / 1000, passed, total: RULES.length, findings };
}
