# Find the home and resume a task

Choose the [project paragraph](../../templates/project.md) for a checkout that needs only the guides. Copy it into project instructions. For automatic lookup, path settings or a shared task record, use the [CLI](../../tools/home/index.mjs) with Node 20+ and Git. Both routes start from the project's own instructions. A failed home lookup leaves those instructions available.

## Try a handoff

From this home's checkout, run these commands in Bash or PowerShell. The first is read-only. The second creates one private record in the primary checkout. Keep the JSON output private. It can contain machine paths, app context and the full history.

Before writing, `start` and `record` append any needed `**/_private/` and `/local/` rules to the primary checkout's `.git/info/exclude`. This preserves existing entries and covers linked worktrees and branches that lack those ignore rules. The rules stay local to the clone. The CLI reports additions on standard error. Starting with an unfamiliar app key also prints a warning and lists existing app directories in primary. Check the spelling before you start. A new key creates a new directory.

```sh
node tools/home/index.mjs resolve --app day-log
node tools/home/index.mjs start --app day-log --note "Check January 31 with reader 2"
```

Copy the returned `run` value in place of `RUN_ID` in both commands. The `evidence` field names the directory for any supporting files. The helper keeps the observations and handoff in `run.jsonl` there.

```sh
node tools/home/index.mjs record --app day-log --run RUN_ID --note "Writer emitted A only. Next check the end date."
node tools/home/index.mjs read --app day-log --run RUN_ID
```

For a task spanning multiple apps use `--cross` in place of `--app day-log` throughout. Use one run for the investigation. Independent starts get distinct IDs. Check the ID and app in the first JSON line when reading by hand. A new clone has its own state and returns `context: null` until a context file exists.

| Useful practice | What goes wrong otherwise |
| --- | --- |
| Keep Day Log background in `apps/day-log/_private/context.md` and runs in `apps/day-log/_private/runs/<id>/`. | Saving context in a linked worktree makes it disappear when that worktree is removed. |
| Use `_private/runs/<id>/` for one cross-app record. | Separate copies in both apps can give the next person different recovery steps. |
| Map the example alias `day_log` to `day-log`. Inspect and reconcile any older private directory before resuming. | Blind underscore replacement can merge unrelated keys. The CLI recognizes this explicit alias and stops on a legacy private directory. |
| Edit and run scripts and fixtures from the active checkout. Use primary for reference material and ignored files. | Running the primary script to test a branch can give a passing result for yesterday's code. |

## Find a checkout

```sh
node tools/home/index.mjs resolve --project ../writer
node tools/home/index.mjs resolve --project ../writer --home .
```

Paths are relative to the calling directory. An explicit `--home` wins over `KAMKIE_HOME`. Either selects a checkout root, including a renamed or linked checkout. Without a mapping, the helper recognizes the home itself or checks for `kamkie-ops` under the project primary's parent and grandparent. It checks the Git root and origin (GitHub HTTPS, SSH or scp syntax). Two matches require a mapping. The origin identifies the project, without attesting to local edits. To adapt a fork, change the identity and directory in [git.mjs](../../tools/home/git.mjs) and the project paragraph together.

The JSON pairs `project` and `home` with `projectPrimary` and `primary`. Use regular clones or linked worktrees with a primary `.git` directory. Run native Git on each OS. In WSL with Windows-created worktrees on mounted drives, add `--git-windows` to use `git.exe` and `wslpath` for both repositories. Supply Linux paths to Node. For example, from a mounted home run `node tools/home/index.mjs resolve --git-windows --project ../writer`.

## Customize or remove

For manual setup, first open the primary checkout's `.git/info/exclude` and put these rules on separate lines at the end, preserving the existing entries. Check the file and its parents for links before editing. A branch can override these rules or track files, so check the destination again after switching branches.

```gitignore
**/_private/
/local/
```

Copy [context.md](../../templates/local/context.md) to the app path above and edit it. For machine settings, copy [home.json](../../templates/local/home.json) to `local/overrides/home.json` in primary. Set the optional `tool` to an absolute path, for example `{"tool":"/usr/bin/node"}`. Use the caller's OS syntax. The CLI reports a path and source without executing the tool. Try `node tools/home/index.mjs resolve --tool /opt/bin/node` on Linux. Priority runs from explicit input through machine JSON and `KAMKIE_TOOL` to the current Node executable. Use `local/scratch/<id>/` for disposable work.

`resolve` and `start` validate only the winning tool setting. An empty environment value falls back to Node. `read` and `record` skip tool settings so a session on another OS can resume the same run.

Before manual writes check the actual destination with `git check-ignore -v -- PATH` and `git ls-files -- PATH`. Expect an ignore match and no tracked files. Check each component for links. The CLI checks its own state paths before use. This assumes a trusted checkout where other processes leave the directory structure in place. Follow the [privacy checklist](../../PRIVACY.md) when sharing a reproduction.

To return to manual use, remove the CLI invocation and any mapping from personal instructions. The JSON lines remain readable. Preserve needed records before retiring a clone. To omit the helper from a fork, remove `tools/home/`, `tests/state.test.mjs` and the optional templates together.

References include [Git worktrees](https://git-scm.com/docs/git-worktree), [rev-parse](https://git-scm.com/docs/git-rev-parse), [check-ignore](https://git-scm.com/docs/git-check-ignore) and [WSL interoperability](https://learn.microsoft.com/en-us/windows/wsl/filesystems#interoperability-between-windows-and-linux).
