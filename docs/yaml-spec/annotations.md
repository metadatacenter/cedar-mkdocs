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

Use `annotations` on a template, element definition, field, standalone
[value constraint](value-constraints.md), or template instance. In the
[JSON representation](../json-schema-spec/semantics.md#annotations), the same
property IRIs appear under `_annotations` with `@value` or `@id`. Each object
carrying annotations maps `_annotations` to `@nest` in its own `@context` so that
they become [statements about that object](../cedar-model/rdf-serialization.md#annotations-on-a-record).

## Element Occurrences

An annotation on the definition describes the reusable element. To describe one
occurrence, put `_annotations` beside its `children`. The leading underscore matters
because an element can have an attribute-value group called `annotations`.
The same spelling applies to a standalone element instance and to each occurrence
in a list, in full and compact YAML.

In the [Study record](../json-schema-spec/examples/study-instance.json),
the review applies to Ada Smith's entry. The reviewer link belongs on that
entry so that it stays with the right investigator when a second one is added.

```yaml
type: instance
name: "Study metadata"
id: "https://repo.metadatacenter.org/template-instances/6677"
isBasedOn: "https://repo.metadatacenter.org/templates/4353"
instanceType: "https://example.org/Study"
children:
  studyTitle:
    value: "A study of sleep"
  pi:
    - id: "https://example.org/people/1"
      _annotations:
        "https://example.org/reviewedBy":
          id: "https://example.org/people/4"
      children:
        fullName:
          value: "Ada Smith"
```

The JSON writer adds `"_annotations": "@nest"` to that occurrence's own
`@context`. Omit the block when the occurrence has no annotations.
