# Categories

Categories organize artifacts by subject. A folder holds an artifact in one place, while a category
can gather artifacts from many folders. An artifact can have several categories. Templates, elements,
fields, value constraints and metadata instances can all have categories. Folders cannot.

Categories form a hierarchy that every CEDAR user can see. To add a category to an artifact, you need
the right role on that category and permission to edit the artifact. The
[Category Model](advanced-topics/category-permission-model.md) defines what each role
permits.

You browse and manage categories in the [CEDAR Workspace](https://workspace.metadatacenter.org). You
add them to artifacts through the CEDAR REST API.

## Seeing an Artifact's Categories

Select the artifact in the Workspace and open the information panel. The **Details** tab lists the
artifact's categories. Each is shown with the categories above it, so that two categories with the
same name can be told apart. An artifact without categories has no such list.

![The information panel, listing one category for the selected template](../img/userguide/categories-details.png){:width="95%" class="centered"}

## Adding a Category to an Artifact

The Workspace shows an artifact's categories but does not change them. To add or remove one, call the
CEDAR REST API, as described in
[Categories and Users](../developer-guide/cedar-rest-apis/resource-changes.md#categories-and-users).
The Categories page tells you whether your role lets you add the category you have selected.

A change of category does not create a new version of the artifact, and you can change the categories
of a published version. A new draft starts with the categories of the version it was made from. A copy
starts with none.

## Creating and Changing Categories

To see the whole hierarchy, open the actions menu (**⋮**) at the top right of the Workspace and
choose **Categories**. Select a category to see its description and who has a role on it. What you can
change depends on your own role.

![The Categories page, showing a category with two categories beneath it and the roles on it](../img/userguide/categories-page.png){:width="95%" class="centered"}

With the **Editor** or **Manager** role on a category, you can change its name and description, and
add a category beneath it under **Add a subcategory**. You become the owner of each category you
create. A category stays where it was created, because CEDAR cannot move a category to another place
in the hierarchy.

Only administrators can add a top-level category. To request one, contact the CEDAR team.

You can also delete a category with either role, provided it is empty. CEDAR refuses to delete a
category that has others beneath it or that any artifact still has, including an artifact that belongs
to someone else.

## Choosing Who Can Use a Category

The **People and groups** section of the Categories page lists the roles on the selected category. A
role also applies to every category beneath it.

| Role | What it permits |
|---|---|
| **Classifier** | Add the category to artifacts you can edit, and remove it from them. |
| **Editor** | Everything a Classifier can do, plus change or delete the category and add categories beneath it. |
| **Manager** | Everything an Editor can do, plus change who has a role on the category. |

A Manager or the owner can give a role to a person or a group. To open a category to every CEDAR user,
give the **Everyone** group the Classifier role. Everyone cannot be an Editor or a Manager.

The owner can make another person the owner. Once ownership is transferred, only the new owner can
transfer it again.
