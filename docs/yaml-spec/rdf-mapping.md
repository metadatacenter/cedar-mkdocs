# Mapping to RDF

The CEDAR model was designed so that a filled-out instance can be read as a set of RDF
statements. An instance is not only a document to be stored and validated. It is also an
assertion about a thing, and that assertion can be expressed as a graph of
subject-predicate-object triples, ready to join other Linked Data.

Two keys carry the semantics that make this possible.

- **`instanceType`** on a template or element lists the permitted classes. On an instance
  or element occurrence it states the actual classes, each giving an `rdf:type` triple.
  A field can list the [classes of its answers](fields-core.md#answer-type) with the same key.
- **`propertyIri`** in a child's `configuration` supplies the predicate linking
  the parent to the answer or element. Each [named attribute](field-types/attribute-value-field.md#in-an-instance)
  supplies its own predicate. Static fields contribute no answers.

The instance supplies the rest. Its `id` is the subject. Each field value is an object: a
controlled term or link contributes its IRI, a plain or typed value contributes a literal. A
nested element contributes a linked resource with its own type and its own triples.

An [annotation](annotations.md) supplies its own predicate. Each annotation key
must be a [standalone absolute IRI](core-structure.md#standalone-absolute-iris). A text value (`value`)
becomes a literal, and an IRI value (`id`) becomes a link. The
[study example](../cedar-model/rdf-serialization.md#annotations-on-a-record)
shows both kinds of statement about a record.

Classes and properties are [standalone absolute IRIs](core-structure.md#standalone-absolute-iris) as well. The
mapping is only as useful as the terms chosen. They should be real, resolvable classes and
properties from shared vocabularies, whether general (such as `schema.org`) or domain-specific
(such as an OBO ontology), so the resulting graph joins other data that uses the same terms.

## A Template That Carries Semantics

The property and type bindings live in the template. This [full YAML](minimal-and-full.md) Study template
declares an `instanceType` for itself and its element, and a `propertyIri` for each child.

```yaml
type: template
name: "Study"
id: "https://repo.metadatacenter.org/templates/7b8977e"
status: draft
version: 0.0.1
modelVersion: 1.6.0
instanceType: "https://schema.org/MedicalStudy"
children:
  - key: "study-name"
    type: text-field
    name: "Study Name"
    modelVersion: 1.6.0
    configuration:
      propertyIri: "https://schema.org/name"
  - key: "condition"
    type: controlled-term-field
    name: "Condition"
    modelVersion: 1.6.0
    datatype: iri
    values:
      - type: branch
        termBaseIri: "http://purl.obolibrary.org/obo/DOID_4"
        termBaseLabel: "disease"
        vocabulary:
          acronym: "DOID"
          system: "bioportal"
          name: "Human Disease Ontology"
        termMaxDepth: 0
    configuration:
      propertyIri: "https://schema.org/healthCondition"
  - key: "contributor"
    type: element
    name: "Contributor"
    modelVersion: 1.6.0
    instanceType: "https://schema.org/Person"
    children:
      - key: "full-name"
        type: text-field
        name: "Full Name"
        modelVersion: 1.6.0
        configuration:
          propertyIri: "https://schema.org/name"
    configuration:
      propertyIri: "https://schema.org/contributor"
```

## An Instance

The instance records its classes and values. The template supplies the property
bindings for its declared children.

```yaml
type: instance
name: "SDY232"
id: "https://repo.metadatacenter.org/template-instances/1f9a2b3"
instanceType: "https://schema.org/MedicalStudy"
isBasedOn: "https://repo.metadatacenter.org/templates/7b8977e"
children:
  study-name:
    value: "Immune biomarkers study"
  condition:
    id: "http://purl.obolibrary.org/obo/DOID_2841"
    label: "asthma"
  contributor:
    instanceType: "https://schema.org/Person"
    children:
      full-name:
        value: "Ada Lovelace"
```

## The Resulting Graph

The following excerpt shows the classes and the answers to the template's questions.
The instance's `id` is the subject, each child's `propertyIri` is the predicate, and each
value is the object. The nested element becomes a linked resource typed by its own
`instanceType`.

```turtle
@prefix rdf:    <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix schema: <https://schema.org/> .
@prefix inst:   <https://repo.metadatacenter.org/template-instances/> .

inst:1f9a2b3
    rdf:type               schema:MedicalStudy ;
    schema:name            "Immune biomarkers study" ;
    schema:healthCondition <http://purl.obolibrary.org/obo/DOID_2841> ;
    schema:contributor [
        rdf:type     schema:Person ;
        schema:name  "Ada Lovelace"
    ] .
```

The condition's IRI lets a query find studies that use the same term. The complete
export also includes the term's label as a statement about that IRI, the record's
name, and the link to its template. The answer's
[vocabulary provenance](instances-core.md#vocabulary-provenance) stays in the instance document.
[RDF Serialization](../cedar-model/rdf-serialization.md) covers the complete RDF conversion
rules, including how template property mappings and annotations map to triples.
