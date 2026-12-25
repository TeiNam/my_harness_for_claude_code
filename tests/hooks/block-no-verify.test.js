/**
 * 커밋·푸시 검사 우회 차단 — 설치본과 같은 입구(pre-bash-dispatcher.js)로 돌린다.
 *
 * Run with: node tests/hooks/block-no-verify.test.js
 */

const assert = require('assert');
const path = require('path');
const { spawnSync } = require('child_process');

const dispatcher = path.join(__dirname, '..', '..', 'scripts', 'hooks', 'pre-bash-dispatcher.js');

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

function run(command) {
  const result = spawnSync('node', [dispatcher], {
    input: JSON.stringify({ tool_name: 'Bash', tool_input: { command } }),
    encoding: 'utf8',
    timeout: 10000,
    env: { ...process.env, HARNESS_HOOK_PROFILE: 'minimal', HARNESS_ALLOW_MAIN_PUSH: '1' }
  });
  return { code: result.status, stderr: result.stderr };
}

console.log('\n=== 커밋·푸시 검사 우회 차단 ===\n');

const BLOCKED = [
  'git commit --no-verify -m "msg"',
  'git commit "--no-verify" -m "msg"',
  'git commit -n -m "msg"',
  'git commit -nm "msg"',
  'git commit -an -m "msg"',
  'git push --no-verify',
  'git log -n 5 && git commit --no-verify -m "msg"',
  'git commit -m "msg" && git push --no-verify',
  'bash -c "git commit --no-verify -m x"',
  'git -c core.hooksPath=/dev/null commit -m "msg"',
  'git -c "core.hooksPath=/dev/null" commit -m "msg"',
  'git -c core.hookspath=/dev/null commit -m "msg"',
  'git -c core.HOOKSPATH=/dev/null commit -m "msg"',
  'git config core.hooksPath /dev/null && git commit -m x',
  'git config --local core.hooksPath ""',
  'git config --unset core.hooksPath && git commit -m x',
  'timeout 60 git commit --no-verify -m x',
  'git pull --no-verify',
  'git am -n < x.patch',
  'git commit --no-verif -m x',
  'GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=/dev/null git commit -m x'
];

for (const command of BLOCKED) {
  test(`막는다: ${command}`, () => {
    const result = run(command);
    assert.strictEqual(result.code, 2);
    assert.match(result.stderr, /BLOCKED/);
  });
}

const ALLOWED = [
  'npm test',
  'git commit -m "hello"',
  'git push origin commit',
  'git push -n origin feat/x',
  'git log -n 10 && git commit -m "msg"',
  'echo --no-verify && git commit -m "msg"',
  'git commit -m "fix: --no-verify edge case"',
  "git commit -m 'fix: --no-verify edge case'",
  'git commit -m "Fixed -n bug in module"',
  'git commit -m "doc: explain git push --no-verify risk"',
  'git commit -m "doc: explain core.hooksPath= setting"',
  'git commit -am "--no-verify"',
  'git commit -am "-n"',
  'git commit -tn -m "msg"',
  'git commit -uno -m "msg"',
  'git commit -Snancy -m "msg"',
  "git commit -F - <<'EOF'\nfix: --no-verify 를 막는다\nEOF",
  "cat > a.md <<'EOF'\n쓰지 말 것: git push --no-verify\nEOF",
  'echo "git commit --no-verify"',
  'grep -rn -- "git commit --no-verify" docs',
  'git config core.hooksPath .githooks',
  'git config --get core.hooksPath',
  'git merge --no-verify-signatures origin/main',
  "git commit -m $'fix: don\\'t pass --no-verify here'",
  'cat > a.md <<EOF\n\\`\\`\\`bash\ngit commit --no-verify -m x\n\\`\\`\\`\nEOF',
  'git -c core.hooksPath=/dev/null clone https://example.com/x.git'
];

for (const command of ALLOWED) {
  test(`지나간다: ${command.split('\n')[0]}`, () => {
    const result = run(command);
    assert.strictEqual(result.code, 0, result.stderr);
  });
}

test('읽을 수 없는 입력은 막지 않는다', () => {
  for (const input of ['', 'not json', '{}', '{"tool_input":{}}']) {
    const result = spawnSync('node', [dispatcher], { input, encoding: 'utf8', timeout: 10000 });
    assert.strictEqual(result.status, 0, input);
  }
});

console.log(`\nPassed: ${passed}\nFailed: ${failed}\n`);
process.exit(failed > 0 ? 1 : 0);
