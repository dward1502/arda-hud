# RENAME INVENTORY
<!-- sigil: REPAIR -->
>
> Phase 0.1 — active-codebase inventory, excludes docs/archived and planning docs.
> Keep = must update for rename. Delete = no code path depends on it in active src/scripts/state. Rename = keep, but under Arda identity.

## Summary
Scanned active repo files only: `src-tauri/src/lib.rs`, `src/**`, `scripts/**`, `package.json`, `README.md`, `RUNTIME.md`, `ARDA_HUD_INTEGRATION.md`,
`public/companion-state.example.json`, boardroom slot contracts under `docs/contracts/`.

Total matches: 194 active non-doc references.

---

## Keep / Rename

- `arnor` node label in `scripts/node_monitor.sh:12` — rename to arda compute node label
- `charon_router.json` in multiple libs — rename namespace/prefix in path strings or state docs if state files move to `arda/`
- `charon.refresh_provider_intelligence` action id in `src/lib/systemActionBus.ts` — rename to `arda.routing.provider-intelligence-refresh`
- `chronos.run_provider_checks` action id in `src/lib/systemActionBus.ts` — rename to `arda.routing.provider-checks`
- `hades.run_nightly` action id in `src/lib/systemActionBus.ts` — rename to `arda.maintenance.nightly`
- `hades_nightly_operations.json` state paths in Rust + action bus descriptors — rename to `arda_maintenance_runtime.json`
- `annunimas_root` resolver in `src-tauri/src/lib.rs:384-414` — rename to `arda_root` resolver with new env names
- `DEFAULT_ANNUNIMAS_PATH`, `DEFAULT_NUMENOR_PATH`, `DEFAULT_VALINOR_PATH` constants in `src-tauri/src/lib.rs:298-300` — replace with `arda_root` defaults
- `ANNUNIMAS_ROOT`, `ANNUNIMAS_NUMENOR_ROOT`, `NUMENOR_ROOT`, `NUMENOR_PRIME_ROOT` in `resolve_annunimas_root()` — keep as supported legacy aliases during transition, prefer explicit `ARDA_ROOT`
- `ANNUNIMAS_VALINOR_ROOT`, `ANNUNIMAS_VOICE_ROOT` in `resolve_voice_root()` — rename to `ARDA_VALINOR_ROOT` / `ARDA_VOICE_ROOT`
- `annunimas-cli` shell-outs in `src-tauri/src/lib.rs` for queue and athena — rename to `arda-cli` command target
- `annunimas-chronos` shell-out in `src-tauri/src/lib.rs` — rename to `arda-chronos`
- `cargo run -p annunimas-cli` in package scripts — rename to `arda-cli`
- `/var/home/mythos/Annunimas/apps/arda-hud` hardcoded paths in README/RUNTIME/docs/contracts — rename to `/var/home/mythos/Arda/apps/arda-hud`
- `~/Annunimas` mount fallback in `ARDA_HUD_INTEGRATION.md` — rename to `~/Arda`
- `ANNUNIMAS_BOOT_LAUNCH_ARDA=true` env var in README — rename to `ARDA_BOOT_LAUNCH_ARDA=true` or drop if obsolete
- `numenor_path` / `numenorPath` field in `src/lib/weathertop.ts`, `src/lib/systemActionBus.ts`, `src/App.tsx` — rename to `arda_root`
- `get_numenor_path()` command in Rust — rename to `get_arda_root`
- `ArdaBundle.bundle?.rootPath` derived as `numenor_path` — rename semantic field to `arda_root`
- `CEO council` UI identity strings in `src/App.tsx:429-441` — rename to `ARDA review session` for cockpit model
- `human augmentation` action identity strings in `src/lib/systemActionBus.ts` and `src/App.tsx` — rename to `operator action`
- `schema_version: annunimas.arda_boardroom_slots.v1` in boardroom slot contract docs — rename to `arda.boardroom.slots.v1`
- `owner: "annunimas/citadel"` fields in `public/companion-state.example.json` and ops log — rename to `arda`
- cargo build env helper call `annunimas_runtime_build_env` in `package.json:14` — rename to `arda_runtime_build_env`
- `scripts/package_arda_hud.sh` / `launch_arda_hud.sh` references in README/RUNTIME — they already use `arda`, confirm they don't depend on old root paths

---

## Delete / Suppress

- `get_voice_root` command in `src-tauri/src/lib.rs` — zero frontend callers confirmed
- `get_system_info` command in `src-tauri/src/lib.rs` — zero frontend callers confirmed
- `read_yaml_file` command in `src-tauri/src/lib.rs` — zero direct named frontend caller confirmed; `sources.ts:36` uses `invoke(command, args)` but verified adapter keys do not include this command
- Numenor-era direct-fetch wrappers already removed per `ARDA_IMPLEMENTATION_PLAN.md` audit, no active references remain
- `scripts/scout_alpha.sh` hardcoded `/home/numenor/Eregion/CITADEL` path — review if obsolete; if Scout Alpha is unused, delete script
- `scripts/node_monitor.sh` static node list including `numenor` label — review if obsolete; rename labels if kept, else delete
- `public/ops/ops_log.yaml` ATHENA-centric ops entries — review if retired; likely stale reference-only payload

---

## Watch / Verify

- `src/lib/charonLive.ts` referenced as broken/missing in `docs/arda-hud-audit-issues.md:19-24` — reconcile actual path before rename pass
- `JouleWork` telemetry surfaces in `ARDA_WORLD_DISTRICT_CONTRACT.md`, `JouleWorkCard.tsx`, `soterionRender.ts` — keep naming if model retained, hide if demoted
- `triad`, `philosopher` references in `src/App.tsx`, `src/lib/soterionRender.ts` — demote or delete per Phase 3 governance diet; don't rename blindly
- `governance_corpus` references inside derivation libs/rendering — mark for Phase 3 decision before rename

---

## Rename order of operations

1. Rust resolver/constants/env first: `resolve_annunimas_root()` → `resolve_arda_root()`, add `ARDA_ROOT`, keep legacy envs as fallbacks during transition.
2. Rust Tauri command names: `get_numenor_path` → `get_arda_root`, remove `get_voice_root` and `get_system_info`, verify `read_yaml_file`.
3. Frontend action IDs: `systemActionBus.ts` descriptor map and all `case` branches first; frontend call sites follow.
4. Drop-in workspace paths: README, RUNTIME, ARDA_HUD_INTEGRATION, package script comments.
5. State path prefixes in Rust shell-outs: `core/state/*annunimas*` paths, hades/athena receipt paths.
6. Planet/branding naming: `Numenor`, `Valinor`, `annunimas`, `citadel` references in non-retired shared surface wording.

---

## Risks

- Renames in action IDs break action execution until Rust and TS mapping are synced. Do not rename frontend ids before Rust matches.
- `get_voice_root` and `get_system_info` have zero callers now, so removing them is safe after rerunning dead-command grep after each rename.
- State paths stored in `core/state/*.json` need migration or symlink bridge during transition. Pure command rename without state migration leaves stale filenames.
