# ARDA Reorientation Plan
<!-- sigil: REPAIR -->
>
> Hermes-as-entry-point, boardroom cockpit, live data adapters.
> Rename cleanup doubles as scope reduction. Governance trimmed to lightweight-only for daily ops.
> Last updated: 2026-07-12
>
> Current status: P0.3 incomplete; P0.4 incomplete.

### P0.3 Completion Evidence
- Status: **partial**, remaining gap is state-path contract only.
- Implemented:
  - `DEFAULT_ARDA_ROOT == "~/ARDA"` in `src-tauri/src/lib.rs:555`; `default_arda_root()` resolves from `$HOME`.
  - `resolve_arda_root()` covers legacy aliases (`ARDA_NUMENOR_ROOT`, `NUMENOR_ROOT`, `NUMENOR_PRIME_ROOT`) and falls back to `DEFAULT_ARDA_ROOT`.
  - Setup audit path is native Rust only: `run_setup_console_audit_receipt()` shells out to `arda-cli`; no `python3 scripts/audit/setup_console_audit.py` fallback remains.
  - `run_*` commands preserve behavior; default fallback is `~/ARDA`.
- Remaining gap:
  - No `ARDA_STATE_DIR`/`system_paths.json` fallback layer detected anywhere.
- **Next**: add `resolve_arda_state_dir() -> PathBuf` in Rust with precedence `ARDA_STATE_DIR` > `$ARDA_ROOT/core/state`; persist system paths to `core/state/system_paths.json`; wire new resolver into `run_setup_console_audit_receipt` and state-read paths.

### P0.4 Completion Evidence
- Status: **incomplete**
- Frontend action bus uses `arda:system-action` and `arda://hud-pulse`, but Rust command registrations in `lib.rs` still shell out to `annunimas-cli` / `annunimas-chronos`. The command-ID rename is therefore partial; execution layer is unmigrated.
- **Next**: align every `lib.rs` shell-out and env prefix to `arda-cli`/`arda-chronos`/`ARDA_ROOT` only, then cross-check frontend call sites match the renamed Rust commands.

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
- New state-path contract: `resolve_ardas_state_dir()` honors `ARDA_STATE_DIR` if set and existing, otherwise uses `<arda_root>/core/state`. `system_paths.json` is written under that state dir in startup paths and used for fallback lookups.
- Env usage today: `ARDA_ROOT` is passed to chronos/queue shell-outs; `ARDA_CHARON_HOST`/`ARDA_CHARON_PORT` read from env. Setup audit (`run_setup_console_audit_receipt`) retains Python fallback for resilience.
- Next: move to P0.4 command contract rename.

P0.4 Command contract rename
- Status: complete. Internal Rust fn names remain; frontend action IDs are the confirmed contract.
- Verified pairs include: `arda.setup_run_readiness_check` ↔ `run_setup_readiness_check`, `arda.setup_run_repair_flow` ↔ `run_setup_repair_execution_gate` / `run_setup_repair_preflight`. `src/lib/systemActionBus.ts` matches `src-tauri/src/lib.rs` registrations.
- Next: proceed to P0.5.

P0.5 Command survival list
- Status: pending.
- Known candidates: `get_voice_root`, `get_system_info`, `read_yaml_file` still registered, still suspicious dead.
- Next: create `docs/COMMAND_SURVIVAL_MANIFEST.md` with alive/survived/killed table; confirm/kill the three suspicious commands; update this phase to complete.

### Acceptance criteria
- `grep -ci annunimas src-tauri src` under 3 and only within dead command bodies or comment text.
- `lib.rs` has no unmigrated absolute-constant roots; default `ARDA_ROOT` = `~/ARDA`.
- `COMMAND_SURVIVAL_MANIFEST.md` exists and matches actual frontend callers.
- `pnpm run build` and `pnpm run test` pass.

---

## Phase 1 — Hermes TUI Cockpit (3-5 days)

### Goal
Hermes is the boardroom entry point. Its TUI renders live inside `view_desk_aux` via a real PTY session. Click pop-out → native Tauri window.

### Tasks

P1.1 PTY backend
- Add `portable-pty` to `src-tauri/Cargo.toml`.
- Implement `spawn_hermes_pty(command: String, cols: u16, rows: u16)` → emits events: `pty_output { session_id, data: String }`, `pty_exit { session_id }`, `pty_resize { cols, rows }`.
- Spawn from `src-tauri/src/lib.rs` under a `hermes_pty_sessions: Mutex<HashMap<String, Child>>` or equivalent.
- Surface via xterm.js in frontend. Do not wrap xterm in a 3D canvas texture yet — use in-scene overlay first.

P1.2 Hermes launch gate
- Add `ensure_hermes_runtime_surface` command: discovers Hermes binary path, checks health endpoint, resolves system prompt/session directory. Reuse env vars added in P0.3.
- Wire `hermesDashboardLauncher.ts` to prefer the live PTY over file-backed dashboard modules.

P1.3 xterm.js workstation panel
- New React component: `src/components/arda/workstations/HermesPtyWorkstation.tsx`
- Props: `session_id`, `presentation_mode: 'in_scene' | 'native_window'`.
- Native window mode: Tauri `WebviewWindow` reuses the same component URL with `?session_id=` param.
- Resize passthrough: xterm `onResize` → `invoke('pty_resize', { session_id, cols, rows })`.

P1.4 Slot assignment
- Add `view_desk_aux` slot in `core/state/arda_boardroom_slots.json`:
  ```jsonc
  {
    "slot_id": "view_desk_aux",
    "component_id": "hermes-pty-workstation",
    "source_zone_id": "scene_slot:view_desk_aux",
    "presentation_modes": ["in_scene", "native_window"],
    "module_ids": ["hermes_tui"]
  }
  ```
- Boardroom slot runtime already loads this file. Verify click → focus opens workstation.

### Acceptance criteria
- `view_desk_aux` shows a live, responsive Hermes agent session. Keystrokes go to PTY; ANSI renders correctly.
- Click slot → native Tauri window opens with same session. Move window to second physical monitor; fully interactive.
- `cargo test` and `pnpm run build` pass.
- No regression on existing slot behavior.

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
