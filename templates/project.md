# Connect a project

Keep the project's purpose, build commands, tests and delivery process in its own checkout. A contributor with that checkout alone should be able to make and verify a change.

When contributing an example back to this public home, use the [privacy checklist](../PRIVACY.md) to turn it into a reproducible case.

## Starter for a new project

Use these questions to write the project's own introduction. Existing projects can link to the answers they already maintain.

- Who uses the project, and what should become easier for them?
- Which example demonstrates success? What falls outside the project's scope?
- How can a contributor run it, exercise that example and check for regressions?
- Where do proposed changes go, and which checks and reviews apply?

## Let a session find this home

For projects that use this home, add the following paragraph to the tracked instructions your client reads, such as `AGENTS.md`. This example covers a regular clone and Git worktrees linked to it.

> For shared engineering practices such as export compatibility, look for `github.com/kamkie/kamkie-ops`. Use the local mapping for that repository if configured. Otherwise run `git rev-parse --path-format=absolute --git-common-dir` from the project. If this fails in WSL for a Windows-created worktree on a mounted drive, use Windows Git from Bash with `win=$(git.exe -C "$(wslpath -w "$PWD")" rev-parse --path-format=absolute --git-common-dir) && wslpath -u "${win%$'\r'}"`. The parent of the returned `.git` directory is the primary checkout. Look for a directory named `kamkie-ops` under its parent and grandparent. Check each candidate's repository root and origin against the expected repository. With one matching checkout, open its `CATALOG.md` and read the guide for the task. Keep project work in the active worktree. If the home is missing, inaccessible or ambiguous, explain the gap when relevant and continue with the project's own guidance.

A local mapping can be as simple as a checkout path in your personal agent instructions. For an unusual Git layout, such as a worktree attached to a bare repository, provide that path directly. The origin check helps identify a repository. It says nothing about local changes to the guide.

## Windows and WSL

Run the lookup with the Git installation that created the worktree. Linux Git can read a regular clone on a mounted Windows drive, but a linked worktree may point to a Windows path like `D:/projects/example/.git/worktrees/fix`. Linux Git can interpret that path as relative and fail to locate the repository.

For a Windows-created worktree on a mounted drive, this Bash example uses Windows Git from WSL and converts its result to a Linux path. Run it inside the project with Windows interoperability enabled and `git.exe` on your path.

```bash
project_win=$(wslpath -w "$PWD") &&
common_win=$(git.exe -C "$project_win" rev-parse --path-format=absolute --git-common-dir) &&
common=$(wslpath -u "${common_win%$'\r'}") &&
dirname "$common"
```

The printed directory is the primary checkout. Continue the same two-location search from there. For worktrees created by Linux Git in WSL, use the regular Git command in the project paragraph.

## Try it

Open a fresh session in a linked worktree and ask, “We changed our export format. How can we check whether existing clients still work?” Look for the [comparison across versions](../guides/export-compatibility.md) and the project's actual test commands. Check which local file the session used.

If both searched locations contain matching directories named `kamkie-ops` and there is no mapping, the session should report the ambiguity. A clone called `kamkie-ops-review` falls outside this search. Use a mapping to select it.

[Catalog](../CATALOG.md)
