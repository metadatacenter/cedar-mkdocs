# Artifact Versioning

CEDAR lets you publish versions of templates, elements, fields and value constraints so that
people can keep using an existing version while you work on changes. A **draft** is editable. A
**published** version has fixed content and remains available when you create a newer version.

You publish an artifact and create new drafts of it from its menu in the Workspace. The same
steps apply to every kind of versioned artifact. For the full versioning rules, see the
[CEDAR Versioning Model](advanced-topics/versioning-model/index.md).

## Working on a Draft

A new artifact starts as a draft with version number `0.0.1`. You can edit and save it as often
as you need. Saving updates the draft without changing its identifier or version number.

The example is a Principal Investigator element with fields for an investigator's name and
ORCID. The card at the top shows its version number and the word **Draft**. Click **Save** to
save your changes. See [Saving and Closing](building-basic-templates.md#saving-and-closing) for
what the word beside the button means.

![](../img/userguide/versioning-element-draft.png){:width="80%" class="centered"}

## Publishing a Version

To publish a draft, open its menu (the vertical dots, **⋮**) in the Workspace and choose
**Publish**. **Create Draft** is unavailable, because the artifact already has a draft.

![](../img/userguide/versioning-draft-menu.png){:width="80%" class="centered"}

In the dialog, choose a version number. It has a major, a minor and a patch part, following the
[semantic versioning](https://semver.org/#summary) convention. Suffixes such as `-RC1` or
`-beta` are not supported. You can keep the draft's number or enter a higher one. You cannot
publish with a lower number.

Use the major number for changes that require users to adapt their templates or metadata, the
minor number for compatible additions, and the patch number for small corrections. CEDAR does
not choose a number based on your changes.

![](../img/userguide/versioning-publish-dialog.png){:width="80%" class="centered"}

After publishing, the Workspace shows the version number followed by **Published**. In the
artifact's menu, **Publish** is grayed out and **Create Draft** is available.

![](../img/userguide/versioning-published-menu.png){:width="80%" class="centered"}

A published version opens read-only. A notice says so, and **Save** is unavailable.

![](../img/userguide/versioning-published-locked.png){:width="80%" class="centered"}

## Creating the Next Version

To update a published artifact, choose **Create Draft** from its menu. CEDAR creates a new draft
with its own identifier and records which published version it came from. The published version
remains unchanged.

The dialog suggests the next patch number, such as `1.0.1` after `1.0.0`. You can choose a
higher number now or when you publish the draft. The draft is saved in the folder shown under
**Destination**, which starts as the current folder. To choose another, click a folder in the
path or in the list beneath it.

![](../img/userguide/versioning-create-version-dialog.png){:width="80%" class="centered"}

The Workspace lists the new draft and its published predecessor under the same name.

![](../img/userguide/versioning-series-listing.png){:width="80%" class="centered"}

An artifact can have only one draft at a time. Publish that draft before creating another.
Only the owner of the latest published version can create the next draft, and they must have
Editor access to the destination folder. See
[Versioning and Permissions](advanced-topics/versioning-model/managing-versioned-artifacts/versioning-and-permissions.md)
for details.

To make a separate artifact instead, use **Copy**. A copy starts at draft version `0.0.1` and
has its own version history. CEDAR records which artifact it was copied from.

## Reusing a Version in a Template

A template can import an element or field that already exists. If the version you import is
published, the template links to that exact version. If it is a draft, the template gets its own
copy, because a draft can still change.

Open the import window as described in
[Importing Fields and Elements](building-basic-templates.md#importing-fields-and-elements).
Versions of an element have the same name, so check the **Version** column, which shows each
version's number and whether it is a draft or published.

![](../img/userguide/versioning-import-window.png){:width="80%" class="centered"}

Here, the Study template links to version `1.0.0` of the Principal Investigator element. The
element's card shows the version, and a notice says that only its configuration can change.

![](../img/userguide/versioning-template-with-element.png){:width="80%" class="centered"}

## Updating Imported Elements

Publishing a new version of an element does not change the templates that use the old one. Each
template keeps its version until someone who can edit the template upgrades it.

Suppose the Principal Investigator element gains an Institution field and is published as
version `1.1.0`. To use it in the Study template, open the template, click the arrow at the
bottom of the element's card, and select the **Version** tab. The tab names the newest published
version and offers to upgrade to it.

![](../img/userguide/versioning-update-bubbling.png){:width="80%" class="centered"}

The tab offers these actions:

| Action | What It Does |
| --- | --- |
| **Upgrade to v1.1.0** | Replaces the linked version with the newer one. |
| **Open original** | Opens the element itself. |
| **Detach to edit** | Replaces the link with a copy that you can change. |

When CEDAR can compare the two versions, the upgrade button also says whether the change is
compatible. A compatible upgrade keeps every valid instance of the template valid. A breaking
one might not.

After the upgrade, the Study template includes the Institution field. Save the template to keep
the change. Imported fields are upgraded the same way.

![](../img/userguide/versioning-template-updated.png){:width="80%" class="centered"}

### Upgrading When Metadata Already Exists

A template may already have metadata instances. CEDAR does not offer an upgrade that would make
any of them invalid. Create a new version of the template first, then upgrade the element there.
Existing instances remain associated with the template version used to create them.

## Finding Earlier Versions

Earlier published versions remain available after you publish a new one. The **Version** column
in the Workspace shows each version's number and whether it is a draft or published.

To see the versions of one artifact, select it, open the information panel, and choose the
**Version** tab. The tab shows the version's status and lists the versions before it. Click a
version to open it, click its eye icon to preview it, or click its copy icon to copy its
identifier. See
[Viewing Resource Information](viewing-resource-information.md#in-the-cedar-workspace) for more
about the panel.

![](../img/userguide/versioning-version-history.png){:width="80%" class="centered"}

The third menu above the list controls which versions appear in the Workspace and in search
results. **All versions**, the default, lists every version.

![](../img/userguide/versioning-latest-off.png){:width="80%" class="centered"}

**Latest version** lists only the newest version of each artifact. If a published artifact has a
new draft, you see the draft and not the published version.

![](../img/userguide/versioning-latest-on.png){:width="80%" class="centered"}

Your current folder, your permissions and the other filters still determine which artifacts you
see.
