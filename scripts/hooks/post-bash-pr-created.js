#!/usr/bin/env node
'use strict';

const MAX_STDIN = 1024 * 1024;
let raw = '';

function run(rawInput) {
  try {
    const input = typeof rawInput === 'string' ? JSON.parse(rawInput) : rawInput;
    const cmd = String(input.tool_input?.command || '');

    // gh(GitHub: /pull/N) 와 gt(Gitea: /pulls/N) 레포가 공존한다
    const cli = cmd.match(/\b(gh|gt)\s+pr\s+create\b/)?.[1];
    if (cli) {
      const out = String(input.tool_output?.output || '');
      const match = out.match(/https?:\/\/([^/\s"']+)\/([^/\s"']+\/[^/\s"']+)\/pulls?\/(\d+)/);
      if (match) {
        const [prUrl, host, ownerRepo, prNum] = match;
        // gt 는 --repo 에 HOST/OWNER/REPO 를 받아 여러 Gitea 인스턴스를 구분한다
        const repo = cli === 'gt' ? `${host}/${ownerRepo}` : ownerRepo;
        return {
          stdout: typeof rawInput === 'string' ? rawInput : JSON.stringify(rawInput),
          stderr: [
            `[Hook] PR created: ${prUrl}`,
            `[Hook] To review: ${cli} pr review ${prNum} --repo ${repo}`,
          ].join('\n'),
          exitCode: 0,
        };
      }
    }
  } catch {
    // ignore parse errors and pass through
  }

  return typeof rawInput === 'string' ? rawInput : JSON.stringify(rawInput);
}

if (require.main === module) {
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    if (raw.length < MAX_STDIN) {
      const remaining = MAX_STDIN - raw.length;
      raw += chunk.substring(0, remaining);
    }
  });

  process.stdin.on('end', () => {
    const result = run(raw);
    if (result && typeof result === 'object') {
      if (result.stderr) {
        process.stderr.write(`${result.stderr}\n`);
      }
      process.stdout.write(String(result.stdout || ''));
      process.exit(Number.isInteger(result.exitCode) ? result.exitCode : 0);
      return;
    }

    process.stdout.write(String(result));
  });
}

module.exports = { run };
