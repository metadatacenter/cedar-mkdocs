# Other Command Groups

These commands support release, setup, inspection, and production work. They are not part of the
normal edit-build-run loop.

## `release`

`cedarcli release` performs a formal CEDAR release from a completed build train, changing versions,
branches, and tags across the repositories and publishing to Nexus.
[Releasing CEDAR](release.md) covers the whole route.

## AI Review of Captured Designer Screens

The coordinator accepts existing captures from Designer, Field Designer,
Workspace, Metadata Editor and OpenView. For example, to review a Designer capture
without changing the application, use the following commands.

```bash
cedarcli test ui-review-coordinate \
  --capture /absolute/path/to/capture/designer \
  --output /absolute/path/to/designer-review --plan
cedarcli test ui-review-coordinate \
  --capture /absolute/path/to/capture/designer \
  --output /absolute/path/to/designer-review
```

`--plan` checks evidence hashes and lists every captured state without contacting AI or writing
files. Execution copies the packet to a separate output directory and sends its images and selected
supporting evidence to the reviewer's service. `--reviewer` chooses Codex, the default, or `claude`
for Claude Code, which must be on `PATH` or named by `CEDAR_UI_REVIEW_CLAUDE`. Either must be
installed and signed in, and the command refuses to start with a signed-out Claude Code. The frontend
build can capture evidence automatically. Running the reviewer is separate.
Repeat `--state` to target selected states and their linked sequences.

Each state and crop receives a structured assessment, candidate findings receive independent
verification, and each reviewer is calibrated after its assessment is sealed. A subset of states is
also reviewed independently to check initially clean assessments. The report presents grouped
actionable findings and design decisions; the coverage ledger retains every state's image hashes,
assessment and delivery receipt. This records complete assessment coverage, not proof that the
model detected every defect.

Use `--resume` with the same input and output to continue interrupted work. `--batch-size` defaults
to 8 states (1–12), `--workers` to 2 (1–4), and `--timeout` to 900 seconds per model turn. A batch
whose evidence exceeds the reviewer's limits is refused before any call. `--model` selects the
reviewer's model, and omission uses its default. Failed calibration is retained rather
than retried until it passes. Output must be outside the input capture, which is never modified.

Open `report.html` for findings and decisions, `report.json` for full results, and `coverage.json`
for the per-state ledger. Exit 0 means `REVIEWED`, 1 means `FINDINGS` or `DESIGN_REVIEW`, and 2 means
`INCOMPLETE`. Missing images or assessments, changed evidence, original capture blockers and
calibration failures prevent a pass. The report assesses the recorded capture, not the current
deployment. The frontend runbook in `cedar-development/ops/FRONTEND-RUNBOOK.md` documents the full
evidence, isolation, calibration and interruption contract.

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

`cedarcli check artifact-versioning` audits the selected stack's graph for missing predecessors,
branches, non-increasing version numbers, invalid publication states, multiple drafts, disagreement
between predecessor properties and relationships, and incorrect latest-version flags. It prints a
JSON report and exits non-zero when it finds a divergence. It reads all schema artifacts, regardless
of their owners or folders, using the selected profile's database credentials without printing them.

After deploying the lifecycle implementation, `cedarcli check artifact-versioning --apply` repairs
only unambiguous latest flags and durably queues reindexing. It never guesses missing history or
repairs a branched series. Review those findings against stored documents and backups separately.
The inventory checks graph structure; the REST versioning smoke verifies document links, graph
flags and search results together on newly created templates, elements and fields.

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

Use `cedarcli deploy` from the operator's workstation for a routine, already-tested release.
The [deployment runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/DEPLOYMENT-RUNBOOK.md#automated-deployment)
covers personal SSH keys, sudo and recovery. Keep migrations, changes to infrastructure
and releases requiring a coordinated cutover on the manual path.

```bash
cedarcli deploy staging --plan
cedarcli deploy staging --check
cedarcli deploy staging
cedarcli deploy staging --status
```

Use `--user sunid` or put your SUNet ID in `$CEDAR_HOME/.cedar/deploy-user`. The plan is
offline. Other commands use your personal SSH login and an interactive sudo prompt to run
as `cedar`. The check inspects the server without updating repositories or restarting
services. A deployment follows the detached tmux job in the same sudo session. Use
`--detach` to return after launch. After a disconnect, use `--status` before retrying.

After browser acceptance, `cedarcli deploy production` verifies the staging success record,
requires typed confirmation and checks that the fetched commits match staging. The same
options apply to both targets. Neither target uses the workstation's CEDAR profile.
