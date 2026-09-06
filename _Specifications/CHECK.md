# CHECK — The beacon checker

> Beacon format follows the [codebeacon.org](https://codebeacon.org) manifesto.
> Code: `scripts/check_beacons.js`. Tests: `tests/check_beacons.test.js`.

---

## CHECK_SPEC_01 — A spec id is a level-2 or deeper Markdown heading

`## ID` or `### ID — title` (any text may follow the id after a space, `:`, `—`, `–` or `-`).
The id must match `idPattern` (default: uppercase words joined by underscores, at least one
underscore, e.g. `SPEC_AUTH_03`). Level-1 headings (`# ID`) are titles, not rules.

---

## CHECK_SPEC_02 — Only top-level spec files define ids

Only `*.md` files directly inside `specDir` are read. Subfolders (`fr/`, `de/`...) hold
translations and may repeat the same headings without creating duplicates.

---

## CHECK_SCAN_01 — A beacon line is a comment marker followed by a type

Regular expression: one of `markers` (default `//`, `#`, `--`, `<!--`, `/*`, `*`, `;`),
optional spaces, one of the configured `types` as a whole word, then the rest of the line
(closing `-->` or `*/` stripped). Prose that merely mentions a type (`the RULE of thumb`) and
string literals such as `'RULE X_01: ...'` are not beacons. `'` (Visual Basic) is deliberately
not a default marker for that reason: add it in `markers` for a VB project.

---

## CHECK_SCAN_02 — Only listed extensions are scanned; specDir and excludes are skipped

Files are collected under each of `srcDirs`, deduplicated, and kept only when their extension
is in `extensions`. `specDir` itself and any path matching an `exclude` glob (`**`, `*`, `?`)
are skipped. The default exclusions cover dependency, build and backup folders, minified
bundles, and `**/check_beacons.js`, so a copy of the checker in a repository never leaks the
`CHECK_*` / `HOOK_*` ids of this repository into that repository.

---

## CHECK_FORMAT_01 — Id-type beacons read `TYPE ID: description`

For every type mapped to `id` in `types` (`RULE`, `TEST` by default): the rest of the line must
start with an id matching `idPattern`, immediately followed by `:` and a non-empty description.
Rejected: missing colon, dash instead of colon, lowercase id, empty or blank description.

---

## CHECK_FORMAT_02 — Free-type beacons need a description that is not another comment

For every type mapped to `free` (`HOWTO` by default): the rest of the line must be non-empty and
must not start with a comment marker. This catches the legacy double-tag form
`HOWTO` + `//` + `REGLE ...`: one type per beacon.

---

## CHECK_ORPHAN_01 — An id-type beacon must reference a spec id

Every `RULE` / `TEST` whose id can be extracted must exist in the ids collected by
`CHECK_SPEC_01`. Free types are never checked. A malformed id-type beacon (no extractable id)
is reported by `CHECK_FORMAT_01` only.

---

## CHECK_UNIQUE_01 — One beacon per type and id

The same id may appear once per id-type: one `RULE SPEC_A_01` and one `TEST SPEC_A_01` is the
intended binding; two `RULE SPEC_A_01` is a violation listing every location.

---

## CHECK_UNIQUE_02 — Free-type beacons are unique by text

Two `HOWTO` beacons with the same text, ignoring case and runs of whitespace, are a violation:
the manifesto forbids copy/pasted beacons.

---

## CHECK_COVERAGE_01 — Every spec id has its beacon of the coverage type

For every id from the spec folder, a beacon of `coverageType` (`RULE` by default) must exist in
source. A `TEST` alone does not cover a rule.

---

## CHECK_CONFIG_01 — codebeacon.json keys replace the defaults wholesale

The config is `DEFAULT_CONFIG` overridden key by key by `codebeacon.json` at the root (or the
`--config` file). Arrays such as `exclude` or `extensions` are replaced, not merged, so a project
that sets `exclude` must list everything it wants excluded. `types` is replaced as a whole too.

---

## CHECK_CONFIG_02 — A missing spec folder or unreadable config is a setup error

Exit code 2, with a message naming the expected folder. Distinct from exit code 1 (violations)
so CI can tell a misconfiguration from a failing check.

---

## CHECK_REPORT_01 — Report format and exit codes

Each violation is printed as `file:line: [CHECK] message` (paths relative to the root, forward
slashes; `COVERAGE` lines have no location). Checks run in the order FORMAT, ORPHAN, UNIQUE,
COVERAGE. A summary line ends the report; exit 1 on violations, `OK n beacons, m spec rules —
all checks pass.` and exit 0 when clean.
