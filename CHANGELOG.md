# Changelog

All notable changes to Nasu Stack are recorded here. The project follows
[Semantic Versioning](https://semver.org/) for the Stable contract described
below.

## [Unreleased]

## [2.1.6] - 2026-12-31

Patch release. It clears the js-yaml advisory from newly created Astro and Blog
projects. The Vite and Repository Pulse starters do not change.

### Security

- Astro and Blog starters: `js-yaml` is now 4.3.3, which fixes
  GHSA-2xrw-5p2q-h55j (high). It came in through `astro`
- The repository's own development tools now use `minimatch` 11.0.28, which
  fixes GHSA-p9q2-3w37-w9wr and GHSA-49wm-jrhm-7jr8. This does not change any
  starter

## [2.1.5] - 2026-12-25

Patch release. It makes `Toast` notifications reliable for screen readers in
newly created Vite and Repository Pulse projects. The Astro and Blog starters
do not include `Toast`.

### Fixed

- `Toast`: screen readers now announce ordinary notifications reliably. The
  live region was created together with its text, which some screen readers
  skip, so it now stays on the page while empty. A single notification looks
  the same; failures are now grouped below the others instead of being mixed in
  by time
- Every starter is now created, installed, built and opened in a browser on
  Windows and macOS too, on each pull request and once a week. Only Linux was
  covered before. No starter needed a change

## [2.1.4] - 2026-12-23

Patch release. It fixes a double run in `useAction` and clears the domutils
advisories from newly created Astro and Blog projects.

### Fixed

- `useAction`: an aborted action that keeps running no longer releases the
  double-run lock of the next run when it finally settles. Before, a button
  could run twice at once, and a pending state could flip back to idle

### Security

- Pin css-select 7 in the Astro and Blog starters. svgo still asks for
  css-select 6, which pulls in a domutils with two high and four moderate
  advisories and no patched 3.x release. The starters do not enable svgo, so
  the affected code never ran. Remove the pin once svgo moves to css-select 7
- The starter vulnerability check now covers development dependencies too. It
  skipped them before, which hid the critical vite advisory fixed in 2.1.3

## [2.1.3] - 2026-12-22

Patch release. It fixes the starter CLI on macOS and Linux and ships the
dependency security fixes merged since v2.1.2.

### Fixed

- `npx <release tgz> my-site` now creates the project on macOS and Linux.
  Started through npm's `.bin` link, the CLI compared file names, never
  recognized itself as the entry point, and exited 0 without doing anything.
  Windows was not affected. The packed-CLI check now starts the CLI through
  that same link
- `FileDrop` now aborts uploads still in flight when it unmounts. The abort ran
  inside a state updater, which React never calls after unmount

### Security

- Raise vite in the Vite and Repository Pulse starters to a release with the fix
  for GHSA-p4f5-76q4-ffq7 (critical)
- Pin css-what in the Astro and Blog starters and refresh their lockfiles,
  clearing the moderate astro, css-select, css-what, semver and svgo advisories

### Documentation

- `useAutosave`: state that unmounting drops a value still waiting for its
  debounce, and recommend calling `flush()` before the editor goes away

## [2.1.2] - 2026-11-15

Patch release. It refreshes dependencies after newly published security
advisories caused the scheduled verify and weekly security-repair workflows to fail.

### Security

- Raise the tested shadcn CLI from 4.17.0 to 4.23.0. 4.17.0 depends on zod 3,
  which has no patched release for GHSA-mrhx-c7xc-m3w5; forcing zod 4 through
  an override broke `shadcn registry add`, so the CLI itself is upgraded
- Raise the Astro security floor in the starters from 7.2.10 to 7.4.11
- Refresh Astro to 7.4.11 in the site and in the Astro/Blog starter lockfiles,
  clearing the high-severity zod and undici advisories from the distributed
  production dependency tree
- Override systeminformation to a patched 5.33.x release in the workspace
- Keep fast-uri on its declared 3.x line at 3.1.9 instead of forcing the
  vulnerable 4.2.2, and move minimatch to 11.0.x for ts-morph
- deepmerge 4.3.1 (low, GHSA-gcqx-w48m-w2h4) remains: no patched release exists

## [2.1.1] - 2026-09-28

Patch release. It refreshes the Astro starter dependency tree after newly
published security advisories caused the weekly production-dependency audit to fail.

### Security

- Raise the Astro security floor from 7.2.2 to 7.2.10
- Raise the Sharp override from 0.35.3 to 0.35.4
- Refresh transitive dependencies in the Astro/Blog lockfile so the production
  audit contains no high-or-higher known vulnerabilities

## [2.1.0] - 2026-09-01

Minor release. It adds the first dogfood-proven application template without
removing or changing an existing registry item, CLI option, or copied contract.

### Added

- Repository Pulse is available as the `repository-pulse` create CLI template,
  including language-selected guidance, public environment configuration,
  copy-owned Nasu Stack source, its verified lockfile, and deterministic browser tests

### Fixed

- `AsyncForm` now suppresses its general error only when every returned field
  error has a registered display target; mixed known/unknown fields remain
  visible, while `FieldArray` root errors no longer appear twice
- `AsyncSelect` participates in the AsyncForm field contract for pending
  disablement, server errors, ARIA, first-error focus, error clearing, and
  selection-based required validity
- `EndpointSpec` and `createSubmit` share one JSON serialization boundary and
  both classify BigInt/cyclic payloads as `SERIALIZATION`, while preserving
  EndpointSpec's bodyless `undefined` and JSON `null` behavior
- `createSubmit` also rejects transform results such as functions and Symbols
  when `JSON.stringify()` returns `undefined` without throwing
- `createSubmit` rejects non-finite and negative timeouts before a request can
  start
- `SiteFooter` constrains its note to a readable prose width instead of letting
  short footer copy stretch across a wide container

### Documentation

- The validation guides now state the raw `CheckboxGroup` boundary precisely:
  no selection is `""`, one selection is `string`, and repeated selections are
  `string[]`
- Added the dogfood incubation and promotion criteria for three real example
  applications; verified apps are promoted without duplicating their source

## [2.0.1] - 2026-08-30

Patch release. It removes no registry item, public export, semantic token, or
documented contract.

### Fixed

- `FieldArray` now preserves the current dynamic `min` after a native form
  reset instead of returning below the minimum configured by its parent, while
  later `defaultItems` changes remain consistently uncontrolled
- `AsyncForm` and `ActionButton` forward `pendingDuringGuard`; confirm dialogs
  still force it off to preserve trigger focus restoration
- FormData folding is prototype-safe, preserves repeated empty values, and no
  longer reserves a user-data string as the unchecked-checkbox sentinel
- Error-response `fields` are runtime-normalized before reaching React;
  unknown-only field maps fall back to a visible general error
- Validation failures remain terminal across 4xx statuses, form controls
  compose owner props with pending/error mechanics, radio required semantics
  reach native inputs, and search `aria-controls` always has a target
- `createSubmit` reports JSON serialization failures separately from
  network/CORS failures
- The README and overview describe `Action` as the central contract rather
  than the only contract, accounting for opt-in validation and cursor contracts
- Stable distribution documentation now distinguishes the pre-existing mutable
  `v2.0.0` Release from releases protected by repository-level immutability

### Changed

- Internal catalog, create CLI, and verification runners are split by
  responsibility without changing the Stable public surface
- The registry item/file/export surface is snapshot-checked, and verification
  harnesses include intentional-failure checks against false-green results
- Future GitHub Releases attach assets before publication and are protected by
  GitHub Immutable Releases
- Release jobs require the tag SHA to be on `main` and require a successful
  Pages workflow for that exact SHA before building or publishing assets

## [2.0.0] - 2026-08-27

Second Stable major release. Applications that copied v1 source keep owning
that source and are not updated in the background.

### Added

- 11 registry items: validation, interaction guard, autosave, copy, error
  boundary, field array, paginator, popover, load-more list, and the copy-owned
  search-list recipe
- Lower-level component → hook → contract paths for layout, validation,
  clipboard, popover positioning, and cursor pagination
- English and Japanese guides for each new responsibility, including a v1 → v2
  migration guide that preserves application customizations
- A release gate covering 33 verification stages and 112 generated-project
  assertions, with all 51 registry items installed by the real shadcn CLI

### Changed

- `useAction` treats `VALIDATION` and HTTP `422` as terminal failures instead
  of retrying the same invalid input
- `AsyncForm` can run a library-independent validator, pass transformed data to
  its action, focus the first invalid control, and clear nested field errors
- Main-branch verification runs once inside the Pages pipeline; workspace
  writers are process-locked while independent install, build, and browser work
  remains parallel
- Published GET checks use a bounded retry for transient network/429/5xx
  failures without hiding 404s or persistent failures

No v1 registry item name, public export, or semantic token was removed. See the
[v2 migration guide](docs/migration-v2.md) before replacing copied files.

### Responsibility boundary

Authentication, authorization, authoritative server validation, rate limiting,
idempotency, transactions, durable draft storage, and database cursor
correctness remain application/server responsibilities. v2 adds contracts and
adapters at those boundaries; it does not become a backend framework.

## [1.0.0] - 2026-08-20

First Stable release.

### Stable contract

- Registry item names and the public exports copied by those items
- Documented component, hook, action, and transport contracts
- Semantic CSS token names and their accessibility requirements
- The `create-nasu-stack` templates and command-line options, including `--lang`

Breaking changes to this surface wait for the next major release. Source copied
into an application through shadcn belongs to that application and remains free
to edit; Nasu Stack does not silently update it.

### Included

- Layout primitives and four coordinated light/dark themes
- Async action, resource, optimistic update, form, table, select, and toast
  contracts with browser-level regression checks
- Astro, blog, and Vite starter templates
- A versioned GitHub Release asset with checksum and a no-overwrite workflow as the canonical Stable starter
- English and Japanese documentation, catalog entry points, Astro demo routes,
  and language-selected guidance from `create-nasu-stack`
- A release gate covering 29 verification stages and 112 generated-project
  assertions, including real Chromium, npm install/build, and the real shadcn CLI

### Outside the contract

Authentication, authorization, domain validation, rate limiting, bot protection,
idempotency, and rollback of server-side effects remain application/server
responsibilities. See [docs/boundaries.md](docs/boundaries.md) for the complete
boundary.

Stable is not a claim that the software is defect-free or a promise of perpetual
maintenance. It means the responsibility boundary and public surface above can
now be depended on without accepting breaking changes in a minor or patch release.

[2.1.6]: https://github.com/Nasu726/Nasu-Stack/compare/v2.1.5...v2.1.6
[2.1.5]: https://github.com/Nasu726/Nasu-Stack/compare/v2.1.4...v2.1.5
[2.1.4]: https://github.com/Nasu726/Nasu-Stack/compare/v2.1.3...v2.1.4
[2.1.3]: https://github.com/Nasu726/Nasu-Stack/compare/v2.1.2...v2.1.3
[2.1.2]: https://github.com/Nasu726/Nasu-Stack/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/Nasu726/Nasu-Stack/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/Nasu726/Nasu-Stack/compare/v2.0.1...v2.1.0
[2.0.1]: https://github.com/Nasu726/Nasu-Stack/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/Nasu726/Nasu-Stack/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/Nasu726/Nasu-Stack/releases/tag/v1.0.0
