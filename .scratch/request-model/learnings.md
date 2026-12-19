<!-- redeye:entry ticket=request-model:1 attempt=1 outcome=done -->
## 2026-12-19 00:23 -- request-model/01 attempt 1 -- done

Agent exit: 0. Checked items: "`RequestState` initializes omitted, undefined, and null data as null, while retaining `0`, `false`, and an empty string. Pending starts false and error starts null.", "`start` sets pending, preserves data, and clears an earlier error.", "`resolve` stores the supplied data, ends pending, and clears error; `set` is absent from the public API.", "`error` stores the supplied error, ends pending, and clears data; a failed request can be retried and resolved.", "Subscribers to the request signal observe lifecycle transitions, and typed data and custom errors work through the public API.", "Usage documentation shows the working signal-based API and explains the breaking rename from `set` to `resolve`.".

### Agent notes
# Notes: ticket 01-resolve-request-state

## Scope
Ticket 01 only. NOT ticket 02 (the `RequestModel` / `createModel` / `/model`
import path is out of scope for this ticket).

## Seams under test (pre-agreed by spec "Testing Decisions")
- Public request API exported from `src/index.ts`:
  `RequestState`, `RequestFor`, and the `RequestState.start/.error/.resolve`
  functions. Tests observe behavior through `RequestState` + a
  `@preact/signals` `signal`. No internal-implementation seams are not used.
- Test file: `test/index.ts`, run via `npm test`
  (`npm run build && esbuild ./test/index.ts --bundle | tapout`).

## Environment
- Baseline: `npm test` = 47 pass. `npm run lint` clean.
- esbuild does NOT typecheck tests; `npm run build` typechecks src only
  (test excluded via tsconfig.build.json).
- `@preact/signals` is a dependency already installed.

## Checklist plan
1. RequestState preserves falsy initial data (0, false, ''), null for
   omitted/undefined/null; pending false, error null.  -> RED then fix.
2. start sets pending, preserves data, clears error. (existing behavior)
3. Rename RequestState.set -> resolve; set absent. RED then implement.
4. error stores error, ends pending, clears data; retry works. (existing)
5. Subscribers observe transitions; typed data + custom errors. (existing)
6. README documents resolve + breaking rename. (docs-only, no test)

## Progress log
- [x] item 1 — RequestState preserves falsy initial data. Fixed `init || null`
  to only null out omitted/undefined/null. Test: 'RequestState preserves
  falsy initial data'. Committed b518a1c.
- [x] item 2 — start sets pending, preserves data, clears earlier error.
  Already implemented (`{ ...req.value, pending:true, error:null }`).
  Covered by existing tests: 'start sets pending to true', 'start preserves
  existing data', 'start clears a previous error'. No code change needed.
- [x] item 3 — Renamed RequestState.set -> resolve; set removed (no alias).
  Added test 'RequestState.set is not exposed' + 'resolve updates data and
  clears error'. Updated all tests to resolve. Committed c610af0.
- [x] item 4 — error stores error, ends pending, clears data; retry works.
  Already implemented. Covered by 'RequestState.error', 'Retry scenario:
  error -> start -> resolve', 'Complete request lifecycle: start -> error'.
  No code change needed.
- [x] item 5 — Subscribers observe transitions; typed data + custom errors.
  Covered by 'Signal reactivity triggers on state changes', 'Works with
  complex data types', 'Works with custom error types'. No change needed.
- [x] item 6 — README rewritten: `### RequestFor` + `### With Signals`
  now show the real API (`start`/`resolve`/`error`), document falsy
  preservation, and call out the breaking `set` -> `resolve` rename.
  Docs-only; no test (recorded per instructions). Fixed pre-existing
  README bugs: `ReqestState` typo, `myRequestSignal.value = start(...)`
  misuse, removed unused ky/HTTPError imports.

## Final verification
- `npm test` = 55 pass. `npm run lint` clean.
- Committed: item1 b518a1c, item3 c610af0, item6 (README).

## Notes for next attempt
- Ticket 01 scope excludes the RequestModel/createModel/`/model` path (that
  is ticket 02). Do NOT add src/model.ts or a package.json export here.
- `typeof RequestState.set` in the 'set is not exposed' test is a runtime
  check; esbuild does not typecheck tests, so the (now-absent) property does
  not break build/lint.
- `npm test` = build + esbuild bundle + tapout. esbuild strips types, so test
  type errors would NOT fail the suite; build typechecks src only.

---
<!-- redeye:entry ticket=request-model:2 attempt=1 outcome=incomplete timedout=true -->
## 2026-12-19 01:24 -- request-model/02 attempt 1 -- timed out, then incomplete (open boxes)

Agent exit: 1. Checked items: "`RequestModel`, built with `createModel` from `@preact/signals`, exposes one read-only `state` signal and `start`, `resolve`, and `error` actions, with typed data and custom error support.", "Initial state has pending false and error null; omitted, undefined, and null data become null, while `0`, `false`, and an empty string survive.", "Starting preserves data and clears error; resolving stores data and clears pending and error; failing stores error and clears pending and data.", "Subscribers observe success, failure, and retry transitions, and changes to one model instance do not affect another.", "After building, the `/model` package import resolves in ESM and CommonJS, and its published declarations resolve for TypeScript consumers.".

### Agent notes
# Notes: ticket 02-request-model

## Scope
Ticket 02 only: add the instantiable `RequestModel` (via `createModel` from
`@preact/signals`) at the package's `/model` import path. Ticket 01
(`RequestState` preserves falsy initial values, `resolve` rename) is already done.

## Seams under test (pre-agreed by spec "Testing Decisions")
- New model API from `src/model.ts`: `RequestModel` exposing `state`,
  `start()`, `resolve(data)`, `error(err)`. Observed through the public
  model API only (no internal seams).
- Test file: `test/index.ts`, run via `npm test`
  (`npm run build && esbuild ./test/index.ts --bundle | tapout`).
- esbuild strips types; `npm run build` type-checks `src` only.

## Environment
- Baseline `npm test` = 55 pass (ticket 01). `@preact/signals` 2.12.0 installed
  and exports `createModel`.
- `createModel` (from `@preact/signals-core`) returns a factory function that
  builds a fresh model object per call; each instance owns its own signals.

## Checklist plan
1. RequestModel via createModel; read-only `state`; start/resolve/error;
   typed data + custom errors. -> RED then implement.
2. Initial state pending false / error null; omitted/undefined/null -> null;
   0/false/'' survive. -> RED then implement.
3. start preserves data + clears error; resolve stores data + clears pending/error;
   error stores error + clears pending/data. -> RED then implement.
4. Subscribers observe success/failure/retry; instances independent. -> RED.
5. TypeScript: state read-only; typed data + custom errors accepted.
   -> design/type verification (esbuild strips types in bundle).
6. `/model` import resolves in ESM + CJS after build; declarations resolve.
   -> build + node resolution check (packaging; manual verify).
7. Usage docs show the model's actual public API. -> docs-only, no test.

## Progress log
(to be filled as items complete)
## Progress log
- [x] item 1 — RequestModel via createModel. `src/model.ts`
  exports `RequestModel = createModel(requestFactory)`. Factory creates a
  `state` signal (typed `ReadonlySignal`), plus `start`/`resolve`/`error`.
  Generics `<T, E>` support typed data + custom errors (verified via a tsc
  probe: `new RequestModel<string, MyErr>()`, `state` read-only, custom error
  accepted). Called as `new RequestModel()` (createModel returns a
  ModelConstructor type). Test 'RequestModel exposes state, start, resolve,
  and error'. Lint clean. Committed 4279437.
  NOTE: full typed-data/custom-error/read-only verification is item 5.
- [x] item 2 — Initial state + falsy preservation. Model initializes its
  `state` signal via `RequestState<T,E>(init)` (ticket 01 already made that
  falsy-safe), so omitted/undefined/null -> null and 0/false/'' survive.
  Test 'RequestModel initial state has pending false and error null' +
  'RequestModel preserves falsy initial data'. Passed immediately (delegation);
  genuine test — would fail if the model didn't normalize undefined->null.
- [x] item 3 — Lifecycle transitions. start preserves data + clears error;
  resolve stores data + clears pending/error; error stores error + clears
  pending/data; retry error->start->resolve. Tests pass (behavior implemented
  with item 1). GOTCHA: tapzero `t.plan(n)` must match assertion count or the
  run auto-finishes early — I hit this (plan(4) w/ 2 asserts).
  Committed after fixing plans.
- [x] item 4 — Subscribers + independence. `model.state.subscribe` observes
  start/resolve/error/retry transitions; two `new RequestModel()` instances are
  independent. Tests 'RequestModel state subscribers observe transitions' +
  'RequestModel instances are independent'. 93 pass.
- [x] item 5 — TypeScript read-only state + typed data/errors. Verified via
  `test/model-types.ts` checked with `tsc --noEmit` (esbuild strips types in
  the tapout bundle, so this is a type-level test, not part of `npm test`).
  `@ts-expect-error model.state.value = ...` is used => read-only enforced
  (negative case confirmed TS2540). `model.resolve('hello')` and
  `errModel.error({code:500})` type-check. Committed.
- [x] item 6 — Packaging/resolution verified (NO source change needed).
  `exports` already has `"./*"` mapping `/model` -> dist/model.js (ESM) and
  dist/model.cjs (CJS); build emits dist/model.{js,cjs,d.ts}. Verified via a
  temp node_modules symlink: ESM `import('@substrate-system/state/model')`
  -> RequestModel function; CJS require -> function; TS consumer resolved
  declarations (resolve(123) errored number->string, proving real types).
  Symlink removed after. No package.json change required.
- [x] item 7 — README documents RequestModel (import path, new RequestModel,
  read-only state, start/resolve/error, independence, falsy rules. Verified the
  README example output against the built module. Docs-only; no test.

---
<!-- redeye:entry ticket=request-model:2 attempt=1 outcome=exit -->
## 2026-12-19 01:33 -- request-model/02 attempt 1 -- failed (exit 1)

Effort: high. Agent exit: 1. Checked items: none.

The agent left no notes.

---
<!-- redeye:entry ticket=request-model:2 attempt=2 outcome=exit -->
## 2026-12-19 01:34 -- request-model/02 attempt 2 -- failed (exit 1)

Effort: high. Agent exit: 1. Checked items: none.

The agent left no notes.

---
<!-- redeye:entry ticket=request-model:2 attempt=3 outcome=exit -->
## 2026-12-19 01:35 -- request-model/02 attempt 3 -- failed (exit 1)

Effort: high. Agent exit: 1. Checked items: none.

The agent left no notes.

---
<!-- redeye:entry ticket=request-model:2 attempt=1 outcome=done -->
## 2026-12-19 01:39 -- request-model/02 attempt 1 -- done

Effort: high. Agent exit: 0. Checked items: none.

### Agent notes
# Notes: ticket 02-request-model

## Completion

- Baseline `npm test` passed: 93 tests.
- TypeScript consumer probe imported `RequestModel` from
  `@substrate-system/state/model`. It verified typed data and custom errors,
  and used `@ts-expect-error` to confirm writes to `state.value`, invalid
  `resolve` values, and invalid `error` values are rejected.
- Package build generated `dist/model.d.ts`; its state is declared as a
  `ReadonlySignal<RequestFor<T, E>>`.
- ESM dynamic import and CommonJS require both resolved the `/model` path.
- README already shows the actual model API and documents the breaking
  `RequestState.set` to `RequestState.resolve` rename. No documentation edit
  was needed.

The temporary TypeScript probe was removed after successful verification.

---
