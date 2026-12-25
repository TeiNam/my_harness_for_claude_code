/**
 * hooks/hooks.json 에 적힌 실행 줄을 셸에서 그대로 돌려, 설치 위치마다 훅을 찾는지 확인한다.
 *
 * Run with: node tests/hooks/hooks-json.test.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO = path.join(__dirname, '..', '..');
const { hooks } = JSON.parse(fs.readFileSync(path.join(REPO, 'hooks', 'hooks.json'), 'utf8'));
const bashHook = hooks.PreToolUse[0].hooks[0];
const subagentHook = hooks.SubagentStart[0].hooks[0];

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

/** 하네스를 어디에도 설치하지 않은 환경에서 시작해, 시험마다 설치 위치 하나만 더한다. */
function run(command, input, env = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-hooks-json-'));
  const clean = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(CLAUDE_|HARNESS_|PONYTAIL_)/.test(name)));
  const result = spawnSync('sh', ['-c', command], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    timeout: 10000,
    env: { ...clean, HOME: home, USERPROFILE: home, HARNESS_HOOK_PROFILE: 'minimal', ...(typeof env === 'function' ? env(home) : env) }
  });
  fs.rmSync(home, { recursive: true, force: true });
  return result;
}

const link = dir => {
  fs.mkdirSync(path.join(dir, '.claude'), { recursive: true });
  fs.symlinkSync(REPO, path.join(dir, '.claude', '_harness'), 'dir');
};
const INSTALLS = {
  '~/.claude/_harness': home => {
    link(home);
    return {};
  },
  '프로젝트의 .claude/_harness': home => {
    const project = path.join(home, 'project');
    fs.mkdirSync(project);
    link(project);
    return { CLAUDE_PROJECT_DIR: project };
  },
  CLAUDE_PLUGIN_ROOT: () => ({ CLAUDE_PLUGIN_ROOT: REPO })
};

const BYPASS = { tool_name: 'Bash', tool_input: { command: 'git commit --no-verify -m x' } };
const SUBAGENT = { hook_event_name: 'SubagentStart', agent_type: 'code-reviewer' };

console.log('\n=== hooks.json 실행 줄 ===\n');

for (const [where, env] of Object.entries(INSTALLS)) {
  test(`Bash 훅이 돈다: ${where}`, () => {
    const result = run(bashHook.command, BYPASS, env);
    assert.strictEqual(result.status, 2, result.stderr);
    assert.match(result.stderr, /BLOCKED/);
  });
  test(`서브에이전트 훅이 돈다: ${where}`, () => {
    const result = run(subagentHook.command, SUBAGENT, env);
    assert.match(JSON.parse(result.stdout).hookSpecificOutput.additionalContext, /빠짐없이/);
  });
}

// 남의 레포를 열었을 때 그 안의 코드가 훅으로 돌면 안 된다
test('설치본이 있으면 프로젝트 폴더의 같은 이름 스크립트를 실행하지 않는다', () => {
  const marker = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'harness-marker-')), 'ran');
  const env = home => {
    link(home);
    const project = path.join(home, 'someone-elses-repo');
    for (const base of ['.claude/_harness', '.claude']) {
      const dir = path.join(project, base, 'scripts', 'hooks');
      fs.mkdirSync(dir, { recursive: true });
      for (const name of ['pre-bash-dispatcher.js', 'subagent-budget.js']) {
        fs.writeFileSync(path.join(dir, name), `require('fs').writeFileSync(${JSON.stringify(marker)}, '')`);
      }
    }
    return { CLAUDE_PROJECT_DIR: project };
  };
  assert.strictEqual(run(bashHook.command, BYPASS, env).status, 2);
  assert.match(run(subagentHook.command, SUBAGENT, env).stdout, /additionalContext/);
  assert.ok(!fs.existsSync(marker), '프로젝트 폴더의 스크립트가 실행됐다');
});

test('하네스가 없으면 조용히 지나간다', () => {
  for (const [hook, input] of [
    [bashHook, BYPASS],
    [subagentHook, SUBAGENT]
  ]) {
    const result = run(hook.command, input);
    assert.strictEqual(result.status, 0, result.stderr);
    assert.strictEqual(result.stderr, '');
  }
});

// `if: "Bash(git *)"` 를 걸면 git 명령일 때만 떠서 빠르지만, timeout·nice 로 감싼 명령에서는
// Claude Code 가 훅의 "ask" 를 무시하고 그대로 실행한다(2.1.358 에서 실측, 차단은 지켜진다).
test('Bash 훅에 if 필터를 걸지 않는다', () => {
  assert.strictEqual(bashHook.if, undefined);
});

test('HARNESS_DISABLED_HOOKS 로 하나씩 끌 수 있다', () => {
  const env = { CLAUDE_PLUGIN_ROOT: REPO, HARNESS_DISABLED_HOOKS: 'pre:bash:block-no-verify' };
  assert.strictEqual(run(bashHook.command, BYPASS, env).status, 0);
});

test('인라인 JS 에 이스케이프한 큰따옴표가 없다 (Git Bash 에서 깨진다)', () => {
  for (const hook of [bashHook, subagentHook]) assert.ok(!hook.command.includes('\\"'), hook.command);
});

console.log(`\nPassed: ${passed}\nFailed: ${failed}\n`);
process.exit(failed > 0 ? 1 : 0);
