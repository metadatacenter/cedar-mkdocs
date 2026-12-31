# Datatypes

CEDAR uses XSD datatypes, written with the `xsd:` prefix, to type literal values in fields,
standalone value constraints, and instances. A field or value constraint must spell its datatype
exactly as the table does. A reader refuses any other capitalization, such as `XSD:int` or
`xsd:Int`, and it refuses the full IRI `http://www.w3.org/2001/XMLSchema#int`. In an instance, a
reader accepts the full IRI and a writer shortens it to the `xsd:` name.

| Token | Datatype |
|-------|----------|
| `xsd:string` | Character string (used on standalone text value constraints). |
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
