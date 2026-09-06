# Specifications

> Beacon format follows the [codebeacon.org](https://codebeacon.org) manifesto.
> Rule IDs: `<PREFIX>_<GROUP>_NN`. Beacon types used in source: `HOWTO`, `RULE`, `TEST`.

Each `## <PREFIX>_<GROUP>_NN — title` heading in the Markdown files of this folder is a
business rule. It has exactly one `// RULE <ID>: description` beacon in the source (and,
when relevant, a `// TEST <ID>: description` beacon in the test that verifies it), so a
full-text search for the identifier jumps from the spec to the code, and back.

| File | Group | Subject |
|------|-------|---------|
| | | |

## Checking conformity

```
node _Specifications/check_beacons.js
```

Zero dependency, Node >= 18. Configuration in `codebeacon.json` at the repository root.
It checks: beacon format, orphan IDs (beacon without spec), uniqueness (one beacon per ID,
no duplicated HOWTO text) and coverage (every spec rule has its beacon).

## Adding a rule

1. Add a `## <ID> — title` heading with the rule body in the relevant file here.
2. Place exactly one `// RULE <ID>: one-line description` in the code, at the spot where you
   would want to teleport a colleague or an AI.
3. Run the checker.
