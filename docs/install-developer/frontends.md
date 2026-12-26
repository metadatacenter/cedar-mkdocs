# Start the Native Frontends

The native frontend processes compile and serve checked-out source, which makes them suitable for
interactive development. nginx remains the public entry point: the browser uses CEDAR's HTTPS
hostnames, and nginx routes each request to the appropriate local frontend or backend service.

No frontend files are copied into nginx.

## Build the Frontends

With the infrastructure and initialized backend from the preceding pages running, build and start
the frontends:

```bash
cedarcli build frontends
```

This compiles your checked-out components and frontend applications — including uncommitted
edits — runs the applicable unit, integration, browser, and visual checks, deploys the built
bundles into the local frontends, verifies what the servers serve, and runs whole-stack smoke
tests. Because development builds behave like Maven snapshots, local component changes flow into
every consuming application without publishing packages or editing `package.json` pins, and
missing or out-of-date npm dependencies in the frontend checkouts are installed automatically.

Re-run `cedarcli build frontends` after changing shared components, updating dependencies, or
pulling coordinated frontend updates. Checks whose inputs match an earlier passing run are reused
automatically (pass `--no-reuse` to run every suite again), and `cedarcli test frontends` runs the
same build and test suites without deploying or starting the servers.

## Start the Frontend Tier

`cedarcli build frontends` leaves the frontends running. On a later visit, start an already-built
and configured installation with:

```bash
cedarcli native start all
cedarcli native status
```

The process controller records PIDs under `$CEDAR_HOME/log/run` and writes each application's output
under `$CEDAR_HOME/log`. It does not open terminal windows.

The browser-facing applications are:

| Application | URL |
| --- | --- |
| Workspace | `https://workspace.metadatacenter.orgx` |
| Template Designer | `https://designer.metadatacenter.orgx` |
| OpenView | `https://openview.metadatacenter.orgx` |
| Content | `https://content.metadatacenter.orgx` |
| Monitoring | `https://monitoring.metadatacenter.orgx` |
| Bridging | `https://bridging.metadatacenter.orgx` |

## Log In and Verify the Installation

Open `https://workspace.metadatacenter.orgx` and log in. A reset development installation provides
`test1@test.com` with password `test1` and `test2@test.com` with password `test2`.

Open a folder, create or edit a template, and open a metadata instance. That path exercises shared
authentication, frontend routing, and the main backend APIs rather than merely proving that a page
can be downloaded.

Once the complete native stack is running, require every managed application to be healthy:

```bash
cedarcli native health
```

For a frontend problem, follow the relevant managed log. Every frontend is named `ui-<name>`, which
keeps it apart from the like-named microservice:

```bash
cedarcli native logs ui-workspace
cedarcli native logs ui-openview
cedarcli native logs ui-content
```

Stop all frontend processes without disturbing the backend with:

```bash
cedarcli native stop frontends
```
