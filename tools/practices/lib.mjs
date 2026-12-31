// Read, check and render the practice cards. Node built-ins only.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { renderBrowser } from './browser.mjs';

export const VERDICTS = ['keep', 'adapt', 'reject', 'defer'];
export const AREAS = ['workflows', 'development', 'verification', 'architecture', 'process', 'agents', 'privacy', 'worktrees', 'operations'];
export const AUTHORITIES = ['recommendation', 'owner'];
export const SECTIONS = ['Why it is tempting', 'Bad example', 'Good example', 'Better idea', 'Reconsider when', 'Sources'];
export const GENERATED = ['REJECTED.md', 'INDEX.md', 'browse.html'];
const FIELDS = ['title', 'verdict', 'authority', 'why', 'do', 'checked', 'basis', 'history', 'related'];
const REQUIRED = FIELDS.slice(0, 6);
const SOURCE = /^- \[([^\]]+)\]\((https:\/\/[^\s)]+)\)\. (.+?) <!-- check: (.+?) -->$/;

export const slash = (path) => path.split(sep).join('/');
export const normalize = (text) => text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

// A plain YAML value that GitHub can also render as a table.
export function plainValueProblem(value) {
  if (!value) return 'is empty';
  if (/: |\s#|:$/.test(value)) return 'contains ": " or " #", which breaks YAML front matter';
  if (/^[\[\]{}"'`@%&*!|>?,#-]/.test(value)) return 'starts with a character YAML treats specially';
  if (/[\r\n]/.test(value)) return 'spans several lines';
  return null;
}

export function parseCard(text, { slug, area, file }) {
  const problems = [];
  const card = { slug, area, file, related: [], sections: {}, sources: [] };
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(normalize(text));
  if (!match) return { card, problems: [`${file}: needs front matter between two --- lines`] };
  const seen = new Set();
  for (const line of match[1].split('\n')) {
    const at = line.indexOf(': ');
    const key = at < 0 ? line : line.slice(0, at);
    if (at < 0 || !FIELDS.includes(key)) { problems.push(`${file}: unknown or empty field "${line}"`); continue; }
    if (seen.has(key)) problems.push(`${file}: duplicate field "${key}"`);
    seen.add(key);
    const value = line.slice(at + 2).trim();
    const problem = plainValueProblem(value);
    if (problem) problems.push(`${file}: ${key} ${problem}`);
    card[key] = key === 'related' ? value.split(',').map((s) => s.trim()).filter(Boolean) : value;
  }
  const missing = REQUIRED.filter((key) => !seen.has(key));
  if (missing.length) problems.push(`${file}: missing ${missing.join(', ')}`);
  const parts = match[2].split(/^## /m);
  if (parts[0].trim()) problems.push(`${file}: text before the first section`);
  const names = [];
  for (const part of parts.slice(1)) {
    const end = part.indexOf('\n');
    const name = (end < 0 ? part : part.slice(0, end)).trim();
    names.push(name);
    card.sections[name] = end < 0 ? '' : part.slice(end + 1).trim();
  }
  if (names.join('|') !== SECTIONS.join('|')) problems.push(`${file}: sections must be, in order, ${SECTIONS.join(', ')}`);
  for (const name of SECTIONS) if (name in card.sections && !card.sections[name]) problems.push(`${file}: "${name}" is empty`);
  for (const line of (card.sections.Sources ?? '').split('\n').filter(Boolean)) {
    const source = SOURCE.exec(line);
    if (source) card.sources.push({ title: source[1], url: source[2], claim: source[3], phrase: source[4] });
    else problems.push(`${file}: source needs "- [Title](https://...). What it supports. <!-- check: phrase on the page -->", got "${line.slice(0, 80)}"`);
  }
  return { card, problems };
}

function checkCard(card, slugs, practicesDir, fileExists) {
  const { file } = card;
  const problems = [];
  const oneOf = (key, allowed) => {
    if (card[key] && !allowed.includes(card[key])) problems.push(`${file}: ${key} "${card[key]}" is not one of ${allowed.join(', ')}`);
  };
  oneOf('verdict', VERDICTS);
  oneOf('authority', AUTHORITIES);
  if (!AREAS.includes(card.area)) problems.push(`${file}: folder "${card.area}" is not one of ${AREAS.join(', ')}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(card.slug)) problems.push(`${file}: use lowercase words joined by hyphens for the file name`);
  if (card.checked && !isDate(card.checked)) problems.push(`${file}: checked must be a real date written YYYY-MM-DD`);
  if (card.authority === 'owner' && !card.basis) problems.push(`${file}: an owner decision needs a basis that says where it was made`);
  if (card.authority === 'recommendation' && card.basis) problems.push(`${file}: only an owner decision has a basis`);
  for (const other of card.related) if (other === card.slug || !slugs.has(other)) problems.push(`${file}: related card "${other}" does not exist`);
  for (const body of Object.values(card.sections)) {
    for (const [, target] of withoutCode(body).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^https:\/\//.test(target)) continue;
      const path = resolve(practicesDir, dirname(file), target.split('#')[0]);
      if (path.startsWith(resolve(practicesDir, 'cards') + sep)) problems.push(`${file}: link cards through "related" so removal can clean up, not "${target}"`);
      else if (!fileExists(path)) problems.push(`${file}: broken link "${target}"`);
    }
  }
  return problems;
}

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const withoutCode = (text) => text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');

export function loadLibrary(practicesDir, { fileExists = existsSync } = {}) {
  const cardsDir = join(practicesDir, 'cards');
  const cards = [];
  const problems = [];
  const files = existsSync(cardsDir) ? readdirSync(cardsDir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()) : [];
  for (const entry of files) {
    const full = join(entry.parentPath ?? entry.path, entry.name);
    const file = slash(relative(practicesDir, full));
    const place = /^cards\/([^/]+)\/([^/]+)\.md$/.exec(file);
    if (!place) { problems.push(`${file}: expected cards/<area>/<name>.md`); continue; }
    const parsed = parseCard(readFileSync(full, 'utf8'), { area: place[1], slug: place[2], file });
    cards.push(parsed.card);
    problems.push(...parsed.problems);
  }
  cards.sort((a, b) => AREAS.indexOf(a.area) - AREAS.indexOf(b.area) || (a.slug < b.slug ? -1 : 1));
  const slugs = new Set();
  for (const card of cards) {
    if (slugs.has(card.slug)) problems.push(`${card.file}: the name "${card.slug}" is used twice`);
    slugs.add(card.slug);
  }
  for (const card of cards) problems.push(...checkCard(card, slugs, practicesDir, fileExists));
  return { cards, problems };
}

// The browser page embeds this function unchanged, so keep it self-contained.
export function matchesFilter(card, filter) {
  for (const key of ['verdict', 'area', 'authority']) if (filter[key] && card[key] !== filter[key]) return false;
  const haystack = [card.slug, card.title, card.why, card.do, card.basis ?? '', card.area, card.verdict, ...Object.values(card.sections)].join('\n').toLowerCase();
  return (filter.search ?? '').toLowerCase().split(/\s+/).every((word) => haystack.includes(word));
}

const cell = (text) => text.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
const title = (text) => text[0].toUpperCase() + text.slice(1);
const note = '<!-- Generated from cards/ by tools/practices/practices.mjs build. Edit a card, then rebuild. -->';
const byLine = (card) => (card.authority === 'owner' ? 'Owner' : 'Recommendation');

function areaTables(cards, columns, row) {
  return AREAS.flatMap((area) => {
    const rows = cards.filter((card) => card.area === area);
    if (!rows.length) return [];
    return [`### ${title(area)}`, '', `| ${columns.join(' | ')} |`, `| ${columns.map(() => '---').join(' | ')} |`, ...rows.map((card) => `| ${row(card).map(cell).join(' | ')} |`), ''];
  });
}

export function renderRejected(cards) {
  const row = (card) => [`[${card.title}](${card.file})`, card.why, card.do, card.sections['Reconsider when'], byLine(card)];
  const columns = ['Idea', 'Why not', 'Do this instead', 'Reconsider when', 'Decided by'];
  const rejected = cards.filter((card) => card.verdict === 'reject');
  const deferred = cards.filter((card) => card.verdict === 'defer');
  return [
    note, '', '# What we turn down', '',
    'Each idea here attracts people for a real reason. Open a card for the case where it goes wrong, a version that works and the sources. A recommendation stands until the owner confirms or changes it.', '',
    `[Filter this list in a browser](browse.html#verdict=reject) after cloning · [All cards](INDEX.md) · [How to prune](README.md)`, '',
    `## Rejected (${rejected.length})`, '', ...areaTables(rejected, columns, row),
    `## Not now (${deferred.length})`, '', 'Good ideas waiting for the problem they solve.', '', ...areaTables(deferred, columns, row),
  ].join('\n').trimEnd() + '\n';
}

export function renderIndex(cards) {
  const count = (verdict) => cards.filter((card) => card.verdict === verdict).length;
  return [
    note, '', '# All practice cards', '',
    `${cards.length} cards: ${VERDICTS.map((verdict) => `${count(verdict)} ${verdict}`).join(', ')}.`, '',
    '[What we turn down](REJECTED.md) · [How to use and prune](README.md)', '',
    ...areaTables(cards, ['Practice', 'Verdict', 'What to do', 'Decided by'], (card) => [`[${card.title}](${card.file})`, title(card.verdict), card.do, byLine(card)]),
  ].join('\n').trimEnd() + '\n';
}

export function renderAll(cards) {
  return { 'REJECTED.md': renderRejected(cards), 'INDEX.md': renderIndex(cards), 'browse.html': renderBrowser(cards, { areas: AREAS, verdicts: VERDICTS, authorities: AUTHORITIES, sections: SECTIONS, matchesFilter }) };
}

export function staleOutputs(practicesDir, cards) {
  return Object.entries(renderAll(cards)).filter(([name, text]) => {
    const path = join(practicesDir, name);
    return !existsSync(path) || normalize(readFileSync(path, 'utf8')) !== text;
  }).map(([name]) => name);
}
