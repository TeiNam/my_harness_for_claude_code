/**
 * PreToolUse(Bash): 기본 브랜치(main/master)로 바로 푸시하는 명령을 실행 전에 붙잡는다.
 *
 * minimal·standard 는 사용자에게 확인을 받고(permissionDecision "ask"), strict 는 막는다(exit 2).
 * exit 0 과 함께 쓴 stderr 는 Claude 도 사용자도 볼 수 없어서 경고 수단으로 쓰지 않는다.
 *
 * 의도한 직행은 HARNESS_ALLOW_MAIN_PUSH=1 로 연다.
 */

'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { getHookProfile } = require('../lib/hook-flags');
const { parseCommands, parseGit } = require('../lib/shell-commands');

const PUSH_OPTIONS_WITH_VALUE = new Set(['-o', '--push-option', '--receive-pack', '--exec', '--repo']);
const PUSH_ALL_BRANCHES = new Set(['--all', '--branches', '--mirror']);
const CREATE_BRANCH_OPTIONS = new Set(['-c', '-b', '--create', '--orphan']);
const RESET_BRANCH_OPTIONS = new Set(['-C', '-B', '--force-create']);
const FALLBACK_DEFAULT_BRANCHES = ['main', 'master'];

function git(cwd, ...args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : '';
}

function branchExists(cwd, name) {
  return Boolean(git(cwd, 'rev-parse', '--verify', '--quiet', `refs/heads/${name}`));
}

/** remote 를 적지 않은 푸시가 가는 곳. git 이 보는 순서와 같다 */
function getImplicitRemote(cwd, current) {
  const settings = [`branch.${current}.pushRemote`, 'remote.pushDefault', `branch.${current}.remote`];
  return settings.map(name => git(cwd, 'config', name)).find(Boolean) ?? 'origin';
}

/** 푸시하는 remote 의 HEAD 가 가리키는 브랜치. 모르면 main·master 중 실제로 있는 것 */
function getDefaultBranch(cwd, remote) {
  for (const name of new Set([remote, 'origin'])) {
    const remoteHead = git(cwd, 'symbolic-ref', '--short', `refs/remotes/${name}/HEAD`);
    if (remoteHead) return remoteHead.slice(name.length + 1);
  }
  return FALLBACK_DEFAULT_BRANCHES.find(name => branchExists(cwd, name));
}

function parsePushArgs(args) {
  const options = [];
  const positional = [];
  for (let i = 0; i < args.length; i += 1) {
    if (PUSH_OPTIONS_WITH_VALUE.has(args[i])) i += 1;
    else (args[i].startsWith('-') ? options : positional).push(args[i]);
  }
  return { options, remote: positional[0], refspecs: positional.slice(1) };
}

/** 이 푸시가 기본 브랜치를 바꾸는가 (삭제도 포함한다) */
function touchesDefaultBranch({ options, refspecs }, cwd, current, defaultBranch) {
  if (options.some(option => ['--dry-run', '--help', '-h'].includes(option) || /^-\w*n/.test(option))) return false;
  if (options.some(option => PUSH_ALL_BRANCHES.has(option))) return true;

  if (refspecs.length === 0) {
    if (options.includes('--tags')) return false;
    // 대상을 적지 않으면 push.default 설정이 정한다: 같은 이름, 추적 중인 브랜치, 또는 겹치는 브랜치 전부
    return (
      current === defaultBranch ||
      git(cwd, 'config', 'push.default') === 'matching' ||
      git(cwd, 'rev-parse', '--abbrev-ref', `${current}@{push}`).replace(/^[^/]+\//, '') === defaultBranch
    );
  }

  return refspecs.some(spec => {
    const target = spec
      .replace(/^\+/, '')
      .replace(/^.*:/, '')
      .replace(/^refs\/heads\//, '');
    // 빈 대상(`:`)과 `*` 는 겹치는 브랜치 전부를 뜻한다
    if (['', '*', defaultBranch].includes(target)) return true;
    // 변수나 `$(…)` 로 적은 이름은 알 수 없다. 대개 지금 브랜치를 넣는 자리라 HEAD 처럼 본다
    return current === defaultBranch && (['HEAD', '@'].includes(target) || /[$`]/.test(target));
  });
}

/** `git switch`·`checkout` 이 옮겨 갈 브랜치. 옮기지 않으면 빈 문자열 */
function getSwitchedBranch(args, cwd) {
  const option = args.findIndex(arg => CREATE_BRANCH_OPTIONS.has(arg) || RESET_BRANCH_OPTIONS.has(arg));
  if (option !== -1) {
    const name = args[option + 1] ?? '';
    // 이미 있는 이름으로는 새로 만들지 못해 지금 브랜치에 남는다
    return RESET_BRANCH_OPTIONS.has(args[option]) || !branchExists(cwd, name) ? name : '';
  }
  // `checkout <브랜치> [--] <파일>` 은 파일만 되돌린다
  const names = args.filter(arg => arg === '--' || !arg.startsWith('-'));
  return names.length === 1 && branchExists(cwd, names[0]) ? names[0] : '';
}

/**
 * `cd` 와 `git -C` 를 따라간다. 변수가 섞여 알 수 없는 경로면 원래 위치에서 판정한다.
 * shortcut: 괄호 안의 cd 가 괄호 밖까지 남는다, 다른 레포로 드나드는 서브셸을 실제로 놓치면 범위를 나눈다.
 */
function enter(cwd, dir) {
  const next = path.resolve(cwd, dir.replace(/^~(?=\/|$)/, os.homedir()));
  return fs.existsSync(next) ? next : cwd;
}

/** @returns {{ branch: string, prCli: string }|null} */
function findDirectPush(command, startDir) {
  let cwd = startDir;
  const switched = new Map(); // 레포마다 같은 명령 안에서 푸시 전에 바꾼 브랜치
  for (const parsed of parseCommands(command)) {
    if (parsed.words[0] === 'cd' && parsed.words[1]) cwd = enter(cwd, parsed.words[1]);

    const call = parseGit(parsed);
    if (!['switch', 'checkout', 'push'].includes(call?.subcommand)) continue;
    const dir = call.dirs.reduce(enter, cwd);
    const repo = git(dir, 'rev-parse', '--show-toplevel') || dir;
    if (call.subcommand !== 'push') {
      const name = getSwitchedBranch(call.args, repo);
      if (name) switched.set(repo, name);
      continue;
    }

    const push = parsePushArgs(call.args);
    const current = switched.get(repo) || git(repo, 'branch', '--show-current');
    const branch = getDefaultBranch(repo, push.remote ?? getImplicitRemote(repo, current));
    if (!branch || !touchesDefaultBranch(push, repo, current, branch)) continue;

    // gh(GitHub) 레포와 gt(Gitea) 레포가 공존한다 — origin 호스트로 안내할 CLI 를 고른다
    const origin = git(repo, 'remote', 'get-url', 'origin');
    return { branch, prCli: !origin || origin.includes('github.com') ? 'gh' : 'gt' };
  }
  return null;
}

/** dispatcher 가 같은 프로세스에서 부른다. */
function run(rawInput) {
  if (process.env.HARNESS_ALLOW_MAIN_PUSH === '1') return { exitCode: 0 };

  let found;
  try {
    const input = JSON.parse(rawInput);
    if (typeof input.tool_input?.command !== 'string') return { exitCode: 0 };
    found = findDirectPush(input.tool_input.command, input.cwd || process.cwd());
  } catch {
    return { exitCode: 0 };
  }
  if (!found) return { exitCode: 0 };

  const rule = `기본 브랜치(${found.branch})로 바로 푸시하는 명령입니다. 규칙은 브랜치 → 커밋 → 푸시 → PR → 머지입니다 (git switch -c <type>/<slug> → git push -u origin <branch> → ${found.prCli} pr create).`;
  if (getHookProfile() === 'strict') return { exitCode: 2, stderr: `BLOCKED: ${rule}` };
  return {
    exitCode: 0,
    stdout: JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: `${rule} 의도한 푸시일 때만 승인하세요.`
      }
    })
  };
}

module.exports = { run };
