# Monitoring Design Token Adoption

`cedarcli check design-tokens` tracks shared styling across the embeddable components and the
applications that host them:

| Repository | Covers |
| --- | --- |
| `cedar-embeddable-editor` | CEE and CEF |
| `cedar-embeddable-designer` | CED and CEFD |
| `cedar-embeddable-value-constraint-designer` | CEVCD and its sibling `<cedar-embeddable-term-picker>` |
| `cedar-workspace` | Angular Workspace, account pages and CEE host |
| `cedar-template-designer` | Template Designer, which hosts CED and CEVCD |
| `cedar-openview` | OpenView |
| `cedar-monitoring` | Monitoring |
| `cedar-bridging` | Bridging |
| `mcp/cedar-cee-mcp` | The session page `cedar-cee-mcp` serves |

By default, the check visits each of these repositories that exists under `CEDAR_HOME`; naming a
repository explicitly requires that checkout to be present. Keep both `cedar-cli` and
`cedar-design-tokens` up to date, since the CLI runs the checker directly from the token
repository. The check works locally and does not need a frontend build, a running stack, registry
credentials, or network access.

During local frontend work, `cedarcli build frontends` and `cedarcli test frontends` run the same
style checks against the current local `cedar-design-tokens` source rather than the last published
package, so newly added tokens can be tested right away before publishing. Standalone checks and CI
still check the versions pinned in each repository's `package.json`, and vendored stylesheets
continue to verify their checksums.

## Run the Check

```bash
cedarcli check design-tokens
cedarcli check design-tokens --repo cedar-embeddable-designer --all
cedarcli check design-tokens --strict
cedarcli check design-tokens --strict --runtime
cedarcli check design-tokens --json > adoption.json
```

Each repository's summary shows its new, existing, and advisory findings, resolved baseline
entries, and the declared and locked token versions. These
are candidates for review, not an adoption percentage: a local dimension or a deliberate brand
swatch can be appropriate.

| Option | Effect |
| --- | --- |
| `--repo NAME` | Scan only the named repository under `CEDAR_HOME`; repeat to scan several. |
| `--all` | Include existing baseline entries and documented exceptions in the text output (JSON output always includes every finding). |
| `--strict` | Exit non-zero if the scan finds an enforced style violation, a missing baseline file, an invalid or out-of-date token dependency, a token used by stylesheets that the pinned package does not define, an unused baseline allowance, or a shared token referenced by fewer than two scanned repositories. Differing from the local `cedar-design-tokens` checkout version remains advisory. |
| `--runtime` | Check that the current sources and package hashes match the active local frontend build; with `--strict`, missing or out-of-date build records fail the check. To confirm the files served over HTTP, use the frontend deployment check. |
| `--json` | Write a machine-readable JSON report with per-repository findings and errors. Combine with `--strict` in CI checks. |
| `--init-baseline` | Write an initial `.design-tokens-baseline.json` file after reviewing findings; refuses to overwrite an existing baseline. |
| `--prune-baseline` | Remove findings that have been fixed or lower their occurrence counts without ever adding or raising an allowance. |
| `--sync-surfaces` | Regenerate each scanned frontend's local copy of the shared UI-surface test helper before running the check. |
| `--surface-inventory FILE` | Write a Markdown inventory of pages and UI surfaces across the modern frontends to `FILE`. |

Normal reporting does not modify any files, and the baseline-writing options cannot be combined in
one run. [Keep Surface Contracts Current](#keep-surface-contracts-current) covers the two surface
options in detail. The command exits with **0** when reporting succeeds or strict checks pass,
**1** when `--strict` encounters a failure condition, and **2** when the check itself cannot run
(for example, due to a missing checker script, malformed baseline file, or invalid arguments).
Without `--strict`, reporting findings does not return a non-zero status.

Each baseline file records a policy level that controls which categories fail in strict mode. At
level 1, color and typography findings fail strict checks while spacing and layout findings remain
advisory; from level 2 onward, every category is enforced.

## Work Down Existing Findings

Each component repository owns `.design-tokens-baseline.json`. A finding is identified by its file,
rule, property and normalized value, with a count of allowed occurrences. Moving source lines does
not produce a new finding. Adding another copy, changing the literal, or moving it to another file
requires review.

Use an existing token when its semantic role fits. Do not select a token solely because its current
hex value or size matches. After replacing literals with tokens, prune the baseline and review the
change alongside the stylesheet:

```bash
cedarcli check design-tokens --repo cedar-embeddable-designer --prune-baseline
cedarcli check design-tokens --repo cedar-embeddable-designer --strict
```

For an intentional local value, record the reported finding ID and a clear written justification in
the baseline's `exceptions` object. Each exception applies only to that exact declaration rather
than to an entire file or rule. The
[token usage guide](https://github.com/metadatacenter/cedar-design-tokens/blob/develop/README.md#monitor-adoption)
describes common token choices and exception examples. Avoid deleting and regenerating a baseline
just to silence new hardcoded values.

## Keep Surface Contracts Current

`cedar-design-tokens` also defines expected rendered styles for the registered UI surfaces across
the modern applications, which each frontend's browser tests verify at both desktop and mobile
widths. Every frontend lists its surfaces in `.ui-surfaces.json` and keeps a generated copy of the
shared test helper under `browser/tests/` or `visual/tests/`. Whenever the central rules change — or
when the check flags an out-of-date helper — regenerate the helpers and commit the updates in each
frontend:

```bash
cedarcli check design-tokens --sync-surfaces
```

You can also generate a Markdown summary of all registered pages and surfaces directly from those
registries rather than maintaining a list by hand. The command validates every required frontend
registry before writing anything, and resolves relative output paths from the current working
directory:

```bash
cedarcli check design-tokens --surface-inventory ui-surfaces.md
```

## Use It in CI

Each component repository calls the shared `adoption.yml` workflow from `cedar-design-tokens`,
which runs the checker in strict mode and uploads `adoption.json` for review even when the job
fails. On pull requests, the workflow compares against the base branch's baseline and exceptions so
that a styling PR cannot silently raise its own allowances; an intentional new exception should be
reviewed and merged in the baseline beforehand.

When rolling the check out to a repository that does not yet have a baseline on its base branch,
the workflow uses the incoming baseline and prints a notice for reviewers. Merge changes to the
shared checker and workflow before merging consumer baselines and workflow updates, and mark the
adoption job as required in branch protection if it should block merges. Because the workflow reads
directly from the `cedar-design-tokens` repository, it does not wait for a new npm package release.

## Understand the Scope

The checker scans first-party CSS, SCSS and Less under `src` and `app`, including unignored new
files. It excludes vendor/assets directories, fixtures, ignored build output and the separate
Material icon font. Inline HTML/TypeScript styles, utility classes and runtime computed styles
are outside this first source check. It does not replace browser or accessibility testing.

Dependency versions are compared with the **local token checkout's version**, not the latest
version in Nexus. Matching versions do not prove that unpublished token edits have reached a
consumer. Use `cedarcli check components` to inspect served component freshness.

For visual review, the designer repository's `browser/fixtures/style-comparison.html` renders
CEE, CEF, CED and CEFD using real local bundles. It supports both entry densities, narrow hosts,
host overrides and supported read-only modes. The
[frontend runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/FRONTEND-RUNBOOK.md#monitoring-token-adoption)
explains how to stage the bundles and serve the page.
