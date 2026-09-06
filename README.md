# codebeacon — Claude Code plugin

*Version française : [README.fr.md](README.fr.md)*

Code beacons make a codebase searchable with nothing more than a full-text search. They are
a handful of well-chosen comments following the [codebeacon.org](https://codebeacon.org)
manifesto:

```
// HOWTO Authorization: Where the password is hashed
// RULE  SPEC_AUTH_03: Users must re-authenticate after 30 min of inactivity
// TEST  SPEC_AUTH_03: Verifies session expiry triggers re-authentication
```

- `HOWTO` is technical: where a subject is handled and can be tweaked.
- `RULE` is functional: it implements the business rule `SPEC_AUTH_03` written in your specs.
- `TEST` points to the test verifying that rule.
- A beacon appears **once** in the codebase, and beacons stay **rare** and valuable.

This plugin gives Claude Code the manifesto as a skill, three commands, a hook, and a
zero-dependency checker you copy into your repository so CI enforces the rules without the plugin.

## Install

From a marketplace (the repository is its own marketplace):

```
claude plugin marketplace add https://github.com/cedricddesigns/codebeacon.git
claude plugin install codebeacon@codebeacon
```

Or from a local clone, for development:

```
claude --plugin-dir c:/repos/codebeacon
```

Requires Node >= 18 (already required by Claude Code).

## What you get

| Component | Purpose |
|-----------|---------|
| Skill `codebeacon` | Loaded when Claude places, edits, searches or reviews beacons, or after solving a hard problem worth marking. Carries the manifesto ([EN](skills/codebeacon/manifesto.md), [FR](skills/codebeacon/manifesto.fr.md)) and the working rules. |
| `/codebeacon:init` | Sets a repository up: `codebeacon.json`, spec folder, local copy of the checker, CI job (GitHub Actions or GitLab CI), VS Code highlighting, CLAUDE.md section. |
| `/codebeacon:lint` | Runs the checker and explains each violation. |
| `/codebeacon:audit` | Reviews existing comments and beacons: keep, reformat, demote, merge, promote; drafts the missing spec rules. |
| Hook `PostToolUse` | After every Edit/Write in a project that has a `codebeacon.json`, re-runs the checker and feeds violations back to Claude. Silent otherwise. |
| `scripts/check_beacons.js` | The checker. Copy it into your repo (`/codebeacon:init` does it). |
| `templates/` | `codebeacon.json`, spec README, CI jobs, VS Code settings. |
| `_Specifications/` | The rules this repository's own code implements (see below). |

## The checker

```
node _Specifications/check_beacons.js            # from the repository root
node scripts/check_beacons.js --root ../my-repo  # from this plugin
```

Output: `file:line: [CHECK] message`, one per violation. Exit 0 = clean, 1 = violations, 2 = setup error.

| Check | Rule |
|-------|------|
| `FORMAT` | `// RULE ID: description` and `// TEST ID: description` (uppercase ID, colon, non-empty description); `// HOWTO [Group:] description`. A description must not start with another comment marker (legacy `// HOWTO // REGLE ...`). |
| `ORPHAN` | Every `RULE` / `TEST` ID exists as a `## ID` (or `### ID — title`) heading in a top-level Markdown file of the spec folder. |
| `UNIQUE` | An ID appears once per type; a `HOWTO` text appears once (case and spacing ignored). |
| `COVERAGE` | Every spec ID has its `RULE` beacon in source. |

Configuration, `codebeacon.json` at the repository root (every key optional):

```json
{
  "specDir": "_Specifications",
  "srcDirs": ["."],
  "extensions": [".js", ".ts", ".java", ".cs", ".php", ".py", ".html", "..."],
  "exclude": ["**/node_modules/**", "**/dist/**", "**/*.min.js"],
  "markers": ["//", "#", "--", "<!--", "/*", "*", ";"],
  "types": { "HOWTO": "free", "RULE": "id", "TEST": "id" },
  "coverageType": "RULE",
  "idPattern": "[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+"
}
```

`types` maps a beacon type to `id` (carries a rule identifier) or `free` (optional group +
description). Add your own, e.g. `"REGLE": "id"` for a French team or `"PROMPT": "free"`.
Translations of the specs go in a subfolder of `specDir` (for example `fr/`): only top-level
files define rule IDs, so the same headings can be repeated in the translation.

Notes on the defaults: a key you set replaces the default wholesale (list every exclusion you
want). `**/check_beacons.js` is excluded by default so a copy of the checker never leaks this
repository's own rule IDs into yours. `'` (Visual Basic) is not a default marker because it
would turn string literals into beacons: add it to `markers` for a VB project.

## This repository follows its own manifesto

The checker and the hook carry `// RULE CHECK_*` / `// RULE HOOK_*` beacons, the tests carry the
matching `// TEST` beacons, and the rules are written in [_Specifications/](_Specifications/)
(French: [_Specifications/fr/](_Specifications/fr/)). `npm test` runs the unit tests, then the
checker on this repository. It doubles as a worked example of a spec-bound codebase.

## Example project

[ajapsms](https://github.com/cedricddesigns/ajapsms) is the reference example: an Android SMS gateway
(Java) plus its Google Apps Script back end, both listed in `srcDirs`. It has five rule groups
in `_Specifications/` (English) with a `fr/` translation, `HOWTO` beacons next to the `RULE`s,
a local copy of the checker and the GitHub Actions workflow from `templates/`.

## Spec files

One Markdown file per rule group, one heading per rule:

```markdown
## SPEC_AUTH_03 — Re-authentication after inactivity

Users must re-authenticate after 30 minutes of inactivity. ...
```

See [templates/spec-README.md](templates/spec-README.md).

## Development

```
npm test
```

## License

MIT.
