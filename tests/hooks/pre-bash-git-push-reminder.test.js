/**
 * 기본 브랜치 직접 푸시 확인 — 설치본과 같은 입구(pre-bash-dispatcher.js)로 돌린다.
 *
 * Run with: node tests/hooks/pre-bash-git-push-reminder.test.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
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

function run(command, { cwd, profile = 'minimal', env = {} }) {
  const result = spawnSync('node', [dispatcher], {
    encoding: 'utf8',
    input: JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Bash', cwd, tool_input: { command } }),
    cwd,
    timeout: 10000,
    env: { ...process.env, HARNESS_ALLOW_MAIN_PUSH: '', HARNESS_HOOK_PROFILE: profile, ...env }
  });
  let decision = null;
  try {
    decision = JSON.parse(result.stdout).hookSpecificOutput ?? null;
  } catch {
    /* 결정이 없으면 stdout 은 JSON 이 아니어도 된다 */
  }
  return { code: result.status, stderr: result.stderr, decision };
}

function makeRepo(branch = 'main') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-push-'));
  const git = (...args) => spawnSync('git', args, { cwd: dir });
  git('init', '-q', '-b', 'main');
  git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'init');
  if (branch !== 'main') git('switch', '-q', '-c', branch);
  return dir;
}

console.log('\n=== git push → 기본 브랜치 확인 ===\n');

const onMain = makeRepo();
const onFeature = makeRepo('feat/x');

const ASKS = [
  'git push origin main',
  'git push origin HEAD:main',
  'git push origin refs/heads/main',
  'git push origin +main',
  'git push',
  'git push -u origin HEAD',
  'git push > push.log 2>&1',
  'git -C . push origin main',
  'git -c user.name=x push origin main',
  'git push origin main --tags',
  'git push --all origin',
  'git push origin :',
  'git push -u origin "$(git branch --show-current)"',
  'B=$(git rev-parse --abbrev-ref HEAD); git push origin "$B"',
  'timeout 60 git push origin main',
  "git push origin 'refs/heads/*:refs/heads/*'",
  'git push -o -n origin main',
  'git push origin :main',
  'git push origin --delete main',
  'git branch -d old && git push origin main',
  '(git push origin main) | tail -1',
  'if true; then git push origin main; fi'
];

for (const command of ASKS) {
  test(`확인을 받는다: ${command}`, () => {
    const result = run(command, { cwd: onMain });
    assert.strictEqual(result.code, 0);
    assert.strictEqual(result.decision?.permissionDecision, 'ask');
  });
}

const SILENT = [
  'git push -u origin feat/x',
  'git push -u origin feat/x && git switch main',
  'git push -q -u origin feat/x; gt pr create --base main --title t',
  'git push --tags',
  'git push origin v1.0.0',
  'git push origin --delete feat/x',
  'git push --dry-run origin main',
  "git push origin 'refs/tags/*:refs/tags/*'",
  'git push -o --all origin feat/x',
  'git switch -c feat/y && git add -A && git push -u origin HEAD',
  'git checkout -b feat/y && git push',
  'B=feat/y; git switch -c "$B" && git push -u origin "$B"',
  'git push --help',
  'git push -nu origin main',
  'echo "git push origin main"',
  'grep -rn "git push origin main" docs',
  'git commit -m "docs: git push origin main 설명"',
  "cat > a.md <<'EOF'\ngit push origin main\nEOF",
  'ls # git push origin main',
  'git status'
];

for (const command of SILENT) {
  test(`조용히 지나간다: ${command.split('\n')[0]}`, () => {
    const result = run(command, { cwd: onMain });
    assert.strictEqual(result.code, 0);
    assert.strictEqual(result.decision, null);
    assert.strictEqual(result.stderr, '');
  });
}

test('기능 브랜치에서는 인자 없는 push 와 HEAD 가 조용하다', () => {
  assert.strictEqual(run('git push', { cwd: onFeature }).decision, null);
  assert.strictEqual(run('git push -u origin HEAD', { cwd: onFeature }).decision, null);
});

test('브랜치는 cd 와 -C 로 옮겨 간 레포에서 판정한다', () => {
  assert.strictEqual(run(`cd ${onMain} && git push`, { cwd: onFeature }).decision?.permissionDecision, 'ask');
  assert.strictEqual(run(`git -C ${onMain} push`, { cwd: onFeature }).decision?.permissionDecision, 'ask');
  assert.strictEqual(run(`cd ${onFeature} && git push`, { cwd: onMain }).decision, null);
});

test('같은 명령 안에서 바꾼 브랜치를 따라간다', () => {
  assert.strictEqual(run('git switch main && git push', { cwd: onFeature }).decision?.permissionDecision, 'ask');
  assert.strictEqual(run('git checkout main -- a.txt && git push', { cwd: onFeature }).decision, null);
  assert.strictEqual(run('git checkout main README.md && git push', { cwd: onFeature }).decision, null);
  assert.strictEqual(run(`git -C ${onFeature} switch feat/x && git push`, { cwd: onMain }).decision?.permissionDecision, 'ask');
});

test('이미 있는 이름으로 브랜치를 만들면 옮겨 가지 못하므로 지금 브랜치로 판정한다', () => {
  const repo = makeRepo();
  spawnSync('git', ['branch', 'feat/x'], { cwd: repo });
  assert.strictEqual(run('git switch -c feat/x; git push', { cwd: repo }).decision?.permissionDecision, 'ask');
  assert.strictEqual(run('git switch -C feat/x; git push', { cwd: repo }).decision, null);
  fs.rmSync(repo, { recursive: true, force: true });
});

test('하위 폴더로 옮겨 가도 같은 레포로 본다', () => {
  const repo = makeRepo();
  fs.mkdirSync(path.join(repo, 'pkg'));
  assert.strictEqual(run('cd pkg && git switch -c feat/x && cd .. && git push', { cwd: repo }).decision, null);
  fs.rmSync(repo, { recursive: true, force: true });
});

test('기본 브랜치는 푸시하는 remote 기준으로 찾는다', () => {
  const repo = makeRepo('feat/x');
  const git = (...args) => spawnSync('git', args, { cwd: repo });
  git('symbolic-ref', 'refs/remotes/upstream/HEAD', 'refs/remotes/upstream/develop');
  assert.strictEqual(run('git push upstream HEAD:develop', { cwd: repo }).decision?.permissionDecision, 'ask');
  assert.strictEqual(run('git push origin HEAD:develop', { cwd: repo }).decision, null);
  // remote 를 적지 않으면 git 설정이 정한 곳으로 간다
  git('switch', '-q', '-c', 'develop');
  assert.strictEqual(run('git push', { cwd: repo }).decision, null);
  git('config', 'remote.pushDefault', 'upstream');
  assert.strictEqual(run('git push', { cwd: repo }).decision?.permissionDecision, 'ask');
  fs.rmSync(repo, { recursive: true, force: true });
});

test('push.default 가 main 까지 보내는 설정이면 기능 브랜치에서도 확인한다', () => {
  const repo = makeRepo('feat/x');
  const git = (...args) => spawnSync('git', args, { cwd: repo });
  git('config', 'push.default', 'matching');
  assert.strictEqual(run('git push', { cwd: repo }).decision?.permissionDecision, 'ask');
  git('config', 'push.default', 'upstream');
  git('remote', 'add', 'origin', repo);
  git('fetch', '-q', 'origin');
  git('branch', '-q', '--set-upstream-to=origin/main');
  assert.strictEqual(run('git push', { cwd: repo }).decision?.permissionDecision, 'ask');
  fs.rmSync(repo, { recursive: true, force: true });
});

test('이유에 브랜치 이름과 PR 도구가 들어간다 (github·remote 없음 → gh, 그 밖 → gt)', () => {
  assert.match(run('git push origin main', { cwd: onMain }).decision.permissionDecisionReason, /main[\s\S]*gh pr create/);
  const gitea = makeRepo();
  spawnSync('git', ['remote', 'add', 'origin', 'ssh://git@git.example.dev:2222/owner/repo.git'], { cwd: gitea });
  assert.match(run('git push origin main', { cwd: gitea }).decision.permissionDecisionReason, /gt pr create/);
  fs.rmSync(gitea, { recursive: true, force: true });
});

test('strict 는 묻지 않고 막는다', () => {
  const result = run('git push origin main', { cwd: onMain, profile: 'strict' });
  assert.strictEqual(result.code, 2);
  assert.match(result.stderr, /main/);
});

test('HARNESS_ALLOW_MAIN_PUSH=1 이면 지나간다', () => {
  const result = run('git push origin main', { cwd: onMain, env: { HARNESS_ALLOW_MAIN_PUSH: '1' } });
  assert.strictEqual(result.code, 0);
  assert.strictEqual(result.decision, null);
});

fs.rmSync(onMain, { recursive: true, force: true });
fs.rmSync(onFeature, { recursive: true, force: true });

console.log(`\nPassed: ${passed}\nFailed: ${failed}\n`);
process.exit(failed > 0 ? 1 : 0);
