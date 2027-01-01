# Annotations

An annotation records an extra fact about an artifact. A lab might record a protocol
number and link to the organization that issued it. Each key under `annotations` must
be a **standalone absolute IRI accepted by CEDAR**. It identifies the property in
full, independently of any base address or prefix definitions.

```yaml
annotations:
  "https://example.org/protocolId":
    value: "0904"
  "https://example.org/organization":
    id: "https://example.org/org/7"
```

Each property takes a mapping with exactly one of the following entries.

| Entry | Value | Meaning |
|--------------------------|-------|---------|
| `value` | string | Text. Quoting `"0904"` keeps the leading zero. |
| `id` | absolute IRI | A link. Here the IRI identifies the organization. |

In the second entry, `https://example.org/organization` identifies the relationship
and `https://example.org/org/7` identifies its target. A full HTTP or
HTTPS IRI with a host name is a convenient choice for a key. CEDAR also accepts
keys such as `urn:example:review`.

Use `annotations` on any CEDAR artifact: a template, element definition, field,
standalone [value constraint](value-constraints.md), template instance, or element
instance. Each annotation states a fact directly about the artifact that carries it;
see [Mapping to RDF](rdf-mapping.md) and
[Annotations on a Record](../cedar-model/rdf-serialization.md#annotations-on-a-record).

## Element Occurrences

An annotation on an element definition describes the reusable element itself. To
describe an individual occurrence in an instance, place `annotations` beside that
occurrence's `children`. The same key applies to each occurrence in a repeating list
and to a standalone element instance, in both full and compact YAML.

In the study record below, the review applies specifically to Ada Smith's entry.
Placing the reviewer link on that occurrence ensures it stays attached to the right
investigator when additional investigators are added.

```yaml
type: instance
name: "Study metadata"
id: "https://repo.metadatacenter.org/template-instances/6677"
instanceType: "https://example.org/Study"
isBasedOn: "https://repo.metadatacenter.org/templates/4353"
children:
  studyTitle:
    value: "A study of sleep"
  pi:
    - id: "https://example.org/people/1"
      annotations:
        "https://example.org/reviewedBy":
          id: "https://example.org/people/4"
      children:
        fullName:
          value: "Ada Smith"
```

Omit `annotations` whenever an artifact or occurrence has no annotations.
