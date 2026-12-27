# OpenView

OpenView shows a CEDAR resource on the web, where anyone who has its address can read it without a
CEDAR account. Use it when the people who need to read your work are not CEDAR users, such as
reviewers, collaborators at another institution, or readers of a paper that cites the metadata.

You can open templates, elements, fields, value constraints, metadata instances, and folders in this
way. You must own the resource or have the Manager role on it, and you can withdraw it at any time.

## Making a Resource Public

Choose **Enable OpenView** from the resource's menu (**⋮**) and click **Enable OpenView**.

![The menu of a template, with the OpenView commands at the end](../img/userguide/enable-openview-menu-20190908.png){:width="25%" class="centered"}

A metadata instance is shown on the form of its template, so the template must be public too. If it is
not, a reader who opens the instance sees a message in place of the metadata.

Making a folder public also makes everything in it public, through every level of nested folders.
Anything you add to the folder later becomes public as well.

## Sharing the Address

Choose **Open in OpenView** from the resource's menu to see its public page. You can copy the address
from the browser, or from the **OpenView** row of the [information panel](your-cedar-workspace.md#the-information-panel).
Readers need nothing else.

## What a Reader Sees

The public page of a template, element, or field shows it as an empty form, with its title,
description, version, and status at the top. The page of an instance has the instance's own name as
its title. The name of its template and the instance's description follow, and then the form with its
answers. Where fields are grouped, buttons expand or collapse every group. The download button saves
the resource in [several formats](viewing-resource-information.md#viewing-a-resource-as-raw-json).
Printing an instance puts every page of its form and every entry of a repeated group on paper.

![A template in OpenView](../img/userguide/openview-template-header-metadata-2019117.png){:width="90%" class="centered"}

The page of a value constraint lists its rules. For controlled terms, the reader can also look through
the terms it allows.

The page of a folder shows its description and its contents, with a tile for each item. A folder of
more than 500 items takes several pages, with **Previous** and **Next** below the tiles. When the
folder is inside another public folder, the path at the top leads up to it. The eye icon on a tile
opens a preview without leaving the folder. In the preview of a template, **Try out** lets the reader
type into the form. Nothing typed there is saved.

A reader cannot see who has access to the resource, which private folders hold it, or who belongs to
your groups, and cannot change anything. [The permission model](advanced-topics/permission-model/openview.md)
states these limits in full.

If a resource is not public, its page says so. **Sign in to CEDAR** opens the resource in CEDAR for a
reader who has an account with access to it.

## Withdrawing a Resource

Choose **Disable OpenView** from the resource's menu and click **Disable OpenView**. Its public page
stops working at once.

If a folder above the resource is public, the resource stays public. The dialog tells you when this is
so and names the folder. To withdraw the resource, disable OpenView on that folder or move the
resource out of it.
