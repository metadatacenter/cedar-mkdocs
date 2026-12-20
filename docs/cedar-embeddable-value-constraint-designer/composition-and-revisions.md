# Composition, Term Preview, and Revisions

Controlled-term (`iri`) value constraints can compose published revisions,
intersect multiple vocabulary operands, exclude specific terms or value
constraints, preview the full set of admitted terms, and compare saved
revisions against their previous version.

## Compose Controlled-Term Rules

A standalone controlled-term value constraint supports four layers of rules
under `_valueConstraints`:

| Capability | Authoring Surface | Meaning |
|---|---|---|
| Base values (`values`) | Term picker table | Individual terms, ontology branches (with depth and `operator`), whole ontologies, or references to published value constraints. |
| Referenced value constraints | **Reference value constraint…** | Includes every term admitted by an exact published revision `{ id, version }` of another controlled-term (`iri`) value constraint. |
| Intersection groups (`allOf`) | **Add intersection group…** | One-level group of at least two operands (terms, branches, ontologies, or references); admits only terms admitted by **every** member of the group. |
| Top-level exclusions (`exclude`) | Collapsible **Exclude** section | Removes terms, branches, ontologies, references, or intersection groups from the admitted set. |

Standalone value constraints retire per-ontology `exclusions`. CEVCD does not
offer per-ontology exclusions on standalone artifacts and automatically lifts
any legacy per-ontology exclusions it loads into the top-level `exclude` list.

### Branch Scope and Obsolete Terms

Each branch entry in the constraint table lets the author choose both depth and
a branch `operator`:

- `is-a` *(default when omitted)* — admits the branch root and its descendants.
- `descendant-of` — admits descendants without the branch root itself.
- `descendant-leaf` — admits only leaf descendants that have no children.

The **Include inactive terms** toggle sets `includeInactive: true` to admit
terms their source marks obsolete or retired. While inactive terms are
excluded, the designer warns if the constraint explicitly names a term known to
be obsolete.

## Connect Host Repository Callbacks

Supply optional callbacks on `designer.config` so curators can search, inspect,
and open referenced value constraints stored in your repository:

```typescript
import type {
  CedarEmbeddableValueConstraintDesignerElement,
  CevcdValueConstraintSummary,
} from 'cedar-embeddable-value-constraint-designer';

declare function searchPublished(query: string): Promise<CevcdValueConstraintSummary[]>;
declare function loadSummary(id: string, version?: string): Promise<CevcdValueConstraintSummary | null>;
declare function valueConstraintUrl(id: string): string;

const designer = document.querySelector(
  'cedar-embeddable-value-constraint-designer',
) as CedarEmbeddableValueConstraintDesignerElement;

designer.config = {
  terminologyBaseUrl: '/terminology/',
  searchValueConstraints: (query) => searchPublished(query),
  loadValueConstraint: (id, version) => loadSummary(id, version),
  openValueConstraint: (id) => window.open(valueConstraintUrl(id), '_blank', 'noopener'),
};
```

### Callback Contracts

- **`searchValueConstraints(query)`** returns an array (or Promise) of
  `CevcdValueConstraintSummary` objects
  (`{ id, version, name?, description?, status?, datatype? }`). Only results
  with `status === 'bibo:published'` and `datatype === 'iri'` (excluding the
  artifact currently being edited) can be selected; other results are shown as
  unavailable. When omitted, the designer asks the curator for an IRI and exact
  version instead.
- **`loadValueConstraint(id, version?)`** resolves the name, description, and
  publication status of a referenced revision, since the artifact itself stores
  only `{ id, version }`. CEVCD caches each `(id, version)` lookup once per
  page. Return `null` when no such revision exists; reject with an error
  carrying `status: 401` or `status: 403` when the current user lacks read
  access. Unreadable references display as *Private value constraint* (or
  *Shared value constraint* when `loadValueConstraint` is omitted or fails for
  another reason), with the IRI preserved in a tooltip.
- **`openValueConstraint(id)`** adds an icon-only Open button (accessible label
  *"Open the value constraint"*) on each reference row. When omitted, no Open
  button is rendered.

## Preview Admitted Terms and Export

Controlled-term value constraints show a **Preview** tab alongside **Rules**,
**Annotations**, **Metadata**, and **Version**. Opening **Preview** expands
the draft's rules into a paginated table (50 rows per page) with text
filtering, an **Active terms only** filter (when `includeInactive` is enabled),
a safety-limit notice (`totalCapped`), and CSV / JSON export (paged up to 200
rows per request, capped at 5,000 rows).

By default, CEVCD sends the draft's coded rules (`values`, and `exclude` /
`includeInactive` when set) to `POST {terminologyBaseUrl}/value-constraints/expand`.
That stateless terminology endpoint cannot resolve references to other
repository value constraints and responds with `status: 'unavailable'` when a
draft contains references.

Supply `expandValueConstraint` on `designer.config` so your host can route
saved revisions through its repository expansion endpoint (which resolves
referenced artifacts) and fall back to stateless expansion for unsaved edits:

```typescript
designer.config = {
  terminologyBaseUrl: '/terminology/',
  expandValueConstraint: async (query) => {
    if (!query.unsavedChanges && query.id) {
      const params = new URLSearchParams({
        limit: String(query.limit),
        offset: String(query.offset),
        activeOnly: String(query.activeOnly),
        ...(query.filter ? { filter: query.filter } : {}),
        ...(query.lang ? { lang: query.lang } : {}),
      });
      const response = await fetch(
        `/api/value-constraints/${encodeURIComponent(query.id)}/expand?${params}`,
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }
    const response = await fetch('/terminology/value-constraints/expand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        valueConstraints: query.valueConstraints,
        ...(query.filter ? { filter: query.filter } : {}),
        limit: query.limit,
        offset: query.offset,
        activeOnly: query.activeOnly,
        ...(query.lang ? { lang: query.lang } : {}),
      }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
};
```

Check `query.unsavedChanges`: a host may expand by stored identifier only when
`query.unsavedChanges` is `false`. If the author edits rules after previewing,
CEVCD marks the shown preview stale until refreshed or reopened.

## Compare Saved Revisions

Supply `diffValueConstraints(id, againstId, lang?)` on `designer.config` to
enable semantic revision comparison on the **Version** tab for any saved value
constraint that records a previous version (`pav:previousVersion`):

```typescript
designer.config = {
  terminologyBaseUrl: '/terminology/',
  diffValueConstraints: async (id, againstId, lang) => {
    const params = new URLSearchParams({
      against: againstId,
      ...(lang ? { lang } : {}),
    });
    const response = await fetch(
      `/api/value-constraints/${encodeURIComponent(id)}/diff?${params}`,
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
};
```

CEVCD forwards its active UI language as `lang` and displays the returned
`ValueConstraintDiffResponse` summary counts (`beforeTotal`, `afterTotal`,
`sharedCount`, `totalCapped`, `truncated`) alongside expandable sections for:

- **Added terms** (`added`, `addedCount`)
- **Removed terms** (`removed`, `removedCount`)
- **Newly obsolete terms** (`newlyObsolete`, `newlyObsoleteCount`)
- **Changed labels** (`labelsChanged`, `labelsChangedCount`)

When `diffValueConstraints` is omitted, the Version tab shows version metadata
without offering a comparison action.
