# CEDAR Model YAML Specification

Metadata standards are easier to design, review, and maintain when people can read them directly.
CEDAR's YAML format expresses the [CEDAR model](cedar-model.md) as clean, structured text, giving
curators, researchers, and developers one readable way to author metadata definitions, inspect
stored artifacts, and exchange records.

One format covers all five kinds of artifact in the model. Four describe metadata rather than
holding it: *templates* define complete metadata forms, *elements* package reusable groups of
items, *fields* specify individual inputs or static form content, and *value constraints* capture
shared answer rules that fields can bind to across templates. The fifth, an *instance*, holds the
metadata recorded against a template or element. Alongside structure and validation rules, YAML
carries the semantic bindings that let a completed instance be read as [RDF](rdf-mapping.md).

This specification covers CEDAR model `1.6.0` and the `1.7.0` additions for
[reusable value constraints](value-constraints.md) and bound fields. It defines the model first,
independently of any file format, and then presents the YAML representation construct by
construct.

## A Template and Its Instance

A small clinical study illustrates how the pieces fit together. This template asks for a required
study title, a condition drawn from the Human Disease Ontology, and one or more investigators,
each with a required full name:

```yaml
type: template
name: "Study"
description: "Basic metadata for a clinical study"
children:
  - key: "study-title"
    type: text-field
    name: "Study Title"
    configuration:
      required: true
  - key: "condition"
    type: controlled-term-field
    name: "Condition"
    datatype: iri
    values:
      - type: ontology
        vocabulary:
          acronym: "DOID"
          system: "bioportal"
          name: "Human Disease Ontology"
          iri: "http://purl.obolibrary.org/obo/doid"
  - key: "investigator"
    type: element
    name: "Investigator"
    children:
      - key: "full-name"
        type: text-field
        name: "Full Name"
        configuration:
          required: true
    configuration:
      multiple: true
      minItems: 1
```

A template opens with `type` and `name`. Inside a template or element, `children` lists the
form's members in display order, giving each a stable `key`. Settings that depend on where an
item appears — such as whether it is required or allowed to repeat — live inside `configuration`,
keeping a field or element's own definition separate from its placement in a particular form.

Filling out that template produces an instance that points back to the template through
`isBasedOn` and records each answer under the matching `key`:

```yaml
type: instance
name: "SDY232"
isBasedOn: "https://repo.metadatacenter.org/templates/7b8977e"
children:
  study-title:
    value: "Immune biomarkers of asthma"
  condition:
    id: "http://purl.obolibrary.org/obo/DOID_2841"
    label: "asthma"
  investigator:
    - children:
        full-name:
          value: "Ada Lovelace"
```

Plain text answers take a `value`, controlled terms record an `id` and display `label`, and a
repeating element holds one entry per occurrence. Written this way, the template is in its
minimal authoring form — it omits repository-assigned metadata such as `id`, `modelVersion`,
version history, and semantic property bindings so the structure itself stays front and center.

## Reading the Examples

To keep each chapter focused on one construct at a time, most examples show only the relevant
excerpt rather than repeating a whole template or instance around it. Every standalone artifact
opens at the top level with `type` — `template`, `element`, a field type, `value-constraint`,
`instance`, or `element-instance`. An example beginning with `- key:` shows one field or element
inside a parent's `children` list, while an example beginning with `- type:` on the
[Controlled Term Field](field-types/controlled-term-field.md) page shows one vocabulary source
inside `values`. Instance excerpts show answers as they sit under `children`, unless the
enclosing record is shown as well.

Most schema examples also use the [minimal or compact form](minimal-and-full.md) and omit
`modelVersion`. When adapting an excerpt into a full schema — for updating a stored artifact or
exchanging it between systems — include `modelVersion` and supply
[child property bindings](templates-core.md#child-property-bindings) at every level.

## Using This Specification

If you are new to CEDAR, begin with [The CEDAR Model](cedar-model.md) for the concepts behind the
format and [Core Artifact Structure](core-structure.md) for document syntax, naming, and
identifiers. From there, use the table below to go directly to the chapters for your task.

| To work with | See |
| --- | --- |
| The conceptual model and its five artifact kinds | [The CEDAR Model](cedar-model.md) |
| Document syntax, scalar style, identity, and model versions | [Core Artifact Structure](core-structure.md) |
| Complete metadata forms and reusable groups | [Templates](templates-core.md) and [Elements](elements-core.md) |
| Field placement, requirements, repetition, and all 27 field types | [Fields](fields-core.md) and [Field Types](field-types/index.md) |
| Shared, versioned answer rules and bound fields | [Reusable Value Constraints](value-constraints.md) |
| Filled-in metadata records and element occurrences | [Instances](instances-core.md) |
| Minimal authoring, compact views, and full exports | [Minimal, Compact, and Full Serializations](minimal-and-full.md) |
| Lifecycles, history, and extra facts about an artifact | [Versioning and Status](versioning.md), [Provenance](provenance.md), and [Annotations](annotations.md) |
| Exporting metadata instances as Linked Data | [Mapping to RDF](rdf-mapping.md) |
| Quick lookup of keys, fixed tokens, datatypes, and terms | [Key Index](appendices/key-index.md) and [Appendices](appendices/index.md) |
