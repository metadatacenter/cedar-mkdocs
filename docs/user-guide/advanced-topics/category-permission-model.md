# Category Model

CEDAR categories form a hierarchy used to classify artifacts.

Categories help a community apply a shared organization to its work. Users can browse categories
when finding artifacts. Users with the right roles can apply categories to artifacts, maintain the
categories themselves and control who has access to them.

These activities carry different responsibilities. Browsing a category does not require permission
to change it. Applying a category does not require permission to maintain it or control access to
it. The category permission model specifies who may perform each activity.

## Categories and Principals

A **category** is a named label used to classify CEDAR artifacts — templates, elements, fields,
value constraints, and metadata instances (folders are not classified with categories).

Categories form a tree in which every category except the root has a single parent. Once created,
a category stays under its parent and cannot be moved to another branch. Categories and artifacts
have a many-to-many relationship: one category can classify any number of artifacts, and an
artifact can carry multiple categories.

Every category is owned by exactly one **owner**, the individual user responsible for it; a group
cannot own a category.

## Roles and Capabilities

CEDAR has four roles to control access to categories. Each role can be assigned to a user or group.
Each role provides a defined set of capabilities on the category.

| Category capability | **Viewer** | **Classifier** | **Editor** | **Manager** |
|---|:---:|:---:|:---:|:---:|
| Read the category and its descriptive metadata | ✓ | ✓ | ✓ | ✓ |
| Use the category to classify an artifact | — | ✓ | ✓ | ✓ |
| Remove the category from an artifact's classifications | — | ✓ | ✓ | ✓ |
| Change the category's name or descriptive metadata | — | — | ✓ | ✓ |
| Create a child category | — | — | ✓ | ✓ |
| Delete the category when it has no children or classified artifacts | — | — | ✓ | ✓ |
| Change who has the **Viewer**, **Classifier**, **Editor** or **Manager** role | — | — | — | ✓ |

The roles are cumulative. **Classifier** includes every **Viewer** action. **Editor** includes every
**Classifier** action. **Manager** includes every **Editor** action.

Assigning **Viewer**, **Classifier**, **Editor** or **Manager** to a user or group on one category is
called a **direct grant**.

The owner has every **Manager** capability. The owner alone can transfer ownership to another user.
Ownership is not a role. The system does not add a role grant to represent ownership.

The **Classifier** role separates classification from category editing. A user can use an approved
category without being allowed to rename it, add children or delete it.

The **Editor**/**Manager** boundary separates category maintenance from access control. An
**Editor** can maintain the category. Only a **Manager** or the owner can change which users and
groups can access it.

## Role Inheritance

A role granted on a category also applies to every descendant of that category. The role applies
through every level of the category tree.

If a user owns a category, the user has the **Manager** role on every descendant. Owning an ancestor
does not make the user the owner of a descendant.

Access flows down the category tree. It does not flow up the category tree. A direct grant on a
category does not provide access to its parent or siblings.

## Access to a Category

To determine one user's access to one category, the system performs these checks:

1. Check whether the user owns the category. The owner may perform every **Manager** action and may
   transfer ownership.
2. Check whether the user has a direct grant on the category. If so, include the role from that
   grant.
3. Identify every group to which the user belongs. For each group, check whether the group has a
   direct grant on the category. Include the role from every grant found.
4. Examine every ancestor of the category, from its immediate parent to the root category. Include
   every role granted on those ancestors to the user or to one of the user's groups.
5. Check whether the user owns an ancestor of the category. If so, treat the user as having the
   **Manager** role on the category.

If more than one role applies, **Manager** takes precedence over **Editor**, **Editor** takes
precedence over **Classifier**, and **Classifier** takes precedence over **Viewer**. One grant never
reduces access supplied by another grant.

Revocation takes effect immediately when CEDAR checks whether a user may access a category. Search
indexes may take longer to remove the category from discovery. Search indexes never authorize
access.

## Required Authority

The following table defines the minimum authority required for each category operation. The
required authority may be a role or ownership. Ownership is not a role.

A more capable role satisfies a less capable role requirement. The owner of a category has every
**Manager** capability. The owner therefore satisfies every role-based requirement on that
category.

| Operation | Required authority |
|---|---|
| Read a category | **Viewer** on the category |
| Create a child category | **Editor** on the parent category |
| Update a category's name or descriptive metadata | **Editor** on the category |
| Delete an empty category | **Editor** on the category |
| Attach a category to an artifact | **Classifier** on the category and permission to update the artifact |
| Detach a category from an artifact | **Classifier** on the category and permission to update the artifact |
| Add, change or remove a direct grant | **Manager** on the category |
| Transfer ownership | Owner of the category |

A user who creates a category becomes its owner.

A category is empty when it has no child categories and classifies no artifacts. Category deletion
must fail when the category is not empty.

## Classification

Classifying an artifact touches both the artifact and the category, so CEDAR checks permission on
both sides. Both attaching and detaching a category require the **Classifier** role on that
category (whether granted directly, inherited from an ancestor category, or received through a
group) together with permission to edit the artifact.

Attaching or detaching a category never changes ownership or sharing settings on either the
category or the artifact. When you create a new draft from a published version, the draft inherits
the previous version's categories, whereas copying an artifact starts with no categories attached.
When several category changes are submitted together, CEDAR applies them as a single all-or-nothing
update: if you lack permission for any one of them, none are applied.

## Sharing

Each category has one owner and an **access-control list (ACL)** holding direct **Viewer**,
**Classifier**, **Editor**, or **Manager** grants to users and groups (at most one direct role per
user or group). Neither ownership nor roles inherited from ancestor categories are stored in the
ACL.

The owner and any **Manager** can add, change, or remove direct grants without affecting ownership
or inherited roles (transferring ownership is a separate action). The **Everyone** group may hold
the **Viewer** or **Classifier** role — never **Editor** or **Manager**. Granting **Classifier**
to **Everyone** lets any signed-in CEDAR user apply that category and its descendants to artifacts
they can edit; on the root category, **Everyone** can hold only **Viewer**, since a role on the
root applies across the entire tree.

Permission changes are applied all at once and protected against accidental overwrites: if someone
else updates a category's sharing settings after you loaded them, CEDAR rejects the outdated change
so you can reload and review the current permissions first.

Anyone who can read a category can view its owner and direct grants. Alongside the category itself,
CEDAR also reports your own effective access — whether you own it, your highest applicable role,
and which actions you can take — without exposing which specific group or ancestor grant supplied
that access.

## Ownership Transfer

Ownership transfer replaces the category's owner with one named user. If the new owner has a direct
grant on the category, the transfer removes that direct grant. All other direct grants remain
unchanged.

The roles inherited from ancestor categories remain unchanged. If the former owner owns an ancestor
or has the **Manager** role on an ancestor, the former owner retains the **Manager** role on the
transferred category.

The former owner loses the access provided by ownership. Any role that applies through a direct
grant, group membership, the **Everyone** group or an ancestor category remains unchanged.

Each grant is evaluated independently. Removing one grant does not remove access supplied by
another grant. To remove all access from the former owner, every grant that applies to that user must
be removed.

## Root Category

The root category anchors the category tree. It has no parent. A designated administrative user
owns it.

The root category cannot be renamed, deleted or attached to an artifact. Its ownership cannot be
transferred. A role granted on the root category applies to every other category.

A top-level category is a child of the root category. Creating one requires the **Editor** role on
the root category. Unless that role has been granted to someone else, only platform administrators
can create top-level categories.

CEDAR assigns the **Viewer** role on the root category to the **Everyone** group. Every authenticated
user can therefore browse the category tree. Browsing does not provide permission to classify an
artifact or change a category.

## Administrative Authority

Platform administrators can be granted explicit recovery authority over categories so they can
step in when a category role requirement would otherwise block maintenance. Recovery authority
never includes transferring ownership (which remains restricted to the current owner), and it does
not assign a category role, add a direct grant, change the owner, or appear in the category's
sharing list.

Ordinary accounts never hold global permission to modify categories across the tree; any automated
service that maintains a managed branch must either be granted roles on that branch or given
explicitly scoped administrative authority.
