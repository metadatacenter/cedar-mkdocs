# Field Types

Every field has an `inputType` field in `_ui` that indicates the type of user interface
element that can be used to display the field. The value schema and `_valueConstraints`
complete the definition. For a repeating child, read these properties under `items`.

## Literal Fields

| `_ui.inputType` | What the field collects | Shape in the instance |
| --- | --- | --- |
| `textfield` | A single line of free text | `{"@value": "Ada Smith"}` |
| `textarea` | Several lines of text | `{"@value": "First line\nSecond line"}` |
| `email` | An email address | `{"@value": "ada@example.org"}` |
| `phone-number` | A telephone number | `{"@value": "+1 650 555 0100"}` |
| `numeric` | A number of the declared datatype | `{"@value": "2.5", "@type": "xsd:decimal"}` |
| `duration` | An amount of time | `{"@value": "PT1H30M", "@type": "xsd:duration"}` |
| `temporal` | A date, time, or date and time | `{"@value": "2024-05-17", "@type": "xsd:date"}` |
| `boolean` | A true/false value | `{"@value": true, "@type": "xsd:boolean"}` |
| `radio` | One option from a set of labels | `{"@value": "France"}` |
| `checkbox` | Zero or more options | `[{"@value": "Germany"}, {"@value": "France"}]` |
| `list` | One option or multiple options | A single literal object or an array of literal objects |

Email and telephone fields use the same literal value schema as text. The input type
selects the corresponding format checks. For a list, `_valueConstraints.multipleChoice`
selects single or multiple choice. See [Field Value Constraints](value-constraints.md)
for the option lists, datatypes, and defaults.

## IRI Fields

| `_ui.inputType` | What the field collects |
| --- | --- |
| `textfield` with controlled-term constraints or an IRI value schema | A term selected from a controlled vocabulary |
| `link` | A link to a resource |
| `ext-ror` | A Research Organization Registry identifier |
| `ext-orcid` | An ORCID researcher identifier |
| `ext-doi` | A digital object identifier |
| `ext-rrid` | A Research Resource Identifier |
| `ext-pfas` | A PFAS identifier |
| `ext-pubmed` | A PubMed identifier |
| `ext-nih-grant-id` | An NIH grant identifier |

The seven external authority field types use the same JSON representation as a link.
The input type identifies the authority used to look up or verify the identifier.
For example, the following field supplies an organization IRI as a default.

```json
{
  "_ui": { "inputType": "ext-ror" },
  "_valueConstraints": {
    "requiredValue": false,
    "defaultValue": "https://ror.org/00f54p054"
  }
}
```

The corresponding instance value is an object.

```json
{ "@id": "https://ror.org/00f54p054" }
```

A syntactically valid IRI alone cannot establish that an authority recognizes an identifier.
A membership check requires the appropriate service.

### Two Uses of Textfield

To tell a text field from a controlled-term field, look at the value properties and
the [terminology sources](controlled-terms.md).

| | Free text | Controlled term |
| --- | --- | --- |
| `_ui.inputType` | `textfield` | `textfield` |
| The value schema declares | `properties.@value` | `properties.@id` |
| Typical constraint | `maxLength` | `ontologies`, `classes`, `branches`, or composed `values` / `exclude` on a [bound field](value-constraints.md#bound-fields) |
| Filled answer | `{"@value": "assay"}` | `{"@id": "http://purl.obolibrary.org/obo/OBI_0000070", "rdfs:label": "assay"}` |
| Empty answer | `{"@value": null}` | `{}` |

The Java reader recognizes a controlled-term field when any of the three grouped source arrays
(`ontologies`, `classes`, `branches`) is nonempty, when a bound snapshot carries composed `values`
or `exclude`, or when the value schema declares `@id` without `@value`. This last test preserves
the field's kind even if it has no sources yet.

## Attribute-Value and Static Fields

| `_ui.inputType` | Purpose | Representation |
| --- | --- | --- |
| `attribute-value` | Let the instance author name additional fields | Array of names plus a sibling property for each name |
| `page-break` | Start a new page | Static field |
| `section-break` | Start a section | Static field |
| `richtext` | Display formatted text | Static field with HTML in `_ui._content` |
| `image` | Display an image | Static field with the image IRI in `_ui._content` |
| `youtube` | Embed a video | Static field with the YouTube video ID in `_ui._content` |

These fields have no `_valueConstraints`. A static field has no instance value.
An attribute-value field changes what the enclosing schema allows. Both are described
in [User Interface Rendering](rendering.md).
