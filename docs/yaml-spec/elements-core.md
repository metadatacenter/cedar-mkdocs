# Elements: Core Structure

An element groups related fields and elements so that templates can reuse them.
This minimal address definition lists its members under `children`. Read it in
[compact mode](minimal-and-full.md#compact-mode).

```yaml
type: element
name: "Address"
children:
  - key: "street"
    type: text-field
    name: "Street"
  - key: "country"
    type: element
    name: "Country"
    children:
      - key: "country-name"
        type: text-field
        name: "Country Name"
```

An element's `children` may hold elements and fields. Each nested element follows the same rules as its parent. An element may stand as its own definition or sit
inside a template or another element. Each child has a nonblank key unique within
this element. The [reserved child keys](templates-core.md#reserved-child-keys) apply
at every level. The sequence determines the order on the form.

An element can have `header` and `footer` strings above and below its contents.
Like a field it can carry a `prefLabel` and a list of `altLabels`. These belong to
the definition, independently of any label override in a parent; writers emit
`prefLabel` and `altLabels` before provenance, matching fields and value constraints.

## Instance Type

An element can restrict which RDF classes its instances may state. Provide one absolute
IRI or a nonempty sequence of distinct absolute IRIs. An element occurrence states its own
classes under [`instanceType`](instances-core.md#instance-types), and when present,
each stated class must be one of the classes permitted by the element definition.

```yaml
instanceType:
  - "https://schema.org/Dataset"
  - "https://schema.org/CreativeWork"
```

## Element Configuration

Use `configuration` to set how an element appears in a particular parent.
A standalone element omits this block. In a minimal schema you can also
omit it when the parent uses the defaults.

### Repetition

A repeating element stands for a list of occurrences. `multiple` marks it as repeating, and
`minItems` and `maxItems` bound how many times it may occur. An absent `minItems` means zero.
Writers omit `minItems` when it is zero and omit an unbounded `maxItems`. Both bounds must be
nonnegative integers. A positive maximum must be at least the minimum.
Readers treat `maxItems: 0` as unbounded. Omit both bounds on a single element.

| Key | Value | Meaning |
|-----|-------|---------|
| `multiple` | boolean | The element may occur more than once. |
| `minItems` | integer | Minimum number of occurrences. Absent means 0. |
| `maxItems` | integer | Maximum number of occurrences. Omit for no upper bound. |

### Property Binding

A nested element requires `configuration.propertyIri` in
[full YAML](templates-core.md#child-property-bindings). It supplies the
predicate that links the parent to each occurrence in [RDF](rdf-mapping.md).
A standalone element has no parent and carries no `configuration` of its own.

| Key | Value | Meaning |
|-----|-------|---------|
| `propertyIri` | [standalone absolute IRI](core-structure.md#standalone-absolute-iris) | The property the element binds to in an instance. |

### Presentation

`overrideLabel` and `overrideDescription` replace the element's own `name` and description
for this placement, without changing the element itself.

| Key | Value | Meaning |
|-----|-------|---------|
| `overrideLabel` | string | A display label for this element in this parent, replacing its `name`. |
| `overrideDescription` | string | A display description for this element in this parent. |

```yaml
- key: "address"
  type: element
  name: "Address"
  children:
    - key: "street"
      type: text-field
      name: "Street"
  configuration:
    overrideLabel: "Postal Address"
    overrideDescription: "The mailing address for this site"
    multiple: true
    maxItems: 4
```
