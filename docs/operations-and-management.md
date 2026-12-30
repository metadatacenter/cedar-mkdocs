# Operations and Management

## Software

The [metadatacenter organization](https://github.com/metadatacenter) hosts the
CEDAR source repositories. See each repository for its license, build instructions
and contribution guidelines. The [CEDAR website](https://metadatacenter.org)
provides access to the tools and documentation.

## Issue Tracking

Report bugs and request features in the [CEDAR issue tracker](https://github.com/metadatacenter/cedar-project/issues).
The [mailing list](https://metadatacenter.org/help/#subscribe) is also available for project updates.

## Monitoring

[StatusCake](https://uptime.statuscake.com/?TestID=rrcYEek524) monitors service
availability and alerts the CEDAR team by email and Slack.

## Development

The platform repositories use `develop` for integration and `main` for released
code. GitHub Actions runs the Java tests on pushes and pull requests to `develop`.
[Local checks](developer-guide/cedarcli/building.md) cover the Java services,
frontend applications and their interactions.

A [build train](developer-guide/cedarcli/publishing.md#publish-an-immutable-build-train)
records the exact source commits and verifies the packages and Docker images together.
A [platform release](developer-guide/cedarcli/release.md) uses a completed train,
tags the repositories and advances the development versions. The TypeScript model
and embeddable components have their own npm releases.

## Backup Schedule

All CEDAR servers that contain persistent data are backed up
nightly. The servers that host CEDAR’s main production and
staging services are also backed up nightly, with incremental
backups every hour.

## Incident Management

We define incidents as problems in production. Incidents may or may not be customer facing.  Incidents are categorized as:

* _Blocker_ Major failure for a user or failure that affects the entire system or multiple modules of the system. This failure prevents a person from using the system.
* _Critical_ Major functionality is impaired in one or more common scenarios. A temporary workaround is available.
* _Minor_ A core function or feature is failing in rare or difficult-to-reproduce scenarios for a user.

Incidents may be caught through automated monitoring and
alerting (e.g., StatusCake, Slack) or manually (user-reported,
reported by developers or UI teams).

We aim to address blocker incidents immediately and, ideally, to
fix them within minutes. Critical issues are also addressed
immediately with the goal of fixing the underlying issue within
24 hours. For minor issues we create a GitHub issue and decide if
it is serious enough to be incorporated into the next sprint or
it can wait for subsequent sprints.

## Access and Security

New developers added to the CEDAR codebase complete an internal
onboarding process that includes access to various internal
groups.  Highly granular repository-level modification access is
provided through standard GitHub access control
mechanisms. Security related onboarding includes completion of
the following:

* HIPAA and Health Information Security training
* Application Security Training

CEDAR servers are deployed using an in-house server hosting
infrastructure. Access to deployment machines is governed by
Stanford security and access control mechanisms. Access is
mediated through each user’s Stanford SUNetID account
credentials.

In addition to this, Stanford hires are required to complete a
background check. Once these procedures have been completed,
developers are then considered suitable for code deployment and
on-call operations.

