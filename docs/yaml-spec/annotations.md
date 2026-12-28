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

An annotation may appear on a template, element, field, standalone
[value constraint](value-constraints.md), or template instance. In the
[JSON representation](../json-schema-spec/semantics.md#annotations), the same
property IRIs appear under `_annotations` with `@value` or `@id`. Each object
carrying annotations maps `_annotations` to `@nest` in its own `@context` so that
they become [statements about that object](../cedar-model/rdf-serialization.md#annotations-on-a-record).
