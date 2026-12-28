# RDF Serialization

Two surveys can ask “How many stars were visible?” under different field names. If both
use the same identifier for the property, one query can find the counts in both surveys.
The Resource Description Framework (RDF) makes this possible by expressing each answer as
a statement about an identified resource.

An RDF statement is called a **triple** because it has three parts. The **subject** is
the resource being described, the **predicate** is the property, and the **object** is
the value or another resource. A set of these statements is a **graph**. Serialization
means writing the graph in a format such as Turtle or N-Quads.

CEDAR stores an instance as JSON-LD, a form of JSON that explains how its names and
values relate to the graph. You can [export a record](#exporting-an-instance) directly.
The examples below show how to read the result and how to check a conversion of your own.

## One Observation

The following [element instance](../json-schema-spec/structure.md#standalone-element-instances)
records a count of zero. It can stand on its own or occur inside a survey. Each example
on this page is independent and shows all the statements its input produces.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "stars": "https://example.org/starCount"
  },
  "@id": "https://example.org/o1",
  "@type": "https://example.org/Observation",
  "stars": {"@value": "0", "@type": "xsd:int"}
}
```

An **IRI** (Internationalized Resource Identifier) is a name such as
`https://example.org/o1`. Here `@id` names the observation. Its `@context` maps the field
key `stars` to the property IRI and defines `xsd` as a prefix for XML Schema datatypes.
A **literal** is a value such as the text `"0"` together with the information needed to
interpret it. The datatype `xsd:int` makes this value an integer.

### Expanding the Names

During **expansion**, JSON-LD replaces each local name with its IRI and groups the
values of each property in an array. In the expanded document, notice the two uses
of `@type`. On the observation it names a class, the kind of resource being described.
On the literal it names the datatype.

```json
[
  {
    "@id": "https://example.org/o1",
    "@type": ["https://example.org/Observation"],
    "https://example.org/starCount": [
      {"@value": "0", "@type": "http://www.w3.org/2001/XMLSchema#int"}
    ]
  }
]
```

N-Quads writes one statement per line. Angle brackets enclose IRIs, quotation marks
enclose literal text, and `^^` introduces its datatype. The first statement gives the
observation's class using the RDF property `rdf:type`. The second gives the count.

```text
<https://example.org/o1> <http://www.w3.org/1999/02/22-rdf-syntax-ns#type> <https://example.org/Observation> .
<https://example.org/o1> <https://example.org/starCount> "0"^^<http://www.w3.org/2001/XMLSchema#int> .
```

Turtle can abbreviate the same IRIs. Each `@prefix` declares the part to substitute
before the local name, so `ex:o1` stands for `https://example.org/o1`. The word `a`
stands for `rdf:type`. These are exactly the same two triples.

```turtle
@prefix ex: <https://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:o1 a ex:Observation .
ex:o1 ex:starCount "0"^^xsd:int .
```

The context and the identifier supply names. A document containing just a valid
context and an identifier gives an empty graph. The datatype belongs to the object of
the count statement and adds no third statement.

### Where the Mappings Come From

In [YAML](../yaml-spec/rdf-mapping.md), a designer assigns `configuration.propertyIri`
to a child where it occurs in a template or element. The corresponding
[JSON Schema](../json-schema-spec/semantics.md#schema-and-instance-contexts) has two
places that mention a context. The definition's own `@context` describes the definition.
Under `properties.@context`, the schema for the instance context gives the one allowed
property IRI in `properties.stars.enum`. The instance itself carries the mapping shown
above.

Conversion uses the mappings in the instance, without looking up the template named by
`schema:isBasedOn` or deriving IRIs from labels. A template can restrict which classes
an instance may state. Only classes present in the instance produce `rdf:type`
statements. The template's own class, its required fields, defaults, units, and value
constraints supply no extra facts about the observation.

Before expansion, CEDAR prepares a copy of the instance. It removes unanswered fields,
lists of attribute names, and details about the source of a vocabulary term. It also
protects field names that a JSON-LD processor could mistake for IRIs. Passing the
original document directly to a general JSON-LD processor can therefore give a
different graph.

## Literal Answers

The [field type](../json-schema-spec/field-types.md) determines what the author can enter.
Once the answer has been written, its JSON-LD determines the statement. A text field,
text area, email address, and telephone number all give strings. Radio buttons and
single-choice lists give the selected label. A checkbox field or multiple-choice list
gives one literal for each selection.

### Values and Empty Fields

Here the observer reported no rain and counted no stars. The record also contains
an empty string for the note. The temperature and photograph fields are unanswered,
and the observer selected no flags.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "rain": "https://example.org/raining",
    "stars": "https://example.org/starCount",
    "note": "https://example.org/note",
    "temp": "https://example.org/temperature",
    "photo": "https://example.org/photo",
    "flags": "https://example.org/flag"
  },
  "@id": "https://example.org/o2",
  "rain": {"@value": false, "@type": "xsd:boolean"},
  "stars": {"@value": "0", "@type": "xsd:int"},
  "note": {"@value": ""},
  "temp": {"@value": null, "@type": "xsd:decimal"},
  "photo": {},
  "flags": []
}
```

```turtle
@prefix ex: <https://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:o2 ex:raining "false"^^xsd:boolean .
ex:o2 ex:starCount "0"^^xsd:int .
ex:o2 ex:note "" .
```

All three values count as answers for conversion. A plain quoted string in RDF has
datatype `xsd:string`. A template can impose further conditions, such as a minimum
length for a note. Converting an answer does not check those conditions.

| Form in the instance | Effect on the graph |
| --- | --- |
| `{"@value": null}` | An unanswered literal gives no statement, even with a datatype or language tag. Keep the required datatype when clearing a typed field. |
| `{}` | An unanswered IRI field gives no statement. |
| `[]` | A repeated child with no occurrences gives no statements. |
| A placeholder in an array of answers | Only the populated entries contribute statements. |
| A missing child | There is no statement for it. The [instance schema](../json-schema-spec/structure.md#representing-templates) can still require its key. |
| A static field | A page break, section break, block of rich text, image, or video displays content and collects no answer. |

CEDAR removes empty field objects before expanding the JSON-LD. Otherwise an empty
object could assert a link to an unnamed resource. An actual
[element occurrence](#elements-and-repeated-values) has its own context and can carry
a link even when all its fields are empty.

### Datatypes and Languages

CEDAR writes numbers, dates, times, and durations as strings with a datatype, and
Boolean answers as JSON `true` or `false` with `xsd:boolean`. A string can also carry a
language tag. Here the caption is French, the measured distance retains both decimal
places, and the start time retains its offset from UTC.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "caption": "https://example.org/caption",
    "km": "https://example.org/distanceKm",
    "date": "https://example.org/date",
    "start": "https://example.org/start",
    "end": "https://example.org/end",
    "elapsed": "https://example.org/elapsed"
  },
  "@id": "https://example.org/o3",
  "caption": {"@value": "Ciel dégagé", "@language": "fr"},
  "km": {"@value": "1.20", "@type": "xsd:decimal"},
  "date": {"@value": "2026-10-12", "@type": "xsd:date"},
  "start": {"@value": "19:00:00-07:00", "@type": "xsd:time"},
  "end": {"@value": "2026-10-12T19:30:00-07:00", "@type": "xsd:dateTime"},
  "elapsed": {"@value": "PT30M", "@type": "xsd:duration"}
}
```

```turtle
@prefix ex: <https://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:o3 ex:caption "Ciel dégagé"@fr .
ex:o3 ex:distanceKm "1.20"^^xsd:decimal .
ex:o3 ex:date "2026-10-12"^^xsd:date .
ex:o3 ex:start "19:00:00-07:00"^^xsd:time .
ex:o3 ex:end "2026-10-12T19:30:00-07:00"^^xsd:dateTime .
ex:o3 ex:elapsed "PT30M"^^xsd:duration .
```

A datatype gives meaning to the written text, also called the *lexical form*. The same
rule preserves leading zeros in `"003"^^xsd:int` and the spelling of
`"120"^^xsd:double`. The exporter makes no unit or time zone conversion. See the
[CEDAR datatypes](../yaml-spec/appendices/datatypes.md) for the other numeric types
and [temporal values](../json-schema-spec/value-constraints.md#temporal-values) for
how a field's precision affects the stored text.

Use `@language` on a string without an explicit datatype. The tag is part of the literal,
so `"nuit"@fr` and `"nuit"` are different answers. Tags are case-insensitive and may
appear in lowercase in the output. Accents, line breaks and quotation marks remain part
of the text, even when a writer uses escape sequences for them.

## Links, Identifiers, and Controlled Terms

An answer with `@id` links the subject to another resource. A link field, a controlled
term, and an [external authority identifier](../json-schema-spec/field-types.md#iri-fields)
all work this way. The authority can be ROR, ORCID, DOI, RRID, PFAS, PubMed, or the NIH
grant registry. The converter uses the supplied IRI without looking up the resource.
A web address entered as text in `@value` remains a string.

### A Term and Its Labels

This observation links to two photographs, an observer in a registry, and a term in a
sky conditions vocabulary. Each photograph is a separate answer to the same field.
The term has both a display label and a code.

```json
{
  "@context": {
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "photo": "https://example.org/photo",
    "observer": "https://example.org/observer",
    "sky": "https://example.org/condition"
  },
  "@id": "https://example.org/o4",
  "photo": [
    {"@id": "https://example.org/images/4"},
    {"@id": "https://example.org/images/5"}
  ],
  "observer": {
    "@id": "https://example.org/people/7",
    "sourceSystem": "survey-directory",
    "sourceIri": "https://example.org/people/"
  },
  "sky": {
    "@id": "https://example.org/clear",
    "rdfs:label": "Clear sky",
    "skos:notation": "C1",
    "sourceSystem": "sky-catalog",
    "sourceIri": "https://example.org/conditions",
    "version": {"id": "a81d9f", "effectiveDate": "2026-10-01"}
  }
}
```

```turtle
@prefix ex: <https://example.org/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .

ex:o4 ex:photo <https://example.org/images/4> .
ex:o4 ex:photo <https://example.org/images/5> .
ex:o4 ex:observer <https://example.org/people/7> .
ex:o4 ex:condition ex:clear .
ex:clear rdfs:label "Clear sky" .
ex:clear skos:notation "C1" .
```

The subject changes to `ex:clear` in the last two lines. The label and code describe
that term. Every observation that uses the term links to the same resource. A class
given by `@type` on an IRI answer likewise describes the linked resource.

The `rdfs` prefix names the RDF Schema vocabulary. The `skos` prefix names the Simple
Knowledge Organization System, which provides properties for codes and labels.
If the answer also contains `"skos:prefLabel": "Clear"`, the converter adds
`ex:clear skos:prefLabel "Clear" .` for the preferred label. Check the
[stored field schema](../json-schema-spec/structure.md#iri-values) before adding it,
since generated IRI fields omit that property.

### Vocabulary Provenance

Provenance records where information came from. On an IRI answer, `sourceSystem` names
the service and `sourceIri` identifies the vocabulary or authority. A versioned source
can also record a `version` object with a required snapshot `id` and optional
`effectiveDate` and `declaredVersion`. The graph above contains none of this
[vocabulary provenance](../yaml-spec/instances-core.md#vocabulary-provenance).
Keep the JSON-LD if the release used to select a term matters.

The converter recognizes this information next to a string `@id` on an answer with
no `@context` or `@value` of its own. When the converter has the field definition,
it also checks that the field takes an IRI. The same rules apply to repeated answers.

Suppose the observation also has a field called `version`. Its mapping applies to the
field on the observation. The `version` object inside `sky` still describes the source
vocabulary and stays out of the graph. A mapped string `"version": "2"` in general
JSON-LD is ordinary data, since a CEDAR vocabulary version is an object. Provenance on
a literal answer is invalid.

## Elements and Repeated Values

An element gives its children a subject of their own. The property for the element
links its parent to that subject. The same rule applies again at every level of nesting.
A standalone element has no incoming link from a parent and needs no `schema:isBasedOn`.

### A Local Context for Each Observation

In this survey entry the key `name` describes the site at the outer level and the
observer inside each observation. The parent maps `visits`, each visit maps its own
children, and both visits inherit the `xsd` prefix. A definition inside one visit has
no effect on the next.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "name": "https://example.org/siteName",
    "visits": "https://example.org/observation"
  },
  "@id": "https://example.org/site",
  "name": {"@value": "North Ridge"},
  "visits": [
    {
      "@context": {
        "name": "https://example.org/observerName",
        "stars": "https://example.org/starCount"
      },
      "@id": "https://example.org/o5",
      "@type": "https://example.org/Observation",
      "name": {"@value": "Ari"},
      "stars": {"@value": "3", "@type": "xsd:int"}
    },
    {
      "@context": {
        "name": "https://example.org/observerName",
        "stars": "https://example.org/starCount"
      },
      "@id": "https://example.org/o6",
      "@type": "https://example.org/Observation",
      "name": {"@value": "Jo"},
      "stars": {"@value": "5", "@type": "xsd:int"}
    }
  ]
}
```

```turtle
@prefix ex: <https://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:site ex:siteName "North Ridge" .
ex:site ex:observation ex:o5 .
ex:o5 a ex:Observation .
ex:o5 ex:observerName "Ari" .
ex:o5 ex:starCount "3"^^xsd:int .
ex:site ex:observation ex:o6 .
ex:o6 a ex:Observation .
ex:o6 ex:observerName "Jo" .
ex:o6 ex:starCount "5"^^xsd:int .
```

To find Jo's count, follow `ex:observation` to the resource whose `ex:observerName` is
`"Jo"` and read its `ex:starCount`. Reusing the same `@id` for both visits would put
both names and both counts on one subject, losing the pairing.

### Unnamed Occurrences and Order

Before a resource has an identifier, CEDAR can write `"@id": null` on the instance
or an element. RDF can still refer to it using a **blank node**, a resource with a
name local to the export. Here the site and its two observations are all unnamed.
The site also has a repeating field with a duplicate tag and an unanswered entry.

```json
{
  "@context": {
    "tags": "https://example.org/tag",
    "visits": "https://example.org/observation"
  },
  "@id": null,
  "tags": [
    {"@value": "dark"},
    {"@value": null},
    {"@value": "quiet"},
    {"@value": "dark"}
  ],
  "visits": [
    {
      "@context": {"sky": "https://example.org/condition"},
      "@id": null,
      "sky": {"@id": "https://example.org/clear"}
    },
    {
      "@context": {"sky": "https://example.org/condition"},
      "@id": null,
      "sky": {"@id": "https://example.org/clear"}
    }
  ]
}
```

```turtle
@prefix ex: <https://example.org/> .

_:site ex:tag "dark" .
_:site ex:tag "quiet" .
_:site ex:observation _:first .
_:site ex:observation _:second .
_:first ex:condition ex:clear .
_:second ex:condition ex:clear .
```

A repeated field uses the same predicate for every answer, including repeated links
and terms. The two identical `"dark"` triples count as one fact. The two observations
remain distinct because each has its own blank node. The writer may choose different
names for `_:first` and `_:second`. Neither name indicates a position.

Ordinary arrays preserve no order in the graph. If sequence matters, record the time
or position on each observation. An occurrence with just an identifier still receives
its parent's link. Even `{"@context": {}, "@id": null}` as an element occurrence gives
a link to a blank node. A missing identifier also works for direct conversion, although
[CEDAR requires the key](../json-schema-spec/structure.md#representing-template-elements)
on an element occurrence.

## Attributes and Unusual Field Names

An [attribute-value field](../json-schema-spec/rendering.md#attribute-value-fields)
lets the person filling in the form name additional properties. The group lists the
names in display order. Each value sits beside the group and has its own property IRI
in the same object's context. This works at the top level and inside elements. Here
the template defines a single equipment element with a mount type. The observer adds
two more details about the equipment.

```json
{
  "@context": {"equipment": "https://example.org/uses"},
  "@id": "https://example.org/o7",
  "equipment": {
    "@context": {
      "type": "https://example.org/mountType",
      "Time: start": "https://example.org/setup",
      "East/West": "https://example.org/facing"
    },
    "@id": "https://example.org/mount",
    "type": {"@value": "Tripod"},
    "extras": ["Time: start", "East/West"],
    "Time: start": {"@value": "Dusk"},
    "East/West": {"@value": "West"}
  }
}
```

```turtle
@prefix ex: <https://example.org/> .

ex:o7 ex:uses ex:mount .
ex:mount ex:mountType "Tripod" .
ex:mount ex:setup "Dusk" .
ex:mount ex:facing "West" .
```

The group `extras` contributes no predicate, list, or intermediate resource. Its
membership and order cannot be recovered from these triples. Each attribute follows
the literal rules, including an optional datatype or an unanswered `@value` of `null`.
A new attribute with a value needs a property IRI. Save the instance and use the
returned context if the repository assigns the IRI.

The converter recognizes an unmapped group by its contents. Every entry in a nonempty
array must be the name of another property on the same object. A mapped array of ordinary
strings can also happen to contain field names. When the group itself has a mapping,
or the context supplies a default vocabulary (`@vocab`), pass the matching template
so the converter can identify the `attribute-value` field. Without it, the mapped
strings are data. For example, a mapping of `extras` to `https://example.org/extra`
would add `ex:mount ex:extra "Time: start" .` and `ex:mount ex:extra "East/West" .`
to the graph above.

The key `type` above is an ordinary field. Only `@type` states a class or datatype.
For a mapped key containing a colon or slash, even one that looks like a complete IRI,
CEDAR uses a temporary local name during expansion to preserve the intended mapping.
It avoids collisions with existing names. Declared prefixes still work in names such
as `schema:name`. The converter can also read mapped keys such as `constructor` in
supplied JSON. When designing a form, observe the [reserved names](../yaml-spec/templates-core.md#reserved-child-keys),
including `__proto__`, `constructor`, `prototype`, metadata keys, and names beginning
with `@`. The restrictions apply to user-defined attributes too.

## The Complete Template Instance

The record itself has a name, a description, a reference to its template, and a history.
These properties follow the same expansion rules as the survey answers. In this complete
example the sky survey records a single site. The record is a copy of an earlier survey
and carries two annotations.

```json
{
  "@context": {
    "schema": "http://schema.org/",
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "pav": "http://purl.org/pav/",
    "oslc": "http://open-services.net/ns/core#",
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "rdfs:label": {"@type": "xsd:string"},
    "skos:notation": {"@type": "xsd:string"},
    "schema:isBasedOn": {"@type": "@id"},
    "schema:name": {"@type": "xsd:string"},
    "schema:description": {"@type": "xsd:string"},
    "pav:derivedFrom": {"@type": "@id"},
    "pav:createdBy": {"@type": "@id"},
    "pav:createdOn": {"@type": "xsd:dateTime"},
    "pav:lastUpdatedOn": {"@type": "xsd:dateTime"},
    "oslc:modifiedBy": {"@type": "@id"},
    "_annotations": "@nest",
    "site": "https://example.org/location"
  },
  "@id": "https://example.org/survey2",
  "@type": ["https://example.org/Survey", "https://example.org/Record"],
  "schema:isBasedOn": "https://example.org/template",
  "schema:name": "October sky survey",
  "schema:description": "",
  "pav:derivedFrom": "https://example.org/survey1",
  "pav:createdBy": "https://example.org/ari",
  "pav:createdOn": "2026-10-13T03:00:00Z",
  "pav:lastUpdatedOn": "2026-10-13T04:00:00Z",
  "oslc:modifiedBy": "https://example.org/jo",
  "site": {"@id": "https://example.org/site"},
  "_annotations": {
    "https://example.org/review": {"@value": "Checked"},
    "https://example.org/protocol": {"@id": "https://example.org/guide"}
  }
}
```

```turtle
@prefix ex: <https://example.org/> .
@prefix schema: <http://schema.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
@prefix pav: <http://purl.org/pav/> .
@prefix oslc: <http://open-services.net/ns/core#> .

ex:survey2 a ex:Survey .
ex:survey2 a ex:Record .
ex:survey2 schema:isBasedOn ex:template .
ex:survey2 schema:name "October sky survey" .
ex:survey2 schema:description "" .
ex:survey2 pav:derivedFrom ex:survey1 .
ex:survey2 pav:createdBy ex:ari .
ex:survey2 pav:createdOn "2026-10-13T03:00:00Z"^^xsd:dateTime .
ex:survey2 pav:lastUpdatedOn "2026-10-13T04:00:00Z"^^xsd:dateTime .
ex:survey2 oslc:modifiedBy ex:jo .
ex:survey2 ex:location ex:site .
ex:survey2 ex:review "Checked" .
ex:survey2 ex:protocol ex:guide .
```

### Record Provenance and Types

An instance or element can state a single class IRI or a nonempty array of distinct
class IRIs. This is [`instanceType` in YAML](../yaml-spec/instances-core.md#instance-types).
The two classes on the record give two `rdf:type` statements. The link to the template
is a separate relationship.

The context defines `schema:isBasedOn` with `{"@type": "@id"}`, so JSON-LD reads
the template identifier as an IRI even though it appears as a plain string. The same
rule gives links to the source record, creator, and last editor. The two timestamps
become typed literals. The name and the empty description both give strings.

These [provenance properties](../json-schema-spec/provenance.md#creation-and-modification)
describe the record. A new record can carry `null` in all four creation and modification
properties until the repository fills them in. Each such null contributes no statement.
An export of the saved record can therefore have more statements than a download
made while editing.

### Annotations on a Record

The last two triples describe the survey itself. Each [annotation key](../json-schema-spec/semantics.md#annotations)
must be a **standalone absolute IRI accepted by CEDAR**. That IRI becomes the
predicate, independently of any field mappings in the context. Turtle uses the
`ex:` prefix to shorten the two property IRIs in the output.

The annotation value determines the object of the triple. For
`https://example.org/review`, the string `@value` gives the literal `"Checked"`.
For `https://example.org/protocol`, the absolute IRI in `@id` gives a link to
`https://example.org/guide`. Each annotation in a CEDAR artifact has one value
object containing exactly one of these two members.

Every object carrying annotations must include `"_annotations": "@nest"` in
its **own** `@context`. This tells JSON-LD to read the annotations as properties
of that subject. There is no separate resource for `_annotations`. An empty
`_annotations` object contributes nothing and needs no mapping.

### Annotations on Definitions

A template's annotations describe the template and stay on that definition.
The same principle applies to an element, a field, a static field, or a standalone
value constraint. Each annotated definition uses the same standalone property IRIs
and declares its own `@nest` mapping. For a separate graph of these facts, the converter provides
`schemaAnnotationGraph(schema)`. It returns a JSON-LD document that you can pass
to `toNQuads` or `toTurtle`.

Here is a small input to that helper showing only the parts of a schema it needs.
The observation definition is inside the `items` of a repeating child. Its heading
is a static field.

```json
{
  "@id": "https://example.org/template",
  "@context": {"_annotations": "@nest"},
  "_annotations": {
    "https://example.org/status": {"@value": "Reviewed"}
  },
  "properties": {
    "_annotations": {"type": "object"},
    "visits": {
      "type": "array",
      "items": {
        "@id": "https://example.org/visitDefinition",
        "@context": {"_annotations": "@nest"},
        "_annotations": {
          "https://example.org/protocol": {"@id": "https://example.org/guide"}
        },
        "properties": {
          "heading": {
            "@id": "https://example.org/heading",
            "@context": {"_annotations": "@nest"},
            "_ui": {"inputType": "section-break"},
            "_annotations": {
              "https://example.org/note": {"@value": "Use at night"}
            }
          }
        }
      }
    }
  }
}
```

```turtle
@prefix ex: <https://example.org/> .

ex:template ex:status "Reviewed" .
ex:visitDefinition ex:protocol ex:guide .
ex:heading ex:note "Use at night" .
```

The helper groups the annotated definitions in a JSON-LD `@graph`. It uses each
definition's identifier as the subject, or a blank node if the identifier is absent.
It copies only the identifier, the nesting rule, and the annotations. A default
language in the schema context therefore has no effect on these strings.

The schema's `properties` and array wrappers create no links between definitions.
In particular, `properties._annotations` describes what an instance can carry and
adds no fact. With no annotations, the result gives an empty graph. This operation
is separate from the instance downloads.

## Exporting an Instance

For a saved record, open its **Download** menu in the
[Workspace](../user-guide/viewing-resource-information.md#viewing-a-resource-as-raw-json)
and select N-Quads. The [Metadata Editor](../user-guide/filling-out-metadata.md#downloading-an-instance)
also offers Turtle. An application embedding the CEDAR Embeddable Editor (CEE) can enable
the [download menu](../cedar-embeddable-editor/configuration.md#display-options)
with `showDownloadMenu`. The editor converts the current instance using the template
when available. A read-only preview of a template alone has no instance to export.

| Format | File | Media type | Contents |
| --- | --- | --- | --- |
| Turtle | `.ttl` | `text/turtle` | One graph. A writer can shorten IRIs with prefixes and group statements by subject. |
| N-Quads | `.nq` | `application/n-quads` | One statement per line, with an optional fourth term naming the graph. |

Ordinary CEDAR statements belong to the **default graph**, the graph with no name.
Both formats express the same facts in this case. Compare graphs by their statements,
allowing a consistent renaming of blank nodes. Line order, whitespace, prefix choices,
and repeated copies of a statement can all differ between files.

### REST API

Use the [resource service and authentication settings](../developer-guide/cedar-rest-apis/authentication.md)
and an account with read access to the instance. In these routes, `{id}` is the
URL-encoded instance IRI or its UUID. The REST representation for RDF is N-Quads.

| Request | Result |
| --- | --- |
| `GET /template-instances/{id}?format=rdf-nquad` | The saved instance as N-Quads. |
| `GET /template-instances/{id}/download?format=rdf-nquad` | The same representation as a file attachment. |
| `POST /artifact-conversions?format=rdf-nquad` | Conversion of the JSON-LD object in the request body, without saving it. |

On either GET, you can omit `format` and send `Accept: application/n-quads`. An
explicit `format` takes precedence. For a supplied document, save the
[complete instance](#the-complete-template-instance) above as `survey.json` and
request conversion with the format parameter.

```bash
curl --fail-with-body "$CEDAR_API/artifact-conversions?format=rdf-nquad" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  --data-binary @survey.json
```

The result represents the 13 statements above. For an existing record, retrieve
`format=jsonld` to keep the context and identifiers. Simplified `format=json` removes
information needed for expansion. If starting with YAML, first
[rebuild the JSON-LD](../yaml-mapping.md#round-tripping-between-formats) with the
matching template and restore any user-defined attribute mappings. The conversion
request takes one JSON object and supplies no separate template. Stored schema
artifacts have no RDF download. Use the [schema annotation helper](#annotations-on-definitions)
to extract just their annotations.

### Conversion in Code

The Java model validation library provides the `RdfConverter` class in the
`org.metadatacenter.model.rdf` package. Its static methods `toNQuads(instance)` and
`toTurtle(instance)` take a Jackson `JsonNode` and return text. Either method also
accepts a JSON template as a second argument. The server's `JsonLdDocument.asRdf()`
uses the single-argument N-Quads conversion. It reports a conversion failure as
`RdfConversionException`. A direct call to `RdfConverter` reports invalid input as
`IllegalArgumentException`.

The editor's TypeScript conversion functions have the same names and return a promise
that resolves to the text or rejects with an error. In both languages the optional
template helps distinguish attribute groups and IRI-valued fields. Missing property
mappings still need to be supplied in the instance.

The Java Turtle writer uses the full-IRI, one-triple-per-line form called N-Triples,
which is valid Turtle. The editor can use prefixes from the instance's context.
Conversion leaves the source document unchanged. A successful export establishes
what the document says in RDF. [Validation](../developer-guide/cedar-artifact-validation-architecture.md)
separately checks whether the record conforms to its template.

## Other JSON-LD Forms Accepted by the Converter

Applications that supply JSON-LD directly can express more than the CEDAR editor writes.
The following examples explain how to interpret those documents. Use the
[instance formats](../json-schema-spec/structure.md) when creating records for CEDAR.

### How the Context Interprets a String

A context can give a simple string the meaning of a link, a typed value, or text in
a particular language. A context array applies its entries in order. A `null` entry
clears prior mappings. A default vocabulary (`@vocab`) supplies the beginning of
the IRI for otherwise unmapped property names. Here the reset clears that default
and `@prefix` explicitly enables the new abbreviation `ex`.

```json
{
  "@context": [
    {"@vocab": "https://example.org/old/"},
    null,
    {
      "ex": {"@id": "https://example.org/", "@prefix": true},
      "link": {"@id": "ex:site", "@type": "@id"},
      "day": {"@id": "ex:day", "@type": "ex:localDate"},
      "caption": {"@id": "ex:caption", "@language": "fr"}
    }
  ],
  "@id": "https://example.org/o8",
  "link": "https://example.org/ridge",
  "day": "2026-10-10",
  "caption": "Nuit"
}
```

```turtle
@prefix ex: <https://example.org/> .

ex:o8 ex:site ex:ridge .
ex:o8 ex:day "2026-10-10"^^ex:localDate .
ex:o8 ex:caption "Nuit"@fr .
```

The converter accepts an absolute datatype IRI such as `ex:localDate` after expansion.
The field definition determines which datatypes CEDAR permits. A context can also set
a default `@language` for plain strings. For an explicit `{"@value": "Nuit"}` the
language must be supplied on the value object itself.

### Native Numbers and Booleans

Without an explicit datatype, a JSON Boolean gives an `xsd:boolean` and an ordinary
whole number gives an `xsd:integer`. The converter uses `xsd:double` in scientific
notation for fractions and for numbers whose absolute value is at least `1e21`.
For example, `1e-8` becomes `"1.0E-8"^^xsd:double`.

```json
{
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "open": "https://example.org/open",
    "count": "https://example.org/count",
    "ratio": "https://example.org/ratio",
    "reading": "https://example.org/reading",
    "written": "https://example.org/written"
  },
  "@id": "https://example.org/o9",
  "open": {"@value": true},
  "count": {"@value": 0},
  "ratio": {"@value": 1.5},
  "reading": {"@value": 120, "@type": "xsd:double"},
  "written": {"@value": "120", "@type": ["xsd:double"]}
}
```

```turtle
@prefix ex: <https://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:o9 ex:open "true"^^xsd:boolean .
ex:o9 ex:count "0"^^xsd:integer .
ex:o9 ex:ratio "1.5E0"^^xsd:double .
ex:o9 ex:reading "1.2E2"^^xsd:double .
ex:o9 ex:written "120"^^xsd:double .
```

The last two readings both have datatype `xsd:double`. CEDAR writes `@type` as a
single string. The converter also accepts a one-item array, as in `written`, and
treats an empty array as no datatype.

With `xsd:double`, the number `120` becomes `"1.2E2"^^xsd:double` and the string
`"120"` keeps its original digits. With `xsd:float`, the number `120` gives
`"120"^^xsd:float`.

Java preserves integers of arbitrary precision when formatting them as doubles
would round them. JavaScript numbers have finite precision, so rounding can occur
as soon as the application reads the JSON. To preserve every digit, use a typed
string such as `{"@value": "9007199254740993", "@type": "xsd:long"}`. It gives
`"9007199254740993"^^xsd:long`.

### Explicit Lists and Repeated Annotations

A JSON-LD `@set` has the same unordered meaning as an ordinary array. An explicit
nonempty `@list` expresses order through additional triples. Each step has a value
(`rdf:first`) and a link to the rest of the list (`rdf:rest`). The resource `rdf:nil`
marks the end.

```json
{
  "@id": "https://example.org/guide",
  "@context": {
    "steps": "https://example.org/steps",
    "_annotations": "@nest"
  },
  "steps": {"@list": ["Aim", "Count"]},
  "_annotations": {
    "https://example.org/title": [
      {"@value": "Nuit", "@language": "fr"},
      {"@value": "Night", "@language": "en"}
    ]
  }
}
```

```turtle
@prefix ex: <https://example.org/> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .

ex:guide ex:steps _:a .
_:a rdf:first "Aim" .
_:a rdf:rest _:b .
_:b rdf:first "Count" .
_:b rdf:rest rdf:nil .
ex:guide ex:title "Nuit"@fr .
ex:guide ex:title "Night"@en .
```

Only the steps have order. The titles are independent statements with the same
predicate. Direct conversion applies the same rule to the annotation key, here
the standalone absolute IRI `https://example.org/title`. It also accepts a
language tag on text and a nonempty array of annotation objects, including IRI
values. When authoring a CEDAR artifact, give each key one object containing
just `@value` for text or `@id` for an absolute IRI.

Empty arrays are removed during preparation, so `{"@list": []}` supplies no
statement for an empty list.

### Named Graphs and Reverse Links

An RDF **dataset** can have named graphs in addition to its default graph. Here
`@id` beside `@graph` names the graph. Within it, `@reverse` says that the site
uses the guide, and `@included` adds a description of the site without introducing
another link. The identifiers starting with `urn:` are absolute IRIs.

```json
{
  "@id": "urn:sky:catalog",
  "@graph": [
    {
      "@id": "urn:sky:guide",
      "@reverse": {"urn:sky:uses": {"@id": "urn:sky:site"}},
      "@included": [
        {"@id": "urn:sky:site", "urn:sky:name": "North Ridge"}
      ]
    }
  ]
}
```

```text
<urn:sky:site> <urn:sky:uses> <urn:sky:guide> <urn:sky:catalog> .
<urn:sky:site> <urn:sky:name> "North Ridge" <urn:sky:catalog> .
```

The fourth term in each line is the graph name. Turtle cannot express that membership,
so conversion to Turtle fails for this input. A top-level `@graph` without a name
groups statements in the default graph.

## When Conversion Fails

A failed editor download reports an error and produces no partial file. For a field
error, use the reported path to find the occurrence in the JSON-LD. For example, if the
second visit's `stars` value fails, check the value inside that visit and the mapping
of `stars` in effect there. An identically named field elsewhere in the form can use
another property.

| What to check | How to correct the input |
| --- | --- |
| Document and context | Supply one JSON object with local context definitions. The converter refuses to fetch remote contexts, even for an otherwise empty record. |
| Unmapped answer | Give each populated field, element, and dynamic attribute a property IRI. A mapping set to `null` leaves the key undefined. |
| Invalid identifier | Use an absolute IRI for each named resource, property, class, and datatype. Check for empty or relative identifiers, spaces, malformed percent escapes, and misplaced brackets. |
| Mixed answer | Choose `@id` for a link or `@value` for a literal. Having both keys fails even when one holds `null`. |
| Extra information on a literal | A literal cannot carry its own statements. A nonempty `rdfs:label` causes conversion to fail even beside `"@value": null`. Record that text in a separate field if it matters. |
| Invalid datatype or language | Give a literal at most one datatype. Use a valid language tag such as `fr-CA` only on a string, without `@type`. Omit the tag when the language is unknown. |
| Invalid annotation | Check the local `@nest` mapping. Use a standalone absolute IRI accepted by CEDAR for each key and give it a string `@value` or an absolute `@id`. |
| Unsupported JSON-LD information | The exporter refuses `@index`, text direction (`@direction`), and JSON literals (`@json`). Preserve the source JSON-LD when these details matter. |
| Named graph | Choose N-Quads to preserve graph names. |

An unanswered literal can retain `@type` or `@language`. Omit any other keys on
that placeholder. Some field schemas allow `rdfs:label` on a literal. Conversion
rejects a populated label because the text would be lost.

For an untagged string, omit `@language` entirely. Both converters reject
`"@language": null` on a populated string.

A valid IRI retains its spelling. For example, `https://example.org/café` and
`https://example.org/caf%C3%A9` remain different RDF names. For direct JSON-LD
conversion a blank node label such as `_:site` can refer to a resource more than once,
including in a cycle. Use an ASCII letter, digit, or underscore to start the label after
`_:`. Subsequent characters can also include hyphens and internal periods.
A blank node cannot serve as a property or a literal datatype.

## What to Keep Alongside the Graph

An RDF graph answers questions such as which sites recorded zero stars. A missing count
alone cannot tell you whether the question was optional, was left unanswered, or was
absent from the form. Graphs also lose the choice of local keys and controls, the order
and duplicate count of identical answers, attribute groups, and vocabulary release
details. Keep the JSON-LD and its template for editing, validation, and any later need
to reproduce the original form.
