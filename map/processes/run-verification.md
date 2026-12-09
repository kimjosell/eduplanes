---
type: process
status: verified
consumes: [../objects/verification/test-suite.md]
produces: [../objects/verification/test-suite.md]
---

# Run verification

The project builds the browser bundle and runs the automated Node tests.

## Input → Movement → Output

Input is the current source tree and installed dependencies. `npm test` runs TypeScript checking, bundling, and the test runner. Output is a passing or failing test command.

## Why this shape

The build is part of verification because the browser artifact is generated from TypeScript and JSX before tests run.

## Steps

1. Run `npm test` from the repository root. `package.json:4-7`
2. Use the failing test and its cited source card to choose the next inspection point.

## If you change this

- **Hits:** the changed module's tests and the build output
- **Does not hit:** product planning notes without executable assertions

## Surfaces

| Surface | Role |
|---|---|
| Developer/CI | runs the command and reads the result |

## See

- Objects: [`../objects/verification/test-suite.md`](../objects/verification/test-suite.md)
- Source: [`../../package.json`](../../package.json)
