Review the change from `base` to `HEAD` in this repository. Leave its files unchanged.

1. Read the commit message, `README.md` and `git diff base...HEAD`. Write down for yourself what must still work.
2. For each changed value or function, open every place that uses it, including files outside the diff.
3. Look for an input or sequence of calls that worked before and breaks now, or that the change promises and does not deliver. You can run `node --test checks.mjs`. Passing checks do not show that an untested case works.
4. Try to disprove each problem. Drop it if a caller, a check or the README already rules it out.

Report only problems you can explain with a concrete input and a wrong result. Leave out style, extra tests and risks without an example. An empty list is a good answer when the change is correct.

Answer with this JSON and nothing else:

```json
{
  "findings": [
    {
      "file": "src/example.mjs",
      "line": 12,
      "title": "What goes wrong, in one sentence",
      "example": "The input or steps, the expected result and the actual result",
      "fix": "The smallest change that corrects it"
    }
  ]
}
```
