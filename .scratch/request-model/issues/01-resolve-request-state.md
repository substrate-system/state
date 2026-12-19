# 01: Make RequestState preserve initial values and resolve requests

**What to build:** Consumers can initialize request state with valid falsy
data and use `resolve` to record successful results. The existing signal-based
API retains its request lifecycle, with `set` removed as a breaking change.

**Blocked by:** None (can start immediately)

**Touches:** `src/index.ts` (`RequestState`, `RequestFor`), `test/index.ts`,
`README.md`

**Status:** ready-for-agent

- [x] `RequestState` initializes omitted, undefined, and null data as null,
  while retaining `0`, `false`, and an empty string. Pending starts false and
  error starts null.
- [x] `start` sets pending, preserves data, and clears an earlier error.
- [x] `resolve` stores the supplied data, ends pending, and clears error;
  `set` is absent from the public API.
- [x] `error` stores the supplied error, ends pending, and clears data; a
  failed request can be retried and resolved.
- [x] Subscribers to the request signal observe lifecycle transitions, and
  typed data and custom errors work through the public API.
- [x] Usage documentation shows the working signal-based API and explains
  the breaking rename from `set` to `resolve`.
