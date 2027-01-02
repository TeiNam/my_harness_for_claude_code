/**
 * skills/measure-performance/scripts/ab.js — 번갈아 실행과 판정이 맞는지 확인한다.
 *
 * Run with: node tests/scripts/measure-performance-ab.test.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const SCRIPT = path.join(__dirname, '..', '..', 'skills', 'measure-performance', 'scripts', 'ab.js');
const { summarize, verdict } = require(SCRIPT);

let passed = 0;
let failed = 0;

function test(name, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-'));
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

const run = (dir, ...args) => spawnSync('node', [SCRIPT, ...args], { cwd: dir, encoding: 'utf8' });
const samples = (...values) => summarize(values.map(value => ({ value })));

console.log('\n=== measure-performance ab ===\n');

test('준비 실행 뒤 순서를 뒤집어 가며 번갈아 실행한다', dir => {
  const result = run(dir, '--runs', '2', 'echo A >> log; echo 1', 'echo B >> log; echo 2', '--value');
  assert.strictEqual(result.status, 0, result.stderr);
  assert.strictEqual(fs.readFileSync(path.join(dir, 'log'), 'utf8').replace(/\n/g, ''), 'AB' + 'AB' + 'BA');
});

test('--value 는 마지막으로 찍은 숫자를 읽는다', dir => {
  const result = run(dir, '--value', 'echo "rows 10 rtf 0.42"', 'echo "rows 10 rtf 0.21"');
  assert.match(result.stdout, /A {2}중앙값 0\.42/);
  assert.match(result.stdout, /차이 있음 — A 의 0\.500배/);
});

test('범위가 겹치거나 횟수가 모자라면 차이를 주장하지 않는다', () => {
  assert.match(verdict(samples(10, 11, 12, 13, 14), samples(13, 14, 15, 16, 17)), /^차이 없음/);
  assert.match(verdict(samples(10, 10, 10), samples(1, 1, 1)), /^판단 불가/);
  assert.match(verdict(samples(10, 10, 10, 10, 10), samples(5, 5, 5, 5, 5)), /^차이 있음/);
});

test('실패한 실행은 빠른 결과로 세지 않고 종료 코드로 알린다', dir => {
  const result = run(dir, 'node -e "process.exit(3)"', 'echo 1');
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /실패 7/);
  assert.match(result.stdout, /판단 불가 — 실패한 실행이 있다/);
});

console.log(`\nPassed: ${passed}`);
console.log(`Failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
