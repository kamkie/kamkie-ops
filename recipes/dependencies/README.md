# Resolve an alert or schedule upgrades

## One named alert

A synthetic advisory, EXAMPLE-1, affects `day-codec@1.0.0`. Version 1.0.1
contains the fix. The exporter declares 1.0.1, yet `day-writer` ships a private
copy of 1.0.0. A green build or an updated top-level declaration misses it.

From this directory, pass [bundles.mjs](bundles.mjs) the installed npm CLI
JavaScript file and an existing scratch directory. The lab builds local
tarballs and uses npm offline. Example with a standard Windows Node installer
and PowerShell, with `$scratch` set to your directory:

```powershell
$cli = Join-Path (Split-Path (Get-Command node).Source) node_modules/npm/bin/npm-cli.js
node bundles.mjs $cli $scratch
```

On Linux with npm installed under the Node prefix, use Bash:

```bash
node bundles.mjs "$(npm root -g)/npm/bin/npm-cli.js" "$scratch"
```

For distro packages, `readlink -f "$(command -v npm)"` may point directly to
`npm-cli.js`. The lab checks the frozen lock, the actual loaded version and
the bundled path. Inspect `direct-only`, `repaired` and `rollback` in the
printed directory with `npm explain day-codec`. Only the writer upgrade
repairs both paths. Restoring the original lock and manifest brings the alert back.

In a real incident, record advisory, affected range, owner, path and artifact
before changing anything. Use the smallest compatible parent fix and retest
the feature. If the owner has no fixed build, record exposure, containment,
owner and next check. For a claimed backport match the exact build to the
vendor bulletin. Recheck the shipped copy and the alert after deployment.

| Stack | Trace the owner | Verify the change |
| --- | --- | --- |
| npm | `npm explain day-codec` and `npm ls day-codec --all` | `npm ci` in a clean checkout, then exercise the packaged writer |
| Gradle / Spring Boot | `./gradlew :service:dependencyInsight --configuration runtimeClasspath --dependency day-codec` | `./gradlew :service:bootJar` then `jar tf service/build/libs/service.jar` with the actual archive name. Check `BOOT-INF/lib/` and run the export on the shipping JDK. |

## Routine maintenance

Pick a scheduler responsible for each manifest. Running both over the same
files can produce duplicate work.

- **GitHub.** Copy [dependabot.yml](dependabot.yml) to `.github/dependabot.yml`.
  Adjust the npm root for a subproject. It schedules npm weekly and Actions
  monthly. The lint group covers minor and patch version updates. Configure
  security alerts and updates separately in repository settings.
- **Renovate.** For a repository connected to Renovate, put
  [renovate.json](renovate.json) at the root. This option includes Gradle and
  the wrapper and offers a six-hour Monday UTC window for new branches.
  Check that the runner actually visits during the window. Remove unused
  managers and adapt the lint group to packages tested together.

Check the first proposed diff, dependency graph, peer requirements and
lockfile. For a plugin requiring a new host major, compare a plugin-only
install with a paired update using `npm install --strict-peer-deps` in
separate trial checkouts. Exercise the host with the plugin loaded.
Revert the configuration to end a trial and check the scheduler's inherited
defaults and outstanding requests. A pending named alert still needs follow-up.

References: [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/),
[npm explain](https://docs.npmjs.com/cli/v11/commands/npm-explain/),
[Gradle dependency insight](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html),
[Dependabot options](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference)
and [Renovate schedule and package rules](https://docs.renovatebot.com/configuration-options/).
