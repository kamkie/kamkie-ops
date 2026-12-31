#!/usr/bin/env node
// Browse, check and prune the practice cards.
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { AREAS, AUTHORITIES, VERDICTS, loadLibrary, matchesFilter, normalize, plainValueProblem, renderAll, staleOutputs } from './lib.mjs';

const USAGE = `Usage: node tools/practices/practices.mjs <command>

  list     [filters] [--json]             show matching cards
  check                                   validate cards and generated pages
  build                                   regenerate the lists and drop references to deleted cards
  decide   <card> <verdict> [--basis ..]  record an owner decision
  remove   <card...> | filters [--yes]    preview a removal, or apply it with --yes
  sources  [filters] [--online]           list sources, or confirm each page still says what we cite

Filters: --verdict ${VERDICTS.join('|')}  --area ${AREAS.join('|')}
         --authority ${AUTHORITIES.join('|')}  --search "words"
--root <dir> selects another checkout. --force removes a card Git cannot restore.`;

class UserError extends Error {}

const options = Object.fromEntries(['verdict', 'area', 'authority', 'search', 'basis', 'root'].map((name) => [name, { type: 'string' }]));
for (const name of ['json', 'yes', 'force', 'online', 'help']) options[name] = { type: 'boolean' };

const authorityLabel = (card) => (card.authority === 'owner' ? 'owner decision' : 'recommendation');

function load(dir) {
  const { cards, problems } = loadLibrary(dir);
  if (problems.length) throw new UserError(problems.join('\n'));
  return cards;
}

function writeAll(dir, cards) {
  for (const [name, text] of Object.entries(renderAll(cards))) writeFileSync(join(dir, name), text);
}

function setFields(text, changes) {
  const [, head, rest] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(normalize(text));
  let lines = head.split('\n');
  for (const [key, value] of Object.entries(changes)) {
    const at = lines.findIndex((line) => line.startsWith(`${key}: `));
    if (value === null) lines = lines.filter((_, i) => i !== at);
    else if (at < 0) lines.push(`${key}: ${value}`);
    else lines[at] = `${key}: ${value}`;
  }
  return `---\n${lines.join('\n')}\n---\n${rest}`;
}

// Lets people delete card files by hand, or copy a few cards elsewhere, and then rebuild.
function dropMissingLinks(dir) {
  const { cards, problems } = loadLibrary(dir);
  if (problems.some((problem) => !/: related card "[^"]*" does not exist$/.test(problem))) throw new UserError(problems.join('\n'));
  const slugs = new Set(cards.map((card) => card.slug));
  return cards.flatMap((card) => {
    const missing = card.related.filter((slug) => !slugs.has(slug));
    if (!missing.length) return [];
    const path = join(dir, card.file);
    writeFileSync(path, setFields(readFileSync(path, 'utf8'), { related: card.related.filter((slug) => slugs.has(slug)).join(', ') || null }));
    return [`Removed the reference to ${missing.join(', ')} from ${card.file}`];
  });
}

// True when the last commit holds exactly what is on disk.
function restorable(dir, file) {
  const git = (...args) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true });
  return git('cat-file', '-e', `HEAD:./${file}`).status === 0 && git('diff', '--quiet', 'HEAD', '--', file).status === 0;
}

function decide(dir, cards, [slug, verdict, ...extra], values, today) {
  if (!slug || !verdict || extra.length) throw new UserError('decide needs one card and one verdict');
  const card = cards.find((item) => item.slug === slug);
  if (!card) throw new UserError(`No card named "${slug}"`);
  if (!VERDICTS.includes(verdict)) throw new UserError(`Choose a verdict from ${VERDICTS.join(', ')}`);
  const owned = card.authority === 'owner';
  const changed = verdict !== card.verdict;
  const basis = values.basis?.trim() ?? (owned && !changed ? card.basis : `Owner decision recorded ${today}`);
  const problem = plainValueProblem(basis);
  if (problem) throw new UserError(`--basis ${problem}`);
  if (owned && !changed && basis === card.basis) return `${slug}: already ${verdict}, decided by the owner. Basis kept: ${basis}`;
  // Keep what the new decision replaces, so its reason can still be traced.
  const replaced = owned || changed ? `${card.verdict}, ${owned ? card.basis : 'recommendation'} (replaced ${today})` : null;
  const history = [replaced, card.history].filter(Boolean).join('; ') || null;
  const path = join(dir, card.file);
  writeFileSync(path, setFields(readFileSync(path, 'utf8'), { verdict, authority: 'owner', basis, history }));
  writeAll(dir, load(dir));
  const trail = `\nBasis: ${basis}${replaced ? `\nKept in history: ${replaced}` : ''}`;
  const reread = !changed ? '' : `\nThe verdict changed from ${card.verdict}. Update the card's "why" and "do" lines if they still argue for the old one.`;
  return `${slug}: ${verdict}, decided by the owner${trail}${reread}`;
}

function remove(dir, cards, slugs, values) {
  const hasFilter = ['verdict', 'area', 'authority', 'search'].some((key) => values[key]);
  if (slugs.length > 0 === hasFilter) throw new UserError('remove needs card names or filters, and not both');
  const unknown = slugs.filter((slug) => !cards.some((card) => card.slug === slug));
  if (unknown.length) throw new UserError(`No card named ${unknown.join(', ')}. Nothing was removed.`);
  const targets = cards.filter((card) => (hasFilter ? matchesFilter(card, values) : slugs.includes(card.slug)));
  if (!targets.length) return 'No cards match. Nothing was removed.';
  const gone = new Set(targets.map((card) => card.slug));
  const linked = cards.filter((card) => !gone.has(card.slug) && card.related.some((slug) => gone.has(slug)));
  const plan = [...targets.map((card) => `  remove ${card.file} (${card.verdict}, ${authorityLabel(card)})`), ...linked.map((card) => `  unlink ${card.file}`)].join('\n');
  const atRisk = [...targets, ...linked].filter((card) => !restorable(dir, card.file));
  const warning = atRisk.length ? `\nGit cannot restore the current text of:\n${atRisk.map((card) => `  ${card.file}`).join('\n')}` : '';
  if (!values.yes) return `Preview, nothing changed:\n${plan}${warning}\nAdd --yes to apply${atRisk.length ? ', and --force to accept the loss above' : ''}.`;
  if (atRisk.length && !values.force) throw new UserError(`Nothing was removed.${warning}\nCommit these files first, or add --force.`);
  for (const card of linked) {
    const path = join(dir, card.file);
    const left = card.related.filter((slug) => !gone.has(slug));
    writeFileSync(path, setFields(readFileSync(path, 'utf8'), { related: left.length ? left.join(', ') : null }));
  }
  for (const card of targets) rmSync(join(dir, card.file));
  writeAll(dir, load(dir));
  return `${plan}\nRemoved ${targets.length}. ${cards.length - targets.length} cards remain.`;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: '-', mdash: '-' };
export function pageText(html) {
  return html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, dec, hex, name) => (dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : ENTITIES[name.toLowerCase()] ?? all))
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/\s+/g, ' ').toLowerCase();
}

export async function verifySources(cards, fetchPage = fetch) {
  const pages = new Map();
  for (const card of cards) for (const source of card.sources) {
    const url = source.url.split('#')[0];
    if (!pages.has(url)) pages.set(url, []);
    pages.get(url).push({ slug: card.slug, phrase: source.phrase });
  }
  const failures = [];
  const queue = [...pages];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [url, uses] = next;
      const names = [...new Set(uses.map((use) => use.slug))].join(', ');
      try {
        const response = await fetchPage(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; practice-cards-link-check)', accept: 'text/html,*/*' } });
        if (!response.ok) { failures.push(`${url} returned ${response.status} (${names})`); continue; }
        const text = pageText(await response.text());
        for (const use of uses) if (!text.includes(pageText(use.phrase).trim())) failures.push(`${url} no longer contains "${use.phrase}" (${use.slug})`);
      } catch (error) { failures.push(`${url} could not be read: ${error.cause?.code ?? error.name} (${names})`); }
    }
  };
  await Promise.all(Array.from({ length: 10 }, worker));
  return { pages: pages.size, failures: failures.sort() };
}

export async function run(argv, { today = new Date().toISOString().slice(0, 10), fetchPage } = {}) {
  let parsed;
  try { parsed = parseArgs({ args: argv, options, allowPositionals: true }); } catch (error) { throw new UserError(`${error.message}\n\n${USAGE}`); }
  const { values, positionals: [command, ...rest] } = parsed;
  if (values.help || !command) return USAGE;
  for (const [key, allowed] of Object.entries({ verdict: VERDICTS, area: AREAS, authority: AUTHORITIES })) if (values[key] !== undefined && !allowed.includes(values[key])) throw new UserError(`--${key} must be one of ${allowed.join(', ')}`);
  if (values.search !== undefined) {
    values.search = values.search.trim();
    if (!values.search) throw new UserError('--search needs at least one word. Nothing was changed.');
  }
  const root = values.root ? resolve(values.root) : fileURLToPath(new URL('../../', import.meta.url));
  const dir = join(root, 'practices');
  if (!['decide', 'remove'].includes(command) && rest.length) throw new UserError(`${command} takes no "${rest[0]}"\n\n${USAGE}`);
  switch (command) {
    case 'list': {
      const found = load(dir).filter((card) => matchesFilter(card, values));
      if (values.json) return JSON.stringify(found.map(({ slug, area, verdict, authority, title, why, do: action, file }) => ({ slug, area, verdict, authority, title, why, do: action, file })), null, 2);
      return [...found.map((card) => `${card.verdict.padEnd(6)} ${authorityLabel(card).padEnd(14)} ${card.area.padEnd(12)} ${card.slug}\n       ${card.do}`), `${found.length} cards`].join('\n');
    }
    case 'check': {
      const cards = load(dir);
      const stale = staleOutputs(dir, cards);
      if (stale.length) throw new UserError(`Out of date: ${stale.join(', ')}. Run node tools/practices/practices.mjs build`);
      return `${cards.length} cards are valid and the generated pages match.`;
    }
    case 'build': {
      const unlinked = dropMissingLinks(dir);
      const cards = load(dir);
      writeAll(dir, cards);
      return [...unlinked, `Built ${cards.length} cards.`].join('\n');
    }
    case 'decide': return decide(dir, load(dir), rest, values, today);
    case 'remove': return remove(dir, load(dir), rest, values);
    case 'sources': {
      const cards = load(dir).filter((card) => matchesFilter(card, values));
      if (!values.online) return [...new Set(cards.flatMap((card) => card.sources.map((source) => source.url)))].sort().join('\n');
      const { pages, failures } = await verifySources(cards, fetchPage);
      if (failures.length) throw new UserError(`${failures.length} problems in ${pages} pages\n${failures.join('\n')}`);
      return `All ${pages} pages are reachable and contain the cited wording.`;
    }
    default: throw new UserError(`Unknown command "${command}"\n\n${USAGE}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { console.log(await run(process.argv.slice(2))); } catch (error) {
    if (!(error instanceof UserError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
