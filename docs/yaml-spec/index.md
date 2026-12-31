# CEDAR Model YAML Specification

CEDAR uses YAML to describe the structure of a record, the rules for its answers
and the record itself. The [CEDAR model](cedar-model.md) introduces these concepts.
[Core Artifact Structure](core-structure.md) defines the document syntax and the
keys that identify an artifact.

## Reading the Examples

A complete document is a mapping with a `type`. An example beginning with
`- key:` shows one entry in a template or element's `children` sequence.
An example beginning with `- type:` on the controlled-term page shows one entry
in `values`. Answer fragments belong under an instance's `children` unless the
example shows the surrounding mapping.

Schema examples that omit `modelVersion` use the
[minimal or compact form](minimal-and-full.md). When adapting a fragment for a
full schema, supply the [child property bindings](templates-core.md#child-property-bindings)
at every level.

| To describe | Start with |
| --- | --- |
| A record structure or a reusable group | [Templates](templates-core.md) and [Elements](elements-core.md) |
| A field and its placement in a form | [Field Configuration](fields-core.md#field-configuration) and [Field Types](field-types/index.md) |
| Rules shared by several fields | [Reusable Value Constraints](value-constraints.md) |
| A filled record or an element occurrence | [Instances](instances-core.md) and [Mapping to RDF](rdf-mapping.md) |
| Facts about an artifact or its history | [Annotations](annotations.md), [Provenance](provenance.md) and [Versioning](versioning.md) |

The [Key Index](appendices/key-index.md) links each authoring key to its definition.
The [appendices](appendices/index.md) also list the controlled tokens and datatypes.
