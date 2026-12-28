# Minimal, Compact, and Full Serializations

An artifact being authored can be written in a minimal form. Once a repository has assigned its
identity and metadata, that same stored artifact can be serialized in compact or full form. Compact
YAML keeps only the document-root artifact's identity and omits repository-recorded metadata; full
YAML carries the complete identity and metadata tree.

## What an Artifact Requires

A minimal template, element, or field begins with `type` and `name`, followed by any type-specific
settings required by the [field type](field-types/index.md) and, for parents with members, a
`children` sequence whose entries each carry a `key` (omit `children` when empty). A standalone
[value constraint](value-constraints.md) requires `type: value-constraint`, `name`, `datatype`,
and its rules, while a template instance also names its template with `isBasedOn`. Read a schema without
`modelVersion` in [compact mode](core-structure.md#model-version). Full YAML includes
`modelVersion` on the root schema and every nested schema.

A minimal template, of the kind a person might author directly, carries just its structure:

```yaml
type: template
name: "Study"
children:
- key: "study-name"
  type: text-field
  name: "Study Name"
- key: "enrolled"
  type: numeric-field
  name: "Enrolled Participants"
  datatype: xsd:int
```

## What a System Supplies

When an artifact is created or uploaded, CEDAR, or an equivalent system that stores CEDAR
artifacts, fills in the keys that identify it and record its standing. These are rarely
written by hand.

- `id` — the artifact's assigned IRI. See [Core Artifact Structure](core-structure.md#identity).
- `modelVersion` — the version of the CEDAR model the artifact conforms to. See [Core Artifact Structure](core-structure.md#model-version).
- `version` and `status` — the released identity and lifecycle state. See [Versioning and Status](versioning.md).
- `createdBy`, `createdOn`, `modifiedBy`, `modifiedOn` — provenance. See [Provenance](provenance.md).
- `propertyIri` — the property each child binds to, minted as the artifact is first stored.

The same template can be written in full as follows.

```yaml
type: template
name: "Study"
id: "https://repo.metadatacenter.org/templates/7b8977e"
status: published
version: 1.0.0
modelVersion: 1.6.0
createdBy: "https://metadatacenter.org/users/6d21a88"
createdOn: '2022-11-30T13:12:40-08:00'
modifiedBy: "https://metadatacenter.org/users/6d21a88"
modifiedOn: '2022-12-01T14:25:30-08:00'
children:
- key: "study-name"
  type: text-field
  name: "Study Name"
  modelVersion: 1.6.0
  configuration:
    propertyIri: "https://schema.org/name"
- key: "enrolled"
  type: numeric-field
  name: "Enrolled Participants"
  modelVersion: 1.6.0
  datatype: xsd:int
  configuration:
    propertyIri: "https://example.org/enrolled"
```

An instance follows the same pattern. Authored minimally it needs only `type`, `name`,
`isBasedOn`, and its field values under `children`; the system adds the `id` and provenance.
`version`, `status`, and `modelVersion` belong to schema artifacts and do not appear on an
instance.

## Minimal Does Not Name an Artifact; Compact Does

A minimal document leaves out the `id` of the artifact it describes. It describes something new,
which a repository will name when it is stored.

Compact YAML is different: it is a lean representation of an existing artifact and retains the
top-level artifact's `id`. It omits the assigned IDs of embedded fields and elements, along with
`modelVersion`, version, status, provenance, and child `propertyIri` values. Those omissions make it
read-only: writing a compact document back would silently regenerate repository state, so the REST
API rejects it. Use the full form for an update, or omit the root `id` to author minimally. Readers
continue to accept older compact documents carrying nested IDs, but a new compact rendering removes
them.

Semantic references appear in every applicable form because they are data, not the document's own
identity:

- An instance's `isBasedOn`, which identifies the template the instance conforms to.
- An `id` used as a link value or controlled-term value in an instance (along with its fill-time vocabulary provenance).
- A bound field's `constraint` (`id` and `version`), and any `reference` entry inside a coded value constraint.

When renaming a child's `key`, work in full YAML and retain its `propertyIri` so the renamed child
keeps its semantic binding rather than looking like a brand-new child (in JSON, a child without an
assigned property IRI omits its mapping until the repository mints one on upload).
