#!/usr/bin/env node
/**
 * 명령 두 개 이상을 번갈아 실행해 중앙값·범위·실패 수·기기 부하를 함께 보여 준다.
 *
 *   node ab.js [--runs 7] [--value] "<명령 A>" "<명령 B>" [...]
 *
 * 기본은 명령의 실행 시간(ms)을 잰다. `--value` 를 주면 명령이 stdout 에 마지막으로 찍은 숫자를 쓴다
 * (RTF, 처리량, 벤치마크 스크립트가 직접 잰 시간). 준비 실행 1회는 버린다.
 */

const os = require('os');
const { spawnSync } = require('child_process');

const DEFAULT_RUNS = 7;
const MIN_RUNS = 5;
const BUSY_LOAD_RATIO = 0.5; // 코어의 절반 넘게 쓰이면 측정이 흔들린다
const MAX_OUTPUT = 64 * 1024 * 1024;

function parseArgs(argv) {
  const options = { runs: DEFAULT_RUNS, useValue: false, commands: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--runs') options.runs = Number(argv[(i += 1)]);
    else if (argv[i] === '--value') options.useValue = true;
    else options.commands.push(argv[i]);
  }
  if (!Number.isInteger(options.runs) || options.runs < 1) throw new Error('--runs 는 1 이상의 정수여야 한다');
  if (options.commands.length < 2) throw new Error('비교할 명령을 두 개 이상 준다');
  return options;
}

function measure(command, useValue) {
  const start = process.hrtime.bigint();
  const result = spawnSync(command, { shell: true, encoding: 'utf8', maxBuffer: MAX_OUTPUT });
  const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
  if (result.status !== 0) return { error: (result.stderr || result.error?.message || `exit ${result.status}`).trim().split('\n').pop() };
  if (!useValue) return { value: elapsedMs };
  const numbers = result.stdout.match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi);
  return numbers ? { value: Number(numbers.at(-1)) } : { error: '출력에 숫자가 없다' };
}

function summarize(samples) {
  const values = samples.filter(sample => sample.error === undefined).map(sample => sample.value).sort((a, b) => a - b);
  const errors = samples.filter(sample => sample.error !== undefined).map(sample => sample.error);
  const middle = values.length / 2;
  const median = values.length % 2 ? values[Math.floor(middle)] : (values[middle - 1] + values[middle]) / 2;
  return { median, min: values[0], max: values.at(-1), count: values.length, errors };
}

/** 범위가 겹치면 실행마다 생기는 흔들림과 구분할 수 없다고 본다. */
function verdict(base, other) {
  if (base.errors.length + other.errors.length > 0) return '판단 불가 — 실패한 실행이 있다';
  if (Math.min(base.count, other.count) < MIN_RUNS) return `판단 불가 — ${MIN_RUNS}회 이상 필요하다`;
  const overlaps = base.min <= other.max && other.min <= base.max;
  return overlaps ? '차이 없음 — 범위가 겹친다' : `차이 있음 — A 의 ${(other.median / base.median).toFixed(3)}배`;
}

const format = value => (value === undefined ? '-' : Number(value.toPrecision(4)).toString());
const label = index => String.fromCharCode(65 + index);

function main() {
  const { runs, useValue, commands } = parseArgs(process.argv.slice(2));
  const loadBefore = os.loadavg()[0];
  commands.forEach(command => measure(command, useValue)); // 준비 실행은 버린다

  // 홀수 회차는 순서를 뒤집는다(A B, B A). 시간이 갈수록 느려지는 영향이 한쪽에 쏠리지 않는다.
  const rounds = Array.from({ length: runs }, (_, round) => {
    const order = commands.map((_command, index) => index);
    return (round % 2 ? order.reverse() : order).map(index => ({ index, ...measure(commands[index], useValue) }));
  }).flat();
  const stats = commands.map((_command, index) => summarize(rounds.filter(sample => sample.index === index)));

  console.log(`단위: ${useValue ? '명령이 출력한 값' : 'ms (프로세스 시작 포함)'} · 명령마다 ${runs}회, 번갈아 실행`);
  stats.forEach((stat, index) => {
    console.log(`${label(index)}  중앙값 ${format(stat.median)}  범위 ${format(stat.min)}–${format(stat.max)}  실패 ${stat.errors.length}  | ${commands[index]}`);
    if (stat.errors.length > 0) console.log(`   마지막 오류: ${stat.errors.at(-1)}`);
  });
  stats.slice(1).forEach((stat, index) => console.log(`판정 A 대 ${label(index + 1)}: ${verdict(stats[0], stat)}`));

  const cores = os.availableParallelism();
  console.log(`부하: 시작 전 ${loadBefore.toFixed(1)} / 코어 ${cores}`);
  if (loadBefore > cores * BUSY_LOAD_RATIO) console.log('경고: 다른 작업이 돌고 있다. 끝난 뒤 다시 재거나 부하를 보고에 적는다.');
  process.exitCode = stats.some(stat => stat.errors.length > 0) ? 1 : 0;
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(`ab: ${error.message}`);
    process.exit(2);
  }
}

module.exports = { summarize, verdict };
