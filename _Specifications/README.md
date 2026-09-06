# Specifications — codebeacon

> Beacon format follows the [codebeacon.org](https://codebeacon.org) manifesto.
> Rule IDs: `CHECK_<GROUP>_NN` (the checker) and `HOOK_NN` (the Claude Code hook).
> Beacon types used in source: `RULE` (in `scripts/`), `TEST` (in `tests/`).
> French translation: [fr/](fr/).

This repository applies the manifesto to itself: every rule below has exactly one
`// RULE <ID>: ...` beacon in `scripts/` and one `// TEST <ID>: ...` beacon in `tests/`
on the test that verifies it. `npm test` runs the tests, then the checker on this repository
(`codebeacon.json` at the root: it scans `scripts/` and `tests/`, and overrides the default
`**/check_beacons.js` exclusion, which exists so copies of the checker dropped in other
repositories do not leak these IDs there).

| File | Group | Subject |
|------|-------|---------|
| [CHECK.md](CHECK.md) | `CHECK` | What the checker `scripts/check_beacons.js` scans, checks, and reports |
| [HOOK.md](HOOK.md) | `HOOK` | Behaviour of the PostToolUse hook `scripts/hook-post-edit.js` |

## Checking conformity

```
npm test                          # unit tests + self-check
node scripts/check_beacons.js     # self-check only
```

## Adding a rule

1. Add a `## <ID> — title` heading here (and its translation in `fr/`).
2. Place exactly one `// RULE <ID>: description` in `scripts/` and one `// TEST <ID>: description`
   on the test that covers it.
3. Run `npm test`.
