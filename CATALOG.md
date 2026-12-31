# Projects and engineering guides

## Find the owner

| What are you changing? | Start here |
| --- | --- |
| Live meeting assistance or the record of a meeting | [Minuta](apps/minuta/README.md) |
| Bookmark behavior across different implementations of the same product | [Stackverse](apps/stackverse/README.md) |
| Generating commit messages or committing and pushing changes from a JetBrains IDE | [AI Commit All](apps/ai-commit-all/README.md) |
| Why did the final day disappear from a sample export? | [Day Log](apps/day-log/README.md) |
| Currently installed agent instructions, hooks, plugins or skills | [agent-customizations](https://github.com/kamkie/agent-customizations) |
| Shared engineering practices and the project starter | [kamkie-ops](README.md) |

For work that crosses repositories, follow one example from the code that produces the data to the code that consumes it. Check each project's documentation for the contract it owns. If the project is missing here, start with the [public repository list](https://github.com/kamkie?tab=repositories).

## Find a guide

Start with the question you need to answer. Use the project's own instructions for the supported versions, commands and review process.

| Question | Where to start | What you can take back to the project |
| --- | --- | --- |
| Will an existing client still read a new export? | [Check export compatibility](guides/export-compatibility.md) | A small example, a comparison across versions and a concise review note |
| How can a project session find these guides? | [Connect a project](templates/project.md) | A short section for the project's agent instructions |

These guides work as ordinary Markdown. When citing one, give the file you actually read and the revision you checked. Local edits may differ from the published version.

[Project intent](docs/INTENT.md) · [Home](README.md)
