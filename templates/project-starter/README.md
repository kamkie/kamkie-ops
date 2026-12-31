# Day Log

Readers need a daily report that includes both dates on the request. This example accepts calendar dates already normalized to YYYY-MM-DD. Records arrive in report order. Time zone conversion belongs to the caller.

## Try a change

Run `node --test report.test.mjs` with Node.js 20+ from this directory. The report from January 30 through January 31 contains A and B. Record C belongs to February. Change the upper bound in `report.mjs` to an exclusive comparison. The check should now name the missing B. Restore the inclusive comparison and rerun. A one-day report also needs to work.

## Hand off a change

Propose a patch with the example, command and observed IDs. The report maintainer checks the date contract and test result before accepting a change. For a different project, replace this introduction, example code, command and handoff with its own.

A useful note for a regression reads “With the exclusive end date I saw only A. With the inclusive comparison I saw A and B, and the one-day case returned B.”
