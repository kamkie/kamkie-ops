# Migrate one boundary at a time

Run these commands from this directory. Use an existing scratch directory
and replace the example paths. Each experiment stands alone.

## Java 17 to 21

With Node 20+, a JDK 17 home and a JDK 21 home, run:

```sh
node jvm.mjs "/path/to/jdk17" "/path/to/jdk21" "/path/to/scratch"
```

[The runner](jvm.mjs) compiles [a library](Day.java) and [a caller](Export.java)
with different release targets. The caller expects leap day. Compare these
options using the printed class directories and your own launcher:

- **Launcher first.** Run the original artifact on 21, update the library,
  then raise the application target. Check the same leap-day result each time.
- **Keep 17 supported.** Keep both class targets at 17 and run the artifact
  on both JDKs. The library-first failure in the lab shows why compiling the
  caller for 17 alone cannot preserve that promise.

Going back to 17 after raising the target requires the previous artifact and
libraries as well. In a Gradle service, compare `./gradlew --version` and
`./gradlew javaToolchains` with the actual image launcher. Run the wrapper's
tests and the packaged service on the chosen runtime. This lab uses plain
classes, so packaging, plugins and application startup remain project checks.

## JavaScript to TypeScript

With TypeScript on PATH, start with `tsc -p .`. The [small config](tsconfig.json)
checks the existing [JSDoc version](legacy.mjs) and one [consumer](consumer.mts).
Keep the JSDoc option for a project that ships plain JavaScript. For a staged
conversion, move one function into a [typed module](typed.mts). The consumer
compares both signatures and checks that a string count still fails type checking.

```sh
tsc -p . --noEmit false --outDir "/path/to/scratch/compiled"
node "/path/to/scratch/compiled/consumer.mjs"
```

Use a fresh output directory. Both readers should keep zero distinct from a
missing count. In a trial copy, change `??` to `||` in the typed reader and
rerun both commands. The types still fit, but the zero case fails. Switch
the caller back to the original module to recover. Remove the original once
callers, generated declarations and packaged entry points work from a clean build.

References: [javac release targeting](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html)
and [TypeScript migration guide](https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html).
