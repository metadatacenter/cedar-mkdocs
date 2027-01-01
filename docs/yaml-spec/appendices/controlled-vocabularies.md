# Controlled Vocabularies

**Artifact and instance `type`**: `template`, `element`, `value-constraint`, `instance`, `element-instance`,
and the 27 field-type tokens.

**Field-type tokens**: `text-field`, `text-area-field`, `numeric-field`, `duration-field`,
`temporal-field`, `boolean-field`, `controlled-term-field`, `radio-field`, `checkbox-field`,
`single-select-list-field`, `multi-select-list-field`, `link-field`, `ext-ror-field`,
`ext-orcid-field`, `ext-doi-field`, `ext-rrid-field`, `ext-pfas-field`, `ext-pubmed-field`,
`ext-nih-grant-id-field`, `phone-number-field`, `email-field`, `attribute-value-field`,
`static-rich-text`, `static-image`, `static-youtube-video`, `static-section-break`,
`static-page-break`.

**`modelVersion`**: [`1.6.0` and `1.7.0`](../core-structure.md#model-version).

**`status`**: `draft`, `published`.

**Literal `datatype`**: `xsd:string` (text fields and standalone value constraints), `xsd:boolean`, `xsd:duration`,
`xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double`,
`xsd:date`, `xsd:time`, `xsd:dateTime`, `xsd:anyURI` (named attributes in an instance).

**Resource `datatype`**: `iri` on an inline controlled-term field or a reusable
controlled-term constraint. A [resource answer](../instances-core.md#field-values)
uses `id`.

**`granularity`**, **`coarsestGranularity`**, **`finestGranularity`**: `year`, `month`, `day`, `hour`, `minute`, `second`, `fractional-second`.

**`inputTimeFormat`**: `12h`, `24h`.

**Value-specification `type`**: `ontology`, `branch`, `term`,
`reference` (standalone coded value constraints), `intersection` (standalone coded value constraints).

**Branch `operator`**: `is-a`, `descendant-of`, `descendant-leaf`.

**`action`**: `delete`.
