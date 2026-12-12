# Install the Native Infrastructure

Native CEDAR keeps its databases, search engine, authentication server, and public web router on
the Mac. This is the least automated part of the installation: `cedarcli` starts, stops, and checks
these services, but their initial databases and configuration still have to be created once.

The credentials below match the development defaults in `set-env-internal.sh`. Substitute your own
values consistently if you changed that file.

## Check the Locked Service Versions

Before installing anything, compare the available packages with the
[CEDAR 3.0.6 toolchain](https://github.com/metadatacenter/cedar-cli/blob/release-3.0.6/org/metadatacenter/release_support/toolchain.json).
On `develop`, use the manifest in your checkout. `cedarcli native start infra`
checks installed server versions before it starts the stack.

| Service | Native version | Installation |
| --- | --- | --- |
| MongoDB | 8.0.38 | `mongodb/brew/mongodb-community@8.0` |
| MySQL | 8.4.x | `mysql@8.4` |
| Redis | 7.2.7 | `redis` at the pinned version |
| OpenSearch | 2.19.1 | `opensearch` at the pinned version |
| Neo4j Community | 5.26.32 | Distribution under `$CEDAR_HOME/neo4j` |
| Keycloak | 26.8.2 | Distribution under `$CEDAR_HOME/keycloak` |

MySQL accepts any 8.4 patch. The other five versions must match exactly. Inspect
Homebrew’s available versions and the versions already installed.

```bash
brew tap mongodb/brew
brew info mongodb/brew/mongodb-community@8.0 mysql@8.4 redis opensearch
brew list --versions mongodb-community@8.0 mysql@8.4 redis opensearch
brew list --pinned
```

Use the [MongoDB 8.0 installation instructions](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-os-x/)
for the official tap. Homebrew may offer a newer patch even for a versioned formula.
If a required version is unavailable, use a retained formula or bottle for that version,
or choose [Docker](../install-docker/overview/index.md) or
[hybrid development](../developer-guide/cedarcli/hybrid.md) for a packaged backend.

These steps assume a **new workstation with empty data directories**. A change of
database version on an existing host requires a separate migration. In particular,
MySQL 8.4 cannot open a data directory written by MySQL 9.

Run the installation command below only if all four available formulas match.
If you installed retained versions, install nginx separately with `brew install nginx`
and skip to `brew pin`. Put the versioned binaries on your shell path so the CLI
checks the same servers that Homebrew starts.

```bash
brew install mongodb/brew/mongodb-community@8.0 mysql@8.4 redis opensearch nginx
brew pin mongodb-community@8.0 mysql@8.4 redis opensearch
export PATH="$(brew --prefix mongodb-community@8.0)/bin:$(brew --prefix mysql@8.4)/bin:$PATH"
```

Keep the `PATH` setting in your shell profile. Pinning protects an installed
version. It cannot select an older version during installation.

## Configure MongoDB

MongoDB stores CEDAR artifacts and metadata instances. Start it temporarily for account creation:

```bash
brew services start mongodb-community@8.0
mongosh
```

Create the administrative account in the `admin` database and the CEDAR account in the `cedar`
database:

```javascript
use admin
db.createUser({
  user: "mongoRootUser",
  pwd: "changeme",
  roles: [{role: "root", db: "admin"}]
})

use cedar
db.createUser({
  user: "cedarMongoUser",
  pwd: "changeme",
  roles: [{role: "readWrite", db: "cedar"}]
})

exit
```

Enable authorization in `$(brew --prefix)/etc/mongod.conf`:

```yaml
security:
  authorization: enabled
```

Restart MongoDB and confirm that the CEDAR account can authenticate:

```bash
brew services restart mongodb-community@8.0
mongosh --username cedarMongoUser --password changeme --authenticationDatabase cedar cedar
```

Exit `mongosh` after the connection succeeds.

## Configure MySQL

MySQL stores Keycloak state, application messages, and CEDAR logs. Start it and connect as the
initial root user:

```bash
brew services start mysql@8.4
mysql -uroot
```

Create the three databases and their application accounts:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'changeme';

CREATE DATABASE IF NOT EXISTS cedar_keycloak;
CREATE USER IF NOT EXISTS 'cedarMySQLKeycloakUser'@'localhost' IDENTIFIED BY 'changeme';
GRANT ALL PRIVILEGES ON cedar_keycloak.* TO 'cedarMySQLKeycloakUser'@'localhost';

CREATE DATABASE IF NOT EXISTS cedar_messaging;
CREATE USER IF NOT EXISTS 'cedarMySQLMessagingUser'@'localhost' IDENTIFIED BY 'changeme';
GRANT ALL PRIVILEGES ON cedar_messaging.* TO 'cedarMySQLMessagingUser'@'localhost';

CREATE DATABASE IF NOT EXISTS cedar_log;
CREATE USER IF NOT EXISTS 'cedarMySQLLogUser'@'localhost' IDENTIFIED BY 'changeme';
GRANT ALL PRIVILEGES ON cedar_log.* TO 'cedarMySQLLogUser'@'localhost';

FLUSH PRIVILEGES;
quit
```

If MySQL already has a root password, connect with `mysql -uroot -p` and omit the `ALTER USER`
statement unless you deliberately want to replace it.

## Configure OpenSearch and Redis

OpenSearch provides artifact search. Set its cluster name in
`$(brew --prefix)/etc/opensearch/opensearch.yml`:

```yaml
cluster.name: opensearch_cedar
```

Redis needs no additional development configuration. Its persistent local instance is used for
CEDAR's queue and cache coordination.

OpenSearch 2.19 must also use JDK 17. Its Homebrew service inherits the launchd environment, so
set this before starting it:

```bash
launchctl setenv OPENSEARCH_JAVA_HOME "$(/usr/libexec/java_home -v 17)"
```

This setting lasts for the login session; arrange for it to run at login on a persistent native
installation. A newer Homebrew JDK selected implicitly can prevent OpenSearch from starting.

## Install Neo4j

Neo4j stores users, groups, categories, and permissions. The native scripts expect an unpacked
Neo4j distribution at `$CEDAR_HOME/neo4j` rather than a Homebrew service. Install the supported
community distribution:

```bash
cd "$CEDAR_HOME"
curl -fLO https://dist.neo4j.org/neo4j-community-5.26.32-unix.tar.gz
tar -xzf neo4j-community-5.26.32-unix.tar.gz
mv neo4j-community-5.26.32 neo4j
```

Enable the bundled APOC procedures and set the development password before the first start:

```bash
mv "$CEDAR_HOME"/neo4j/labs/apoc-*-core.jar "$CEDAR_HOME/neo4j/plugins/"
printf '\ndbms.security.procedures.unrestricted=algo.*,apoc.*\n' \
  >> "$CEDAR_HOME/neo4j/conf/neo4j.conf"
"$CEDAR_HOME/neo4j/bin/neo4j-admin" dbms set-initial-password changeme
```

## Install Keycloak

Keycloak provides login and shared browser sessions. Install Keycloak 26.8.2
under `$CEDAR_HOME/keycloak` for native development.

```bash
cd "$CEDAR_HOME"
curl -fLO https://github.com/keycloak/keycloak/releases/download/26.8.2/keycloak-26.8.2.tar.gz
tar -xzf keycloak-26.8.2.tar.gz
mv keycloak-26.8.2 keycloak
```

Copy the supplied CEDAR configuration, realm, and login theme:

```bash
cp "$CEDAR_HOME/cedar-development/os-mirror/development-macos/CEDAR_HOME/keycloak/conf/keycloak.conf" \
  "$CEDAR_HOME/keycloak/conf/keycloak.conf"
mkdir -p "$CEDAR_HOME/keycloak/data/import"
cp "$CEDAR_HOME/cedar-development/os-mirror/development-macos/CEDAR_HOME/keycloak/keycloak-realm.CEDAR.development.2023-07-05.json" \
  "$CEDAR_HOME/keycloak/data/import/CEDAR-realm.json"
mkdir -p "$CEDAR_HOME/keycloak/themes/cedar-03"
cp -R "$CEDAR_HOME/cedar-development/os-mirror/development-macos/CEDAR_HOME/keycloak/themes/cedar-03/." \
  "$CEDAR_HOME/keycloak/themes/cedar-03/"
```

Edit `$CEDAR_HOME/keycloak/conf/keycloak.conf` so Keycloak uses the certificates generated on the
previous page:

```ini
https-certificate-file=${CEDAR_HOME}/CEDAR_CA/certs/auth.metadatacenter.orgx/auth.metadatacenter.orgx.crt
https-certificate-key-file=${CEDAR_HOME}/CEDAR_CA/certs/auth.metadatacenter.orgx/auth.metadatacenter.orgx.key
```

Use the native Keycloak distribution even if you also have Docker images. The
3.0.6 Docker image still uses Keycloak 22.0.4. The CLI checks that the event
listener built by `cedarcli build java` matches the installed Keycloak major version.

On the first start, [bootstrap the administrator](https://www.keycloak.org/server/bootstrap-admin-recovery)
and [import the development realm](https://www.keycloak.org/server/importExport)
together. Keycloak reads `CEDAR-realm.json` from `data/import` and uses the
bootstrap credentials only when it creates the master realm.

```bash
export CEDAR_PROFILE=develop
source "$CEDAR_HOME/cedar-development/bin/templates/cedar-profile-native.sh"
export JAVA_HOME="$(/usr/libexec/java_home -v 17)"
cedarcli dev copy-keycloak-listener
KC_BOOTSTRAP_ADMIN_USERNAME="$CEDAR_KEYCLOAK_ADMIN_USER" \
KC_BOOTSTRAP_ADMIN_PASSWORD="$CEDAR_KEYCLOAK_ADMIN_PASSWORD" \
  "$CEDAR_HOME/keycloak/bin/kc.sh" start --import-realm
```

Wait for the import and startup to finish, then stop Keycloak with Ctrl+C.
Use `cedarcli` for later starts. Keycloak skips a realm that already exists.
After starting infrastructure, use `cedarcli dev keycloak-realm --check` to
compare an existing development realm with the seed. Run `cedarcli dev keycloak-realm`
to apply the sign-in settings if required.

## Configure nginx

nginx is the public entry point for every native frontend and API. Copy the supplied routing
configuration into the Homebrew nginx directory:

```bash
cp -R "$CEDAR_HOME/cedar-development/os-mirror/development-macos/opt/homebrew/etc/nginx/." \
  "$(brew --prefix)/etc/nginx/"
```

The supplied configuration contains the example path `/Users/cedar-dev/CEDAR`. Replace it with the
actual `CEDAR_HOME` and adjust the Homebrew prefix in every nginx configuration file.

```bash
find "$(brew --prefix)/etc/nginx" -type f -name '*.conf' \
  -exec sed -i '' -e "s|/Users/cedar-dev/CEDAR|$CEDAR_HOME|g" \
  -e "s|/opt/homebrew|$(brew --prefix)|g" {} +
```

Install the certificates generated by `cedarcli` over the bundled development copies:

```bash
cp -R "$CEDAR_HOME/CEDAR_CA/certs/." \
  "$(brew --prefix)/etc/nginx/cedar/ssl/"
```

Validate the complete routing configuration before starting nginx:

```bash
sudo "$(brew --prefix)/bin/nginx" -t
```

nginx binds ports 80 and 443, so macOS will request administrator permission when `cedarcli` starts
or stops the native infrastructure.

## Start the Infrastructure

The one-time configuration is complete. Stop any services started directly during setup, then let
CEDAR take over their normal lifecycle:

```bash
brew services stop mongodb-community@8.0
brew services stop mysql@8.4
cedarcli env status
cedarcli native start infra
cedarcli native status
cedarcli dev keycloak-realm --check
```

The infrastructure section of the status report should show nginx, MongoDB, MySQL, Redis,
OpenSearch, Neo4j, and Keycloak listening on their expected local ports. If one is absent, inspect
that service's startup output before continuing.
