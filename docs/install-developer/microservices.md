# Start the Native Backend

The Java microservices provide CEDAR's artifact, repository, user, terminology, and supporting
APIs. They all use the infrastructure configured on the previous page and run from the
JARs produced by `cedarcli build java`.

## Connect CEDAR to BioPortal

CEDAR uses BioPortal to search ontologies and controlled terms. Create a BioPortal account, obtain
its API key, and set it in `$CEDAR_HOME/set-env-external.sh`:

```bash
export CEDAR_BIOPORTAL_REST_BASE="https://data.bioontology.org/"
export CEDAR_BIOPORTAL_API_KEY="your-api-key"
```

The terminology service reads these values when it starts. Restart that service after changing
them.

## Version-Aware Terminology Search

BioPortal supports ordinary lookups. The [embedded value constraint designer and term picker](../cedar-embeddable-value-constraint-designer/first-designer.md)
also needs a version-aware terminology service. To serve a local store, first
[prepare the catalog, snapshots and search index](https://github.com/metadatacenter/cedar-development/blob/release-3.0.6/ops/VERSIONING-RUNBOOK.md#serving-the-store).
Then add these settings to `$CEDAR_HOME/set-env-internal.sh`.

```bash
export CEDAR_TERMINOLOGY_STORE_CATALOG="$CEDAR_HOME/cedar-term/catalog.sqlite"
export CEDAR_TERMINOLOGY_STORE_INDEX="$CEDAR_HOME/cedar-term/search-index.sqlite"
```

The profile supplies the list of ontologies served locally. The catalog identifies
the snapshots. The index supports searches across vocabularies. Leave the paths
unset for a BioPortal-only installation. If Terminology is already running,
restart it with `cedarcli native restart terminology` after changing the settings.

## Build and Start the Microservices

If the Java source has not been built yet, build it in dependency order:

```bash
cedarcli build java
```

Start the complete microservice tier and inspect the result:

```bash
cedarcli native start microservices
cedarcli native status
```

Every microservice should report a healthy application port and a `current` binary. A `STALE`
binary means the service is healthy but still running an older JAR and must be restarted. Frontends
will still appear stopped until the next page.

If a service does not become healthy, follow its log by process name. For example:

```bash
cedarcli native logs resource
```

## Initialize an Empty Installation

A new installation needs its initial users, folders, permissions, and search state.
**System reset deletes existing CEDAR content.** Run it only on an empty development
installation after the infrastructure and microservices are healthy.

```bash
export CEDAR_PROFILE=develop
source "$CEDAR_HOME/cedar-development/bin/templates/cedar-profile-native.sh"
cedarat system-reset
```

Confirm the reset when prompted.

For later backend work, individual services can be restarted without disturbing the rest of the
stack:

```bash
cedarcli native restart terminology
cedarcli native stop microservice terminology
cedarcli native start microservice terminology
```
