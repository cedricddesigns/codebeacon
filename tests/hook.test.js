const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const HOOK = path.join(__dirname, '..', 'scripts', 'hook-post-edit.js');
const C = '//';

function tmpRepo() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'codebeacon-hook-'));
}
function write(root, rel, content) {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf8');
  return p;
}
function runHook(payload, env = {}) {
  return spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: '', ...env },
  });
}

// TEST HOOK_01: without codebeacon.json the hook exits 0 and prints nothing
test('hook is silent when no codebeacon.json is found', () => {
  const root = tmpRepo();
  const file = write(root, 'src/a.js', `${C} RULE NOPE_01: orphan but unconfigured\n`);
  const r = runHook({ tool_name: 'Edit', tool_input: { file_path: file } });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stderr, '');
});

test('hook exits 0 on a clean configured project', () => {
  const root = tmpRepo();
  write(root, 'codebeacon.json', JSON.stringify({ specDir: 'spec', srcDirs: ['src'] }));
  write(root, 'spec/A.md', '## SPEC_A_01\n');
  const file = write(root, 'src/a.js', `${C} RULE SPEC_A_01: desc\n`);
  const r = runHook({ tool_name: 'Write', tool_input: { file_path: file } });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stderr, '');
});

// TEST HOOK_02: violations are reported on stderr with exit 2
test('hook exits 2 and reports violations on stderr', () => {
  const root = tmpRepo();
  write(root, 'codebeacon.json', JSON.stringify({ specDir: 'spec', srcDirs: ['src'] }));
  write(root, 'spec/A.md', '## SPEC_A_01\n');
  const file = write(root, 'src/a.js', `${C} RULE SPEC_A_99: orphan\n`);
  const r = runHook({ tool_name: 'Edit', tool_input: { file_path: file } });
  assert.strictEqual(r.status, 2);
  assert.ok(r.stderr.includes('[ORPHAN] RULE SPEC_A_99'));
  assert.ok(r.stderr.includes('[COVERAGE] SPEC_A_01'));
});

test('hook falls back to CLAUDE_PROJECT_DIR when the payload has no file path', () => {
  const root = tmpRepo();
  write(root, 'codebeacon.json', JSON.stringify({ specDir: 'spec', srcDirs: ['src'] }));
  write(root, 'spec/A.md', '## SPEC_A_01\n');
  write(root, 'src/a.js', '');
  const r = runHook({ tool_name: 'Edit', tool_input: {} }, { CLAUDE_PROJECT_DIR: root });
  assert.strictEqual(r.status, 2);
  assert.ok(r.stderr.includes('[COVERAGE] SPEC_A_01'));
});
