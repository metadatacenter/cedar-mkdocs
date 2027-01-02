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

Switching a draft's datatype family asks for confirmation before discarding any
rules or unfinished inputs already entered.

## Read the Current Document

`currentArtifact` returns the complete value-constraint artifact as a
JavaScript object (`CevcdJsonObject`), or `null` when no artifact is loaded.
`artifactChange` carries that same document whenever a valid artifact loads
(including read-only and published loads) or an accepted edit changes the
serialized output.

The object follows CEDAR's
[JSON Schema value-constraint specification](../json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).
Each key in `_annotations` must be a [standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris).
The value contains either `@value` for text or `@id` for an absolute IRI.
An annotated constraint includes `"_annotations": "@nest"` in its `@context`.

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

Text regular expressions keep leading and trailing whitespace and line breaks
and are evaluated in a Web Worker against the whole value, matching CEDAR's
server-side checks. While that check is running, `pendingValidation` is `true`
and `canSave` stays `false`. Hosts enforcing a Content Security Policy need
`worker-src blob:` to allow pattern checks; see
[Configuration and Appearance](configuration.md#hosts-with-a-content-security-policy).

Each issue includes a localized `message`, a `severity` (`'error'` or
`'warning'`), its `source` (`'model'`, `'draft'`, or `'host'`), a stable `code`,
its `tab` and `setting`, a `shown` flag, and optional `location` and `unmapped`
fields. Show `message` in the UI and branch on `code` in application logic.
Because an untouched required field can keep `canSave` false even when every
current issue has `shown: false`, always base the host's save button on
`canSave`.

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

Locations are JSON Pointers into the artifact. To address an annotation, keep
its full property IRI together as one part of the pointer. Within that part,
encode each `~` as `~0` and each `/` as `~1`. For the annotation key
`https://example.org/tag`, the pointer is
`/_annotations/https:~1~1example.org~1tag`.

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

Host findings clear automatically on the next accepted edit or document load, or
when you assign `[]`. Discard replies from earlier superseded submissions before
assigning `validationFindings`.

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

**Unsaved changes.** `isDirty` reflects any unsaved edits, including unfinished
inputs that have not yet dispatched `artifactChange`. Listen for `dirtyChange`
(`CustomEvent<boolean>`) before letting the user navigate away from unsaved
work.

**Read-only and published locking.** Set `designer.readOnly = true` to inspect
an artifact without allowing edits. Published revisions
(`bibo:status === 'bibo:published'`) remain locked regardless of the host's
`readOnly` setting.

**Preview mode.** Set `previewMode: true` inside `designer.config` when
embedding CEVCD in a dialog or card that already supplies its own title bar.
Preview mode hides the identity header card, outer frame, and tab strip so only
the constraint rules are shown.

**Adopting saved responses.** After a successful save, reload the returned
document while preserving the author's current tab:

```javascript
designer.loadArtifact(savedArtifact, { preserveView: true });
```

This applies server-assigned identifiers, provenance, and version metadata while
keeping the active tab (and cached preview or diff results when the rules and
family did not change). Confirm that the server response belongs to the current
submission and will not overwrite newer edits before calling `loadArtifact`.
