<div align="center">

# my_harness_for_claude_code

**A Claude Code harness that installs only the skills you pick**

[![License](https://img.shields.io/github/license/TeiNam/my_harness_for_claude_code)](LICENSE)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

![Claude Code](https://img.shields.io/badge/Claude%20Code-D97757?logo=claude&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-5FA04E?logo=nodedotjs&logoColor=white)

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-FFDD00?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/teinam)

[Quick Start](#quick-start) · [What's inside](#whats-inside) · [How it works](#how-it-works) · [Commands](#everyday-commands) · [Docs](#docs)

**English** · [한국어](README.ko.md) · [日本語](README.ja.md)

<img src="docs/assets/demo.gif" alt="Terminal recording: pick development and data workloads in the install.sh menu, assets are linked, and check-drift reports zero drift" width="800">

</div>

A set of agents, skills, slash commands, hooks and rules for Claude Code. Pick the kind of work you do in a menu,
and only what that work needs is linked into `~/.claude/`. It is tuned for one person's daily mix of
Python, Rust and TypeScript development, AWS and Bedrock, data, and writing.

It is optimized for [Orca](https://github.com/stablyai/orca), which runs agents in parallel worktrees, and [ego-browser](https://github.com/citrolabs/ego-lite), which lets them use your signed-in browser. It also works without them.

> [!IMPORTANT]
> This harness is built for a Korean speaker. The install menu and many skills are in Korean, and a rule that is
> always installed makes Claude answer in Korean. To turn that off, delete
> `~/.claude/rules/_harness/common/korean-language.md` after installing.

## Why use it

- **You get only what you pick.** Choose MongoDB and the DynamoDB guide stays out.
- **Edits apply right away.** Assets are symlinks, so the repository is the installed copy.
- **Only risky git commands are stopped.** There are just two hooks. They block commands that skip commit or push checks, and ask before a push to `main`.
- **Two models review separately.** `/cross-review` sends the same change to Claude and Codex, then compares their findings.
- **Expensive models go where they matter.** Each agent has a model tier that fits its job.
- **Your settings survive.** Merging hooks leaves other tools' hooks alone and backs up `settings.json` first.

## Quick Start

You need Node.js 22 or later and [Claude Code](https://code.claude.com/docs). The `~/.claude` folder must already exist.

```bash
git clone https://github.com/TeiNam/my_harness_for_claude_code.git
cd my_harness_for_claude_code
./install.sh
```

Press `space` to select and `enter` to continue. Then check the result.

```bash
npm run check-drift
```

`No drift` means it worked. Skills and commands show up in your next Claude Code session.

To update later, run this. It pulls the repo and keeps the workloads you picked, with no menu (macOS and Linux).

```bash
npm run update
```

> [!NOTE]
> Assets are linked to this clone, so moving or deleting the folder breaks the install. Run `./install.sh --uninstall` first.

<details>
<summary><b>Install without the menu · Windows · Uninstall</b></summary>

```bash
./install.sh --dry-run --all             # preview, change nothing
./install.sh --dev=frontend,python       # frontend + Python backend
./install.sh --cloud=infra --ai=llm      # AWS infrastructure + LLM
./install.sh --all --with-hooks          # everything + hooks
./install.sh --uninstall                 # uninstall
```

Windows needs Developer Mode or administrator rights.

```powershell
.\install.ps1
```

All flags and environment variables are in [docs/install-menu.md](docs/install-menu.md) (Korean).

</details>

## What's inside

| Kind | Count | Contents |
|---|---:|---|
| [Skills](docs/harness-assets.md) | 62 | FastAPI, Rust, React and Vite, Obsidian plugins, AWS and Bedrock, DuckDB and MongoDB, technical docs, slides, LinkedIn content |
| [Commands](docs/COMMAND-REGISTRY.json) | 24 | Planning, review, build fixes, session saving, lessons |
| [Agents](docs/harness-assets.md) | 10 | 2 for code review, 3 for research, 5 for technical writing |
| [Rules](docs/rules-reference/README.md) | 8 | 4 always loaded, 4 loaded only when you touch files of that language |
| [Hooks](hooks/README.md) | 2 | Git checks, subagent brief |
| [MCP](mcp-configs/README.md) | 5 | 2 web search servers, AWS docs, Obsidian, Terraform, all behind one Docker proxy (optional) |

## How it works

<p align="center">
  <img src="docs/assets/workflow.en.svg" alt="You request work and Claude Code writes a plan. Once you approve it, Claude builds. Claude and Codex review separately. Findings are fixed and go back to the build step. When the review passes, the git guard runs, then the pull request is merged and you save the lesson" width="640">
</p>

Nothing is built until you approve the plan, and fixed findings are reviewed again. The git guard runs only if you installed the hooks.

## Everyday commands

| To do this | Use |
|---|---|
| Start work | `/plan`, `/feature-dev` |
| Review code | `/cross-review` (also takes a PR number) |
| Build and test | `/build-fix`, `/rust-test`, `/test-coverage` |
| Clean up and check | `/refactor-clean`, `/security-scan`, `/quality-gate` |
| Keep what you learned | `/lessons`, `/learn`, `/skill-create` |
| Resume a session | `/save-session`, `/resume-session`, `/checkpoint` |

The Codex half of `/cross-review` needs the [codex plugin](docs/plugin.md), installed separately.

## Model routing

Everything runs on Opus. Only the effort level changes: simple work runs at `high`, the rest at `xhigh`.

| Work | Model | Effort |
|---|---|---|
| Coding, design, root-cause analysis, writing | Opus 5.6 | `xhigh` |
| Code review | Opus 5.6 + Codex | `xhigh` |
| Search, lookups, mechanical edits | Opus 5.6 | `high` |
| Problems Opus could not solve, directing several agents | Fable 5.2 | `high` |

The full policy is in [model-routing.md](docs/rules-reference/model-routing.md).

## Docs

Most of these are in Korean.

- [Install menu, flags and environment variables](docs/install-menu.md)
- [Skill and agent catalog, Bedrock workflow](docs/harness-assets.md)
- [Companion plugins](docs/plugin.md)
- [MCP proxy and API keys](mcp-configs/README.md)
- [Hook policy](docs/hooks-policy.md) · [Security notes](SECURITY.md)

## Contributing

This is a personal harness and it changes often. Fork it and take the parts you need.
Tests and code style are in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Skills taken from other projects keep the license in their own folder.
