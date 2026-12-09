# objects - durable repository nouns

One job: name the durable data and runtime surfaces without copying their implementation.

## Inputs

- Reference: `../../record.ts`
- Reference: `../../ai.ts`
- Reference: `../../export.ts`
- Reference: `../../app.tsx`
- Reference: `../../server.mjs`
- Reference: `../../sw.js`
- Reference: `../../test/`

Do NOT load: every object card when one cluster answers the question; product plans in `.scratch/` unless the change explicitly concerns them.

## Process

1. Open the cluster index.
2. Open the relevant card and follow its source citation.
3. Treat source code and tests as authoritative when a card or prose disagrees.

## Outputs

- Object cards in `domain/`, `runtime/`, and `verification/`.

## Check

Run `python -I _tools/links.py` from `map/`; every card link and source path must resolve.
