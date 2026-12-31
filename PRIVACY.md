# What belongs in a public contribution?

Anyone can read this repository. Share the engineering problem, the method and evidence that another person can reproduce. That applies to Git history, issues, pull requests, review comments, CI output and attachments as well as the files on the default branch.

## What to keep out

| Keep private | A useful public alternative |
| --- | --- |
| Passwords, tokens, private keys, signed URLs, cookies, credentials and account configuration | Name the setting and show an empty value or a placeholder. |
| Personal details, meeting recordings, interview transcripts, assessments, customer data and excerpts from private conversations | Invent a small scenario that exercises the same behavior. Changing names alone can leave a person identifiable through dates, roles or unusual events. |
| Internal source code, project names, hostnames, endpoints, ticket links, environment inventories and incident reports | Use a fictional service, a public interface and the smallest input that reproduces the problem. |
| Agent conversations, private prompts, session links, tool output, local checkout maps, personal settings and synchronization records | Describe the steps, the expected result and the observation that changed your mind. Link public commits and public sources. |
| Raw logs, diagnostic bundles, generated reports and screenshots containing private details | Reproduce the issue with invented data and capture just the relevant output or view. |

For example, to explain a missing day in an export, create two fictional entries on successive dates. Include the writer and reader versions and which entry disappears. The original report, customer name and support ticket stay with their owner.

## Before you share

1. **Check the actual change.** Run `git status --short` and `git diff --cached` before committing. Before pushing a branch, inspect the commits going out, including earlier revisions, filenames, messages, author addresses, branch names and tags. Use an address you intend to publish for attribution.
2. **Open the result.** Read the rendered Markdown and follow its links. Inspect images for browser tabs, notifications and usernames. Check file metadata, hidden sheets and archive contents where relevant. A text scan can miss these.
3. **Check the delivery channel.** Read the issue or PR body, example commands, CI logs and each attachment as a stranger would. A file ignored by Git can still appear in a screenshot, pasted terminal output or an uploaded folder.

The [ignore file](.gitignore) covers local scratch space and environment files. Use `git check-ignore -v -- .tmp/example.txt` to check a path. Ignore rules have no effect on files Git already tracks.

## If something private slips through

For an exposed credential, revoke or rotate it first. Contact the maintainer and the affected owner privately with the location and time of exposure. Keep the sensitive value out of the report. Remove the material from the affected files, comments or attachments and check earlier commits and shared copies. A later deletion can leave the original accessible.

For Git history, coordinate cleanup with the maintainer using [GitHub's sensitive data removal guide](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
