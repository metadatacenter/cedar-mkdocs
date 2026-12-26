# Building CEDAR

A build compiles your checked-out source into local artifacts. Frontend development builds work
like Maven snapshots: local library and component changes — including uncommitted edits — flow
automatically into the applications that consume them, without publishing to a registry or editing
pinned versions in `package.json`. Releases, immutable build trains, and server payload builds use
separate, explicitly locked version rules.

## Build the Java Code

After updating the repositories, build the complete Java estate with:

```bash
cedarcli build java
```

This is the safest choice after changing a shared library or pulling coordinated backend changes,
because cedarcli follows the required dependency order. Java test suites run by default and require
no live backend; a successful build therefore means the code compiled and its unit and embedded
integration tests passed.

For a fast compile/install loop after those tests have already passed, skip them explicitly:

```bash
cedarcli build java --skip-tests
```

The Java-reaching commands accept the paired `--tests` / `--skip-tests` option. Tests are enabled
when neither is supplied. Frontend-only commands do not expose this Java-specific option.

Use a narrower target when the earlier layers are already current:

```bash
cedarcli build parent
cedarcli build libraries
cedarcli build project
cedarcli build clients
```

For a change contained in the current repository, use:

```bash
cedarcli build this
```

That is usually the quickest backend development loop: build the repository you changed, then
restart the affected service in the selected deployment mode. It also runs that repository's tests
unless `--skip-tests` is supplied.

### Test Coverage

Every build that runs Java tests measures their coverage with JaCoCo. Each module that runs tests
writes an HTML report to `target/site/jacoco/index.html`. A module with Failsafe suites writes a
second report to `target/site/jacoco-it/`. When the build finishes, cedarcli says how many reports
it wrote.

A report counts only the classes its own module compiles, and credits them only with that module's
tests. When a server's suites exercise a shared library, that execution counts toward neither the
server's report nor the library's. cedarcli therefore also merges the execution data of every test
the build ran, and credits each module's classes with whichever test ran them. It prints that figure
beside the own-tests figure, and writes both, per module and per repository, to a JSON file under
`$CEDAR_HOME/.cedar/coverage/`.

## Build the Frontends

Build all registered frontend applications and shared components with:

```bash
cedarcli build frontends
```

This full frontend build compiles your current local libraries and components in isolated working
directories, builds and checks each consuming application, runs the relevant integration, visual,
and consumer-demo suites, restarts the local frontends, confirms that the running servers serve the
freshly built bundles, and runs whole-stack smoke tests. It never publishes packages or commits or
pushes Git changes.

Each run starts from your checked-out sources, reusing an earlier passing result only when all of
a project's inputs still match; if a required local library or component fails to build, the whole
run stops rather than quietly falling back to a registry package or an older build. Any temporary
dependency rewrites and resolved lockfiles stay inside the isolated build workspace, leaving your
tracked `package.json` pins untouched. Uncommitted edits are valid inputs, though you should leave
them unchanged while a build is in flight so the build's input check does not have to abort.

To run the same source build and verification suites without redeploying or running whole-stack
smoke tests, use:

```bash
cedarcli test frontends
```

Both commands skip repositories whose inputs match a previous passing run. Pass `--no-reuse` to
run every repository's checks again, and add `--force-smoke` on `cedarcli build frontends` when
you also want to repeat the smoke suite rather than reusing a passing record for the same clean
commits.

When reviewed frontend sources change, `cedarcli build frontends` also captures UI review
screenshots after smoke completes (reporting any capture failure separately so it does not fail
the build). Pass `--no-ui-review` to skip screenshot capture; running the
[automated UI review](other-commands.md#ai-review-of-captured-designer-screens) over those captures
is a separate step.

To compile only Workspace and Template Designer without a full deployment and smoke run, use:

```bash
cedarcli build split-frontends
```

Like `cedarcli build this` (when run inside a frontend repository) and `cedarcli build server-frontends`,
this automatically builds and verifies any local packages those applications depend on instead of
substituting published registry versions.

For a native staging or production server, use the separate locked server-payload workflow to
generate the static bundles that nginx serves directly:

```bash
cedarcli build split-frontends --server-payload
```

The server-payload build uses locked registry packages, requires clean source checkouts, records
source and content hashes in each generated `app/config/build-info.json`, and exits without
starting a local development server or requiring Docker.

## Build Everything

Use the broadest build when a change crosses Java and frontend boundaries or when you want a final
preflight of the complete checkout:

```bash
cedarcli build all
```

This runs the Java and frontend build/check plans and applicable consumer demos. It does not
activate a runtime, restart applications, or run whole-stack smoke. After the configured backend
is running, `cedarcli build frontends` performs that complete frontend deployment and acceptance.

For the normal edit-build-run cycle, prefer the narrowest target that includes the changed
dependency. A complete build is more reassuring, but it should not replace understanding what the
change actually affects.

## Build Concurrency

A build uses the machine's cores without being asked. For the Java code, cedarcli gives Maven one
reactor thread per detected CPU, at least one and at most sixteen, and Maven schedules modules by
their dependency graph. The four Java layers still build in order, one Maven reactor at a time.
Test classes still run serially inside each test JVM, and the resource server spreads its suite
over two test JVMs of its own.

On hosts with at least 16 cores, frontend builds default to three repository jobs and twelve
workers per repository. Smaller hosts use two jobs and half the cores per repository, at least one
and at most eight. A shared host worker pool bounds total concurrency across repositories.

Both can be set explicitly. The options go before the build target:

```bash
cedarcli build --jobs 4 java
cedarcli build --jobs 3 --workers 12 frontends
cedarcli build --jobs 1 --workers 1 all
```

`--jobs N` sets the Maven thread count and the number of concurrent frontend repositories
together, and `--jobs 1 --workers 1` is the serial path for diagnosing a failure. Each build records its command timings and exit codes under
`$CEDAR_HOME/.cedar/build-reports/`.

## Preview a Broad Build

Before running a large build, inspect its planned scope without executing the underlying commands:

```bash
cedarcli build all --dry-run
```

The preview is particularly useful after the repository inventory or a project's build process has
changed. The generated plan says `Maven clean install` when tests will run and
`Maven clean install skip tests` when `--skip-tests` was selected. A successful preview only
confirms the selected work; the real build must still pass.

## Keep Failed-Build Evidence

An isolated frontend build works in a temporary copy that is deleted when it finishes. When one
fails, cedarcli first copies the npm debug logs, the test and coverage reports, and the build's
command log into `$CEDAR_HOME/.cedar/build-reports/failures/`, and the build prints the bundle's
path. A bundle holds at most 250 MiB. Nothing removes the bundles automatically, so review them
from time to time:

```bash
cedarcli build diagnostics
cedarcli build diagnostics --apply
```

The command selects every bundle older than `--days`, 14 by default. Counting from the newest, it
also selects those that would take the kept bundles past `--max-mib`, 1024 by default. Without
`--apply` it only lists its selection. It never removes a directory it does not recognize as a
completed bundle, such as one an interrupted capture left behind. The same age limit applies to the
coverage records Java builds write to `$CEDAR_HOME/.cedar/coverage/`, which need no size limit,
because each takes a few kilobytes.
