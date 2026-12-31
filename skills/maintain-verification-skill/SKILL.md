---
name: maintain-verification-skill
description: Bring an existing feature map or verification guide back in line with the app, and separate outdated instructions from real defects. Use after an app changes, when a check starts failing for unclear reasons, or for a periodic review. Do not use to create the first check (create-verification-skill).
---

# Keep a check honest

Change the map, its fixtures and its helper scripts. Report product defects to the project instead of editing the expectation to match them.

## 1. Compare the map with the app

```sh
node tools/improve/verify.mjs audit path/to/feature-map.json
node tools/improve/verify.mjs run path/to/feature-map.json
```

Do both. The audit compares files and the list of features. It cannot see behavior. A clean audit with a failing run is a real finding.

Read the source and recent changes behind each finding. Open the app for anything the map cannot check.

## 2. Decide what each difference means

| What you see | What it is | What to do |
| --- | --- | --- |
| The project meant to change the behavior, and the map shows the old one | Outdated map | Update the example and cite the change |
| The promise still stands, and the app breaks it | Product defect | Keep the failing example and report it |
| The run reads "blocked" | Missing prerequisite | Name what is missing. Leave the result open |
| The app works, and the script cannot reach it | Broken check | Repair the script and replay |
| The app offers something with no example | Gap | Add an example if people rely on it |

When you cannot tell whether a change was meant, look for the decision in the project's history. If there is none, report both readings and leave the expectation as it was.

## 3. Prove the repair

Run `prove` again after changing an expectation. A repaired check still has to catch the old defects. Then run `accept`. It records the source only when every example passes.

Report one outcome: **current** with nothing to change, **updated** with the corrections, or **blocked** with the missing prerequisite. List product defects separately.
