# Rules

## The one rule about rules

**An installed rule without `paths:` frontmatter is loaded into every session of every
project.** `rules/` is therefore a context budget, not a documentation folder. Anything
that is only true *sometimes* — a procedure, a checklist, a policy you consult when the
topic comes up — belongs in `docs/rules-reference/` (this folder) and gets read on demand.

## Structure

```
rules/
├── common/          # ALWAYS loaded, every session. Invariants only, <12KB total.
│   ├── coding-style.md      # immutability, file size, naming
│   ├── git-workflow.md      # branch → commit → push → PR → merge
│   ├── korean-language.md   # output language
│   └── security.md          # secrets, input validation
├── typescript/      # gated on **/*.ts, **/*.tsx
├── python/          # gated on **/*.py
├── rust/            # gated on **/*.rs
└── web/             # gated on **/*.tsx, **/*.css, **/*.html, …

docs/rules-reference/   # NOT installed → costs no context. Read when relevant.
├── testing.md · performance.md · code-review.md
├── development-workflow.md · agents.md · model-routing.md
└── README.md (this file)
```

- **common/** contains universal principles — no language-specific code examples. Two tests
  in `tests/scripts/install/workloads.test.js` enforce the whitelist and the size budget,
  and require every non-common rule file to declare `paths:`.
- **Language directories** hold one `coding-style.md` each: the defaults decided for this
  setup and the skill to load. Anything the model already knows stays out — a rule loads
  every time a matching file is touched.

## Installation

### Option 1: Install Script (Recommended)

There is no rules-only flag. A rule directory is tagged with `workloads:` like any other asset,
so it arrives with the workload that owns it:

```bash
./install.sh --dev=frontend           # rules/typescript/ + rules/web/  (workload: frontend)
./install.sh --dev=python             # rules/python/                   (workload: python-backend)
./install.sh --dev=rust               # rules/rust/                     (workload: rust)
./install.sh --dev=frontend,python    # both
./install.sh --data=python-data       # the python-data-tagged rule file
```

`rules/common/` carries no `workloads:` tag — it is baseline and installs regardless of what you
select. The four language directories are the only ones that exist; see the Structure block above.

### Option 2: Manual Installation

> Copy whole directories, not `/*`: every directory has a `coding-style.md`, so flattening
> them makes one overwrite another.

```bash
# Create the harness rule namespace once.
mkdir -p ~/.claude/rules/_harness

# Install common rules (required for all projects)
cp -r rules/common ~/.claude/rules/_harness/

# Install language-specific rules based on your project's tech stack.
# These four are the only language directories in this harness.
cp -r rules/typescript ~/.claude/rules/_harness/
cp -r rules/python ~/.claude/rules/_harness/
cp -r rules/rust ~/.claude/rules/_harness/
cp -r rules/web ~/.claude/rules/_harness/

# Copy only what your project actually uses — every installed rule costs context.
```

For project-local rules, use the same namespace under the project root:

```bash
mkdir -p .claude/rules/_harness
cp -r rules/common .claude/rules/_harness/
cp -r rules/typescript .claude/rules/_harness/
```

## Rules vs Skills

- **Rules** define standards, conventions, and checklists that apply broadly (e.g., "validate at the boundary", "no hardcoded secrets").
- **Skills** (`skills/` directory) provide deep, actionable reference material for specific tasks (e.g., `rust-patterns`, `fastapi-backend-best-practices`).

Language-specific rule files reference relevant skills where appropriate. Rules tell you *what* to do; skills tell you *how* to do it.

## Adding a New Language

1. Create `rules/<language>/coding-style.md` with a `paths:` block. **Every non-common rule
   file must declare `paths:`**; `tests/scripts/install/workloads.test.js` enforces it.
   ```
   ---
   paths:
     - "**/*.go"
   ---
   ```
2. Write only what this setup decided and the model would not do on its own: the tool to use,
   the default to pick, the skill to load. No tutorials, no examples of standard idioms.
3. Map the folder to a workload in `classifyRulePath` (`scripts/install/workloads.js`).

## Rule Priority

A language rule wins over a common rule when they conflict.
