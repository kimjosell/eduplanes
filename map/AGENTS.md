# Eduplanes system map

This map describes the live code and the first-order changes a maintainer should inspect before editing it. The repository remains the source of truth; cards point to it.

## Where things live

| Folder | What it holds |
|---|---|
| `objects/` | nouns: durable data, runtime surfaces, and verification surfaces |
| `processes/` | real movements through the application |
| `effects/` | change-impact routing |
| `_meta/` | the closed card schema |
| `_templates/` | blank card starters |
| `_tools/` | generated indexes and link checks |

## Route by task

| If you are... | Start here |
|---|---|
| understanding a domain object | [`objects/_index.md`](objects/_index.md), then its cluster index |
| changing a workflow | [`processes/_index.md`](processes/_index.md) |
| assessing blast radius | [`effects/CONTEXT.md`](effects/CONTEXT.md) |
| checking the map itself | [`CONTEXT.md`](CONTEXT.md), then `python -I _tools/links.py` |

The map is descriptive, not a second product specification. Verify load-bearing claims against the linked source files.
