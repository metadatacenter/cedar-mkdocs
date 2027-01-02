# Datatypes

CEDAR uses XSD datatypes, written with the `xsd:` prefix, to type literal values in fields,
standalone value constraints, and instances. A field or value constraint spells its datatype
exactly as the table does. In an instance, a reader also accepts the datatype's full IRI, and a
writer shortens it to the `xsd:` name.

| Token | Datatype |
|-------|----------|
| `xsd:string` | Character string. |
| `xsd:boolean` | Native boolean (`true` or `false`). |
| `xsd:duration` | Elapsed amount of time (ISO 8601 / XSD duration). |
| `xsd:decimal` | Arbitrary-precision decimal number. |
| `xsd:int` | 32-bit integer. |
| `xsd:long` | 64-bit integer. |
| `xsd:short` | 16-bit integer. |
| `xsd:byte` | 8-bit integer. |
| `xsd:float` | Single-precision floating point. |
| `xsd:double` | Double-precision floating point. |
| `xsd:date` | Calendar date. |
| `xsd:time` | Time of day. |
| `xsd:dateTime` | Date and time. |
| `xsd:anyURI` | URI written as the literal value of a named attribute. |

No field type gives its answers the datatype `xsd:anyURI`. The author of an instance chooses the
datatype of each [named attribute](../field-types/attribute-value-field.md#in-an-instance), and can
use `xsd:anyURI` there to record a URI as text. A link or term identifies a resource with `id`.
Controlled-term rules use `datatype: iri`.

## The Datatype of an Inline Field

Six field types take a `datatype` when the field defines its own rules. Each allows the datatypes
shown here, and a reader refuses any other. The key can be omitted, in which case the field has its
default datatype.

| Field type | Permitted `datatype` | Default |
| --- | --- | --- |
| [`text-field`](../field-types/text-field.md) | `xsd:string` | `xsd:string` |
| [`numeric-field`](../field-types/numeric-field.md) | One of the seven numeric datatypes, from `xsd:decimal` to `xsd:double` | `xsd:decimal` |
| [`temporal-field`](../field-types/temporal-field.md) | `xsd:date`, `xsd:time` or `xsd:dateTime` | `xsd:dateTime` |
| [`duration-field`](../field-types/duration-field.md) | `xsd:duration` | `xsd:duration` |
| [`boolean-field`](../field-types/boolean-field.md) | `xsd:boolean` | `xsd:boolean` |
| [`controlled-term-field`](../field-types/controlled-term-field.md) | `iri` | `iri` |

Writers leave the datatype out of a `text-field` and state it on the other five. A
[bound field](../value-constraints.md#binding-a-field) has the datatype of its value constraint and
cannot state one. No other field type takes the key. A standalone value constraint always requires it.

A numeric, temporal, duration or Boolean answer must state the datatype of its field. The `xsd:string`
of a `text-field` describes the field and does not restrict its answers, so a text answer that states
another datatype is [still valid](../instances-core.md#validating-an-instance).
