#!/usr/bin/env node
/**
 * PreToolUse(Bash) 입구. 명령 안에 git 이 있으면 두 가지를 차례로 본다.
 *
 * 결정이 나온 첫 검사에서 멈춘다: exit 2(차단) 또는 stdout 의 JSON(사용자 확인).
 * 검사 자체가 오류를 내면 통과시킨다 — 훅 고장이 평범한 명령을 막으면 안 된다.
 */

'use strict';

const { isHookEnabled } = require('../lib/hook-flags');

const GUARDS = [
  { id: 'pre:bash:block-no-verify', run: require('./block-no-verify').run },
  { id: 'pre:bash:git-push-reminder', run: require('./pre-bash-git-push-reminder').run }
];

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  raw += chunk;
});
process.stdin.on('end', () => {
  for (const guard of GUARDS) {
    if (!isHookEnabled(guard.id)) continue;
    let result;
    try {
      result = guard.run(raw);
    } catch {
      continue;
    }
    if (result.exitCode === 0 && !result.stdout) continue;
    process.stdout.write(result.stdout ?? '');
    process.stderr.write(result.stderr ?? '');
    process.exitCode = result.exitCode;
    return;
  }
});
