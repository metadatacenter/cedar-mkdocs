# Configure Your Installation

The repositories contain safe example settings, not the configuration for your particular copy of
CEDAR. Keep installation-specific values at the top of `CEDAR_HOME`, outside the Git checkouts.
That keeps passwords and API keys out of version control and allows the repositories to be updated
without overwriting your choices.

## Create Local Configuration Files

Start from the supplied templates:

```bash
cd "$CEDAR_HOME"
cp cedar-development/bin/templates/set-env-external.sh ./set-env-external.sh
cp cedar-development/bin/templates/set-env-internal.sh ./set-env-internal.sh
```

The internal file holds credentials used among the local CEDAR services. The external file holds
credentials for services outside CEDAR, most notably BioPortal.
Edit the copies in `CEDAR_HOME`; do not edit the templates in `cedar-development`.

## Connect CEDAR to BioPortal

Template authors use CEDAR to find ontology terms while designing fields and entering metadata.
Those searches go through CEDAR's terminology service to BioPortal. The public BioPortal endpoint
is already the default, but it requires an API key.

Obtain a key by following the
[BioPortal account help](https://bioportal.bioontology.org/help#Getting_an_API_key), then replace
the placeholder `CEDAR_BIOPORTAL_API_KEY` in `$CEDAR_HOME/set-env-external.sh`. The other supplied
credentials are deliberately simple local defaults. They are suitable only for an isolated
local installation.

## Make cedarcli Available

The CEDAR command-line interface, `cedarcli`, builds, starts, stops, and checks the installation.
Make it available in the shell where you will operate CEDAR:

```bash
export CEDAR_HOME="$HOME/CEDAR_DOCKER"
alias cedarcli='source "$CEDAR_HOME/cedar-cli/cli.sh"'
```

For a local installation, use BioPortal rather than expecting a local terminology catalog:

```bash
export CEDAR_TERMINOLOGY_STORE_CATALOG=""
mkdir -p "$CEDAR_HOME/cedar-term"
```

The empty catalog setting selects BioPortal for ordinary lookups. The CLI saves
this choice along with the image prefixes when you select Docker mode. To use
BioPortal, continue with [image repositories](#select-the-cedar-image-repositories).

## Version-Aware Terminology Search

The [embedded value constraint designer and term picker](../cedar-embeddable-value-constraint-designer/first-designer.md)
needs a version-aware terminology service. To run one locally, first
[prepare a populated store](https://github.com/metadatacenter/cedar-development/blob/release-3.0.6/ops/VERSIONING-RUNBOOK.md#serving-the-store)
in `$CEDAR_HOME/cedar-term`. Include `catalog.sqlite`, its snapshot files and
`search-index.sqlite` for searches across vocabularies. Compose mounts this
directory read-only at `/cedar/term`. Select the **container** path before
setting Docker mode.

```bash
export CEDAR_TERMINOLOGY_STORE_CATALOG=/cedar/term/catalog.sqlite
```

The Docker profile already points to `/cedar/term/search-index.sqlite`.
To change the saved choice later, stop the deployment, clear the mode, repeat
the catalog and image settings, then select Docker mode and start the stack again.

## Select the CEDAR Image Repositories

The verified CEDAR build trains used by this guide are published in two Nexus repositories. Set
their image prefixes before selecting the deployment mode; cedarcli records them with the mode so
later commands work from a bare shell:

```bash
export CEDAR_IMAGE_PREFIX=nexus.bmir.stanford.edu/docker-cedar
export CEDAR_BASE_IMAGE_PREFIX=nexus.bmir.stanford.edu/docker-cedar-internal
```

Anonymous reads are enabled for these repositories, so an ordinary installation does not need a
Nexus login. The values use Docker image syntax, not web addresses: do not add `https://`, an image
tag, or a trailing slash. The runtime prefix controls the 24 images Compose pulls and starts. The
base prefix identifies the two Java base images used only while constructing images. CLI image
cleanup covers both prefixes, so keep them unchanged throughout a build and deployment.

## Select Docker Mode

Choose the topology once before running Docker commands:

```bash
cedarcli mode docker
```

This command starts nothing. It loads and validates the Docker configuration, checks that every
Compose project can be rendered, and records the selection in `$CEDAR_HOME/.cedar/mode.json`.
Later `cedarcli docker ...` commands work from a bare shell because cedarcli loads the recorded
profile itself. A second mode selection is rejected. To switch after stopping the current
deployment, run `cedarcli mode --clear` and then select the replacement mode.

Confirm the recorded mode, profile, and image repositories:

```bash
cedarcli env status
```

Before changing modes, the CLI checks that nothing from another topology is still running on the
same ports. Selecting `docker` or `hybrid` rejects running native backend or infrastructure
services, and `hybrid` rejects leftover Docker frontend containers while allowing the six native
frontend servers. Before running `cedarcli mode --clear`, stop whatever the current mode manages
(native services for `native`, Docker containers for `docker`, or both for `hybrid`, plus the
optional admin stack via `cedarcli docker stop admin` if it is running). If the saved mode and the
live machine ever get out of sync, stop commands remain available so you can bring everything down
cleanly before clearing the mode.

Leave Docker running until `cedarcli docker stop all` finishes. If Docker was already shut down
beforehand, the CLI cannot confirm that containers stopped; use `cedarcli mode --clear --force` to
clear the saved mode record so you can pick another topology (this only updates CLI state and
cannot bypass still-running CEDAR Compose projects).

The three available topologies are `docker` (everything in containers), `native` (everything on the
host), and `hybrid` (Docker backend with native frontend dev servers). Each mode restricts commands
to the services it manages, though `hybrid` also allows stopping leftover Docker frontend
containers while preventing you from starting them.

## Check the Result

Ask the CLI to render the Docker configuration before creating anything:

```bash
cedarcli docker validate
```

Each Compose project should report `OK`. This check rejects an invalid image prefix and catches
missing variables or malformed Compose configuration early; it does not start Docker or modify
application data.
