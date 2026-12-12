# Native Development

Native mode runs CEDAR directly from the checked-out source and locally built artifacts. It gives
backend developers a short build-and-restart loop and lets frontend developers use the normal
development servers.

Complete the [Developer Install](../../install-developer/overview/index.md) before using this mode. It
provides the host tools and services that a native deployment expects.

## Start CEDAR

Select native mode, build the source, and start the complete system:

```bash
cedarcli mode native --profile develop
cedarcli build java
cedarcli native start backends
cedarcli native restart microservices
cedarcli build frontends
```

Starting the backend before the frontend reactor makes its HTTPS and smoke checks possible. The
microservice restart ensures an already-running stack uses the JARs just built. For a first
installation, complete the database, Keycloak and initial-content setup in the installation guide
before this sequence. The reactor itself starts or restarts the frontends.

Native start, stop and restart share the coordination lock used by frontend deployment,
whole-stack smoke and UI capture. If another process owns the stack, the command reports its PID
and waits before changing services. Infrastructure commands participate too, and aggregate
start/stop keeps the lock across infrastructure and application phases. Reactor calls can reuse
their own lock. Status, health, watch and logs remain available while the stack is busy.

The profile is required when selecting native mode. Use `develop` on a workstation and `server` on
a staging or production host. The choice controls the frontend target, TLS verification policy,
and server-secret validation for every later native child process; selecting the mode itself starts
nothing. `cedarcli mode native` without `--profile develop|server` fails without changing mode.

Check that the applications and their supporting services are ready:

```bash
cedarcli native status
```

The grouped status table is the authoritative native view. For microservices and frontends it shows
the managed PID, application port and listener state, health, binary freshness, and cumulative log
error count. Infrastructure rows show their configured ports and availability in the same table.
A healthy service whose `Binary` value is `STALE` is still running an older JAR; restart it before
trusting a smoke test, and expect `cedarcli test e2e` to refuse to run until you do. A PID prefixed with `~` is a verified but unmanaged CEDAR process that restart
can adopt, while `!` marks a foreign listener that native control will not touch.

For scripts and CI checks, `cedarcli native health` provides a simple success or failure result for
the managed application tier: it succeeds only when every managed microservice and frontend is
healthy. A staging or production host that serves its frontends from nginx runs no frontend
processes, so it checks the microservices alone with `--group microservices`. `--group frontends`
checks the frontends alone. During an interactive startup, `cedarcli native watch` keeps the
lower-level process view current.

## Work on One Part

You rarely need to restart the complete system after every edit. Native start and stop commands
accept broad targets:

| Target | Scope |
| --- | --- |
| `infra` | Infrastructure services |
| `microservices` | All Java microservices |
| `backends` | Infrastructure and microservices |
| `frontends` | All frontend development servers |
| `keycloak` or `kk` | Keycloak only |
| `all` | The complete native system |

The singular forms operate on one frontend or microservice:

```bash
cedarcli native start frontend workspace
cedarcli native start microservice resource
```

After changing one backend repository, the normal loop is:

```bash
cd "$CEDAR_HOME/cedar-resource-server"
cedarcli build this
cedarcli native restart microservice resource
cedarcli native logs resource
```

`native logs` follows the service's standard output, starting from its last 100 lines. `-n` sets
that number. A restart truncates that file. For history that survives restarts, `--dropwizard`
follows the service's Dropwizard log instead, which rotates daily. A frontend's log is named with
its `ui-` prefix, as in `cedarcli native logs ui-workspace`, and has no Dropwizard log.

Angular CLI development servers rebuild application source changes automatically. Workspace and
Template Designer use Node host scripts. Restart the affected host after changing
source that it builds or stages at startup. For shared
component or dependency changes, run `cedarcli build frontends` so current sources reach every
consumer and the complete deployment is checked. A single host can be restarted with:

```bash
cedarcli native restart frontend workspace
```

Restart uses the same application targets:

```bash
cedarcli native restart microservice repo
cedarcli native restart microservices
cedarcli native restart frontend openview
cedarcli native restart frontends
cedarcli native restart frontend split-frontends
cedarcli native restart all
```

`restart all` restarts all managed applications while infrastructure stays running. The aliases
`restart microservice all` and `restart frontend all` are also supported. Infrastructure targets
such as `infra`, `backends` and `keycloak` belong to start/stop and are not restart targets.

For compatibility, bare `restart` still restarts all applications, and flat lists such as
`restart repo ui-openview` still work. Prefer the grouped syntax in new commands and scripts;
`frontend openview` identifies the browser app, while `microservice openview` identifies the Java
service. In hybrid mode, only frontend restart targets are allowed. A failed stop aborts restart
before the start step; the CLI returns the controller's failure status.

## Stop CEDAR

Stop a group with the same target used to start it, or stop everything:

```bash
cedarcli native stop frontends
cedarcli native stop all
```

Leave native mode selected during ordinary stop and restart cycles. Clear it only when moving to a
different deployment mode.

## Proxy Connection Cache

The native backend nginx upstreams cache active connections and retire them after 15 idle seconds,
before Dropwizard closes an idle connection at 30 seconds. This prevents a request from racing the
backend's idle close and receiving a proxy 502. Response-read deadlines for long-running operations
are unchanged; clients should not retry a mutating POST to hide a connection failure.

For an existing workstation, copy the `keepalive` and `keepalive_timeout` directives from the matching
backend upstream blocks in `cedar-development/os-mirror/development-macos/opt/homebrew/etc/nginx/cedar/domains/`
into the installed configuration, preserving local settings. Validate and activate them with
`sudo nginx -t && sudo nginx -s reload`. The native CLI does not currently install or reload nginx
configuration. The Docker nginx templates carry the same upstream policy.
