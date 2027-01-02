#!/usr/bin/env node
/**
 * diff 밖의 영향권을 찾는다: 바뀐 파일을 참조하는 파일, 과거에 함께 바뀌던 파일.
 * `/cross-review` 가 두 리뷰어에게 넘길 "참조 대상" 목록을 만들 때 쓴다.
 *
 *   node scripts/blast-radius.js [--json] [--stdin | <file>...]
 *
 * 파일을 주지 않으면 HEAD 대비 변경분과 새 파일을 쓴다. `--stdin` 은 한 줄에 하나씩 읽는다.
 * 이름으로 찾는 힌트라 거짓 양성이 있다. 동적 import·리플렉션·문자열 참조는 못 잡는다.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const MAX_REFERENCES = 20;
const MAX_CO_CHANGED_PER_FILE = 5;
const MAX_COMMIT_FILES = 20; // 이보다 큰 커밋은 일괄 변경이라 함께 바뀐 근거가 못 된다
const MAX_SOURCE_BYTES = 1024 * 1024;
const GIT_MAX_BUFFER = 256 * 1024 * 1024;

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parentName = file => path.posix.basename(path.posix.dirname(file));

const LANGUAGES = [
  {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mts', '.cts', '.vue', '.svelte'],
    moduleName: (file, stem) => (stem === 'index' ? parentName(file) : stem),
    pattern: name => new RegExp(`(?:\\brequire|\\bfrom|\\bimport)\\s*\\(?\\s*['"\`](?:[^'"\`]*/)?${name}(?:\\.\\w+)?['"\`]`),
  },
  {
    extensions: ['.py', '.pyi'],
    moduleName: (file, stem) => (stem === '__init__' ? parentName(file) : stem),
    pattern: name => new RegExp(`^[ \\t]*(?:from|import)[ \\t][^\\n]*\\b${name}\\b|^[ \\t]*from[ \\t]+\\S+[ \\t]+import[ \\t]*\\([^)]*\\b${name}\\b`, 'm'),
  },
  {
    extensions: ['.rs'],
    moduleName: (file, stem) => {
      if (stem === 'mod') return parentName(file);
      if (stem === 'lib') return parentName(path.posix.dirname(file)).replace(/-/g, '_');
      return stem;
    },
    pattern: name => new RegExp(`^[^/\\n]*\\b(?:use|mod)\\b[^;]*\\b${name}\\b|^[^/\\n]*\\b${name}::`, 'm'),
  },
];

function git(args) {
  const result = spawnSync('git', args, { encoding: 'utf8', maxBuffer: GIT_MAX_BUFFER });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`git ${args[0]} 실패: ${result.stderr.trim()}`);
  return result.stdout;
}

const splitNul = text => text.split('\0').filter(Boolean);
const languageOf = file => LANGUAGES.find(language => language.extensions.includes(path.posix.extname(file)));

function changedFiles() {
  return [...splitNul(git(['diff', '--name-only', '-z', 'HEAD'])), ...splitNul(git(['ls-files', '--others', '--exclude-standard', '-z']))];
}

function readSource(file) {
  try {
    return fs.statSync(file).size > MAX_SOURCE_BYTES ? '' : fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return ''; // 추적 중이지만 작업 트리에서 지운 파일
    throw error;
  }
}

function findReferences(changed) {
  const targets = changed.filter(languageOf).map(file => {
    const language = languageOf(file);
    const name = language.moduleName(file, path.posix.basename(file, path.posix.extname(file)));
    return { file, language, regex: language.pattern(escapeRegExp(name)) };
  });
  if (targets.length === 0) return [];

  const candidates = splitNul(git(['ls-files', '--cached', '--others', '--exclude-standard', '-z']));
  return [...new Set(candidates)]
    .filter(file => !changed.includes(file) && targets.some(target => target.language === languageOf(file)))
    .flatMap(file => {
      const source = readSource(file);
      const hits = targets.filter(target => target.language === languageOf(file) && target.regex.test(source));
      return hits.length > 0 ? [{ file, changed: hits.map(hit => hit.file) }] : [];
    });
}

function findCoChanged(changed) {
  return changed.flatMap(target => {
    // --full-diff 가 없으면 경로로 고른 커밋에서 그 파일 하나만 나와 항상 빈 결과가 된다.
    const log = git(['log', '--full-diff', '--format=%x01', '--name-only', '-z', '--', target]);
    const counts = log
      .split('\x01')
      .map(block => splitNul(block).map(file => file.trim()).filter(Boolean))
      .filter(files => files.length > 1 && files.length < MAX_COMMIT_FILES)
      .flat()
      .filter(file => !changed.includes(file))
      .reduce((map, file) => map.set(file, (map.get(file) || 0) + 1), new Map());
    return [...counts]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, MAX_CO_CHANGED_PER_FILE)
      .map(([file, count]) => ({ file, count, changed: target }));
  });
}

function render(report) {
  const shown = report.references.slice(0, MAX_REFERENCES);
  const hidden = report.references.length - shown.length;
  return [
    `변경 파일 ${report.changed.length}개`,
    `\n참조하는 파일 (${report.references.length})`,
    ...shown.map(entry => `  ${entry.file}  <- ${entry.changed.join(', ')}`),
    ...(hidden > 0 ? [`  … ${hidden}개를 잘랐다. 전체는 --json`] : []),
    `\n함께 바뀌던 파일 (변경 파일마다 상위 ${MAX_CO_CHANGED_PER_FILE}개)`,
    ...report.coChanged.map(entry => `  ${entry.count}회 ${entry.file}  <- ${entry.changed}`),
    ...(report.unsupported.length > 0 ? [`\n참조를 검사하지 못한 변경 파일 (지원하지 않는 확장자)`, ...report.unsupported.map(file => `  ${file}`)] : []),
  ].join('\n');
}

function main(argv) {
  const files = argv.filter(arg => !arg.startsWith('--'));
  const given = argv.includes('--stdin') ? fs.readFileSync(0, 'utf8').split('\n').filter(Boolean) : files;
  process.chdir(git(['rev-parse', '--show-toplevel']).trim());

  const changed = [...new Set(given.length > 0 ? given : changedFiles())];
  const report = {
    changed,
    references: findReferences(changed),
    coChanged: findCoChanged(changed),
    unsupported: changed.filter(file => !languageOf(file)),
  };
  console.log(argv.includes('--json') ? JSON.stringify(report, null, 2) : render(report));
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`blast-radius: ${error.message}`);
  process.exit(1);
}
