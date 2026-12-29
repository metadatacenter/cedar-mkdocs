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
elements, fields, value constraints, instances, and folders (`resource_types` accepts `folder`,
`field`, `element`, `template`, `instance`, and `value-constraint`). Search is permission-scoped:
the result contains only resources that the account identified by the API key may read, including
resources shared directly, through a group, or through a folder. The result provides the stable
identifiers needed for later requests.

`/search` and `/search-deep` also accept `is_based_on` to list instances of a specific template
revision (optionally narrowed with `boolean_path` and `boolean_answer`), and ISO-8601
`modified_after` (inclusive) and `modified_before` (exclusive) bounds.

Combine `category_id` with `sharing=shared-with-me` or `sharing=shared-with-everybody`
to return their intersection. Both `/search` and `/search-deep` apply these filters before sorting,
pagination and `totalCount`. Omitting `q` and supplying `q=*` produce the same matching set for
this combination. An unknown category returns an empty list with `totalCount: 0`. A `category_id`
that is not the full identifier of a category, such as a UUID alone, returns `400 Bad Request`.

```bash
curl --get "$CEDAR_API/search" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  --data-urlencode "category_id=<CATEGORY_ID>" \
  --data-urlencode "sharing=shared-with-everybody" \
  --data-urlencode "limit=20"
```

`GET /folders/{id}/contents` and `GET /folders/{id}/contents-extract` also take `category_id`,
`modified_after`, and `modified_before`. When `category_id` is supplied, the response holds the
artifacts directly in the folder that have the category or any category beneath it. It contains no
folders, because a folder has no categories.

A request address can be up to 8 KB long, including the encoded search text. A longer one returns
`414` with a CEDAR error as its body.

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

The response also carries an `ETag` header identifying the revision and representation just read.
Retain it alongside the body when the retrieved artifact is about to be changed. Every artifact
`GET` and `/{id}/download` also honors `If-None-Match`: sending a matching `ETag` returns
`304 Not Modified` when that representation has not changed.

To list the metadata instances based on a template revision, use `GET /templates/{id}/references`.
It returns `totalCount`, `restrictedCount` for unreadable instances, and up to 50 readable
`instances` without disclosing identifiers or names of unreadable ones.

## Create and Validate Metadata

An instance must name its template in `schema:isBasedOn`. Creating an instance, updating it to a
different template, or validating it against a stored template requires read access to that
template. CEDAR also supplies its repository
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

A JSON request can also submit both the template and instance together as
`{"schema": <template>, "instance": <instance>}` (when `schema` is omitted or `null`, the server
loads the stored template named by the instance's `schema:isBasedOn`; non-object values return
400). Those wrapper keys apply only to the outer object — a raw JSON-LD instance can still have
ordinary fields named `schema` or `instance`, while YAML requests always send the artifact body
directly. Child keys such as `schema` or `schema:custom` are valid, whereas CEDAR's reserved
metadata keys (like `schema:name`) remain unavailable; if a template child uses one of CEDAR's
standard `@context` prefix names such as `schema`, its property IRI must match that namespace
(`http://schema.org/`), while nested element contexts keep their own local scope.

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

The name of an artifact, folder, category, or group can have up to 1,000 characters. A create,
replacement, rename, or copy that gives a longer name returns `400 Bad Request`, and nothing is
stored.

## Create and Read a Draft

Publishing a template, element, field, or value constraint locks its content. To change it, create
a draft that succeeds it with `POST /command/create-draft-artifact`:

```bash
curl -i -X POST "$CEDAR_API/command/create-draft-artifact" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  --data '{
    "@id": "<PUBLISHED_ARTIFACT_ID>",
    "newVersion": "1.1.0",
    "folderId": "<FOLDER_ID>",
    "propagateSharing": true,
    "draftId": "<NEW_DRAFT_ID>"
  }'
```

`@id` identifies the published source. `newVersion` sets the draft's `pav:version` and must be
greater than the source's version. `folderId` selects the folder that receives the draft, and
`propagateSharing` copies the source's sharing settings to it. For a template, an optional
`newFolderName` names a new folder that receives copies of its instances as instances of the draft.
The body accepts no other key.

`draftId` is optional. It sets the draft's full identifier, which must belong to
the source's collection, such as `https://repo.metadatacenter.org/value-constraints/<UUID>` for a
value constraint. Without it, the server chooses the identifier. A client that chooses the
identifier can recover from a lost response by reading the draft at that identifier. Repeating the
request instead returns `409 Conflict` without writing anything, because the identifier is already
taken. A published value constraint can have only one successor, so a request for a second one
also returns `409 Conflict`.

A successful response returns `201 Created`. Its `Location` header is the new draft's canonical
read URL on the resource server. Follow that URL with the same authorization to retrieve the draft.
The URL uses the artifact's typed route (`templates`, `template-elements`, `template-fields`, or
`value-constraints`) and encodes its identifier as needed. The retrieved document carries the
requested `pav:version`, `bibo:status: bibo:draft`, and the source identifier in
`pav:previousVersion`.

## Value Constraints

A **value constraint** is a first-class, folder-placed, versioned REST resource under
`/value-constraints` (resource type `value-constraint`). Fields bind to a **published** revision by
exact `(id, version)` — using `_valueConstraintRef` in CEDAR JSON (schema version `1.7.0`) or
`constraint: { id, version }` in CEDAR YAML — and the server materializes the revision's rules onto
the stored JSON field.

### Feature Switches

Three deployment switches govern value-constraint writes. All three are on by default. An operator
can turn one off as an emergency stop by setting its environment variable to `false`.

| Environment Variable | Default | Writes It Governs |
| --- | --- | --- |
| `CEDAR_VALUE_CONSTRAINTS_DEFINITION_WRITES` | `true` | Creating, copying, replacing, renaming, publishing, drafting, and deleting value constraints |
| `CEDAR_VALUE_CONSTRAINTS_BINDING_WRITES` | `true` | Saving a field, element, or template that creates, changes, or detaches a value-constraint binding |
| `CEDAR_VALUE_CONSTRAINTS_COMPOSITION` | `true` | Storing or validating a definition that states an intersection, a reference to another value constraint, or an exclusion |

A switch set to `false` refuses the writes it governs with `403 Forbidden`, and nothing is written.
The error's `errorReasonKey` is `definitionWritesDisabled`, `bindingWritesDisabled`, or
`compositionDisabled` respectively. Reads never depend on a switch. With composition off, a flat
definition can still be written, and every stored definition, composed or not, can still be read.
Changing the sharing, ownership, or open state of a value constraint does not depend on the
definition switch. [Compose Controlled-Term Rules](../../cedar-embeddable-value-constraint-designer/composition-and-revisions.md#compose-controlled-term-rules)
describes intersections, references, and exclusions.

### Manage a Value Constraint

A value constraint follows the lifecycle of a field. A client creates a draft at version `0.0.1`,
replaces it under `If-Match` while editing, and publishes it at a chosen version. Each revision has
its own identifier. A later version starts as a successor draft, created as
[Create and Read a Draft](#create-and-read-a-draft) describes.

| Method and Path | Purpose |
| --- | --- |
| `POST /value-constraints?folder_id=<FOLDER_ID>` | Create a draft at version `0.0.1` from a JSON or YAML body. |
| `POST /artifact-validations/value-constraint` | Validate a definition without storing it, applying the composition switch and checking the value constraints it references, as a create does. |
| `GET /value-constraints/{id}` | Retrieve a value constraint (`Accept` or `format=jsonld\|json\|yaml`; `rdf-nquad` returns `406`). |
| `GET /value-constraints/{id}/download` | Download a value constraint as an attachment (`format=jsonld\|json\|yaml`, or `fhir-r4\|fhir-r5` for coded constraints). |
| `GET /value-constraints/{id}/details`, `/{id}/report`, `/{id}/versions` | Read the metadata summary, the artifact report, or the version history. The history lists revisions newest first under `resources`. |
| `PUT /value-constraints/{id}` | Replace a draft (requires `If-Match`) or create a draft at a supplied UUID (without `If-Match`). Published revisions are immutable. |
| `PATCH /value-constraints/{id}` | Change the name or description (`application/merge-patch+json`, requires `If-Match`), or the open state with `isOpen`. |
| `PATCH /value-constraints/{id}/publication` | Publish a draft at the version in `newVersion` (requires `If-Match`). |
| `POST /command/create-draft-artifact` | Create a successor draft of a published revision. |
| `GET`, `PUT`, `PATCH /value-constraints/{id}/permissions` | Read or replace grants, or transfer ownership. |
| `DELETE /value-constraints/{id}` | Delete an unused revision (requires `If-Match`). Returns `409 Conflict` while a saved field, element, template, or value constraint references the revision, or while it has a successor. The refusal does not identify the dependent. |

Create a draft value constraint in YAML, then publish it with the `ETag` the create returned:

```bash
curl -i -X POST "$CEDAR_API/value-constraints?folder_id=<URL_ENCODED_FOLDER_ID>" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/yaml" \
  -H "Accept: application/json" \
  --data-binary @specimen-code.yaml

curl -X PATCH "$CEDAR_API/value-constraints/<UUID>/publication" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "<ETAG>"' \
  -d '{"newVersion":"1.0.0"}'
```

The publication body accepts only `newVersion`. Any other key, including `version`, is refused.

### Read an Exact Published Revision

A binding identifies a revision by `(id, version)`. To confirm that an identifier names a published
revision at exactly that version, add `exact_version` to the read:

```bash
curl "$CEDAR_API/value-constraints/<UUID>?exact_version=1.0.0" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Accept: application/json"
```

The route checks the caller's read access first. It then returns the revision only if it is
published at exactly that version. A draft, another version, a blank, repeated, or malformed
`exact_version`, or sending `exact_version` together with `version` all return the same
`404 Not Found`. Content negotiation and `If-None-Match` conditional reads work as for any artifact
`GET` or `/download`.

### Find Value Constraints

Search finds value constraints with `resource_types=value-constraint`. Each value-constraint result
carries its `datatype`, such as `iri` for a coded value constraint or `xsd:duration` for a duration,
so a client can choose one whose datatype suits a field. The optional `datatype` parameter narrows
the result to one datatype or a comma-separated list of them. This request lists the published
coded value constraints the account can read:

```bash
curl --get "$CEDAR_API/search" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  --data-urlencode "q=*" \
  --data-urlencode "resource_types=value-constraint" \
  --data-urlencode "publication_status=bibo:published" \
  --data-urlencode "datatype=iri"
```

`/search-deep` accepts the same parameter. A value constraint indexed before its deployment added
`datatype` has no `datatype` in its result, and no `datatype` filter matches it until the search
index is rebuilt.

A query can also name an answer. `[pv]` before a word or a quoted phrase finds value constraints
and fields whose listed or locally expanded (up to 1,000 terms) answers match that label, code,
CURIE, IRI, or terminology synonym. `[pv]=` matches a whole answer, code, CURIE, or IRI. Preferred
labels rank ahead of synonyms, exact-case IRIs rank ahead of case-insensitive matches, and in
default best-match order standalone value constraints and compact lists rank ahead of bound fields
and catch-all lists.

To filter by exact or bounded answer cardinality, add `value_count` or `min_values`/`max_values`
(each an integer ≥ 1, counted before paging). This request finds standalone value constraints whose
entire answer set is exactly *Yes* and *No*:

```bash
curl --get "$CEDAR_API/search" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  --data-urlencode 'q=[pv]=Yes AND [pv]=No' \
  --data-urlencode "resource_types=value-constraint" \
  --data-urlencode "value_count=2"
```

`/search-deep` (including continuations) accepts the same cardinality parameters. `value_count`
cannot be combined with `min_values` or `max_values`, `min_values` cannot exceed `max_values`, and
none of them can be combined with `id`, `is_based_on`, or `mode` (invalid combinations return
`400 Bad Request`). Constraints exceeding the 1,000-term indexing cap have no indexed `valueCount`
and do not match cardinality filters.

Each indexed value-constraint or field hit carries `valueCount` when known and, for `[pv]` queries,
up to three `matchedValues` snippets showing which answers matched without returning the full list.
`[pv]` with no answer directly after it returns `400 Bad Request`.
[Finding Resources](../../user-guide/finding-resources.md#advanced-searching-listed-answers)
describes the query forms.

### List the Schemas That Use a Revision

`GET /value-constraints/{id}/references` lists the saved fields, elements, templates, and value
constraints that bind or reference a revision. The caller needs read access to that revision, and
the list is permission-scoped. `totalCount` counts every dependent, `restrictedCount` counts those
the caller cannot read, and `references` describes only the readable ones. A caller who can read
one of two dependents receives:

```json
{
  "totalCount": 2,
  "restrictedCount": 1,
  "references": [
    {
      "@id": "https://repo.metadatacenter.org/template-fields/<UUID>",
      "resourceType": "field",
      "schema:name": "Specimen type",
      "pav:version": "1.0.0",
      "bibo:status": "bibo:published"
    }
  ]
}
```

An unreadable dependent never appears by identifier or name, and a property without a value is
omitted. The response carries `Cache-Control: no-store`. When the reference inventory cannot be
read, the route returns `503 Service Unavailable`.

### Evaluate Coded Rules

A coded value constraint, whose `datatype` is `iri`, admits a set of terms. Three routes evaluate
that set on the terminology server: expansion lists the terms, term validation checks one term, and
a diff compares the terms two value constraints admit.

Each route requires read access to the value constraints it names. Every reference a definition
states, at any depth, resolves as the exact published revision it identifies, whether or not the
caller can read that revision. The answer holds only terms, never the identity or metadata of a
referenced value constraint. The terminology server evaluates the rules from its local terminology
snapshots alone, and the route returns its answer unchanged with `Cache-Control: no-store`. A value
constraint of another datatype returns `400` with `errorReasonKey` set to `incompatible-datatype`.
When the terminology server cannot be reached, the route returns `503 Service Unavailable`.

#### List Admitted Terms

`GET /value-constraints/{id}/expand` returns one page of the admitted terms:

```bash
curl --get "$CEDAR_API/value-constraints/<UUID>/expand" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  --data-urlencode "filter=carcinoma" \
  --data-urlencode "limit=50" \
  --data-urlencode "activeOnly=true"
```

Every query parameter is optional. Unlike most query parameters, `activeOnly` is camelCase.

| Parameter | Meaning |
| --- | --- |
| `filter` | Keeps the terms whose displayed label, IRI, or code contains this text, ignoring case. |
| `limit` | The page size, from 1 to 200. Defaults to 50. |
| `count` | Another name for `limit`. A request that sends both must give them the same value. |
| `offset` | How many terms of the ordered expansion to skip. Defaults to 0. |
| `activeOnly` | With `true`, leaves out every term its source marks obsolete. Defaults to `false`. |
| `lang` | A BCP 47 language tag, such as `fr`. Each term displays its label in that language when its release holds one. |

A malformed or out-of-range parameter returns `400`. The response gives `status` (`complete`, or
`unavailable` when a source, release, or reference cannot be read locally), `total` (the matching
terms, counted up to a ceiling of 50,000), `totalCapped`, `offset`, `limit`, the page in `members`,
and `diagnostics`, which explains an unavailable or capped answer. Each member carries `iri`,
`code`, `display`, `system`, `version`, `inactive`, and `sourceAcronym`. Members are ordered active
before inactive, then by label ignoring case, then by IRI.

An open value constraint, or one inside an open folder, can also be read at
`GET /open/value-constraints/{id}`, downloaded at `GET /open/value-constraints/{id}/download`, and
expanded anonymously at `GET /open/value-constraints/{id}/expand` with the same parameters. The
expand route decides openness
before it reads any parameter, and user credentials never broaden it. A value constraint that is not
open returns `401` whatever the parameters, while an open one with a malformed or out-of-range
parameter returns `400`. An unknown identifier returns `404`. Every answer from this route,
including a refusal, carries `Cache-Control: no-store`, because openness can be revoked at any
time. The OpenView service relays these routes at `/value-constraints/{id}`,
`/value-constraints/{id}/download`, and `/value-constraints/{id}/expand`, forwarding only the
declared parameters and no credential.

#### Check a Term

`POST /value-constraints/{id}/validate-term` checks whether the value constraint admits one term.
The JSON body identifies the term in one of two forms: `termIri` alone, or `system` and `code` with
an optional `version` and optional `codeMapping`.

```bash
curl -X POST "$CEDAR_API/value-constraints/<UUID>/validate-term" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  --data '{"system":"http://purl.obolibrary.org/obo/hp.owl","code":"HP:0000118"}'
```

`system` is a canonical code-system URI (which may carry an inline `|version`) or the acronym of a
locally served vocabulary. `version` selects a release by identifier, tag, or release date. Without
it, the latest release the terminology server holds is read. `codeMapping` accepts either the
mapping identifier or the full object reported under `resolution.codeMapping` by an earlier check,
re-resolving the code under that mapping (or reporting `unavailable` if the mapping is no longer
held); a full `codeMapping` object names its release, so `version` may be omitted. A body that sends
`termIri` together with `system`, `code`, `version`, or `codeMapping`, sends neither form, or holds
any other key returns `400`.

The response gives `status`, `code`, `message`, and `iri` (the term that was checked, or `null` when
a code resolved to no unique term). For `system` and `code` checks, `resolution` reports the release
and `codeMapping` used. When a code matches several terms, the check fails with
`controlledTermCodeAmbiguous`, `iri` is `null`, and `candidates` lists each matching term with the
status it would receive. `status` is
`passed` when the value constraint admits the term, `failed` when it does not, `notChecked` when it
states no constraint, and `unavailable` when the answer cannot be established, for example because
the terminology server does not hold a release the rules need. An unavailable release never yields
`failed`. This semantic check is separate from structural validity and from the save policy.

#### Compare Two Value Constraints

`GET /value-constraints/{id}/diff` reports how the terms the value constraint in the path admits
differ from those admitted by the value constraint in the required `against` parameter. `against`
is the before side, and the path names the after side, so `added` lists the terms only the path's
value constraint admits. Send `against` as a bare UUID or a URL-encoded full IRI. The optional
`lang` parameter compares and reports labels in that language. Both value constraints must be
readable and coded. A missing `against` returns `400`.

```bash
curl --get "$CEDAR_API/value-constraints/<NEW_UUID>/diff" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  --data-urlencode "against=<PREVIOUS_UUID>"
```

`status` is `complete`, or `unavailable` when either side cannot be read locally or exceeds the
expansion ceiling of 50,000 terms. An unavailable diff has empty lists, and `diagnostics` explains
it. The exact counts are `beforeTotal`, `afterTotal`, `sharedCount`, `addedCount`, `removedCount`,
`newlyObsoleteCount`, `labelsChangedCount`, `pathsChangedCount`, and `metadataChangedCount`. The
lists `added`, `removed`, `newlyObsolete`, `labelsChanged`, `pathsChanged`, and `metadataChanged`
hold at most 5,000 entries each, and `truncated` reports that one was cut. `totalCapped` reports a
side above the ceiling.

### Export as a FHIR ValueSet

A coded value constraint (`datatype: iri`) can be downloaded as a FHIR R4 or FHIR R5 ValueSet JSON
attachment by passing `format=fhir-r4` or `format=fhir-r5` to the download route:

```bash
curl "$CEDAR_API/value-constraints/<UUID>/download?format=fhir-r4" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -o value-set-r4.json
```

The response has content type `application/fhir+json; fhirVersion=4.0` (or `5.0` for `fhir-r5`)
and `Cache-Control: no-store`. Three headers summarize the conversion:

- `X-Cedar-Fhir-Fidelity` — whether the rules converted without loss or with approximations.
- `X-Cedar-Fhir-Pin-Precision-Loss` — whether exact CEDAR release pins had to be widened.
- `X-Cedar-Fhir-Diagnostics-Count` — the number of conversion diagnostics recorded.

By default, CEDAR adds FHIR extensions that preserve its exact release pins. Pass
`pin_extensions=false` to omit those extensions. An invalid `pin_extensions` value returns `400`.
Non-coded value constraints, and coded rules that cannot be represented as a FHIR ValueSet for the
requested release, return `406 Not Acceptable`. When the terminology server cannot be reached, the
route returns `503 Service Unavailable`.

An open value constraint, or one inside an open folder, supports the same `format=fhir-r4`,
`format=fhir-r5`, and `pin_extensions` parameters without authentication at
`GET /open/value-constraints/{id}/download`. See
[Working with FHIR Value Sets](../../user-guide/working-with-fhir-value-sets.md) for the imported
HL7 FHIR value sets available in CEDAR.

### Detaching a Binding From a Draft Schema

By default, a `PUT` that removes an existing `_valueConstraintRef` from a field, element, or
template is refused so clients cannot drop bindings accidentally. To intentionally detach one or
more bindings on a draft schema artifact, pass `detach_bindings=true` on the `PUT` request:

```bash
curl -X PUT "$CEDAR_API/template-fields/<UUID>?detach_bindings=true" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "<ETAG>"' \
  --data-binary @detached-field.json
```

While `CEDAR_VALUE_CONSTRAINTS_BINDING_WRITES` is `false`, a detaching request is refused with
`bindingWritesDisabled`.
