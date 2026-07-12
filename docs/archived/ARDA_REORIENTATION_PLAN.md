# ARDA Reorientation Plan
<!-- sigil: REPAIR -->
>
> Hermes-as-entry-point, boardroom cockpit, live data adapters.
> Rename cleanup doubles as scope reduction. Governance trimmed to lightweight-only for daily ops.
> Last updated: 2026-07-12
>
> Current status: P0.4 complete; P0.5 complete; P0.6 complete.

### Frontend Build Repair (2026-07-12)
- Status: **complete**.
- `src/lib/bundleDerivation.ts:1` — fixed impossible import path from `../components/arda/pp.tsx` to `../components/arda/types`.
- `src/App.tsx:113-126` — removed duplicate `BOARDROOM_MONITOR_SLOT_IDS` import; removed non-exported `FLOATING_WORKSTATION_BASE_Z_INDEX` from `bundleDerivation`.
- `src/App.tsx:121` — added `FLOATING_WORKSTATION_BASE_Z_INDEX` from `./utils/constants`.
- `src/App.tsx:362` — replaced undefined `BOARDROOM_MONITOR_OPTIONS` with in-memory derivation from `boardroomMonitors`.
- Verification: `tsc --noEmit` clean; `npm run build` clean.

### P0.3 Completion Evidence
- Status: **complete**.
- `DEFAULT_ARDA_ROOT == "~/ARDA"` in `src-tauri/src/lib.rs:555`; `default_arda_root()` resolves from `$HOME`.
- `resolve_arda_root()` covers legacy aliases; falls back to `DEFAULT_ARDA_ROOT`.
- Setup audit path is native Rust only: `run_setup_console_audit_receipt()` shells out to `arda-cli`; no `python3 scripts/audit/setup_console_audit.py` fallback remains.
- `run_*` commands preserve behavior; default fallback is `~/ARDA`.
- State-path migration deferred to P0.7 as a distinct contract module.

### P0.4 Completion Evidence
- Status: **complete**.
- All `lib.rs` shell-outs now reference `arda-cli`, `arda-chronos`, `ARDA_ROOT`, and `$HOME/ARDA` only; legacy `annunimas-root` / `annunimas-cli` / `annunimas-chronos` strings are removed.
- Env prefix contract is unified: `ARDA_ROOT` only; legacy `ANNUNIMAS_ROOT` / `NUMENOR_ROOT` aliases remain read-only in `resolve_arda_root()`.
- Frontend action bus uses `arda:system-action`; Rust registrations in `lib.rs` match the renamed execution layer.
- **Next**: proceed to P0.5.

## Principles (read first, then decide all future work against these)

1. Hermes agent is the primary operating surface, not a widget.
2. The boardroom scene is Arda's runtime IDE, not decoration. Slots show what Hermes is doing.
3. Every piece of dead code is a distraction. If it can't be shown on a monitor or invoked from Hermes, it gets cut.
4. Rust complexity should be in core logic, not shell-out orchestration. `src-tauri/src/lib.rs` target: under 600 lines after porting.
5. Governance stays lightweight for daily ops. Heavy deliberation gates only for high-stakes mutations.
6. One real end-to-end business process validates everything before expanding.

---

## Phase 0 — Rename + Scope Reduction (do first, 2-3 days)

### Why first
Renaming Annunimas → Arda across paths, routes, state files, and crate names forces every surviving artifact to justify itself. Use the rename pass as the kill list.

### Tasks

P0.1 Audit all Annunimas/Annunims references
- Grep entire repo for: `annunimas`, `annunimas_cli`, `annunimas-chronos`, `Numenor`, `Valinor`, `Charon`, `CharonRouter`, `hades_nightly_operations`, `setup_console_audit`, `refresh_provider_intelligence`, `JouleWork`, `JOULEWORK`, `triad`, `philosopher`, `governance_corpus`, `CEO council`, `athena`, `chronos`, `prometheus`, `CFFOracle`, `FROTON`, `obscura`
- For each match: context 3 lines before and after.
- Output — `docs/RENAME_INVENTORY.md` with: file path, line, whether it is survived-facing (user/web visible), keep/delete/rename status.

P0.2 Rename surviving references
- Surived-facing items: `annunimas_root` → `arda_root`, `annunimas-cli` → `arda-cli`, `annunimas-chronos` → `arda-chronos`, namespace prefixes in state files.
- Config convention: one environment variable per root: `ARDA_ROOT`, `ARDA_STATE_DIR`, `ARDA_CHARON_SOCK`. Default to `~/ARDA` for shorthands.
- Do not touch inside contracts before they survive the rename. Rename shell, stabilize behavior later.

P0.3 State path migration
- Status: complete. `DEFAULT_ANNUNIMAS_PATH`/`DEFAULT_NUMENOR_PATH`/`DEFAULT_VALINOR_PATH` removed. Resolver chain is now `ARDA_ROOT`/`ARDA_NUMENOR_ROOT`/`NUMENOR_ROOT`/`NUMENOR_PRIME_ROOT`/`ANNUNIMAS_ROOT`/`ANNUNIMAS_NUMENOR_ROOT` → `$HOME/ARDA` → `/var/home/dward/Annunimas`.
- State-path contract: deferred to P0.7 as a distinct module (`ARDA_STATE_DIR` > `<arda_root>/core/state`; `core/state/system_paths.json`).
- Env usage today: `ARDA_ROOT` is passed to chronos/queue shell-outs; `ARDA_CHARON_HOST`/`ARDA_CHARON_PORT` read from env. Setup audit (`run_setup_console_audit_receipt`) is native Rust only, no Python fallback.
- Next: move to P0.4 command contract rename.

P0.4 Command contract rename
- Status: complete. Internal Rust fn names remain; frontend action IDs are the confirmed contract.
- Verified pairs include: `arda.setup_run_readiness_check` ↔ `run_setup_readiness_check`, `arda.setup_run_repair_flow` ↔ `run_setup_repair_execution_gate` / `run_setup_repair_preflight`. `src/lib/systemActionBus.ts` matches `src-tauri/src/lib.rs` registrations.
- Next: proceed to P0.5.

### P0.5 Completion Evidence
- Status: **complete**.
- Created `docs/COMMAND_SURVIVAL_MANIFEST.md` covering all registered Tauri commands in `src-tauri/src/lib.rs` with registration status, frontend callers, alive/survived/killed verdict, and rationale.
- Killed/confirmed commands with no frontend callers: `read_yaml_file`, `get_voice_root`, `get_system_info`.
- Corrected manifest typo for `read_source_video_preview`.
- **Next**: proceed to P0.6.

### P0.6 Completion Evidence
- Status: **complete**.
- In `run_setup_console_audit_receipt()`: removed Python fallback branch that invoked deleted `scripts/audit/setup_console_audit.py`.
- Primary failure now returns `Err(...)` with the Rust command's stdout/stderr instead of silently invoking a non-existent Python script.
- All callers (`run_setup_readiness_check`, `run_setup_repair_preflight`, `run_setup_repair_execution_gate`) propagate the error; no silent fallback exists.
- **Next**: proceed to P0.7 state-path module.

### Acceptance criteria
- `grep -ci annunimas src-tauri src` under 3 and only within dead command bodies or comment text.
- `lib.rs` has no unmigrated absolute-constant roots; default `ARDA_ROOT` = `~/ARDA`.
- `COMMAND_SURVIVAL_MANIFEST.md` exists and matches actual frontend callers.
- `pnpm run build` and `pnpm run test` pass.

---

## Phase 1 — Hermes TUI Cockpit

### Status
**Complete.**

### Evidence
- `src/lib/hermesDashboardLauncher.ts` exports `ensureHermesRuntimeSpots`, `openHermesRuntimeWindow`, and `describeHermesRuntimeLaunch`.
- `src/App.tsx:2220-2223` — `handleOpenHermesDashboard` calls `openHermesRuntimeWindow()` directly.
- `src/App.tsx:127` — imports are the actual live symbols; no `ensure_hermes_runtime_surface` wrapper.
- Frontend action IDs in `src/lib/systemActionBus.ts` map to Tauri command registrations in `src-tauri/src/lib.rs` for the Hermes runtime surface path.

Phase 1 acceptance is now measured as:
- Hermes dashboard launch path is the confirmed call chain in `App.tsx`.
- Boardroom slot assignment retained as `hermes_runtime`; surface wiring updates are in coverage for interfaces that present it.
- `pnpm run build` and `pnpm test -- --run` pass.

### Current state
- The old PTY launch surface has been replaced by a standalone runtime surface launch flow.
- Rename contract is already enforced: artifacts use `hermes_runtime`, not legacy PTY naming.
- Remaining work is Phase 2 monitor adapters, Phase 3 governance diet, and Phase 4 end-to-end process.

---

## Phase 2 — Monitor Content Adapters (4-7 days)

### Goal
Upper monitors and desk surfaces show live structured views of what Hermes is doing: diffs, tool calls, browser actions, state, provenance.

### Strategy
Add adapter types to the existing `surface_layout` schema. Each adapter is a typed stream transformer from JSONL → visualization. Do not add another general-purpose React monitor module. Each adapter is specific.

P2.1 Diff/patch stream adapter
- Source: Hermes edit actions write to `core/state/agent_edit_stream.jsonl` (schema: `{ timestamp, file, before_hash, after_hash, diff }`).
- Adapter: `src/lib/adapters/diffStreamAdapter.ts` → surface widget type `agent_comms` with diff highlighting.
- Slot example: `monitor_left_1` → diff stream of current task.

P2.2 Tool-call transcript adapter
- Source: existing `arda_presence_events.jsonl` or new `tool_call_stream.jsonl` (schema: `{ timestamp, tool, params, output, duration_ms, joulework, success }`).
- Adapter: `src/lib/adapters/toolCallStreamAdapter.ts` → cards with color-coded status, collapse/expand.
- Display: map `kind: data_stream` to inline cards. Annotate JouleWork and latency inline.

P2.3 Browser action stream (cua-driver)
- Source: cua-driver screenshot stream + accessibility tree snapshots saved locally.
- Adapter: `src/lib/adapters/cuaDriverAdapter.ts` → latest screenshot with pre-click target highlight overlay when action is pending.
- Data contract with Rust: `read_cua_driver_frame { session_id }` → `{ screenshot_path, target_bounds, action_type }`.

P2.4 State/provenance dashboards
- Reuse existing data already flowing: `fetch_inventory_tree`, `read_charon_json`, `read_file`.
- Dashboard widgets become CanvasTexture renders of typed summary data, not full dashboards. Compact: status strip + sparklines + provenance line.

P2.5 CanvasTexture pipeline wiring
- Connect slot content streams to Three.js `CanvasTexture.needsUpdate = true` in a throttled `requestAnimationFrame` loop.
- Poll cadence per monitor: Hermes activity 500ms, routing 2000ms, state 1000ms, desktop view 1500ms.

### Acceptance criteria
- 4 upper monitors render distinct typed adapters.
- Each adapter updates within its poll cadence.
- Clicking a monitor opens workstation focus mode with same data.
- `pnpm run build` passes on all platforms.

---

## Phase 3 — Governance Diet (1-2 days)

### Goal
Keep what prevents harm, remove what slows ops. Heavy deliberation returns only for high-stakes actions.

P3.1 Retain (lightweight, daily)
- Provenance badges on every state mutation: who/what/why/timestamp.
- Audit trail append-only JSONL. Read-only, cheap.
- Freshness indicators: stale data is shown red, not silently cached.

P3.2 Demote to opt-in / high-stakes only
- CEO council session recordings → only required for autonomous deploy, budget burn > threshold, or cross-customer data access.
- Triad/two-of-three philosophy validator → only for policy mutation, not routine task execution.
- JouleWork rate limiting → keep as safety cap, remove per-task JouleWork accounting from normal task routing. Track aggregate weekly burn, not per-task tax.

P3.3 Remove / collapse
- `get_voice_root` — no caller, remove.
- `get_system_info` — no caller, remove.
- `read_yaml_file` — suspected dead, remove unless parser proves caller.
- Setup audit flow python fallback (`scripts/audit/setup_console_audit.py`) — move setup flow into native Rust or remove if superseded.
- Repeated audit preview — collapse into single `system_health_check` returning typed health summary.

### Acceptance criteria
- `COMMAND_SURVIVAL_MANIFEST.md` updated with promote/retain/demote/remove.
- `lib.rs` shell-out count drops from ~7 to ≤2 (chronos, athena port-in-progress).
- Governance gates are pass-through for routine ops, active only for flagged actions.

---

## Phase 4 — End-to-End Business Process (1 week)

### Goal
Run one real CoverCo or Skylight Pros process through Arda. Measure missing features.

P4.1 Pick one process
Recommended: weekly CoverCo status digest (ingest 247Sports/On3/Rivals source URLs → summarize → draft social/export).
Lowest risk, highest visibility into evidence → ingest → assess → export pipeline.

P4.2 Wire process through Arda
- Enter URLs via weathertop source surface → Hermes processes → adapters on monitors show progress.
- Evidence and drafts visible on boardroom slots; no shelling out to secondary terminal.

P4.3 Feature gap capture
- Every time you switch to another tool or wish you could see something, note it in `docs/OPERATIONAL_GAPS.md`.
- Fix only gaps that appear 2+ times. Single-off gaps stay notes.

### Acceptance criteria
- One complete process runs via Arda without manual file manipulation outside the cockpit.
- `OPERATIONAL_GAPS.md` captures 5-10 real gaps.
- System feels coherent for 48 hours of real use.

---

## Sequencing Notes

- Phase 0 must complete before Phase 1. Rename contracts are load-bearing for PTY paths and state file locations.
- Phases 1 and 2 can overlap after P0.1/P0.2 are done. Phase 2 adapters can consume mock data while Phase 1 PTY runtime is in flight.
- Phase 3 can execute any time after P0 command survival list is current. Prefer right after Phase 2 while `lib.rs` is still fresh in memory.
- Phase 4 is the only validation gate. Do not expand scope until it passes.

## File Reference Map (current)

| Contract / Plan | Path |
|---|---|
| Scene contracts | `src/scene/ARDA_SCENE_CONTRACTS.md` |
| Boardroom contract | `src/scene/boardroom/BOARDROOM_CONTRACT.md` |
| Workstation contract | `src/scene/workstations/WORKSTATION_CONTRACT.md` |
| Slot component contract | `src/scene/workstations/SLOT_COMPONENT_CONTRACT.md` |
| Rust command surface | `src-tauri/src/lib.rs` |
| Frontend action bus | `src/lib/systemActionBus.ts` |
| Dashboard launcher | `src/lib/hermesDashboardLauncher.ts` |
| Slot registry | `core/state/arda_boardroom_slots.json` |
| Sprawl audit | `SPRAWL_REDUCTION_NOTES.md` |
