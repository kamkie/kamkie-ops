# Check when Push asks first

**Push** can send commits without the IDE's Push Commits dialog, but only when the target is clear. Run this check after changing push rules, repository detection or the supported IDE version.

**You need** a plugin checkout, JDK 25 and Git. The first run downloads an IDE. The tests push only to temporary local repositories, as long as no Git variable redirects them.

## Run the tests

Variables such as `GIT_DIR` override the folder a Git command names. If your shell inherited one, the tests or the commands below could change a real repository. Start a fresh shell at the root of the plugin checkout and clear them first.

```powershell
pwsh -NoProfile
git rev-parse --local-env-vars | ForEach-Object { Remove-Item "Env:$_" -ErrorAction Ignore }
.\gradlew.bat test --tests "pl.devopssolutions.aicommitall.vcs.SafeImmediatePushDecisionPolicyTest" --tests "pl.devopssolutions.aicommitall.validation.LocalGitRepositoryValidationTest"
```

On Linux or macOS, use `./gradlew` with the same arguments in the same PowerShell session. Expect `BUILD SUCCESSFUL`. The first class covers the decision. The second covers the Git states behind it. Neither opens an IDE, so continue with the next section when the change reaches the Commit window.

## Try it in a sandbox IDE

In the same shell, make a disposable repository. Its only remote is a local folder.

```powershell
$lab = Join-Path ([IO.Path]::GetTempPath()) "push-check-$([guid]::NewGuid().ToString('N'))"
git init --bare "$lab/remote.git"
git init -b main "$lab/work"
git -C "$lab/work" config user.name "Push Check"
git -C "$lab/work" config user.email "push-check@example.com"
git -C "$lab/work" remote add origin "$lab/remote.git"
Set-Content "$lab/work/note.txt" "first"
git -C "$lab/work" add note.txt
git -C "$lab/work" commit -m "Start"
$lab
```

Open a second terminal at the plugin checkout, clear the Git variables there too and run `.\gradlew.bat runIde`. Keep the first terminal for the commands that use `$lab`. In the sandbox, open the `work` folder and set up a commit-message provider. That provider can receive the diff, so keep the invented text.

| Do this | Expect |
| --- | --- |
| Edit `note.txt` and choose **Push**. The branch has no upstream yet. | The IDE's Push Commits dialog opens. Cancel it. |
| Run `git -C "$lab/work" push -u origin main`, edit the file again and choose **Push**. | The commit reaches the local remote with no dialog. |
| Run `git -C "$lab/work" branch --unset-upstream`, commit an edit in a terminal and choose **Push** with nothing left to commit. | The workflow stops. No dialog opens and nothing is pushed. |

After each row, compare `git -C "$lab/work" log --oneline -3` with `git -C "$lab/remote.git" log --oneline -3 main`. The first row leaves the remote empty, so its log command reports an error. That is expected.

## If it fails

A push without the dialog in the first row is the serious case. Stop, keep the sandbox log and start at `SafeImmediatePushDecisionPolicy`. An extra dialog in the second row is safer but still wrong. Check how the target was resolved. Turn either one into a test in the first class above.

When you are done, close the sandbox, delete the folder printed as `$lab` and close both shells.

Last run: December 31, 2026, at [9f734ee](https://github.com/kamkie/intellij-ai-commit-all-plugin/tree/9f734ee397232058ab2809eb4130044684af49e3). All 20 tests passed on Windows. The sandbox steps have not been run yet.

[AI Commit All](../../README.md)
