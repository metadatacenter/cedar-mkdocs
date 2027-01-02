# The CEDAR Model

The CEDAR model is a single, general model for representing metadata. It gives one consistent
way to state what must be recorded about a kind of thing, to constrain how each item is
expressed, and to record the metadata that results. The model has a small set of building blocks — templates, elements, fields, and value
constraints — that compose to describe requirements of any size, with the permitted values
grounded in shared controlled vocabularies.

The model defines five kinds of artifact. Four are **schema artifacts** — templates,
elements, fields, and reusable **value constraints** — which describe the shape and valid
values of metadata. The fifth, the **instance artifact**, holds the metadata itself. A schema
artifact is the specification; an instance is what conforms to it.

## Fields

A field is the model's atomic unit. It asks for one item of information and holds a single
value, or a list of values when it is allowed to repeat.

Every field fixes the kind of value it accepts. A field may collect free text, a number, a
date or time, a duration, a Boolean (`true`/`false`), a web link, or a term drawn from a
list or vocabulary. Specialized fields
collect an email address, a telephone number, or an identifier such as an ORCID or a DOI. A
further kind presents fixed content — a heading, an image, an explanatory note — and
collects nothing.

A field's definition can constrain its value beyond its kind: a permitted range or length,
a required format, a fixed list of options, a default. Those rules can live inline on the
field, or the field can bind to a published [value constraint](value-constraints.md) shared
across templates. A field can also be marked as required, or as recommended but not mandatory.

A field can also say what kind of thing its answers are, by naming a class from a shared
vocabulary. A field that asks for a tissue can state that each answer is a tissue, and a program
that reads the metadata can rely on that statement without interpreting the field's name.

## Elements

An element is a named group of elements and fields. It packages a recurring cluster
of information so that the cluster can be defined once and reused.

An element called Contact, for example, might group a name, an email address, and a
telephone number. Any template that needs contact details reuses that element rather than
redefining its parts. Because an element can contain other elements, a group can be built to
any depth.

## Templates

A template is a complete metadata specification. It is an ordered arrangement of elements
and fields that together describe one kind of thing — a study, a biological sample, an assay —
carried with the template's own name, description, versioning, and provenance.

The order is meaningful. It is the sequence in which the template presents its items. A
template is the unit a community publishes and the unit an author fills out.

## Instances

Filling out a template produces an instance: the metadata itself. An instance conforms to
the template it is based on and follows the same structure — a value for each field, a group
of values for each element. Because the template fixes what an instance may contain, an
instance can be checked against it for completeness and validity.

## Nesting and Repetition

Elements and fields are arranged within a template or an element, and that arrangement
nests. An element sits within a template; a field or a further element sits within that
element; and so on. The model itself sets no limit on depth, although a serialization can. A
[YAML document](core-structure.md#document-syntax) has one.

An item may also repeat. A field or element marked as multiple stands for a list rather than
a single occurrence, and its number of occurrences can be bounded by a minimum and a
maximum. A template might carry exactly one study description and any number of contributor
records, where each contributor is a repeat of the same element.

## Controlled Terms and Value Constraints

The model's semantic grounding comes from controlled terms and reusable value constraints.
A field may require its value to be a term from a named ontology, from a branch of an
ontology (with a scope operator and optional depth), or from a list of individual terms.
Each [individual term](field-types/controlled-term-field.md#individual-terms) has an IRI and
a label. A term can identify the vocabulary it comes from and the terminology system that holds
that vocabulary, and CEDAR then checks the term there. Otherwise the list itself defines the
permitted answer and can record who supplied it. A permissible value from caDSR is one example.

A standalone **value constraint** packages value rules — for text, numbers, dates and times,
durations, Booleans, or controlled terms — as a versioned artifact that multiple fields can
bind to at an exact published revision. Controlled-term value constraints can also compose
rules by referencing other published value constraints, intersecting multiple vocabulary
operands, excluding specific terms or sets, and choosing whether to include inactive terms.

Recording a value as a controlled term — an identifier with a fixed, shared meaning, rather
than free text — is what lets metadata from different authors and different templates be
compared and combined. Instances can also record the vocabulary source and resolved release
alongside each selected term, preserving fill-time provenance. A field may carry a default
term and exclude particular entries from the terms it offers.

## Identity and History

A repository assigns each stored artifact an identifier. An artifact can also
record who created it, who last changed it and when. A schema artifact
has a [version history](versioning.md). A template instance identifies the
template revision it follows, so publishing a new template revision leaves
existing records tied to the original one.
