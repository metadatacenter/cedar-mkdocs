# Authentication

API requests act on behalf of a CEDAR account and follow that account's permissions. Log in to
CEDAR, open **Profile** from the [Workspace profile icon](../../user-guide/your-cedar-workspace.md)
and copy the appropriate API key. The profile lets you create, regenerate and
delete keys. Update integrations that use a key when you replace it. For a long-running
project integration, use a dedicated project account rather than tying the workflow to one person's
account.

The key is sent in the `Authorization` header:

```text
Authorization: apiKey <YOUR_API_KEY>
```

Set the resource and terminology service addresses for your deployment. The
following examples assume that `CEDAR_API_KEY` is already available in the shell
from your secret manager.

```bash
export CEDAR_API="https://resource.metadatacenter.org"
export CEDAR_TERMINOLOGY_API="https://terminology.metadatacenter.org"
```

Treat the API key as a password. Do not place it in source code or commit it to a repository.
