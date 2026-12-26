# Contributing

This is a personal Claude Code harness, not a published plugin or community resource. Edits, trims, and rewrites happen freely as my workloads evolve.

If you're reading this from a fork: feel free to copy any agents/skills/commands/hooks into your own `~/.claude/` setup. Test changes locally with `node tests/run-all.js` before pushing.

## 검증과 테스트

```bash
npm run lint                      # ESLint
npm test                          # CI 검증 + 전체 테스트 슈트(573개)
node tests/run-all.js             # 테스트만 따로 실행
npm run command-registry:write    # 커맨드 레지스트리 갱신
npm run command-registry:check    # 동기화 상태만 확인 (CI용)
```

`npm test`가 실행하는 CI 검증:

1. `check-unicode-safety` — 보이지 않는 유니코드(태그 블록 / 영-폭 / Hangul Filler 등)와 이모지 차단으로 프롬프트 인젝션 / ASCII smuggling 방어
2. `validate-agents` / `validate-commands` / `validate-rules` / `validate-hooks` — frontmatter·매처 형식 검증
3. `validate-skills` — `SKILL.md` 존재·`name` 필드·`description` 스칼라 형식 점검 (`--strict`로 경고를 에러로 승격)
4. `validate-no-personal-paths` — 배포 대상 경로에 개인 절대 경로가 없는지 확인
5. `generate-command-registry --check` — 커맨드 레지스트리 자동 생성물 동기화 확인
6. `tests/run-all.js` — `tests/**/*.test.js` 전체 실행

## 코드 스타일 (스크립트)

- Node.js >=22, `scripts/` 안에서는 일반 CommonJS 사용
- 자체 스크립트에 TypeScript는 도입하지 않음
- 파일 이름은 소문자 + 하이픈
- 훅 스크립트는 작게 유지하고 단일 책임만 지며, 비치명적 오류 시 항상 exit 0으로 종료해 도구 호출을 막지 않음
