# JSON Schema Specification

One of the main goals of the CEDAR project is to build an infrastructure for the creation and
storage of machine-readable *metadata templates*. Metadata templates provide detailed definitions
of the metadata that describes a particular data resource.

In CEDAR, the metadata template describes both the structure and the semantics of that metadata.
The CEDAR system uses metadata templates to create *metadata instances*, which describe specific
instances of data resources. Users typically generate these metadata instances to annotate their data.

This specification covers model `1.6.0` and the `1.7.0` representation of
[standalone value constraints](value-constraints.md#standalone-value-constraint-artifacts)
and [bound fields](value-constraints.md#bound-fields). The [YAML Specification](../yaml-spec/index.md)
describes the same model in YAML. Use the [YAML and JSON Schema Mapping](../yaml-mapping.md) to
compare field types, constraints, and instance values in the two formats.

## Template Model

We first developed a [template model](#references) to specify the key aspects of template
construction. This model represents the core structural characteristics of templates — the
common entities and compositional patterns that define a template. We then produced a concrete
representation of the template model, emphasizing the addition of semantic markup and constraints.

Our system aims to recursively compose templates from existing, more granular templates. In our
model, we term these sub-templates *template elements*. Template elements constitute the building
blocks of metadata templates. Template elements may contain one or more atomic pieces of
information, such as a text or date field, or may be recursively composed from other template
elements. *Template fields* are used to represent these atomic pieces of metadata. For example,
a template field could be used to indicate the date at which a measurement was made for a
particular scientific experiment.

Template elements are used to recursively combine template fields or template elements to create
more complex descriptions. For example, template fields “Phone” and “Email” could be contained
in a template element called “Contact Information”, which could itself be contained in a
template element called “Person”.

The template model also defines standalone *value constraints* — reusable, versioned rule
definitions that fields across templates can bind to — and *template instances* derived from
templates. A template effectively serves as a schema specification for metadata instances
conforming to that template.

## Concrete Representation

The template model requires a machine-interpretable representation for software systems to work
with the model programmatically. This representation must describe the structure of templates
and the instances generated from these templates. It must also describe and constrain the
various relationships between the entities in the model. Template representations must be
conveniently serializable so that they can be provided via
[REST APIs](../developer-guide/cedar-rest-apis/index.md) and persisted to storage media.

Two JSON-based technologies meet these goals.

* [JSON Schema](https://json-schema.org/draft-04/) describes and validates the structure of JSON
  data. Its directives, themselves represented as standard JSON elements, can be used to provide
  a structural description of any JSON document. CEDAR uses **Draft 4**.
* [JSON-LD](https://www.w3.org/TR/json-ld11/) provides a lightweight syntax to add semantic
  annotations to JSON documents. JSON-LD allows JSON documents and their contents to be made
  available as Linked Data, offering the potential for machine-interpretable RDF semantics.

Throughout this specification we use the term *artifact* to refer generically to templates,
elements, fields, value constraints, and template instances. We use the term *schema artifact*
for artifacts that define structure or value rules and *instance artifact* for the metadata
generated from templates.

## A Study Template and Its Instance

The examples follow a study with a title and one to four principal investigators. Each
investigator has a full name. Open the following JSON files for the complete artifacts.
The excerpts in the chapters show only the properties under discussion.

| Schema artifact | Where it appears in the [Study instance](examples/study-instance.json) |
| --- | --- |
| [Study template](examples/study.json) | The whole document. `schema:isBasedOn` identifies the template. |
| [Investigator element](examples/investigator.json) | Each object in the `pi` array describes one investigator. |
| [Full Name field](examples/full-name.json) | Each investigator's `fullName` holds a literal value. |

The template contains the element and field definitions inline. The separate files show how to
write the same definitions on their own. For example, the investigator requires a full name.
That requirement belongs to the field's placement in the element.

## Using This Specification

| To work with | See |
| --- | --- |
| Identifiers, names, timestamps, and versions | [Artifact Provenance and Versioning](provenance.md) |
| Field values, nested elements, arrays, and required keys | [Artifact Structure](structure.md) |
| Contexts, property IRIs, [annotations](semantics.md#annotations), and RDF | [Artifact Semantics](semantics.md) |
| Input types and the JSON each collects | [Field Types](field-types.md) |
| Defaults, choices, numbers, text, dates, durations, Booleans, and reusable value constraints | [Field Value Constraints](value-constraints.md) |
| Ontologies, classes, branches, value sets, versions, and operators | [Controlled Terms](controlled-terms.md) |
| Form layout, static content, and user-defined attributes | [User Interface Rendering](rendering.md) |

A Draft 4 validator can check an instance against its template. CEDAR also checks schema
artifacts against its own meta-schemas and applies model rules, including checks on defaults
and field values. See [CEDAR Artifact Validation Architecture](../developer-guide/cedar-artifact-validation-architecture.md)
for how these checks affect saving.

Every CEDAR artifact declares Draft 4 in its `$schema` property. Each later draft, up to the
current [Draft 2020-12](https://json-schema.org/draft/2020-12), gives every keyword CEDAR
artifacts use the same meaning. CEDAR artifacts use none of the keywords those drafts redefined,
such as `id`, the array form of `items`, and the boolean forms of `exclusiveMinimum` and
`exclusiveMaximum`. A move to any of these drafts would therefore change an artifact's `$schema`
URI and nothing else in it. One difference needs care. From Draft 2019-09 onward, `format` is an
annotation by default, so a validator must be configured to assert it. Without that setting, it
does not check the `uri` and `date-time` values that artifacts constrain.

## Glossary

| Term | Meaning |
| --- | --- |
| Metadata | Information describing the properties of data. |
| Metadata template | A composite set of elements and fields describing a kind of resource. |
| Template element | A reusable group of descriptors relating to a particular aspect of the data. Elements may be combined recursively. |
| Template field | A specification for an atomic piece of metadata or a static part of the form. |
| Value constraint | A standalone, versioned rule definition (`https://schema.metadatacenter.org/core/ValueConstraint`) that compatible fields can bind to at an exact published revision. |
| Template instance | Metadata recorded for a particular resource using a template. |
| Annotation | A fact about an artifact. Each annotation key must be a standalone absolute IRI accepted by CEDAR. Its value is text or an absolute IRI. |
| URI | Uniform Resource Identifier. JSON Schema uses the format name `uri`. |
| IRI | Internationalized Resource Identifier. CEDAR uses IRIs for artifacts, properties, classes, and other resources. |

## References

* O’Connor MJ, Martínez-Romero M, Egyedi AL, Willrett D, Graybeal J, Musen MA. *An open
  repository model for acquiring knowledge about scientific experiments*. EKAW 2016,
  LNCS 10024, pp. 762–777.
* The [CEDAR Artifact Library](../developer-guide/cedar-artifact-library.md) implements the
  representation in [JsonArtifactReader](https://github.com/metadatacenter/cedar-artifact-library/blob/develop/src/main/java/org/metadatacenter/artifacts/model/reader/JsonArtifactReader.java)
  and [JsonArtifactRenderer](https://github.com/metadatacenter/cedar-artifact-library/blob/develop/src/main/java/org/metadatacenter/artifacts/model/renderer/JsonArtifactRenderer.java).
  The [CEDAR Model Validation Library](https://github.com/metadatacenter/cedar-model-validation-library/tree/develop/src/main/resources)
  supplies the meta-schemas.
