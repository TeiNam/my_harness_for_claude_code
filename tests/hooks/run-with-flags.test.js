/**
 * Tests for scripts/hooks/run-with-flags.js
 *
 * 회귀 테스트: 레거시 훅 자식 프로세스가 시그널로 죽어도 래퍼는 exit 0 으로
 * 끝나야 한다(CLAUDE.md — 훅은 비치명 오류에 exit 0).
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RUNNER = path.resolve(__dirname, '..', '..', 'scripts', 'hooks', 'run-with-flags.js');

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    return true;
  } catch (e) {
    console.log(`  ✗ ${name}\n    Error: ${e.message}`);
    return false;
  }
}

function runTests() {
  console.log('\n=== Testing scripts/hooks/run-with-flags.js ===\n');
  let passed = 0;
  let failed = 0;

  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-rwf-'));
  try {
    // module.exports 가 없어 레거시 spawn 경로를 타고, 자기 자신을 SIGKILL 한다.
    fs.writeFileSync(path.join(root, 'killed-hook.js'), "process.kill(process.pid, 'SIGKILL');\n");

    const result = spawnSync(process.execPath, [RUNNER, 'test:killed', 'killed-hook.js', 'minimal'], {
      input: '{"tool_name":"Bash"}',
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PLUGIN_ROOT: root, HARNESS_HOOK_PROFILE: 'minimal', HARNESS_DISABLED_HOOKS: '' },
      timeout: 15000
    });

    if (test('exits 0 when the legacy hook is killed by a signal', () => {
      assert.strictEqual(result.status, 0, `status=${result.status} stderr=${result.stderr}`);
    })) passed++; else failed++;

    if (test('reports the failure on stderr', () => {
      assert.ok(result.stderr.includes('legacy hook execution failed for test:killed'), result.stderr);
    })) passed++; else failed++;
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }

  console.log(`\nResults: Passed: ${passed}, Failed: ${failed}`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
