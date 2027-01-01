# Minimal, Compact, and Full Serializations

An artifact being authored can be written in a minimal form. Once a repository has assigned its
identity and metadata, that same stored artifact can be serialized in compact or full form. Compact
YAML keeps only the document-root artifact's identity and omits repository-recorded metadata; full
YAML carries the complete identity and metadata tree.

| Form | Root `id` | Schema `modelVersion` | Child property bindings | Typical use |
| --- | --- | --- | --- | --- |
| Minimal | Omitted | May be omitted | May be left for the repository to assign | Create a new artifact |
| Compact | Retained | Omitted | Omitted | Read a stored artifact |
| Full | Retained when assigned | Required at the root | [Required for ordinary fields and elements](templates-core.md#child-property-bindings) | Exchange or update a stored artifact |

The bindings column concerns schema children. An instance's named attributes
carry their own mappings in either stored form. Instances never carry
`modelVersion`.

## What an Artifact Requires

A minimal template, element, or field begins with `type` and `name`, followed by any type-specific
settings required by the [field type](field-types/index.md) and, for parents with members, a
`children` sequence whose entries each carry a `key` (omit `children` when empty). A standalone
[value constraint](value-constraints.md) requires `type: value-constraint`, `name`, `datatype`,
and its applicable rules. A template instance requires `type: instance`,
`name` and `isBasedOn`. A [standalone element instance](instances-core.md#standalone-element-instances)
can consist of `type: element-instance` alone. Read a schema without
`modelVersion` in [compact mode](core-structure.md#model-version). Full YAML requires `modelVersion` at the root. Writers also state it on
every nested schema.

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
- `propertyIri` — the property assigned to a child field or element when its author has left the binding to the repository.

The same template can be written in full as follows.

```yaml
type: template
name: "Study"
id: "https://repo.metadatacenter.org/templates/7b8977e"
status: published
version: 1.0.0
modelVersion: 1.6.0
createdBy: "https://metadatacenter.org/users/6d21a88"
createdOn: "2022-11-30T13:12:40-08:00"
modifiedBy: "https://metadatacenter.org/users/6d21a88"
modifiedOn: "2022-12-01T14:25:30-08:00"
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

An instance carries its answers under `children` and any attribute-value
groups under `attributeGroups`. The repository adds the root `id` and provenance.
Artifact `version` and `status` belong only to schema artifacts.

## Minimal Does Not Name an Artifact; Compact Does

A minimal document leaves out the `id` of the artifact it describes. It describes something new,
which a repository will name when it is stored.

Compact YAML keeps the stored artifact's top-level `id`. It omits `modelVersion`, artifact
version, status, repository provenance and the IDs of embedded fields and elements. In a schema
it also omits child `propertyIri` bindings. In an instance it preserves each named attribute's
own `propertyIri` because the template cannot supply it. See
[Nested Elements](instances-core.md#nested-elements) for how compact YAML represents empty occurrences.

The REST API rejects compact documents on write because the missing repository metadata would
have to be regenerated. Use full YAML for updates. To create a new artifact, omit the root `id`.

Semantic references appear in every applicable form because they are data, not the document's own
identity:

- An instance's `isBasedOn`, which identifies the template the instance conforms to.
- An `id` used as a link value or controlled-term value in an instance (along with its fill-time vocabulary provenance).
- A bound field's `constraint` (`id` and `version`), and any `reference` entry inside a coded value constraint.

When renaming a child's `key`, work in full YAML and retain its `propertyIri` so the renamed child
keeps its semantic binding rather than looking like a brand-new child whose property IRI the
repository must mint on upload.
