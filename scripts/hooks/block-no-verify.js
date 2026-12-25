/**
 * PreToolUse(Bash): 커밋·푸시 검사(git hook)를 끄고 지나가는 명령을 막는다.
 *
 * 막는 것: `--no-verify`(commit·am 은 `-n` 포함), 훅 폴더를 바꿔 끄는 방법(`git -c core.hooksPath=`,
 * `git config` 로 비우거나 지우기, `GIT_CONFIG_*` 환경 변수). 무심코 고르는 지름길을 막는 것이
 * 목적이라, 빈 폴더를 만들어 가리키는 것 같은 작정한 우회까지 쫓지는 않는다.
 *
 * exit 0 = 통과, exit 2 = 차단(stderr 가 Claude 에게 이유로 전달된다)
 */

'use strict';

const { parseCommands, parseGit } = require('../lib/shell-commands');

const COMMANDS_WITH_HOOKS = new Set(['commit', 'push', 'pull', 'merge', 'cherry-pick', 'rebase', 'am']);
const NO_VERIFY = /^--no-veri(f|fy)?$/; // git 은 줄여 쓴 옵션도 받는다. --no-verify-signatures 는 다른 옵션이다
const HOOKS_PATH = 'core.hookspath'; // git 설정 이름은 대소문자를 구분하지 않는다

const COMMIT_OPTIONS_WITH_VALUE = new Set([
  '--message',
  '--file',
  '--reuse-message',
  '--reedit-message',
  '--author',
  '--date',
  '--template',
  '--fixup',
  '--squash',
  '--trailer',
  '--cleanup',
  '--pathspec-from-file'
]);

/** `--no-verify` 나 그 단축형이 옵션으로 쓰였는가. 옵션의 값(커밋 메시지 등)은 보지 않는다. */
function skipsVerification({ subcommand, args }) {
  for (let i = 0; i < args.length && args[i] !== '--'; i += 1) {
    const arg = args[i];
    if (NO_VERIFY.test(arg) || (subcommand === 'am' && arg === '-n')) return true;
    if (subcommand !== 'commit') continue;

    if (COMMIT_OPTIONS_WITH_VALUE.has(arg)) {
      i += 1;
    } else if (/^-[^-]/.test(arg)) {
      // 묶어 쓴 단축 옵션(-anm)은 값을 받는 글자 앞까지만 옵션이다. S·u 의 값은 붙여서만 쓴다.
      const letters = arg.slice(1);
      const valueAt = letters.search(/[mFCctSu]/);
      if ((valueAt === -1 ? letters : letters.slice(0, valueAt)).includes('n')) return true;
      if (valueAt === letters.length - 1 && !'Su'.includes(letters[valueAt])) i += 1;
    }
  }
  return false;
}

function redirectsHooksPath({ env, config, subcommand, args }) {
  if (subcommand === 'config') {
    const key = args.findIndex(arg => arg.toLowerCase() === HOOKS_PATH);
    if (key === -1) return false;
    return args.some(arg => ['unset', '--unset', '--unset-all'].includes(arg)) || ['', '/dev/null'].includes(args[key + 1]);
  }
  if (!COMMANDS_WITH_HOOKS.has(subcommand)) return false;
  return (
    config.some(setting => setting.toLowerCase().startsWith(`${HOOKS_PATH}=`)) ||
    Object.entries(env).some(([name, value]) => name.startsWith('GIT_CONFIG_KEY_') && value.toLowerCase() === HOOKS_PATH)
  );
}

/** @returns {string|null} 차단 이유. 문제가 없으면 null */
function findBypass(command) {
  for (const parsed of parseCommands(command)) {
    const git = parseGit(parsed);
    if (!git) continue;
    if (redirectsHooksPath(git)) return `BLOCKED: Overriding core.hooksPath is not allowed with git ${git.subcommand}. Git hooks must not be bypassed.`;
    if (COMMANDS_WITH_HOOKS.has(git.subcommand) && skipsVerification(git)) {
      return `BLOCKED: --no-verify flag is not allowed with git ${git.subcommand}. Git hooks must not be bypassed.`;
    }
  }
  return null;
}

/** dispatcher 가 같은 프로세스에서 부른다. */
function run(rawInput) {
  let command;
  try {
    command = JSON.parse(rawInput).tool_input?.command;
  } catch {
    return { exitCode: 0 };
  }
  const reason = typeof command === 'string' ? findBypass(command) : null;
  return reason ? { exitCode: 2, stderr: reason } : { exitCode: 0 };
}

module.exports = { run };
