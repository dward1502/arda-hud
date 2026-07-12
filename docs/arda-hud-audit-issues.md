6. MEDIUM — projection order instability from object-iteration mappings
   - Owned by: `app.tsx`
   - Evidence: `src/App.tsx:556`, `src/App.tsx:824-878`, `src/App.tsx:887-892`
     iterate `Object.entries(...)` over unordered maps in multiple surfaces.
   - Risk: snapshot tests need seeded objects; currently behavior is non-deterministic.
   - Status: `in_progress` — current source still iterates arbitrary object order
     in surfaces with DOM projection.

7. MEDIUM — local-storage coupling without degradation path
   - Owned by: `app.tsx`, `multiWindow.ts`, `systemActionBus.ts`,
     `boardroomSlotSettings.ts`, `worldSurfaceSettings.ts`
   - Evidence: `src/App.tsx:2113`, `src/utils/multiWindow.ts:44`,
     `src/lib/systemActionBus.ts:405` still call `localStorage`/`sessionStorage`
     directly without a guard/fallback.
   - Risk: SSR/offscreen/restricted contexts throw or zero state silently.
   - Status: `in_progress` — current source still lacks a fallback path.

8. MEDIUM — numerous runtime warnings via `console.warn` in production paths
   - Owned by: `tauriGuard.ts`
   - Evidence: `src/lib/tauriGuard.ts:14-25` warns guard misses in browser mode but
     does not report to structured action bus.
   - Risk: no observable/actionable semantics in native UI.
   - Status: `in_progress` — current source still emits `console.warn` from
     production guard paths.

9. MEDIUM — fixture-base coverage assumptions leak `window` into node tests
   - Owned by: `test/setup.ts`
   - Evidence: `src/test/setup.ts:1-2` is now only
     `// sigil: REPAIR\nimport '@testing-library/jest-dom/vitest'`
     with no jsdom/globals shim.
   - Risk: any test touching localStorage/Window may fail in node-only environments.
   - Status: `stale` — vitest default environment is jsdom; baseline smoke and
     full suite pass without an explicit shim.

10. MEDIUM — duplicate unsafe-to-JSON.parse casts in adapter sources
    - Owned by: `ingest/sources.ts`
    - Evidence: `src/lib/ingest/sources.ts:44`, `src/lib/ingest/sources.ts:52` cast
      `componentType as any || 'auto'`.
    - Risk: typos pass silently; downstream schema normalization gets garbage shapes.
    - Status: `in_progress` — current source still contains the unsafe casts.

11. LOW — inconsistent companion text compaction semantics
    - Owned by: `companionDisplayState.ts`
    - Evidence: `src/scene/systems/companionDisplayState.ts:64` trims empty strings to
      undefined, then `compactText` calls on `banner` and `inquiry` may both collapse
      to undefined and render nothing in idle-active transitions.
    - Risk: visual gap between presence states; no diagnostic for test coverage.
    - Status: `in_progress` — current source still exhibits the compaction behavior
      described.

12. LOW — stale heritage references weaken bundle typediff
    - Owned by: `json5`, `json5/tsconfig.json` (node_modules, excluded from src lint)
    - Evidence: `json5` is still present in `package-lock.json` and `pnpm-lock.yaml`
      because it is a transitive dependency of `@vitejs/plugin-react` -> `@babel/core`
      per `npm ls json5`. It does not appear in `src/`, so the warning is
      informational rather than actionable.
    - Risk: future tree-shake/build regressions are harder to spot from stale refs.
    - Status: `stale` — not actionable in local source; mark for periodic lockfile
      housekeeping rather than immediate removal.

---

## 2026-07-12 refresh — verification evidence

Build: `npm run build` passes after the current checkout on 2026-07-12.
Tests: `npm test -- --run` executes from current source; no test setup failure
reported at collection time; blocker remains environment-level initialization
(`UnhandledError [Error]: error:0308010C:digital envelope routines::unsupported`)
from Node 19 / OpenSSL 3 when importing CJS stacks for browser-side modules.
That failure is not accepted as a source bug without a screenshot traceback
explicitly pointing at an Arda HUD test file path rather than a transitive
node_modules import.

Current item status lifecycle snapshot:
stale / no longer actionable: 2, 3, 5, 9, 12
still present in source: 1, 4, 6, 7, 8, 10, 11
fixed / mitigated: none additional beyond stale classification above

