#!/usr/bin/env node
'use strict';

/**
 * merge-hooks.js — Merge hooks/hooks.json into ~/.claude/settings.json.
 *
 * Merging is **declarative**: after a run, the harness-owned part of
 * settings.json equals exactly what was merged. Any harness hook that is not in
 * the merged set is removed — including ids retired from hooks.json and legacy
 * id-less groups written by older installers. Groups the user added themselves
 * (no harness id, no harness script path) are preserved.
 *
 * Usage:
 *   node scripts/install/merge-hooks.js               Merge (writes settings.json)
 *   node scripts/install/merge-hooks.js --if-installed  Merge only when harness hooks are
 *                                                       already there; exit 3 when they are not
 *   node scripts/install/merge-hooks.js --dry-run     Print plan, do not write
 *   node scripts/install/merge-hooks.js --uninstall   Remove all harness-owned hooks
 *   node scripts/install/merge-hooks.js --hooks <path>  Use alternate hooks.json
 *   node scripts/install/merge-hooks.js --settings <path>  Use alternate settings.json
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const HARNESS_ID_PREFIXES = ['pre:', 'post:', 'session:', 'stop:', 'subagent:'];

/**
 * 설치가 심는 프로파일. `hook-flags.js` 의 코드 기본값과 같은 값이어야 한다 —
 * 두 곳이 어긋나면 "설치본은 minimal 인데 런타임은 다른 것" 이 된다.
 */
const DEFAULT_HOOK_PROFILE = 'minimal';
const VALID_HOOK_PROFILES = ['minimal', 'standard', 'strict'];

/**
 * Ownership is decided by the script a group actually invokes, never by its id.
 * An id prefix like `pre:` is a harness convention, not a fact — a third-party
 * hook may use the same shape, and deleting it would silently disable it.
 *
 * A group is harness-owned when its command references `scripts/hooks/<name>`
 * where <name> is a real file in this repo's scripts/hooks. Inline bootstrappers
 * spell that path as a literal or via path.join('scripts','hooks',…), so the
 * separator is matched loosely — but the basename must be one we ship, which is
 * what keeps a vendor's own /vendor/scripts/hooks/security.js from matching.
 */
const SCRIPTS_HOOKS_PREFIX = /scripts["'\s,\\/]+hooks["'\s,\\/]+/;

/**
 * Launchers of hooks we no longer ship. settings.json written by an older install
 * can still call them, and those groups must be recognised to be swept.
 */
const RETIRED_LAUNCHERS = ['plugin-hook-bootstrap.js', 'run-with-flags.js'];

/**
 * Every harness hook is launched through one of our own files, and each name here
 * is harness-specific rather than a generic convention. Requiring one of them *in
 * addition to* a shipped basename is what separates our
 * `scripts/hooks/subagent-budget.js` from a vendor's identically-named file.
 *
 * `CLAUDE_PLUGIN_ROOT` deliberately does NOT appear: every plugin reads that env
 * var, so any plugin shipping a file whose basename matches one of ours (a
 * `session-end.js`, say) would have been claimed — and deleted — as ours.
 *
 * Today's hooks look for the harness root under `_harness`, a directory name only
 * this harness uses, so that is the fingerprint. The retired launchers cover older
 * installs. The "every shipped group is recognised" test tells you if a new hook
 * launches some other way.
 *
 * Hard limit, accepted: a command string can always be imitated. A plugin that
 * shipped its own `scripts/hooks/subagent-budget.js` would be read as ours. Static
 * text is all settings.json gives us — harness hooks resolve their root at
 * runtime, so there is no absolute path to compare. These names are coined here
 * rather than generic, which is as far as the signal goes; the timestamped backup
 * and the `--dry-run` sweep list are what make a wrong call recoverable.
 */
const HARNESS_LAUNCHER_MARKERS = ["'_harness'", ...RETIRED_LAUNCHERS];

let harnessScriptNamesCache = null;

function harnessScriptNames() {
  if (harnessScriptNamesCache) return harnessScriptNamesCache;
  const dir = path.resolve(__dirname, '..', 'hooks');
  // A repo-local read that fails is not a normal condition. Treating it as "no
  // scripts" would silently make every legacy group unrecognizable, so the merge
  // would append duplicates instead of replacing them. Fail loudly instead.
  const names = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  harnessScriptNamesCache = new Set([...names, ...RETIRED_LAUNCHERS]);
  return harnessScriptNamesCache;
}

/** settings.json ships string commands; tolerate array form defensively. */
function commandText(command) {
  if (typeof command === 'string') return command;
  if (Array.isArray(command)) return command.filter(c => typeof c === 'string').join(' ');
  return '';
}

/** Does this command invoke a script this repo ships, through our launcher? */
function referencesHarnessScript(command) {
  const text = commandText(command);
  if (!text) return false;
  if (!HARNESS_LAUNCHER_MARKERS.some(marker => text.includes(marker))) return false;

  const names = harnessScriptNames();
  if (names.size === 0) return false;

  let rest = text;
  for (;;) {
    const match = SCRIPTS_HOOKS_PREFIX.exec(rest);
    if (!match) return false;
    const after = rest.slice(match.index + match[0].length);
    // Next token is the script name: stop at the first quote/space/comma/slash.
    const name = (after.match(/^[A-Za-z0-9._-]+/) || [''])[0];
    if (names.has(name)) return true;
    rest = after;
  }
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const flags = { dryRun: false, uninstall: false, ifInstalled: false, hooksPath: null, settingsPath: null };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--dry-run') flags.dryRun = true;
    else if (a === '--uninstall') flags.uninstall = true;
    else if (a === '--if-installed') flags.ifInstalled = true;
    else if (a === '--hooks') flags.hooksPath = args[++i];
    else if (a === '--settings') flags.settingsPath = args[++i];
    else if (a === '-h' || a === '--help') flags.help = true;
    else throw new Error(`Unknown flag: ${a}`);
  }
  return flags;
}

function defaultClaudeHome() {
  return process.env.CLAUDE_HOME || path.join(os.homedir(), '.claude');
}

function readJson(file) {
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, 'utf8');
  if (!raw.trim()) return null;
  return JSON.parse(raw);
}

function writeJson(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

function backupSettings(file) {
  if (!fs.existsSync(file)) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = `${file}.bak.${stamp}`;
  fs.copyFileSync(file, dest);
  return dest;
}

/**
 * Harness ids follow this shape by convention. Used for reporting only — never
 * for deciding ownership, since a third-party hook may use the same shape.
 */
function looksLikeHarnessId(id) {
  if (typeof id !== 'string' || !id) return false;
  return HARNESS_ID_PREFIXES.some(p => id.startsWith(p));
}

function collectHarnessIds(hooksDoc) {
  const ids = new Set();
  for (const event of Object.keys(hooksDoc.hooks || {})) {
    for (const group of hooksDoc.hooks[event]) {
      if (group && typeof group.id === 'string') ids.add(group.id);
    }
  }
  return ids;
}

/** id-less group that still invokes a harness script — written by older installers. */
function isLegacyHarnessGroup(group) {
  if (!group || typeof group !== 'object') return false;
  if (typeof group.id === 'string' && group.id) return false;
  return (Array.isArray(group.hooks) ? group.hooks : []).some(h => h && referencesHarnessScript(h.command));
}

/**
 * The only reliable ownership signal: the group runs a script this repo ships,
 * through our launcher. Covers retired ids and legacy id-less groups alike, and
 * never claims a third-party hook that merely uses a `pre:`-shaped id.
 */
function runsHarnessScript(group) {
  if (!group || typeof group !== 'object') return false;
  return (Array.isArray(group.hooks) ? group.hooks : []).some(h => h && referencesHarnessScript(h.command));
}

/**
 * A group that runs our script AND something else. Replacing it loses the other
 * command; splitting it would leave two groups with the same id, which the merge
 * key forbids. So we keep the group whole (ours wins) and report it — the harness
 * documents that settings.json hooks are edited through this script, not by hand.
 */
function hasForeignCommandAlongsideOurs(group) {
  if (!runsHarnessScript(group)) return false;
  return (Array.isArray(group.hooks) ? group.hooks : []).some(h => {
    if (!h) return false;
    // Non-command entries (type: 'http', 'prompt', …) are never ours, so their
    // presence alongside our command still means the group is mixed.
    if (!('command' in h)) return true;
    const text = commandText(h.command).trim();
    return text.length > 0 && !referencesHarnessScript(h.command);
  });
}

/**
 * Ownership *for an event we are merging into*. Here an id match also counts:
 * the id is the merge key, so a foreign group holding one of our ids cannot
 * coexist with ours regardless of what it runs. planMerge reports those
 * separately (summary.overwrittenUserGroups) so the replacement is never silent.
 *
 * Everywhere else — events we are not merging into, and --uninstall — use
 * runsHarnessScript() alone: there is no key collision to resolve, so a foreign
 * group that borrowed our id must survive.
 */
function isHarnessGroup(group, ownedIds) {
  if (!group || typeof group !== 'object') return false;
  if (typeof group.id === 'string' && ownedIds.has(group.id)) return true;
  return runsHarnessScript(group);
}

function mergeEvent(existingGroups, harnessGroups, ownedIds) {
  // Drop every harness-owned group; the merged set below is the new truth.
  const kept = (existingGroups || []).filter(group => !isHarnessGroup(group, ownedIds));
  // Append harness groups in their declared order. Diff plan uses this too.
  return [...kept, ...harnessGroups];
}

function uninstallEvent(existingGroups) {
  return (existingGroups || []).filter(group => !runsHarnessScript(group));
}

function loadHooksDoc(hooksPath) {
  const doc = readJson(hooksPath);
  if (!doc || !doc.hooks) throw new Error(`hooks.json missing or invalid: ${hooksPath}`);
  return doc;
}

const NOT_INSTALLED_EXIT_CODE = 3;

const hasHarnessHooks = settings => Object.values(settings.hooks || {}).some(groups => (groups || []).some(runsHarnessScript));

/** Claude Code drops `id` and `description` when it rewrites the file, so they never count as a change. */
const withoutLabels = settings => JSON.stringify(settings, (key, value) => (key === 'id' || key === 'description' ? undefined : value));

function describeGroup(group) {
  if (group && typeof group.id === 'string' && group.id) return group.id;
  const matcher = group && group.matcher ? group.matcher : '*';
  return `(legacy id-less, matcher ${matcher})`;
}

function planMerge(settings, hooksDoc) {
  const next = JSON.parse(JSON.stringify(settings || {}));
  next.hooks = next.hooks || {};

  const summary = { added: [], replaced: [], swept: [], overwrittenUserGroups: [], mixedGroups: [], preservedUserIds: [] };

  for (const event of Object.keys(hooksDoc.hooks)) {
    const existing = next.hooks[event] || [];
    const existingIds = new Set(existing.filter(g => g && g.id).map(g => g.id));

    // Ids collide per event, not globally: hooks live under an event key, so a
    // foreign PreToolUse group named `subagent:budget` never contends with our
    // SubagentStart group of that name.
    const eventIds = new Set(hooksDoc.hooks[event].filter(g => g && typeof g.id === 'string').map(g => g.id));

    // A group that claims one of our ids but runs someone else's script is a
    // collision, not our hook. The id is the merge key so it cannot survive
    // alongside ours — but it must not disappear silently. Report it; the
    // timestamped settings.json backup is the way back.
    for (const group of existing) {
      if (!group || typeof group.id !== 'string' || !eventIds.has(group.id)) continue;
      if (runsHarnessScript(group)) {
        if (hasForeignCommandAlongsideOurs(group)) summary.mixedGroups.push(`${event}:${group.id}`);
        continue;
      }
      summary.overwrittenUserGroups.push(`${event}:${group.id}`);
    }

    for (const group of hooksDoc.hooks[event]) {
      if (!group || typeof group.id !== 'string') continue;
      if (existingIds.has(group.id)) summary.replaced.push(group.id);
      else summary.added.push(group.id);
    }

    for (const group of existing) {
      if (!isHarnessGroup(group, eventIds)) {
        if (group && typeof group.id === 'string' && group.id) summary.preservedUserIds.push(group.id);
        continue;
      }
      if (!(group && typeof group.id === 'string' && eventIds.has(group.id))) {
        summary.swept.push(`${event}:${describeGroup(group)}`);
        if (hasForeignCommandAlongsideOurs(group)) summary.mixedGroups.push(`${event}:${describeGroup(group)}`);
      }
    }

    next.hooks[event] = mergeEvent(existing, hooksDoc.hooks[event], eventIds);
  }

  // Events not present in the merged doc can still hold retired harness groups.
  for (const event of Object.keys(next.hooks)) {
    if (hooksDoc.hooks[event]) continue;
    const existing = next.hooks[event] || [];
    for (const group of existing) {
      if (runsHarnessScript(group)) {
        summary.swept.push(`${event}:${describeGroup(group)}`);
        if (hasForeignCommandAlongsideOurs(group)) summary.mixedGroups.push(`${event}:${describeGroup(group)}`);
      }
    }
    const filtered = uninstallEvent(existing);
    if (filtered.length === 0) delete next.hooks[event];
    else next.hooks[event] = filtered;
  }

  return { next, summary };
}

function planUninstall(settings) {
  // No id set needed: ownership here is decided purely by the script a group runs,
  // so a foreign hook that borrowed a harness id is left alone.
  const next = JSON.parse(JSON.stringify(settings || {}));
  next.hooks = next.hooks || {};

  const summary = { removed: [], mixedGroups: [], preservedUserIds: [] };

  for (const event of Object.keys(next.hooks)) {
    const existing = next.hooks[event] || [];
    for (const group of existing) {
      if (runsHarnessScript(group)) {
        summary.removed.push(`${event}:${describeGroup(group)}`);
        if (hasForeignCommandAlongsideOurs(group)) summary.mixedGroups.push(`${event}:${describeGroup(group)}`);
      } else if (group && typeof group.id === 'string' && group.id) {
        summary.preservedUserIds.push(group.id);
      }
    }
    const filtered = uninstallEvent(existing);
    if (filtered.length === 0) delete next.hooks[event];
    else next.hooks[event] = filtered;
  }

  if (Object.keys(next.hooks).length === 0) delete next.hooks;
  return { next, summary };
}

function printPlan(label, summary) {
  console.log(`\n[${label}]`);
  for (const k of Object.keys(summary)) {
    const list = summary[k];
    if (!list.length) continue;
    console.log(`  ${k} (${list.length}):`);
    list.forEach(id => console.log(`    - ${id}`));
  }
}

/**
 * 설치는 프로파일을 **명시한다.** 코드 기본값도 minimal 이지만 암묵적 기본값은
 * 사용자가 볼 수도 바꿀 수도 없다 — settings.json 에 적혀 있어야 편집 대상이 된다.
 *
 * 이미 값이 있으면 건드리지 않는다: `standard`/`strict` 는 사용자의 결정이다.
 * 값이 유효하지 않으면 고치지 않고 알린다 — 남의 데이터를 조용히 덮어쓰는 것보다
 * 런타임이 minimal 로 떨어진다는 사실을 알리는 편이 낫다.
 *
 * @param {object} next 쓰기 직전의 settings 객체 (제자리 수정)
 * @returns {string|null} 보고할 한 줄, 없으면 null
 */
function applyDefaultHookProfile(next) {
  const current = next.env && next.env.HARNESS_HOOK_PROFILE;
  if (typeof current === 'string' && current.trim()) {
    const normalized = current.trim().toLowerCase();
    if (VALID_HOOK_PROFILES.includes(normalized)) return null;
    return `HARNESS_HOOK_PROFILE="${current}" 은 유효하지 않습니다 — 런타임은 ${DEFAULT_HOOK_PROFILE} 로 떨어집니다 (${VALID_HOOK_PROFILES.join('|')})`;
  }
  next.env = next.env || {};
  next.env.HARNESS_HOOK_PROFILE = DEFAULT_HOOK_PROFILE;
  return `env.HARNESS_HOOK_PROFILE="${DEFAULT_HOOK_PROFILE}" 기록 (없어서 설치 기본값)`;
}

/**
 * 우리가 심은 기본값만 걷는다. `standard`/`strict` 로 올려둔 값은 사용자 의도이므로
 * 훅을 지워도 남긴다 — 나중에 다시 설치할 때 그 선택이 살아 있어야 한다.
 *
 * @param {object} next
 * @returns {string|null}
 */
function removeDefaultHookProfile(next) {
  if (!next.env || next.env.HARNESS_HOOK_PROFILE !== DEFAULT_HOOK_PROFILE) return null;
  delete next.env.HARNESS_HOOK_PROFILE;
  if (Object.keys(next.env).length === 0) delete next.env;
  return `env.HARNESS_HOOK_PROFILE 제거 (설치 기본값이라 하네스 소유)`;
}

function main(argv = process.argv) {
  const flags = parseArgs(argv);
  if (flags.help) {
    console.log(
      [
        'merge-hooks.js — Merge hooks/hooks.json into ~/.claude/settings.json',
        '',
        'Flags:',
        '  --if-installed       Merge only when harness hooks are already there (exit 3 when not)',
        '  --dry-run            Print plan, do not write',
        '  --uninstall          Remove all harness-owned hooks (current and retired)',
        '  --hooks <path>       Path to hooks.json (default: <repo>/hooks/hooks.json)',
        '  --settings <path>    Path to settings.json (default: $CLAUDE_HOME/settings.json)',
        '  -h, --help           Show this help'
      ].join('\n')
    );
    return 0;
  }

  const repoRoot = path.resolve(__dirname, '..', '..');
  const hooksPath = flags.hooksPath || path.join(repoRoot, 'hooks', 'hooks.json');
  const settingsPath = flags.settingsPath || path.join(defaultClaudeHome(), 'settings.json');

  const settings = readJson(settingsPath) || {};
  if (flags.ifInstalled && !hasHarnessHooks(settings)) {
    console.log('No harness hooks in settings.json — nothing to refresh.');
    return NOT_INSTALLED_EXIT_CODE;
  }
  const { next, summary } = flags.uninstall ? planUninstall(settings) : planMerge(settings, loadHooksDoc(hooksPath));
  const profileNote = flags.uninstall ? removeDefaultHookProfile(next) : applyDefaultHookProfile(next);

  console.log(`hooks file:    ${hooksPath}`);
  console.log(`settings file: ${settingsPath}`);
  printPlan(flags.uninstall ? 'uninstall' : 'merge', summary);
  if (profileNote) console.log(`\n[env] ${profileNote}`);

  if (summary.mixedGroups && summary.mixedGroups.length) {
    console.log(
      `\n  WARNING: ${summary.mixedGroups.length} group(s) mix a harness command with another one:` +
        `\n    ${summary.mixedGroups.join(', ')}` +
        '\n  Removing/replacing the group drops the other entry (one id cannot hold two groups).' +
        '\n  Move it to its own group with a distinct id, then re-run. Backup is written below.'
    );
  }

  if (summary.overwrittenUserGroups && summary.overwrittenUserGroups.length) {
    console.log(
      `\n  WARNING: ${summary.overwrittenUserGroups.length} non-harness group(s) claim a harness hook id ` +
        'and will be replaced.\n  The id is the merge key, so they cannot coexist. Restore from the backup if unintended.'
    );
  }

  if (flags.dryRun) {
    console.log('\n[dry-run] settings.json not written.');
    return 0;
  }

  if (withoutLabels(settings) === withoutLabels(next)) {
    console.log('\nAlready up to date — settings.json not written.');
    return 0;
  }

  const backup = backupSettings(settingsPath);
  if (backup) console.log(`\nbackup: ${backup}`);
  writeJson(settingsPath, next);
  console.log(`wrote:  ${settingsPath}`);
  return 0;
}

if (require.main === module) {
  try {
    process.exit(main());
  } catch (error) {
    console.error(`[merge-hooks] ${error.message}`);
    process.exit(1);
  }
}

module.exports = {
  parseArgs,
  collectHarnessIds,
  loadHooksDoc,
  planMerge,
  planUninstall,
  looksLikeHarnessId,
  isHarnessGroup,
  runsHarnessScript,
  isLegacyHarnessGroup,
  referencesHarnessScript,
  applyDefaultHookProfile,
  removeDefaultHookProfile,
  DEFAULT_HOOK_PROFILE,
  VALID_HOOK_PROFILES
};
