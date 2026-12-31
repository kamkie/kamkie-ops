// The published library: valid cards, current pages, working links.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { GENERATED, loadLibrary, staleOutputs } from '../tools/practices/lib.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = join(root, 'practices');
const { cards, problems } = loadLibrary(dir);

test('every card is valid', () => {
  assert.ok(cards.length > 0);
  assert.deepEqual(problems, []);
});

test('generated pages match the cards', () => {
  assert.deepEqual(staleOutputs(dir, cards), []);
});

test('every card cites a source', () => {
  assert.deepEqual(cards.filter((card) => !card.sources.length).map((card) => card.slug), []);
});

test('the rejected list has every rejected and deferred card, and no other', () => {
  const page = readFileSync(join(dir, 'REJECTED.md'), 'utf8');
  const listed = [...page.matchAll(/^\| \[.*?\]\((cards\/[^)]+)\)/gm)].map((match) => match[1]).sort();
  const expected = cards.filter((card) => ['reject', 'defer'].includes(card.verdict)).map((card) => card.file).sort();
  assert.deepEqual(listed, expected);
});

test('local links in the guides and lists resolve', () => {
  const pages = ['practices/README.md', 'docs/options/practices.md', ...GENERATED.filter((name) => name.endsWith('.md')).map((name) => `practices/${name}`)];
  const broken = [];
  for (const page of pages) {
    const path = join(root, page);
    for (const [, target] of readFileSync(path, 'utf8').matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g)) {
      if (!existsSync(resolve(dirname(path), target.split('#')[0]))) broken.push(`${page}: ${target}`);
    }
  }
  assert.deepEqual(broken, []);
});
