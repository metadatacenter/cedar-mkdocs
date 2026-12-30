# cedarcli Manual

CEDAR is made up of many repositories and applications that must be built and run together.
`cedarcli` provides one command-line interface for that work. It keeps common tasks consistent and
understands the order and grouping that CEDAR requires.

The CLI works with familiar tools rather than replacing them. Git still manages source, Maven and
npm still build artifacts, and Docker still runs containers. `cedarcli` coordinates those tools at
the level of the complete CEDAR system.

## Before You Begin

Follow [Developer Install](../../install-developer/overview/index.md) for a source
checkout or [Get the Installation Tools](../../install-docker/cli-and-scripts.md)
for the released Docker tools. Export `CEDAR_HOME` as the directory containing
the checkouts. The wrapper selects the mode and profile for each command.

```bash
cedarcli env status
cedarcli check toolchain
```

The development toolchain uses Java 21, Maven 3.9.16, Python 3.14 and Node 26.15.1.
Check the [toolchain manifest](https://github.com/metadatacenter/cedar-cli/blob/develop/org/metadatacenter/release_support/toolchain.json)
in your checkout for the complete set of tool, browser and service versions.

The `cedarcli` alias sources `"$CEDAR_HOME/cedar-cli/cli.sh"`. The wrapper runs the CLI in its
own Python environment and preserves your shell's environment and working directory, except when
a successful Git navigation command deliberately changes directory. Commands such as
`build this` and `publish this` therefore operate on the repository you are in.

`cedarcli cheat` opens a one-page sheet of every command and its principal options in the default
PDF viewer. `--help` at any level of a command lists its options in full.

If environment setup or a command fails, the wrapper returns a nonzero exit status without closing
your shell. Scripts can use that status to stop dependent work. Maven cache cleanup and the
cheat-sheet opener also report failures through their exit status.

## How the Manual Is Organized

The manual follows the path a change takes through CEDAR.

First, [Working Across Git Repositories](repositories.md) explains how to keep the source estate on
the intended branches and identify repositories that need attention. [Maven](maven.md) and
[Building CEDAR](building.md) then explain how source becomes usable local artifacts.
[Running CI Locally](local-ci.md) explains how to check a specific commit.
[Monitoring Design Token Adoption](design-tokens.md) covers shared styling checks for the
embeddable components, existing-debt baselines and the CI gate.

[Publishing Artifacts and Build Trains](publishing.md) covers the point at which artifacts leave one
machine and become shared inputs for other developers and deployments, and
[Releasing CEDAR](release.md) covers turning one of those build trains into a published version.

Finally, [Selecting a Deployment Mode](modes.md) introduces the three ways to run CEDAR. The
[native](native.md), [hybrid](hybrid.md), and [Docker](docker.md) chapters show the normal workflow
for each mode. A short [Other Command Groups](other-commands.md) page covers the less frequently used
inspection, certificate, and deployment helpers.
