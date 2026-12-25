# ADR 0001: Copy skills in, pinned to a commit

- Status: Accepted
- Date: 2026-12-22

## Context

Skills can be installed live with `npx skills add` or a plugin marketplace. Both follow the
author's latest version, so what an agent is told to do can change overnight. Many repositories
hold hundreds of overlapping skills, several are over 100 MB, and licences vary by folder.

## Decision

Keep a reviewed selection in this repository, each skill pinned to a full commit id and a content
hash, with upstream files unmodified except for a new name or a link to a shared folder. Skills whose licence allows use but not redistribution, or
whose repository has no licence file, are listed and pinned but fetched from the author on install.
Skills that are non-commercial, AGPL, very large, or that install hooks or binaries are left
out, or linked from `references/`.

## Consequences

- Updates are deliberate: someone reads a diff and moves a pin. The library will lag upstream.
- The repository carries other people's files (about 65 MB on disk) and their licence texts.
- Behaviour is adjusted by the router's rules, never by patching a vendored file.
