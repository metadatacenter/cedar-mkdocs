# Controlled Vocabularies

**Artifact and instance `type`**: `template`, `element`, `value-constraint`, `instance`, `element-instance`,
and the 26 field-type tokens.

**Field-type tokens**: `text-field`, `text-area-field`, `numeric-field`, `duration-field`,
`temporal-field`, `boolean-field`, `controlled-term-field`, `radio-field`, `checkbox-field`,
`single-select-list-field`, `multi-select-list-field`, `link-field`, `ext-ror-field`,
`ext-orcid-field`, `ext-doi-field`, `ext-rrid-field`, `ext-pfas-field`, `ext-pubmed-field`,
`ext-nih-grant-id-field`, `phone-number-field`, `email-field`, `attribute-value-field`,
`static-rich-text`, `static-image`, `static-youtube-video`, `static-section-break`,
`static-page-break`.

**`status`**: `draft`, `published`.

**Literal `datatype`**: `xsd:string` (standalone value constraints), `xsd:boolean`, `xsd:duration`,
`xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double`,
`xsd:date`, `xsd:time`, `xsd:dateTime`.

**`granularity`**, **`coarsestGranularity`**, **`finestGranularity`**: `year`, `month`, `day`, `hour`, `minute`, `second`, `decimalSecond`.

**`inputTimeFormat`**: `12h`, `24h`.

**Value-specification `type`**: `ontology`, `branch`, `class`, `valueSet` (inline fields only),
`reference` (standalone coded value constraints), `intersection` (standalone coded value constraints).

**Branch `operator`**: `"is-a"`, `"descendant-of"`, `"descendant-leaf"`.

**`termType`**: `class`, `value`.

**`action`**: `delete`.

An [action](../field-types/controlled-term-field.md#actions) uses `type: class` or
`type: value`. A `values` entry for a single member uses `type: class` with
`termType: class` or `termType: value`.
