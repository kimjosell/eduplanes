# 04: Generate safe AI suggestions online

**What to build:** A teacher requests AI suggestions on demand, sees them as pending items, and keeps editing if generation fails.

**Blocked by:** 02 Review and approve AI suggestions.

**Status:** resolved

- [x] Browser requests go through one backend capability; provider credentials remain server-side.
- [x] Only current intake and approved context are sent after teacher confirmation; shape and size are validated.
- [x] Suggestions are typed questions or possibilities and require teacher review; empty context asks for observation.
- [x] Timeout, malformed response, and provider failure leave the local draft intact with a clear Spanish message.
- [x] Backend and browser behavior tests cover success and failure (`npm test`: 7 passed).

Run with `npm install` then `BEDROCK_MODEL_ID=<model> npm run server`. For local Floci, also set `FLOCI_ENDPOINT=http://localhost:4566`; credentials remain backend-only. Browser and endpoint use the same origin.

Provider data handling, real Floci integration, and browser verification remain pilot gates.
The development server binds only `127.0.0.1`. Any public deployment requires authentication and rate limiting before exposing the paid Bedrock endpoint.
