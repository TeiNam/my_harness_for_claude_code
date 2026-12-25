/**
 * scripts/lib/hook-flags.js — 프로파일과 끄기 목록
 *
 * Run with: node tests/hooks/hook-flags.test.js
 */

const assert = require('assert');
const { getHookProfile, isHookEnabled } = require('../../scripts/lib/hook-flags');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed += 1;
  } catch (error) {
    console.log(`  ✗ ${name}`);
    console.log(`    Error: ${error.message}`);
    failed += 1;
  }
}

function withEnv(name, value, fn) {
  const before = process.env[name];
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
  try {
    return fn();
  } finally {
    if (before === undefined) delete process.env[name];
    else process.env[name] = before;
  }
}

console.log('\n=== hook-flags ===\n');

for (const [value, expected] of [
  [undefined, 'minimal'],
  ['', 'minimal'],
  ['minimal', 'minimal'],
  ['standard', 'standard'],
  [' STRICT ', 'strict'],
  ['loud', 'minimal']
]) {
  test(`프로파일 ${JSON.stringify(value)} → ${expected}`, () => {
    assert.strictEqual(withEnv('HARNESS_HOOK_PROFILE', value, getHookProfile), expected);
  });
}

for (const [value, expected] of [
  [undefined, true],
  ['', true],
  ['other:hook', true],
  ['other:hook, PRE:BASH:X ,', false]
]) {
  test(`끄기 목록 ${JSON.stringify(value)} → ${expected ? '켜짐' : '꺼짐'}`, () => {
    assert.strictEqual(
      withEnv('HARNESS_DISABLED_HOOKS', value, () => isHookEnabled('pre:bash:x')),
      expected
    );
  });
}

console.log(`\nPassed: ${passed}\nFailed: ${failed}\n`);
process.exit(failed > 0 ? 1 : 0);
