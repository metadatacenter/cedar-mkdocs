# Releasing CEDAR

A release turns one immutable build train into a permanent, published version of CEDAR. It moves
each platform repository's `main` to the released content, tags it, advances `develop` to the next
development snapshot, and publishes the Maven release plus the stable frontend npm surfaces to
CEDAR's Nexus.

A release consumes a train rather than building one. The train has already built and verified a
coordinated source state, so the release never compiles from a moving target: it takes the exact
commits the train recorded, stamps versions onto them, and proves that what it publishes matches
what the train built. Creating a train is covered in
[Publishing Artifacts and Build Trains](publishing.md).

## Release Inputs

Choose an unused platform version that matches the source snapshot base. Each
public component must match the build recorded in the train. Several platform
releases can use the same public component version.

Set these shell variables before using the examples. The shell passes their
values to the CLI as explicit arguments.

| Variable | Value |
| --- | --- |
| `VER` | Platform version to publish, without the `-SNAPSHOT` suffix. |
| `NEXT` | Next development version, without the `-SNAPSHOT` suffix. |
| `TRAIN_ID` | ID of the completed build train. |
| `PUBLIC_CEE_VERSION` | Public editor version. |
| `PUBLIC_CED_VERSION` | Public designer version. |
| `PUBLIC_CEVCD_VERSION` | Public value constraint designer version. |
| `PUBLIC_MODEL_VERSION` | Public TypeScript model version for the full readiness check. |

The platform tag is `release-$VER`. The TypeScript model and embeddable components
have a [separate public npm release](#releasing-the-public-npm-packages).
Design tokens are versioned separately in the development registry.

Run `release readiness` before building the train, `release plan` after the train
completes, and `release start` to publish. Use `release status --watch` to follow
the run. After acceptance, preview [the local follow-through](#after-acceptance).

## One Modifying Command at a Time

`release start`, `release resume`, and `release abandon` hold an exclusive process lock in the
release state directory for their entire operation, including preflight checks and automatic
retries. A second modifying command using the same state directory refuses immediately. Use
`cedarcli release status --watch` to follow the existing operation; status remains available while
the lock is held.

The operating system releases the lock when the command exits, including after a crash. The
`release.lock` file remains in the state directory, normally `~/.cedar/train-releases/`; its
presence alone does not mean a release is running. Do not delete it while a release command is
running, because replacing the file would break the shared lock boundary. After a failed operation,
follow [When a Phase Fails](#when-a-phase-fails) to resume from the recorded state.

## Plan With the Six Required Arguments

The release planner needs the platform version, the next snapshot, a completed
train ID and the three component versions.

```bash
cedarcli release plan \
  --version "$VER" \
  --next-version "$NEXT-SNAPSHOT" \
  --from-train "$TRAIN_ID" \
  --cee-version "$PUBLIC_CEE_VERSION" \
  --ced-version "$PUBLIC_CED_VERSION" \
  --cevcd-version "$PUBLIC_CEVCD_VERSION"
```

`--version` is the version being released, and `--next-version` is the snapshot `develop` moves to
afterwards. Stating both guards against releasing into the wrong series: a release that derived the
next version from the released one could not tell an intended jump from a typing mistake.

`--from-train` identifies the completed build train the release is cut from. The train's recorded
source commits supply the trees that the release stamps, builds, and verifies.
The component packages are compared with the train's published packages.

## `--cee-version` and the Byte-Equivalence Proof

`--cee-version` looks like a version pin, and it is really a proof obligation.

The Embeddable Editor is built by the train as a development version, and it is consumed by CEDAR's
frontends from public npmjs as a stable version. Those are two different packages with two
different names, so a frontend released against the public package could contain something other
than what the train built and tested.

The release closes that gap before it does anything else. It downloads both tarballs, normalizes
each one to remove the differences a publication legitimately introduces, and compares the
remaining payload by SHA-256. Only when the two match does the release pin the public version into
the frontends. `cedarcli release plan` shows the version pair, the payload digest
and the result of comparing the executable code.

Naming a public version that is not equivalent stops the release at planning time. Nothing is built
and nothing is changed.

The normalization is deliberately narrow. It covers package channel metadata, the declared CEE and
model identities, the load trace, the one public-release changelog entry, and CEE's `allowScripts`
install policy when Angular embeds the root `package.json` into its bundle. For that last case the
planner reads the exact policy from the train-captured CEE source, requires the corresponding
minified literal exactly once, and removes only that literal. `allowScripts` controls which npm
dependencies may run install scripts; it is not CEE runtime behavior. An undeclared policy, a second
copy, or a changed byte beside it still fails the executable comparison.

`--ced-version` and `--cevcd-version` are the same obligation for the CEDAR Embeddable Designer (CED)
and the CEDAR Embeddable Value Constraint Designer (CEVCD), which the Template Designer serves beside CEE. The
train builds and tests both as development packages. The release pins each public version into the
Template Designer only once it has proved that package a promotion of the one the train tested.
Their bundles embed no `package.json` and no load trace, so their proof normalizes less: the one
version a bundle reports, the build fingerprints its manifest records, and the public release's
changelog entry. The plan reports the result for each package.

## Checking Readiness Before the Train

Some release preconditions concern the workspace rather than any train. Repairing one of them
changes source, and a train built before the repair captured the old source, so it would have to be
built again. Settle those preconditions before building the train:

```bash
cedarcli release readiness --version "$VER" --next-version "$NEXT-SNAPSHOT"
```

Readiness checks that every CEE consumer, Maven artifact, and npm release surface declared in the
train configuration under `cedar-development/ops` is present in the checkout, and that the version
arithmetic holds when the versions are given. It then packs each npm surface from an archive of its
committed tree, which exposes a `prepack` script that depends on the checkout's `node_modules`.
`--skip-packaging` omits the packing, the slowest of the checks. A run takes about ten seconds and
writes no release state.

`--full` adds the checks that read registries, CI, and the train, and reports one row per check:

```bash
cedarcli release readiness --full \
  --version "$VER" \
  --next-version "$NEXT-SNAPSHOT" \
  --model-version "$PUBLIC_MODEL_VERSION" \
  --cee-version "$PUBLIC_CEE_VERSION" \
  --ced-version "$PUBLIC_CED_VERSION" \
  --cevcd-version "$PUBLIC_CEVCD_VERSION" \
  --from-train "$TRAIN_ID"
```

The rows cover the public model package, the model version CEE declares and embeds, the model
version CED and CEVCD declare, each consumer's
manifest, lock, and installed pins, CI at the exact source commits, the whole-stack smoke record,
clean and pushed source, and the release prerequisites the train cannot change. Once a train exists,
they also cover its artifacts, the CEE, CED and CEVCD equivalence proofs, and whether its source still matches
`develop`. A row whose inputs were not given reads `not checked` rather than passing, and the
command exits nonzero until every row passes. Before a train exists, omit `--from-train` and expect
its rows to read `not checked`. Readiness accepts no exceptions, and `plan` and `start` enforce
every gate again.

## Rehearsing a Release

Once the train is complete, rehearse the entire release without changing anything:

```bash
cedarcli release plan \
  --version "$VER" \
  --next-version "$NEXT-SNAPSHOT" \
  --from-train "$TRAIN_ID" \
  --cee-version "$PUBLIC_CEE_VERSION" \
  --ced-version "$PUBLIC_CED_VERSION" \
  --cevcd-version "$PUBLIC_CEVCD_VERSION"
```

`plan` validates the train and runs every machine, source, permission, registry, public package and
content check that gates `start`. It finishes with `No changes made.`

The plan checks five groups of prerequisites.

**The machine can run a release.** Java 21 and Node 26.15.1 are active, `git`, `mvn`, and `npm` are
on `PATH`, Git author name and email are configured, the CLI has resolved the CEDAR profile, and
there is enough disk space for the train, the attempt workspace, and the archives. Planning also
checks npm's configuration keys without printing values or tokens: obsolete authentication keys
block the release once, while harmless author-setting warnings are summarized as a single advisory
rather than repeated on every install. Export `CEDAR_HOME` before calling the CLI, use
`cedarcli env status` to confirm the active mode and profile, and run `cedarcli check toolchain` to
verify the pinned tool versions. The default Maven test suites provide their own test configuration.

**The source is ready.** Every participating repository — including independent CEE consumers — is
clean and pushed, and every build wrapper, manifest, lockfile, and Docker version file declared for
the train exists at the exact captured commit. For each repository with required workflows, `plan`
checks the [hosted or local CI evidence](local-ci.md) for that exact revision (passing CI on a
newer commit does not establish that the captured commit passed). It also requires passing
whole-stack smoke evidence covering all four tiers (REST, browser, split frontends, and artifact
search), checking the local record first and falling back to the completed train's remote smoke
record when local evidence does not cover those commits.

Every frontend lockfile is checked against the `allowScripts` policy from that exact captured
`package.json`. Each dependency with an install script must have an exact package/version true or
false decision. Planning names an unreviewed dependency before any workspace or build exists, and
preparation plus both stamped build variants run with `NPM_CONFIG_STRICT_ALLOW_SCRIPTS=true`.

To record a reviewed exception for a completed failing run, add
`--accept-red-develop REPOSITORY=RUN_ID` to the full `plan` and `start` commands.
For example, `--accept-red-develop cedar-repo-server=33211136456` identifies
one specific run.

The acceptance names one repository and one completed run, and turns that one finding into an
advisory. `start` records it in the release ledger, and `release resume` applies it again. Queued
and running CI cannot be accepted, and there is no flag that skips the check for everything.

**The writes will be accepted.** Both Nexus credentials are available and authenticate, npm holds an
identity for CEDAR's Nexus registry, the release version is unused in every repository and absent
from the target Maven and npm namespaces, and each remote accepts a dry-run push of every ref it
will later receive: `main`, `develop`, `release/pre-<version>`, the release tag, and, where
applicable, `release/post-<next-version>`. GitHub evaluates no rule against a dry-run push, so the CLI
also reads the rules GitHub applies to `main` in each repository. It refuses a repository whose rules
would refuse the release's push, or whose answer GitHub hides or does not give.
Nexus authorization cannot be inferred from the variables being present, because Nexus reads fall
back to anonymous and succeed either way. The CLI prefers `BMIR_NEXUS_USERNAME` and
`BMIR_NEXUS_PASSWORD` when both are set; otherwise it reads the `bmir-nexus-releases` server entry
from `~/.m2/settings.xml`. Namespaced and unnamespaced Maven settings files are both supported, and
credential values are never printed. There is no `release auth` command: credential resolution and
authentication happen automatically during `release plan`, `release start`, and `release resume`.

The Nexus check reads a repository rather than a status endpoint, because the status endpoints stay
green while everything behind them fails. One shape of that is worth recognising: when Nexus serves
its status endpoints and returns 500 for every repository path, the instance is over its daily
request budget rather than broken. Plan says so. Retrying makes it worse, and the budget is a
rolling 24-hour window, so the answer is to stop and let it roll off.

**The completed train is releasable.** Its Maven and npm inventories are complete, and its Docker
plan and completion record contain the same 27 images with immutable `sha256` registry digests.

**The content is stampable.** Every file a Maven build regenerates with the version inside is
declared, every `license.txt` carries a recognisable copyright line, and each remote's `main` holds
no file that `develop` lacks. A release writes `main` from the released tree, so a file changed on
`main` alone and never merged back would be lost. Plan therefore refuses until that work reaches
`develop` and a new train captures it, or until the replacement is explicitly accepted by adding
`--accept-main-only REPOSITORY` to the full `plan` and `start` commands.

`start` records this acceptance too, and `release resume` applies it again. The comparison counts
changed files rather than commits, and it ignores `pom.xml`, `package.json`, and the npm lock files,
which every release changes on `main`. Each file it names is labelled as either a declared generated
distribution, which the release rebuilds, or source that needs review. `cedarcli check main` asks
the same question of the current `main` and `develop` between releases.

The Docker source's `IMAGE_VERSION` and `CEDAR_MAVEN_VERSION` must both equal the train source
version. Release stamping advances them together for both the release and next-development trees,
so a new image tag cannot silently retain old Maven inputs.

## Running a Release

```bash
cedarcli release start \
  --version "$VER" \
  --next-version "$NEXT-SNAPSHOT" \
  --from-train "$TRAIN_ID" \
  --cee-version "$PUBLIC_CEE_VERSION" \
  --ced-version "$PUBLIC_CED_VERSION" \
  --cevcd-version "$PUBLIC_CEVCD_VERSION"
```

`start` runs the identical release gate before it touches anything, so a release cannot begin from a
state `plan` would have refused.

The default foreground view is compact. Raw Maven, npm, embedded-service, and package output is
retained in per-task logs under the numbered attempt rather than streamed into the terminal. Use
`--verbose` on `start` or `resume` when live raw output is needed; it does not change release
semantics.

Transient transport retries are built in. A release runs for hours across two registries and forty
remotes, so it retries direct connection failures, HTTP 502/503/504 from resumable Git, Maven, and
npm commands, and Git's server-side 5xx failures with bounded backoff. A
changed tree, protected-ref refusal, failed byte verification, authentication failure, or Nexus
HTTP 500 stops the release at once. Nexus 500 is deliberately not retried because it is also how
the daily request-budget failure presents itself.

Before snapshot publication, release publication, and final acceptance, a circuit breaker reads
Nexus writable status and one real repository object. It does this before changing the phase ledger
or beginning request-heavy verification. A direct connection failure remains retryable; an HTTP
refusal opens the circuit.

The CLI scales parallelism to host CPU and memory.
You can override those limits on `release start` with `--jobs`, `--workers`, and `--maven-threads`,
and `release resume` reuses whatever limits were recorded at the start.

The release runs the Maven test suites against the stamped release tree and rebuilds the frontends.
When the only changes between the train and the release are version stamps and verified equivalent
component packages, it can reuse the train's frontend verification; pass `--full-frontend-tests` to
run those frontend suites again. Similarly, the CLI can verify mechanical next-development version
bumps locally unless you pass `--remote-development-ci` to wait for remote CI instead.

## Phases and the Ledger

A release records its own progress in a ledger under `~/.cedar/train-releases/`, and every phase
verifies its work before the next one begins:

| Phase | What it does |
| --- | --- |
| `preparing-frontends` | Clones the train's exact commits and builds the frontends against the proven CEE, CED and CEVCD |
| `preparing-versions` | Stamps the release and next-development versions and copyright year, and refreshes train lock baselines changed by those stamps |
| `validating-builds` | Builds the stamped trees and records proof of their output |
| `creating-local-refs` | Replaces tracked distributions with the validated builds, removes obsolete generated files, and creates the release commits and tags locally without touching any remote |
| `publishing-snapshots` | Deploys the next-development snapshots to Nexus, in dependency order |
| `integrating-remotes` | Writes `main`, the tag, and `develop` in each remote |
| `publishing-artifacts` | Uploads the Maven release and eight stable frontend npm packages to Nexus and verifies their published bytes |
| `verifying-development` | Verifies the next-development snapshots and the integrated development commits before acceptance. |
| `accepted` | Proves the finished release from outside its own ledger |

Three properties of that sequence are worth knowing. Nothing reaches a remote until every local ref
has been created and verified, so a release that fails during preparation has changed nothing
outside the machine it ran on. Each integration commit is written from the prepared tree rather
than merged towards it, so `main` comes to hold exactly the released content.

The third explains why the snapshots are deployed before the remotes rather than after. Integrating
the remotes advances `develop` to the next version everywhere at once, and the CI those pushes
trigger resolves the parent and the libraries at that version from Nexus. Publishing the snapshots
first means those builds find what they are looking for. Deployed afterwards, as they once were,
they arrived minutes too late and left a tail of red `develop` builds that said nothing about the
code.

For distribution repositories, the `creating-local-refs` phase is where generated output becomes
tracked release content. The CLI keeps the package metadata, replaces the rest of the tracked
distribution directory with the verified production build, and records all additions, updates, and
removals in the release commit. OpenView gets an extra check: its bundled CEE JavaScript must match
the public CEE release named by `--cee-version` apart from the expected production endpoint
settings.

Publication then packs that integrated commit directly rather than rebuilding later. Because
OpenView's CEE and Web Components runtime files sit under `node_modules` — which npm normally omits
when packing — the release packer explicitly includes those declared runtime files and re-verifies
their checksums after downloading the published tarball. Final acceptance confirms that both the
OpenView repository distribution and its npm package match the verified CEE bundle. Deploying that
release to a server remains a separate step, so environment smoke checks still verify what the live
web server actually serves.

Follow a running release with:

```bash
cedarcli release status --watch
```

The watcher prints on state changes and otherwise gives a quiet one-minute heartbeat with elapsed
time, phase counts, the active task, Maven upload counts, scheduled transient retries, and the exact
terminal failure. It remains attached through automatic backoff; Ctrl-C stops only the watcher.
Without `--watch`, the same command is a one-shot phase table. It says `COMPLETE` only
after acceptance, highlights the single next or failed phase, and prints the safe commands to run
next. Every Maven file and its disposition are checkpointed in the ledger, so status shows live file
progress while the enclosing artifact task is still open. An interrupted upload resumes by comparing
the immutable remote bytes and continuing.

The ledger also times every phase. A successful `start` or `resume` ends with a summary, and
`cedarcli release timings` prints it again at any later point:

```bash
cedarcli release timings
```

Each phase reports its attempts and its wall time, split into execution, time spent waiting for CI,
and time spent backing off before a transient retry. Failed attempts remain in the totals, and a
process killed mid-phase leaves its record marked incomplete. Each phase also shows its change in
execution time against the newest earlier release, or against the release `--compare <VERSION>`
names, provided both describe the same repositories, phases, and concurrency settings. A new release
deletes the ledgers of earlier ones but keeps their timings for this comparison.

## Acceptance

Publication is not the end of the route. The acceptance phase asks, from outside the ledger that
recorded the work, whether the release actually holds: every repository carries the release tag,
every remote ref stands where the ledger says, every published artifact still matches its recorded
bytes, the frontends pin the proven CEE, and the Template Designer pins the proven CED and CEVCD. The
answers are recorded, and `accepted` is the
terminal phase.

The exact-ref check proves each release tag at its recorded commit as part of the same remote read.
Acceptance therefore does not repeat a tag-only request across all repositories.

Acceptance also marks the release concluded and frees the active slot. There is no separate
`finish` command. If the process stops between writing the accepted ledger and concluding its
pointer, `cedarcli release resume` repairs that bookkeeping step without rerunning any phase.

A release that reports success has therefore been checked rather than assumed. Only `COMPLETE`
means successfully released. `ABANDONED` means the retained attempt was closed without releasing
it; every other status remains incomplete.

## After Acceptance

Once a release reaches `accepted`, your local workstation still holds pre-release branches and
snapshots. `cedarcli release follow-through` brings the development environment back into sync;
preview the steps first with `--dry-run`:

```bash
cedarcli release follow-through --dry-run
cedarcli release follow-through
```

Running `follow-through` pulls the updated repository checkouts, switches component consumers back
to development packages, refreshes and commits any updated npm lockfile baselines, triggers
follow-up CI workflows where needed, rebuilds Java, restarts the local services, and runs the
frontend build and smoke checks. Because some of these steps push commits or trigger remote
workflows, review the `--dry-run` plan before running it. If a step fails, fix the issue and resume
from that step using `--from` with the step name shown in the preview, or pass `--ui-review` to
capture UI review screenshots at the end of the frontend build.

## When a Phase Fails

A failure stops the release, records the reason in the ledger, and retains the failed attempt
under `~/.cedar/train-releases/attempts/<version>/`. Nothing is rolled back and nothing is deleted,
because a failed attempt is the evidence for diagnosing what happened.

Check which tasks will be reused and which checks will run again. After fixing the
cause, resume from the recorded phase.

```bash
cedarcli release resume --dry-run
cedarcli release resume
```

Resume starts at the recorded phase, verifies the completed evidence that phase consumes, and
continues with bounded transient retry. It also reruns the checks that remain meaningful at that
phase: source and toolchain checks during local preparation, exact-ref and push checks before remote
integration, and credential, registry, and target-object checks before publication. Conditions
deliberately changed by a completed phase are not tested as though this were a brand-new release.
Completed phases are not re-run, so a release interrupted during publication does not rebuild
anything. The CLI selects the checks automatically. Use `--verbose` to follow raw output.

Never edit a ledger or a release manifest by hand. Those files are the release's own record of what
it verified, and a hand-edited record makes every guard downstream of it meaningless.

Sometimes the immutable train is the cause of the failure, so retrying the same evidence cannot
work. If the attempt has not gone beyond `local-refs-created`, retain it and free the slot with:

```bash
cedarcli release abandon \
  --version "$VER" \
  --reason "superseded by corrected train <REPLACEMENT_TRAIN_ID>"
```

The version must exactly match the active release, and the non-empty reason becomes part of its
ledger. Status then reports `ABANDONED`; the manifest and numbered attempt workspace remain intact,
and a new attempt may use the same release version.

Abandonment is intentionally limited to local-only work. Once snapshot publication may have begun,
Maven could have changed Nexus even if the deploy failed before recording a completed task. The CLI
therefore refuses abandonment from `publishing-snapshots` onward, or whenever snapshot,
remote-integration, or artifact-publication evidence exists. Repair and `release resume` from that
boundary; never use deletion as a substitute.

One release is active at a time. Acceptance closes a successful release, while guarded abandonment
closes a local-only attempt that must be replaced by another train.

## What a Release Changes

In each of the release repositories:

- `main` holds the released content and carries the tag `release-<version>`.
- `develop` moves to the next development snapshot.
- The copyright year in `license.txt` moves to the release year on both branches. Only the year
  changes, and a licence without a recognisable copyright line is left alone.

CEDAR publishes the Maven release and next-development snapshots to Nexus.
It also publishes the frontend packages to Nexus. Workspace and Template Designer pin the public
CEE package. Template Designer also pins public CED and CEVCD. The Docker images
retain their train identity. A platform release does not publish to npmjs.

## Releasing the Public npm Packages

The TypeScript model library, CEE, CED and CEVCD reach public npmjs on versions of their own, outside
the platform release. `cedarcli release npm` has its own ledger. When the run
includes the model it verifies that package first. CEE, CED and CEVCD can then
proceed concurrently. Use `--serial` on `start` to run them one at a time.

For a run that includes all four packages, set the `PUBLIC_*_VERSION` variables
to the versions to publish. Set each `NEXT_*` variable to that package's next
development base version and prepare the four release notes files.

```bash
cedarcli release npm plan "model@$PUBLIC_MODEL_VERSION" "cee@$PUBLIC_CEE_VERSION" \
  "ced@$PUBLIC_CED_VERSION" "cevcd@$PUBLIC_CEVCD_VERSION" \
  --next "model@$NEXT_MODEL" --next "cee@$NEXT_CEE" \
  --next "ced@$NEXT_CED" --next "cevcd@$NEXT_CEVCD" \
  --notes model=model-notes.md --notes cee=cee-notes.md \
  --notes ced=ced-notes.md --notes cevcd=cevcd-notes.md
# To publish, replace "plan" with "start" and keep the same arguments.
cedarcli release npm status
cedarcli release npm resume
cedarcli release npm abandon --reason "<why>"
```

Use `--next` for each package's next development base and `--notes` for its release
notes. When the run omits the model package, use `--model-version` to identify the
public model that CEE, CED and CEVCD should pin. `plan` checks the prerequisites
without publishing anything.

For each package, `start` prepares and gates a release commit on `develop` and merges it to `main`
once its CI is green. It publishes the tarball it built from the merge commit, then proves that
npmjs serves those bytes. It tags the merge commit and returns `develop` to the
next development version. Review the release drafts and any remaining release
notes tasks listed at completion. By default it refreshes the npm lock baselines in
`cedar-development`. A run that waits on CI or on npmjs exits with status 2, and one that fails exits
with status 1. `resume` continues either from the stage it stopped at. The
[npmjs release runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/NPMJS-RELEASE-RUNBOOK.md)
describes each stage and what remains for the operator after a run.
