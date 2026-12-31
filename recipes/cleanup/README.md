# Review duplicates or prepare a repeatable cleanup

The example loader treats literal command aliases as a set. A duplicate
`export` entry has no effect. If a loader counts registrations, assigns
priority by position or uses a repeated name to trigger a second action,
keep the review and change the rule before applying it.

From this directory with Node 20+, review [the sample](aliases.txt):

```sh
node aliases.mjs aliases.txt
```

Expect duplicates at lines 4 and 7. Check who reads them and how dynamic
plugin names are resolved. An unused-looking pattern can have external callers.
For a review, quote the finding and its consequence. The input stays intact.

For a repeatable fix, [aliases.mjs](aliases.mjs) can also produce a candidate.
Give it a new file in an existing scratch directory.

```sh
node aliases.mjs aliases.txt --out "/path/to/scratch/candidate.txt"
git diff --no-index -- aliases.txt "/path/to/scratch/candidate.txt"
node aliases.mjs "/path/to/scratch/candidate.txt"
```

Git exits 1 when it shows the expected two deletions. The final review
should print `[]`. Comments, patterns and mixed-case names stay in place.
Compare the commands registered by the real loader and invoke one literal
and one plugin command before taking the diff. Discard the candidate to
undo the trial. A second run targeting the same file fails to protect the
previous result.

Reference: [Git comparisons outside the index](https://git-scm.com/docs/git-diff).
