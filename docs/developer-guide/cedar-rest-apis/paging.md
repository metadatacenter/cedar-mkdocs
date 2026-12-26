# Paging

A listing can hold more rows than one response should carry. Paged listings on the resource,
artifact, group, messaging, monitor, openview, worker, bridge, and terminology servers use the same
envelope. A client asks for a page by its position, and the response says where
that page sits in the whole listing.

## Asking for a Page

A request names its page with two query parameters, or with two body fields on a POST route:

- `limit`: how many rows to return, from 1 to 500. A request that sends no limit gets 100.
- `offset`: how many rows to skip before the page starts. A request that sends no offset gets 0.

Offsets are integers from 0 to 2,147,483,647. An offset beyond the rows in an in-memory job
listing returns an empty page, including at that upper boundary.

A limit above 500, or a negative offset, is refused with 400. The server does not reduce an oversized
limit to the maximum, so a client that asks for too much learns it at once rather than reading a short
page as the end of the listing.

For example, the third page of twenty templates in a folder is:

```bash
curl "$CEDAR_API/folders/<URL_ENCODED_FOLDER_ID>/contents?limit=20&offset=40" \
  -H "Authorization: apiKey $CEDAR_API_KEY"
```

CEDAR's terminology and authority routes once accepted a one-based `page` with `pageSize` or
`page_size`, and the bridge's name search accepted a zero-based `page` with `pageSize`. Those
parameters are withdrawn. Any GET query or POST body that sends `page`, `pageSize`, or `page_size`
is refused with 400, so a client written for them stops at once instead of silently mispaging.

## Reading the Answer

Every page carries the same envelope beside its rows:

- `request`: the `limit` and `offset` the page was served at, after the defaults were applied.
- `totalCount`: how many rows the whole listing holds.
- `currentOffset`: the offset of the page's first row.
- `paging`: links to the `first`, `prev`, `next` and `last` pages, built from the request's own URL.
  A link is left out when there is no such page, so the absence of `next` marks the last page.

The rows themselves sit under a key that names what the listing holds, such as `resources` on the
resource server or `collection` on the terminology server. A client walks a listing by following
`paging.next` until it is absent, or by adding the number of rows it received to `currentOffset` and
asking again.

The Monitor relays Resource job listings (search index rebuilds) through its own `/jobs` endpoint.
Its paging links stay on the caller-facing Monitor URL, including HTTPS ingress, and preserve the
page query parameters. OpenView folder-listing links likewise retain the public HTTPS origin.
`GET /groups` on the group server and `GET /users` on the resource server (with optional `q` name
filtering) also use this paging envelope and refuse out-of-range limits or offsets with 400.

The terminology catalog route `GET /bioportal/ontologies` returns an array without this paging
envelope; each entry's `details` includes `categories` and `numberOfClasses` when available. Value
constraint expansion (`GET /value-constraints/{id}/expand` and its `/open` and OpenView relays) uses
its own compact paging envelope (`limit` or `count` from 1 to 200, default 50, with `total`,
`totalCapped`, and `members`), described in
[List Admitted Terms](working-with-artifacts.md#list-admitted-terms). Check the operation schema
before treating an arbitrary collection response as a page.

For `GET /folders/{id}/contents-extract`, `field_names=schema:name,categories` selects the
name and category identifiers alongside each resource's `@id` and `resourceType`. Every supplied
paging link preserves `field_names`, filters and sorting, so clients can follow the links without
rebuilding the query. Omitting `field_names` returns only `@id` and `resourceType` on every page.

## Variations on the Envelope

Three kinds of listing answer a variation of the envelope, each because of something the listing
cannot provide.

**A POST route has no `paging` links.** The terminology server's integrated search, integrated
retrieve, versioned search and property search take their query in a request body, so there is no URL
a link could carry it in. The rest of the envelope is the same, and a client asks for the next page by
sending the next offset in a new body.

`POST /bioportal/integrated-retrieve` treats its sources as one ordered concatenation: explicit
classes, ontologies, branches, then value sets. Offsets and limits apply across source boundaries,
including offsets not aligned to the limit. `totalCount` covers the concatenated results; a term
present in multiple sources can appear more than once. Request the next window by adding the
limit to the previous offset.

For branch sources in integrated retrieval, positive `maxDepth` limits descendants before
`totalCount` and pagination are calculated. Depth 1 includes children, depth 2 adds grandchildren,
and omitted or zero depth is unlimited. The branch root is excluded. Depth-limited results keep
the upstream descendant ordering and combine with other sources under the same offset contract.

Integrated retrieval honors an explicit `version` on each ontology, branch, value-set or class
source, as well as branch operators (`is-a`, `descendant-of`, `descendant-leaf`) and composed rules
(`values` and optional `exclude`). A pinned release, a value-set collection or non-BioPortal source
that is not served locally, or a `descendant-leaf` branch whose ontology is not served locally
returns 422 (for example `pinnedVersionUnavailable`), with no fallback to latest. A pinned class
absent from that release is omitted. Mixing pinned and unpinned sources preserves their source
order, overlaps and the global offset/count contract.

`POST /bioportal/integrated-search` applies the field's
[exclusions](../../json-schema-spec/controlled-terms.md#actions) (or a composed rule's `exclude`
operands) across the combined
search results before paging. Use `inputText` for the search text and `valueConstraints` for the
field constraints, with an optional `lang` query parameter (BCP 47 tag, honored for locally served
single-source constraints). Counts and pages reflect the list after exclusion. A page of integrated
retrieval enumerates the sources and can have a different order.

Supply raw absolute term IRIs in JSON. Literal `+` and percent escapes such as `%2B` retain their
identity in integrated search and retrieval; they are not form-decoded. Fully transport-encoded
identifiers remain accepted and are decoded once for compatibility. Class GET and its children and
descendant routes require the entire IRI encoded once as one path segment. Encode a literal percent
sign as `%25`: raw `http://raw/CD3%2B` becomes `http%3A%2F%2Fraw%2FCD3%252B`. The read resolves the
literal `%2B` identifier, preserving its distinction from `http://raw/CD3+`.

**A listing that cannot know its exact total answers `countCapped`.** Some listings cannot afford to
count every row, or read from a source that does not say how many it holds. Their `totalCount` is then
the number the listing reached, and the response carries `countCapped: true` and no `last` link. The
monitor's raw log rows, the bridge's ROR and NIH RePORTER searches, integrated search past its
1,000-result window and the terminology property hierarchies answer this way. A client reads such a
listing by following `next` rather than by computing the last page from the total.

Terminology `POST /search` returns separate result blocks for `ontology`, `branch`,
`class` and `valueSet`. Read the paging information for each requested type,
for example `results.class.totalCount`. This endpoint uses `query` for the search
text. It accepts an empty or omitted `query` when `sources` explicitly names the
vocabularies to browse. Class and branch browsing uses the same snapshot pagination whether the
current release is indexed, needs fallback, or is pinned. An empty corpus-wide search is refused.

Terminology `POST /search` uses a bounded snapshot window for pinned branch searches and for named
sources missing their current release in the index. It retains up to 1,000 matching branches per
source; leaves do not consume this limit. `totalCount` counts the retained branches, and
`countCapped` is true only if a source has additional matching branches. Exactly 1,000 matches in
one source is an exact count. Page through the retained window with `limit` and `offset`.

**The bridge keys its rows by term IRI.** An authority search
(`GET /ext-auth/{authority}/search-by-name`, where `authority` is `doi`, `nih-grant`, `orcid`,
`comp-tox`, `pmid`, `ror`, or `rrid`) returns its rows under `results` as an
object keyed by each term's IRI, rather than as a list, because the embeddable editor looks a term up
by its IRI. The envelope beside them is the same. `nih-grant` refuses offsets beyond 14,999, and
rate-limited calls answer `429 Too Many Requests` with `Retry-After`.

## Walks That Use a Cursor

An offset tells the server how many rows to skip, so a deep page costs as much as every page before
it. Two listings are too large for that to be affordable, and page instead with a cursor that records
where the previous page ended. They are the stated exceptions to offset paging.

**Deep search on the resource server.** `/search-deep` can walk the whole repository. A client starts
a walk with `continuation=start`, and each page answers with a `continuation` token to send for the
next one. The token belongs to the user and the search that produced it. A token sent by another user,
or with a different query, is refused with 400. A walk may change its `limit` between pages.

**The monitor's raw log query.** `POST /logs/query` returns raw log rows newest first. When more rows
remain, the result carries a `nextCursor` in the form `<timestamp>,<id>`, which the client sends back
as `cursor` in its next query. A raw query may ask for up to 2,000 rows a page. A grouped query
returns its aggregate in one answer and takes no cursor.
