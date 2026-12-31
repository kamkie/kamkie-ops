#!/usr/bin/env node
// Copies a template or skill to a new path. Never overwrites.
import { constants, copyFileSync, cpSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const items = {
  fix: ['templates/intent/fix.md', 'note for a small fix'],
  'project-intent': ['templates/intent/project-intent.md', 'purpose, goals and non-goals of a project'],
  change: ['templates/intent/change.md', 'a larger change in one file'],
  'change-files': ['templates/intent/change', 'a larger change as a folder with intent, spec, plan and delivery'],
  glossary: ['templates/intent/glossary.md', 'words that need one meaning'],
  decision: ['templates/intent/decision.md', 'record of one decision (ADR)'],
  interview: ['templates/intent/interview.md', 'interview notes kept by hand'],
  'grill-me-with-docs': ['skills/grill-me-with-docs', 'skill folder, interview first'],
  'shape-intent': ['skills/shape-intent', 'skill folder, draft first'],
};

function usage() {
  const width = Math.max(...Object.keys(items).map((name) => name.length));
  const list = Object.entries(items).map(([name, [, text]]) => `  ${name.padEnd(width)}  ${text}`);
  return ['Usage: node workflows/copy.mjs <item> <new path>', '', ...list].join('\n');
}

const [name, destination, ...extra] = process.argv.slice(2);

if (name === undefined || name === '--help') {
  console.log(usage());
} else if (!Object.hasOwn(items, name) || !destination || extra.length > 0) {
  console.error(usage());
  process.exitCode = 2;
} else {
  const source = join(home, items[name][0]);
  const target = resolve(destination);
  try {
    mkdirSync(dirname(target), { recursive: true });
    if (statSync(source).isDirectory()) {
      mkdirSync(target); // Fails if the folder exists, even when it is empty.
      for (const entry of readdirSync(source)) {
        cpSync(join(source, entry), join(target, entry), { recursive: true });
      }
    } else {
      copyFileSync(source, target, constants.COPYFILE_EXCL);
    }
    console.log(`Created ${target}`);
  } catch (error) {
    console.error(
      error.code === 'EEXIST'
        ? `${target} already exists or its parent is a file. Nothing was changed. Choose a new path.`
        : `Could not copy ${name}: ${error.message}`,
    );
    process.exitCode = 1;
  }
}
