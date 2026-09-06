---
description: Set the current repository up for code beacons (codebeacon.json, spec folder, checker copy, CI job, editor highlighting, CLAUDE.md section)
allowed-tools: Bash(node:*), Bash(git:*), Read, Write, Edit, Grep, Glob
---

Set this repository up for code beacons following the codebeacon.org manifesto. Be surgical:
create what is missing, never overwrite an existing file without showing the diff first.

1. **Detect the project**: languages (extensions), source folders, existing spec folder
   (`_Specifications`, `docs/specs`, `specs`...), CI provider (`.github/workflows`,
   `.gitlab-ci.yml`, git remote host), existing beacons (`grep -rn "// HOWTO\|// RULE\|// TEST"`),
   legacy formats (`// HOWTO // REGLE`, `REGLE`, `// RULE ID —`).
2. **`codebeacon.json`** at the root, from `${CLAUDE_PLUGIN_ROOT}/templates/codebeacon.json`:
   set `specDir`, `srcDirs` and `exclude` (vendored libs, minified bundles, build output).
   Keys: `specDir`, `srcDirs`, `extensions`, `exclude`, `markers`, `types`, `coverageType`, `idPattern`.
3. **Spec folder**: create `specDir` with a `README.md` from `${CLAUDE_PLUGIN_ROOT}/templates/spec-README.md`,
   adapted (rule ID prefix, project name). If the project documents in several languages,
   the reference language goes at the top level and translations in a subfolder (`fr/`):
   only top-level `*.md` files define rule IDs.
4. **Checker copy**: copy `${CLAUDE_PLUGIN_ROOT}/scripts/check_beacons.js` to `<specDir>/check_beacons.js`
   (tooling must never be essential: the repo must lint itself without the plugin).
5. **CI**: add the job from `${CLAUDE_PLUGIN_ROOT}/templates/github-workflow.yml` or
   `templates/gitlab-ci.yml` (merge into an existing pipeline rather than replacing it).
   Adjust the script path to `<specDir>/check_beacons.js`.
6. **Editor**: merge `${CLAUDE_PLUGIN_ROOT}/templates/vscode-settings.json` into `.vscode/settings.json`
   (todo-highlight keywords) and set `todohighlight.include` to the project's extensions.
7. **CLAUDE.md**: add a short "Code beacons" section: format, uniqueness, rarity, how to add a
   `RULE` (spec heading + one beacon), the checker command.
8. **Run** `node <specDir>/check_beacons.js`. If existing beacons produce violations, list them and
   propose `/codebeacon:audit` to migrate them; do not migrate silently.

Finish with the list of files created or modified and the checker output.

Arguments: `$ARGUMENTS` may name the spec folder or the rule ID prefix (e.g. `SPEC`).
