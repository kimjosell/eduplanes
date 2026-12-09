# System-map card schema

Cards use one home per fact and cite the repository source directly.

## Object cards

Required frontmatter: `type: object`, `cluster`, `universe`, `status`, and `entity`. A verified card needs a date or commit and source citations. Required sections are `Why this shape`, `Shape`, `Connected to`, `If you change this`, `Surfaces`, and `See`.

## Process cards

Required frontmatter: `type: process`, `status`, `consumes`, and `produces`. Required sections are `Input → Movement → Output`, `Why this shape`, `Steps`, `If you change this`, `Surfaces`, and `See`.

Use kebab-case for cards. `live` means implemented and cited; `leftover` means present but secondary; `ghost` means not wired.
