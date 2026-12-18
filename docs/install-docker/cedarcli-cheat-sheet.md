# CEDAR CLI Cheat Sheet

For a first installation, follow [Get the Installation Tools](cli-and-scripts.md),
[Configure Your Installation](configuration.md) and [Set Up Local Certificates](local-certificates.md)
in order. Set the terminology catalog and both image prefixes before selecting
Docker mode. The CLI records these choices for subsequent shells.

For an existing Docker installation, load the alias and check the saved mode.

```bash
export CEDAR_HOME="$HOME/CEDAR_DOCKER"
alias cedarcli='source "$CEDAR_HOME/cedar-cli/cli.sh"'
cedarcli mode
```

Mode selection starts nothing. The choices are `native`, `hybrid`, and `docker`. A second selection
is rejected; stop the current deployment and run `cedarcli mode --clear` before changing it. Clear
refuses while the selected topology still owns processes or Compose projects. If the optional admin
project is running, stop it separately with `cedarcli docker stop admin`.
If Docker has already been deliberately shut down and therefore cannot confirm teardown, use
`cedarcli mode --clear --force` to discard the inactive deployment record.

Use `cedarcli env status` to see the selected mode and effective profile. `env list` and `env filter`
read that effective profile and redact credentials. In hybrid mode, append `native` or `docker` to
select the environment being inspected.

## Normal Docker Workflow

```bash
cedarcli docker validate
cedarcli docker start all --pull missing --timeout 1800
cedarcli docker status
cedarcli docker stop all
```

`cedarcli docker setup one-time-setup` recreates the private Docker network, so run it only while the stack is stopped.
The three lower-level setup commands are available separately as
`cedarcli docker setup create-network`, `create-certificates-volume`, and `copy-certificates` when
repairing one resource. Ordinary stops and starts preserve the network,
certificates and named volumes that hold CEDAR data.
Keep Docker running until stop completes. When the daemon is unavailable, aggregate stop reports one
error without attempting each stack. `mode --clear --force` clears CLI state only; it does not stop
or remove Docker resources.

## Start or Stop One Target

These are independent examples. Use `--detach` to leave the selected
target running in the background.

```bash
cedarcli docker start infra --detach
cedarcli docker start keycloak --detach
cedarcli docker start frontend workspace --detach
cedarcli docker stop microservice resource
```

`kk` is the short spelling of `keycloak`. `frontend all` and `microservice all` are accepted, but
the clearer group spellings are `frontends` and `microservices`.

## Deployment Modes

| Mode | Runtime selected by the CLI |
| --- | --- |
| `docker` | All 25 core containers, including the seven frontend applications |
| `hybrid` | The 18-container Docker backend, with Docker nginx routing to seven native frontend servers |
| `native` | The complete host-based deployment; Docker commands are unavailable |

## Image Selection and Pulling

An ordinary start selects the latest completed and verified Docker train. The options change that
selection or control how it reaches this machine:

- `--pull missing` downloads only absent images. This is the normal first-start choice.
- `--pull always` checks the registry even when a local image is present.
- `--pull never` requires every selected image to exist locally.
- `--train "$TRAIN_ID"` selects a particular older, completed train.
- `--local` selects locally built development tags rather than a published train.

The timeout covers the complete start, including image downloads. A cold pull is several gigabytes,
so the example gives it 30 minutes. Later starts normally finish much sooner.

## Build Images from Checked-out Source

Most installations do not need to build images. Developers can build the complete local image set
from a [full source checkout](../install-developer/overview/index.md#get-the-cedar-source).
Run Docker builds with the [image prefixes](configuration.md#select-the-cedar-image-repositories)
exported in the build shell.

```bash
cedarcli build java
cedarcli docker build infra --local
cedarcli docker build microservices --local
cedarcli docker build frontends --local
cedarcli docker start all --local --pull never
```

`cedarcli build` runs Java tests by default. Use `cedarcli build java --skip-tests` for an explicit
compile/install-only pass; `--tests` is the paired explicit spelling of the default. The option is
available on `this`, `parent`, `libraries`, `project`, `clients`, `java`, and `all`, but not
on frontend-only build commands.

Docker build targets are `infra`, `microservices`, `frontends`, `admin`, `all`, or one
image name. `all` builds every image, including the four optional administration images.
`--no-deps` skips required CEDAR base images and should be used only when the exact bases are
already present.

If the local Maven cache is demonstrably inconsistent, remove only CEDAR artifacts before
rebuilding. A complete cache reset also removes third-party dependencies and is deliberately
broader:

```bash
cedarcli build maven clean cedar
cedarcli build maven clean all
```

## Build Workspace and Template Designer

Workspace and Template Designer can be targeted with their local component dependencies:

```bash
cedarcli build split-frontends
cedarcli build split-frontends --server-payload
```

The ordinary development build automatically builds and verifies current local component producers,
including uncommitted edits, without registry publication or manual pin updates. `--server-payload`
explicitly selects the separate pinned workflow and generates the static trees nginx serves on a
native staging or production host. On a host that also serves the legacy Template Editor,
`cedar-template-editor`, `cedarcli build server-frontends --server-payload` generates all three
trees. Workspace and Template Designer publish with the other frontends, through
`cedarcli publish frontends` and `cedarcli publish all`.

## Immutable Development Trains

CEDAR maintainers publish one internally consistent Maven, npm, and Docker set with:

```bash
cedarcli publish train --dry-run
cedarcli publish train
```

Set `TRAIN_ID` to the ID printed by the real dispatch. Use `--resume` only if
the status reports a recoverable failure.

```bash
cedarcli publish train-status "$TRAIN_ID"
cedarcli publish train-status "$TRAIN_ID" --watch
cedarcli publish train --resume "$TRAIN_ID" --dry-run
cedarcli publish train --resume "$TRAIN_ID"
```

`cedarcli publish train --dry-run` rehearses dispatch without reserving an ID.
The real dispatch allocates an identifier such as `3.0.6-dev.20261211.1429`. `train-status` reduces
the workflow to its Maven, npm, and Docker stages, names a failed subcheck, and prints whether to
start a new ID, resume, or do nothing; `--watch` follows compact matrix counts and emits a quiet
one-minute active-step heartbeat during unchanged stages. Local dry-run also checks CI for each
exact remote `develop` commit, giving only GitHub indexing delay and transient 502/503/504 failures
a bounded retry, and validates npmrc key names without printing values. It
performs the live read-only publication probe using environment credentials or
`~/.m2/settings.xml`. Resume uses the exact source manifest already recorded for that train; preview
it with `--dry-run` when diagnosing an interruption.
Create a new train when newer source commits must be included.

## Formal Release

For a formal release, set `VER` to the unused release version, `NEXT` to the next
version without the `-SNAPSHOT` suffix, `TRAIN_ID` to a completed train, and
the three `PUBLIC_*_VERSION` variables to the matching npm releases. See the
[worked example](../developer-guide/cedarcli/release.md#cedar-3x-release-example).
Run `plan` first. Use `start` only to publish the release.

```bash
cedarcli release plan \
  --version "$VER" \
  --next-version "$NEXT-SNAPSHOT" \
  --from-train "$TRAIN_ID" \
  --cee-version "$PUBLIC_CEE_VERSION" \
  --ced-version "$PUBLIC_CED_VERSION" \
  --cevcd-version "$PUBLIC_CEVCD_VERSION"

cedarcli release start \
  --version "$VER" \
  --next-version "$NEXT-SNAPSHOT" \
  --from-train "$TRAIN_ID" \
  --cee-version "$PUBLIC_CEE_VERSION" \
  --ced-version "$PUBLIC_CED_VERSION" \
  --cevcd-version "$PUBLIC_CEVCD_VERSION"

cedarcli release status --watch
cedarcli release resume             # compact, retained task logs
cedarcli release resume --verbose   # stream raw task output
```

To abandon an eligible failed release, set `WHY` to the reason and run
`cedarcli release abandon --version "$VER" --reason "$WHY"`.

`plan` is the complete read-only release gate. `start` reruns that gate and advances the
manifest-owned ledger. It requires exact package/version decisions for every npm install script and
runs release installs in strict mode. Compact progress is the default; `--verbose` streams the raw
output that is otherwise retained in task logs, and `status --watch` follows the ledger with a
one-minute heartbeat. Transient transport retries are automatic; after a hard failure, fix the
cause and use `resume`. If a corrected train must replace an attempt that has not
begun snapshot publication, `abandon` retains its evidence and frees the release slot. It is refused
after external publication may have begun. Only an accepted status means the release is complete.

## Local CI

A passing local run of a repository's own workflows answers for its commit wherever a gate would
wait for green GitHub Actions:

```bash
cedarcli ci coverage                  # which repositories local CI answers for
cedarcli ci run cedar-core-library    # run one repository's CI at origin/develop
cedarcli ci status                    # local CI's answer for each develop head
cedarcli ci status --post             # publish each passing record's commit status
```

## Public npm Release

The TypeScript model library, CEE, CED and CEVCD have independent versions.
Use the [public npm release example](../developer-guide/cedarcli/release.md#releasing-the-public-npm-packages)
for package names, next development versions and release notes. Run
`cedarcli release npm plan` with those inputs before publishing. Use the same
inputs with `cedarcli release npm start` to publish from `main` after green CI.

```bash
cedarcli release npm status
cedarcli release npm resume
```

Use `resume` only for a run that stopped while waiting or after a failure.

## Diagnose a Docker Service

```bash
cedarcli docker status
docker ps -a --filter name=server-resource
docker logs --tail 200 server-resource
```

The grouped status table reports Health, Image, Ports, and Restarts for each service. A healthy
container marked `MISMATCH` is still a failure because it is not running the selected image set.
The summary reports container readiness, acceptance checks, and the active train or local tag.

If the CLI reports no mode, follow [Configure Your Installation](configuration.md)
to select the catalog and image prefixes before running `cedarcli mode docker`.
Stop and clear any previous mode first.

## Cleanup Commands

```bash
cedarcli docker remove containers
cedarcli docker remove images
cedarcli docker remove network
cedarcli docker remove volumes
cedarcli docker remove all
```

Containers, images, and the network are recreatable. `remove volumes` deletes databases,
certificates, logs, and other persistent state. `remove all` deletes the complete local Docker
installation, including those volumes.

Use `cedarcli <command> --help` at every level for the authoritative options.
