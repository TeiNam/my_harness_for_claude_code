/**
 * scripts/blast-radius.js — 바뀐 파일을 참조하는 파일과 함께 바뀌던 파일을 찾는지 확인한다.
 *
 * Run with: node tests/scripts/blast-radius.test.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const SCRIPT = path.join(__dirname, '..', '..', 'scripts', 'blast-radius.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'blast-radius-'));
  try {
    fn(repo);
    console.log(`  ✓ ${name}`);
    passed += 1;
  } catch (error) {
    console.log(`  ✗ ${name}`);
    console.log(`    Error: ${error.message}`);
    failed += 1;
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
}

function git(repo, ...args) {
  const result = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'core.hooksPath=/dev/null', ...args], { cwd: repo, encoding: 'utf8' });
  assert.strictEqual(result.status, 0, result.stderr);
}

function commit(repo, files, message = 'c') {
  for (const [file, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
    fs.writeFileSync(path.join(repo, file), content);
  }
  git(repo, 'add', '-A');
  git(repo, 'commit', '-qm', message);
}

function run(repo, args = [], input = '') {
  const result = spawnSync('node', [SCRIPT, '--json', ...args], { cwd: repo, encoding: 'utf8', input });
  assert.strictEqual(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

const referencing = report => report.references.map(entry => entry.file).sort();

console.log('\n=== blast-radius ===\n');

test('JS/TS: 마지막 경로 조각이 같은 require·import 만 잡는다', repo => {
  git(repo, 'init', '-q');
  commit(repo, {
    'src/price.ts': 'export const a = 1;\n',
    'src/cart.ts': "import { a } from './price';\n",
    'src/legacy.js': "const p = require('../src/price.js');\n",
    'src/other.ts': "import { b } from './price-list';\n",
  });
  fs.writeFileSync(path.join(repo, 'src/price.ts'), 'export const a = 2;\n');
  assert.deepStrictEqual(referencing(run(repo)), ['src/cart.ts', 'src/legacy.js']);
});

test('Python: from·import, 여러 줄 괄호, 패키지 __init__ 을 잡는다', repo => {
  git(repo, 'init', '-q');
  commit(repo, {
    'app/pricing.py': 'A = 1\n',
    'app/tax/__init__.py': 'B = 1\n',
    'app/cart.py': 'from app.pricing import A\n',
    'app/order.py': 'from app import (\n    models,\n    pricing,\n)\n',
    'app/bill.py': 'import app.tax\n',
    'app/note.py': '# pricing 은 여기서 쓰지 않는다\n',
  });
  assert.deepStrictEqual(referencing(run(repo, ['app/pricing.py', 'app/tax/__init__.py'])), ['app/bill.py', 'app/cart.py', 'app/order.py']);
});

test('Rust: use·mod·경로 호출과 크레이트 lib.rs 를 잡는다', repo => {
  git(repo, 'init', '-q');
  commit(repo, {
    'crates/price-core/src/lib.rs': 'pub mod rate;\n',
    'crates/price-core/src/rate.rs': 'pub fn get() {}\n',
    'crates/app/src/main.rs': 'use price_core::rate;\nfn main() { rate::get() }\n',
    'crates/app/src/note.rs': '// rate 는 여기서 쓰지 않는다\n',
  });
  assert.deepStrictEqual(referencing(run(repo, ['crates/price-core/src/rate.rs'])), ['crates/app/src/main.rs', 'crates/price-core/src/lib.rs']);
  assert.deepStrictEqual(referencing(run(repo, ['crates/price-core/src/lib.rs'])), ['crates/app/src/main.rs']);
});

test('함께 바뀌던 파일을 세고, 지원하지 않는 확장자는 숨기지 않는다', repo => {
  git(repo, 'init', '-q');
  commit(repo, { 'menu.go': '1', 'menu_data.txt': '1', 'README.md': '1' });
  commit(repo, { 'menu.go': '2', 'menu_data.txt': '2' });
  const report = run(repo, ['menu.go']);
  assert.deepStrictEqual(report.coChanged[0], { file: 'menu_data.txt', count: 2, changed: 'menu.go' });
  assert.deepStrictEqual(report.unsupported, ['menu.go']);
});

test('새 파일과 공백 있는 경로도 변경으로 본다. --stdin 으로 목록을 받는다', repo => {
  git(repo, 'init', '-q');
  commit(repo, { 'my dir/use it.js': "require('./new one');\n" });
  fs.writeFileSync(path.join(repo, 'my dir/new one.js'), '');
  assert.deepStrictEqual(referencing(run(repo)), ['my dir/use it.js']);
  assert.deepStrictEqual(referencing(run(repo, ['--stdin'], 'my dir/new one.js\n')), ['my dir/use it.js']);
});

console.log(`\nPassed: ${passed}`);
console.log(`Failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
