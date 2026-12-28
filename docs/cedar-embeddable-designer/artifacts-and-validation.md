# Artifacts and Validation

CED edits templates and elements; CEFD edits standalone fields. Both expose the
current artifact, its validation state, and whether the session has unsaved
changes. The host owns persistence and decides when a new document replaces
the current one.

## Load or Create an Artifact

| API | Purpose |
|---|---|
| `artifact` | Assign a JSON object, JSON text, or CEDAR YAML text. Unreadable input is reported to the console. |
| `loadArtifact(source)` | Load the same formats synchronously, throwing on invalid input without replacing current work. |
| `newArtifact('template')` | Start an empty template in CED. |
| `newArtifact('element')` | Start an empty element in CED. |
| `newArtifact(type?)` on CEFD | Start a field of the requested type, or show the type chooser. |

These APIs deliberately replace the document and reset its dirty baseline on
success. A host should check for unsaved changes before calling them. They also
work in host read-only mode, so loading a different document does not require
temporarily allowing edits.

`template`, `currentTemplate`, and `templateChange` remain compatibility aliases
on CED. New integrations should use the artifact names, which also describe
standalone elements correctly.

## Read the Current Document

`currentArtifact` returns the complete root artifact as a JavaScript object.
Selecting a nested field or element does not change the output to that child.
`artifactChange` carries that same document on valid document loads (including
read-only and published loads) and accepted edits that can be serialized.

The object is CEDAR's JSON Schema representation with a JSON-LD context.
For each definition with [annotations](../json-schema-spec/semantics.md#annotations),
its own `@context` maps `_annotations` to `@nest`. Each key inside `_annotations`
must be a standalone absolute IRI accepted by CEDAR. Its value contains either
`@value` for text or `@id` for an absolute IRI.

There is no `currentArtifactYaml` getter. Hosts needing YAML can use the
[CEDAR Model TypeScript Library](../developer-guide/cedar-model-typescript-library.md)
to read and write the artifact model.

### Preserve Exact Numbers

Numeric constraints and defaults can exceed the precision of a JavaScript
number. Such values use `CedExactNumber` atoms. `String(value)` exposes their
digits without rounding; converting them to `Number` can lose information.

For a JSON request body, use the model library's `JsonSourcePolicy.stringify`
rather than ordinary `JSON.stringify`. In a bundled host application, install a
compatible model library and use:

```typescript
import { JsonSourcePolicy } from 'cedar-model-typescript-library';
import type { CedarEmbeddableDesignerElement } from 'cedar-embeddable-designer';

export function templateBody(designer: CedarEmbeddableDesignerElement): string {
  if (!designer.validate().canSave) {
    throw new Error('Resolve the template validation findings before saving.');
  }
  return JsonSourcePolicy.stringify(designer.currentArtifact);
}
```

This example is host application code compiled by a bundler; the designer's
classic script exports no runtime functions. Use a model-library version
compatible with the installed CED release; its
[release notes](https://github.com/metadatacenter/cedar-embeddable-designer/releases)
identify the bundled model version.

## Check Save Readiness

Read `validationReport` or call `validate()` for the current report. Check
`canSave` immediately before taking the payload, rather than relying on the last
`artifactChange`. An invalid or unfinished setting may remain visible while the
accepted model still holds its previous value.

| Report Member | Meaning |
|---|---|
| `valid` | Whether the current authoring state passes its checks. |
| `canSave` | Whether the current state permits saving, including access and pending edits. |
| `issues` | Model, draft, and host findings with locations and user-facing messages. |
| `pendingValidation` | Present while asynchronous pattern checks are running. |
| `semanticChecks` | Coverage and results of terminology verification, when present. |
| `superseded` | Legacy or unsupported stored values that the designer replaced on load, when present. |

Listen for `validationChange` (whose event `detail` is the updated report) to
enable or disable the host's save button. Saving stays disabled while an
asynchronous validation check is running, and a terminology service outage must
never be treated as a passing check. On CEFD, both `valid` and `canSave` stay
`false` until the author picks a field type.

Each issue provides a `message`, `severity`, `source`, `code`, settings `tab`,
`setting`, and session-local node and path identifiers. Show `message` to users
(it follows the designer's active language) and use `code` for programmatic
handling; avoid persisting session-local node IDs across reloads.

An issue's `shown` flag indicates whether CED is currently displaying it in the
summary — for instance, an untouched required name can keep `canSave` false
before any error appears on screen — so always base your save button on
`canSave` rather than on visible errors alone. Local checks complement server
validation, permissions, and publication rules and do not authorize a write on
their own.

## Report Server Findings

Attach server-side findings for the currently submitted document through
`validationFindings`:

```javascript
designer.validationFindings = [{
  location: '/properties/Title/_valueConstraints/regex',
  message: 'Review the pattern accepted by the server.',
  severity: 'error',
}];
```

Each `location` is a JSON Pointer into the artifact — including `properties` and
`items` segments for fields, nested elements, property IRIs
(`/properties/@context/properties/<key>`), repeating elements, and standalone
multi-valued fields under `/items`. Findings whose pointer matches an editable
setting appear in the navigable summary, and `revealValidationFinding(location)`
jumps straight to that control (returning `false` and leaving unrecognized
locations in the report as unmapped findings).

Host findings clear automatically on the next accepted edit or document load, or
immediately when you assign `[]`. Ignore responses from earlier superseded
submissions before assigning `validationFindings`, render host messages as plain
text, and note that warnings do not block saving.

## Validate a Merged Payload

When a host merges designer edits back into an existing stored document, check
`validationReport.superseded` first. Each entry identifies a stored value that
CED could not edit directly and that validation rejects, providing its JSON
Pointer `location`, `code`, and optional replacement `value`. Apply that
replacement (or delete the property when no replacement is provided) on the
stored copy before merging so the merge does not reintroduce an error the author
cannot fix in the UI.

`superseded` remains fixed until the next document load and does not change
`canSave`. To verify the final merged object without touching the open editor,
call `validateArtifact(payload, kind?)` (omitting `kind` infers it from `@type`),
which returns `{ findings, structurallyValid, canSave, isValid }`.

## Track Changes and Adopt Saved Documents

`isDirty` includes unfinished settings, even when they have not produced an
artifact change. Listen for `dirtyChange`, whose detail is a boolean, when
managing navigation away from unsaved work.

After a successful save, a host can call:

```javascript
designer.loadArtifact(savedArtifact, { preserveView: true });
```

This adopts server-assigned identifiers and metadata while retaining matching
selection, expansion, and settings tabs. Ordinary loads reset the view. Before
adopting a response, confirm it belongs to the current document and that doing
so will not overwrite edits made after submission.
