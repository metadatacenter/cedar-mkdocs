# RDF Serialization

The Resource Description Framework (RDF) provides a common representation for
metadata recorded with different CEDAR templates. A template instance and each
occurrence of a nested element are resources in the RDF graph. A field relates
its containing resource to a literal, such as the title of a study, or to another
resource, such as a term in a controlled vocabulary.

CEDAR stores the instance as a JSON-LD document. Its context maps field and
element keys to property IRIs (Internationalized Resource Identifiers). When
templates use the same IRI for a property, a single query can retrieve its
values across instances even if the templates use different keys and labels.
CEDAR can [export the graph](#exporting-an-instance) in Turtle or N-Quads.

<a id="the-complete-template-instance"></a>

## The Instance Graph

The [Study template](../json-schema-spec/examples/study.json) defines a title field
and a repeating Investigator element. Its [JSON-LD instance](../json-schema-spec/examples/study-instance.json)
records the title *A study of sleep* and identifies one principal investigator.
The complete graph of this instance has seven triples, shown here in Turtle.

```turtle
@prefix dct:    <http://purl.org/dc/terms/> .
@prefix schema: <http://schema.org/> .
@prefix ex:     <https://example.org/> .

<https://repo.metadatacenter.org/template-instances/6677>
    a ex:Study ;
    schema:isBasedOn <https://repo.metadatacenter.org/templates/4353> ;
    schema:name "Study metadata" ;
    schema:description "" ;
    dct:title "A study of sleep" ;
    ex:hasPI <https://example.org/people/1> .

<https://example.org/people/1> <https://schema.org/name> "Ada Smith" .
```

The instance is the subject of six triples. The record name (`schema:name`) and
the study title (`dct:title`) are distinct properties of that subject. The
predicate `ex:hasPI` links the instance to the investigator. The investigator's
IRI is both the object of that relationship and the subject of the statement
giving the investigator's name.

The [Study instance](../json-schema-spec/semantics.md#a-complete-template-instance)
uses `http://schema.org/name` for the record name and `https://schema.org/name`
for the investigator's name. The two IRIs differ only in their scheme, but they
identify distinct RDF properties.

<a id="where-the-mappings-come-from"></a>

### Property Mappings

The property IRI of a field or element depends on its placement in a template
or parent element. The [YAML representation](../yaml-spec/rdf-mapping.md) records
the assignment in `configuration.propertyIri`. In
[JSON Schema](../json-schema-spec/semantics.md#schema-and-instance-contexts),
the context of the template itself and the context it specifies for its instances
serve different purposes.

| Location | Role in the Study example |
| --- | --- |
| Template `@context` | Interprets metadata about the template, including its own name. |
| Template `properties.@context` | The single entry in `properties.studyTitle.enum` fixes the property IRI at `http://purl.org/dc/terms/title`. |
| Instance `@context` | Supplies the property IRI for `studyTitle` and the relationship `ex:hasPI` for `pi`. |
| Investigator `@context` | Supplies the property IRI for `fullName` within that occurrence. |

The converter reads the mappings directly from the instance, without resolving
the `schema:isBasedOn` link or deriving predicates from field labels. The template
can restrict the classes an instance may declare. Only the classes declared on
the instance yield `rdf:type` statements, abbreviated as `a` in Turtle. The
template's own class, default values, and validation rules remain part of the
definition.

The following SPARQL query retrieves the study title and the name of each principal
investigator. It also applies to records from other templates that use these property
IRIs for the same relationships.

```sparql
PREFIX dct: <http://purl.org/dc/terms/>
PREFIX ex:  <https://example.org/>

SELECT ?study ?title ?investigatorName
WHERE {
  ?study dct:title ?title ;
         ex:hasPI ?investigator .
  ?investigator <https://schema.org/name> ?investigatorName .
}
```

<a id="one-observation"></a>
<a id="expanding-the-names"></a>

### JSON-LD Expansion

JSON-LD expansion resolves property names, classes, and datatypes against the
context in scope. The following [standalone element instance](../json-schema-spec/structure.md#standalone-element-instances)
records enrollment at a study site. On the element, `@type` identifies the class
of the site. On the field value, it identifies the datatype of the count.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "enrolled": "https://example.org/participantCount"
  },
  "@id": "https://example.org/site17",
  "@type": "https://example.org/StudySite",
  "enrolled": {"@value": "42", "@type": "xsd:int"}
}
```

In expanded JSON-LD, the property IRI replaces the key `enrolled` and the
datatype IRI replaces `xsd:int`. Each property's values appear in an array.

```json
[
  {
    "@id": "https://example.org/site17",
    "@type": ["https://example.org/StudySite"],
    "https://example.org/participantCount": [
      {"@value": "42", "@type": "http://www.w3.org/2001/XMLSchema#int"}
    ]
  }
]
```

The N-Quads serialization contains one statement for the class and one for the
count. The datatype is part of the literal. A context and an identifier alone
would produce an empty graph.

```text
<https://example.org/site17> <http://www.w3.org/1999/02/22-rdf-syntax-ns#type> <https://example.org/StudySite> .
<https://example.org/site17> <https://example.org/participantCount> "42"^^<http://www.w3.org/2001/XMLSchema#int> .
```

Turtle expresses the same graph using namespace prefixes.

```turtle
@prefix ex:  <https://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:site17 a ex:StudySite ;
    ex:participantCount "42"^^xsd:int .
```

Before expansion, CEDAR prepares a copy of the instance. It removes empty field
placeholders, attribute name lists, and vocabulary provenance on field values.
It also protects mapped keys that a JSON-LD processor could interpret as IRIs.
For these reasons, expanding the original document directly with a general
JSON-LD processor can produce a different graph.

<a id="literal-answers"></a>

## Literal Values

A [literal field](../json-schema-spec/structure.md#literal-values) supplies the object
of a triple through `@value`. Text fields, text areas, email addresses, and telephone
numbers contribute strings. Radio buttons and single-select lists contribute the
selected label. Checkboxes and multi-select lists contribute a literal for each
distinct selection.

### Values and Empty Fields

An explicit zero and an unreported count have different representations in RDF.
The following site reports zero participants and no active recruitment. Its
target enrollment is unspecified.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "recruiting": "https://example.org/recruiting",
    "enrolled": "https://example.org/participantCount",
    "target": "https://example.org/targetEnrollment",
    "note": "https://example.org/note"
  },
  "@id": "https://example.org/site18",
  "recruiting": {"@value": false, "@type": "xsd:boolean"},
  "enrolled": {"@value": "0", "@type": "xsd:int"},
  "target": {"@value": null, "@type": "xsd:int"},
  "note": {"@value": ""}
}
```

```turtle
@prefix ex:  <https://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:site18 ex:recruiting "false"^^xsd:boolean ;
    ex:participantCount "0"^^xsd:int ;
    ex:note "" .
```

The Boolean `false`, the integer zero, and the empty string are all values. The
graph contains no statement about target enrollment. Whether a template requires
a target or permits an empty note is a separate [validation](../developer-guide/cedar-artifact-validation-architecture.md)
question.

| Instance representation | Effect on the graph |
| --- | --- |
| `{"@value": null}` | No triple, even if the placeholder retains a datatype or language. Typed fields retain their required `@type`. |
| `{}` | An empty IRI field contributes no link. CEDAR removes the placeholder before expansion to avoid creating a blank node. |
| `[]` | A repeated field or element with no occurrences contributes no triples. |
| An array containing placeholders | Only populated values contribute triples. |
| An absent key | No triple, even when the [instance schema](../json-schema-spec/structure.md#representing-templates) requires the key. |

Static fields supply presentation content and have no instance value. An
[element occurrence](#elements-and-repeated-values) has its own context and
can be the object of a link even when all its fields are empty.

### Datatypes and Languages

CEDAR represents numeric, temporal, and duration values as strings with an XML
Schema datatype. The string supplies the *lexical form* of the RDF literal.
Boolean fields use native JSON Booleans with `xsd:boolean`.

| JSON-LD value | RDF literal in Turtle |
| --- | --- |
| `{"@value": "003", "@type": "xsd:int"}` | `"003"^^xsd:int` |
| `{"@value": "1.20", "@type": "xsd:decimal"}` | `"1.20"^^xsd:decimal` |
| `{"@value": "120", "@type": "xsd:double"}` | `"120"^^xsd:double` |
| `{"@value": "2026-10-12", "@type": "xsd:date"}` | `"2026-10-12"^^xsd:date` |
| `{"@value": "09:00:00-07:00", "@type": "xsd:time"}` | `"09:00:00-07:00"^^xsd:time` |
| `{"@value": "2026-10-12T09:30:00Z", "@type": "xsd:dateTime"}` | `"2026-10-12T09:30:00Z"^^xsd:dateTime` |
| `{"@value": "PT30M", "@type": "xsd:duration"}` | `"PT30M"^^xsd:duration` |
| `{"@value": "Étude du sommeil", "@language": "fr"}` | `"Étude du sommeil"@fr` |

Conversion preserves the recorded precision and time zone offset. A unit specified
in the field definition contributes no additional statement. The
[datatype reference](../yaml-spec/appendices/datatypes.md) lists the supported types,
and [temporal constraints](../json-schema-spec/value-constraints.md#temporal-values)
determine the precision of a recorded date or time.

A plain string has datatype `xsd:string`. A language tag forms part of the
literal, so `"Étude"@fr` and `"Étude"` are distinct RDF terms. Language tags are
case-insensitive and may appear in lowercase in the output. A language-tagged
string carries `@language` without an explicit `@type`. Escaping quotation marks or
line breaks in the serialization preserves the original text.

<a id="links-identifiers-and-controlled-terms"></a>

## IRI Values and Controlled Terms

A field value containing `@id` relates the subject to another resource. This
representation applies to links, controlled terms, and
[external authority identifiers](../json-schema-spec/field-types.md#iri-fields)
such as ORCID and ROR identifiers. The converter uses the IRI directly, without
contacting the authority. A URL supplied as a text field's `@value` remains a
literal.

<a id="a-term-and-its-labels"></a>

### Term Labels and Codes

The following study record identifies the condition under investigation by its
Disease Ontology IRI. It also links to two documents through a repeating field.
The example isolates these properties from the rest of the record.

```json
{
  "@context": {
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "condition": "https://schema.org/healthCondition",
    "documents": "http://purl.org/dc/terms/references"
  },
  "@id": "https://example.org/study24",
  "condition": {
    "@id": "http://purl.obolibrary.org/obo/DOID_9351",
    "rdfs:label": "diabetes mellitus",
    "skos:notation": "DOID:9351",
    "sourceSystem": "bioportal",
    "sourceIri": "http://purl.obolibrary.org/obo/doid",
    "version": {
      "id": "63ef56df1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5",
      "effectiveDate": "2026-07-01"
    }
  },
  "documents": [
    {"@id": "https://example.org/protocol24"},
    {"@id": "https://example.org/analysisPlan24"}
  ]
}
```

```turtle
@prefix ex:   <https://example.org/> .
@prefix obo:  <http://purl.obolibrary.org/obo/> .
@prefix dct:  <http://purl.org/dc/terms/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .

ex:study24 <https://schema.org/healthCondition> obo:DOID_9351 ;
    dct:references ex:protocol24, ex:analysisPlan24 .

obo:DOID_9351 rdfs:label "diabetes mellitus" ;
    skos:notation "DOID:9351" .
```

The study is the subject of the relationship to the condition. The term itself
is the subject of the label and notation statements. A class specified by `@type`
on an IRI value also describes the linked resource. When multiple studies reference
the same term, their graphs share that resource even if their display labels differ.

A preferred label, when present, adds a `skos:prefLabel` statement about the term.
The generated [IRI field schema](../json-schema-spec/structure.md#iri-values)
omits this property, so its use depends on the stored schema.

### Vocabulary Provenance

A CEDAR instance can retain the authority (`sourceSystem`), vocabulary IRI
(`sourceIri`), and release (`version`) associated with a selection. The release
object contains a snapshot `id` and may also specify `effectiveDate` and
`declaredVersion`. These properties document the selection in the instance.
They contribute no statements about the term in the exported graph.

The converter recognizes [vocabulary provenance](../yaml-spec/instances-core.md#vocabulary-provenance)
on a value with a string `@id` and no `@context` or `@value` of its own. If the
field definition is available, the converter also checks that the field accepts an
IRI. This applies to each value of a repeating field. Literal values cannot carry
vocabulary provenance.

A study can have a separate field named `version`. Its mapping still applies to
the study, while the release object inside `condition` remains local to the
selection. In general JSON-LD, a mapped string such as `"version": "2"` is ordinary
data because a CEDAR vocabulary version is an object.

## Elements and Repeated Values

Each occurrence of an element has its own subject. The parent supplies the
predicate linking it to that subject, and the element's context supplies the
predicates for its children. This rule applies at every level of nesting.
A standalone element has no parent link and requires no `schema:isBasedOn`.

<a id="a-local-context-for-each-observation"></a>

### Local Contexts

The following study has two sites. The key `name` denotes the study title in the
outer context and the site name in each element. Each site inherits the `xsd`
prefix from the study. A local definition in one occurrence has no effect on
its siblings.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "name": "http://purl.org/dc/terms/title",
    "sites": "https://example.org/hasSite"
  },
  "@id": "https://example.org/study24",
  "name": {"@value": "Multicenter cohort study"},
  "sites": [
    {
      "@context": {
        "name": "https://schema.org/name",
        "enrolled": "https://example.org/participantCount"
      },
      "@id": "https://example.org/site17",
      "@type": "https://example.org/StudySite",
      "name": {"@value": "North Campus"},
      "enrolled": {"@value": "42", "@type": "xsd:int"}
    },
    {
      "@context": {
        "name": "https://schema.org/name",
        "enrolled": "https://example.org/participantCount"
      },
      "@id": "https://example.org/site18",
      "@type": "https://example.org/StudySite",
      "name": {"@value": "South Campus"},
      "enrolled": {"@value": "0", "@type": "xsd:int"}
    }
  ]
}
```

```turtle
@prefix ex:  <https://example.org/> .
@prefix dct: <http://purl.org/dc/terms/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:study24 dct:title "Multicenter cohort study" ;
    ex:hasSite ex:site17, ex:site18 .

ex:site17 a ex:StudySite ;
    <https://schema.org/name> "North Campus" ;
    ex:participantCount "42"^^xsd:int .

ex:site18 a ex:StudySite ;
    <https://schema.org/name> "South Campus" ;
    ex:participantCount "0"^^xsd:int .
```

The two occurrences preserve the association between each site and its enrollment.
If both had the same `@id`, the graph would associate both names and both counts with
a single resource. It would no longer establish which site enrolled 42 participants.

### Unnamed Occurrences and Order

An instance or element with `"@id": null` becomes a blank node. Blank node labels
are local to the serialization and may change on each export. The following
example illustrates the difference between repeated field values and repeated
elements with identical content.

```json
{
  "@context": {
    "keywords": "https://example.org/keyword",
    "sites": "https://example.org/hasSite"
  },
  "@id": null,
  "keywords": [
    {"@value": "cohort"},
    {"@value": null},
    {"@value": "multicenter"},
    {"@value": "cohort"}
  ],
  "sites": [
    {
      "@context": {"country": "https://example.org/country"},
      "@id": null,
      "country": {"@value": "Canada"}
    },
    {
      "@context": {"country": "https://example.org/country"},
      "@id": null,
      "country": {"@value": "Canada"}
    }
  ]
}
```

```turtle
@prefix ex: <https://example.org/> .

_:study ex:keyword "cohort", "multicenter" ;
    ex:hasSite _:a, _:b .
_:a ex:country "Canada" .
_:b ex:country "Canada" .
```

An RDF graph is a set of triples. The two occurrences of `"cohort"` produce one
distinct triple. The two sites remain distinct because each has its own blank
node. Ordinary arrays carry no ordering into the graph. Applications that depend
on sequence can record a position or timestamp on each element.

An element containing only an identifier still receives the parent link.
An occurrence with `{"@context": {}, "@id": null}` receives a link to a blank
node. The converter also accepts an omitted identifier, although the
[CEDAR element schema](../json-schema-spec/structure.md#representing-template-elements)
requires the `@id` key.

<a id="attributes-and-unusual-field-names"></a>

## Attribute-Value Fields

An [attribute-value field](../json-schema-spec/rendering.md#attribute-value-fields)
allows an instance to specify additional properties at the root or within an
element. The field lists the attribute names in display order. Each attribute
has its own value and property mapping on the same object.

In this study, the instrument type is a predefined field. The instrument model
and firmware version are additional attributes of the instrument.

```json
{
  "@context": {"instrument": "https://example.org/usesInstrument"},
  "@id": "https://example.org/study24",
  "instrument": {
    "@context": {
      "type": "https://example.org/instrumentType",
      "Manufacturer/model": "https://example.org/model",
      "Version: firmware": "https://example.org/firmwareVersion"
    },
    "@id": "https://example.org/instrument3",
    "type": {"@value": "Spectrometer"},
    "attributes": ["Manufacturer/model", "Version: firmware"],
    "Manufacturer/model": {"@value": "Acme S200"},
    "Version: firmware": {"@value": "4.2"}
  }
}
```

```turtle
@prefix ex: <https://example.org/> .

ex:study24 ex:usesInstrument ex:instrument3 .
ex:instrument3 ex:instrumentType "Spectrometer" ;
    ex:model "Acme S200" ;
    ex:firmwareVersion "4.2" .
```

The graph contains the attribute values, with no intermediate resource for
`attributes`. Their grouping and display order remain in the instance. Each
attribute follows the literal rules, including an optional datatype or a null
`@value`. Each populated attribute requires a property IRI. If the repository
assigns the IRI on save, the returned instance contains the mapping.

The converter recognizes an unmapped group when every entry in a nonempty
array names another property of the same object. If the group itself has a
property mapping or the context declares a default vocabulary (`@vocab`), the
converter needs the template to distinguish an `attribute-value` field from an
ordinary array of strings. Without the template it treats the mapped strings
as data.

### Field Keys and IRIs

The key `type` denotes an ordinary property. The JSON-LD keyword `@type` declares
a class or datatype. For a mapped key containing a colon or slash, CEDAR uses
a temporary, unique name during expansion so that the assigned predicate takes
precedence over any resemblance to an IRI. Declared prefixes still apply to
names such as `schema:name`.

The converter can process mapped keys such as `constructor` in supplied JSON.
CEDAR reserves `__proto__`, `constructor`, `prototype`, metadata keys, and names
beginning with `@` when [defining children](../yaml-spec/templates-core.md#reserved-child-keys)
or adding attributes.

## Provenance and Annotations

The instance graph includes the record's provenance and any annotations made
on the record or its elements. Annotations on the underlying definitions form
a separate graph.

<a id="record-provenance-and-types"></a>

### Instance Types and History

A template instance identifies its template through `schema:isBasedOn`. It can
also state one or more classes and identify the record from which it was derived.
The following excerpt from a study record includes its creation and modification
history and two annotations. The graph shows all statements in the excerpt.

```json
{
  "@context": {
    "schema": "http://schema.org/",
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "pav": "http://purl.org/pav/",
    "oslc": "http://open-services.net/ns/core#",
    "schema:isBasedOn": {"@type": "@id"},
    "pav:derivedFrom": {"@type": "@id"},
    "pav:createdBy": {"@type": "@id"},
    "pav:createdOn": {"@type": "xsd:dateTime"},
    "pav:lastUpdatedOn": {"@type": "xsd:dateTime"},
    "oslc:modifiedBy": {"@type": "@id"},
    "_annotations": "@nest"
  },
  "@id": "https://example.org/study24",
  "@type": ["https://example.org/Study", "https://example.org/CohortStudy"],
  "schema:isBasedOn": "https://example.org/studyTemplate",
  "pav:derivedFrom": "https://example.org/study23",
  "pav:createdBy": "https://example.org/curator1",
  "pav:createdOn": "2026-10-13T03:00:00Z",
  "pav:lastUpdatedOn": "2026-10-13T04:00:00Z",
  "oslc:modifiedBy": "https://example.org/curator2",
  "_annotations": {
    "https://example.org/protocolId": {"@value": "0904"},
    "https://example.org/organization": {"@id": "https://example.org/org/7"}
  }
}
```

```turtle
@prefix ex:     <https://example.org/> .
@prefix schema: <http://schema.org/> .
@prefix xsd:    <http://www.w3.org/2001/XMLSchema#> .
@prefix pav:    <http://purl.org/pav/> .
@prefix oslc:   <http://open-services.net/ns/core#> .

ex:study24 a ex:Study, ex:CohortStudy ;
    schema:isBasedOn ex:studyTemplate ;
    pav:derivedFrom ex:study23 ;
    pav:createdBy ex:curator1 ;
    pav:createdOn "2026-10-13T03:00:00Z"^^xsd:dateTime ;
    pav:lastUpdatedOn "2026-10-13T04:00:00Z"^^xsd:dateTime ;
    oslc:modifiedBy ex:curator2 ;
    ex:protocolId "0904" ;
    ex:organization <https://example.org/org/7> .
```

An instance or element can declare a single class IRI or a nonempty array of
distinct class IRIs, corresponding to [`instanceType` in YAML](../yaml-spec/instances-core.md#instance-types).
Each class produces its own `rdf:type` triple.

The context assigns `{"@type": "@id"}` to the template reference, source record,
creator, and last editor. Their string values therefore become IRIs. The two
timestamps become typed literals. The repository populates the four
[creation and modification properties](../json-schema-spec/provenance.md#creation-and-modification)
on save. A null value for any of these properties contributes no triple, as in
the [Study instance](#the-instance-graph).

### Annotations on a Record

An [annotation](../json-schema-spec/semantics.md#annotations) states a property
of the resource that carries it. In the example, the protocol identifier is the
string `"0904"`, preserving the leading zero. The organization is a resource
identified by `https://example.org/org/7`. The [YAML representation](../yaml-spec/annotations.md)
uses the same two property IRIs.

Each annotation key must be a [standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris), independent
of any prefixes declared in the context. Its value is a single object containing
either a string `@value` or an absolute IRI in `@id`.

Every object with annotations declares `"_annotations": "@nest"` in its own
`@context`. This mapping places the annotation triples directly on the subject.
An empty `_annotations` object contributes no statements and requires no mapping.

### Annotations on Definitions

Annotations on a template, element, field, static field, or reusable value
constraint describe the definition itself. They remain separate from the instance
graph. The `schemaAnnotationGraph(schema)` function in the Java and TypeScript
converters collects them in a JSON-LD document for conversion with `toNQuads`
or `toTurtle`.

In this schema excerpt, the template and the definition of its repeating Site
element each have an annotation. The element definition occurs under `items`.

```json
{
  "@id": "https://example.org/studyTemplate",
  "@context": {"_annotations": "@nest"},
  "_annotations": {
    "https://example.org/status": {"@value": "Reviewed"}
  },
  "properties": {
    "_annotations": {"type": "object"},
    "sites": {
      "type": "array",
      "items": {
        "@id": "https://example.org/siteDefinition",
        "@context": {"_annotations": "@nest"},
        "_annotations": {
          "https://example.org/standard": {
            "@id": "https://example.org/siteStandard"
          }
        }
      }
    }
  }
}
```

```turtle
@prefix ex: <https://example.org/> .

ex:studyTemplate ex:status "Reviewed" .
ex:siteDefinition ex:standard ex:siteStandard .
```

The function copies each annotated definition's identifier, local `@nest` mapping,
and annotations into an `@graph`. An unidentified definition becomes a blank node.
A default language in the schema context has no effect on these strings.

The JSON Schema declarations under `properties` and `items` introduce no links
between definitions. In particular, `properties._annotations` constrains the
annotations an instance can carry. It contributes no statement to either graph.
A schema without annotations yields an empty graph.

## Exporting an Instance

The [Workspace](../user-guide/viewing-resource-information.md#viewing-a-resource-as-raw-json)
provides N-Quads through the **Download** menu of a saved instance. The
[Metadata Editor](../user-guide/filling-out-metadata.md#downloading-an-instance)
offers both Turtle and N-Quads for the current instance. Applications embedding
the CEDAR Embeddable Editor (CEE) can enable the [download menu](../cedar-embeddable-editor/configuration.md#display-options)
with `showDownloadMenu`. The editor uses the template when available. A template
preview alone has no instance to export.

| Format | File | Media type | Representation |
| --- | --- | --- | --- |
| Turtle | `.ttl` | `text/turtle` | One graph, with optional namespace prefixes and grouping by subject and predicate. |
| N-Quads | `.nq` | `application/n-quads` | One statement per line, with an optional fourth term naming the graph. |

CEDAR instances use the default graph. The two serializations express the same
triples, allowing for different blank node labels. Statement order, whitespace,
prefixes, and duplicate lines have no bearing on graph equivalence.

### REST API

The [resource service](../developer-guide/cedar-rest-apis/authentication.md)
provides N-Quads for saved instances and for JSON-LD documents submitted for
conversion. For a saved instance, the authenticated account must have read
access and `{id}` must be the URL-encoded instance IRI or its UUID.

| Request | Result |
| --- | --- |
| `GET /template-instances/{id}?format=rdf-nquad` | The stored instance as N-Quads. |
| `GET /template-instances/{id}/download?format=rdf-nquad` | The same representation as a file attachment. |
| `POST /artifact-conversions?format=rdf-nquad` | The graph of the supplied JSON-LD object, without saving the instance. |

On either GET request, the `Accept: application/n-quads` header selects N-Quads
when the `format` parameter is absent. An explicit `format` takes precedence.
The following POST request converts a local copy of the
[Study instance](../json-schema-spec/examples/study-instance.json).

```bash
curl --fail-with-body "$CEDAR_API/artifact-conversions?format=rdf-nquad" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  --data-binary @study-instance.json
```

The response represents the [seven triples](#the-instance-graph)
shown in Turtle. The request takes one JSON object, with no separate template.
If the context maps the **group key** of an attribute-value field, use the
[template-aware conversion](#conversion-in-code) instead. Without the template a
converter can interpret the list of attribute names as ordinary strings and emit
extra triples. The individual attributes still need their own property IRIs.
When retrieving the source of a saved instance, `format=jsonld` retains the
context and identifiers required for expansion. Simplified `format=json` omits
them. For YAML input, [reconstruct the JSON-LD](../yaml-mapping.md#round-tripping-between-formats)
with the matching template and restore any user-defined attribute mappings.
Schema artifacts have no RDF download. Their [annotations](#annotations-on-definitions)
can be extracted separately.

### Conversion in Code

The Java model validation library provides `org.metadatacenter.model.rdf.RdfConverter`.
Its static methods `toNQuads(instance)` and `toTurtle(instance)` accept a Jackson
`JsonNode` and return a string. The server calls the single-argument N-Quads
method from `JsonLdDocument.asRdf()`. A direct call to `RdfConverter` reports invalid
input with `IllegalArgumentException`. The server wrapper reports
`RdfConversionException`.

The editor's TypeScript functions have the same names and return promises that
resolve to the serialized text. Both implementations accept an optional template
as the second argument to identify attribute groups and IRI-valued fields. The
instance must still supply its property mappings.

The Java writer emits Turtle in the N-Triples subset, using full IRIs. The
editor can use prefixes from the instance context. Both implementations leave
the input unchanged. Applications using another JSON-LD processor can prepare
the instance with Java's `RdfConverter.prepare` or the editor's `toRdfReady`.

<a id="other-json-ld-forms-accepted-by-the-converter"></a>

## Additional JSON-LD Constructs

Direct conversion supports some JSON-LD constructs beyond those generated by
CEDAR. A document that uses these constructs can have a well-defined RDF graph
without conforming to the [CEDAR instance schema](../json-schema-spec/structure.md).

<a id="how-the-context-interprets-a-string"></a>

### String Interpretation

A context can interpret a string as an IRI, a typed literal, or language-tagged
text. A context array applies its entries in sequence. In this example, `null`
clears the default vocabulary set by `@vocab` and the next entry declares `ex`
as a prefix.

```json
{
  "@context": [
    {"@vocab": "https://example.org/old/"},
    null,
    {
      "ex": {"@id": "https://example.org/", "@prefix": true},
      "site": {"@id": "ex:hasSite", "@type": "@id"},
      "start": {"@id": "ex:startDate", "@type": "ex:localDate"},
      "title": {"@id": "ex:title", "@language": "fr"}
    }
  ],
  "@id": "https://example.org/study25",
  "site": "https://example.org/site17",
  "start": "2026-10-10",
  "title": "Étude du sommeil"
}
```

```turtle
@prefix ex: <https://example.org/> .

ex:study25 ex:hasSite ex:site17 ;
    ex:startDate "2026-10-10"^^ex:localDate ;
    ex:title "Étude du sommeil"@fr .
```

The converter accepts a datatype such as `ex:localDate` that expands to an absolute
IRI. A CEDAR field definition restricts the permitted datatypes. A default
`@language` applies to plain strings. An explicit value object such as
`{"@value": "Étude du sommeil"}` requires its own `@language` to produce a
language-tagged literal.

### Native Numbers and Booleans

The JSON type of `@value` affects the lexical form of a numeric literal.
For example, a native number and a string can express the same double-precision
value with different lexical forms.

| JSON-LD value | RDF literal in Turtle |
| --- | --- |
| `{"@value": true}` | `"true"^^xsd:boolean` |
| `{"@value": 0}` | `"0"^^xsd:integer` |
| `{"@value": 1.5}` | `"1.5E0"^^xsd:double` |
| `{"@value": 1e-8}` | `"1.0E-8"^^xsd:double` |
| `{"@value": 120, "@type": "xsd:double"}` | `"1.2E2"^^xsd:double` |
| `{"@value": "120", "@type": ["xsd:double"]}` | `"120"^^xsd:double` |
| `{"@value": 120, "@type": "xsd:float"}` | `"120"^^xsd:float` |

In the absence of an explicit datatype, fractions and numbers with an absolute
value of at least `1e21` generally become `xsd:double` literals in scientific
notation. Java preserves arbitrary-precision integers when conversion to a double
would round them. JavaScript can lose precision when parsing the JSON. A typed
string such as `{"@value": "9007199254740993", "@type": "xsd:long"}` preserves
every digit in both implementations.

CEDAR writes the datatype as a single string. For direct conversion, a one-item
`@type` array on a literal specifies that datatype and an empty array leaves
the datatype unspecified.

### Explicit Lists and Repeated Annotations

An ordinary array and a JSON-LD `@set` both represent unordered values.
A nonempty `@list` expresses order through an RDF collection. Each node in the
collection identifies an item with `rdf:first` and the remainder with `rdf:rest`.
The final link points to `rdf:nil`.

```json
{
  "@id": "https://example.org/protocol24",
  "@context": {
    "visits": "https://example.org/visitSequence",
    "_annotations": "@nest"
  },
  "visits": {"@list": ["Baseline", "Follow-up"]},
  "_annotations": {
    "https://example.org/title": [
      {"@value": "Suivi de cohorte", "@language": "fr"},
      {"@value": "Cohort follow-up", "@language": "en"}
    ]
  }
}
```

```turtle
@prefix ex:  <https://example.org/> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .

ex:protocol24 ex:visitSequence _:a ;
    ex:title "Suivi de cohorte"@fr, "Cohort follow-up"@en .
_:a rdf:first "Baseline" ;
    rdf:rest _:b .
_:b rdf:first "Follow-up" ;
    rdf:rest rdf:nil .
```

The visits have an explicit order. The two titles are independent statements.
Direct conversion accepts language-tagged text and nonempty arrays of annotation
values, including IRIs. The [CEDAR annotation model](#annotations-on-a-record)
restricts each property to one value object. Preparation removes empty arrays,
so `{"@list": []}` contributes no statement.

### Named Graphs and Reverse Links

An RDF dataset may contain named graphs in addition to its default graph. An
`@id` on an object containing `@graph` names the graph. Here `@reverse` relates
a study to its protocol, and `@included` adds the study title to the same graph.

```json
{
  "@id": "urn:example:registry",
  "@graph": [
    {
      "@id": "urn:example:protocol24",
      "@reverse": {"urn:example:uses": {"@id": "urn:example:study24"}},
      "@included": [
        {
          "@id": "urn:example:study24",
          "urn:example:title": "Multicenter cohort study"
        }
      ]
    }
  ]
}
```

```text
<urn:example:study24> <urn:example:uses> <urn:example:protocol24> <urn:example:registry> .
<urn:example:study24> <urn:example:title> "Multicenter cohort study" <urn:example:registry> .
```

The fourth term in each N-Quads statement identifies the graph. Turtle cannot
express graph membership, so the converter rejects a Turtle request for this
dataset. A top-level `@graph` without a name groups statements in the default graph.

## When Conversion Fails

A failed editor download reports an error and produces no partial file. For a
field error, the reported path identifies the occurrence whose value and context
require inspection. In a repeating element, the same key can have a different
mapping in another occurrence.

| Condition | Requirement for conversion |
| --- | --- |
| Remote context | The input must be a single JSON object with local context definitions. The converter refuses remote contexts even on an otherwise empty record. |
| Unmapped property | Each populated field, element, and dynamic attribute needs a property IRI. A null mapping leaves a key undefined. |
| Invalid identifier | A named resource, property, class, or datatype requires an absolute IRI. Empty or relative identifiers, spaces, malformed percent escapes, and misplaced brackets can prevent conversion. |
| Mixed value | A field value can contain either `@id` or `@value`. The presence of both is invalid even when one is null. |
| Metadata on a literal | A literal cannot be the subject of a triple. A populated `rdfs:label` prevents conversion even where the field schema permits it. A null literal may retain only `@type` or `@language` alongside `@value`. |
| Invalid datatype | A literal can have at most one datatype. |
| Invalid language | A language tag such as `fr-CA` applies only to a string without an explicit datatype. An untagged string omits `@language`. A null tag on a populated string is invalid. |
| Invalid annotation | The containing object needs its own `@nest` mapping. Each annotation key must be a [standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris). |
| Unsupported JSON-LD construct | The converter rejects `@index`, text direction (`@direction`), and JSON literals (`@json`). |
| Named graph | N-Quads preserves graph names. Turtle cannot represent them. |

A valid IRI retains its spelling. For example, `https://example.org/café` and
`https://example.org/caf%C3%A9` identify distinct RDF terms. Direct JSON-LD
conversion also accepts repeated references to a blank node, including cycles.
A blank node label begins with `_:` followed by an ASCII letter, digit, or
underscore. Subsequent characters may include hyphens and internal periods.
A blank node cannot serve as a predicate or a literal datatype.

<a id="what-to-keep-alongside-the-graph"></a>

## Limits of the RDF Representation

The graph preserves the properties and relationships asserted by an instance.
An enrollment count of zero, for example, is an explicit statement about a site.
In the absence of that statement, the graph alone cannot establish whether the
field was left empty or the template omitted it altogether.

The JSON-LD instance preserves local keys, array order, duplicate values,
attribute groups, and vocabulary release details. The template identified by
`schema:isBasedOn` supplies the field definitions, controls, and validation
rules. Both documents are needed to reconstruct and edit the original record.
