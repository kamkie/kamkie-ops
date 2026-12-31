# Adopt one engineering recipe

Start with Node 20+ at the repository root. Run `node --test tests/recipes.test.mjs`.
The tests compare an alias list before and after cleanup and exercise a release,
failed canary, rollback and retirement against a temporary loopback service.

| Your next change | What to take |
| --- | --- |
| A specific dependency alert or routine updates | [Offline npm experiment, Dependabot or Renovate](../../recipes/dependencies/README.md) |
| Java launcher upgrade or gradual JavaScript conversion | [JDK and TypeScript experiments](../../recipes/migration/README.md) |
| Review repeated names or generate a smaller list | [Alias cleanup](../../recipes/cleanup/README.md) |
| Review, ship and retire an API | [GitHub and GitLab templates, handoff and release probe](../../recipes/delivery/README.md) |

Each folder includes its sources and works on its own. Copy the files for your
case into a branch of the consuming project. Replace the sample checks with
a project example and a known failure. The shared test above imports both
`cleanup` and `delivery`. Keep the corresponding tests if taking only one.
Undo a trial by reverting its file changes and any project settings you changed.
The labs leave results in the scratch directory you supply. Remove the printed
lab directory when you finish comparing results.

The npm and Java cases adapt the questions in the earlier
[technology experiments](https://github.com/kamkie/agent-customizations/tree/7345bf06e7fab2e4b2183893404665e0540f17fc/packages/technologies/examples).
The fixtures and runners here are standalone examples.
