# Templates: Core Structure

A template describes one kind of record. It lists the fields and elements of that record
in order under `children`. This minimal definition uses
[compact mode](minimal-and-full.md#compact-mode).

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

## Child Property Bindings

The `key` locates a child within its parent. The `propertyIri` gives that
relationship a meaning outside the form. In full YAML, give each child
element and input field a [standalone absolute IRI](core-structure.md#standalone-absolute-iris) at `configuration.propertyIri`.
The rule applies at every depth, including inside a repeating element.

Two kinds of field are exceptions. A static field has no answer to bind, so it
cannot take a `propertyIri`. An attribute-value group may have its own mapping,
and each [named attribute](field-types/attribute-value-field.md#in-an-instance)
has a separate property.

In minimal YAML you can let the repository assign the child bindings.
Compact schema output omits them.

The [Study template](rdf-mapping.md#a-template-that-carries-semantics) shows
how each binding becomes a predicate in the resulting graph.

## Reserved Child Keys

Certain child keys are reserved across the CEDAR model because they identify built-in
metadata or runtime-reserved object properties. A reader refuses a field or element that takes:

- a key that begins with `@`;
- one of the reserved CEDAR metadata properties `schema:name`, `schema:description`,
  `schema:identifier`, `schema:isBasedOn`, `pav:createdOn`, `pav:createdBy`,
  `pav:lastUpdatedOn`, `pav:derivedFrom`, `oslc:modifiedBy`, `rdfs:label`, `skos:notation`,
  `skos:prefLabel`, `skos:altLabel`, or `_annotations`;
- `__proto__`, `constructor`, or `prototype`.

A key that begins with `$` or contains a period (`.`) is also reserved. A reader accepts a
template or element that has such a child, so that its author can see the key and change it. Validation
refuses the key, so CEDAR does not store the template or element until it is changed.

Keys such as `type`, `name`, and `children` remain available to every field and element,
because an instance writes its values under `children`.
The names an instance author gives to the attributes of an attribute-value field are subject to
the reservations a reader enforces and to
[further reservations](field-types/attribute-value-field.md#reserved-attribute-names) of their own.
Those names may begin with `$` or contain a period.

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

For example, this minimal template gives a form an application identifier,
sets its language and places instructions around its questions.

```yaml
type: template
language: "en"
name: "Study registration"
identifier: "REG-01"
header: "Enter the study title as it appears in the protocol."
footer: "Check the registration number before submitting."
children:
  - key: "title"
    type: text-field
    name: "Study title"
    prefLabel: "Title"
    altLabels:
      - "Study name"
  - key: "number"
    type: text-field
    name: "Registration number"
    configuration:
      recommended: true
      continuePreviousLine: true
```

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
