#!/usr/bin/env node
/*
 * PostToolUse hook (Edit|Write|MultiEdit): re-run the beacon checker when the project
 * opted in (a codebeacon.json at the project root). Silent when the project has no
 * codebeacon.json or when everything passes. On violations, the report goes to stderr
 * with exit code 2 so Claude sees it and fixes the beacons it just touched.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { run } = require('./check_beacons.js');

function readStdin() {
  try { return fs.readFileSync(0, 'utf8'); } catch { return ''; }
}

function findRoot(start) {
  let dir = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(dir, 'codebeacon.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

let payload = {};
try { payload = JSON.parse(readStdin() || '{}'); } catch { /* ignore malformed input */ }

const editedFile = payload.tool_input && (payload.tool_input.file_path || payload.tool_input.notebook_path);
const start = editedFile ? path.dirname(editedFile) : (process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd());
const root = findRoot(start) || (process.env.CLAUDE_PROJECT_DIR && findRoot(process.env.CLAUDE_PROJECT_DIR));
// RULE HOOK_01: the hook is silent (exit 0) unless a codebeacon.json is found above the edited file or the project dir
if (!root) process.exit(0);

const lines = [];
const code = run(root, { log: m => lines.push(m) });
// RULE HOOK_02: on violations the report goes to stderr with exit 2 so Claude sees it; setup errors stay silent
if (code === 1) {
  process.stderr.write('[codebeacon] beacon violations after your edit (see codebeacon.org manifesto):\n' + lines.join('\n') + '\n');
  process.exit(2);
}
process.exit(0);
