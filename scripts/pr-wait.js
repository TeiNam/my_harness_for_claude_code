#!/usr/bin/env node
/**
 * PR 의 CI 가 끝날 때까지 기다리고 결과를 종료 코드로 알린다. 머지는 하지 않는다.
 *
 *   node scripts/pr-wait.js [PR 번호] [--timeout 600] [--interval 5] [--grace 60]   (초)
 *
 * 종료 코드: 0 통과 · 1 CI 실패 · 2 CLI 오류 · 3 검사가 등록되지 않음 · 8 시간 초과
 *
 * `gh pr checks --watch` 는 PR 을 만든 직후 검사가 아직 없으면 CI 실패와 같은 1 로 끝난다.
 * 그래서 --grace 동안은 등록되기를 기다리고, 그 뒤에도 없으면 3 으로 구분한다.
 * origin 이 github.com 이면 gh, 그 밖은 gt(Gitea) 를 쓴다. 번호가 없으면 현재 브랜치의 PR 이다.
 */

const { spawnSync } = require('child_process');
const { setTimeout: sleep } = require('timers/promises');

const EXIT = { PASS: 0, FAIL: 1, ERROR: 2, NO_CHECKS: 3, TIMEOUT: 8 };
const CLI_PENDING = 8; // gh·gt 공통: 아직 도는 검사가 있다
const MAX_ERRORS_IN_A_ROW = 3;
const DEFAULTS = { timeout: 600, interval: 5, grace: 60 };

function parseArgs(argv) {
  const options = { ...DEFAULTS, pr: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const name = argv[i].startsWith('--') ? argv[i].slice(2) : null;
    if (name === null) {
      options.pr = [argv[i]];
      continue;
    }
    const seconds = Number(argv[(i += 1)]);
    if (!(name in DEFAULTS) || !(seconds > 0)) throw new Error(`잘못된 옵션: --${name}`);
    options[name] = seconds;
  }
  return options;
}

function pickCli() {
  const { status, stdout } = spawnSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' });
  if (status !== 0) throw new Error('origin 원격이 없다');
  return /(^|[@/.])github\.com[:/]/.test(stdout.trim()) ? 'gh' : 'gt';
}

/** 지금 상태를 한 번 읽는다. */
function readChecks(cli, pr) {
  const result = spawnSync(cli, ['pr', 'checks', ...pr], { encoding: 'utf8' });
  if (result.error) throw new Error(`${cli} 를 실행하지 못했다: ${result.error.message}`);
  const text = (result.stdout.trim() || result.stderr.trim());
  if (result.status === 0) return { state: 'pass', text };
  if (result.status === CLI_PENDING) return { state: 'pending', text };
  if (/no checks reported/i.test(result.stderr + result.stdout)) return { state: 'none', text };
  // 검사 표가 있으면 CI 가 실패한 것이고, 오류 문구만 있으면 인증·네트워크 문제다.
  return { state: result.stdout.trim() ? 'fail' : 'error', text };
}

async function main() {
  const { pr, timeout, interval, grace } = parseArgs(process.argv.slice(2));
  const cli = pickCli();
  const startedAt = Date.now();
  const elapsed = () => (Date.now() - startedAt) / 1000;

  for (let errors = 0; ; await sleep(interval * 1000)) {
    const { state, text } = readChecks(cli, pr);
    errors = state === 'error' ? errors + 1 : 0;

    if (state === 'pass' || state === 'fail') {
      console.log(text);
      return state === 'pass' ? EXIT.PASS : EXIT.FAIL;
    }
    if (errors >= MAX_ERRORS_IN_A_ROW) throw new Error(text);
    if (state === 'none' && elapsed() > grace) {
      console.error(`pr-wait: ${grace}초 동안 CI 검사가 등록되지 않았다. 이 레포에 CI 가 있는지 확인한다.`);
      return EXIT.NO_CHECKS;
    }
    if (elapsed() > timeout) {
      console.error(`pr-wait: ${timeout}초가 지나도 끝나지 않았다.\n${text}`);
      return EXIT.TIMEOUT;
    }
  }
}

main().then(
  code => { process.exitCode = code; },
  error => {
    console.error(`pr-wait: ${error.message}`);
    process.exitCode = EXIT.ERROR;
  }
);
