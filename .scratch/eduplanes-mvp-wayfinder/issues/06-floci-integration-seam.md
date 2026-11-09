# Floci integration seam for local development

Type: research
Status: resolved
Blocked by: 05-ai-suggestion-contract-and-safety.md

## Question

Which local AWS-shaped services, if any, are necessary for the MVP’s online AI capability and how should Floci be used in local development and tests without leaking a production-hosting assumption into the application design?

## Answer

Use one local AWS-shaped service: **Bedrock Runtime**, and call it through the MVP's backend AI adapter using the `Converse` operation. Floci documents Bedrock Runtime at `http://localhost:4566/model/{modelId}/...`; its default backend is a deterministic stub, and its proxy backend can forward `Converse`/`ConverseStream` to an OpenAI-compatible local or test model. `InvokeModel` remains stubbed in proxy mode, so the adapter should not depend on it. The Bedrock management plane and model discovery are not available, so use a configured model id rather than runtime discovery. [Bedrock Runtime docs](https://floci.io/floci/services/bedrock-runtime/)

No other AWS-shaped service is needed for the current MVP:

- Browser-local drafts and local `.docx`/JSON export remove the need for S3 or DynamoDB.
- The existing application backend can expose the single online AI endpoint directly; API Gateway and Lambda are optional deployment/integration-test seams, not AI capability requirements.
- No accounts or server-side storage means Cognito, Secrets Manager, KMS, SQS, SNS, and similar services are out of scope.

Limit Floci to local development and automated integration tests. Point the backend's AWS SDK at Floci's single local endpoint (`http://localhost:4566`) with test credentials; keep that endpoint and credentials in a local/test configuration path. Do not make browser code depend on Floci, bake the endpoint into production defaults, or treat Floci as hosting. Floci supports disabling unneeded services and offers Testcontainers modules for isolated test runs. [Service overview](https://floci.io/floci/services/), [configuration](https://floci.io/floci/configuration/advanced/application-yml/), [Testcontainers](https://floci.io/floci/testcontainers/)

The smallest useful test seam is therefore: backend AI adapter -> Floci Bedrock Runtime `Converse` stub, plus a separate failure/timeout test. A later AWS deployment may add API Gateway/Lambda and a real Bedrock Runtime provider, but that is deliberately not selected by this MVP map.
