# Reusable Fields and Elements

CED can search a host-supplied repository and insert existing fields and
elements into a template or element. Reusing shared definitions lets teams
maintain common building blocks in one place while still tailoring how each
child appears in a particular parent.

## Supply a Repository Adapter

To enable repository search, assign a `CedChildSource` object to
`designer.childSource`. Two methods are required:

| Method | Responsibility |
|---|---|
| `search(query, { signal, cursor })` | Return `{ results, nextCursor? }` filtered to resources the current user can read. |
| `load(result, { signal })` | Return the complete field or element as CEDAR JSON-LD. |

```javascript
designer.childSource = {
  async search(query, { signal, cursor }) {
    const params = new URLSearchParams({ q: query, ...(cursor ? { cursor } : {}) });
    const response = await fetch(`/api/reusable-children?${params}`, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json(); // { results: [...], nextCursor?: '...' }
  },
  async load(result, { signal }) {
    const response = await fetch(`/api/artifacts/${encodeURIComponent(result.id)}`, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
};
```

Each item in `results` carries `id`, `name`, and `type` (`'field'` or
`'element'`), along with optional `createdOn`, `modifiedOn`, `version`, and
`status` metadata for display. Omit `nextCursor` on the last page, and forward
the `AbortSignal` (`signal`) to your network calls so CED can cancel in-flight
requests when the author closes the selector or loads a different document.

CED does not connect to any default repository on its own; the host handles
authentication, permission filtering, routes, and error reporting. When
`childSource` is unset, the selector explains that repository browsing is
unavailable, and assigning a new `childSource` closes any open selector and
cancels pending requests. Every author preset except **Basic** offers the
reusable-child selector, while existing nested content remains visible in all
presets (see [Author Preferences](configuration.md#author-preferences)).

## Understand Linked and Copied Content

Whether an inserted artifact stays linked or becomes an editable copy depends on
its publication status:

- **Published artifacts stay linked.** Inserting a published field or element
  keeps its identifier and locked definition. Inside an editable parent, the
  author can still configure placement settings — child key, override label and
  description, requirement, repetition, and property IRI — while everything
  inside a published element stays fixed until a new draft version is published.
- **Drafts become editable copies.** Inserting a draft copies its structure
  under a new identity whose provenance points back to the source draft, while
  preserving links on any published descendants inside it. Fields and elements
  created directly inside the open document are local and unversioned.

When the host sets `readOnly = true` or loads a published root artifact, the
entire document is locked against edits.

## Connect Version Operations

Add optional methods to `childSource` to enable version browsing, upgrades, and
artifact creation from the **Version** tab:

| Method | Purpose |
|---|---|
| `versions(reference, { signal })` | Return readable versions ordered newest first, or `null` if the artifact cannot be read. |
| `compatibility(current, candidate, options)` | Check whether replacing a child with a candidate version breaks existing instances. |
| `save(artifact, { type, publish, signal })` | Persist a newly extracted or detached reusable artifact and return the stored document. |
| `open(reference)` | Open the referenced artifact in the host application. |

Each entry returned by `versions` includes `id`, `name`, `version`, and
`publicationStatus` (`'bibo:draft'`, `'bibo:published'`, or `null`), with
optional owner and folder display labels. CED displays only the version actions
backed by the callbacks the host provides.

Authors can upgrade a linked child to a newer published version, replace a
copied child with a published version of its original source, or detach a linked
child into an editable copy (leaving any published descendants linked).
Upgrading or replacing a child keeps its existing parent placement settings
intact.

## Assess Compatibility Before Replacement

When the `compatibility` callback is supplied, CED calls it with the current and
candidate child definitions along with the full before-and-after parent
documents (`options.document` and `options.replacement`), expecting
`{ compatible, invalidatedInstances? }`.

Return `compatible: true` only when every instance valid under the old schema is
guaranteed to stay valid under the new one — checking currently stored instances
alone does not establish schema-level compatibility. A breaking change requires
an explicit `invalidatedInstances: 0` before replacement is allowed. When
compatibility is unknown (`compatible: null`), an explicit
`invalidatedInstances: 0` may still permit a manual single replacement, but the
child is excluded from **Upgrade all compatible**. Missing, malformed, or
contradictory responses prevent replacement.

Any subsequent edit to the open document clears prior compatibility checks so
CED re-evaluates the candidate against the updated schema. Because another user
could save an instance after the check runs, the server should still enforce its
own update policy when saving.

## Edit a Standalone Definition

To author a standalone reusable element, call `designer.newArtifact('element')`
on CED; to author a standalone field, embed [CEFD](field-designer.md). The host
manages saving and publishing those definitions before returning them from
`childSource`.
