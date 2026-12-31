# Why kamkie-ops exists

**I want to open a project, describe the outcome I need and keep working without reconstructing the team's engineering practices in every new session.**

A contributor should be able to start with a single checkout. Someone who works across several repositories should be able to carry the same intent, evidence and open questions between them. A coding agent joining halfway through should be able to tell what is known, what changed and which decision still belongs to the project.

## One change, two starting points

Suppose an export drops the last day of a date range. The writer and reader live in different repositories.

- **From the project**, a contributor can reproduce the loss with a short example, find the relevant tests and check the project's compatibility promise. A pointer to this home can supply a reusable way to compare versions.
- **From this home**, a maintainer can identify the projects involved and follow the same example across the boundary. Inspecting the file before it reaches the reader reveals which side first lost the date.

Both routes should end with the same useful answer. A reviewer can see the affected versions, the proof that the missing day is back and a case that already worked and still does.

## Goals

1. **Make a fresh checkout useful.** A contributor can find the project's purpose, run its checks and follow its contribution process with the tools the project documents.
2. **Make shared practices easy to find.** A session opened in a project or a linked worktree can locate this home and read the guide it needs without a global skill installation. If the home is unavailable or ambiguous, the project still supplies a useful starting point.
3. **Connect intent to evidence.** A small fix can be explained with a failing example and a regression check. A change across several projects can carry the same example through review, rollout and verification.
4. **Support different ways of working.** A person, one agent or several agents can use the same engineering guidance. Each project defines which reviews count and what qualifies a change for delivery.
5. **Let other teams adapt the work.** A team can adopt a guide, skill or tool in its own engineering home, supply its own defaults and maintain it independently.
6. **Keep workflows compatible across operating systems.** Someone moving between Windows, Linux and macOS should be able to follow the same example and get the same outcome. Start by testing on native Windows and Linux under WSL. Check paths, worktrees, line endings and shell differences with real files. Record which environments were exercised and where a platform needs its own steps.

## Non-goals

- Running every project from a central checkout. Source changes, build commands and release decisions belong to the owning project.
- Making personal preferences part of the shared workflow. Public preferences can be selected separately. Private decisions, machine mappings and synchronization history belong in a private workspace.
- Requiring a particular agent, model subscription or global installer to read and use the engineering guides.
- Turning every change into a full planning exercise. The amount of evidence depends on what could go wrong and who needs to act on it.

## Transition

The long-term goal is to supersede [agent-customizations](https://github.com/kamkie/agent-customizations). Today it supplies the installed instructions, skills, plugins and hooks.

Move one capability at a time. Start with the problem it solves, then compare the old and new behavior on the same task. For an installed component, include an upgrade and a return to the previous version with local settings intact. Identify the source to use for future updates when ownership moves.

The transition is complete when each capability people still rely on has a documented home and a working update path, and the previous repository is no longer needed for setup or recovery.
