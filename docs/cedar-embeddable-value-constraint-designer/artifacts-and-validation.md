# Artifacts and Validation

`<cedar-embeddable-value-constraint-designer>` authors standalone
[value-constraint artifacts](../yaml-spec/value-constraints.md) across six
datatype families (`iri`, `text`, `numeric`, `temporal`, `duration`, and
`boolean`). It exposes the current artifact, its validation report, and whether
the session has unsaved edits. The host owns persistence, permissions, and when
a new document replaces the current one.

## Load or Create an Artifact

| API | Purpose |
|---|---|
| `artifact` | Assign a JSON-LD object, JSON text, or [CEDAR YAML](../yaml-spec/index.md) text. Unreadable input is reported to the console. |
| `loadArtifact(source, options?)` | Load the same formats synchronously, throwing on invalid input without replacing current work. Pass `{ preserveView: true }` to keep the active tab across reloads. |
| `newArtifact(family?)` | Start an empty draft for `'iri'`, `'text'`, `'numeric'`, `'temporal'`, `'duration'`, or `'boolean'`. |

These APIs replace the open artifact and reset its dirty baseline on success.
Check `isDirty` before replacing unsaved work. Loading also works when
`readOnly` is `true`, so a host can switch inspected artifacts without
temporarily enabling edits.

Switching a draft's datatype family asks for confirmation before discarding
incomplete input. Recreating a control preserves its selected datatype,
granularity, and duration bounds.

## Read the Current Document

`currentArtifact` returns the complete value-constraint artifact as a
JavaScript object (`CevcdJsonObject`), or `null` when no artifact is loaded.
`artifactChange` carries that same document whenever a valid artifact loads
(including read-only and published loads) or an accepted edit changes the
serialized output.

The object follows CEDAR's
[JSON Schema value-constraint specification](../json-schema-spec/value-constraints.md).
There is no `currentArtifactYaml` getter; hosts needing YAML can convert the
artifact with the
[CEDAR Model TypeScript Library](../developer-guide/cedar-model-typescript-library.md).

### Preserve Exact Numbers

Numeric bounds can exceed the precision of a JavaScript `number`. Such values
use `CevcdExactNumber` atoms (`{ cedarExactDecimal: true }`). Use
`String(value)` to inspect their digits without rounding; converting them with
`Number(...)` can lose precision.

For a JSON request body, serialize with the model library's
`JsonSourcePolicy.stringify` rather than ordinary `JSON.stringify`:

```typescript
import { JsonSourcePolicy } from 'cedar-model-typescript-library';
import type { CedarEmbeddableValueConstraintDesignerElement } from 'cedar-embeddable-value-constraint-designer';

export function valueConstraintBody(
  designer: CedarEmbeddableValueConstraintDesignerElement,
): string {
  if (!designer.validate().canSave) {
    throw new Error('Resolve the validation findings before saving.');
  }
  return JsonSourcePolicy.stringify(designer.currentArtifact);
}
```

This example is host application code compiled by a bundler; the classic
JavaScript bundle exports no runtime functions. Use a model-library version
compatible with the installed CEVCD release; the
[release notes](https://github.com/metadatacenter/cedar-embeddable-value-constraint-designer/releases)
name the bundled model version.

## Check Save Readiness

Read `validationReport` or call `validate()` for the current report. Check
`canSave` immediately before reading `currentArtifact` for a save rather than
relying on the last `artifactChange`: an unfinished or invalid input (such as a
cleared branch depth) remains visible while blocking saves.

| Report Member | Meaning |
|---|---|
| `valid` | Whether the current draft passes all checks. |
| `canSave` | Whether the current draft has no blocking errors and no pending validation checks. |
| `pendingValidation` | `true` while an asynchronous text-pattern check is running. Saving stays blocked until an updated `validationChange` arrives. |
| `issues` | Model, draft, and host findings (`CevcdValidationIssue[]`) with locations, tabs, severities, and localized messages. |

Listen for `validationChange` to refresh the host's save button. Its detail is
the updated `CevcdValidationReport`.

Text patterns preserve leading/trailing whitespace and line breaks, and run in
a bounded worker with whole-value semantics matching CEDAR's server validation.
While a pattern check is in flight, `pendingValidation` is `true` and `canSave`
is `false`. Hosts with a Content Security Policy need `worker-src blob:` for
text-pattern checks; see [Configuration and Appearance](configuration.md#hosts-with-a-content-security-policy).

Each issue carries `message`, `severity` (`'error'` or `'warning'`), `source`
(`'model'`, `'draft'`, or `'host'`), `code`, `tab`, `setting`, optional
`location`, optional `unmapped`, and `shown`. Display `message` to users and
key application logic off `code`. An untouched required field can keep
`canSave` false even when every issue currently has `shown: false`, so always
gate saves on `canSave`.

Local validation complements server-side validation, authorization, and
publication rules; it does not authorize a repository write on its own.

## Report Server Findings and Reveal Controls

Attach server-side validation findings for the current submitted document
through `validationFindings`:

```javascript
designer.validationFindings = [
  {
    location: '/_valueConstraints/minValue',
    message: 'Minimum value must not exceed maximum value.',
    severity: 'error',
  },
  {
    location: '/schema:identifier',
    message: 'External identifier could not be verified.',
    severity: 'warning',
  },
];
```

Locations are JSON Pointers into the artifact — for example
`/schema:identifier`, `/_annotations/<name>`, or `/_valueConstraints/minValue`.

- Findings whose pointer identifies a designer control appear in the navigable
  summary; selecting an entry opens its tab and focuses the control.
- Findings with `severity: 'warning'` are summarized and counted separately
  from errors and leave saving open.
- Findings whose pointer matches no control stay in the report with
  `unmapped: true`.

Call `designer.revealValidationFinding(location)` to jump directly to the
control for a JSON Pointer. It switches tabs, focuses the control, and returns
`true` when matched; for an unknown pointer it changes nothing and returns
`false`.

Accepted edits and document loads retire host findings; assign `[]` to clear
them explicitly. Discard responses from superseded submissions before assigning
`validationFindings`.

## Validate an Arbitrary Payload

Before submitting a host-merged payload, call
`designer.validateArtifact(payload)` (or
`designer.validateArtifact(payload, 'value-constraint')`) to run CEDAR's strict
model validation without changing the open document. It returns a
`CevcdArtifactVerdict`:

| Field | Meaning |
|---|---|
| `findings` | Array of `{ code, category, path, message, verificationStatus? }`. |
| `structurallyValid` | Whether the JSON-LD structure itself is valid. |
| `canSave` | Whether the payload passes blocking save checks. |
| `valid` / `isValid` | Whether the payload has no validation findings. |

## Track Changes, Locking, Preview Mode, and Reloads

- **`isDirty` and `dirtyChange`:** `isDirty` reflects unsaved edits, including
  unfinished inputs that have not yet emitted `artifactChange`. Listen for
  `dirtyChange` (`CustomEvent<boolean>`) to guard navigation away from unsaved
  work.
- **Read-only and published locking:** Set `designer.readOnly = true` to
  inspect an artifact without edits. Published revisions
  (`bibo:status === 'bibo:published'`) remain locked independently of the host
  `readOnly` flag.
- **Preview mode:** Set `config = { ..., previewMode: true }` when embedding
  CEVCD inside a dialog or card that already supplies its own title header.
  Preview mode hides the identity header card, outer frame, and tab strip,
  showing the constraint rules directly.
- **Adopting saved responses:** After a successful save, call:

```javascript
designer.loadArtifact(savedArtifact, { preserveView: true });
```

This adopts server-assigned identifiers, provenance, and version metadata while
keeping the active tab (and preserving cached preview/diff state when the rules
and family are unchanged). Verify that the response belongs to the current
submission and does not overwrite newer edits before calling `loadArtifact`.
