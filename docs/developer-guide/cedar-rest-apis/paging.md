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

A few endpoints return lists with slight differences worth keeping in mind before treating an
arbitrary collection as a standard page:

- **Monitor, OpenView, Group, and User listings.** The Monitor relays Resource job listings (such
  as search index rebuilds) through `/jobs`, keeping paging links on the caller-facing Monitor URL
  with the query parameters intact. OpenView folder listings likewise preserve the public HTTPS
  origin. `GET /groups` on the group server and `GET /users` on the resource server (which accepts
  an optional `q` name filter) also use the standard paging envelope and reject out-of-range
  `limit` or `offset` values with 400.
- **Folder extract listings (`GET /folders/{id}/contents-extract`).** Pass
  `field_names=schema:name,categories` to include names and category identifiers alongside each
  resource's `@id` and `resourceType`; omitting `field_names` returns only `@id` and
  `resourceType`. Every paging link preserves `field_names`, filters, and sorting so clients can
  follow links directly without rebuilding the query.
- **Non-standard envelopes.** `GET /bioportal/ontologies` returns a plain array without a paging
  envelope (each entry's `details` includes `categories` and `numberOfClasses` when available).
  Value-constraint term expansion (`GET /value-constraints/{id}/expand` and its `/open` and
  OpenView relays) uses its own compact envelope — `limit` or `count` from 1 to 200 (default 50),
  returning `total`, `totalCapped`, and `members` — described in
  [List Admitted Terms](working-with-artifacts.md#list-admitted-terms).

## Variations on the Envelope

Three kinds of listing answer with a variation of the envelope, each because of something the
listing cannot provide.

**A POST route has no `paging` links.** The terminology server's integrated search, integrated
retrieve, versioned search, and property search take their query in a request body, so there is no
URL a link could carry it in. The rest of the envelope is the same, and a client asks for the next
page by sending the next offset in a new body.

On `POST /bioportal/integrated-retrieve`, the server concatenates the field's sources in a fixed
order — explicit classes, ontologies, then branches — and applies `offset` and
`limit` across that combined sequence even when offsets do not align with the page size. Because
`totalCount` covers the concatenated sequence, a term present in more than one source can appear
more than once; request the next page by adding `limit` to the previous `offset`. For branch
sources, a positive `maxDepth` limits how many levels below the branch root are included (1 for
children, 2 for grandchildren; omitted or `0` means unlimited, and the branch root itself is
excluded) before `totalCount` and pagination are calculated.

Integrated retrieval honors explicit `version` pins on every source kind, branch operators
(`is-a`, `descendant-of`, `descendant-leaf`), and composed rules (`values` with optional
`exclude`). If a requested pinned release, a non-BioPortal source, or a
`descendant-leaf` branch's ontology is not served locally, the route returns 422 (for example
`pinnedVersionUnavailable`) rather than falling back to `latest`. A pinned class that does not
exist in that release is simply omitted, and mixing pinned and unpinned sources keeps the same
source ordering and overall pagination behavior.

`POST /bioportal/integrated-search` uses `inputText` for the search string and `valueConstraints`
for the field rules (with an optional BCP 47 `lang` query parameter for locally served
single-source constraints). It applies any
[exclusions](../../json-schema-spec/controlled-terms.md#actions) — or a composed rule's `exclude`
list — across the combined matches before computing `totalCount` and slicing pages, so counts and
pages reflect the filtered results. Because integrated retrieval enumerates sources directly rather
than ranking search matches, the two routes can return terms in different orders.

An integrated search that does not finish within the server's time limit, 25 seconds by default,
returns `503 Service Unavailable` and no results. The same request can be sent again.

When sending term IRIs in JSON request bodies to integrated search or retrieval, supply the raw
absolute IRI. Characters such as `+` and literal percent escapes such as `%2B` are
preserved. GET routes that carry a term IRI in the URL path — such as class
lookup, children, and descendants — require the entire IRI percent-encoded once as a single path
segment, encoding a literal `%` as `%25` (for example, `http://raw/CD3%2B` becomes
`http%3A%2F%2Fraw%2FCD3%252B` so it stays distinct from `http://raw/CD3+`).

**A listing that cannot know its exact total answers `countCapped`.** Some listings cannot afford to
count every row, or read from a source that does not report its full size. Their `totalCount` is
the number of rows the listing reached, accompanied by `countCapped: true` and no `last` link. The
Monitor's raw log rows, the Bridge's ROR and NIH RePORTER searches, integrated search past its
1,000-result window, and terminology property hierarchies all behave this way. Read these listings
by following `next` rather than calculating the last page from `totalCount`.

The terminology server's `POST /search` endpoint returns a separate paged block for each requested
category (`ontology`, `branch`, and `class`), so read each category's own envelope —
for example `results.class.totalCount`. It takes the search text in `query`, and accepts an empty
or omitted `query` when `sources` explicitly names the vocabularies to browse (an empty search
across the entire corpus is refused). For pinned branch searches — or when a named source's current
release is not in the search index — `POST /search` evaluates up to 1,000 matching branches per
source (leaf classes do not count toward that limit), setting `countCapped: true` only when a
source has more than 1,000 matches; you can page across those retained results with `limit` and
`offset` as usual.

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

**Deep search on the resource server.** Shallow `/search` enforces the 10,000-row OpenSearch result
window (`offset + limit <= 10,000`) uniformly across all search views (including `sharing` views and
`is_based_on`), and suppresses `next` and `last` links whose page would exceed that window so it
never emits links it will reject with 400. `/search-deep` can walk the whole repository. A client starts a walk with
`continuation=start`, and each page answers with a `continuation` token to send for the next one. The
token belongs to the user, query, sort, and all active filters that produced it. A token sent by
another user, or with any changed query, sort, or filter parameter, is refused with 400. A walk may
change its `limit` between pages.

**The monitor's raw log query.** `POST /logs/query` returns raw log rows newest first. When more rows
remain, the result carries a `nextCursor` in the form `<timestamp>,<id>`, which the client sends back
as `cursor` in its next query. A raw query may ask for up to 2,000 rows a page. A grouped query
returns its aggregate in one answer and takes no cursor.
