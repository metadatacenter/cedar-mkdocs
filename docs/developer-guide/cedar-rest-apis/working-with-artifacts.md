# Working With Artifacts

## Understand What the API Stores

CEDAR has three closely related kinds of resources:

- **Templates, elements, and fields** describe the structure of metadata.
- **Value constraints** define reusable, versioned value rules (string, numeric, temporal, duration, boolean, or controlled-term) that fields can bind to by exact `(id, version)`.
- **Instances** contain the values entered using a template.

Every stored resource receives a stable CEDAR identifier. An instance also records the identifier
of the template it follows in `schema:isBasedOn`. Understanding that relationship is more useful
than memorizing route names: a typical integration first finds a template, retrieves it, creates an
instance that refers to it, validates the instance, and then stores it.

The API uses [CEDAR's native JSON representation](../../json-schema-spec/index.md)
by default. It also accepts and returns the
[CEDAR YAML representation](../../yaml-spec/index.md) when requests use `application/yaml` or
`application/x-yaml`. Send the desired representation in `Accept` and identify a request body with
`Content-Type`. The model is the same in either format; choose the representation that fits the
calling application.

## Find the Template You Need

Search returns resources the account is allowed to see. This example searches templates, with `*`
meaning all matching templates:

```bash
curl --get "$CEDAR_API/search" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  --data-urlencode "q=*" \
  --data-urlencode "resource_types=template"
```

Replace `*` with a title or other search text to narrow the result. Search can also include
elements, instances, and folders. Search is permission-scoped: the result contains only resources
that the account identified by the API key may read, including resources shared directly, through a
group, or through a folder. The result provides the stable identifiers needed for later requests.

Combine `category_id` with `sharing=shared-with-me` or `sharing=shared-with-everybody`
to return their intersection. Both `/search` and `/search-deep` apply these filters before sorting,
pagination and `totalCount`. Omitting `q` and supplying `q=*` produce the same matching set for
this combination. An unknown category returns an empty list with `totalCount: 0`.

```bash
curl --get "$CEDAR_API/search" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  --data-urlencode "category_id=<CATEGORY_ID>" \
  --data-urlencode "sharing=shared-with-everybody" \
  --data-urlencode "limit=20"
```

## Retrieve an Artifact

Retrieve a template by placing its URL-encoded identifier after the `templates` route:

```bash
curl "$CEDAR_API/templates/<URL_ENCODED_TEMPLATE_ID>" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Accept: application/json"
```

Use `template-elements` for an element, `template-fields` for a field, `value-constraints` for a
value constraint, and `template-instances` for an instance. These typed routes also accept the
identifier's bare UUID. Request
`application/yaml` instead when the YAML form is easier for the calling workflow to read or edit.
An instance's `schema:isBasedOn` value is the identifier of its template; URL-encode that value and
retrieve it through the `templates` route when an integration needs the definition that governs an
instance. Every artifact `GET`, including `/{id}/download`, also accepts `format=jsonld`, `json`,
`yaml`, or `rdf-nquad`. An explicit `format` takes precedence over `Accept`, even if that header
requests another representation. An unknown or repeated `format` returns 400.

`jsonld` preserves the stored document; `json` removes JSON-LD structure; `yaml` renders CEDAR YAML.
Use `compact=true` with YAML for its compact form. `rdf-nquad` returns N-Quads for instances.
Schema artifacts have no supported RDF mapping and return 406 for that format.

For an edit, request `format=jsonld` or full YAML. The simplified `format=json`
export loses JSON-LD information. [Compact YAML](../../yaml-spec/minimal-and-full.md)
omits nested identifiers and repository metadata, and `compact=true` is rejected
on writes. Use the full representation even when a compact read returned an ETag.

The response also carries an `ETag` header identifying the revision just read. Retain it alongside
the body when the retrieved artifact is about to be changed.

## Create and Validate Metadata

An instance must name its template in `schema:isBasedOn`. CEDAR also supplies its repository
identifier and provenance when the instance is stored. Include the following provenance properties
with `null` values in a new instance so the server can fill them in:

- `@id`
- `pav:createdOn`
- `pav:createdBy`
- `pav:lastUpdatedOn`
- `oslc:modifiedBy`

Validate the completed instance before storing it:

```bash
curl -X POST "$CEDAR_API/artifact-validations/instance" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  --data-binary @instance.json
```

Validation catches structural and value errors without creating a repository resource. A completed
validation returns 200 even when the artifact is invalid. Read the report before
attempting a write.

| Property | Type | How to use it |
| --- | --- | --- |
| `canSave` | Boolean | Whether the save policy permits this artifact. Authorization and concurrency checks still apply. |
| `isValid` | Boolean | Whether all requested checks passed without quality findings or unverified checks. |
| `validates` | String | `"true"` when there are no errors, even if warnings remain. Compare with the exact string. |
| `findings` | Array | Use stable rule codes, categories, JSON Pointer paths, and verification outcomes for application logic. |
| `errors`, `warnings` | Arrays | Inspect the diagnostics for corrections and quality issues. |

For example, an instance with a missing required answer can be structurally
saveable with `isValid` set to `false`. See [the save policy](../cedar-artifact-validation-architecture.md#structural-validity-quality-and-saving).

A JSON request may supply both the template and instance as
`{"schema": <template>, "instance": <instance>}`. A raw JSON-LD instance can have ordinary fields
named `schema` or `instance`; they remain part of that document. Only the surrounding composite
object treats those names as wrapper keys. If the composite omits `schema` or sets it to `null`,
the enclosed instance's `schema:isBasedOn` selects the stored template. Non-object composite
schemas or instances are refused with 400. YAML requests carry the artifact itself.
Declared field and element names such as `schema`, `schemaValue`, `pavilion`, and `schema:custom`
are legal. Exact metadata keys such as `schema:name` remain reserved. If a template child uses a
fixed context-prefix name such as `schema`, its property IRI must agree with that namespace's
existing binding (`http://schema.org/` for `schema`); the artifact libraries preserve the binding
and reject conflicting mappings. Element contexts retain their existing local scope.

Once validation passes, store the instance with:

```bash
curl -X POST "$CEDAR_API/template-instances?folder_id=<URL_ENCODED_FOLDER_ID>" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  --data-binary @instance.json
```

The folder identifier determines where the instance appears in Workspace. Omit `folder_id` to use
the account's home folder.

The same pattern creates templates, elements, and fields: validate at
`/artifact-validations/template`, `/artifact-validations/element`, or `/artifact-validations/field`,
then send it to `templates`, `template-elements`, or `template-fields`. The
[CEDAR Artifact Library](../cedar-artifact-library.md) and
[CEDAR Model TypeScript Library](../cedar-model-typescript-library.md) can construct those artifacts
without requiring application code to assemble the model by hand.

## Update an Existing Artifact

Replacing a stored artifact uses `PUT` on the route that retrieved it, and the request must carry
the artifact's current revision in an `If-Match` header:

```bash
curl -X PUT "$CEDAR_API/templates/<URL_ENCODED_TEMPLATE_ID>" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "7"' \
  --data-binary @updated-template.json
```

The server replaces the artifact only if it still holds the revision that validator identifies, so
a concurrent change by another client produces `412 Precondition Failed` instead of a lost update.
Deleting an artifact requires the same header, and an artifact's permissions are revisioned
separately from its content. [ETag Concurrency](etag-concurrency.md) gives the full rules, including
the responses a missing or stale validator produces.

To change a name, description, or sharing state without replacing the complete artifact, use the
PATCH routes in [Resource Changes and API Conventions](resource-changes.md).

## Read a Newly Created Draft

`POST /command/create-draft-artifact` creates a draft from a published template, element or field.
A successful response returns `201 Created`; its `Location` header is the new draft's canonical
read URL on the resource server. Follow that URL with the same authorization to retrieve the draft.
The URL uses the artifact's typed route (`templates`, `template-elements` or `template-fields`)
and encodes its identifier as needed. The retrieved document carries the requested `pav:version`,
`bibo:status: bibo:draft`, and the source identifier in `pav:previousVersion`.

## Value Constraints

A **value constraint** is a first-class, folder-placed, versioned REST resource under
`/value-constraints` (resource type `value-constraint`). Fields bind to a **published** revision by
exact `(id, version)` — using `_valueConstraintRef` in CEDAR JSON (schema version `1.7.0`) or
`constraint: { id, version }` in CEDAR YAML — and the server materializes the revision's rules onto
the stored JSON field.

### Feature Switches

Value-constraint writes are disabled by default on a deployment until explicitly enabled:

- `CEDAR_VALUE_CONSTRAINTS_DEFINITION_WRITES=true` enables creating, editing, publishing, and
  deleting value-constraint definitions.
- `CEDAR_VALUE_CONSTRAINTS_BINDING_WRITES=true` enables saving schema artifacts that create, change,
  or detach value-constraint bindings.

When a switch is off, writes fail with `403 Forbidden` and `errorReasonKey` set to
`definitionWritesDisabled` or `bindingWritesDisabled`. Read endpoints (`GET`) remain available.

### Endpoints

| Method & Path | Purpose |
| --- | --- |
| `POST /value-constraints?folder_id=<FOLDER_ID>` | Create a draft value constraint (JSON or YAML body). |
| `GET /value-constraints/{id}` | Retrieve a value constraint (`Accept` or `format=jsonld\|json\|yaml`; `rdf-nquad` returns `406`). |
| `GET /value-constraints/{id}/download` | Download a value constraint as an attachment. |
| `GET /value-constraints/{id}/details`, `/{id}/report`, `/{id}/versions` | Read metadata summary, artifact report, or version history. |
| `PUT /value-constraints/{id}` | Replace a draft (requires `If-Match`) or create a draft at a supplied UUID (without `If-Match`). Published revisions are immutable. |
| `PATCH /value-constraints/{id}` | Rename / update description (`application/merge-patch+json`, requires `If-Match`) or toggle `isOpen`. |
| `PATCH /value-constraints/{id}/publication` | Publish a draft at a requested `pav:version` (requires `If-Match`). |
| `GET` / `PUT /value-constraints/{id}/permissions` | Read or update resource permissions. |
| `DELETE /value-constraints/{id}` | Delete an unused revision (requires `If-Match`). Returns `409 Conflict` (`errorReasonKey: valueConstraintBinding`) if any saved field, element, or template binds to it. |

Create a draft value constraint in YAML and publish it:

```bash
curl -X POST "$CEDAR_API/value-constraints?folder_id=<URL_ENCODED_FOLDER_ID>" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/yaml" \
  -H "Accept: application/json" \
  --data-binary @specimen-code.yaml

curl -X PATCH "$CEDAR_API/value-constraints/<UUID>/publication" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "<ETAG>"' \
  -d '{"version":"1.0.0"}'
```

### Detaching a Binding From a Draft Schema

By default, a `PUT` that removes an existing `_valueConstraintRef` from a field, element, or
template is refused so clients cannot drop bindings accidentally. To intentionally detach one or
more bindings on a draft schema artifact (requiring `CEDAR_VALUE_CONSTRAINTS_BINDING_WRITES=true`),
pass `detach_bindings=true` on the `PUT` request:

```bash
curl -X PUT "$CEDAR_API/template-fields/<UUID>?detach_bindings=true" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "<ETAG>"' \
  --data-binary @detached-field.json
```
