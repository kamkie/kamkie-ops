import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const home = fileURLToPath(new URL('..', import.meta.url));
const skills = ['grill-me-with-docs', 'shape-intent'].filter((name) => existsSync(join(home, 'skills', name)));

const markdownIn = (folder) =>
  !existsSync(join(home, folder)) ? [] : readdirSync(join(home, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return markdownIn(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
const pages = [
  'docs/options/design.md',
  ...markdownIn('workflows'),
  ...markdownIn('templates/intent'),
  ...skills.map((name) => join('skills', name, 'SKILL.md')),
].filter((path) => existsSync(join(home, path)));
const read = (path) => readFileSync(resolve(home, path), 'utf8').replaceAll('\r\n', '\n');
const withoutCode = (text) => text.replace(/^ *```[\s\S]*?^ *```/gm, '').replace(/`[^`\n]*`/g, '');

function anchors(text) {
  return withoutCode(text.replace(/`([^`\n]*)`/g, '$1'))
    .split('\n')
    .filter((line) => /^#{1,6} /.test(line))
    .map((line) => line.replace(/^#+ /, '').toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-'));
}

test('local links lead to existing files and headings', (t) => {
  if (!existsSync(join(home, 'CATALOG.md'))) {
    t.skip('needs the rest of the home');
    return;
  }
  const broken = [];
  for (const page of pages) {
    for (const [, link] of withoutCode(read(page)).matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
      const [path, anchor] = link.split('#');
      const target = path ? resolve(home, dirname(page), path) : resolve(home, page);
      if (!existsSync(target)) broken.push(`${page} -> ${link}`);
      else if (anchor && !anchors(read(relative(home, target))).includes(anchor)) broken.push(`${page} -> ${link}`);
    }
  }
  assert.deepEqual(broken, []);
});

for (const name of skills) {
  test(`${name} can be discovered and used outside the home`, () => {
    const text = read(join('skills', name, 'SKILL.md'));
    const [, header] = text.match(/^---\n([\s\S]*?)\n---\n/) ?? [];
    assert.ok(header, 'needs a header between --- lines');
    const fields = Object.fromEntries(header.split('\n').map((line) => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 2)]));
    assert.deepEqual(Object.keys(fields).sort(), ['description', 'name']);
    assert.equal(fields.name, name);
    assert.ok(fields.description.length > 0 && fields.description.length <= 1024);
    assert.doesNotMatch(fields.description, /: | #/, 'would need quotes in YAML');
    for (const [, link] of withoutCode(text).matchAll(/\]\(([^)]+)\)/g)) {
      assert.match(link, /^https:/, `${link} would break when the skill is copied`);
    }
    assert.match(text, /advi[cs]e[^\n]*\|[^\n]*Leave files unchanged/i);
  });
}

test('the Day Log examples have no template prompts left', () => {
  for (const page of markdownIn('templates/intent/examples')) {
    assert.doesNotMatch(withoutCode(read(page)), /(^|[\s*(|])_[^_\n]+_/m, page);
  }
});
