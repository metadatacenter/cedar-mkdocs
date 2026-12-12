# Docker Development

Docker mode runs the complete CEDAR system in containers. It is the simplest way to reproduce a
known application state because the whole deployment can use one verified build train.

Follow the [Docker installation guide](../../install-docker/overview/index.md) for configuration,
certificates, and first-time setup. This page covers the normal cedarcli workflow after that setup.

## Start CEDAR

Select Docker mode and confirm the configuration:

```bash
cedarcli mode docker
cedarcli env status
cedarcli docker validate
```

Start the latest verified train and wait for the complete application to become ready:

```bash
cedarcli docker start all --pull missing --timeout 1800
cedarcli docker status
```

`--pull missing` downloads images that are not already on the machine. Use `--pull always` when you
want Docker to check the registry again, or `--pull never` when the selected images must come only
from the local cache.

Select a verified train by ID to reproduce a specific deployment. For example,
CEDAR 3.0.6 used `3.0.6-dev.20261211.1429`. A Git release tag such as
`release-3.0.6` identifies the tooling. Supply the train ID for the images.

```bash
cedarcli docker start all --train 3.0.6-dev.20261211.1429 --pull missing --timeout 1800
```

`cedarcli docker status` renders one grouped table for infrastructure, microservices, and, in full
Docker mode, frontends. Each service row shows Compose health, whether the running image is the
configured image, its published or internal ports, and its restart count. `MISMATCH` is a failure
even when the container is healthy: it means the running image is not the selected train or local
development tag. The final summary also reports the authentication and public-route acceptance
checks and the active image set.

## Operate on One Part

The start and stop commands also accept smaller targets:

```bash
cedarcli docker start infra --detach
cedarcli docker start microservices --detach
cedarcli docker start microservice resource --detach
cedarcli docker start frontends --detach
cedarcli docker start frontend workspace --detach
cedarcli docker start keycloak --detach
```

When an active deployment is recorded, a partial start defaults to its image
selection. Keep the same selection across services when diagnosing a deployment. The
optional `admin` target starts the administration tools and is managed separately from the main
deployment. Docker targets spell the OpenView microservice `open`, as in
`cedarcli docker start microservice open`, where native mode uses `openview`.

## Build Docker Images

Starting CEDAR uses existing images; it does not build them. Developers changing Docker definitions
can build a complete group or one image:

```bash
cedarcli docker build infra
cedarcli docker build microservices
cedarcli docker build frontends
```

Infrastructure and microservice builds use the current completed Maven train unless `--train` or
`--local` selects another input. An interactive frontend build uses compatibility pins and is not a
reconstruction of the train's verified npm graph; use the already-published train images when exact
frontend reproduction matters.

Building one server image, such as `cedarcli docker build microservice resource`, first builds the
CEDAR base images it is built from, `cedar-java` and `cedar-microservice`, so that it cannot inherit
stale ones. `--no-deps` skips those bases. Nothing checks what it finds instead, so use it only when
bases of exactly the version being built, made from the current base definitions, are already
present.

To construct images from locally built Java artifacts, use the local path consistently:

```bash
cedarcli build java
cedarcli docker build infra --local
cedarcli docker build microservices --local
cedarcli docker build frontends --local
cedarcli docker start all --local --pull never
```

Use the published train path for reproducible deployments and the local path while developing
changes that have not been published. The local frontend build is an explicit development
experiment, not promotion evidence for a train.

## Stop or Reset CEDAR

An ordinary stop preserves application data:

```bash
cedarcli docker stop all
```

The `cedarcli docker remove` commands are for resetting or uninstalling the deployment. In
particular, removing volumes deletes databases, certificates, logs, and other persistent state. The
[Docker run page](../../install-docker/build-and-run.md) explains the reset choices and their
consequences.
