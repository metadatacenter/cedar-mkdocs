# Controlled Vocabularies

**Artifact and instance `type`**: `template`, `element`, `instance`, `element-instance`,
and the 25 field-type tokens.

**Field-type tokens**: `text-field`, `text-area-field`, `numeric-field`, `temporal-field`,
`controlled-term-field`, `radio-field`, `checkbox-field`, `single-select-list-field`,
`multi-select-list-field`, `link-field`, `ext-ror-field`, `ext-orcid-field`,
`ext-doi-field`, `ext-rrid-field`, `ext-pfas-field`, `ext-pubmed-field`,
`ext-nih-grant-id-field`, `phone-number-field`, `email-field`, `attribute-value-field`,
`static-rich-text`, `static-image`, `static-youtube-video`, `static-section-break`,
`static-page-break`.

**`status`**: `draft`, `published`.

**Numeric `datatype`**: `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`,
`xsd:float`, `xsd:double`.

**Temporal `datatype`**: `xsd:date`, `xsd:time`, `xsd:dateTime`.

**`granularity`**: `year`, `month`, `day`, `hour`, `minute`, `second`, `decimalSecond`.

**`inputTimeFormat`**: `12h`, `24h`.

**Value-specification `type`**: `ontology`, `branch`, `class`, `valueSet`.

**`termType`**: `class`, `value`.

**`action`**: `delete`, `move`.

An [action](../field-types/controlled-term-field.md#actions) uses `type: class` or
`type: value`. A `values` entry for a single member uses `type: class` with
`termType: class` or `termType: value`.
