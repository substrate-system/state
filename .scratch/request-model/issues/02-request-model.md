# 02: Add the instantiable request model

**What to build:** Consumers can import `RequestModel` from the package's
`/model` path, observe its read-only request state, and manage a request
through actions on an independent model instance.

**Blocked by:** 01 (Make RequestState preserve initial values and resolve
requests)

**Touches:** `src/model.ts` (`RequestModel`), `src/index.ts` (`RequestState`,
`RequestFor`), `test/index.ts`, `package.json`, `README.md`, build and
TypeScript verification as needed.

**Status:** ready-for-agent

- [x] `RequestModel`, built with `createModel` from `@preact/signals`,
  exposes one read-only `state` signal and `start`, `resolve`, and `error`
  actions, with typed data and custom error support.
- [x] Initial state has pending false and error null; omitted, undefined,
  and null data become null, while `0`, `false`, and an empty string survive.
- [x] Starting preserves data and clears error; resolving stores data and
  clears pending and error; failing stores error and clears pending and data.
- [x] Subscribers observe success, failure, and retry transitions, and
  changes to one model instance do not affect another.
- [x] TypeScript rejects writes through the public state signal and accepts
  correctly typed data and custom errors.
- [x] After building, the `/model` package import resolves in ESM and
  CommonJS, and its published declarations resolve for TypeScript consumers.
- [x] Usage documentation demonstrates the model's actual public API.
