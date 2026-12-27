# Managing Resources

Resources in CEDAR are artifacts and the folders that hold them. The artifacts are templates,
elements, fields, value constraints, and metadata instances. You manage them in the
[Workspace](your-cedar-workspace.md), where you can copy, move, rename, and delete them and decide who
has access to them.

## The Resource Menu

Every resource has a menu. Click the vertical dots (**⋮**) at the right of its row to open it.

![The menu of a template](../img/userguide/resource-menu.png){:width="75%" class="centered"}

The menu lists the commands that apply to that kind of resource. Only a template has **Populate**, for
example, and a folder has no **Copy**. A command is grayed out when you cannot use it now, either
because your role does not allow it or because of the state of the resource. **Create Draft** is
grayed out on an artifact that is already a draft.

**Open** shows a folder's contents, or opens an artifact in its editor. A template, element, or field
opens in the Template Designer, a value constraint in the Value Constraint Designer, and an instance
in the Metadata Editor. **Populate** opens an empty form for the template, as
[Filling Out Metadata](filling-out-metadata.md) describes.

Three groups of commands are described elsewhere. **Permissions** shows who has access, which
[Sharing Resources](sharing-resources.md) explains. **Publish** and **Create Draft** belong to
[Artifact Versioning](artifact-versioning.md), and the commands for showing a resource on the web to
[OpenView](openview.md).

## Choosing a Destination

**Copy** and **Move** both ask where the resource should go. The dialog starts at the current folder
and shows its path under **Destination**, with the folder's subfolders beneath it. Click a subfolder to
go into it, or click a folder in the path to go back up. The last folder in the path is the
destination.

![Choosing where to move a template](../img/userguide/destination-dialog.png){:width="50%" class="centered"}

You need the Editor role on the destination. If you do not have it, the dialog says that you cannot use
the folder, and the button that copies or moves stays disabled. **Move** is also disabled while the
destination is the folder the resource is already in.

## Copying

Choose **Copy**, change the suggested name if you like, choose a destination, and click **Copy**. You
need the Viewer role on the artifact. The copy is yours, whoever owns the original.

A folder cannot be copied.

## Moving

Choose **Move**, choose a destination, and click **Move**. You need the Manager role on the resource.
Moving a folder moves everything in it.

To move several resources at once, [select them](#deleting) and click the move icon above the list.

A move can change who has access to a resource, because access also comes from the folders that contain
it. [Access Through Folders](sharing-resources.md#access-through-folders) explains how.

## Renaming

Choose **Rename**, enter the new name, and click **Rename**. The dialog also lets you change the
description. You need the Editor role on the resource. A folder's name cannot contain `/`, which
separates the folders in a path, and it cannot be the name of another item beside the folder.

## Deleting

A deletion cannot be undone.

To delete an artifact, choose **Delete** and confirm. You need the Editor role on it. A template that
has instances cannot be deleted until those instances are gone, including any that you cannot see. The
dialog says how many there are.

To delete several resources at once, select them and click the trash icon above the list. Hold **Ctrl**
(**Command** on a Mac) while you click to add a resource to the selection, or **Shift** to select
everything in between.

Only the owner of a folder can delete it, and doing so deletes everything inside. CEDAR first checks
the whole folder and lists what would be deleted. It refuses if anything stands in the way, such as an
item you may not delete or a template with instances outside the folder. The dialog says what the
obstacle is, and nothing is deleted.
