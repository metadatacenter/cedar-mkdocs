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
| Set an artifact DOI | `PATCH /{artifact-collection}/{id}/annotations` | `{"doi":"https://doi.org/10.1234/abc"}` |
| Publish a schema artifact | `PATCH /{schema-collection}/{id}/publication` | `{"newVersion":"1.0.0"}` |

`collection` is `folders`, `templates`, `template-elements`, `template-fields`,
`value-constraints`, or `template-instances`. Artifact collections exclude folders; schema
collections also exclude instances. Value constraints have no DOI annotation route. The path
supplies the resource identifier, so these bodies do not include `@id`.
The open-state body is separate from the name/description body; mixing them is rejected.

The DOI route takes a request body with one member, `doi`. In the stored artifact,
each [annotation key](../../json-schema-spec/semantics.md#annotations) must be a
standalone absolute IRI accepted by CEDAR. The DOI property is `https://datacite.com/doi`.
Its value is a link (`@id`). An annotation with a text value uses `@value`.
This excerpt shows the annotation and its mapping in the artifact.

```json
{
  "@context": {"_annotations": "@nest"},
  "_annotations": {
    "https://datacite.com/doi": {
      "@id": "https://doi.org/10.1234/abc"
    }
  }
}
```

For a description update, read the template and send its ETag in `If-Match`.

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

On `POST /artifact-conversions`, standalone value constraints may be submitted as JSON or as full
or minimal YAML (compact YAML returns 400) and can be converted to `jsonld`, `json`, or full or
compact `yaml` via the `format` and `compact` query parameters or the `Accept` header; requesting
`rdf-nquad` returns 406 because value constraints have no RDF N-Quads representation. Verified JSON
fields, elements, and templates that carry value-constraint bindings can also be converted to full
or compact YAML. All other artifact types must be submitted as JSON — non-object JSON or
unconvertible JSON-LD returns 400 — and convert to `jsonld`, `json`, or `rdf-nquad` (to fetch a
stored artifact as YAML, call its `GET` endpoint with `format=yaml`).

The older command routes (`/command/validate`, `/command/convert`,
`/command/check-update-template/{id}`, `/command/publish-create-draft-template/{id}`,
`/command/inclusions-subgraph-preview`, and `/command/inclusions-subgraph-update`) were retired in
3.0.6, as were the legacy rename, ownership, DOI, and publication command routes now handled by the
`PATCH` endpoints above.

## Categories and Users

Attach or detach categories on an artifact with `POST /command/attach-categories` and
`POST /command/detach-categories`, which check permissions before making any change. An artifact
may belong to both a category and its subcategories; attempting to attach a category that is already
attached returns `409 Conflict` (`categoryAlreadyAttached`), and the root category cannot be
attached (`400`). Categories do not support an `attachable` flag (sending one returns `400`), and
each node returned by `GET /categories/tree` includes `currentUserPermissions`.

`GET /users` on the resource server returns a paged list of users ordered by identifier — or
filtered and ordered by name when `q` is supplied — with email addresses omitted.

## Terminology Parameters

Query strings on the terminology API use snake_case parameter names (`source_acronym`,
`version_id`, `property_iri`, and `term_iri`), while JSON request and response bodies use camelCase
(`sourceAcronym`, `versionId`, `propertyIri`, and `termIri`). Keep each spelling to its own layer
rather than reusing query-string names inside JSON bodies or artifact documents.

The BioPortal-prefixed routes include `/bioportal/property-search` and
`/bioportal/search?source_acronym=...&term_iri=...` (note that the search parameter `sources` has a
distinct meaning and is not an alias for `source_acronym`). Local release lookup is consolidated
under `GET /versions/current`, which accepts `source_acronym`, `term_iri`, or `collection` (plus
an optional `source_system`, defaulting to `bioportal`), or `source_acronym` together with
`term_iri` to find the latest local release of that source containing that exact term.

Starting in 3.0.6, `GET /search/hierarchy` rejects legacy camelCase query parameters with 400, and
`POST /bioportal/validate-term` rejects the former `iri` request key. Send `termIri` (or `system`
and `code`, with optional `version` and `codeMapping`) alongside `valueConstraints`, while keeping
`termUri` inside any `_valueConstraints.actions` entries where the artifact model requires it.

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

In the response, `status` reports the verification outcome: `passed` and `failed` indicate a
definitive membership decision, whereas `notChecked` and `unavailable` mean the service could not
determine membership (for instance, when a requested pinned release is unavailable). When checking
by `system` and `code`, `resolution` reports the resolved release and `codeMapping`, and an
ambiguous code returns `controlledTermCodeAmbiguous` alongside the matching `candidates`. Requests
that hit a rate limit — including upstream BioPortal limits — return `429 Too Many Requests` with a
`Retry-After` header. See
[Controlled Terms and External Authorities](../cedar-artifact-validation-architecture.md#controlled-terms-and-external-authorities)
for how these outcomes affect saving.

### Retrieve a Class

When calling `GET /bioportal/ontologies/{acronym}/classes/{id}`, percent-encode the full term IRI
as a single path segment, encoding any literal `%` as `%25` so that `+`, `%2B`, `%25`, and `%2F`
stay distinct after the single path decode. For locally served ontologies, an optional BCP 47 `lang`
query parameter (such as `fr`) selects the preferred label language (it is ignored for requests
proxied to BioPortal; `POST /bioportal/integrated-search` accepts the same `lang` parameter). A
found class returns 200 with its identifier and label, a term missing from a known local ontology
returns 404 with the standard CEDAR JSON error body, and backend or upstream failures return their
corresponding server error responses.

## Request Bodies and Field Types

Both inclusion-subgraph endpoints require a JSON object body and reject a literal JSON `null` with
400 and the standard error body.

Creating or replacing a folder, category, or group requires string values for `schema:name` and
`schema:description` (an empty description `""` is allowed); numbers, booleans, arrays, and objects
are rejected with 400 rather than converted to strings. Merge-patch updates
(`application/merge-patch+json`) on folders, artifacts, categories, and groups follow the same type
rules: omitting a property leaves it unchanged, setting `schema:description` to `null` clears the
description, setting `schema:name` to `null` is rejected, and conditional updates require the
current ETag in `If-Match`.

On the Messaging service, `POST /messages` requires `application/json` (other media types return
415 and a literal `null` returns 400) and responds with `201 Created`, `Location`, and `ETag`.
`PATCH /messages/{id}` requires `application/merge-patch+json` and the message's current ETag in
`If-Match`.
