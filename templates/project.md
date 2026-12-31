# Connect a project

Keep the project's purpose, build commands, tests and delivery process in its own checkout. A contributor with that checkout alone should be able to make and verify a change.

## Starter for a new project

Use these questions to write the project's own introduction. Existing projects can link to the answers they already maintain.

- Who uses the project, and what should become easier for them?
- Which example demonstrates success? What falls outside the project's scope?
- How can a contributor run it, exercise that example and check for regressions?
- Where do proposed changes go, and which checks and reviews apply?

## Let a session find this home

For projects that use this home, add the following paragraph to the tracked instructions your client reads, such as `AGENTS.md`. This example covers a regular clone and Git worktrees linked to it.

> For shared engineering practices such as export compatibility, look for `github.com/kamkie/kamkie-ops`. Use the local mapping for that repository if configured. Otherwise run `git rev-parse --path-format=absolute --git-common-dir` from the project. The parent of the returned `.git` directory is the primary checkout. Look for a directory named `kamkie-ops` under its parent and grandparent. Check each candidate's repository root and origin against the expected repository. With one matching checkout, open its `CATALOG.md` and read the guide for the task. Keep project work in the active worktree. If the home is missing, inaccessible or ambiguous, explain the gap when relevant and continue with the project's own guidance.

A local mapping can be as simple as a checkout path in your personal agent instructions. For an unusual Git layout, such as a worktree attached to a bare repository, provide that path directly. The origin check helps identify a repository. It says nothing about local changes to the guide.

## Try it

Open a fresh session in a linked worktree and ask, “We changed our export format. How can we check whether existing clients still work?” Look for the [comparison across versions](../guides/export-compatibility.md) and the project's actual test commands. Check which local file the session used.

If both searched locations contain matching directories named `kamkie-ops` and there is no mapping, the session should report the ambiguity. A clone called `kamkie-ops-review` falls outside this search. Use a mapping to select it.

[Catalog](../CATALOG.md)
