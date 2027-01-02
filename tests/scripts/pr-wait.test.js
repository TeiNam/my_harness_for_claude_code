/**
 * scripts/pr-wait.js — PR 의 CI 결과를 종료 코드로 구분하는지 가짜 gh·gt 로 확인한다.
 *
 * Run with: node tests/scripts/pr-wait.test.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const SCRIPT = path.join(__dirname, '..', '..', 'scripts', 'pr-wait.js');
const GITEA = 'ssh://git@git.example.com:2222/me/app.git';
const GITHUB = 'git@github.com:me/app.git';
const PASS = { out: 'test\\tsuccess', code: 0 };
const PENDING = { out: 'test\\tpending', code: 8 };
const FAIL = { out: 'test\\tfailure\\thttps://ci/1', code: 1 };
const NONE = { err: "no checks reported on the 'x' branch", code: 1 };
const BROKEN = { err: 'connection refused', code: 1 };

let passed = 0;
let failed = 0;

function test(name, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-wait-'));
  try {
    fn(dir);
    console.log(`  ✓ ${name}`);
    passed += 1;
  } catch (error) {
    console.log(`  ✗ ${name}`);
    console.log(`    Error: ${error.message}`);
    failed += 1;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** 부를 때마다 steps 를 하나씩 답하고 마지막 답을 되풀이하는 CLI 를 만들어 스크립트를 돌린다. */
function run(dir, { remote, cli, steps, args = [] }) {
  spawnSync('git', ['init', '-q'], { cwd: dir });
  spawnSync('git', ['remote', 'add', 'origin', remote], { cwd: dir });
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin);
  const cases = steps.map(({ out = '', err = '', code }, index) => `${index + 1 === steps.length ? '*' : index + 1}) printf '${out}'; printf "%s" "${err}" >&2; exit ${code};;`);
  fs.writeFileSync(path.join(bin, cli), `#!/bin/sh\necho "$@" >> "${dir}/calls"\ncase $(wc -l < "${dir}/calls" | tr -d ' ') in\n${cases.join('\n')}\nesac\n`, { mode: 0o755 });
  const result = spawnSync(process.execPath, [SCRIPT, '--interval', '0.01', '--grace', '30', '--timeout', '30', ...args], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${bin}:/usr/bin:/bin` },
  });
  const calls = fs.existsSync(path.join(dir, 'calls')) ? fs.readFileSync(path.join(dir, 'calls'), 'utf8').trim().split('\n') : [];
  return { ...result, calls };
}

console.log('\n=== pr-wait ===\n');

test('Gitea 는 gt 를 쓰고, 검사가 늦게 등록돼도 통과까지 기다린다', dir => {
  const result = run(dir, { remote: GITEA, cli: 'gt', steps: [NONE, PENDING, PENDING, PASS], args: ['41'] });
  assert.strictEqual(result.status, 0, result.stderr);
  assert.deepStrictEqual(result.calls, Array(4).fill('pr checks 41'));
});

test('GitHub 은 gh 를 쓰고, 실패하면 결과를 보여 주고 1 로 끝난다', dir => {
  const result = run(dir, { remote: GITHUB, cli: 'gh', steps: [PENDING, FAIL] });
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /https:\/\/ci\/1/);
  assert.strictEqual(result.calls[0], 'pr checks');
});

test('검사가 끝내 없으면 통과도 실패도 아닌 3 으로 끝난다', dir => {
  assert.strictEqual(run(dir, { remote: GITHUB, cli: 'gh', steps: [NONE], args: ['--grace', '0.2'] }).status, 3);
});

test('시간을 넘기면 8 로 끝난다', dir => {
  assert.strictEqual(run(dir, { remote: GITEA, cli: 'gt', steps: [PENDING], args: ['--timeout', '0.2'] }).status, 8);
});

test('잠깐 끊긴 연결은 넘기고, 계속 끊기면 CI 실패가 아니라 2 로 끝난다', dir => {
  assert.strictEqual(run(dir, { remote: GITEA, cli: 'gt', steps: [BROKEN, PASS] }).status, 0);
  fs.rmSync(path.join(dir, 'bin'), { recursive: true });
  fs.rmSync(path.join(dir, 'calls'));
  const result = run(dir, { remote: GITEA, cli: 'gt', steps: [BROKEN] });
  assert.strictEqual(result.status, 2);
  assert.match(result.stderr, /connection refused/);
});

test('CLI 가 없으면 이름을 알려 주고 2 로 끝난다', dir => {
  const result = run(dir, { remote: GITEA, cli: 'unused', steps: [PASS] });
  assert.strictEqual(result.status, 2);
  assert.match(result.stderr, /gt/);
});

console.log(`\nPassed: ${passed}`);
console.log(`Failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
