<!-- redeye:review from=45a167e8e1c92c83fdd218fdc179a9211534954d to=9349c37dc720dcdfc9bf3602dfa2b548ab25646f status=fixed -->
## 2026-12-19 01:42 -- review 45a167e..9349c37 -- 1 of 1 fixed
- [x] The read-only state type check is never run by the project scripts
    test/model-types.ts:9, `npm test` only bundles `test/index.ts` with esbuild and `npm run build` excludes `test`, so the `@ts-expect-error` assertion (and the typed data/error checks below it) can silently stop compiling without failing CI.

### Fix
- attempts: 1 of 4
- effort: high
- agent exit code: 0
- result: merged

# Attempt notes

- Finding: `test/model-types.ts` was not checked by project scripts, so its
  read-only state and typed data/error assertions could silently regress.
- Added `test:types` to run `tsc --noEmit` on that type contract file and wired
  it into `npm test`.
- A whole-project `tsc --noEmit --project tsconfig.json` check revealed
  unrelated existing errors in `test/index.ts`; the focused type check only
  covers the reviewed type assertions and their imported API.
- TDD evidence: adding a temporary invalid assignment to `model-types.ts`
  passed the old `npm test` but failed the new `npm run test:types`; removed
  the probe afterward.
- No blockers. No reusable conventions beyond the existing AGENTS.md note
  about esbuild stripping test types.
---
