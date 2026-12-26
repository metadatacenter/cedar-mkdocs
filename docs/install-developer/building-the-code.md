# Build CEDAR from Source

A native installation runs the Java artifacts and frontend dependencies produced from your local
checkouts. Build once before the first start, then rebuild only the area you change.

## Build Java for the First Installation

From any directory, run:

```bash
cedarcli build java
```

This builds the Java repositories in dependency order, including the event listener needed by
Keycloak's setup on the infrastructure page. Unit and embedded integration tests run without a
live CEDAR stack. Continue with certificates, infrastructure, and backend initialization before
building and starting the frontends on the final installation page.

To compile and verify the frontend sources as well before a backend is available, run
`cedarcli build all`, which runs the Java and frontend checks (including consumer demos) without
starting any servers or running whole-stack smoke tests.

## Build Java or Frontends Separately

For backend-only work:

```bash
cedarcli build java
```

The Java build always follows the required parent, libraries, project, and clients order. You do
not need to remember or reproduce that sequence manually.

For frontend-only work:

```bash
cedarcli build frontends
```

Frontend development builds work like Maven snapshots: `cedarcli build frontends` builds your
checked-out libraries and components — including uncommitted edits — checks the applications that
depend on them, restarts the local frontends, verifies the served bundles, and runs whole-stack
smoke tests against the running backend and HTTPS router. You do not need to publish packages or
update version pins in `package.json` first; if a required local library or component fails to
build, the run stops rather than falling back to an older package. Use `cedarcli test frontends`
when you want to build and run the test suites without restarting services or running smoke tests.

To build only Workspace and Template Designer alongside their local component dependencies, run
`cedarcli build split-frontends`. On a native staging or production server, pass `--server-payload`
after configuring the environment URLs to generate locked, content-hashed static bundles for nginx.

All Java build commands (`java`, `parent`, `libraries`, `project`, `clients`, `this`, and `all`)
run unit and embedded integration tests by default. Pass `--skip-tests` when you only want a quick
compile-and-install pass after the tests have already succeeded.

## Build a Smaller Target

The main Java layers can be built independently when the earlier layers have not changed:

```bash
cedarcli build parent
cedarcli build libraries
cedarcli build project
cedarcli build clients
```

Inside an individual repository, use:

```bash
cedarcli build this
```

After rebuilding a running microservice, restart it so the new JAR replaces the process that was
already serving requests:

```bash
cedarcli native restart resource
```

`cedarcli native status` marks a Java process as `STALE` when its JAR was rebuilt after that process
started. A green health value does not override that warning; restart the service and confirm its
binary is `current` before testing it.

## Recover from a Corrupt Maven Cache

Normal builds reuse Maven's local dependency cache. If that cache is demonstrably inconsistent,
remove only the CEDAR artifacts and rebuild:

```bash
cedarcli build maven clean cedar
cedarcli build java
```

`cedarcli build maven clean all` removes the complete Maven cache and should be reserved for a
deliberate full reset, because every dependency must then be downloaded again.

Build trains and publication are development workflows rather than installation steps. They are
explained in the [cedarcli Manual](../developer-guide/cedarcli/index.md).
