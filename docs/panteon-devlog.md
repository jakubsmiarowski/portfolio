# Panteon OS devlog

This portfolio treats Panteon OS as a public lab narrative, not as a direct
mirror of the private Panteon repository.

## Current workflow

The first version is intentionally manual:

1. Panteon AADR documents remain the private source of truth.
2. AADR documents may be marked as public candidates in the Panteon repository.
3. A developer or agent drafts a devlog post from selected AADR documents.
4. The draft is manually reviewed for public language, client relevance, and
   accidental private details.
5. The final post is added to the portfolio devlog content.

There is no automatic import, sync, or runtime dependency on the Panteon
repository in this stage.

## Content boundary

AADR answers:

- What decision did we make?
- Why did we make it?
- What tradeoffs did we accept?

Devlog answers:

- What did this teach us about designing automation systems?
- What pattern may be reusable for client work?
- Where are we still uncertain?

One devlog post may be based on multiple AADR documents. Not every AADR should
be public. The devlog should never copy private decision records one-to-one.

## UX direction

The public label is `Panteon OS Lab`.

The lab should feel like a curated builder notebook about designing custom AI
automation systems: discovery, agent roles, guardrails, telemetry, review loops,
human decision points, and rollout. The tone should be practical and honest
about uncertainty. Panteon OS is presented as a working lab where methodology
emerges from documented decisions.

## Future technical options

Once the manual workflow proves useful, the next step can be a local export
script that reads only sanitized AADR metadata from the Panteon repository and
generates portfolio drafts. A later stage may generate a public-safe manifest or
open pull requests automatically, but the portfolio should continue to consume
curated public content rather than raw AADR files.
