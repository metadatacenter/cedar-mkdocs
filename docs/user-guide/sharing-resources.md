# Sharing Resources

A resource in CEDAR, whether a folder, a template, an element, a field, a value constraint, or a
metadata instance, starts out reachable only by its owner. To let other people see or work on it, you grant them a
role on the resource, or on a folder that contains it. Sharing rests on those roles, on the
Permissions dialog that assigns them, on groups that let you grant access to a whole team at
once, and on ownership. To publish a resource to the open web, for readers without a CEDAR
account, use [OpenView](openview.md) instead.

CEDAR applies the rules of the
[CEDAR permission model](advanced-topics/permission-model/index.md). That specification is the
authority on what each role permits. The Permissions dialog and the Groups page put it to work.

## Roles and the Owner

CEDAR has three roles for access to a resource. Each can be given to a user or to a group, and
giving one is called a grant.

| Role | What it permits |
|---|---|
| **Viewer** | Read the resource. On a folder, see what it contains. |
| **Editor** | Everything a Viewer can do, plus change the resource's content and descriptive metadata and delete it. On a folder, create resources in it or copy resources into it. |
| **Manager** | Everything an Editor can do, plus change who has access, move the resource, and enable or disable OpenView for it. |

The roles are cumulative, so a Manager is also an Editor and a Viewer. The line between Editor
and Manager is deliberate. An Editor can change what a resource says but not who can reach it.
[Roles and Grants](advanced-topics/permission-model/roles-and-grants.md) lists every capability
of every role, and [Required Authority](advanced-topics/permission-model/required-authority.md)
gives the minimum role for each operation.

Every resource also has exactly one **owner**, the user who created it. A copy belongs to
whoever made the copy. The owner has every Manager capability and is the only user who can hand
the resource to a new owner. Ownership is recorded apart from the roles, so the owner's row in
the Permissions dialog carries no role. A group cannot own a resource.

### Access Through Folders

A role granted on a folder applies to every resource inside it, through every level of nested
folders. Granting a team the Editor role on one project folder is therefore the usual way to let
it work on many resources at once. Access flows down the folder tree only. Holding a role on a
resource reveals nothing about the folder that holds it or about its neighbors.

Owning a folder gives you the Manager role on everything in it, without making you the owner of
those resources. Moving a resource keeps its owner and its own grants, but the grants of the old
location stop applying and those of the new location begin to. When several grants apply to one
user, the most capable role wins, and no grant ever reduces the access another grant supplies.
[Access to Resources](advanced-topics/permission-model/access-to-resources.md) states the full
evaluation order.

## The Permissions Dialog

To open the dialog, choose **Permissions** from the resource's menu, the vertical dots (**⋮**) at the
right of its row. Two buttons with the same shield icon also open it. The one beside the refresh
button above the list opens the permissions of the folder you are in. The one in the **Your access**
row of the information panel opens those of the selected resource. Your home folder has no such
button, because a home folder cannot be shared.

Anyone who can view a resource can open its Permissions dialog and see who has access. Only the owner
and users with the Manager role can change anything there.

![](../img/userguide/permissions-menu.png){:width="75%" class="centered"}

The dialog names the resource and its type. On a folder, a notice reminds you that whatever you
grant here applies to the folder's contents as well. **Your access** states your own role and whether
you can change the roles of others. The table under **Owner and roles** lists the owner, every role
assigned directly to this resource, and every role that comes from a folder it is in. A role from a
folder names that folder and is changed there, not here. If the resource is in a folder you cannot
open, the dialog says that the roles from that folder are not shown. When the table has more than ten
names, a **Search this list** box at its top finds people and groups in it by name.

![](../img/userguide/permissions-dialog.png){:width="75%" class="centered"}

Every change made in the dialog is saved as soon as you make it. **Done** closes the dialog and
refreshes the Workspace.

### Granting Access

Under **Add users or groups**, start typing a name into the **User or group** box. Users and
groups that match appear as you type, and you pick one. You can type a person's first and last names
in either order. When two people found have the same name, their email addresses appear beside their
names so that you can tell them apart. Choose a role, Viewer unless you change it, and click **Add**.
The new grant joins the table.

![](../img/userguide/permissions-add-user.png){:width="75%" class="centered"}

Repeat for each person or group. The **Type** column distinguishes a user, a group that you or a
colleague created, and the built-in group Everyone.

![](../img/userguide/permissions-access-list.png){:width="75%" class="centered"}

### Sharing with Everyone

The built-in group **Everyone** contains every CEDAR user. Granting it the Viewer role makes a
resource readable by anyone who is signed in, and the resource then appears under *Shared with
Everyone* in the left pane of every user's Workspace. Everyone can hold no role other than
Viewer, so nobody can open a resource to editing by all users at once. The grant reaches
signed-in users only. Readers without an account need [OpenView](openview.md).

### Changing and Removing Access

To change a grant, choose another role in its row. The change takes effect at once. To remove a grant,
click the trash icon at the end of the row and confirm. Removing a grant removes only that grant. A user who
also belongs to a group with access, or who holds a role on a containing folder, keeps the
access those grants supply.

Revocation applies immediately to every access check. The lists and search results that show a
user their resources come from a search index, which can take a little longer to reflect the
change.

### Transferring Ownership

Only the owner can transfer ownership, and only to a user. In the new owner's row, check the box
in the **Owner** column. The dialog asks you to confirm, because you may lose your own access to
the resource.

![](../img/userguide/permissions-transfer-ownership.png){:width="75%" class="centered"}

Once you confirm, the other user becomes the owner. Any direct grant that user held on the
resource is removed, since ownership supersedes it, and all other grants stay as they were. You
keep only the access that other grants still give you, such as a role through a group or a
containing folder, or ownership of a containing folder. The dialog then closes, since you may no
longer be able to manage the resource.
[Ownership Transfer](advanced-topics/permission-model/ownership-transfer.md) covers the
remaining cases.

## Seeing Who a Resource Is Shared With

In the Workspace, a resource that has a role granted on it directly carries a small mark of two
people after its name, in the list and in the tiles. A resource without the mark has no grants of
its own. Other users may still reach it through a folder that contains it.

Click the mark to see who holds a role. **Shared with** names Everyone first, then groups, then
people, with the role of each. It shows up to six names and says how many more there are.
**Permissions** opens the Permissions dialog, which has the whole list and the roles that come from
folders. To close **Shared with**, click elsewhere on the page or press Escape.

![](../img/userguide/shared-with.png){:width="75%" class="centered"}

## Groups

A group is a named set of CEDAR users. A role granted to a group applies to every current
member, so someone who joins the group gains that access and someone who leaves it loses it. Use
a group whenever a set of people should have the same access to some content, such as a lab team
or a set of curators.

Groups have a page of their own. Open the menu at the top right of the Workspace, the vertical
dots (**⋮**) next to your user icon, and choose **Groups**.

![](../img/userguide/header-more-menu.png){:width="75%" class="centered"}

### Creating a Group

On the **Create group** tab, enter a name and click **Create group**. You become the group's
first member and its Group Administrator. A group name must be unique across CEDAR.

![](../img/userguide/groups-create.png){:width="75%" class="centered"}

### Managing a Group

On the **Manage groups** tab, type the group's name into **Find a group** and pick it. Any CEDAR user
can see a group's name and description. Its Group Administrators also see its members, and can change
the name and description and click **Save**.

![](../img/userguide/groups-manage.png){:width="75%" class="centered"}

To add someone, search for them under **Add a member** and click **Add member**. To remove
someone, click the trash icon in their row. The **Group Administrator** checkbox in each row marks
the members who can change the group.

CEDAR asks you to confirm before it gives a member that role or takes it away. Nothing is saved until
you confirm, so the checkbox stays as it was if you cancel.

![](../img/userguide/groups-administrator-confirm.png){:width="75%" class="centered"}

A group must always have at least one Group Administrator, so the last one can neither be
removed from the group nor lose the role. Their checkbox and their trash icon are disabled, and
hovering over either says why.

### Belonging to a Group

If you are a member of a group and not one of its Group Administrators, opening it on the **Manage
groups** tab shows who its administrators are, so you know whom to ask for a change. **Leave group**
takes you out of the group and ends the access it gave you. Only an administrator can add you back.

### Deleting a Group

On the **Delete group** tab, find the group, click the trash icon beside its description, and confirm.
Only a Group Administrator can delete a group. Every grant that named the group stops applying to its
former members, though a member may still have access through another grant.

![](../img/userguide/groups-delete-confirm.png){:width="75%" class="centered"}

The built-in group Everyone cannot be changed or deleted.
[Group Administration](advanced-topics/permission-model/group-administration.md) states the
rules for groups in full.

## Seeing What Is Shared with You

The left pane of the Workspace has two entries for content other people have opened to you.
*Shared with Me* lists resources shared with you directly or through a group you belong to. It also
lists what you own inside a folder you cannot open, such as a template whose ownership was
transferred to you. *Shared with Everyone* lists the resources shared with every CEDAR user. A resource
can appear in both lists. If a colleague makes you an Editor of a template that every CEDAR user can
view, you find it under *Shared with Me* as well as *Shared with Everyone*. A resource that reaches you
only because everyone can view it stays out of *Shared with Me*.

To see who owns a resource and what role you have on it, select it and look at the **Owner** and **Your
access** rows of the information panel. The button at the far right of the header opens and closes the
panel.

## Sharing Via the Web

CEDAR publishes content to the web through OpenView, which makes a resource readable by anyone
holding its address, with no CEDAR account required. Only the owner or a Manager can enable it.
[OpenView](openview.md) covers publishing a resource, reading a published one, and withdrawing
it.

## Common Questions

**How do I keep a resource private, or make it public?** A resource stays private while it sits
in your own folders and neither it nor any folder above it carries a grant. To open it to every
CEDAR user, grant the Everyone group the Viewer role. To open it to the web, enable OpenView.

**How can someone collaborate with me on many resources?** Put them in one folder and grant your
collaborator, or a group, the Editor role on that folder. Grant the Manager role instead if they
should also share the folder onward or move resources out of it.

**Why can't I save metadata in the folder that holds its template?** Templates are often kept in
folders their users can only view. Filling out a template creates a new instance in the folder you
are looking at, which needs the Editor role on that folder. Open the template from *Shared with Me* or
from search results instead. CEDAR then saves the instance in your home folder, and you can move it
into any folder where you are an Editor.

**How can I tell who else can reach a resource?** Click the mark of two people after its name to see
the grants made directly on it. The Permissions dialog also lists its owner and the grants on the
folders above it. It cannot show the grants on a folder you cannot open, and says so when there is
one.

**Why does a shared resource not appear right away?** Access itself is granted the moment the
change is saved. The listings and search results that show the resource are drawn from a search
index, which can take a few seconds to catch up, and longer for a large folder.
