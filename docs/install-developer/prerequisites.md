# Prepare the Development Mac

A native installation runs CEDAR directly on the Mac. The CLI prepares the build
tools and controls the services. You install JDK 17, the data services and nginx.
Check the [required server versions](infrastructure-services.md#check-the-locked-service-versions)
before proceeding. The native service scripts use Homebrew to start and stop several of them.

## Install Homebrew

Install Homebrew from [brew.sh](https://brew.sh/) if it is not already available, then bring its
package information up to date:

```bash
brew update
```

## Install the Build Tools

With Git and Python 3.14 already installed for the CLI, install JDK 17 and OpenSSL.

```bash
brew install openjdk@17 openssl@3
```

Homebrew may ask you to register JDK 17 with macOS. If `/usr/libexec/java_home -v 17` cannot find it,
run:

```bash
sudo ln -sfn "$(brew --prefix openjdk@17)/libexec/openjdk.jdk" \
  /Library/Java/JavaVirtualMachines/openjdk-17.jdk
```

Add OpenSSL to your shell path and keep this setting in your shell profile.

```bash
export PATH="$(brew --prefix openssl@3)/bin:$PATH"
```

For CEDAR 3.0.6, `cedarcli build` and `cedarcli native` select Maven 3.9.14,
Node 24.22.1, Python 3.14, Gulp 5.0.0 and Chrome for Testing. They provision
missing tools under `$CEDAR_HOME/.cedar/toolchains` for their own commands.
The first build needs network access. The frontend projects install Angular
and their other build dependencies from their lockfiles.

## Node Versions

Use **Node 24.22.1** throughout the frontend reactor, including the retained AngularJS application,
the modern Angular applications, components, model library and consumer demos. CI and the CLI's
toolchain check use this exact security-patched version. Angular 22 accepts
`^22.22.3 || ^24.15.0 || >=26`; Node 20 cannot build it.

If the installed version differs, the CLI verifies the Node archive against
the SHA-256 in its toolchain manifest and caches it. The CLI only changes the
path of the command it runs. For direct npm work, use the same version in your
shell. For example, after the CLI has provisioned Node on Apple silicon, run

```bash
export PATH="$CEDAR_HOME/.cedar/toolchains/node-v24.22.1-darwin-arm64/bin:$PATH"
node --version
```

On Intel Macs the directory ends in `darwin-x64`. If the correct Node was
already on your path, the CLI may have used it directly.

## Verify the Toolchain

Confirm that the tools are available before continuing:

```bash
/usr/libexec/java_home -v 17
python3.14 --version
openssl version
```

JDK 17 must be installed even if another Java release is your shell default. `cedarcli` selects JDK
17 for native CEDAR commands. For direct Java commands, including the one-time Neo4j and Keycloak
setup later in this guide, select it in that shell too:

```bash
export JAVA_HOME="$(/usr/libexec/java_home -v 17)"
export PATH="$JAVA_HOME/bin:$PATH"
```

After setup, `cedarcli check toolchain` compares installed tools, server versions,
browser dependencies and Docker images with the manifest. A fresh Mac can still
have missing entries at this stage. Continue with [Configure the Native Installation](configuration.md).
