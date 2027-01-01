# Finding Resources

## Simple Searching

### Searching With the Search Bar

Finding a resource is simple when you know text from its title, description, or version. Type
the search string as free text (for example, "Antibody") into the search bar in the navigation
header. CEDAR shows every resource with that string in its label, version, or description, with the
best matches first. Accents make no difference, so `etude` also finds `Étude`. To end the search and
return to the folder you started from, click the **×** in the search bar.

More advanced search patterns, using wildcards and boolean expressions (with AND, OR, NOT, and parentheses), and searching on fields and their values, are addressed in the following sections.

### Narrowing the List of Returned Resources

A search covers every resource you can open, whichever folder you start it from, unless you have
[set a filter inside that folder](#filters-inside-a-folder). It can therefore return more than you
want to scan. You can limit it to resources that have been shared. Click **Shared with
Me** in the left sidebar to browse folders and artifacts shared directly with you or with a group
you belong to, or **Shared with Everyone** to browse those shared directly with every CEDAR user.
Browsing those views shows the directly shared folders and artifacts rather than flattening every
nested item out of its folder; typing a search string or applying a content filter then searches
across all matching resources inside those shared folders too. A resource shared in both ways is
found in both. Your searches stay within that set until you click **Home**.

The menus above the results narrow them further. **Type** keeps
[the types of resource you choose](#constraining-the-results-by-type), and **Last modified** keeps the
resources changed within a period you choose. The third menu shows either all versions of a resource
or only the latest. **More filters** holds [18 further filters](#narrowing-the-results-with-more-filters),
such as the owner of a resource or the template behind a metadata instance.

The figure below shows the results of a search for "Antibody".

![](../img/userguide/search.png){:width="75%" class="centered"}

## Organizing the Results

You can view the results as a grid of cards or as a list with one resource on each row. The two
buttons at the upper right of the results switch between these views.

The sort button beside them opens the menu shown in the figure below. You can sort by name, by the
date of the last change, or by the date of creation, and choose the direction. Search results start in
**Best match** order, which the menu offers only for a search. The menu also lets you keep folders on
top or mix them with the other resources. In the list view, you can also sort by clicking the **Name**
or **Last modified** column heading. The first click on **Last modified** puts the newest first.
Clicking the same heading again reverses the order.

![](../img/userguide/sort.png){:width="75%" class="centered"}

CEDAR saves the view and the order of your folders in your profile, so they are still set the next time
you sign in. An order you choose for a search applies to that search only.

## Constraining the Results by Type

A search returns resources of every type: folders, templates, elements, fields, metadata instances,
and value constraints. The type filter limits the results to the types you choose.

Click **Type** above the results, select the types you want to see, and click **Apply**. The figure
below selects templates, elements, and metadata instances, which the menu calls **Instance**.

![](../img/userguide/filter.png){:width="75%" class="centered"}

The button then shows the chosen types, for example **Template, Element**. To see every type again,
click the **×** beside them.

The filter also applies when you open a folder or browse shared resources. If you choose types
without **Folder**, folders are hidden there too.

CEDAR saves the filter in your profile, so it is still set the next time you sign in.

## Narrowing the Results With More Filters

You often know something about a resource besides the words in its title: who made it, whether it has
been published, or which template it was filled in from. The **More filters** menu turns such facts
into filters. You can combine them with each other, with **Type** and **Last modified**, and with the
words in the search bar, and CEDAR lists only the resources that satisfy all of them. The filters
also work when the search bar is empty.

### Setting a Filter

Click **More filters** and choose a filter. The menu opens with ten of the filters. Click **Show all
18 filters** to see the rest, as the figure shows, or type part of a filter's name in **Find a
filter**.

![](../img/userguide/more-filters.png){:width="75%" class="centered"}

Each filter opens a panel in which you make your choice and click **Apply**. The filter then has a
button of its own in the row, worded with your choice, such as **Owner: Me** or **Up to 4 answers**.
Click the button to change the choice, or click the **×** beside it to remove the filter. **Clear
filters** removes all of them, including **Type** and **Last modified**.

Suppose a folder holds the metadata of many antibody experiments, and you need the entries about the
CD20 antibody. Open the folder and set the **Template** filter to *Antibody Experiment*. Then set
**Field value** to the field name *Antibody Name* and the value *CD20*. The list now holds only the
instances made from that template with CD20 in that field.

![](../img/userguide/more-filters-set.png){:width="75%" class="centered"}

CEDAR saves these filters in your profile, as it does the type filter. They are also part of the page
address, so you can send someone a link to a filtered list. They see only the resources that they can
open themselves, and **Me** then means the person who opens the link.

### Filters Inside a Folder

A folder normally lists only what it holds directly. When you set one of these filters inside a
folder, CEDAR searches that folder and every folder inside it. A **Folder** button appears in the row
to show where the search takes place, such as **Folder: Study Folder** in the example. Click the
button to choose another folder, or click its **×** to search everywhere. When you remove the last of
the other filters, CEDAR shows the folder's own contents again. The folder is the one filter that
CEDAR does not save in your profile.

### Filters for Any Resource

These filters apply to more than one type of resource.

| Filter | What it keeps |
| --- | --- |
| **Owner** | Resources that belong to you or to any of the people you add |
| **Created** | Resources created within a period you choose |
| **Category** | Resources in the [categories](categories.md) you choose |
| **Status** | Drafts, or published versions |
| **Folder** | Resources in one folder and in every folder inside it |
| **Created by** | Resources made by you or by any of the people you add |
| **Version range** | Versions between two version numbers, both included |
| **OpenView** | Resources with [OpenView](openview.md) enabled, or those without it |
| **Search in** | Resources with the words in the search bar in their name, description or identifier, whichever you choose |

If you choose several categories, you can ask for resources in any of them or only for those in all of
them. In **Version range**, you can write a version as `2`, `2.1` or `2.1.0`, and leave either end
empty. Folders and metadata instances have neither a status nor a version, so **Status** and **Version
range** leave them out. A resource inside a folder that has OpenView enabled counts as enabled too.

### Filters for Value Constraints and Fields

A [value constraint](value-constraints.md) or a standalone field governs which answers people can give,
often as a list of terms. These filters find one by its answers and by the rules that produce them.

| Filter | What it keeps |
| --- | --- |
| **Answer** | Lists that admit an answer you type |
| **Number of answers** | Lists of a certain size, such as at most 10 answers |
| **Vocabulary** | Lists that draw answers from a vocabulary you choose |
| **Datatype** | Rules for one kind of answer, such as controlled terms, text or numbers |
| **Source** | Lists whose terms come from BioPortal, FHIR or CompTox |
| **Rule kind** | Lists built in one way, such as from listed terms or from a branch of an ontology |

An answer can be a label, a code such as `C80134`, or the address of a term. The **Answer** filter
also finds longer answers that contain yours, so *Female* finds *Female person*. Select **Whole answer
only** to leave those out. If you add several answers, you can ask for lists that admit all of them or
any of them. To find lists of an exact size, write the same number in both boxes of **Number of
answers**.

### Filters for Metadata Instances

These filters find metadata by the template it was made from and by the values people entered.

| Filter | What it keeps |
| --- | --- |
| **Template** | Instances made from one version of a template |
| **Field value** | Instances with a certain value in a field |
| **Yes/No answer** | Instances with certain answers to the Yes/No fields of a template |

**Field value** takes a field name, a value, or both. A value without a name is looked for in every
field. A name without a value finds every instance with that field, along with the templates, elements
and fields that carry the name.

**Yes/No answer** needs a template, and asks you to choose one if the **Template** filter is not set. It
then lists that template's Yes/No fields. For each field you can ask for **Yes**, **No**, **Answered** or
**Not answered**, for up to ten fields at once.

### Filters That Do Not Go Together

**Template** finds only metadata instances. It therefore cannot be combined with filters that leave
instances out, which are **Status**, **Version range** and every filter for value constraints and
fields except **Answer**. It also cannot be combined with a type filter that includes anything besides
**Instance**. The menu dims a filter that does not go with one you have set, and names the other one, as in
**Not with Template**. Remove that filter to make the dimmed one available.

**Community Folders** accepts four of the 18 filters: **Category**, **Status**, **Answer** and **Field
value**.

## Advanced Searching - Search Fields

This section contains some examples of the query syntax that can be used to find CEDAR artifacts by field name and/or value.
To look for a single field or value without the syntax, use the **Field value** filter under
[More filters](#filters-for-metadata-instances).

Here "field name" means the field's own name or preferred label (`skos:prefLabel`) — not a
different internal property key or a custom display-label override set inside a parent template,
and not the metadata instance's own title or description. (Entering a plain search term without a
field prefix searches each artifact's title, description, and version number instead.)

### Finding Metadata Instances by Field Name and Value

Suppose the following metadata instance:

![](../img/userguide/field_search_example_1.png){:height="100%" width="100%"}

Examples of queries that will retrieve the instance above:

- Search by field name and value:

  `title:statistics`
  
  `publisher:"City of New York"`

  `"publishing institution":"City of New York"` *(note that 'Publishing Institution' has been defined in the template as the preferred label of the field 'Publisher')*
  
- Search by field name (any value):

  `publisher:*`, or `publisher:`
  
- Search by field value (any name):

  `*:"New York"`, or `:"New York"`
  
- Boolean queries:

  `title:Statistics OR title:Math` *(the OR is optional—it is the assumed conjunction)*
  
  `title:(Statistics OR Math)`
  
  `title:Math OR (title:Statistics AND publisher:"New York")`
  
  `Dataset OR disease:CRC`  *searches for Dataset anywhere, OR a field 'disease' with value 'CRC'*

  AND combines matches anywhere in the same metadata instance. For repeated elements,
  `Disease:CRC AND Tissue:colon` can match when one entry contains CRC and a different entry
  contains colon; it does not require both values in the same entry.
  
- Wildcard queries: 

  - Any number of characters, including none: `title:stat*`
  
  - Single character: `title:stat?stics`
  
- URLs: 

   - `url:https://catalog.data.gov/dataset/demographic-statistics-by-zip-code-acfc9`

   A full HTTP(S) URL in a field-value query searches for a linked identifier, even when quoted.
   It does not match that URL stored as literal text. To find literal URL text, search for an
   ordinary text token from it, for example `Notes:topic_2269`.
   
- Ontology terms: 

    - Search by term label: `topic:statistics`
    
    - Search by term URI: `topic:http://edamontology.org/topic_2269`

    - Search by term label and URI: `topic:http://edamontology.org/topic_2269 AND topic:data`
    
### Finding Templates, Elements, and Fields by Field Name

Given the template for the previous instance:

![](../img/userguide/field_search_example_2.png){:height="100%" width="100%"}

Here are some examples of queries that can be used to find the template above:

  `title:*`, or simply `title:`

  `Publish*:`

  `"Contact Email":`  *use quotes for multi-word strings*

  `to?ic:`

## Advanced Searching - Listed Answers

A [value constraint](value-constraints.md) defines the answers a field accepts, such as *Female*
and *Male*. A standalone field can also carry answers of its own, as a CDE does. An ordinary
search does not look at these answers.

To find an answer, search for its text first, for example *Former Smoker*. Then click **Find value
constraints and fields that list this as an answer** under the heading of the search results. CEDAR
looks for the text as a phrase in the answers of the value constraints and fields you can see. The
link clears the type filter and the [filters for metadata instances](#filters-for-metadata-instances),
and keeps the other filters. It does not appear when the search already uses a field name, a wildcard
or an operator such as OR. The **Answer** filter under
[More filters](#filters-for-value-constraints-and-fields) finds the same lists without the link, and
you can combine it with words typed in the search bar.

The link writes `[pv]` in front of the text, and you can type this yourself. Type `[pv]` directly
before an answer to find the value constraints and fields that admit it. The letters stand for
*permissible value*, the caDSR term for an answer.

`[pv]` finds answers that contain a word or phrase. `[pv]=` finds only answers that match in full.
Both also match bare codes and CURIEs, full term IRIs, and terminology synonyms when the vocabulary
release provides them. Neither distinguishes capital letters from small ones, though an IRI with
matching capitalization ranks ahead of one with different capitalization, and matches on preferred
labels rank ahead of matches on synonyms.

| Query | What it finds |
| --- | --- |
| `[pv]female` | **Female** and **Female** person, but not Females |
| `[pv]"eye and orbit"` | **Eye and Orbit** Anatomic Site, but not Orbit and Eye |
| `[pv]=female` | **Female**, but not Female person |
| `[pv]="Eye and Orbit"` | **Eye and Orbit**, but not Eye and Orbit Anatomic Site |
| `[pv]fem*` | **Female** and **Female** person |
| `[pv]fem?le` | **Female** |
| `[pv](male OR female)` | Lists that admit either answer, sharing one `[pv]` prefix |
| `[pv]=female AND [pv]=male` | Lists that admit both answers |
| `smoking AND [pv]=never` | Lists that admit **Never**, in artifacts whose title or description mentions smoking |
| `[pv]=HP:0000006` | Lists that admit the term with this CURIE (bare codes such as `[pv]=C80134` work the same way) |
| `[pv]=http://purl.obolibrary.org/obo/DOID_9256` | Lists that admit the ontology term with this IRI |
| `[pv]*C80134` | Lists that hold an answer, code, or IRI ending with `C80134` |

Put quotation marks around an answer of several words. Without them, `[pv]` applies to the first
word only. To apply `[pv]` to several terms at once, group them in parentheses, as in
`[pv](male OR female)`. Colons inside codes, CURIEs, and URNs — such as `[pv]=HP:0000006` or
`[pv]=urn:cadsr:2563278` — do not need quotation marks or backslashes.

A `*` or `?` stands for characters within one word of a label, code, or synonym: `[pv]smok*` finds
*Former Smoker*, while `[pv]former*smoker` does not. A pattern anchored at one end, such as
`[pv]*C80134`, also matches term IRIs. A pattern with `*` at both ends, such as `[pv]*term*`,
searches labels, codes, and synonyms only, so it does not match every address in a vocabulary.

Answer searches inspect standalone value constraints and standalone fields; templates and elements
are not matched directly by `[pv]`. Because a bound field holds a copy of its value constraint's
answers, an unfiltered search can return both. In **Best match** order, standalone value
constraints rank ahead of bound fields, and smaller, focused lists rank ahead of large catch-all
lists. To see only value constraints,
[filter the results by type](#constraining-the-results-by-type).

Answer searches cover explicitly listed answers as well as controlled-term rules — including whole
code systems, ontology branches, intersections, and referenced value constraints — whenever CEDAR's
local terminology store expands them to 1,000 terms or fewer. Rules that admit more than 1,000
terms, or draw from external vocabularies not held locally, are not expanded into the search index,
though a branch can still be found by its root term.

When searching through the REST API (`/search` and `/search-deep`), you can also narrow results
by datatype (`datatype` on value constraints and fields, such as `iri`, `xsd:string`, `xsd:float`,
`xsd:date`, or `xsd:duration`), exact or bounded answer count (`value_count`, `min_values`, and
`max_values`, including uncapped totals above 1,000 when reported by terminology expansion),
vocabulary or code-system acronym (`term_source`), source system (`source_system`), rule shape
(`rule_kind`: `enumerated`, `branch`, `ontology`, `reference`, `intersection`), targeted text fields
(`q_fields`), semantic version ranges (`min_version`, `max_version`, and `sort=version`), creation
or modification timestamps (`created_after`/`created_before`, `modified_after`/`modified_before`),
owner or creator (`owned_by`, `created_by`, `sharing=owned-by-me`), multiple categories
(`category_id` with `category_match`), recursive folder scope (`folder_id`), OpenView visibility
(`is_open`), or composable template-instance queries (`is_based_on` with `q`, general filters, and
up to 10 paired `boolean_path`/`boolean_answer` predicates). Each coded hit also returns
`valueCount`, `termSources`, and `answersExpanded` alongside any `matchedValues` snippets. See
[Working With Artifacts](../developer-guide/cedar-rest-apis/working-with-artifacts.md#find-the-template-you-need)
and [Find Value Constraints](../developer-guide/cedar-rest-apis/working-with-artifacts.md#find-value-constraints).

## Advanced Searching - Patterns

This section describes the more complex search patterns available in CEDAR. 
You can find examples using these patterns with fields and values in the previous section.

Regular expressions (beyond the ones described below) are not yet available in CEDAR.

### Multi-Word Strings

To search for a literal string that contains spaces (e.g., a multi-word phrase), surround the phrase with double quotes, like this: "Injury Type".

### Punctuation and Web Addresses

Most punctuation is ordinary text in a search. You can type `p<0.05`, `mg/dL`, `50%`, or
`help@example.org` as it is. A web address finds the resources whose title or description holds that
address.

These characters have a meaning of their own: `"`, `(`, `)`, `*`, `?`, `:`, `\`, `&&`, `||`, and a
`+`, `-`, or `!` at the start of a word. To search for one of them as text, put a backslash before
it, as in `ratio\:2`.

### Boolean Queries

Boolean expressions let you combine different search patterns. These expressions include AND, OR, and NOT, and they can be organized with parentheses following algebraic rules. 

#### OR

Use OR to broaden your search results by connecting multiple keywords or phrases. The OR operator is interpreted as “at least one of the search terms is required" for the resource to be returned in the search list.

A space between two words is interpreted as an OR condition.

#### AND

Use AND to narrow your search: all the search terms that have been combined with AND must be present for the resource to be returned.

#### NOT

To indicate that a resource should be excluded if a term is present, the term can be preceded by the NOT expression. "Injur NOT Template" will find "Articles about Injuries" but not "Injury Template".

#### Parenthetical Expressions

The logical priority of the searches is determined by parentheses. For example, 
`injury AND (health or operation)` will find resources with the term injury and *either* health or operation. The AND operator takes precedence, so without the 
parentheses, the same search pattern would find resources with both injury and health, or with just operation. 

In complex searches, using parentheses to make all your patterns explicit is the
best way to be sure you will get what you want in your returned results.

### Wildcard Queries

You can use special characters to replace a single character, or any number of characters. A word can hold several of them, as in `*neo*plasm?`.

#### Replacing Multiple Characters

You can use an asterisk (*) in your search term to indicate that any number of characters can be substituted in place of the asterisk.

For example: 'injur*' will return resources with any of these words: injury, injuries, and injured.

CEDAR treats single-word search patterns as if they have an asterisk at the beginning and end, so 'injur' or 'jur' will also find the three examples above.

#### Replacing a Single Character

The question mark (?) replaces any single character when searching in the resources.
`injur?` finds the word injury. It does not find injured or injuries, which have more than one
character after `injur`.
