'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..', '..');
const planCommandPath = path.join(repoRoot, 'commands', 'plan.md');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (error) {
    console.log(`  ✗ ${name}`);
    console.log(`    Error: ${error.message}`);
    failed++;
  }
}

function readPlanCommand() {
  return fs.readFileSync(planCommandPath, 'utf8');
}

console.log('\n=== Testing /plan command prompt ===\n');

// 자족적인 입력은 위임하고, 대화에 흩어진 요구사항은 맥락을 잃지 않는 길로 보낸다.
test('/plan delegates self-contained input to the built-in Plan agent, and keeps context otherwise', () => {
  const source = readPlanCommand();
  assert.ok(source.includes('내장 `Plan` 에이전트에 `model: "opus"` 로 위임한다'));
  assert.ok(source.includes('`fork` 로 띄우거나 인라인으로'));
});

test('/plan preserves the explicit confirmation gate before code edits', () => {
  const source = readPlanCommand();

  assert.ok(
    source.includes('WAIT for user CONFIRM before touching any code'),
    'Expected frontmatter to preserve the no-code-before-confirmation rule',
  );
  assert.ok(
    source.includes('WAITING FOR CONFIRMATION'),
    'Expected example output to preserve the confirmation handoff',
  );
  assert.ok(
    source.includes('will **NOT** write any code until you explicitly confirm'),
    'Expected important notes to preserve the confirmation contract',
  );
});

console.log(`\nPassed: ${passed}`);
console.log(`Failed: ${failed}`);

process.exit(failed > 0 ? 1 : 0);
