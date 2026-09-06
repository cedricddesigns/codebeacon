const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  findSpecRules, findBeacons, checkFormat, checkOrphans, checkUniqueness, checkCoverage,
  run, DEFAULT_CONFIG,
} = require('../scripts/check_beacons.js');

// Comment markers are kept in variables so fixture lines are not picked up as beacons
// when this repository lints itself.
const C = '//';
const H = '#';
const D = '--';
const X = '<!--';

function tmpRepo() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'codebeacon-'));
}
function write(root, rel, content) {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf8');
  return p;
}
function beacon(type, rest, file = 'a.js', line = 1) {
  return { file, line, type, rest, raw: `${C} ${type} ${rest}` };
}

// ---------------------------------------------------------------- findSpecRules
// TEST CHECK_SPEC_01: spec ids come from level-2+ headings, in any of the two supported styles
test('findSpecRules picks ## ID and ### ID — description headings', () => {
  const root = tmpRepo();
  write(root, 'spec/A.md', '# LURES_AUTO\n\n## LURES_AUTO_01\nbody\n\n### LURES_AUTO_02 — desc\n\n## Rules\n## API\n');
  const rules = findSpecRules(path.join(root, 'spec'), DEFAULT_CONFIG.idPattern);
  assert.deepStrictEqual(Object.keys(rules).sort(), ['LURES_AUTO_01', 'LURES_AUTO_02']);
  assert.strictEqual(path.basename(rules.LURES_AUTO_01), 'A.md');
});

// TEST CHECK_SPEC_02: H1 headings and translation subfolders never define ids
test('findSpecRules ignores H1 and subdirectories (translations)', () => {
  const root = tmpRepo();
  write(root, 'spec/A.md', '# LURES_AUTO_01\n## LURES_AUTO_02\n');
  write(root, 'spec/fr/A.md', '## LURES_AUTO_02\n## LURES_AUTO_03\n');
  const rules = findSpecRules(path.join(root, 'spec'), DEFAULT_CONFIG.idPattern);
  assert.deepStrictEqual(Object.keys(rules), ['LURES_AUTO_02']);
});

// ---------------------------------------------------------------- findBeacons
// TEST CHECK_SCAN_01: a beacon is a comment marker followed by a known type, in any listed language
test('findBeacons finds //, #, -- and <!-- markers, keeps line numbers', () => {
  const root = tmpRepo();
  write(root, 'src/a.js', `x\n${C} HOWTO Auth: where\ny\n  const z = 1; ${C} RULE SPEC_A_01: desc\n`);
  write(root, 'src/b.py', `${H} TEST SPEC_A_01: desc\n`);
  write(root, 'src/c.sql', `${D} HOWTO Sql: desc\n`);
  write(root, 'src/d.html', `${X} HOWTO Html: desc -->\n`);
  const cfg = { ...DEFAULT_CONFIG, srcDirs: ['src'] };
  const b = findBeacons(root, cfg);
  assert.deepStrictEqual(b.map(x => [x.file, x.line, x.type]), [
    ['src/a.js', 2, 'HOWTO'], ['src/a.js', 4, 'RULE'], ['src/b.py', 1, 'TEST'], ['src/c.sql', 1, 'HOWTO'], ['src/d.html', 1, 'HOWTO'],
  ]);
  assert.strictEqual(b[0].rest, 'Auth: where');
  assert.strictEqual(b[4].rest, 'Html: desc');
});

test('findBeacons ignores prose mentioning a type, string literals and non-listed extensions', () => {
  const root = tmpRepo();
  write(root, 'src/a.js', `${C} The RULE of thumb\n${C} see HOWTO below\nconst RULE = 1;\nconst s = 'RULE SPEC_A_01: in a string';\n`);
  write(root, 'src/a.md', `${C} RULE SPEC_A_01: in markdown\n`);
  const cfg = { ...DEFAULT_CONFIG, srcDirs: ['src'] };
  assert.deepStrictEqual(findBeacons(root, cfg), []);
});

// TEST CHECK_SCAN_02: specDir, exclude globs and the checker's own copies are skipped
test('findBeacons honours exclude globs, skips specDir and check_beacons.js copies by default', () => {
  const root = tmpRepo();
  write(root, 'node_modules/x/a.js', `${C} RULE SPEC_A_01: d\n`);
  write(root, 'lib/vendor.js', `${C} RULE SPEC_A_02: d\n`);
  write(root, 'js/app.js', `${C} RULE SPEC_A_03: d\n`);
  write(root, 'js/ok.js', `${C} RULE SPEC_A_04: d\n`);
  write(root, '_Specifications/check_beacons.js', `${C} RULE SPEC_A_05: d\n`);
  write(root, 'tools/check_beacons.js', `${C} RULE SPEC_A_06: d\n`);
  const cfg = { ...DEFAULT_CONFIG, srcDirs: ['.'], exclude: [...DEFAULT_CONFIG.exclude, 'lib/**', '**/app.js'] };
  const b = findBeacons(root, cfg);
  assert.deepStrictEqual(b.map(x => x.file), ['js/ok.js']);
});

// ---------------------------------------------------------------- checkFormat
// TEST CHECK_FORMAT_01: id types need "ID: description", free types an optional group and a description
test('checkFormat accepts valid RULE, TEST and HOWTO (with or without group)', () => {
  const errs = checkFormat([
    beacon('RULE', 'SPEC_A_01: desc'),
    beacon('TEST', 'SPEC_A_01: verifies'),
    beacon('HOWTO', 'Auth: where the password is hashed'),
    beacon('HOWTO', 'where the password is hashed'),
  ], DEFAULT_CONFIG);
  assert.deepStrictEqual(errs, []);
});

test('checkFormat rejects RULE without colon, empty description, lowercase id', () => {
  const errs = checkFormat([
    beacon('RULE', 'SPEC_A_01'),
    beacon('RULE', 'SPEC_A_01:   '),
    beacon('RULE', 'spec_a_01: desc'),
    beacon('RULE', 'SPEC_A_01 — desc'),
  ], DEFAULT_CONFIG);
  assert.strictEqual(errs.length, 4);
  assert.ok(errs.every(e => e.includes('[FORMAT]')));
});

// TEST CHECK_FORMAT_02: a description must not start with a comment marker (legacy double-tag format)
test('checkFormat rejects empty HOWTO and legacy double-tag format', () => {
  const errs = checkFormat([
    beacon('HOWTO', ''),
    beacon('HOWTO', `${C} REGLE something`),
  ], DEFAULT_CONFIG);
  assert.strictEqual(errs.length, 2);
});

// ---------------------------------------------------------------- checkOrphans
// TEST CHECK_ORPHAN_01: an id-type beacon must reference a spec id; free types are not checked
test('checkOrphans flags ids missing from spec, ignores HOWTO', () => {
  const rules = { SPEC_A_01: 'A.md' };
  const errs = checkOrphans([
    beacon('RULE', 'SPEC_A_01: ok'),
    beacon('TEST', 'SPEC_A_99: nope'),
    beacon('HOWTO', 'SPEC_A_99: not an id'),
    beacon('RULE', ''),
  ], rules, DEFAULT_CONFIG);
  assert.strictEqual(errs.length, 1);
  assert.ok(errs[0].includes('[ORPHAN]') && errs[0].includes('SPEC_A_99'));
});

// ---------------------------------------------------------------- checkUniqueness
// TEST CHECK_UNIQUE_01: one beacon per (type, id); RULE and TEST may share an id
test('checkUniqueness flags same id twice for same type, allows RULE + TEST same id', () => {
  const errs = checkUniqueness([
    beacon('RULE', 'SPEC_A_01: a', 'a.js', 1),
    beacon('TEST', 'SPEC_A_01: t', 'a.test.js', 1),
    beacon('RULE', 'SPEC_A_02: b', 'b.js', 1),
    beacon('RULE', 'SPEC_A_02: c', 'c.js', 7),
  ], DEFAULT_CONFIG);
  assert.strictEqual(errs.length, 1);
  assert.ok(errs[0].includes('[UNIQUE]') && errs[0].includes('SPEC_A_02') && errs[0].includes('c.js:7'));
});

// TEST CHECK_UNIQUE_02: free-type beacons are unique by normalised text
test('checkUniqueness flags identical HOWTO text (case/space-insensitive)', () => {
  const errs = checkUniqueness([
    beacon('HOWTO', 'Update kontra ======', 'index.html', 1),
    beacon('HOWTO', 'update  kontra ======', 'index.php', 1),
    beacon('HOWTO', 'Render kontra', 'index.html', 2),
  ], DEFAULT_CONFIG);
  assert.strictEqual(errs.length, 1);
  assert.ok(errs[0].includes('index.php:1'));
});

// ---------------------------------------------------------------- checkCoverage
// TEST CHECK_COVERAGE_01: every spec id needs a beacon of the coverage type (RULE), TEST does not count
test('checkCoverage flags spec ids without a RULE beacon, a TEST alone does not count', () => {
  const rules = { SPEC_A_01: 'A.md', SPEC_A_02: 'A.md' };
  const errs = checkCoverage([
    beacon('RULE', 'SPEC_A_01: a'),
    beacon('TEST', 'SPEC_A_02: t'),
  ], rules, DEFAULT_CONFIG);
  assert.strictEqual(errs.length, 1);
  assert.ok(errs[0].includes('[COVERAGE]') && errs[0].includes('SPEC_A_02'));
});

// ---------------------------------------------------------------- run (integration)
// TEST CHECK_CONFIG_01: codebeacon.json keys replace the defaults wholesale; exit 0 when clean
test('run returns 0 on a clean repo using codebeacon.json', () => {
  const root = tmpRepo();
  write(root, 'codebeacon.json', JSON.stringify({ specDir: 'spec', srcDirs: ['src'] }));
  write(root, 'spec/A.md', '## SPEC_A_01\n');
  write(root, 'src/a.js', `${C} RULE SPEC_A_01: desc\n${C} HOWTO Auth: x\n`);
  const out = [];
  const code = run(root, { log: m => out.push(m) });
  assert.strictEqual(code, 0);
  assert.ok(out.join('\n').includes('2 beacon'));
});

// TEST CHECK_REPORT_01: violations are reported as file:line: [CHECK] message, exit 1
test('run returns 1 and prints file:line violations', () => {
  const root = tmpRepo();
  write(root, 'codebeacon.json', JSON.stringify({ specDir: 'spec', srcDirs: ['src'] }));
  write(root, 'spec/A.md', '## SPEC_A_01\n## SPEC_A_02\n');
  write(root, 'src/a.js', `${C} RULE SPEC_A_01\n`);
  const out = [];
  const code = run(root, { log: m => out.push(m) });
  assert.strictEqual(code, 1);
  const text = out.join('\n');
  assert.ok(text.includes('src/a.js:1: [FORMAT]'));
  assert.ok(text.includes('[COVERAGE] SPEC_A_02'));
});

// TEST CHECK_CONFIG_02: a missing spec folder is a setup error, exit 2
test('run without codebeacon.json uses defaults and errors when specDir is missing', () => {
  const root = tmpRepo();
  write(root, 'src/a.js', `${C} HOWTO x: y\n`);
  const out = [];
  const code = run(root, { log: m => out.push(m) });
  assert.strictEqual(code, 2);
  assert.ok(out.join('\n').includes('_Specifications'));
});
