---
name: codebeacon
description: Use when placing, editing, searching or reviewing code comments of the form // HOWTO, // RULE, // TEST (code beacons, codebeacon.org manifesto), when a repository has a codebeacon.json or a _Specifications folder, when binding business rules in specs to code, or after solving a hard problem worth marking for the next maintainer or AI.
---

# Code beacons

A codebase is an ocean. Beacons are a handful of well-chosen comments that make it
searchable with nothing more than a full-text search (`grep`, Ctrl+Shift+F). Full
manifesto: [manifesto.md](manifesto.md) (French: [manifesto.fr.md](manifesto.fr.md)).

## Format

```
// HOWTO Authorization: Where the password is hashed
// RULE SPEC_AUTH_03: Users must re-authenticate after 30 min of inactivity
// TEST SPEC_AUTH_03: Verifies session expiry triggers re-authentication
```

1. Comment marker of the language (`//`, `#`, `--`, `<!--`).
2. The type: `HOWTO` (technical: where a subject is handled and can be tweaked),
   `RULE` (functional: implements a business rule), `TEST` (the test verifying that rule).
   A team may add its own types, kept obvious to a newcomer.
3. Optional grouping for `HOWTO` (`Authorization:`); mandatory rule identifier for `RULE`
   and `TEST` (`SPEC_AUTH_03:`), uppercase with underscores.
4. A one-line description with the keywords you would search for.

## The three laws

- **Searchable**: no tooling needed, ever. A beacon must read well in a raw grep result.
- **Unique**: one occurrence of a given beacon in the whole codebase. Never copy/paste a
  beacon along with code; move it or drop it in the copy.
- **Rare**: a short `// HOWTO` search result is a good map, a long one is noise. Place a
  beacon only where you would want to teleport a colleague or an AI next time: after a
  long debugging session, a tricky configuration, a subject you had to look up, a spot
  that was hard to find. Do not tag ordinary comments.

## Working in a repository with beacons

- Before touching a subject, search `// HOWTO` and the subject's keywords; search a rule
  ID to jump between `_Specifications/*.md` (or the configured spec folder) and the code.
- Preserve beacons when editing. If you move code, move its beacon with it. If you delete
  code carrying a `RULE`, delete or relocate the rule in the spec as well.
- Adding a `RULE`: write the rule under a `## <ID> — title` heading in the spec folder
  (and in the translation folder if the project keeps one), then place exactly one
  `// RULE <ID>: description` at the implementation. Add a `// TEST <ID>: ...` in the test
  that verifies it when relevant.
- Legacy formats such as `// HOWTO // REGLE ...` or `// RULE ID — description` are not
  conformant: one type per beacon, `ID:` followed by a description.
- When the project has a `codebeacon.json`, run the checker and keep it green:
  `node _Specifications/check_beacons.js` (or `/codebeacon:lint`). It checks format,
  orphan IDs, uniqueness and coverage.

## Placing a beacon after solving a hard problem

When you needed several attempts, external documentation, or a long search to get
something right, stop and place one `HOWTO` at the place you would want to land on
next time, with the keywords a future searcher would type. Say so in your final message.

## Commands

- `/codebeacon:init` — set a repository up (config, spec folder, checker copy, CI, editor).
- `/codebeacon:lint` — run the checker and report violations.
- `/codebeacon:audit` — review existing comments, propose beacons, migrate legacy formats.
