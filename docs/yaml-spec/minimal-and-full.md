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
can consist of `type: element-instance` alone.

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

## Compact Mode

A reader treats a document as full YAML unless the caller selects **compact mode**. Full YAML requires
`modelVersion` at the root of a schema and a `propertyIri` for each child that needs one. In compact
mode a reader accepts a schema without either, which is how it reads both minimal and compact YAML.
A key that the document does state keeps its usual meaning and is checked in the usual way.

Minimal and compact schemas also lack `status` and `version`. The reader then gives the artifact at
the root of the document `status: draft` and `version: 0.0.1`. Nested fields and elements stay
without them. Compact YAML therefore does not preserve the standing of a stored artifact. A template
published as version `2.0.0` becomes a draft at version `0.0.1` when it is written in compact form and
read back. Use full YAML where the version matters.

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
createdOn: "2022-11-30T13:12:40-08:00"
createdBy: "https://metadatacenter.org/users/6d21a88"
modifiedOn: "2022-12-01T14:25:30-08:00"
modifiedBy: "https://metadatacenter.org/users/6d21a88"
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

An instance carries its answers and any attribute-value groups under
`children`. The repository adds the root `id` and provenance.
Artifact `version` and `status` belong only to schema artifacts.

## Keys With a Default Value

Many keys have a default, and leaving such a key out means the same as stating it. A reader accepts
both. A writer follows one of three rules, so that two writers produce the same document. It leaves the
key out when the value is the default, it always writes the key, or it writes the key only when the
artifact states it. The third rule preserves a choice that an author made explicitly.

| Key | Default | What a writer does with the default |
| --- | --- | --- |
| `status` | `draft`, at the document root | Always writes it in full YAML. |
| `version` | `0.0.1`, at the document root | Always writes it in full YAML. |
| `datatype` on a `text-field` | `xsd:string` | Leaves it out. |
| `datatype` on any other inline field that takes it | The [default of the field type](appendices/datatypes.md#the-datatype-of-an-inline-field) | Always writes it. |
| `required` | `false` | Leaves it out. |
| `recommended` | `false` | Leaves it out. |
| `hidden` | `false` | Leaves it out. |
| `continuePreviousLine` | `false` | Leaves it out. |
| `multiple` | `false` | Leaves it out. |
| `minItems` | `0` | Leaves it out. |
| `maxItems` | No upper bound | Leaves it out. |
| `overrideLabel` | The child's `name` | Leaves it out. |
| `overrideDescription` | The child's `description` | Leaves it out. |
| `selected` | `false` | Writes it when the option states it. |
| `includeInactive` | `false` | Leaves it out. |
| `source` on a listed answer | `CEDAR` | Leaves it out. |
| `termDisplayLabel` | The entry's `termLabel` | Leaves it out. |
| `termMaxDepth` | `0` | Leaves it out. |
| `operator` | `is-a` | Writes it when the entry states it. |
| `vocabulary.version` in a definition | `latest` | Leaves it out. |
| `content` on a static field | `""` (empty) | Leaves it out. |

An absent `timezoneEnabled` is not a default. It leaves the timezone setting of a
[temporal field](field-types/temporal-field.md#timezone-settings) unspecified, and a writer states
`true` or `false` only when the field does.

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
