# runner/ — Playwright step-driver

Walks the CEDAR Workbench through the tutorial arc and writes screenshots
straight into the docs tree: `../docs/tutorials/img/` (the CEDAR Tutorial) and
`../docs/tutorials/term-img/` (the CEDAR Controlled Term Tutorial). It also captures the CEDAR
MCPs Tutorial's two CEE previews from pages served by `cedar-cee-mcp`. Built from
[`TRACE.md`](TRACE.md).

> **Status: verified end-to-end (2026-07-16).** A full `node run.mjs` runs all
> seven steps against live CEDAR, writes `01`–`08` screenshots, and tears down
> cleanly. Re-runs are self-contained and idempotent.

## Setup

```bash
cd runner
npm install
npx playwright install chromium
node auth.mjs            # opens a browser; log in to CEDAR; saves storageState.json
```

To drive a local stack instead, point `CEDAR_BASE` at it and let `auth.mjs` sign in at the
Keycloak form with one of the stack's test accounts. The state is saved per host
(`storageState.<host>.json`), so the production login stays intact.

```bash
export CEDAR_BASE=https://cedar.metadatacenter.orgx
CEDAR_LOGIN=<login> CEDAR_PASSWORD=<password> node auth.mjs
```

## Run

```bash
node run.mjs             # wipe screenshots, run all steps, tear down
node run.mjs --no-teardown   # keep the run folder/artifacts to inspect
HEADED=1 node run.mjs        # watch it happen
```

The CEDAR Controlled Term Tutorial has its own driver with the same flags:

```bash
node term-run.mjs        # builds the Tissue Sample template, writes ../docs/tutorials/term-img/
```

### CEDAR 3 Tutorial (Angular)

`cedar3-run.mjs` follows the separate Angular Workspace, Template Designer (CED),
Metadata Editor (CEE), and controlled-term picker. It uses the same Study and
Clinical Study examples as the original tutorial and writes 22 JPEG screenshots
to `../docs/tutorials/cedar3-img/`. The original Workbench runner and images are
independent.

Authenticate against the **Workspace** origin, so its saved login is kept
separate from the Workbench login:

```bash
CEDAR_BASE=https://workspace.metadatacenter.orgx node auth.mjs
node cedar3-run.mjs --workspace https://workspace.metadatacenter.orgx --release
```

Use `--headed` to watch, and `--folder "CEDAR 3 Tutorial Screenshots"` to choose
another folder name. The run creates a new folder and refuses to reuse an
existing folder with that name. It retains its two templates and two instances
for inspection. **The full run publishes Clinical Study at 1.0.0 and enables
OpenView on that synthetic template.** Use a local test account for local
captures; the production origin is supported by authenticating and passing it
explicitly instead.

The captures use a 1296×824 viewport at scale 2, light mode, disabled screenshot
animations, and a hidden caret. The runner waits for field cards, search
results, picker pagination, and successful saves. It uses actual UI actions and live authority
lookups; it does not seed artifacts, mock results, or change application code.
The checked-in set was captured from the released **CEDAR 3.0.0** stack on
2026-12-03. Application sources match their `release-3.0.0` tags on `main`;
the hosts install their release lockfiles, including **CEE 2.0.40**, **CED 1.0.0**,
and **CETP 1.0.0**, rather than local development-component overrides.

Use `--release` for documentation release captures. Before every image, it checks
the actual visible Workspace, CED and CEE version labels, including shadow roots,
and refuses a prerelease label or a page with no version label. It changes no
displayed text. Omit the flag when deliberately inspecting a development stack.

Each run stages images under the ignored `failures/cedar3-<timestamp>/` directory.
Only a complete set replaces the documentation images; a failure preserves the
previous set and retains a failure screenshot and accessibility snapshot with
the partial captures.

### CEDAR 3 Controlled Term Tutorial

`cedar3-term-run.mjs` creates the Tissue Sample and PFAS Test templates and filled
metadata instances through Workspace, the Template Designer, and the Metadata
Editor. It reuses `term-config.mjs` and the CEDAR 3 field-authoring helpers. The
25 captures cover a whole Cell Ontology constraint, Uberon's organ branch, three
OBI classes, and EPA PFAS value sets, including searches and the resulting forms.

```bash
CEDAR_BASE=https://workspace.metadatacenter.orgx node auth.mjs
node cedar3-term-run.mjs --release --folder "CEDAR 3 Controlled Term Screenshots"
# Regenerate only the six PFAS images, retaining the existing ontology images:
node cedar3-term-run.mjs --release --section pfas --folder "CEDAR 3 PFAS Screenshots"
```

It accepts `--workspace`, `--folder`, `--headed`, `--release`, and `--section` (`all`,
`ontology`, or `pfas`), defaults to the local stack, and refuses an existing
folder name. It retains the synthetic templates and instances for inspection.
Nothing is published or enabled in OpenView.

Captures use a 1296×1040 viewport at scale 2 so the five-field template and form
fit, with light mode, disabled screenshot animations, and a hidden caret. The
runner waits for the picker's input debounce and search completion, verifies
the three allowed assay choices, and saves the populated instances. The PFAS
steps verify the 25- and 18-member lists and their 29-member union, lookup by
name/synonym/CAS/DTXSID, and the EPA and CompTox links. They retain the display
name `PFAS Method 537.1` with the valid property key `PFAS Method 537-1`.
The runner stages images under `failures/cedar3-term-<timestamp>/` and replaces
the selected images in `../docs/tutorials/cedar3-term-img/` only after all captures
for that section succeed (25 for all, 19 for ontology, or 6 for PFAS).
The checked-in set was refreshed on 2026-12-03 against the same released
3.0.0 stack with stable component versions and `--release` verification. Result
selectors follow the picker's named buttons inside lists, and the detail panels use their current **Ontology details**, **Term
details**, and **Value set details** headings. Failures retain an accessibility
snapshot beside the failure screenshot to diagnose future selector changes.

To narrow the broad `organ` search, the steps first search for the ontology's
name, select UBERON in the Ontologies filter, and then search for `organ`.
The broad query can omit UBERON from its filter even though its terms appear
in the results. The tutorial follows the working ontology-name route.

### User guide

The user guide's screenshots land in `../docs/img/userguide/`, which also holds hand-captured
images that are kept, so these runners add to that directory and never wipe it:

```bash
node manual-run.mjs                   # the workspace, Template Designer, Metadata Creator and resource menu
node manual-run-building.mjs          # the import window, the Values tab and term picker, the element and field designers
node manual-run-sharing.mjs           # the Groups page and the Permissions dialog
node manual-run-versioning.mjs        # the draft, release, reuse and update-propagation figures
node manual-run-value-constraints.mjs # CEDAR 3 value constraints, composition, binding and OpenView figures
node manual-run-categories.mjs        # CEDAR 3 categories: the page and the tab
node manual-run-cadsr.mjs             # the CDE figures: a category, the search window, the designers and a form
```

`manual-run.mjs` builds its content either way, so `--only=` re-captures a few figures without
re-shooting the set: `building`, `filling`, `overview`, `cards`, `resource-menu`,
`destination-dialog`, `info-panel`.

```bash
node manual-run.mjs --only=resource-menu
```

`manual-run-building.mjs` takes the same flag with `import-window`, `values-and-picker` and
`new-artifact-forms`. `manual-run-cadsr.mjs` takes it with `category`, `template` and `element`.

Every dashboard capture closes the sidebar's CATEGORIES section first, through
`setCategoriesFilter` in `lib.mjs`. A CEDAR install accumulates categories and a development
stack carries test ones, which otherwise crowd the figure. The section's open state lives in the
controller and resets on each page load, so this changes nothing for the account being used.

`manual-run-sharing.mjs` creates a group, adds a second account to it, and grants that account,
the group and Everyone access to a folder, so it needs two accounts on the same host. Run it
against a local stack (`CEDAR_BASE` as above); `CEDAR_COLLABORATOR` names the second account
when it is not the stack's default. It deletes the folder tree and the group afterwards, and a
re-run first removes a group an earlier one left behind.

It captures the dialog twice, on a folder and on a template. The two differ: a folder's dialog
carries the notice that access reaches the folder's contents, and a template's does not. It also
captures the two confirmations the Groups page raises, over a Group Administrator role and over
deleting a group, and cancels both, so the group it made survives for teardown and the
membership stays as the figure above it shows.

`manual-run-versioning.mjs` builds a whole version series, because no single artifact can show
the lifecycle: a Principal Investigator element is published, drafted again, reused by a Study
template, edited and propagated into that template, populated, and published a second time.
It takes about four minutes. Its folder name is fixed (`Versioning Demo` in `config.mjs`), so a
re-run deletes a folder an earlier one left behind before building a fresh one.

The Version section's **Latest** filter is a saved user preference. The run sets it to a known
position before it captures the on and off figures. A freshly provisioned CEDAR account starts with
Latest off, so its state cannot be assumed.

`manual-run-cadsr.mjs` loads the public caDSR records in `cadsr/` into a folder. Each file holds a
CDE and the value constraint that CDE takes its answers from. The run publishes the constraint first,
then the CDE bound to it. It adds the CDEs to a template and an element, opens the template as a form,
and deletes the folder afterwards. Run it against a local stack. It captures every image in
`../docs/img/userguide/cadsr/`.

A local stack can hold its own copies of the same CDEs, so the run limits each search result to the
CDEs it published. The category figure needs `CEDAR_ADMIN_USER_API_KEY`. The run adds the categories
that are missing, and removes only those when it ends.

Run one user-guide or tutorial runner at a time. Several of them share a folder name, and a second
run would delete the first one's content.

### CEDAR MCP Tutorial

The MCP tutorial uses the real CEE bundle embedded in `cedar-cee-mcp`. Build and launch the MCP,
then call `show_template` with the tutorial's stored Tissue Sample template and `show_instance` with
its filled instance. The template needs its CEDAR-assigned identifier; an unsaved template correctly
produces a CEE error because an instance could not identify what it is based on.

Keep the MCP process alive and pass the two returned loopback URLs to the capture:

```bash
node mcp-capture.mjs \
  http://127.0.0.1:<port>/s/<template-session-id> \
  http://127.0.0.1:<port>/s/<instance-session-id>
```

The script waits for the component and its fonts, fails on a CEE status or console error, and
writes `../docs/img/tutorials/mcps-tutorial-template.png` and
`../docs/img/tutorials/mcps-tutorial-instance.png`. Its 1000×878 viewport at device scale 2 keeps
the checked-in output at 2000×1756.

### Cleanup

The Workbench runners and the user-guide runners each build their content in one folder of the home
folder. They delete that folder and all it holds when they finish, fail or are interrupted. The
sharing runner also deletes its group, and the categories runner its categories. `Ctrl-C` once
stops the run and cleans up. A second `Ctrl-C` ends it at once and leaves the folder behind.

The dashboard saves its filters and the state of its information panel in the user's profile. The
Workbench runners put those preferences back as they were, however the run ends.

A runner that cannot clean up reports what is left and exits with an error. `--no-teardown` keeps
the content to inspect, on the runners that accept it. `cleanup.mjs` deletes what remains:

```bash
node cleanup.mjs "Study Folder"                          # the folder with this name, and all it holds
node cleanup.mjs "Study Folder" --group "ABCD Lab Team"  # and the sharing runner's group
node term-cleanup.mjs                                    # every "Term Tutorial Run …" folder
```

`run.mjs`, `manual-run.mjs`, `manual-run-building.mjs` and `manual-run-sharing.mjs` all use the name
`Study Folder`. They refuse to start while the home folder holds one, because it may be your own.
The versioning, caDSR and value constraint runners use names of their own, and first delete a folder
an earlier run left.

The two CEDAR 3 tutorial runners keep their folder, whether or not the run succeeds.

A failed run saves `failures/FAILED-<runner>-<step>.png`.

## Files

| file | role |
|------|------|
| `config.mjs` | URLs, viewport, and all tutorial content (names, values, ontology) |
| `auth.mjs`   | one-time login → `storageState.json` |
| `lib.mjs`    | browser launch, screenshot, toast wait, row/menu helpers, and the run that cleans up after itself |
| `steps.mjs`  | one function per tutorial section |
| `run.mjs`    | the tutorial's steps in order, and its flags |
| `cleanup.mjs`, `term-cleanup.mjs` | delete what a run left behind |
| `manual-steps.mjs`, `manual-run.mjs`, `manual-run-building.mjs` | user-guide captures of the workspace, designer, editor and dialogs |
| `sharing-steps.mjs`, `manual-run-sharing.mjs` | user-guide captures of the Groups page and the Permissions dialog |
| `versioning-steps.mjs`, `manual-run-versioning.mjs` | user-guide captures of the draft/publish/reuse/propagate cycle |
| `cadsr-steps.mjs`, `manual-run-cadsr.mjs`, `cadsr/` | user-guide captures of caDSR CDEs in a category, the search window, the designers and a form, and the records they load |
| `manual-run-value-constraints.mjs` | user-guide captures of standalone value constraints, composition, binding, and OpenView |
| `manual-run-categories.mjs` | user-guide captures of the Categories page and the Categories tab; needs `CEDAR_ADMIN_USER_API_KEY` |
| `mcp-capture.mjs` | CEE preview URLs → the two MCP tutorial screenshots |

## Verified selectors & gotchas (live, 2026-07-16)

- ✅ Field-type palette — unnamed FontAwesome anchors: `a:has(i.fa-font)` (text),
  `a:has(i.fa-hashtag)` (numeric), `a.more.dropdown-toggle` (More); More-flyout
  items are `<span>`s ("ORCID", "ROR", …).
- ✅ Field-editor textboxes named "Enter Field Name" / "Enter Field Help Text";
  inputs bind `ng-model-options="{ debounce: 1000 }"`, so fill then wait ~1.1s.
- ✅ **BioPortal picker**: VALUES tab via `[ng-click*="setTab('values')"]` →
  **Add** → gear `i.fa-cog` → ontology radio `#search-scope-2` → "Search field"
  → `i.fa-search` → click the ontology row → add-all `[ng-click*='addValueConstraint']`.
- ✅ **Autocomplete fields** (ORCID/ROR/DOID): address by placeholder; type with
  `pressSequentially` (fill() doesn't fire the lookup) and retry on slow
  external authorities — see `autocomplete()` in `steps.mjs`.
- ✅ **Publish dialog**: three custom numeric steppers are plain `<input>`s (NOT
  `spinbutton`); fill visible inputs in order, click **OK**, wait for the dialog
  to close (the success toast text collides with the menu item).
- ✅ **OpenView**: enable on BOTH the template *and* the instance, else the
  public page 401s ("metadata is open… but the corresponding template is not").

Screenshots land in `../docs/tutorials/img/` and `../docs/tutorials/term-img/`,
which MkDocs serves directly. There is no separate publish step: the runner
writes into the docs tree in place, so `mkdocs serve` from the repo root shows
the regenerated images immediately.
