#!/usr/bin/env node
/**
 * Run all tests
 *
 * Usage: node tests/run-all.js
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const testsDir = __dirname;
const repoRoot = path.resolve(testsDir, '..');
const TEST_GLOB = 'tests/**/*.test.js';
// 파일마다 프로세스와 HOME 이 따로라 서로 기다릴 이유가 없다. 다른 작업을 밀어내지 않게 넷까지만 쓴다.
const MAX_PARALLEL = Math.min(4, os.availableParallelism());

function matchesTestGlob(relativePath) {
  const normalized = relativePath.split(path.sep).join('/');
  if (typeof path.matchesGlob === 'function') {
    return path.matchesGlob(normalized, TEST_GLOB);
  }

  return /^tests\/(?:.+\/)?[^/]+\.test\.js$/.test(normalized);
}

function walkFiles(dir, acc = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, acc);
    } else if (entry.isFile()) {
      acc.push(fullPath);
    }
  }
  return acc;
}

function discoverTestFiles() {
  return walkFiles(testsDir)
    .map(fullPath => path.relative(repoRoot, fullPath))
    .filter(matchesTestGlob)
    .map(repoRelativePath => path.relative(testsDir, path.join(repoRoot, repoRelativePath)))
    .sort();
}

const testFiles = discoverTestFiles();

const BOX_W = 58; // inner width between ║ delimiters
const boxLine = s => `║${s.padEnd(BOX_W)}║`;

console.log('╔' + '═'.repeat(BOX_W) + '╗');
console.log(boxLine('              Harness - Test Suite'));
console.log('╚' + '═'.repeat(BOX_W) + '╝');
console.log();

if (testFiles.length === 0) {
  console.log(`✗ No test files matched ${TEST_GLOB}`);
  process.exit(1);
}

function runTestFile(testFile) {
  // 훅 프로파일 env 가 부모 셸에서 새어 들어오면 hook-flags 테스트가
  // 자기 fixture 가 아니라 그 값을 보고 깨진다. 각 테스트가 입력으로
  // profile 을 직접 제어하므로 자식 env 에서는 비워서 격리한다.
  // 훅 테스트가 실제 ~/.claude 에 가짜 세션·로그를 남기지 않게 파일마다 빈 HOME 을 준다.
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-test-home-'));
  const childEnv = { ...process.env, HOME: home, USERPROFILE: home };
  // HOME 보다 먼저 읽히는 경로 변수도 비운다.
  for (const name of ['CLAUDE_HOME', 'CLAUDE_CONFIG_DIR', 'CLAUDE_DIR', 'XDG_DATA_HOME', 'HARNESS_OBSERVER_DIR']) delete childEnv[name];
  delete childEnv.HARNESS_HOOK_PROFILE;
  delete childEnv.HARNESS_DISABLED_HOOKS;

  return new Promise(resolve => {
    const child = spawn('node', [path.join(testsDir, testFile)], { stdio: ['ignore', 'pipe', 'pipe'], env: childEnv });
    const chunks = { stdout: [], stderr: [] };
    const finish = outcome => {
      fs.rmSync(home, { recursive: true, force: true });
      const [stdout, stderr] = [chunks.stdout, chunks.stderr].map(list => Buffer.concat(list).toString('utf8'));
      resolve({ testFile, stdout, stderr, ...outcome });
    };
    child.stdout.on('data', chunk => chunks.stdout.push(chunk));
    child.stderr.on('data', chunk => chunks.stderr.push(chunk));
    child.on('error', error => finish({ error, status: null }));
    child.on('close', (status, signal) => finish({ status, signal }));
  });
}

/** 결과를 출력하고 그 파일의 통과·실패 수를 돌려준다. */
function report({ testFile, stdout, stderr, error, status, signal }) {
  const displayPath = testFile.split(path.sep).join('/');
  console.log(`\n━━━ ${displayPath} ━━━`);
  // Show both stdout and stderr so hook warnings are visible
  if (stdout) console.log(stdout);
  if (stderr) console.log(stderr);

  const combined = stdout + stderr;
  const count = label => Number((combined.match(new RegExp(`${label}:\\s*(\\d+)`)) || [])[1] || 0);
  const failed = count('Failed');

  if (error) console.log(`✗ ${displayPath} failed to start: ${error.message}`);
  else if (status !== 0) console.log(`✗ ${displayPath} exited with ${signal || `status ${status}`}`);
  const crashed = (error || status !== 0) && failed === 0;
  return { passed: count('Passed'), failed: crashed ? 1 : failed };
}

async function main() {
  const queue = [...testFiles];
  const results = new Map();
  const worker = async () => {
    for (let testFile = queue.shift(); testFile; testFile = queue.shift()) results.set(testFile, await runTestFile(testFile));
  };
  await Promise.all(Array.from({ length: MAX_PARALLEL }, worker));

  // 끝난 순서가 아니라 파일 이름 순서로 출력해 실행마다 비교할 수 있게 한다.
  const totals = testFiles.map(testFile => report(results.get(testFile)));
  const totalPassed = totals.reduce((sum, total) => sum + total.passed, 0);
  const totalFailed = totals.reduce((sum, total) => sum + total.failed, 0);
  const totalTests = totalPassed + totalFailed;

  console.log('\n╔' + '═'.repeat(BOX_W) + '╗');
  console.log(boxLine('                     Final Results'));
  console.log('╠' + '═'.repeat(BOX_W) + '╣');
  console.log(boxLine(`  Total Tests: ${String(totalTests).padStart(4)}`));
  console.log(boxLine(`  Passed:      ${String(totalPassed).padStart(4)}  ✓`));
  console.log(boxLine(`  Failed:      ${String(totalFailed).padStart(4)}  ${totalFailed > 0 ? '✗' : ' '}`));
  console.log('╚' + '═'.repeat(BOX_W) + '╝');

  process.exit(totalFailed > 0 ? 1 : 0);
}

main();
