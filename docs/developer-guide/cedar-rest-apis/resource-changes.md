# Resource Changes and API Conventions

These examples use the CEDAR 3.0.13 resource and terminology APIs. Check the
target deployment's [interactive reference](interactive-api.md) before migrating
a client from an earlier release.

## Names and Identifiers

Paths use lowercase words separated by hyphens, such as `/template-instances` and
`/artifact-validations`. Query parameters use underscores, such as `folder_id` and
`resource_types`. JSON operation options use camelCase, such as `newOwnerId`. Artifact and
resource properties retain their model names, including `@id`, `schema:name`, and `schema:description`.

Artifact, folder, group, and category routes accept either a bare UUID or the full stored IRI,
percent-encoded as one path segment. Both forms address the same resource and revision, including
group membership and category permissions. An ETag read through either address works with the
other; authorization, ownership, and conditional-write rules are identical.

The matching type-qualified selector also works as one encoded path segment, for example
`groups%2F<UUID>` on a group route or `categories%2F<UUID>` on a category route. A selector naming
the wrong resource type is rejected with 400. A full IRI is preserved exactly, including its host;
UUID shorthand resolves within the current deployment and must not be used to retarget a historical
IRI. Responses retain the stored full IRI. The dedicated `/categories/root` and `/categories/tree`
reads and protections for the root category and built-in groups are unchanged.

This path convention does not change identifiers inside JSON bodies. Preserve identifiers returned
by the API there. User and terminology routes have their own identifier types, described in their
interactive references.

## Partial Resource Changes

`PUT` replaces a resource's writable representation; `PATCH` changes selected properties.
On the resource API, use these routes:

| Operation | Request | JSON Body |
| --- | --- | --- |
| Change a name or description | `PATCH /{collection}/{id}` (`application/merge-patch+json`) | `{"schema:name":"New name"}` and/or `schema:description` |
| Change open access | `PATCH /{collection}/{id}` (`application/merge-patch+json`) | `{"isOpen":true}` or `{"isOpen":false}` |
| Update category metadata | `PATCH /categories/{id}` (`application/merge-patch+json`) | Any subset of `schema:name`, `schema:description`, `schema:identifier` |
| Transfer ownership | `PATCH /{collection}/{id}/permissions` | `{"newOwnerId":"<USER_IRI>"}` |
| Transfer category ownership | `PATCH /categories/{id}/permissions` | `{"newOwnerId":"<USER_IRI>"}` |
| Set an artifact DOI | `PATCH /{artifact-collection}/{id}/annotations` | `{"doi":"<DOI>"}` |
| Publish a schema artifact | `PATCH /{schema-collection}/{id}/publication` | `{"newVersion":"1.0.0"}` |

`collection` is `folders`, `templates`, `template-elements`, `template-fields`,
`value-constraints`, or `template-instances`. Artifact collections exclude folders; schema
collections also exclude instances. Value constraints have no DOI annotation route. The path
supplies the resource identifier, so these bodies do not include `@id`.
The open-state body is separate from the name/description body; mixing them is rejected.

For example, after reading a template and retaining its ETag:

```bash
curl -X PATCH "$CEDAR_API/templates/<URL_ENCODED_TEMPLATE_ID>" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/merge-patch+json" \
  -H 'If-Match: "7"' \
  --data '{"schema:description":"Updated description"}'
```

Rename, description, open-state, publication, and DOI annotation changes use the artifact or folder
ETag in `If-Match`. Ownership changes use the **permissions** ETag from `GET .../permissions`.
Replacing grants still uses `PUT .../permissions`; ownership transfer uses PATCH. See
[ETag Concurrency](etag-concurrency.md). Publication is owner-only. A DOI annotation is immutable
once set, and repeating the same DOI is idempotent. Their endpoint descriptions specify their
individual authorization and response rules.

## Validation, Conversion, and Drafts

| Operation | Current Request | Input |
| --- | --- | --- |
| Validate without storing | `POST /artifact-validations/{resource_type}` | Artifact JSON or YAML; type is `template`, `element`, `field`, `instance`, or `value-constraint` |
| Convert a supplied artifact | `POST /artifact-conversions?format=json` | JSON artifact, or full/minimal YAML for a standalone value constraint; formats are `jsonld`, `json`, `rdf-nquad`, and `yaml` (with optional `compact=true`) for value constraints or bound schemas |
| Check a proposed template update | `POST /template-update-checks/{id}` | Proposed template |
| Publish and create a template draft | `POST /template-drafts/{id}` (requires `If-Match`) | `template`, with optional `newFolderName` and `draftId` |
| Preview the inclusion subgraph | `POST /inclusion-subgraphs/query` | Inclusion query body described in Swagger |
| Update the inclusion subgraph | `POST /command/update-inclusion-subgraph` | Update body described in Swagger |
| Preview or run recursive folder deletion | `GET` and `POST /folders/{id}/deletion` | `GET` returns the deletion inventory, blockers, and a confirmation token; `POST` submits that token |

On `POST /artifact-conversions`, standalone value constraints accept JSON or full/minimal YAML
(compact YAML is refused with 400) and convert to `jsonld`, `json`, or full/compact `yaml` via
`format`/`compact` or `Accept` (they have no `rdf-nquad` form and return 406 for it). Verified JSON
fields, elements, and templates with value-constraint bindings also support full or compact `yaml`
output. Other artifacts must be sent as JSON (non-object JSON or unconvertible JSON-LD returns 400)
and convert to `jsonld`, `json`, or `rdf-nquad`; use an artifact `GET` with `format=yaml` to
retrieve stored content as YAML. The replaced `/command/validate`, `/command/convert`,
`/command/check-update-template/{id}`, `/command/publish-create-draft-template/{id}`,
`/command/inclusions-subgraph-preview`, and `/command/inclusions-subgraph-update` routes were
withdrawn starting in 3.0.6. The former rename, ownership, DOI, and publication
command routes are likewise replaced by the PATCH routes above.

## Categories and Users

Attach or detach categories on an artifact with `POST /command/attach-categories` and
`POST /command/detach-categories`. Authorization is checked before any change is applied. An
artifact may carry a category together with its subcategories; attaching a category that is already
attached returns `409 Conflict` (`categoryAlreadyAttached`), and the root category cannot be
attached (`400`). Categories have no `attachable` flag (sending one is refused with `400`).
`GET /categories/tree` includes `currentUserPermissions` on each node.

`GET /users` on the resource server returns a paged list of users, ordered by identifier, or
filtered and ordered by name when `q` is supplied. Email addresses are omitted from the listing.

## Terminology Parameters

The terminology API uses `source_acronym`, `version_id`, `property_iri`, and `term_iri` in query
strings where those concepts are accepted. JSON bodies use `sourceAcronym`, `versionId`,
`propertyIri`, and `termIri`. Do not apply query-string spelling to a JSON body or artifact model.

The first-generation BioPortal routes use `/bioportal/property-search` and
`/bioportal/search?source_acronym=...&term_iri=...`. The search parameter `sources` retains its
separate meaning; it is not an alias for `source_acronym`. Current local release resolution is
unified under `GET /versions/current`, which accepts one of `source_acronym`, `term_iri`, or
`collection` (with optional `source_system`, defaulting to `bioportal`), or `source_acronym`
together with `term_iri` to resolve that source's latest local release only when it contains that
exact term.

Since 3.0.6, the hierarchy endpoint (`GET /search/hierarchy`) rejects the former camelCase query
parameters with HTTP 400. `POST /bioportal/validate-term` also rejects the old `iri` request
key. Use `termIri` (or `system` and `code`, with optional `version` and `codeMapping`) with
`valueConstraints`. Preserve the model's `termUri` inside
an action. These names apply at different levels.

### Verify a Term

Use the [terminology service address](authentication.md) to check the exact
term (by `termIri`, or by `system` and `code` with optional `version` and `codeMapping`) against
the field's constraints. In the request body, `valueConstraints`
contains the contents of the field's `_valueConstraints` object — either grouped constraints
(`ontologies`, `branches`, `classes`, `valueSets`, optional `actions`) or a composed rule
(`values` and optional `exclude`), with optional `includeInactive` and branch operators (`is-a`,
`descendant-of`, `descendant-leaf`). This example
checks membership in the Cell Ontology.

```bash
curl "$CEDAR_TERMINOLOGY_API/bioportal/validate-term" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  --data '{
    "termIri": "http://purl.obolibrary.org/obo/CL_0000000",
    "valueConstraints": {
      "ontologies": [{
        "acronym": "CL",
        "name": "Cell Ontology",
        "uri": "https://data.bioontology.org/ontologies/CL"
      }],
      "branches": [],
      "classes": [],
      "valueSets": []
    }
  }'
```

Read `status` in the response. `passed` and `failed` report a membership
decision. `notChecked` and `unavailable` mean the service could not establish
one. For example, an unavailable pinned release yields `unavailable` on this
endpoint. For `system` and `code` checks, `resolution` reports the release and
`codeMapping` used, and ambiguous codes return `controlledTermCodeAmbiguous`
with `candidates`. Rate-limited requests — including upstream BioPortal
rate-limit refusals — answer `429 Too Many Requests` with a `Retry-After`
header. See [Controlled Terms and External Authorities](../cedar-artifact-validation-architecture.md#controlled-terms-and-external-authorities)
for how those outcomes affect saving.

### Retrieve a Class

For `GET /bioportal/ontologies/{acronym}/classes/{id}`, percent-encode the full term IRI as one
path segment, including `%25` for a literal percent sign. Literal `+`, `%2B`, `%25` and `%2F`
remain distinct identifiers after that single transport decode. An optional `lang` query parameter
(BCP 47 tag, such as `fr`) selects the returned label language for locally served ontologies and is
ignored for BioPortal-proxied ones; `POST /bioportal/integrated-search` accepts the same `lang`
parameter. An existing locally served class
returns 200 with its identifier and label. A term
absent from a known local ontology returns 404 with the standard CEDAR JSON error body;
backend and upstream failures retain their distinct error responses.

## Request Bodies and Field Types

The inclusion-subgraph query and update operations require a JSON object. A literal JSON `null`
body is refused with HTTP 400 and the normal JSON error envelope.

Folder, category, and group creates and replacements require string values for `schema:name` and
`schema:description`. Numbers, booleans, arrays and objects are refused with 400 before storage;
values are not converted to strings. An empty description (`""`) remains valid. Merge-patch
updates (`application/merge-patch+json`) on folders, artifacts, categories, and groups also require
strings when these properties have values: omitting a property preserves it,
`schema:description: null` removes the description, and a null name is refused. Conditional updates
require the current ETag in `If-Match`.

On the Messaging service, `POST /messages` accepts `application/json` and returns `201 Created`
with `Location` and `ETag`. A different media type is refused with 415, and a literal JSON `null`
is refused with 400. `PATCH /messages/{id}` requires `application/merge-patch+json` and the
message's current ETag in `If-Match`.
