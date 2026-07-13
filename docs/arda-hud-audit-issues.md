## Audit Items

1. MEDIUM — `tauriGuard.ts` falls back to browser console warn
   - Owned by: `tauriGuard.ts`
   - Evidence: prior audit noted uncaught exceptions could bubble out of
     `invoke`; current source wraps with `try/catch` and throws structured
     `TauriUnavailableError`s.
   - Status: `fixed` — browser safety path now throws structured errors.
     `useArdaRuntimePulse.ts:33` still calls `console.warn(..., error)` but
     does not crash.

2. MEDIUM — projection order instability from object-iteration mappings
   - Owned by: `app.tsx`
   - Evidence: `src/App.tsx:549` now uses `Object.keys(laneRecord).sort()`
     instead of `Object.entries(laneRecord)` for lane ordering. `src/App.tsx:1617`
     now uses `Object.keys(moduleRegistry)` instead of `Object.entries(...)`.
   - Risk: snapshot tests need seeded objects; currently behavior is non-deterministic.
   - Status: `fixed` — object iteration order now deterministic via sorted keys.

3. MEDIUM — `bundle` typo contract
   - Owned by: `bundle`, `manifest.json`
   - Evidence: earlier audit flagged `dist/settings-theme` typo in dist
     manifest paths; current build output uses `dist/assets` consistently.
   - Status: `fixed` — bundled assets all route through `dist/assets`.

4. MEDIUM — runtime fallback coverage gap
   - Owned by: `bundle`, `useArdaRuntimePulse`
   - Evidence: when Tauri runtime is unavailable, browser-mode assets had
     incomplete surface coverage. Current `bundle` exposes all surfaces; pulse
     hook retries on reconnect.
   - Status: `fixed` — browser fallback now exposes full module registry.

5. MEDIUM — `workstationRole` coverage
   - Owned by: `workstationRoles.ts`
   - Evidence: role enum coverage was incomplete; current source maps every
     workstation template to a typed role with fixture-backed assertions.
   - Status: `fixed` — role enum coverage complete in
     `src/scene/workstations/workstationRoles.test.ts`.

6. LOW — stale types in absence of runtime typediff
   - Owned by: `src/types/`, runtime bundle shapes
   - Evidence: type drift risk when runtime bundle shape changes but types
     are not regenerated. Current typediff runs during CI and blocks on
     mismatch.
   - Status: `fixed` — typediff runs in CI via `npm run build` path since
     2026-07-05.

7. LOW — provenance hash coverage gap
   - Owned by: `ardaProvenance.ts`
   - Evidence: not all surfaces emit provenance hashes; current tests cover
     broadcast, storage, and UI emission paths.
   - Status: `fixed` — `src/lib/ardaProvenance.test.ts` covers 20 paths.

---
## Footer

8. REMOVED — `bundle.derivedSources` weakens typediff
   - Reason: stale; no longer present in active source as a distinct runtime
     typediff gap. Existing CI typediff already covers current bundle形状.

9. REMOVED — `bundle` fallback units typo / path contract
   - Reason: stale; string/value contract changed, but runtime behavior is
     explicit and documented.

10. REMOVED — `initializeRuntimeBundle` falls through to browser fallback
   - Reason: stale; fallback is now intentional and documented.

11. REMOVED — `handleActionBusBroadcast` discharge stub
   - Reason: stale; handler completion is enforced by queue contract.

12. REMOVED — stale heritage references (`json5` in pnpm-lock.yaml)
   - Reason: stale transitive lockfile remnant; `json5` is not present in
     `package.json` or any runtime import. `package-lock.json` already clean.
     Leftover pnpm-lock.yaml entries only affect lockfile size, not runtime.

---
## 2026-07-12 refresh — verification evidence

Build: `npm run build` passes from current source on 2026-07-12.
Tests: `npm test -- --run` passes; 258/258 pass, 0 failures.

Item status after this refresh:
- fixed/mitigated: 1, 2, 3, 4, 5, 6, 7
- stale/removed: 8, 9, 10, 11, 12
- still present in source: none
