# Interactive API Documentation

The pages in this section describe the normal integration path rather than every route and option.
Use the [interactive API documentation](https://resource.metadatacenter.org/api){: target="_blank" .external }
to explore additional searches, updates, permissions, folders, and administrative operations. It
shows the accepted parameters, ETag requirements, and response shapes for the deployed CEDAR
version.

The [terminology API reference](https://terminology.metadatacenter.org/api){: target="_blank" .external }
describes term searches, hierarchies, and version selectors. The
[group API reference](https://group.metadatacenter.org/api){: target="_blank" .external }
describes group properties and membership. These are separate services; send a request to the
service whose reference defines it.

The reference is generated from the server's route annotations and shared schemas. It is the
authority for the deployed version: current development examples in this guide can precede a
production rollout. Select the reference on your own deployment when targeting staging or a
local stack.

Select **Authorize**, enter `apiKey <YOUR_API_KEY>`, and then use **Try it out** and **Execute** on an
operation. Swagger sends a real request to CEDAR and displays the request, response body, status, and
headers. For a conditional write, first execute the corresponding `GET`, copy its response `ETag`,
and enter that complete value in the write operation's `If-Match` field.

## Compare With the Release

For offline comparison, use the generated OpenAPI documents from the same
release tag. CEDAR 3.0.13 includes the
[resource API](https://github.com/metadatacenter/cedar-resource-server/blob/release-3.0.13/cedar-resource-server-application/src/main/resources/assets/swagger-api/swagger.yaml),
[terminology API](https://github.com/metadatacenter/cedar-terminology-server/blob/release-3.0.13/cedar-terminology-server-application/src/main/resources/assets/swagger-api/swagger.yaml),
and [group API](https://github.com/metadatacenter/cedar-group-server/blob/release-3.0.13/cedar-group-server-application/src/main/resources/assets/swagger-api/swagger.yaml),
alongside the matching OpenAPI specifications in the messaging, openview, bridge, monitor, and user
service repositories at the same tag.
Use the running service's reference to check which changes have reached a deployment.

## Interpreting Response Schemas

An optional property may be absent; a nullable property may be present with JSON `null`.
These are different cases. User summaries return timestamps such as `lastUpdatedOnTS` as numbers,
while reserved summary fields can be null. User preferences, Monitor boards and log rows, and
terminology catalog metadata also have nullable fields. Preserve these representations when
validating responses or generating clients; do not coerce a timestamp to a string or replace nulls
with empty objects or arrays. Error envelopes also contain nullable fields. Their `parameters`
map can contain scalars, arrays, objects or null; its values are not restricted to objects.

Each server ships its generated OpenAPI JSON and YAML with its application. Development verification
checks both operation completeness and selected real response bodies against those schemas, with
non-empty regression fixtures for nested nulls and incorrect types. Completeness alone does not
prove that a response matches its schema.
