# Stored Version Information

CEDAR records the version and its relationships in the artifact document:

| Property | Meaning |
|---|---|
| `@id` | Identifier of this specific version |
| `pav:version` | Version number |
| `bibo:status` | `bibo:draft` or `bibo:published` |
| `pav:previousVersion` | Identifier of the preceding version |
| `pav:derivedFrom` | Identifier of the artifact this copy came from |
| `schema:isBasedOn` | Identifier of the template version an instance uses |

Two other metadata values serve different purposes. The CEDAR model version identifies the artifact's
format. An HTTP `ETag` identifies a saved revision and helps prevent users from overwriting each
other's changes. Neither is the artifact's version number.

Administrators with explicit repair authority can correct a published document without creating a
new version. This is an exception for repairs, not part of the authoring workflow. Owning an artifact
does not grant repair authority.

## Latest-Version Flags

Alongside the artifact document, CEDAR tracks three latest-version flags for each schema artifact.
These flags reflect the state of the version series as a whole, independent of folders, ownership,
or sharing permissions.

| Flag | True For |
|---|---|
| `isLatestVersion` | The current draft, if one exists; otherwise the newest published version. |
| `isLatestDraftVersion` | The current draft (false across the series when no draft exists). |
| `isLatestPublishedVersion` | The newest published version (false across the series when no version has been published). |

Here "newest" means the highest `major.minor.patch` version number in the series. CEDAR updates
these flags automatically whenever you publish a version, create a new draft, or delete a version,
while copying an artifact starts a fresh series of its own. Ordinary edits and administrative
repairs leave version numbers, publication status, and predecessor links untouched — those change
only through lifecycle operations.

In the Workspace, the **Latest version** filter matches artifacts where `isLatestVersion` is true, so
it shows at most one artifact per series. Folder, search, and access filters apply as well. If you
cannot read the newest version in a series, an older readable version is not promoted to "latest" for
your view. The REST API offers the same filter as `version=latest`. It also offers
`version=latest-by-status`, which matches artifacts where either `isLatestDraftVersion` or
`isLatestPublishedVersion` is true and can therefore return two artifacts per series.
