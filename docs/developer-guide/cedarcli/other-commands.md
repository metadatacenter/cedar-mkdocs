# Other Command Groups

These commands support release, setup, inspection, and production work. They are not part of the
normal edit-build-run loop.

## `release`

`cedarcli release` performs a formal CEDAR release from a completed build train, changing versions,
branches, and tags across the repositories and publishing to Nexus.
[Releasing CEDAR](release.md) covers the whole route.

## AI Review of Captured Designer Screens

Frontend builds can capture screenshots of key application states (for Designer, Field Designer,
Workspace, Metadata Editor, and OpenView) so they can be reviewed later for visual regressions or
layout issues. `cedarcli test ui-review-coordinate` runs an automated AI visual review over an
existing capture directory without modifying the application or the original screenshots:

```bash
cedarcli test ui-review-coordinate \
  --capture /absolute/path/to/capture/designer \
  --output /absolute/path/to/designer-review --plan
cedarcli test ui-review-coordinate \
  --capture /absolute/path/to/capture/designer \
  --output /absolute/path/to/designer-review
```

Running with `--plan` verifies the captured image hashes and lists every state that would be
reviewed without contacting an AI service or writing any output. A full run copies the capture into
the separate `--output` directory (which must sit outside the input directory) and sends the
screenshots and supporting metadata to the configured reviewer. By default this uses Codex; pass
`--reviewer claude` to use Claude Code (found on `PATH` or via `CEDAR_UI_REVIEW_CLAUDE`). Whichever
reviewer you choose must already be installed and signed in, and you can narrow a run to specific
screens by repeating `--state`.

Each captured screen and cropped detail is reviewed individually, any candidate problems are checked
by a second verification pass, and a sample of initially clean screens is double-checked independently.
Once the review finishes, the coordinator runs a calibration check on the reviewer and writes three
files to the output directory: `report.html` for grouped findings and design questions, `report.json`
for the full machine-readable output, and `coverage.json` recording the image hashes and review
status of every captured state. Complete coverage confirms that every screen was inspected, not that
every possible visual defect was caught.

If a review is interrupted, pass `--resume` with the same `--capture` and `--output` paths to pick
up where it left off. You can tune execution with `--batch-size` (default 8 states, range 1–12),
`--workers` (default 2, range 1–4), `--timeout` (default 900 seconds per reviewer turn), and
`--model` to override the reviewer's default model. Batches that exceed the reviewer's size limits
are rejected before any request is sent, and a failed calibration check is recorded in the report
rather than retried automatically.

The command exits with `0` for `REVIEWED`, `1` when `FINDINGS` or `DESIGN_REVIEW` items need
attention, and `2` for `INCOMPLETE` — for instance when images or assessments are missing, input
files changed mid-run, the original capture recorded errors, or calibration failed. Because the
review operates on a saved capture, it reflects that snapshot rather than any later deployment. See
`cedar-development/ops/FRONTEND-RUNBOOK.md` for the complete capture and review workflow.

## Triaging Retained UI Reviews

Answer the findings of retained UI reviews, and the design decisions put to you, on a local board:

```bash
cedarcli test ui-review-board --plan
cedarcli test ui-review-board
```

The board reads every coordinated and single-reviewer review under `.cedar/reports`, newest first
and grouped by application, and shows each finding with its verifier's decision, its severity and
the screenshots it cites. `--plan` lists what it would show without serving. The board listens on
port 47831 of the loopback interface only. `--port` chooses another and `--reports` another report
root. It never writes to a review. Answers go to `.cedar/reports/ui-review-board/answers.json`, and
the decisions it offers come from `decisions.json` beside it.

Each review identifies its findings afresh, so an answer belongs to an issue rather than to one
review's finding. Answering a finding opens an issue for it. When a later review reports what
appears to be the same problem, the board suggests the earlier issue, and linking the finding to it
carries the answer over. The suggestion compares wording and captured states, so it can miss a
problem described in other words on other states.

## Inspection and Setup Commands

| Group | Purpose | Starting Point |
| --- | --- | --- |
| `repo` | Explain which repositories cedarcli manages | `cedarcli repo config` |
| `check` | Check that repositories, versions, published artifacts, CI, served components and shared styling agree with the source | `cedarcli check repos` |
| `env` | Inspect the selected mode and effective settings without exposing credentials, and manage the artifact service key | `cedarcli env status` |
| `cert` | Create or renew the local certificate authority and domain certificates | `cedarcli cert setup` |
| `dev` | Prepare a development host, including directories, hostnames, and the Keycloak listener | `cedarcli dev --help` |
| `prod` | Configure built static frontends for a native production domain, and provision the artifact service key | `cedarcli prod --help` |
| `test` | Run the whole-stack smoke tiers and manage test-owned processes | `cedarcli test e2e` |

`cedarcli test e2e` runs the REST, browser, split-frontend and artifact-search smoke tiers under
`cedar-development/ops/e2e` against the native stack and records the run against the `develop`
heads it tested. The REST tier runs beside the other three, which run one after another, and its
output goes to a log file beside its report. Run it after the last build and restart.
Native smoke refuses to start while any managed service is unhealthy or stale.
[Train dispatch](publishing.md#publish-an-immutable-build-train) normally checks
this record. Release planning can also verify the completed train's remote smoke
evidence. To test a completed Docker train, supply both `--train TRAIN_ID` and
`--train-state PATH` to the checkout of the `build-trains` state branch. `cedarcli test status` and
`cedarcli test cleanup` inventory and terminate embedded MongoDB processes left behind by backend
test runs.

By default REST uses two workers and search uses four. `--rest-workers` sets the
concurrency for both, from one to four.

```bash
cedarcli test e2e --rest-workers 4
```

Suites that depend on global state, such as account
credentials or global counts, still run alone after the concurrent batch, and the full check
inventory must still pass. `--rest-workers 1` restores the serial order for diagnosis. Since the
REST tier runs beside the others, its time overlaps theirs.

The split-frontend tier runs its journeys and scripts in lanes, all at once, each with a browser of
its own. A core lane first runs the chain of Workspace steps that depend on one another, and general
lanes run the rest. The lanes take their work from one queue, longest first, so a lane that
finishes its own work early takes a share of the others'. A journey that signs in or logs out may
run in any lane. Every sign-in takes one lock that the whole machine shares, so no two happen at
once. The tier uses five general lanes by default and accepts `--split-lanes` from one to six:

```bash
cedarcli test e2e --rest-workers 4 --split-lanes 1
```

`--split-lanes 1` runs the tier sequentially, one script after another, which is the diagnostic
path. A lane that fails takes no further work while the others carry on, so the record names every
lane that failed and the step it failed in.

Every journey and script has a deadline derived from how long it took in recent runs, with
generous headroom, so one that hangs cannot hang the command. One that overruns is killed, what it
created is removed, and the record names it with its lane and how long it ran.
`--split-timeout-cap` sets the longest any one of them may take, from 60 to 7,200 seconds, and
defaults to 1,200. The cap is also the deadline of a journey no earlier run has measured. A slower
host can raise it:

```bash
cedarcli test e2e --rest-workers 4 --split-timeout-cap 1800
```

Only one split-frontend tier runs on a machine at a time, since each run takes a lock that every
session on the machine shares. A second run, from this command or any other, stops at once and
names the PID, start time and command of the run that holds it.

`cedarcli check versions` compares the version each repository declares on disk against the version
most of the estate carries, and reports one row per repository. A repository that does not match is
classified by how its checkout stands against its remote-tracking branch, because the cause decides
the remedy. A checkout that is behind its remote holds the remote's version, so it is counted
separately, reported with `cedarcli git pull` as the fix, and does not fail the command. A checkout
that is current and still disagrees is a divergence in the estate, and that is what the exit status
reports. A checkout carrying local commits is never excused by its remote. Where a repository's own
files disagree with each other, the report names a half-applied bump, which no pull repairs.

Two options adjust it. `--by-file` returns to one row per version-carrying file, which is the view
that shows which file inside a repository disagrees with its siblings. `--strict` also fails on a
checkout that is behind or whose last fetch is stale. Run `cedarcli git fetch`
first when judging a workspace. A host that
builds from its own checkout, such as a native production or staging host, gets the wrong binaries
from a stale clone, and CI runs on a fresh checkout where being behind is never expected. A build
train needs neither option, because its own preflight already requires every checked-out
repository's `develop` to equal the live remote `develop`.

The remaining checks each compare a declaration against what exists. `cedarcli check repos`
reports configured repositories that are absent, and Git clones the configuration does not name.
`cedarcli check snapshots` compares the Maven snapshot Nexus serves for each publishing repository
against the newest commit on `develop` that can change it, since a snapshot older than its source
leaves every consumer building against an artifact nobody shipped. A commit that changes only CI
configuration or documentation is passed over. `cedarcli check components` reports browser
applications' registry-pin drift, served bundle provenance and registered elements. A stale
registry pin does not block local SNAPSHOT development: `cedarcli build frontends` uses current
component sources and verifies the served bytes against its recorded artifact selection. Publishing
registry packages and advancing tracked pins is a separate delivery task.

The snapshot check asks Nexus for the version `cedar-parent` declares on `develop`, and allows a
snapshot two hours to catch up with its source before counting it as behind. `--version`,
`--grace-hours`, and `--nexus` override the version, that allowance, and the repository URL.

`cedarcli check stores` compares the database with an assumption the code makes. It checks that
each of the four artifact collections in the native profile's MongoDB carries a unique `@id` index,
and prints each collection's document count. It never builds a missing index, because a unique
index cannot be built over a collection that already holds a repeated identifier. The
[backend runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/BACKEND-RUNBOOK.md#one-document-per-identifier-which-the-store-enforces)
explains how to count the duplicates and provision the index.

`cedarcli check design-tokens` reports shared-style adoption across the embeddable components and
the applications that host them, and its `--strict` mode gates new drift against reviewed
baselines. See [Monitoring Design Token Adoption](design-tokens.md) for the repositories it scans,
its options, baseline maintenance and CI use.

`cedarcli check test-tags` reads the Java test sources. A test class that starts a Dropwizard
application, an embedded store, embedded Redis, OpenSearch or a local socket server must carry
`@Tag("integration")`, on itself or on a class it extends, and the check names each class that does
not. `cedarcli build java` runs the same check before any Maven work whenever it runs the tests, and
refuses the build on a finding. A train dry run reports findings without refusing, because the tag
changes nothing a default build runs. The
[backend runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/BACKEND-RUNBOOK.md#default-test-environment)
explains how the tag selects either kind of test.

Before scheduling an unattended train and release, run `cedarcli check unattended`.
Include `--npm` for a public npm release. This checks branches, uncommitted or
unpushed work, failed CI, and registry and GitHub sign-ins. Pending CI and missing
smoke evidence are reported so the run can wait for CI and perform smoke itself.

Two checks read continuous integration rather than artifacts. `cedarcli check ci` reports the CI
state at every `develop` head a train would capture, and `cedarcli check ci-env` compares each Java
repository's CI environment block against the one its tests require, rewriting the copies that have
drifted under `--apply`. `cedarcli check main` is separate again: it names any repository whose
`main` has changed files that `develop` has not, which a release would otherwise replace.

Use `cedarcli check versions` before coordinated publication or release work. Run
`cedarcli check openapi` after changing any REST resource annotation and before dispatching a train,
because a response that describes no content generates a client operation with no type. `cedarcli env list`
and `cedarcli env filter <TERM>` provide more detail when diagnosing configuration; sensitive
values remain redacted.

Certificate replacement deserves particular care. Renew domain certificates with
`cedarcli cert domains --force`. Replace the CA with `cedarcli cert ca --force` only when you intend
to update browser trust and regenerate the domain certificates.

## Artifact Versioning

CEDAR records an artifact's version, publication status and predecessor in both its MongoDB
document and its Neo4j node. `cedarcli check artifact-versioning` compares these records by
identifier for every template, element, field and standalone value constraint, across all
folders and owners. It excludes metadata instances and embedded children. The check is
read-only by default and uses the selected profile. It needs access to Neo4j over HTTP and a
MongoDB shell such as `mongosh` with permission to list and read the collections.

The JSON report gives the number of unique pairs compared in `scope.compared` and the number
that agree on all three fields in `scope.matched`. For example, if only the document names a
predecessor, a `lifecycle-mismatch` finding identifies the artifact and the field
`pav:previousVersion`. The check also reports missing or duplicate records, branches and gaps
in version histories, invalid versions and publication states, multiple drafts, and incorrect
latest-version flags. Keep the report private because it contains artifact identifiers.

A successful check requires a complete scan, no findings and empty projection and deletion
queues, including parked deletions. Otherwise the command exits with a nonzero status. If
`complete` is false, resolve the reported access or inventory problem before interpreting
the counts. The two reads happen separately, so repeat the check after any concurrent writes
and queued updates finish.

After deploying the lifecycle implementation, `cedarcli check artifact-versioning --apply`
can correct latest-version flags on templates, elements and fields with unambiguous histories.
It queues reindexing and leaves documents, version links and standalone value constraints
unchanged. Investigate any conflicting records against the stored history and backups.
Run the read-only check again after reindexing.

## The Artifact Service Key

The artifact server accepts document reads and writes only from the resource and worker
microservices, which identify themselves with a shared service key sent alongside the user's own
credentials. `cedarcli env artifact-key` manages that key in
`$CEDAR_HOME/.cedar/secrets/artifact-service.sh`, a file only its owner can read, which the native
and Docker profiles both load:

```bash
cedarcli env artifact-key init
cedarcli env artifact-key rotate
cedarcli env artifact-key retire
```

`init` generates a random key once and leaves an existing one unchanged. `rotate` keeps the current
key as the previous one, which the artifact server continues to accept, and generates a new current
key. Restart the artifact server first, then resource and worker, and verify them before `retire`
drops the previous key. A final restart of the artifact server then stops it accepting the old one.
A second rotation is refused while a previous key is retained. None of the three commands prints the
key or restarts a service.

On a native production host, `cedarcli prod provision-artifact-key` performs `init` after checking
that the host runs native mode with the `server` profile and that no key already reaches it through
the environment, then prints the deployment steps. The
[backend runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/BACKEND-RUNBOOK.md#deploying-and-rotating-the-artifact-service-key)
covers the order of the first deployment and sharing one key across several hosts.

## Development and Production Hosts

`cedarcli dev` prepares a development host:

- `create-directories` creates the log, export, temporary, and certificate-authority directories
  under `$CEDAR_HOME`.
- `add-hosts` appends a `127.0.0.1` entry to `/etc/hosts`, through `sudo`, for each CEDAR hostname
  under `CEDAR_HOST` that does not resolve.
- `copy-keycloak-listener` copies the built CEDAR event listener into the Keycloak installation's
  providers and rebuilds Keycloak, which loads the listener on its next start. Build
  `cedar-keycloak-event-listener` first. Production deployments use the same command.
- `generate-api-key USER_ID` prints the API key of the account with that CEDAR user identifier,
  provided the account was created before its server began issuing random keys, a change made in
  September 2026. Until then the server derived each new account's key from `CEDAR_SALT_API_KEY`
  and the identifier, and the command repeats that derivation. It writes nothing.

`cedarcli prod` prepares a native production host:

- `configure-frontends` writes `CEDAR_HOST` into the built bundles of OpenView, Bridging, and
  Monitoring, which have the CEDAR domain compiled in. It requires exactly one built bundle in each
  repository's distribution directory, and changes none until it has checked all three.
- `reset-frontends` restores those bundles to their committed content.
- `provision-artifact-key` is covered under [The Artifact Service Key](#the-artifact-service-key).

## Remote Deployment

Use `cedarcli deploy` from an operator workstation to roll out a routine, already-tested release.
Releases that involve database migrations, infrastructure changes, or a coordinated cutover should
follow the manual procedure in the
[deployment runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/DEPLOYMENT-RUNBOOK.md#automated-deployment),
which also covers SSH key setup, `sudo` configuration, and recovery.

```bash
cedarcli deploy staging --plan
cedarcli deploy staging --check
cedarcli deploy staging
cedarcli deploy staging --status
```

Pass `--user sunid` or save your SUNet ID in `$CEDAR_HOME/.cedar/deploy-user`. While `--plan`
runs locally without contacting the remote host, the remaining commands connect over your personal
SSH login and prompt interactively for `sudo` to act as the `cedar` user. `--check` inspects the
remote host without updating repositories or restarting services. A live deployment runs inside a
detached `tmux` session that your terminal follows automatically; pass `--detach` to return to your
shell once the job starts, and check `--status` after a dropped connection before retrying.

Once staging passes browser verification, `cedarcli deploy production` accepts the same options: it
checks that staging completed successfully, asks for typed confirmation, and verifies that the
commits fetched on production match staging. Neither target depends on the workstation's own CEDAR
profile.
