# More FAIR Templates Using Semantics

The FAIR principles are Findability, Accessibility, Interoperability, and Reusability. They
capture what good metadata should achieve. Semantics is a key technology in CEDAR because it supports
all four.

## Why Semantics Are Important

### The Problem

Search has two familiar failings: not finding everything you want, and finding things you do
not.

Finding things you do not want is a problem of *precision*, and it comes from words having many
meanings. A search for "python" may return snakes, ancient Greeks, a roller coaster, or the
programming language rather than the horror film, and adding a word ("python movie") often
narrows it little.

Not finding everything you want is a problem of *recall*. If the author who described a post
never wrote "movie", software that does not know "film" is a synonym will miss it. A search for
treatments of a disease may miss the drugs for it, even though a drug is a treatment.

This bites hardest when you need precise results: analyzing data, looking for similar datasets,
or finding something specific among many candidates. You want the system to understand what you
mean, and to be as precise as it can. Too often, though, the original questions were vague and
the answers ambiguous, so no reliable result can be drawn from them.

### The Solution

Semantic technologies reduce these problems by giving words precise meanings. To improve
precision, concepts are named with identifiers that are unique across the whole internet, so an
author can record an unambiguous term that means exactly a python snake. To improve recall,
software helps authors find and apply those precise names as they write, and understands the
relationships between them, so descriptions from different communities can be translated
between term sets with confidence that meaning is preserved.

Semantic standards such as OWL, RDF, and SKOS, and the tools that understand them, provide a
baseline for interoperable systems. CEDAR is one such tool. It lets form designers specify
questions thoroughly and answers precisely, so the people filling in metadata produce
well-defined descriptions, and it can recognize when questions or whole forms are about the
same topic and suggest relationships between them.

### Using Semantics in CEDAR

In CEDAR, you add semantics to a form mainly by choosing where its answers come from. A field
whose answers are drawn from an ontology is more rigorous than free text, and it is often
*easier* to understand and fill out. The process is rarely perfect, but it brings far more
precision and recall to whoever finds or reuses the data.

## Defining Your Answers with Term Lists

A **Controlled Terms** field takes its answers from ontologies. You do not need to know
semantics to set one up. CEDAR searches terms from hundreds of public terminologies, most of
them from the [BioPortal ontology repository](https://bioportal.bioontology.org) and the
[OBO Foundry](https://obofoundry.org), and shows where each term comes from.

To choose the answers, add a **Controlled Terms** field to your template, as described in
[Adding Fields](building-basic-templates.md#adding-fields). Open the field's **Constraint** tab
and click **Select**. In the dialog, the table at the top lists what the field accepts so far,
and you search for more beneath it.

### Searching for Terms

Type what you are looking for in the search box. Here a search for "Study Type" has found terms,
branches and ontologies, each on its own tab with a count. The best matches come first. Each row
says how many ontologies contain a term with that name, and more rows load as you scroll.

![](../img/userguide/search-for-terms-list-results-20191229.png){:width="80%" class="centered"}

A term can have several names. When your words match one of its other names, the row shows the
name that matched. In the example, "Research Design" appears because one of its other names is
"Study Type".

To search only some ontologies, open **Narrow search to**. The panel lists the ontologies that
contain matching terms and how many matches each one has. You can sort the list, or type a name
or acronym to find an ontology.

![](../img/userguide/search-for-term-advanced-options-20191229.png){:width="80%" class="centered"}

Select the ontologies you want and click **Apply**. Click the **✕** beside the filter to search
all of them again.

![](../img/userguide/search-for-term-restrict-ontologies-20191229.png){:width="80%" class="centered"}

### Reviewing Found Terms

Click a term to see which ontologies contain it, then click an ontology to see the term in its
place. The tree shows the broader terms above it and the narrower ones beneath it. The term's
other names are listed under the tree. Each ontology also shows its release, and a link such as
**of 20** lists the earlier releases you can choose instead.

![](../img/userguide/search-for-terms-show-details-20191229.png){:width="80%" class="centered"}

Terms with the same name can mean different things in different ontologies, or be organized
differently. The **Branches** tab makes this easy to compare, because it shows how many terms lie
beneath each match. In the example, "Study Type" has 6 descendants in the National Cancer
Institute Thesaurus and 375 in an ontology about neurodegenerative disease trials.

![](../img/userguide/search-for-terms-open-branch-20191229.png){:width="80%" class="centered"}

### Selecting Terms, Branches, or Ontologies

An open term that has others beneath it offers two buttons:

| Button | What It Adds |
| --- | --- |
| **Select term** | That one term. |
| **Select branch** | The term and everything beneath it in the hierarchy. |

The filled button is the one that matches the tab you are on. A term with nothing beneath it offers
**Select**, which adds that one term. On the **Ontologies** tab, **Select** adds every term in the
ontology.

A branch is the usual choice, because most fields need a set of related answers. Choose single
terms when you need only a few. Choose a whole ontology only when all of it is devoted to one
concept, as the Human Disease Ontology is to diseases.

The next example narrows the search to the Human Disease Ontology (DOID) and looks for branches
that match "disease".

![](../img/userguide/search-for-branch-20191229.png){:width="80%" class="centered"}

Opening the first result shows that the branch has 12,467 descendants. Click
**Select branch** to add it.

![](../img/userguide/select-branch-for-addition-20191229.png){:width="80%" class="centered"}

You can keep searching and add more. The field accepts any answer that belongs to at least one of
your selections. Click **Done** when you have finished. If a result is open and you have not added
it, **Done** names it and waits. Click **Done** again to finish without it.

### Searching for Ontologies

The **Ontologies** tab lists ontologies whose name or acronym matches your search, followed by
those that contain matching terms. Here it shows the results for "Disease Ontology".

![](../img/userguide/search-for-ontology-20191229.png){:width="80%" class="centered"}

### Customizing What You Have

The **Constraints** table at the top of the dialog lists your selections. Click one to see its
source, definition and release. For a branch, **Branch scope** decides which of its terms are
allowed, for example only those beneath the top term, and **Branch depth** limits how many levels
are included. Click the trash icon to remove a selection.

![](../img/userguide/arrange-terms-20210807.png){:width="80%" class="centered"}

To leave out a term of an ontology you selected, click the ontology in the table. Type the term's
name under **Excluded terms** and choose it from the list. To leave out terms from a branch, create a
value constraint, which can
[exclude unwanted terms](value-constraints.md#excluding-unwanted-terms).

### Using a Published Value Constraint

Someone may already have defined the list of answers you need. CEDAR stores such lists as
[value constraints](value-constraints.md), which can be shared and used in any number of
templates. On the field's **Constraint** tab, click **Use published value constraint…**, search
by name, and click **Bind** beside the one you want.

![Choosing a published constraint for a field](../img/userguide/vc-designer-bind-picker.png){:width="80%" class="centered"}

### Adding Your Own Terms

When you cannot find a term, or a sensible list of terms, you can create an ontology of your own
in BioPortal. This is straightforward as a SKOS vocabulary if you follow BioPortal's practices
for one. Collaborators from our center and the FAIR Data Collective have written
[a tutorial on building a simple SKOS vocabulary](https://excel2rdf.readthedocs.io/en/latest/)
that is easy to build, register in BioPortal, and maintain in GitHub.

## Choosing Controlled Terms

This is a brief primer on choosing controlled terms. A thorough treatment would fill several
chapters, but the advice here will take you a long way.

Perfect terms, or perfect lists, can be elusive, much like perfect software. You can often find
many lists on a topic and none exactly right. CEDAR lets you combine lists and add or leave out
terms. When you find a list that is almost right, use it and tweak it.

It helps to know the domain you need terms for, and to know vocabularies or people you can ask.
Finding good vocabularies, and choosing the best terms even when you have options, is genuinely
hard.

The most likely sources of good terms are authoritative ones, for two reasons. The authors
usually thought hard about the terms, and the terms are widely used, which gives you
interoperability. So term lists in popular ontologies, reputable websites, and well-cited
articles or reference books are often useful.

One caution: terms for mundane, unspecialized topics, such as "types of stores" or "types of
meeting places", are almost impossible to find ready-made. You may have to create such a list
yourself. If many others need it too, it could become popular.

### Your Criteria

There are many criteria for judging a term, list, or ontology, and the most important is whether
it fits your needs. Only you know those, so weigh the criteria for yourself. The general
criteria below may help you decide what you are looking for.

### General Criteria

Whether you are weighing terms, lists, or whole ontologies, each category below covers several
specific criteria. Some are objective; many are subjective or hard to measure.

* Popularity
* Reuse of the ontology as a whole and of individual terms
* Community relevance: usage, standardization, applicability
* Governance: is it well-managed, with clear, open policies?
* Adoption of best practices, including FAIRness and metadata scope
* Precision of the match to your needs, and, for a list, the frequency and specialization of its
  terms
* Cross-cutting concerns
  * Internationalization: how widely used, the level of the governing body, international reuse,
    and multiple languages in labels and definitions
  * Quality, by metrics and by independent qualitative assessment
* Analytics of the ontology's content and structure

Few of these are readily visible in CEDAR. A CEDAR user can, however, check the names, structure
and definitions of the terms themselves.

### What Makes a Term Better?

These are ways to judge whether a particular *term* is the one you want. Most often you are
after branches that contain whole lists of terms, so you can include everything at once. But
choosing a branch sometimes means examining a few terms, and sometimes you want a specific term
that is not in your core list.

#### Naming

Look at the term's name, which semantic tools call its *label*. It should be clear and match how your
users think of the concept. Names are usually short; if one is long, ask whether it needs to be.

Sometimes the label must match what users expect exactly: taxonomists would not look for
"human", and lay users would not look for "homo sapiens". Inconsistent naming patterns are
awkward too. When a field's name is long, CEDAR's search returns more and looser matches, both
because specialized terms match less often and because your words are less likely to appear in
the ontologies. Examine what comes back, and consider changing your search phrase to find better
options.

#### The Order of Results

CEDAR orders search results by how well each term's names match what you typed:

* exact matches for the term's preferred name;
* exact matches for one of its other names; then
* names that contain your words, or that begin with them.

Terms that an ontology has marked obsolete come after the others, even when they match exactly.
The order does not say how well a term fits its ontology, so check its place in the hierarchy.
That way you do not take the "eye" of a hurricane from a biomedical ontology.

#### Definition and Structure

A term without a definition is hard to interpret, both for you now and for anyone who later
looks it up by its identifier, so avoid terms that lack one. To read a term's definition, select
the term and click it in the **Constraints** table. You can remove it again if it is not what
you want.

Context is the other way to understand a term. Open the term in the results to see its place in
the ontology. A term may appear in several places if it has more than one parent. The hierarchy
tells you a great deal. Siblings under the same parent show related concepts, the terms beneath
it further define the concept, and the parents above show which category it belongs to.

Hierarchies can express "subclass" relations (B is a type
of A), "part of" relations (B is part of A), or, for SKOS vocabularies, plain "narrower than"
relations (B is narrower than A in some unspecified way).

#### More Context

For more detail on a term, look outside CEDAR. Often a page describing the term opens if you
enter its full identifier in your browser. The identifier is among the details that appear when
you select the term and click it in the **Constraints** table.

If that does not work, go to [BioPortal](https://bioportal.bioontology.org). Paste the
identifier into the search box on the front page, or into the
[class search page](https://bioportal.bioontology.org/search), and open the first result. As a
last resort, find the ontology by its acronym, open it, and look for the term among its classes.

A well-defined term has a page with plenty of information. If only two or three items
appear, the term is thinly defined, and you might prefer one with more. BioPortal does not list
everything it knows, but it presents most of what the source ontology holds.

### Finding a Better Branch

For a fairly specific list of terms, you will rarely find a whole ontology devoted to it, but
you can often find a suitable branch of a larger ontology. Most lists of answers come from
ontology branches.

#### Finding Ontologies with Branches

The **Branches** tab lists only terms that have others beneath them, so start there. Each result
shows how many descendants it has in each ontology. A small number may be exactly the list you
need, and a very large one may offer authors far more than they can use.

If no branch looks right, open a close match on the **Terms** tab and look one or two levels up
and down its tree for a better one. Roaming the whole ontology is rarely worth it.

#### Likely Branch Names

Consider whether a synonym makes a better branch title. If "sex" finds few branches, try
"gender"; for "race", also try "ethnicity". Narrowing helps too: for "location" try "geographic
location", or a specific kind such as "country", which also avoids unrelated meanings like a
location on the body. An online synonym list can help.

In general, name a branch with the most specific category that still covers all your terms. Since
it is hard to guess how others categorized your concepts, a good alternative is to start lower
down, searching for things *in* the category rather than the category itself.

#### Starting Lower Down

Because category names can be specialized or arbitrary, an effective strategy is to search for
the entities you want in the user's drop-down. Rather than "gender", try "female". When you find
a matching term, open it to see its parent category in the tree, and examine the terms under that
category. If they are the ones you want, search for the parent on the **Branches** tab and
select it.

## Whole Ontologies

Some branch-finding strategies also find good ontologies. Instead of searching for "location" or
"city" as an ontology name, search for a distinctively named instance such as "Sacramento" to
see which ontologies contain it. If none of them suits you, you can
[create your own vocabulary](#adding-your-own-terms).

### Serendipity and Reuse

As you use CEDAR and search for your concepts, you learn which ontologies cover them and which
ones others use in their templates. Searching CEDAR for templates like yours can turn up
fields, or whole elements, to reuse. CEDAR itself is a responsive way to browse a wide range of
terms and ontologies.

### Browsing BioPortal

[BioPortal](https://bioportal.bioontology.org) says more about each ontology than CEDAR does. Search from
its front page or [search page](https://bioportal.bioontology.org/search) to see the context of
many matching terms at once. The [BioPortal Annotator](https://bioportal.bioontology.org/annotator)
searches for many terms at once; its advanced features are worth exploring.

### Finding the Best Ontology: The Recommender

To find the best ontology, or combination of ontologies, for a set of related terms, the
[BioPortal Recommender](https://bioportal.bioontology.org/recommender) is very effective. Its use
is largely self-explanatory, and its advanced options can match your terms to the best
*combination* of ontologies. Once you know which ontologies you want, use **Narrow search to** in
CEDAR to search only those.

### Browsing Elsewhere

Other sources of terms exist, in formal ontologies or in published vocabularies. Converting them
into BioPortal resources can be tricky, so email the
[BioPortal support list](mailto:support@bioontology.org) for advice on your case.

## Creating Lists for Users to Choose From

CEDAR offers several ways to present a list for an author to choose from. Only a Controlled Terms
field gives each answer an identifier from an ontology. The others store plain text that you type
as you build the template. The [Field Type Reference](building-basic-templates.md#field-type-reference)
describes all of them.

| Field Type | Where the Options Come From | How Many the Author Can Choose |
| --- | --- | --- |
| Controlled Terms | Ontologies | One, or several if the field allows multiple entries |
| Multiple Choice | A list you type | One |
| Checkboxes | A list you type | Any number |
| List | A list you type | One, or several if the field allows multiple entries |
| Multi-select List | A list you type | Any number |
