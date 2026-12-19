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
