# 04: Generate safe AI suggestions online

**What to build:** A teacher requests AI suggestions on demand, sees them as pending items, and keeps editing if generation fails.

**Blocked by:** 02 Review and approve AI suggestions.

**Status:** ready-for-agent

- [ ] Browser requests go through one backend capability; provider credentials remain server-side.
- [ ] Only non-identifying current-draft context is sent, and request/response data is validated.
- [ ] Unsupported diagnosis and individual student evaluation are not presented as facts.
- [ ] Timeout, malformed response, and provider failure leave the local draft intact with a clear Spanish message.
- [ ] Backend and browser behavior tests cover success and failure.
