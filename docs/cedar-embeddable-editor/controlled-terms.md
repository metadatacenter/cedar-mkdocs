# Controlled Terms and External Authorities

CEDAR templates can require identifiers instead of unconstrained text:

- a [controlled-term field](../yaml-spec/field-types/controlled-term-field.md)
  selects an ontology term or a local term, and
- an [external-authority field](../yaml-spec/field-types/external-authority-fields.md)
  selects a record from a registry such as ORCID or ROR.

Both store a resolvable identifier together with a human-readable label. Their
lookups are the only form controls that depend on CEDAR network services.

## Controlled-Term Fields

A controlled-term field can combine the following sources.

| Constraint | Permitted values |
|---|---|
| Ontology | Any class in the named ontology. |
| Branch | Terms selected by the branch root, depth and operator. |
| Term | One specified ontology term or local term. |

A field can also bind a [reusable value constraint](../user-guide/value-constraints.md).

As the user types, the CEE sends the text and the template constraint to CEDAR's
integrated-search endpoint. Selecting a result stores the term.

### Author Vocabulary Constraints

The [CEDAR Embeddable Designer (CED)](../cedar-embeddable-designer/index.md)
uses the `<cedar-embeddable-term-picker>` element from the
[CEDAR Embeddable Value Constraint Designer (CEVCD)](../cedar-embeddable-value-constraint-designer/index.md)
to define these constraints and choose controlled-term defaults. The author can
select whole ontologies, branches or individual terms and inspect
available vocabulary releases. The resulting template carries those choices
to CEE, where they govern the values offered during metadata entry.

CEE performs that metadata-entry lookup itself. Loading the CEVCD bundle is
needed for the separate value-constraint and vocabulary-authoring interfaces,
not for filling a CEE form. Controlled-term search requires a terminology service
with version-aware search; see
[Your First Embedded Value Constraint Designer](../cedar-embeddable-value-constraint-designer/first-designer.md)
for setup and [Controlled-Term Selections](../cedar-embeddable-value-constraint-designer/selections.md)
for its output and version handling.

### Configure Terminology Lookup

```json
{
  "terminologyBaseUrl": "https://terminology.metadatacenter.org/"
}
```

The base URL is normalized to end in `/` if omitted. The CEE appends
`bioportal/integrated-search`; do not include that route in the setting.

There is no default endpoint. If the setting is absent, controlled-term fields
return no suggestions and the CEE reports the missing key once. Other fields
continue to work.

### Stored Value

The instance records the term IRI, label, optional `skos:notation` (where the field schema
declares it), and fill-time vocabulary provenance (`sourceSystem`, `sourceIri`, and `version`
for versioned vocabularies):

```json
{
  "disease": {
    "@id": "http://purl.obolibrary.org/obo/DOID_10652",
    "rdfs:label": "Alzheimer's disease",
    "skos:notation": "DOID:10652",
    "sourceSystem": "bioportal",
    "sourceIri": "http://purl.obolibrary.org/obo/doid",
    "version": {
      "id": "63ef56df...",
      "effectiveDate": "2026-07-01",
      "declaredVersion": "2026-06-30"
    }
  }
}
```

External authorities record their `sourceSystem` and registry `sourceIri` without `version`
(`orcid`, `ror`, `doi`, `pubmed`, `rrid`, `nih-reporter`, `comptox`). These provenance keys
are unmapped in `@context`, so RDF exports (Turtle and N-Quads) omit them.

The selected value links to the source page supplied by the terminology service
or the field's constraints. This may be BioPortal or another vocabulary provider;
the CEE does not assume every term comes from BioPortal.

A controlled-term field does not accept free text. If the user leaves an
unresolved value, the CEE clears it or restores the previous valid term and
displays an explanation.

## External Authorities

The CEE supports seven authority field types:

| Authority | Identifies | Search input |
|---|---|---|
| ORCID | Researcher | Name or ORCID |
| ROR | Institution | Name or ROR |
| DOI | Publication or dataset | Title or DOI |
| PubMed | Publication | Title or PubMed ID |
| RRID | Research resource | Name or RRID |
| NIH Grant | Grant | Grant details or NIH grant ID |
| PFAS | Chemical | Name or PFAS identifier |

Each field offers suggestions and stores the selected record's persistent
identifier. Unresolved text is handled in the same way as a controlled-term
field.

### Configure the Bridge

```json
{
  "bridgeBaseUrl": "https://bridge.metadatacenter.org/"
}
```

This base URL must also end in `/` and has no default. The CEE appends the
authority-specific route:

| Authority | Search route | Details route |
|---|---|---|
| ORCID | `ext-auth/orcid/search-by-name` | `ext-auth/orcid` |
| ROR | `ext-auth/ror/search-by-name` | `ext-auth/ror` |
| DOI | `ext-auth/doi/search-by-name` | `ext-auth/doi` |
| PubMed | `ext-auth/pmid/search-by-name` | `ext-auth/pmid` |
| RRID | `ext-auth/rrid/search-by-name` | `ext-auth/rrid` |
| NIH Grant | `ext-auth/nih-grant/search-by-name` | `ext-auth/nih-grant` |
| PFAS | `ext-auth/comp-tox/search-by-name` | `ext-auth/comp-tox` |

## Service Failures

The CEE distinguishes a failed request from an empty result. A failed request is
shown as an unavailable search so the user knows to try again later. Other parts
of the form remain usable.

## Validation Boundary

Local validation checks the structure of a controlled value, including its
`@id` and label. CEE also uses the configured services to verify controlled-term
membership and external-authority identifiers for selected, loaded, and imported
values. Selecting a term alone does not establish that it satisfies the current
field constraints.

The data quality report's `semanticChecks` records whether verification passed,
failed, was not checked, or was unavailable. Missing configuration and failed
requests do not count as successful verification. The host remains responsible
for enforcing its submission policy and validating writes on the server.

See [Validation and the Data Quality Report](validation.md) for semantic
verification, quality findings, and the separate instance save decision.
