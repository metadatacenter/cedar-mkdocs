# runner/ — Playwright step-driver

Walks the CEDAR Workspace, Template Designer (CED), Metadata Editor (CEE), Value
Constraint Designer (CEVCD), and OpenView through the tutorial and user-guide
workflows and writes screenshots straight into the docs tree:

- `../docs/tutorials/img/` — the CEDAR Tutorial (`run.mjs`)
- `../docs/tutorials/term-img/` — the CEDAR Controlled Term Tutorial (`term-run.mjs`)
- `../docs/img/tutorials/` — the CEDAR MCPs Tutorial (`mcp-capture.mjs`)
- `../docs/img/userguide/` and `../docs/img/userguide/cadsr/` — the User Guide (`manual-run*.mjs`)

## Setup

```bash
cd runner
npm install
npx playwright install chromium
CEDAR_BASE=https://workspace.metadatacenter.orgx node auth.mjs
```

For headless sign-in against a local stack using a test account:

```bash
export CEDAR_BASE=https://workspace.metadatacenter.orgx
CEDAR_LOGIN=<login> CEDAR_PASSWORD=<password> node auth.mjs
```

The login state is saved per host (`storageState.<host>.json`, or `storageState.json`
for `workspace.metadatacenter.org`) and is git-ignored.

## Tutorials

### CEDAR Tutorial

`run.mjs` follows Workspace, Template Designer (CED), Metadata Editor (CEE), the
controlled-term picker, and OpenView through the Study and Clinical Study examples
and writes 22 JPEG screenshots to `../docs/tutorials/img/`.

```bash
node run.mjs --workspace https://workspace.metadatacenter.orgx --release
```

Use `--headed` to watch, and `--folder "CEDAR Tutorial Screenshots"` to choose
another folder name. `--release` checks the visible Workspace, CED, and CEE
version labels before each capture and refuses prerelease labels.

### CEDAR Controlled Term Tutorial

`term-run.mjs` creates the Tissue Sample and PFAS Test templates and filled
metadata instances and writes 25 JPEG screenshots to `../docs/tutorials/term-img/`.

```bash
node term-run.mjs --release --folder "CEDAR Controlled Term Screenshots"
# Regenerate only the six PFAS images:
node term-run.mjs --release --section pfas --folder "CEDAR PFAS Screenshots"
```

### CEDAR MCPs Tutorial

`mcp-capture.mjs` captures the two CEE previews served by `cedar-cee-mcp` into
`../docs/img/tutorials/mcps-tutorial-template.png` and
`../docs/img/tutorials/mcps-tutorial-instance.png`:

```bash
node mcp-capture.mjs \
  http://127.0.0.1:<port>/s/<template-session-id> \
  http://127.0.0.1:<port>/s/<instance-session-id>
```

## User Guide

All user-guide runners target the local CEDAR Workspace stack by default
(`https://workspace.metadatacenter.orgx`, `https://designer.metadatacenter.orgx`,
`https://openview.metadatacenter.orgx`, `https://resource.metadatacenter.orgx`),
create isolated demo folders, and delete everything they created on finish or
interrupt:

```bash
node manual-run.mjs                   # auth, workspace, managing, OpenView menu, finding, viewing info
node manual-run-building.mjs          # Template/Element/Field designers, field palette, Constraints tab, picker, import
node manual-run-filling.mjs           # Metadata Editor forms, multi-value fields/elements, dropdowns, attribute-value
node manual-run-fair.mjs              # controlled-term picker search, filtering, hierarchy, branches, ontologies, value constraints
node manual-run-sharing.mjs           # Groups page, Permissions dialog, confirmations
node manual-run-versioning.mjs        # draft, publish, create draft, import, upgrade, version history, version filter
node manual-run-value-constraints.mjs # standalone value constraints, composition, binding, OpenView
node manual-run-categories.mjs        # Categories page and an artifact's categories (needs CEDAR_ADMIN_USER_API_KEY)
node manual-run-cadsr.mjs             # caDSR CDEs in Categories, Template/Element designers, and Metadata Editor
```

Pass `--headed` to watch in a browser or `--no-teardown` to retain the demo
folder for inspection. Run one runner at a time so demo runs do not interfere.

## Files

| file | role |
| --- | --- |
| `config.mjs` | Default Workspace URLs, viewport, and shared demo names/content |
| `auth.mjs` | One-time login → `storageState*.json` |
| `lib.mjs` | Interrupt handling (`closeOnInterrupt`) |
| `workspace-lib.mjs` | Shared Playwright + REST API helpers for Workspace/Designer/OpenView runners |
| `run.mjs`, `steps.mjs`, `capture-release.mjs` | CEDAR Tutorial screenshots (`docs/tutorials/img/`) |
| `term-run.mjs`, `term-steps.mjs`, `pfas-steps.mjs`, `term-config.mjs` | CEDAR Controlled Term Tutorial screenshots (`docs/tutorials/term-img/`) |
| `mcp-capture.mjs` | CEE preview URLs → the two MCP tutorial screenshots |
| `manual-run.mjs` | Auth, Workspace, Managing, OpenView menu, Finding, and Viewing Info figures |
| `manual-run-building.mjs` | Building Basic Templates figures |
| `manual-run-filling.mjs` | Filling Out Metadata figures |
| `manual-run-fair.mjs` | More FAIR Templates controlled-term picker figures |
| `manual-run-sharing.mjs` | Sharing Resources and Groups figures |
| `manual-run-versioning.mjs` | Artifact Versioning lifecycle figures |
| `manual-run-value-constraints.mjs` | Value Constraints figures |
| `manual-run-categories.mjs` | Categories figures |
| `manual-run-cadsr.mjs`, `cadsr/` | caDSR CDE figures and fixtures |
