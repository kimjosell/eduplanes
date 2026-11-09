# Floci is local development infrastructure

Floci is used as a local AWS-compatible emulator for development and automated integration testing. Production hosting remains an explicit AWS deployment decision because Floci emulates AWS services locally; it does not replace the production AWS environment.

## Consequences

- Local tests can exercise AWS-shaped integrations without requiring an AWS account.
- Deployment configuration must not assume that Floci is the production runtime.
- AWS service differences must be checked before production launch.
