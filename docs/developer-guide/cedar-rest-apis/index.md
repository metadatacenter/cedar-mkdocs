# CEDAR REST APIs

CEDAR exposes repository operations through REST APIs. The resource API covers search, validation,
content negotiation, and permission-aware CRUD for templates, elements, fields, value constraints,
instances, folders, and categories. It also exposes artifact versioning and sharing operations.

These examples target the 3.0.13 service contracts. Use the resource API for
artifact reads and writes. The artifact service is internal. For terminology
operations, send requests to the [terminology service](resource-changes.md#terminology-parameters).
The same path can have different meanings on different services. For example,
`GET /search` on the resource service finds repository resources, while
`POST /search` on the terminology service finds vocabulary entries.

Start with [Authentication](authentication.md) and [Working With Artifacts](working-with-artifacts.md).
[Resource Changes and API Conventions](resource-changes.md) describes partial updates, identifiers,
and the current terminology parameter names. [ETag Concurrency](etag-concurrency.md) and
[Paging](paging.md) cover the contracts shared by these operations. The
[interactive reference](interactive-api.md) describes each deployment's exact API.
