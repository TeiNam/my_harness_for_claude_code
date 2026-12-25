/**
 * scripts/lib/shell-commands.js — 셸 문자열에서 실제로 실행될 명령만 골라내는지 확인한다.
 *
 * Run with: node tests/lib/shell-commands.test.js
 */

const assert = require('assert');
const { parseCommands, parseGit } = require('../../scripts/lib/shell-commands');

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

const words = text => parseCommands(text).map(command => command.words.join(' '));

console.log('\n=== shell-commands ===\n');

test('구분자마다 명령을 나눈다', () => {
  assert.deepStrictEqual(words('a 1 && b 2 || c; d | e & f\ng'), ['a 1', 'b 2', 'c', 'd', 'e', 'f', 'g']);
});

test('따옴표 안의 구분자와 명령은 글자로 본다', () => {
  assert.deepStrictEqual(words(`echo "a && git push" 'b; c'`), ['echo a && git push b; c']);
});

test('따옴표로 싼 옵션도 한 단어로 풀린다', () => {
  assert.deepStrictEqual(parseCommands('git -c "core.hooksPath=/dev/null" commit')[0].words, ['git', '-c', 'core.hooksPath=/dev/null', 'commit']);
});

test('heredoc 본문은 명령이 아니다', () => {
  assert.deepStrictEqual(words("cat > a.md <<'EOF'\ngit push origin main\nEOF\nls"), ['cat', 'ls']);
  assert.deepStrictEqual(words('cat <<-END && ls\n\tgit push\n\tEND\npwd'), ['cat', 'ls', 'pwd']);
});

test('구분자를 따옴표로 싸지 않은 heredoc 은 본문의 치환만 실행된다', () => {
  assert.deepStrictEqual(words('cat <<EOF\ngit push\n$(git push origin main)\nEOF'), ['cat', 'git push origin main']);
  assert.deepStrictEqual(words("cat <<'EOF'\n$(git push origin main)\nEOF"), ['cat']);
  assert.deepStrictEqual(words('cat \\\n<<EOF\n$(git push)\nEOF'), ['cat', 'git push']);
});

test('heredoc 본문의 이스케이프한 백틱과 $( 는 글자다', () => {
  assert.deepStrictEqual(words('cat > a.md <<EOF\n\\`\\`\\`bash\ngit push origin main\n\\`\\`\\`\n\\$(git push)\nEOF\nls'), ['cat', 'ls']);
});

test('셸에 넘긴 heredoc 은 본문이 곧 명령이다', () => {
  assert.deepStrictEqual(words("bash <<'EOF'\ncd x\ngit push origin main\nEOF\nls"), ['bash', 'cd x', 'git push origin main', 'ls']);
  assert.deepStrictEqual(words("bash run.sh <<'EOF'\ngit push\nEOF"), ['bash run.sh']);
});

test("$'…' 안의 \\' 는 문자열을 끝내지 않는다", () => {
  assert.deepStrictEqual(words("git commit -m $'don\\'t; stop' && git push"), ["git commit -m don't; stop", 'git push']);
});

test('산술식의 << 는 heredoc 이 아니다', () => {
  assert.ok(words('(( m = 1 << 3 ))\ngit push').includes('git push'));
  assert.ok(words('echo $((1 << 3))\ngit push').includes('git push'));
});

test('프로세스 치환 안의 명령도 온전히 읽는다', () => {
  assert.ok(words('cat <(git push origin main)').includes('git push origin main'));
});

test('주석은 버리고, 단어 중간의 # 은 남긴다', () => {
  assert.deepStrictEqual(words('ls # git push origin main\necho a#b'), ['ls', 'echo a#b']);
});

test('리다이렉션은 인자가 아니다', () => {
  assert.deepStrictEqual(words('git push > out.log 2>&1 | tail -1'), ['git push', 'tail -1']);
  assert.deepStrictEqual(words('git push &>/dev/null'), ['git push']);
  assert.deepStrictEqual(words('wc -c <<< "git push"'), ['wc -c']);
});

test('명령 치환 안의 명령도 찾는다', () => {
  assert.ok(words('echo $(git push origin main)').includes('git push origin main'));
  assert.ok(words('echo "결과: $(git push origin main)"').includes('git push origin main'));
  assert.ok(words('echo `git push origin main`').includes('git push origin main'));
});

test('치환 안의 heredoc 본문에 따옴표나 괄호가 있어도 뒤의 명령을 찾는다', () => {
  const text = `git commit -m "$(cat <<'EOF'\nfix: don't close (here\nEOF\n)" && git push origin main`;
  assert.ok(words(text).includes('git push origin main'), words(text).join(' | '));
  assert.ok(words('echo $(a (b) c) && ls').includes('ls'));
});

test('작은따옴표 안의 치환은 실행되지 않는다', () => {
  assert.deepStrictEqual(words("echo '$(git push)'"), ['echo $(git push)']);
});

test('괄호, 제어문, 앞에 붙는 실행 도구를 벗긴다', () => {
  assert.deepStrictEqual(words('(cd x && git push)'), ['cd x', 'git push']);
  assert.ok(words('if true; then git push; fi').includes('git push'));
  assert.ok(words('for b in a; do git push origin $b; done').includes('git push origin $b'));
  assert.deepStrictEqual(words('sudo env FOO=1 git push'), ['git push']);
  for (const wrapper of ['env -i', 'env -u X', 'sudo -u bob', 'timeout 60', 'nice -n 5', 'caffeinate -i', 'xargs -n1', 'find . -exec', 'noglob', 'coproc', 'function f {']) {
    assert.deepStrictEqual(words(`${wrapper} git push`), ['git push'], wrapper);
  }
  assert.deepStrictEqual(words('timeout 60 bash -c "git push"'), ['git push']);
  assert.deepStrictEqual(words('timeout 60 npm test'), ['timeout 60 npm test']);
});

test('bash -c 와 eval 의 문자열은 명령으로 읽는다', () => {
  assert.deepStrictEqual(words('bash -lc "cd x && git push"'), ['cd x', 'git push']);
  assert.deepStrictEqual(words("eval 'git push origin main'"), ['git push origin main']);
});

test('앞에 붙은 환경 변수는 env 로 분리한다', () => {
  const [command] = parseCommands('A=1 B="x y" git push');
  assert.deepStrictEqual(command, { env: { A: '1', B: 'x y' }, words: ['git', 'push'] });
});

test('줄 이음과 이스케이프를 처리한다', () => {
  assert.deepStrictEqual(words('git push \\\n  origin main'), ['git push origin main']);
  assert.deepStrictEqual(words('echo a\\ b\\;c'), ['echo a b;c']);
});

test('닫히지 않은 따옴표나 괄호에도 멈추지 않는다', () => {
  for (const broken of ['echo "abc', "echo 'abc", 'echo $(ls', 'echo `ls', 'cat <<EOF\nabc', '\\', '']) {
    assert.ok(Array.isArray(parseCommands(broken)), broken);
  }
});

test('parseGit: 전역 옵션을 건너뛰고 하위 명령을 찾는다', () => {
  const git = parseGit(parseCommands('git -C repo -c user.name=x --no-pager push -u origin main')[0]);
  assert.deepStrictEqual(git, { env: {}, dirs: ['repo'], config: ['user.name=x'], subcommand: 'push', args: ['-u', 'origin', 'main'] });
});

test('parseGit: 경로나 .exe 가 붙은 git 도 git 이다', () => {
  assert.strictEqual(parseGit({ env: {}, words: ['/usr/bin/git', 'push'] }).subcommand, 'push');
  assert.strictEqual(parseGit({ env: {}, words: ['git.exe', 'push'] }).subcommand, 'push');
});

test('parseGit: git 이 아니면 null', () => {
  assert.strictEqual(parseGit({ env: {}, words: ['gitk'] }), null);
  assert.strictEqual(parseGit({ env: {}, words: ['echo', 'git'] }), null);
});

console.log(`\nPassed: ${passed}\nFailed: ${failed}\n`);
process.exit(failed > 0 ? 1 : 0);
