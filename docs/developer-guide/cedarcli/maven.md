# Maven and Java Dependencies

CEDAR's Java code has a dependency order. Shared build settings and libraries must be available
before the services and clients that use them. Maven keeps the locally built artifacts so that each
later stage can resolve the results of the earlier ones.

The practical order is:

1. parent settings;
2. shared libraries;
3. backend projects and services; and
4. clients.

You normally do not need to run those stages by hand. `cedarcli build java`, covered on the next
page, follows the complete order and stops if a required stage fails.

## Local Development Versions

Development branches use a Maven snapshot version such as `3.0.7-SNAPSHOT` after the 3.0.6 release. That moving version is
convenient on one development machine because a new local build can replace the previous result.
When an exact shared version is required, CEDAR publishes an immutable build train instead. The
[publishing chapter](publishing.md) explains the difference.

Every cedarcli build that can reach Java runs the unit and embedded integration suites by default.
Those suites are backend-free, so a live CEDAR stack is not required. Use `--skip-tests` explicitly
for a compile/install-only pass after the tests have already passed. Immutable train assembly skips Maven tests and relies on the captured
commits' CI evidence. The [platform release](release.md#running-a-release) runs Maven
tests on the stamped release build. Publishing the resulting artifacts is a separate step.

## Repair Maven State

Most builds should reuse Maven's local cache. Clean it only when an old CEDAR artifact is clearly
interfering with the current source.

Remove the locally cached CEDAR artifacts and rebuild them with:

```bash
cedarcli build maven clean cedar
cedarcli build java
```

If the entire Maven cache is damaged, the broader command is:

```bash
cedarcli build maven clean all
```

This removes CEDAR and third-party dependencies, so the next build must download everything again.
It is a recovery command, not a routine first step.
