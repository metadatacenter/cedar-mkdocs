# CEDAR Identifiers and IRIs

CEDAR uses identifiers to keep track of resources and the relationships between
them: which template an instance follows, which user created an artifact, and
which controlled term an answer refers to. Those identifiers travel with the
metadata when it is exported or read by another application.

An identifier and a browser address have different jobs. An artifact's identifier
names the artifact; a Workbench URL opens an application view of it. The same
artifact can be opened in an editor, retrieved through an API, or presented in
OpenView without acquiring a different identity.

## URI, URL, and IRI

These terms describe related concepts:

- A **URI** (Uniform Resource Identifier) identifies a resource using a syntax
  based on ASCII characters.
- An **IRI** (Internationalized Resource Identifier) extends that syntax to allow
  a wider range of Unicode characters. Every URI is also an IRI.
- A **URL** (Uniform Resource Locator) identifies a resource through an access
  mechanism, such as an HTTPS web address. In this guide, *URL* usually means an
  address to open in a browser or call through an API.

IRIs complement URIs; they did not replace URLs. Not every IRI is a web address,
and a syntactically valid HTTPS identifier does not guarantee that a browser can
retrieve a page from it. The standards are [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986)
for URIs and [RFC 3987](https://www.rfc-editor.org/rfc/rfc3987) for IRIs.

<a id="how-cedar-defines-and-applies-iris-uris-urls"></a>

## Resource Identifiers

A CEDAR artifact records its own identifier in `@id` in JSON and `id` in YAML.
A typical identifier minted by the public CEDAR deployment is:

```text
https://repo.metadatacenter.org/templates/4595e3d3-b0c5-467b-a967-fec870801624
```

The repository base is `https://repo.metadatacenter.org/`, `templates` names the
resource collection, and the final part is a UUID. The examples on this page use
illustrative UUIDs; they are not links to resources you can necessarily open.

| Resource | Collection in a Repository Identifier |
|---|---|
| Template | `templates` |
| Reusable element definition | `template-elements` |
| Reusable field definition | `template-fields` |
| Value constraint | `value-constraints` |
| Metadata instance | `template-instances` |
| Folder | `folders` |

Templates, elements, fields, value constraints, and instances are the artifact kinds in the
[CEDAR model](../yaml-spec/cedar-model.md). Folders organize those artifacts and
control access; they are resources with identifiers of their own.

The repository-base, collection, and UUID pattern is CEDAR's naming convention,
not the definition of an IRI. Other deployments use other bases, and imported
artifacts or external references may have identifiers assigned elsewhere. Use
the identifier returned by CEDAR rather than reconstructing it from a name or
assuming a particular hostname. In particular, an older identifier containing
`repo.metadatacenter.net` must not be changed to `.org` merely because the
application is now reached through an `.org` address.

Changing an artifact's title or moving it to another folder does not change its
identifier. A new version of a template, element, or field has its own identifier
and links to the preceding version. An instance names the template it follows
in `schema:isBasedOn` in JSON, or `isBasedOn` in YAML. That reference does not
silently switch to a newer template version. See the
[versioning model](advanced-topics/versioning-model/index.md).

### Other Identifiers Inside an Artifact

Not every identifier in a document names a top-level CEDAR resource:

| Identifier | What It Names |
|---|---|
| A controlled-term value | The term supplied by an ontology or value set. Its label is display text, not its identity. |
| An external-authority value | A record named by an ORCID, ROR, DOI, or another supported external identifier. |
| A property IRI in `@context` | The meaning of a field or attribute in the linked-data representation. It is distinct from the field definition's own `@id`. |
| An [annotation key](../json-schema-spec/semantics.md#annotations) | A property of the artifact itself. Each key must be a standalone absolute IRI accepted by CEDAR. |
| An IRI in an annotation value | The resource the annotation links to. An annotation can also have a text value. |
| An element occurrence's `@id` | A particular group of answers within an instance. Server-assigned identifiers commonly use `template-element-instances/<uuid>`. |
| A provenance user IRI | The user who created or modified the artifact, commonly under `https://metadatacenter.org/users/<uuid>`. |

Element occurrences are parts of their containing metadata instance; their
identifiers are not the identifiers of reusable element definitions. Likewise,
a term or user identifier is not an artifact-editing URL. The
[JSON Schema Specification](../json-schema-spec/semantics.md) and
[YAML Specification](../yaml-spec/index.md) describe how each format represents
these references.

## Browser Address URLs in CEDAR

Workbench URLs combine an application address, an operation, and a resource
selector. A *selector* is the value an application or API uses to find the
resource. It may be the complete IRI or a supported short form.

Modern CEDAR clients can shorten identifiers belonging to their deployment's
repository base. Where the route already names the collection, the UUID is
sufficient. Elsewhere, the short form retains the collection:

| Use | Example |
|---|---|
| Stored artifact identity | `https://repo.metadatacenter.org/templates/4595e3d3-b0c5-467b-a967-fec870801624` |
| Selector containing its resource type | `templates/4595e3d3-b0c5-467b-a967-fec870801624` |
| Template-edit route using that UUID | `/templates/edit/4595e3d3-b0c5-467b-a967-fec870801624` |

Short forms are an addressing convenience. They do not replace full IRIs in
stored `@id`, `schema:isBasedOn`, or other document references. Full-IRI addresses
remain supported. Identifiers on a different or historical repository base must
retain that base rather than being shortened into a different local identity.
This shortening convention does not apply to user, group, category, or
controlled-vocabulary identifiers.

<a id="workspace-home-directory-iri"></a>

### Folder Addresses

A folder can be opened with a URL such as:

```text
https://workspace.metadatacenter.org/dashboard?folderId=https%3A%2F%2Frepo.metadatacenter.org%2Ffolders%2F4036e319-5bb7-493f-8fe5-31a004f65a94
```

Here, `https` is the scheme, `workspace.metadatacenter.org` is the application host,
`/dashboard` is the application path, and `folderId` is a query parameter. Its
value is the folder IRI encoded for use inside the URL. The exact parameter name
is **`folderId`**, with a lowercase `d`.

For an identifier on the deployment's own base, a modern client may instead use
`folderId=folders%2F4036e319-5bb7-493f-8fe5-31a004f65a94`. Opening `/dashboard`
without a folder selector uses the signed-in user's home folder.

<a id="template-creator-or-metadata-editor-iri"></a>

### Artifact Addresses

The route determines what CEDAR opens:

| Purpose | Application | Route |
|---|---|---|
| Open a template definition | Designer | `/templates/edit/<template-selector>` |
| Open an element definition | Designer | `/elements/edit/<element-selector>` |
| Open a field definition | Designer | `/fields/edit/<field-selector>` |
| Open a value constraint | Designer | `/value-constraints/edit/<value-constraint-selector>` |
| Open an existing metadata instance | Workspace | `/instances/edit/<instance-selector>` |
| Start a new instance from a template | Workspace | `/instances/create/<template-selector>` |

A selector in the URL path is URL-encoded once and can be either a local UUID or
the full artifact IRI (older bookmarks that place an unencoded IRI directly after
`/edit/` or `/create/` continue to work as well).

The examples here use `https://workspace.metadatacenter.org` as the Workspace address.
Designer routes use the configured Designer application address (`https://designer.metadatacenter.org`).
Prefer the links CEDAR generates rather than guessing an application's host from the repository
IRI.

A URL can also carry navigation context. `returnTo` identifies the Workspace
view to return to when leaving an editor; CEDAR validates it before using it.
`folderId` supplies folder context and, when creating metadata, the destination
folder. Neither parameter changes an existing artifact's identity or grants
permission to read or write it.

<a id="building-shareable-metadata-creation-iris"></a>

## Building Shareable Metadata Creation Links

A metadata creation link names a **template** and opens a new form based on it.
It does not name an existing instance. For example:

```text
https://workspace.metadatacenter.org/instances/create/https%3A%2F%2Frepo.metadatacenter.org%2Ftemplates%2Ff7d62955-ed10-4912-b4db-1b366ad4ff00
```

Replace the illustrative template IRI with the identifier of a template the
recipient may read. The recipient must sign in if needed and must have permission
to create metadata in the destination folder. Sharing a creation link does not
share the template or grant access to that folder; use CEDAR's
[sharing controls](sharing-resources.md) to arrange access.

With no `folderId`, a new instance uses the recipient's home folder as its
destination. To select a different destination, include `folderId` with that
folder's selector. If the recipient cannot create resources there, the URL does
not override the refusal. Saving and leaving the editor are separate actions;
`returnTo` controls the return location, not the storage destination.

When constructing a link in JavaScript, encode the route argument and let
`URLSearchParams` encode the query value:

```javascript
const workspaceBase = 'https://workspace.metadatacenter.org';
const templateIri =
  'https://repo.metadatacenter.org/templates/f7d62955-ed10-4912-b4db-1b366ad4ff00';
const folderIri =
  'https://repo.metadatacenter.org/folders/4036e319-5bb7-493f-8fe5-31a004f65a94';

const link = new URL(
  `${workspaceBase}/instances/create/${encodeURIComponent(templateIri)}`,
);
link.searchParams.set('folderId', folderIri); // Omit to use the recipient's home folder.
console.log(link.href);
```

Use the Workspace address configured for your deployment. Pass the original
folder IRI to `searchParams.set`; pre-encoding it would add an unwanted second
layer of encoding.

To share a public, read-only view instead of a metadata-entry form, use the
resource's [OpenView link](openview.md), where OpenView is enabled. For
programmatic retrieval, use the [CEDAR REST APIs](../developer-guide/cedar-rest-apis/index.md).
The repository IRI itself is not a substitute for either kind of access link.

## Encoding, Unicode, and Identifier Preservation

Encoding an identifier inside a browser URL does not change the identifier stored
inside the artifact. For example, the query value `https%3A%2F%2Frepo…` stands
for an IRI starting with `https://repo…`. Decoding the parameter once recovers
the original identifier; decoding it a second time can corrupt identifiers that
already contain percent-encoded characters (for instance, turning `a%2Fb` —
encoded as `a%252Fb` in a link — into `a/b`).

Across JSON, YAML, and CEDAR's editors, accepted identifiers are stored exactly
as supplied rather than rewritten:

- Spelling, letter case, Unicode characters, and existing percent escapes are
  preserved rather than lowercased or normalized.
- Stored Unicode IRIs are kept as IRIs instead of being replaced with a
  browser's percent-encoded address-bar form.
- Reading or writing an artifact does not silently trim identifiers (although
  interactive form inputs may strip accidental leading or trailing spaces when a
  person types or pastes an address).
- Identifiers are matched by their exact characters rather than by display
  labels or visual similarity, because two strings that look identical can use
  different Unicode characters.

What counts as a valid IRI also depends on where it appears. Artifact
identifiers must be absolute IRIs, while field-value IRIs follow their own
compatibility rules; unescaped ASCII spaces and malformed percent escapes are
invalid everywhere, whereas certain Unicode characters (such as non-breaking
spaces) may still be accepted in legacy field values even though they are
disallowed in artifact identifiers.

## Syntax, Meaning, and Access Are Separate Checks

Having a syntactically valid IRI does not guarantee that the resource exists,
satisfies a field's vocabulary rules, or is readable by the current user:

| Check | Question |
|---|---|
| Syntax and structure | Is the identifier well-formed and allowed in this position? |
| Semantic verification | Does the exact term or external identifier satisfy the field's constraints, including any pinned vocabulary release? |
| Access | Does this user have permission to read or edit the CEDAR resource? |
| Resolution | Can the relevant terminology or authority service look up the identifier right now? |

A malformed identifier is a structural error. A well-formed identifier that does
not match a field's vocabulary constraint is handled differently: it prevents
saving an invalid default on a template, while appearing as a data-quality
warning on an otherwise structurally valid metadata instance. When checking
terms against a terminology service, CEDAR also separates confirmed passes and
failures from checks that could not run or whose service was unreachable — a
temporary outage is not treated as proof that a term is invalid, nor is a
skipped check treated as proof that it is valid.

See [CEDAR Artifact Validation Architecture](../developer-guide/cedar-artifact-validation-architecture.md)
for the complete validation and save rules, and
[Validation and the Data Quality Report](../cedar-embeddable-editor/validation.md)
for how editors present these checks.
