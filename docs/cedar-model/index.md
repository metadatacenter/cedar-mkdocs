# CEDAR Model

The CEDAR model describes both the questions on a metadata form and the answers in a
completed record. A **template** defines the form. Each **field** collects one kind of
answer, and an **element** groups related fields so they can be reused or repeated
together. A **value constraint** sets rules for an answer, such as a range of numbers or
a choice of terms from a vocabulary. A field can define its own rules or refer to a
published value constraint that several fields share. Filling out the template
produces an **instance**.

Consider a survey of the night sky. Each record identifies a site and can include several
observations. An Observation element groups the time and the number of visible stars.
Repeating that element keeps each count with the time it was taken. When the observer
can see no stars, the count is zero. Leaving the field unanswered would leave the count
unknown.

## Following One Answer Through the Model

The designer gives the count field a key, `stars`, and a label, “Visible stars”. The key
connects the answer to its definition. A property identifier, `https://example.org/starCount`,
lets another survey use the same property even if its form has a different label or key.
The two forms can then contribute to a single query about star counts.

| Where to look | What the survey records |
| --- | --- |
| [YAML field definition](../yaml-spec/field-types/numeric-field.md) | The numeric field accepts integers (`datatype: xsd:int`) starting at zero (`minValue: 0`). The designer assigns the property identifier in `configuration.propertyIri`. |
| [JSON Schema definition](../json-schema-spec/semantics.md#property-mappings) | The element defines the answer under `properties.stars` and specifies how the instance must map `stars` to its property identifier. |
| [JSON-LD instance](../json-schema-spec/structure.md#literal-values) | The observation maps `stars` to that identifier in its own `@context` and records `{"@value": "0", "@type": "xsd:int"}`. |
| [RDF graph](rdf-serialization.md#one-observation) | A statement about the observation gives its star count as the integer zero. The lower bound stays in the field definition. |

## Choosing a Representation

The [model overview](../yaml-spec/cedar-model.md) describes how the parts fit together.
YAML and JSON can both express the definitions and the answers. JSON Schema describes
the structure of a record. JSON-LD gives its keys and values meanings that can be
shared across records as statements in the Resource Description Framework (RDF).

| Task | Guide |
| --- | --- |
| Write a template by hand or read an instance alongside it | [YAML Specification](../yaml-spec/index.md) covers the keys, field types, and full and compact forms. |
| Build a form or check the structure and values of a record | [JSON Schema Specification](../json-schema-spec/index.md) explains the schema and the JSON-LD it describes. |
| Convert a definition or an instance between YAML and JSON | [YAML and JSON Schema Mapping](../yaml-mapping.md) pairs the corresponding parts and explains when you need the template. |
| Combine records from different sources using shared identifiers | [RDF Serialization](rdf-serialization.md) follows answers into statements and explains what an export preserves. |

For a record you plan to edit, keep the original JSON-LD and the template identified by
`schema:isBasedOn`. Together they preserve details such as the order of observations,
unanswered questions, and the rules in effect when the survey was recorded.
