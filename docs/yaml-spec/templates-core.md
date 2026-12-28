# Templates: Core Structure

A template describes one kind of record. It lists the fields and elements of that record
in order under `children`. This minimal definition uses
[compact mode](core-structure.md#model-version).

```yaml
type: template
name: "Study"
children:
- key: "study-name"
  type: text-field
  name: "Study Name"
- key: "address"
  type: element
  name: "Address"
```

Each entry in `children` is a field or element, told apart by its own `type`. Its `key` is
the identifier for the child. It must be nonblank and unique among the parent's children, and it is
what indexing, integrity checking, and instances all refer to. Its `name` is purely for
presentation. A value in an instance is bound to a
child by its `key`, never by its `name`.

The sequence determines the form's display order, including static fields. Its keys
become [`_ui.order`](../json-schema-spec/rendering.md#template-rendering-information)
in JSON. Every nested element has its own sequence.

## Reserved Child Keys

A child's `key` is also a property name in the JSON-LD form of the template's instances,
where it sits beside the properties CEDAR writes into every instance. A key that would collide
with one of those properties is reserved, whichever form an artifact is written in. No field
or element may take:

- a key that begins with `@`, which covers every JSON-LD keyword;
- one of the CEDAR instance properties `schema:name`, `schema:description`,
  `schema:identifier`, `schema:isBasedOn`, `pav:createdOn`, `pav:createdBy`,
  `pav:lastUpdatedOn`, `pav:derivedFrom`, `oslc:modifiedBy`, `rdfs:label`, `skos:notation`,
  `skos:prefLabel`, `skos:altLabel` or [`_annotations`](../json-schema-spec/semantics.md#annotations);
- `__proto__`, `constructor` or `prototype`, which a JavaScript object cannot hold as
  ordinary keys.

Keys such as `type`, `name` and `children` remain available to an ordinary field or element,
because an instance writes its value under `children`. An attribute-value field is written
differently, so its key has [further reservations](field-types/attribute-value-field.md#reserved-keys).
The attribute names an instance author supplies for an attribute-value field are subject to
the reservations listed here.

Choose child keys that also fit the [JSON form](../json-schema-spec/members.md#child-and-attribute-names).
A leading `$` or a period anywhere in a child key prevents saving the resulting schema.
This restriction applies to the group key of an attribute-value field, independently of
the names the person filling out the form supplies.

A child or attribute named `xsd`, `rdfs`, `skos`, `schema`, `pav` or `oslc`
shares its [standard namespace](../json-schema-spec/semantics.md#namespace-prefixes).
Use a different key to bind a property IRI of your own, even inside an element.

The reserved property `_annotations` holds facts about the instance. Each
[annotation key](annotations.md) inside it must be a standalone absolute IRI
accepted by CEDAR.

## Template Keys

Beyond the [core keys](core-structure.md) every artifact carries, a template can carry a
header and a footer, content shown above and below the form.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `header` | string | optional | Content shown above the form. |
| `footer` | string | optional | Content shown below the form. |

## Instance Type

A template can limit which RDF classes its instances may state. Use one absolute
IRI or a nonempty sequence of distinct absolute IRIs. An instance states its own
classes under [`instanceType`](instances-core.md#instance-types). The
[JSON Schema restriction](../json-schema-spec/semantics.md#instance-types)
applies when those classes are present.

```yaml
instanceType:
- "https://schema.org/Dataset"
- "https://schema.org/CreativeWork"
```
