'use strict';

/**
 * 셸 문자열에서 실제로 실행될 명령만 골라낸다.
 *
 * 문자열 검색으로 판정하면 커밋 메시지·heredoc 본문·grep 인자에 적힌 글까지 명령으로
 * 착각하고, `git -C dir push` 처럼 모양이 조금 다른 명령은 놓친다.
 */

const path = require('path');

const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
const KEYWORDS = new Set(['if', 'then', 'elif', 'else', 'while', 'until', 'do', '!', '{']);
/** 다른 명령을 대신 실행하는 말. 옵션과 값이 제각각이라, 뒤에 나오는 첫 git·셸까지 건너뛴다. */
const WRAPPERS = new Set(['sudo', 'env', 'time', 'timeout', 'nice', 'nohup', 'stdbuf', 'caffeinate', 'command', 'exec', 'xargs', 'find', 'noglob', 'coproc', 'function']);
const GIT_OPTIONS_WITH_VALUE = new Set(['--git-dir', '--work-tree', '--namespace', '--super-prefix', '--config-env']);

const isGit = word => /^git(\.exe)?$/i.test(path.basename(word));
const isShell = word => /^(bash|sh|zsh)$/.test(path.basename(word));

/** 앞에 붙은 환경 변수·제어문·실행 도구를 벗기고, `bash -c`·`eval` 은 안의 명령으로 바꾼다. */
function toCommands(words) {
  const env = {};
  let isWrapped = false;
  let start = 0;
  for (; start < words.length; start += 1) {
    const word = words[start];
    if (ASSIGNMENT.test(word)) {
      env[word.slice(0, word.indexOf('='))] = word.slice(word.indexOf('=') + 1);
    } else if (WRAPPERS.has(word) && words.slice(start + 1).some(next => isGit(next) || isShell(next))) {
      isWrapped = true;
    } else if (!KEYWORDS.has(word) && !(isWrapped && !isGit(word) && !isShell(word))) {
      break;
    }
  }

  const rest = words.slice(start);
  if (rest.length === 0) return [];
  if (rest[0] === 'eval') return parseCommands(rest.slice(1).join(' '));
  if (isShell(rest[0])) {
    const flag = rest.findIndex(word => /^-[a-z]*c$/.test(word));
    if (flag > 0 && rest[flag + 1]) return parseCommands(rest[flag + 1]);
  }
  return [{ env, words: rest }];
}

/** 스크립트 파일 없이 부른 셸(`bash <<EOF`)인가. 그러면 heredoc 본문이 곧 명령이다. */
function readsScriptFromStdin(words) {
  const [command] = toCommands(words);
  return Boolean(command) && isShell(command.words[0]) && command.words.slice(1).every(word => word.startsWith('-'));
}

/** `$(…)` 나 백틱이 시작되는 자리면 안의 명령과 끝 위치를 준다. 아니면 null. */
function readSubstitution(text, i) {
  if (text[i] === '`') return scan(text, i + 1, '`');
  if (!text.startsWith('$(', i)) return null;
  const arithmeticEnd = text.startsWith('$((', i) ? text.indexOf('))', i) : -1;
  return arithmeticEnd === -1 ? scan(text, i + 2, ')') : { commands: [], end: arithmeticEnd + 1 };
}

/**
 * 줄 끝에서 시작하는 heredoc 본문들을 지나간다. 본문은 글이지만 두 경우에는 실행된다:
 * 셸에 넘긴 본문 전체, 그리고 구분자를 따옴표로 싸지 않은 본문의 `$(…)`·백틱.
 */
function readHeredocs(text, start, heredocs) {
  const commands = [];
  let position = start;
  for (const { delimiter, stripTabs, isQuoted, isScript } of heredocs) {
    const lines = [];
    while (position < text.length) {
      const newline = text.indexOf('\n', position);
      const end = newline === -1 ? text.length : newline;
      const line = text.slice(position, end);
      position = end + 1;
      if ((stripTabs ? line.replace(/^\t+/, '') : line) === delimiter) break;
      lines.push(line);
    }
    const body = lines.join('\n');
    if (isScript) {
      commands.push(...parseCommands(body));
    } else if (!isQuoted) {
      for (let i = 0; i < body.length; i += 1) {
        const inner = body[i] === '\\' ? null : readSubstitution(body, i);
        if (inner) commands.push(...inner.commands);
        if (inner) i = inner.end;
        else if (body[i] === '\\') i += 1; // 이스케이프한 백틱과 `\$(` 는 글자다
      }
    }
  }
  return { commands, end: position };
}

/**
 * `start` 부터 명령을 읽는다. `closer`(치환을 닫는 `)` 나 백틱)를 만나면 거기서 멈춘다.
 * @returns {{ commands: { env: Record<string, string>, words: string[] }[], end: number }}
 */
function scan(text, start, closer) {
  const commands = [];
  let words = [];
  let word = null; // null 이면 단어가 아직 시작되지 않았다
  let isQuoted = false;
  let isRedirectTarget = false;
  let openHeredoc = null; // `<<` 뒤의 구분자를 기다리는 중
  let heredocs = [];
  let depth = 0;

  const append = value => {
    word = (word ?? '') + value;
  };
  const endWord = () => {
    if (word === null) return;
    if (openHeredoc) heredocs.push({ ...openHeredoc, delimiter: word, isQuoted, isScript: readsScriptFromStdin(words) });
    else if (!isRedirectTarget) words.push(word);
    openHeredoc = null;
    isRedirectTarget = false;
    isQuoted = false;
    word = null;
  };
  const endCommand = () => {
    endWord();
    commands.push(...toCommands(words));
    words = [];
    isRedirectTarget = false; // `cat <(…)` 처럼 대상 단어 없이 끝날 수 있다
    openHeredoc = null;
  };
  /** 치환이면 안의 명령을 모으고 끝 위치를, 아니면 글자 하나를 더하고 받은 위치를 돌려준다. */
  const appendExpanded = i => {
    const inner = readSubstitution(text, i);
    if (inner) commands.push(...inner.commands);
    append(inner ? text.slice(i, inner.end + 1) : text[i]);
    return inner ? inner.end : i;
  };

  let i = start;
  for (; i < text.length; i += 1) {
    const char = text[i];
    if (char === closer && depth === 0) break;

    if (char === '\\') {
      i += 1;
      if (text[i] === '\n') continue; // 줄 이음
      isQuoted = true;
      append(text[i] ?? '');
    } else if (char === "'") {
      isQuoted = true;
      const closing = text.indexOf("'", i + 1);
      const end = closing === -1 ? text.length : closing;
      append(text.slice(i + 1, end));
      i = end;
    } else if (text.startsWith("$'", i)) {
      isQuoted = true;
      append('');
      for (i += 2; i < text.length && text[i] !== "'"; i += 1) append(text[i] === '\\' ? (text[(i += 1)] ?? '') : text[i]);
    } else if (char === '"') {
      isQuoted = true;
      append('');
      for (i += 1; i < text.length && text[i] !== '"'; i += 1) {
        if (text[i] === '\\') append(text[(i += 1)] ?? '');
        else i = appendExpanded(i);
      }
    } else if (char === '#' && word === null) {
      const newline = text.indexOf('\n', i);
      i = (newline === -1 ? text.length : newline) - 1;
    } else if (char === '<' || char === '>') {
      if (/^\d+$/.test(word ?? '')) word = null; // `2>` 의 2 는 인자가 아니라 파일 번호다
      endWord();
      if (text.startsWith('<<', i) && text[i + 2] !== '<') {
        const stripTabs = text[i + 2] === '-';
        openHeredoc = { stripTabs };
        i += stripTabs ? 2 : 1;
      } else {
        while (i + 1 < text.length && '<>&|'.includes(text[i + 1])) i += 1;
        isRedirectTarget = true;
      }
    } else if (char === '&' && text[i + 1] === '>') {
      endWord();
    } else if (char === '\n') {
      endCommand();
      if (heredocs.length > 0) {
        const read = readHeredocs(text, i + 1, heredocs);
        commands.push(...read.commands);
        i = read.end - 1;
      }
      heredocs = [];
    } else if (text.startsWith('((', i) && word === null && words.length === 0 && text.includes('))', i)) {
      i = text.indexOf('))', i) + 1; // 산술식
    } else if (';&|()'.includes(char)) {
      if (char === '(') depth += 1;
      if (char === ')' && depth > 0) depth -= 1;
      endCommand();
    } else if (/\s/.test(char)) {
      endWord();
    } else {
      i = appendExpanded(i);
    }
  }
  endCommand();
  return { commands, end: i };
}

/**
 * @param {string} text 셸 명령 문자열
 * @returns {{ env: Record<string, string>, words: string[] }[]} 실행될 단순 명령들
 */
function parseCommands(text) {
  return scan(text, 0, null).commands;
}

/** git 명령이면 전역 옵션과 하위 명령을 나눠 준다. git 이 아니면 null. */
function parseGit({ env, words }) {
  if (!isGit(words[0])) return null;
  const dirs = [];
  const config = [];
  let i = 1;
  for (; i < words.length && words[i].startsWith('-'); i += 1) {
    if (words[i] === '-C') dirs.push(words[(i += 1)] ?? '');
    else if (words[i] === '-c') config.push(words[(i += 1)] ?? '');
    else if (GIT_OPTIONS_WITH_VALUE.has(words[i])) i += 1;
  }
  return { env, dirs, config, subcommand: words[i], args: words.slice(i + 1) };
}

module.exports = { parseCommands, parseGit };
