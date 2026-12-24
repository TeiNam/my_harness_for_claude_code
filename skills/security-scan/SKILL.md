---
name: security-scan
description: Scan Claude Code configuration (.claude/, CLAUDE.md, settings.json, MCP servers, hooks, agent definitions) for vulnerabilities, misconfigurations, and injection risks using AgentShield. Covers which path to scan, known false positives, and what needs approval before --fix or init.
origin: harness
workloads: [core]
---

# Security Scan

[AgentShield](https://github.com/affaan-m/agentshield) scans configuration, not application code. Code goes to `security-audit`.

## Run

```bash
npx ecc-agentshield scan --path . --min-severity high          # a project
npx ecc-agentshield scan --path . --format json > shield.json  # to count and filter
```

Always pass `--path`: without it a project's `.claude/` is scanned but its root `CLAUDE.md` is not. Exit code 2 means critical findings, not a crash. Formats: `terminal`, `json`, `markdown`, `html`, `sarif`.

**`--path ~/.claude` crashes (`EISDIR`) on this harness**, because its assets are symlinks (1.6.0, 2026-12-25). Scan a copy with the links resolved:

```bash
(
  d=$(mktemp -d) && chmod 700 "$d" && trap 'rm -rf "$d"' EXIT   # settings.json can hold secrets
  cp ~/.claude/settings.json "$d/"
  cp -L ~/.claude/CLAUDE.md "$d/" 2>/dev/null
  for part in agents commands hooks; do [ -d ~/.claude/$part ] && cp -RL ~/.claude/$part "$d/$part"; done
  npx ecc-agentshield scan --path "$d" --min-severity high
)
```

## Known false positives

Check these before reporting a grade; they can turn a clean repository into an F.

| Finding | Usually |
|---|---|
| "Hardcoded Azure storage account key" in `package-lock.json` | npm `integrity` hashes |
| "Missing prompt defense: …" | The file lacks a boilerplate paragraph. It matters only for agents that read untrusted content |
| "Hook disables logging: `>/dev/null 2>&1`" | A hook keeping its output out of the transcript |
| Secrets in docs, tests, templates | Example values — confirm by looking at the line, and never print the value |

## What deserves action

`Bash(*)` or other blanket allow rules, real keys in settings or MCP env, hooks that interpolate input into a shell, unpinned `npx -y` MCP servers, and agents that both read the web and write or run code without a reason.

## Changes need approval

- `--fix` rewrites configuration in place. Scan first, show which findings it would change, apply after the user agrees, then scan again and report both grades.
- `init` replaces existing configuration. Run it only where neither `settings.json` nor `CLAUDE.md` exists.
- `--opus`, `--deep`, `--injection` and `--sandbox` send the configuration to a model or execute hooks. Ask first.

Report scanner facts separately from your own judgment: grade, counts after removing false positives, then each real finding with file, risk and exact fix.
