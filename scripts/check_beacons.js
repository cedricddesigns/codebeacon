#!/usr/bin/env node
/*
 * check_beacons.js — Code beacon conformity checker (codebeacon.org manifesto).
 *
 * Zero dependency, Node >= 18. Copy it into your repo: tooling must never be
 * essential to use beacons, but CI can enforce them.
 *
 * Checks (rules CHECK_* in _Specifications/CHECK.md of the codebeacon repository):
 *   FORMAT   — id types: "TYPE ID: description"; free types: "TYPE [Group:] description"
 *   ORPHAN   — every RULE/TEST id must exist as a "## ID" heading in the spec dir
 *   UNIQUE   — a given beacon appears once (id per type; full text for HOWTO)
 *   COVERAGE — every spec id has exactly one RULE beacon in source
 *
 * Usage:
 *   node check_beacons.js [--root DIR] [--config FILE]
 *
 * Config: codebeacon.json at the root (all keys optional, see DEFAULT_CONFIG).
 * Output: "file:line: [CHECK] message". Exit 0 = clean, 1 = violations, 2 = setup error.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_CONFIG = {
  specDir: '_Specifications',
  srcDirs: ['.'],
  extensions: ['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.vue', '.svelte', '.html', '.php', '.css', '.scss',
    '.java', '.kt', '.cs', '.py', '.rb', '.go', '.rs', '.c', '.cpp', '.h', '.hpp', '.swift', '.m',
    '.sql', '.sh', '.ps1', '.bat', '.razor', '.xaml', '.xml', '.yml', '.yaml', '.tf', '.lua', '.dart'],
  exclude: ['**/node_modules/**', '**/.git/**', '**/dist/**', '**/build/**', '**/bin/**', '**/obj/**',
    '**/vendor/**', '**/bak/**', '**/bak_copy/**', '**/*.min.js', '**/check_beacons.js'],
  // "'" (VB) is not a default marker: it would turn string literals into beacons. Add it per project.
  markers: ['//', '#', '--', '<!--', '/*', '*', ';'],
  // "id" types carry a business rule identifier, "free" types carry an optional group + description
  types: { HOWTO: 'free', RULE: 'id', TEST: 'id' },
  coverageType: 'RULE',
  idPattern: '[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+',
};

// ---------------------------------------------------------------------------- helpers

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        i++;
        if (glob[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*';
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else re += escapeRe(c);
  }
  return new RegExp('^' + re + '$');
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function walk(dir, out) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.isFile()) out.push(full);
  }
  return out;
}

function beaconRegExp(config) {
  const markers = config.markers.map(escapeRe).join('|');
  const types = Object.keys(config.types).map(escapeRe).join('|');
  return new RegExp('(?:' + markers + ')\\s*(' + types + ')\\b[ \\t]*(.*)$');
}

function extractId(rest, config) {
  const m = new RegExp('^(' + config.idPattern + ')(?=[:\\s]|$)').exec(rest.trim());
  return m ? m[1] : null;
}

function loc(b) {
  return b.file + ':' + b.line;
}

// ---------------------------------------------------------------------------- scanning

/** {id: specFilePath} for every "##+ ID" heading in top-level *.md files of specDir. */
function findSpecRules(specDir, idPattern) {
  const rules = {};
  // RULE CHECK_SPEC_01: a spec id is a level-2+ Markdown heading "## ID" or "### ID — title"
  const heading = new RegExp('^#{2,}\\s+(' + idPattern + ')(?=[\\s:—–-]|$)');
  let files;
  // RULE CHECK_SPEC_02: only top-level *.md files of specDir define ids; subfolders hold translations
  try { files = fs.readdirSync(specDir).filter(f => f.toLowerCase().endsWith('.md')).sort(); } catch { return rules; }
  for (const f of files) {
    const full = path.join(specDir, f);
    if (!fs.statSync(full).isFile()) continue;
    for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
      const m = heading.exec(line);
      if (m) rules[m[1]] = full;
    }
  }
  return rules;
}

/** [{file, line, type, rest, raw}] for every beacon line under config.srcDirs (relative to root). */
function findBeacons(root, config) {
  // RULE CHECK_SCAN_01: a beacon line is a comment marker, optional spaces, a configured type, then the rest
  const re = beaconRegExp(config);
  const excludes = config.exclude.map(globToRegExp);
  const specRel = toPosix(path.relative(root, path.resolve(root, config.specDir)));
  const exts = new Set(config.extensions.map(e => e.toLowerCase()));
  const seen = new Set();
  const beacons = [];
  for (const src of config.srcDirs) {
    for (const full of walk(path.resolve(root, src), []).sort()) {
      const rel = toPosix(path.relative(root, full));
      if (seen.has(rel)) continue;
      seen.add(rel);
      if (!exts.has(path.extname(rel).toLowerCase())) continue;
      // RULE CHECK_SCAN_02: only listed extensions are scanned; specDir and exclude globs are skipped
      if (rel === specRel || rel.startsWith(specRel + '/')) continue;
      if (excludes.some(x => x.test(rel))) continue;
      let text;
      try { text = fs.readFileSync(full, 'utf8'); } catch { continue; }
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const m = re.exec(lines[i]);
        if (!m) continue;
        let rest = m[2].replace(/(-->|\*\/)\s*$/, '').trim();
        beacons.push({ file: rel, line: i + 1, type: m[1], rest, raw: lines[i].trim() });
      }
    }
  }
  return beacons;
}

// ---------------------------------------------------------------------------- checks

function checkFormat(beacons, config) {
  const errors = [];
  const markers = config.markers.map(escapeRe).join('|');
  const startsWithMarker = new RegExp('^(?:' + markers + ')');
  const idForm = new RegExp('^' + config.idPattern + ':\\s*\\S');
  for (const b of beacons) {
    const kind = config.types[b.type];
    let ok;
    // RULE CHECK_FORMAT_01: id types read "TYPE ID: description" with an uppercase id and a non-empty description
    if (kind === 'id') ok = idForm.test(b.rest);
    // RULE CHECK_FORMAT_02: free types need a description that does not start with another comment marker
    else ok = b.rest.length > 0 && !startsWithMarker.test(b.rest);
    if (!ok) {
      const expected = kind === 'id' ? `// ${b.type} ID: description` : `// ${b.type} [Group:] description`;
      errors.push(`${loc(b)}: [FORMAT] expected "${expected}" — got: ${b.raw}`);
    }
  }
  return errors;
}

function checkOrphans(beacons, specRules, config) {
  const errors = [];
  for (const b of beacons) {
    if (config.types[b.type] !== 'id') continue;
    const id = extractId(b.rest, config);
    // RULE CHECK_ORPHAN_01: an id-type beacon must reference an id defined in the spec folder
    if (id && !(id in specRules)) errors.push(`${loc(b)}: [ORPHAN] ${b.type} ${id} is not defined in any spec file`);
  }
  return errors;
}

function checkUniqueness(beacons, config) {
  const groups = new Map();
  for (const b of beacons) {
    let key;
    if (config.types[b.type] === 'id') {
      const id = extractId(b.rest, config);
      if (!id) continue;
      // RULE CHECK_UNIQUE_01: one beacon per (type, id); a RULE and a TEST may share an id
      key = b.type + ' ' + id;
    } else {
      // RULE CHECK_UNIQUE_02: free-type beacons are unique by text, ignoring case and spacing
      key = b.type + ' ' + b.rest.toLowerCase().replace(/\s+/g, ' ');
    }
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(b);
  }
  const errors = [];
  for (const [key, list] of groups) {
    if (list.length > 1) {
      const label = config.types[list[0].type] === 'id' ? key : `${list[0].type} "${list[0].rest}"`;
      errors.push(`${loc(list[0])}: [UNIQUE] ${label} appears ${list.length} times: ${list.map(loc).join(', ')}`);
    }
  }
  return errors;
}

function checkCoverage(beacons, specRules, config) {
  const covered = new Set();
  for (const b of beacons) {
    if (b.type !== config.coverageType) continue;
    const id = extractId(b.rest, config);
    if (id) covered.add(id);
  }
  const errors = [];
  // RULE CHECK_COVERAGE_01: every spec id needs a beacon of coverageType (RULE by default); TEST does not count
  for (const id of Object.keys(specRules).sort()) {
    if (!covered.has(id)) {
      errors.push(`[COVERAGE] ${id} defined in ${path.basename(specRules[id])} has no ${config.coverageType} beacon in source`);
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------- driver

function loadConfig(root, configFile) {
  const file = configFile ? path.resolve(root, configFile) : path.join(root, 'codebeacon.json');
  let user = {};
  if (fs.existsSync(file)) user = JSON.parse(fs.readFileSync(file, 'utf8'));
  // RULE CHECK_CONFIG_01: each codebeacon.json key replaces the default wholesale (arrays are not merged)
  return { ...DEFAULT_CONFIG, ...user, types: { ...(user.types || DEFAULT_CONFIG.types) } };
}

function run(root, opts = {}) {
  const log = opts.log || console.log;
  root = path.resolve(root || process.cwd());
  let config;
  try { config = loadConfig(root, opts.configFile); } catch (e) { log(`ERROR: cannot read config: ${e.message}`); return 2; }
  const specDir = path.resolve(root, config.specDir);
  // RULE CHECK_CONFIG_02: a missing spec folder or unreadable config is a setup error, exit code 2
  if (!fs.existsSync(specDir)) {
    log(`ERROR: spec directory not found: ${config.specDir} (create it, or set "specDir" in codebeacon.json)`);
    return 2;
  }
  const specRules = findSpecRules(specDir, config.idPattern);
  const beacons = findBeacons(root, config);
  const errors = [
    ...checkFormat(beacons, config),
    ...checkOrphans(beacons, specRules, config),
    ...checkUniqueness(beacons, config),
    ...checkCoverage(beacons, specRules, config),
  ];
  // RULE CHECK_REPORT_01: one "file:line: [CHECK] message" per violation, exit 1; "OK ..." and exit 0 when clean
  for (const e of errors) log(e);
  const ruleCount = Object.keys(specRules).length;
  if (errors.length) {
    log(`\n${errors.length} beacon violation(s) found (${beacons.length} beacons, ${ruleCount} spec rules).`);
    return 1;
  }
  log(`OK ${beacons.length} beacons, ${ruleCount} spec rules — all checks pass.`);
  return 0;
}

function main(argv) {
  let root = process.cwd();
  let configFile;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root') root = argv[++i];
    else if (argv[i] === '--config') configFile = argv[++i];
    else if (argv[i] === '-h' || argv[i] === '--help') {
      console.log('Usage: node check_beacons.js [--root DIR] [--config codebeacon.json]');
      return 0;
    }
  }
  return run(root, { configFile });
}

module.exports = { DEFAULT_CONFIG, findSpecRules, findBeacons, checkFormat, checkOrphans, checkUniqueness, checkCoverage, run, loadConfig };

if (require.main === module) process.exit(main(process.argv.slice(2)));
