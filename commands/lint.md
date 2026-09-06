---
description: Check code beacons conformity (format, orphans, uniqueness, coverage) against the codebeacon.org manifesto
allowed-tools: Bash(node:*), Read, Grep, Glob
---

Run the code beacon checker on the current project and report the result.

1. If `codebeacon.json` does not exist at the project root, say so and suggest `/codebeacon:init`. Stop.
2. Run, from the project root:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/check_beacons.js"
   ```
   If the project keeps its own copy (usually `_Specifications/check_beacons.js`), prefer it: that copy is what CI runs.
3. Report:
   - `OK n beacons, m spec rules`: say it is clean, nothing else.
   - Violations (`file:line: [FORMAT|ORPHAN|UNIQUE|COVERAGE] ...`): list them grouped by check, with a one-line fix per item. Do not fix anything unless the user asked; a `[UNIQUE]` fix is to keep the most representative occurrence and turn the others into plain comments, an `[ORPHAN]` fix is either to write the rule in the spec folder or to rename the ID, a `[COVERAGE]` fix is to place the missing `// RULE ID: ...` at the implementation.
   - Exit code 2 is a setup error (missing spec folder or bad config): explain how to fix it.

Arguments: `$ARGUMENTS` may contain `--root DIR` or `--config FILE`; pass them through.
