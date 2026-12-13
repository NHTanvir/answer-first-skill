export const START_PREFIX = '<!-- answer-first-skill:start';
export const END = '<!-- answer-first-skill:end -->';

export function startMarker(version) {
  return `${START_PREFIX} v${version} -->`;
}

export function wrapBlock(body, version) {
  return `${startMarker(version)}\n${body.trim()}\n${END}`;
}

function findBlock(text) {
  const start = text.indexOf(START_PREFIX);
  if (start === -1) return null;
  const endAt = text.indexOf(END, start);
  if (endAt === -1) throw new Error('Found an answer-first-skill start marker with no end marker.');
  return { start, end: endAt + END.length };
}

export function hasBlock(text) {
  return findBlock(text) !== null;
}

export function extractBlock(text) {
  const found = findBlock(text);
  return found ? text.slice(found.start, found.end) : null;
}

export function upsertBlock(text, block) {
  const found = findBlock(text);
  if (found) return text.slice(0, found.start) + block + text.slice(found.end);
  if (text.trim() === '') return `${block}\n`;
  const sep = text.endsWith('\n\n') ? '' : text.endsWith('\n') ? '\n' : '\n\n';
  return `${text}${sep}${block}\n`;
}

export function removeBlock(text) {
  const found = findBlock(text);
  if (!found) return text;
  let before = text.slice(0, found.start);
  let after = text.slice(found.end);
  if (after.startsWith('\n')) after = after.slice(1);
  if (after === '') before = before.replace(/\n+$/, before.trim() === '' ? '' : '\n');
  return before + after;
}
