# HOOK — The PostToolUse hook

> Beacon format follows the [codebeacon.org](https://codebeacon.org) manifesto.
> Code: `scripts/hook-post-edit.js`, wired by `hooks/hooks.json` on `Edit|Write|MultiEdit`.
> Tests: `tests/hook.test.js`.

---

## HOOK_01 — Silent unless the project opted in

The hook reads the tool payload on stdin and looks for a `codebeacon.json`, walking up from
the edited file's folder, then from `CLAUDE_PROJECT_DIR`. When none is found it exits 0
without output: installing the plugin never adds noise to projects that do not use beacons.

---

## HOOK_02 — Violations are fed back to Claude, setup errors are not

When the checker returns 1, the full report is written to stderr under a
`[codebeacon] beacon violations after your edit` banner and the hook exits 2, which Claude Code
shows to Claude so it fixes the beacons it just touched. A clean run (0) or a setup error (2,
e.g. spec folder missing) exits 0 silently: the hook enforces conformity, it does not nag about
configuration.
