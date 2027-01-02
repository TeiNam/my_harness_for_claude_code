---
description: Extract reusable patterns from the session, self-evaluate quality before saving, and determine the right save location (Global vs Project).
workloads: [core]
---

# /learn - Extract, Evaluate, then Save

Analyze the current session, extract patterns worth keeping, and save them as
skill files — with a quality gate, save-location decision, and
knowledge-placement awareness before writing anything.

## Trigger

Run `/learn` at any point during a session when you've solved a non-trivial
problem.

## What to Extract

Look for:

1. **Error Resolution Patterns** — root cause + fix + reusability
2. **Debugging Techniques** — non-obvious steps, tool combinations
3. **Workarounds** — library quirks, API limitations, version-specific fixes
4. **Project-Specific Patterns** — conventions, architecture decisions, integration patterns

## Process

1. Review the session for extractable patterns
2. Identify the most valuable/reusable insight

3. **Determine save location:**
   - Ask: "Would this pattern be useful in a different project?"
   - **Global** (`~/.claude/skills/<pattern-name>/SKILL.md`): Generic patterns usable across 2+ projects (bash compatibility, LLM API behavior, debugging techniques, etc.)
   - **Project** (`.claude/skills/<pattern-name>/SKILL.md` in the current project): Project-specific knowledge (quirks of a particular config file, project-specific architecture decisions, etc.)
   - When in doubt, choose Global (moving Global → Project is easier than the reverse)
   - One folder per skill, and the file is named `SKILL.md`. Claude Code does not document loading a loose `.md` file or a folder one level deeper, so a skill saved that way may never load

4. Draft the skill file using this format:

```markdown
---
name: pattern-name
description: "Under 130 characters"
user-invocable: false
origin: auto-extracted
---

# [Descriptive Pattern Name]

**Extracted:** [Date]
**Context:** [Brief description of when this applies]

## Problem
[What problem this solves - be specific]

## Solution
[The pattern/technique/workaround - with code examples]

## When to Use
[Trigger conditions]
```

5. **Quality gate — Checklist + Holistic verdict**

   ### 5a. Required checklist (verify by actually reading files)

   Execute **all** of the following before evaluating the draft:

   - [ ] Grep `~/.claude/skills/` and relevant project `.claude/skills/` files by keyword to check for content overlap
   - [ ] Check MEMORY.md (both project and global) for overlap
   - [ ] Consider whether appending to an existing skill would suffice
   - [ ] Confirm this is a reusable pattern, not a one-off fix

   ### 5b. Holistic verdict

   Synthesize the checklist results and draft quality, then choose **one** of the following:

   | Verdict | Meaning | Next Action |
   |---------|---------|-------------|
   | **Save** | Unique, specific, well-scoped | Proceed to Step 6 |
   | **Improve then Save** | Valuable but needs refinement | List improvements → revise → re-evaluate (once) |
   | **Absorb into [X]** | Should be appended to an existing skill | Show target skill and additions → Step 6 |
   | **Drop** | Trivial, redundant, or too abstract | Explain reasoning and stop |

**Guideline dimensions** (informing the verdict, not scored):

- **Specificity & Actionability**: Contains code examples or commands that are immediately usable
- **Scope Fit**: Name, trigger conditions, and content are aligned and focused on a single pattern
- **Uniqueness**: Provides value not covered by existing skills (informed by checklist results)
- **Reusability**: Realistic trigger scenarios exist in future sessions

6. **Verdict-specific confirmation flow**

- **Improve then Save**: Present the required improvements + revised draft + updated checklist/verdict after one re-evaluation; if the revised verdict is **Save**, save after user confirmation, otherwise follow the new verdict
- **Save**: Present save path + checklist results + 1-line verdict rationale + full draft → save after user confirmation
- **Absorb into [X]**: Present target path + additions (diff format) + checklist results + verdict rationale → append after user confirmation
- **Drop**: Show checklist results + reasoning only (no confirmation needed)

7. Save / Absorb to the determined location, then confirm it loads: a new session lists the skill by name

## Output Format for Step 5

```
### Checklist
- [x] skills/ grep: no overlap (or: overlap found → details)
- [x] MEMORY.md: no overlap (or: overlap found → details)
- [x] Existing skill append: new file appropriate (or: should append to [X])
- [x] Reusability: confirmed (or: one-off → Drop)
- [x] Layout: Skill Layout Rules 1–7 checked (or: rule N → fix)

### Verdict: Save / Improve then Save / Absorb into [X] / Drop

**Rationale:** (1-2 sentences explaining the verdict)
```

## Skill Layout Rules

Anthropic 스킬 작성 가이드(2026-10 개정) 기준. 저장 전에 하나씩 확인한다.

1. **목차** — 100줄 넘는 참고 파일은 맨 위에 `## Contents` 를 둔다. Claude 는 긴 파일의 앞부분만 보고 더 읽을지 정한다.
2. **자유도** — 단계마다 "다르게 하면 무슨 일이 생기나"를 묻는다. 정답이 여러 개면 목표만 주고, 돈·삭제·배포·마이그레이션처럼 되돌리기 어려우면 스크립트나 "이 명령 그대로"로 잠근다.
3. **모델** — 최신 모델에는 과한 MUST·대문자 강조가 역효과고, Haiku 는 100줄 아래 규칙과 트리거 없는 description 을 놓치고, Haiku 5.5 는 스킬을 스스로 잘 부르지 않는다(위험 작업 스킬은 description 맨 앞에 "Use before …" 트리거). 핵심 안전 규칙은 앞쪽에 두고, 하네스 스킬이면 `npm run eval:skills -- --model haiku|sonnet|opus` 로 스킬 있음/없음을 비교한다(케이스는 `evals/skills/`). 공유할 스킬이면 검증한 모델을 본문 첫머리에 적는다.
4. **1단계 참조** — SKILL.md ≤ 500줄, 세부는 파일로 빼되 모든 파일을 SKILL.md 에서 직접 링크한다(파일→파일 사슬 금지).
5. **체크리스트** — 순서가 중요한 긴 작업에만 단계 목록을 주고, 검증 실패 시 "N단계로 돌아가라"를 넣는다.
6. **검사-수정 루프** — 산출물을 기준(스타일 가이드·rubric·테스트)과 대조→수정→재검사하고, 통과해야 끝낸다.
7. **설치 명시** — 스크립트·라이브러리를 쓰면 정확한 설치 명령을 실행 직전에 적는다("이미 있으면 건너뛴다").

하네스 `skills/` 에 둘 때는 `node scripts/ci/validate-skills.js` 가 1·4번을 검사하고, `--fix-toc` 가 목차를 넣는다.

## Design Rationale

The quality gate uses a checklist-based holistic verdict system rather than a
numeric scoring rubric. Modern frontier models have strong contextual judgment —
forcing rich qualitative signals into numeric scores loses nuance and can
produce misleading totals. The holistic approach lets the model weigh all
factors naturally, while the explicit checklist ensures no critical check is
skipped.

## Notes

- Don't extract trivial fixes (typos, simple syntax errors)
- Don't extract one-time issues (specific API outages, etc.)
- Focus on patterns that will save time in future sessions
- Keep skills focused — one pattern per skill
- When the verdict is Absorb, append to the existing skill rather than creating a new file
