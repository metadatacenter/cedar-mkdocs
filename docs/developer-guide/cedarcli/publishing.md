# Publishing Artifacts and Build Trains

A build creates artifacts for the current machine. Publishing makes artifacts available to other
developers and deployments. Before publishing, decide whether you need the current development
versions or one immutable set that can be reproduced and selected later.

## Publish the Current Development Versions

The ordinary publish commands use the versions declared in the checked-out source. Use them when a
shared development artifact needs to be updated without creating a complete build train.

Publish the current repository with:

```bash
cedarcli publish this
```

Publish the Java estate in dependency order with:

```bash
cedarcli publish java
```

`publish java` deploys the four layers that `build java` builds, in the same order, and each layer
can also be published alone:

```bash
cedarcli publish parent
cedarcli publish libraries
cedarcli publish project
cedarcli publish clients
```

These run Maven's deploy with tests skipped and publish whatever version the checked-out POMs
declare, so build and test a layer before publishing it.

The broader targets are available when the change spans more of CEDAR:

```bash
cedarcli publish frontends
cedarcli publish all
```

Publishing does not deploy or restart an environment. It also does not replace testing: verify the
changed projects locally before making their artifacts shared inputs.

`publish frontends` and `publish all` include Workspace and Template Designer. Build trains and
formal releases carry their packages with the other frontends. Public releases of the TypeScript
model library, CEE, CED and CEVCD follow a [separate npmjs procedure](release.md#releasing-the-public-npm-packages).

## Publish Component Development Packages

Local development builds automatically use your checked-out component sources, including uncommitted
edits, via `cedarcli build frontends` (or `cedarcli test frontends` for checks without deployment).
You do not need to publish development packages or edit version pins in `package.json` just to test
local changes; see [Building CEDAR](building.md#build-the-frontends).

Standalone `npm ci` and registry-based CI consume the exact versions their lockfiles name.
Delivering a component change through that route requires publishing a new version and updating
the consumer's pin and lockfile. `cedarcli publish components` handles that separate registry task:

```bash
cedarcli publish components
cedarcli publish components --apply
cedarcli publish components --apply --push --settle
```

Without `--apply` the command reports its plan and changes nothing, because an npm version once
taken cannot be published again. With `--apply` it publishes the design tokens, CEVCD, and CED as
development packages named after their pushed `develop` heads, in the form
`<version>-dev.<YYYYMMDD>.<commit>`. It then rewrites each consumer's pin, updates the consumer's
lock, and restages any bundle the consumer serves. The model library and CEE are published by their
own CI, so for those two the command moves the consumers only once the registry holds the version
built from the pushed head. `--component <ID>` limits a run to one of `tokens`, `cevcd`, `ced`,
`model`, or `cee`. The components and their consumers are declared in
`cedar-development/ops/build/frontend-train.json`.

Every repository the command would write must be free of uncommitted tracked changes. By default
the command commits nothing, and each repository's diff waits for review. When a run moves a pin
inside a component's own repository, that component is skipped, because its pushed head does not
yet carry the new pin. Push the change and run the command again to publish it.

`--commit` commits each repository's moves with a message naming every pin and version it moved,
and a later pass amends that commit while it is unpushed. `--push` commits and pushes. `--settle`,
which needs `--push`, repeats the passes until nothing moves: it pushes each component a pass wrote,
waits up to thirty minutes for CI to publish what that component's consumers follow, and passes
again. After a CEDAR release, `--apply --push --settle` returns every consumer to the development
packages in one command. A component is
built from its checkout, so the checkout must stand at the pushed `develop` head the package is
named after. One left on another branch, or whose `develop` is not pushed, is held back with the
reason in the report.

## Publish an Immutable Build Train

Development snapshots can change while keeping the same version name. That is useful during local
work, but it is unsafe for Docker and integration testing because two components can resolve
different generations of the same snapshot.

A build train gives a coordinated source state one unique ID. The ID combines the next development
version with the time the train was created. When development was on `3.0.6-SNAPSHOT`,
the 3.0.6 train ID was:

```text
3.0.6-dev.20261211.1429
```

Optionally rehearse source capture and dispatch without creating state or starting GitHub Actions:

```bash
cedarcli publish train --dry-run
```

The displayed dry-run ID is prospective and is not reserved; the real dispatch allocates again.
Dry-run and real dispatch use the same local preflight. A dispatch stops once the workspace
checks have refused it, while a dry run goes on to ask GitHub and the registries, so one rehearsal
lists every finding. It checks the Maven, frontend and Docker inventories, the train slot,
GitHub access, source cleanliness and exact remote `develop` heads. It verifies
[CI evidence](local-ci.md) and by default looks for a passing `cedarcli test e2e`
record covering those heads. It checks for ID collisions and probes Nexus,
the `cedar-maven-dev` repository, npm identity and the Docker registry token flow.
It takes credentials from the environment or the `bmir-nexus-releases` server in
`~/.m2/settings.xml`. No extra parameter enables these checks, and the probe does not publish,
write train state, or change npm or Docker client configuration.

The publication checks can also run on their own:

```bash
cedarcli publish probe
cedarcli publish probe --upload
```

`--upload` adds a write. It puts a 64 KiB file into the `cedar-cli-probes` Nexus repository, reads
it back, and deletes it. A passing upload shows that Nexus accepts writes now. It does not show that
a large artifact will upload.

A train intended for a release can also check, before dispatch, the release prerequisites a train
cannot change:

```bash
cedarcli publish train --dry-run \
  --release-version 3.0.6 \
  --next-version 3.0.7-SNAPSHOT \
  --cee-version 2.0.46 \
  --ced-version 1.0.8 \
  --cevcd-version 1.0.0
```

These are example inputs. Substitute the intended versions before running
the command. Supply `--release-version`, `--next-version` and `--cee-version`
together. The release version must match the source snapshot base and the start
of the train ID. Include the optional CED and CEVCD versions to rehearse their
promotions too. The final proofs use the completed train during release planning.
`--accept-main-only <repository>`
accepts a file that only `main` carries, as [`release plan`](release.md) does. The acceptance
applies to this command alone, so repeat it for `release plan` and `release start`.

When checking GitHub Actions status for an exact commit SHA, preflight retries briefly if GitHub
has not yet indexed a fresh run or returns a transient network or 502/503/504 error, logging the
repository, commit SHA, attempt, and backoff delay. Pending or failing CI runs, 401/403
authorization errors, malformed responses, and runs that stay missing fail immediately, with the
workflow URL printed for pending jobs. Preflight also scans `.npmrc` key names without printing
values or tokens: deprecated authentication keys stop the run, while harmless author-metadata
warnings are reported once as an advisory.

Then create the train with:

```bash
cedarcli publish train
```

`cedarcli` repeats the preflight, chooses the ID, and dispatches the build in GitHub Actions.
It prints the workflow run and a status command. To follow the build, set `TRAIN_ID` to the
printed ID and run the following command.

```bash
cedarcli publish train-status "$TRAIN_ID" --watch
```

The compact watcher reports Maven, the three npm stages, the Docker plan, counts for the 27-image
matrix, and final verification. An unchanged long stage emits a one-minute heartbeat naming its
active job/step and elapsed time. Omit `--watch` for a one-shot view. Both forms show the exact failed
job and step when available, the workflow URL, how much publication is verified, and the safe next
command.

Before writing train state or starting the long Maven build, the hosted workflow repeats these
preflight checks against the captured commits. It verifies cross-repository configuration, confirms
that exact-commit CI passed for every repository with workflows, and checks that the Docker image,
Maven, and suite-version settings match the captured snapshot. It also re-runs the Nexus, npm, and
Docker registry checks — confirming that Nexus is writable and serving the `cedar-maven-dev`
repository root (because that repository uses a Release version policy, it does not rely on
artifact-level `maven-metadata.xml` for health checks). Any probe failure names the target service
and distinguishes bad credentials, missing permissions, a missing repository endpoint, rate
limiting, and server outages. Because the workflow loads its CI and install-script policies from the
exact `cedar-cli` commit captured in the train, its rules always match the local dry run.

That same preflight step verifies that every frontend lockfile's SHA-256 digest and reviewed
`npm audit` counts match the recorded baseline, so any dependency change must be audited and
recorded before the Maven build begins. Under npm 11, required install scripts are approved by
exact package version, and strict policy rejects any newly introduced unreviewed install script.
Existing advisory counts in older frontend lockfiles remain visible so they cannot grow unnoticed,
while CEE's production dependency audit must remain at zero advisories.

`cedarcli publish baselines` lists the baselines that no longer match their lockfiles, which are
the locks a train would refuse:

```bash
cedarcli publish baselines
cedarcli publish baselines --refresh
```

`--refresh` runs `npm audit` for each stale lock with the estate's Node and npm, then writes the
lock's new digest and advisory counts into `cedar-development/ops/build/frontend-train.json`. The printed
change in counts is the review the baseline records, so read it before committing the file in
`cedar-development`. `--repository <name>` limits either form to one repository's locks, and `--all`
lists the current baselines too.
Release planning and execution use the same validator and strict environment. When release
stamping changes a root lockfile, it refreshes that lock's baseline in the release and
next-development train configuration so the next train does not inherit a stale digest.

The train records one source manifest and tracks three publication results.
Maven assembly and npm preparation can run concurrently.

1. Maven builds in dependency order and publishes to Nexus under the immutable
   train version. The controller verifies the required Maven artifacts.
2. The npm jobs build design tokens and the TypeScript model, then CEE and the
   term picker in parallel. Frontend preparation builds the designer, wires each
   component into its declared consumers, and publishes the seven frontend packages.
3. The Docker jobs build two base images and 25 runtime images (seven infrastructure,
   eleven microservice and seven frontend images). Verification pulls all 27 by
   digest, starts a fresh stack with empty volumes, and runs all four smoke tiers.
   The completion record includes `freshStackAcceptance` and `wholeStackSmoke`.

`--skip-local-smoke` on `publish train` relies on the fresh Docker stack's
mandatory smoke run for verification. It does not suppress that run. Use
`--full-verify` to repeat remote frontend browser and visual checks even where
the same revision has passing local CI evidence.

Only completion of all three stages advances the deployable Docker pointer. The disposable train
workspaces receive the train versions and dependency pins; the ordinary source checkouts and their
development versions are not changed. The train Maven build skips tests by design, so run
`cedarcli build java` with its default test gate or verify CI for the captured commits first.

Use a train when another machine or a later investigation must receive the same artifact set. The
Docker chapter shows how to select a train when starting or building containers.

## Resume a Failed Train

Set `TRAIN_ID` to the failed train’s ID and run `cedarcli publish train-status "$TRAIN_ID"`.
The next step depends on what the train recorded.

- no source record means no publication could start, so create a new train;
- recorded source with incomplete publication can resume if the source remains unchanged;
- Docker completion means the train is complete, so neither resume nor abandon applies.

There is no train-abandon operation. A failed immutable ID remains evidence and does not prevent a
new train.

If publication failed for a temporary reason, resume the same recorded train:

```bash
cedarcli publish train --resume "$TRAIN_ID" --dry-run
cedarcli publish train --resume "$TRAIN_ID"
```

When the original failed workflow is still available, the CLI requests a rerun
of failed jobs so successful jobs keep their outputs. The dry run confirms the
immutable manifest, repeats the applicable preflight, and reports the
first incomplete major stage without dispatching it. The hosted preflight also runs again on real
resume. Resume uses the source commits already attached to that ID and accepts an existing
artifact only when its recorded identity and bytes agree. Use it when the source should remain
unchanged and only the interrupted publication needs to continue. If the fix requires a code
change, commit the fix and create a new train.

A scheduled publication-preflight canary runs the same read-only external checks every day and opens
an issue if they stop working. It is an early warning only. A real train still compares Maven/npm
bytes and hashes and pulls all 27 images back to verify their recorded registry digests and
provenance.

### CEE CI Reports a Missing Development Model Tarball

Both the root of `cedar-embeddable-editor` and its `visual/` workspace pin a specific development
build of the TypeScript model package. If Nexus retention cleanup removes an older tarball while
those lockfiles still point to it, CEE's CI workflow fails early with an npm 404. Rather than
republishing the deleted version or pointing the dependency at a moving npm tag, pick a newer
verified model package recorded in `npm/model/completed/<TRAIN_ID>.json` on the `build-trains`
branch and verify that it still installs cleanly.

Point both the root and `visual/` manifests at that model package, regenerate both lockfiles with
Node 24.24.0 using `NPM_CONFIG_STRICT_ALLOW_SCRIPTS=true`, review the dependency changes, and
update the matching lockfile SHA-256 and advisory baselines in
`cedar-development/ops/build/frontend-train.json`. Once the pushed CEE workflow and a local
`publish train --dry-run` pass, start a new build train rather than resuming the old ID — during
that run, the isolated CEE build will automatically consume the newly built train model package.

A build train is not a formal CEDAR release. Releases change versions, branches, and tags and are
handled through [Releasing CEDAR](release.md).
