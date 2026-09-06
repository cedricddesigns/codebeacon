---
description: Audit comments and existing beacons against the codebeacon.org manifesto, propose additions, removals and legacy-format migrations
allowed-tools: Bash(node:*), Bash(git:*), Read, Edit, Write, Grep, Glob
---

Audit the code beacons of this repository (or of `$ARGUMENTS` if it names files or folders)
and produce a migration proposal. Read `${CLAUDE_PLUGIN_ROOT}/skills/codebeacon/SKILL.md` first.

1. **Inventory**: `grep -rn` for the configured types (`HOWTO`, `RULE`, `TEST` by default) and for
   legacy markers (`REGLE`, `// HOWTO // REGLE`, `TODO`-style rule tags). Run the checker if
   `codebeacon.json` exists.
2. **Classify each beacon**:
   - *Keep*: conformant, unique, valuable.
   - *Reformat*: legacy or malformed (`// HOWTO // REGLE x` -> `// RULE ID: x`,
     missing `:`, lowercase ID, description on several lines, two types on one line).
   - *Demote*: not worth a beacon (a plain comment restated, a parameter already covered by a
     neighbouring beacon, commented-out code). Turn it into a plain comment, keep the text.
   - *Merge*: duplicates or the same rule seen from two sides. Keep the most representative
     occurrence, demote the others.
   - *Promote*: plain comments that mark a hard-won solution, a non-obvious business rule or a
     tuning point deserve a beacon.
3. **Rules and specs**: every `RULE` needs a `## ID — title` in the spec folder. Group rules by
   subject (`PREFIX_GROUP_NN`), one Markdown file per group, and draft the rule text from the
   code. If the project documents in two languages, write the reference language first, then
   the translation in the translation subfolder.
4. **Present** the proposal as a table (`file:line`, current, proposed, action) before changing
   anything, unless the user explicitly asked to apply. Beacons are the user's map: they decide.
5. **Apply** on approval with exact-string edits, one file at a time, then run the checker until
   it prints `OK`. Never leave an `[ORPHAN]` or `[UNIQUE]` violation behind.
