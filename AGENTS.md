<!-- redeye:start -->
## Agent skills

### Issue tracker

Issues are tracked as local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default label vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout. See `docs/agents/domain.md`.
<!-- redeye:end -->

## Project notes

- **Tests:** `npm test` runs `npm run build`, then bundles `test/index.ts`
  with esbuild and pipes it to `tapout`. esbuild strips types, so type
  errors in tests do NOT fail the suite; `npm run build` type-checks `src`
  only (`tsconfig.build.json` excludes `test`). Run `npm run lint` too.
- **Falsy initial data:** when accepting an optional initial value, check
  for `undefined`/`null` explicitly rather than `||`, which silently
  discards valid falsy values like `0`, `false`, and `''`.
- **Module layout:** `src/index.ts` exports `RequestState` / `RequestFor`;
  the standalone `when` helper lives in `src/util.ts` and is reachable via
  the package's `./*` export path.
- **Request lifecycle:** `RequestState` pairs with `start` / `resolve` /
  `error`. `resolve` (not `set`) records a successful result.
