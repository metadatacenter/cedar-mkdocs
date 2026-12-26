# Group Administration

Only individual users can belong to a group; one group cannot be a member of another.

Groups use a dedicated **Group Administrator** role for users who can rename the group, add or
remove members, and assign or revoke the **Group Administrator** role itself. Ordinary group
members can view the group's name, administrators, and membership list, but cannot add or remove
other members. Every **Group Administrator** is also a member of the group, every group must keep
at least one administrator, and removing an administrator from the group revokes their
administrator role at the same time.

Once a user is removed from a group, permissions granted to that group no longer apply to them,
though any direct grants or memberships in other groups remain unaffected.
