---
title: Use Windows Git and WSL Git on the same clone
verdict: reject
authority: recommendation
why: Each stores worktree paths the other cannot read, and cleanup may remove live ones
do: Let one system's Git manage a clone and give the other its own clone
checked: 2026-12-31
related: line-endings-per-machine, guess-the-primary-checkout
---

## Why it is tempting

The files are visible from both sides, and one clone saves space.

## Bad example

A worktree is made in Windows. In WSL, Git cannot find it. A helpful `git worktree prune` there removes the record of a worktree in active use.

## Good example

The Windows clone keeps its worktrees. Work in WSL uses a second clone in the Linux file system, and changes travel through a branch.

## Better idea

From WSL you can still ask Windows Git questions by calling `git.exe` and converting the path with `wslpath`. Keep that for reading.

## Reconsider when

Every Git that touches the clone supports relative worktree links and you have tested both sides. Older versions then refuse the whole repository.

## Sources

- [git config, worktree.useRelativePaths](https://git-scm.com/docs/git-config). Documents relative links and the incompatibility. <!-- check: thus making it incompatible with older versions of Git -->
- [Microsoft, Working across file systems](https://learn.microsoft.com/en-us/windows/wsl/filesystems). Recommends keeping files on the side where the tools run. <!-- check: We recommend against working across operating systems with your files -->
