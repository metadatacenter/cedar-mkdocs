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

The sequence determines the form's display order, including static fields. Every nested
element has its own sequence.

## Reserved Child Keys

Certain child keys are reserved across the CEDAR model because they identify built-in
metadata or runtime-reserved object properties. No field or element may take:

- a key that begins with `@`;
- one of the reserved CEDAR metadata properties `schema:name`, `schema:description`,
  `schema:identifier`, `schema:isBasedOn`, `pav:createdOn`, `pav:createdBy`,
  `pav:lastUpdatedOn`, `pav:derivedFrom`, `oslc:modifiedBy`, `rdfs:label`, `skos:notation`,
  `skos:prefLabel`, `skos:altLabel`, or `_annotations`;
- `__proto__`, `constructor`, or `prototype`;
- a key beginning with `$` or containing a period (`.`).

Keys such as `type`, `name`, and `children` remain available to an ordinary field or element,
because an instance writes its values under `children`. An attribute-value field is written
beside `children`, so its key has [further reservations](field-types/attribute-value-field.md#reserved-keys).
The attribute names an instance author supplies for an attribute-value field are subject to
the first three reservations above (they may still begin with `$` or contain a period).

Avoid naming a child or attribute `xsd`, `rdfs`, `skos`, `schema`, `pav`, or `oslc`, which
belong to CEDAR's standard vocabulary prefixes. Choose a different key when binding a
property IRI of your own, including inside an element.

## Template Keys

Beyond the [core keys](core-structure.md) every artifact carries, a template can carry a
header and a footer, content shown above and below the form.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `header` | string | optional | Content shown above the form. |
| `footer` | string | optional | Content shown below the form. |

## Instance Type

A template can restrict which RDF classes its instances may state. Provide one absolute
IRI or a nonempty sequence of distinct absolute IRIs. An instance states its own
classes under [`instanceType`](instances-core.md#instance-types), and when present,
each stated class must be one of the classes permitted by the template.

```yaml
instanceType:
- "https://schema.org/Dataset"
- "https://schema.org/CreativeWork"
```
