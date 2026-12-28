# Elements: Core Structure

An element groups related fields and elements so that templates can reuse them.
This minimal address definition lists its members under `children`. Read it in
[compact mode](core-structure.md#model-version).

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

An element's `children` may hold elements and fields. Because an element can itself hold
elements, this allows nesting to any depth. An element may stand as its own definition or sit
inside a template or another element. Each child has a nonblank key unique within
this element. The [reserved child keys](templates-core.md#reserved-child-keys) apply
at every level. The sequence determines the order on the form.

An element can have `header` and `footer` strings above and below its contents.
Like a field it can carry a `prefLabel` and a list of `altLabels`. These belong to
the definition, independently of any label override in a parent.

## Instance Type

An element can limit which RDF classes its instances may state. Use one absolute
IRI or a nonempty sequence of distinct absolute IRIs. An instance states its own
classes under [`instanceType`](instances-core.md#instance-types). The
[JSON Schema restriction](../json-schema-spec/semantics.md#instance-types)
applies when those classes are present.

```yaml
instanceType:
- "https://schema.org/Dataset"
- "https://schema.org/CreativeWork"
```

## Element Configuration

Inside a parent, an element carries a `configuration` block. Its settings depend on where the
element sits, not on the element itself. They fall into a few groups.

### Repetition

A repeating element stands for a list of occurrences. `multiple` marks it as repeating, and
`minItems` and `maxItems` bound how many times it may occur. An absent `minItems` means zero,
as it does in JSON Schema. The CEDAR libraries write it for every repeating element.

| Key | Value | Meaning |
|-----|-------|---------|
| `multiple` | boolean | The element may occur more than once. |
| `minItems` | integer | Minimum number of occurrences. Absent means 0. |
| `maxItems` | integer | Maximum number of occurrences. Omit for no upper bound. |

### Property Binding

`propertyIri` sets the property the element maps to when its contents appear in an instance.
It is the predicate the element takes in the RDF reading of an instance; see
[Mapping to RDF](rdf-mapping.md).

| Key | Value | Meaning |
|-----|-------|---------|
| `propertyIri` | IRI | The property the element binds to in an instance. |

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
  configuration:
    multiple: true
    minItems: 0
    maxItems: 4
    overrideLabel: "Postal Address"
    overrideDescription: "The mailing address for this site"
  children:
  - key: "street"
    type: text-field
    name: "Street"
```
