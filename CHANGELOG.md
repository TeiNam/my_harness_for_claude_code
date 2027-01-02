# Changelog

All notable changes, grouped by commit date.

## 2027-01-02

- refactor!: 쓰지 않는 커맨드 10개 제거, 소셜 스킬 13종 수동 전환 (v0.65.0) (#41) (346c4b5)
- feat: pstack 비교로 찾은 빈틈을 기존 자산 11개에 보강 (v0.64.0) (#40) (6d9f1ce)
- feat: 성능 측정 스킬, 타입 규칙, 테스트 병렬 실행 추가 (v0.63.0) (#39) (70206b8)
- fix: 커맨드 결함 7건 정리 — 영향 범위 검색, 작업 유실 위험, 어긋난 정책 (v0.62.0) (#38) (59a43b6)
- fix(skills): emil 2.x 에서 사라진 스킬 참조와 플러그인 수치 정정 (v0.61.2) (#37) (aa7665e)
- fix: optimize-settings 가 설명 없이 전달된 스킬을 찾아내도록 고침 (v0.61.1) (#36) (d1adb49)
- feat: 메뉴 없이 기존 설치를 갱신하는 --update 추가 (v0.61.0) (#35) (22f5bb1)
- feat: 서브에이전트 동시 실행 상한을 3개에서 5개로 올림 (v0.60.0) (#34) (18b441d)
- feat(skills): create-verification-skill 추가 (v0.59.0) (#33) (f4dd3e7)
- feat: 에러 처리·테스트·문서 규칙을 결과 중심으로 바꾸고 재발 방지·리뷰 검증을 강화 (v0.58.0) (#32) (4510827)
- feat: 모든 작업을 opus xhigh 로, 단순 작업만 high 로 통일 (v0.57.0) (#31) (c2c6d93)

## 2026-12-30

- chore(mcp): mcp-proxy 이미지를 :latest 로 되돌림 (v0.56.1) (#30) (c07536d)
- ci: 액션 미러를 NAS 내부 주소로 받는다 (#29) (2310e37)

## 2026-12-29

- ci: 외부 액션을 Gitea 공개 미러에서 받는다 (#28) [skip ci] (dad91cd)

## 2026-12-28

- docs: LICENSE 에 teinam 저작권 표시 추가 (#27) (76c1bf0)

## 2026-12-26

- feat(skills): README 를 영어 기본에 한국어·일본어판으로 쓰고 데스크톱 앱 녹화법 추가 (v0.56.0) (#26) (e31c758)
- feat(skills): readme-rule 에 사용자 관점 흐름도 한 장 추가, README 에 적용 (v0.55.0) (#25) (89bc8c1)
- fix(install): 설치 메뉴에서 키를 누를 때마다 제목이 겹쳐 찍히던 문제 수정 (v0.54.1) (#24) (9bc6994)
- docs: README 를 트렌딩 방식으로 개편하고 설치 데모 GIF 추가 (#23) (74f6f74)
- feat(skills): readme-rule 히어로를 움직이는 데모 GIF 우선으로 변경 (v0.54.0) (#22) (6526f99)
- fix(skills): readme-rule 에 핵심 기술 배지(최대 5개)를 되살림 (v0.53.1) (#21) (c2abb80)
- feat(skills): readme-rule 을 GitHub 트렌딩 README 방식으로 재작성 (v0.53.0) (#20) (7f2fbee)
- feat: Opus 5.6 공식 블로그 기준으로 검증량·라우팅·스킬 보정 (v0.52.0) (#19) (42fac39)

## 2026-12-25

- chore(changelog): 스쿼시 머지 #17 누락분 정정 (#18) (99df2fa)
- refactor!: 쓰지 않는 에이전트 25개·커맨드 11개·rules 19개·훅 28그룹 제거 (v0.51.0) (#17) (fbe4128)
- refactor: 에이전트 3개와 언어별 rules 를 핵심만 남기고 축소 (v0.50.0) (#16) (d4ac345)
- fix: 코드 리뷰를 2-way 로 고정하고 고장 난 훅·리서치 검색을 고침 (v0.49.0) (#15) (ebc125d)
- chore(changelog): 스쿼시 머지 #13 누락분 정정 (#14) (69c163a)
- refactor(skills): 문서·도구 스킬 7개를 핵심만 남기고 축소, 틀린 내용 정정 (v0.48.0) (#13) (6bf92fc)
- refactor(skills): 개발·데이터 스킬 5개를 핵심만 남기고 축소, 틀린 내용 정정 (v0.47.0) (#12) (ae5050f)
- refactor(skills): 안전·인프라 스킬 6개를 핵심만 남기고 축소, 틀린 내용 정정 (v0.46.0) (#11) (e710421)
- feat: 모델 라인업을 Opus 5.6·Sonnet 5.6 으로 올리고 기본 모델을 Opus 5.6 으로 (v0.45.0) (#10) (10189fb)
- chore(changelog): 스쿼시 머지 #8 누락분 정정 (#9) (41d76ac)
- refactor(skills): 개발 스킬 4개를 형제 자산에 합치고 제거 (v0.44.0) (#8) (1418a8c)
- refactor(skills): 글쓰기·소셜 스킬 7개를 형제 스킬에 합치고 제거 (v0.43.0) (#7) (0b59b37)
- chore(changelog): 스쿼시 머지 #5 누락분 정정 (#6) (747d7d1)
- refactor(skills): 모델이 이미 아는 일반론 스킬 18개 제거 (v0.42.0) (#5) (2fbd232)

## 2026-12-24

- chore(changelog): 스쿼시 머지 #3 누락분 정정 (#4) (1db2285)
- feat: gh(GitHub)·gt(Gitea) 레포 공존 — PR CLI 를 origin 호스트로 고름 (v0.41.0) (#3) (7d94ae5)
- chore(changelog): 스쿼시 머지 #1 누락분 정정 (#2) (4fa3e41)
- ci: GitHub Actions 워크플로를 Gitea Actions(.gitea/workflows)로 이전 (#1) (4e59f21)

## 2026-12-23

- chore(changelog): 스쿼시 머지 #143 누락분 정정 (#144) (5baf162)
- feat(skills): seo-geo-aeo 가 JS 렌더 사이트를 ego-browser 로 렌더링해 확인 (v0.40.0) (#143) (8c851ca)
- chore(changelog): 스쿼시 머지 #141 누락분 정정 (#142) (1d9ad5d)
- fix(skills): 원본 HTML 이 필요한 곳은 curl, 본문 읽기는 WebFetch 로 분리 (v0.39.0) (#141) (1ac46e8)
- chore(changelog): 스쿼시 머지 #139 누락분 정정 (#140) (4ec1274)
- refactor: fetch MCP 참조를 내장 WebFetch 로 전환, 검색은 exa 로 (v0.38.0) (#139) (4ee9e63)
- chore(changelog): 스쿼시 머지 #137 누락분 정정 (#138) (fc0d544)
- chore: 의존성·CI 갱신 — Actions v7, Node 26 CI, engines >=22 (v0.37.0) (#137) (54d0551)
- chore(changelog): 스쿼시 머지 #135 누락분 정정 (#136) (75975d2)
- fix(agents): deep-researcher 에 exa 검색·읽기 툴 추가 (v0.36.0) (#135) (8a812e6)
- chore(changelog): 스쿼시 머지 #133 누락분 정정 (#134) (a5dbd37)
- chore(mcp): 프록시에서 time·fetch 제거 — exa·aws-documentation·terraform·obsidian 4개만 유지 (v0.35.0) (#133) (5b8b933)
- chore(changelog): 스쿼시 머지 #131 누락분 정정 (#132) (0e75873)
- chore(mcp): 프록시에서 context7 제거, 문서 조회를 WebFetch 경로로 전환 (v0.34.0) (#131) (2f51473)
- chore(changelog): 스쿼시 머지 #129 누락분 정정 (#130) (ee4fd6c)
- chore(mcp): 프록시에서 github MCP 제거 (v0.33.0) (#129) (58597d2)
- chore(changelog): 스쿼시 머지 #127 누락분 정정 (#128) (3a30681)
- chore(mcp): 프록시에서 brave-search 제거 (v0.32.0) (#127) (6ca53f2)
- chore(changelog): 스쿼시 머지 #125 누락분 정정 (#126) (bdc790f)
- chore(mcp): mcp-proxy v1.8.0·terraform-mcp-server 1.4.1 로 올리고 버전 고정 (v0.31.4) (#125) (b77aaad)

## 2026-12-19

- chore(changelog): 스쿼시 머지 #123 누락분 정정 (#124) (a63b00c)
- fix: 스킬 감사 잔여 불일치 정리 (v0.31.3) (#123) (aa7a77b)
- chore(changelog): 스쿼시 머지 #121 누락분 정정 (#122) (22f42ca)
- fix(skills): 프론트·인프라·미디어 스킬 감사 결함 수정 (v0.31.2) (#121) (87a51d9)
- chore(changelog): 스쿼시 머지 #119 누락분 정정 (#120) (37d0542)
- fix(skills): Python·AI·AWS 스킬 감사 결함 수정 (v0.31.1) (#119) (239c7d5)
- chore(changelog): 스쿼시 머지 #117 누락분 정정 (#118) (b34c94d)
- fix(skills): DB·글쓰기·소셜 스킬 감사 결함 수정 (v0.31.0) (#117) (89b54ce)
- chore(changelog): 스쿼시 머지 #115 누락분 정정 (#116) (7c24fb9)
- fix(skills): 위험도 높은 스킬 결함 3건 수정 (v0.30.4) (#115) (fa50e0c)
- chore(changelog): 스쿼시 머지 #113 누락분 정정 (#114) (1eb18ad)
- fix(hooks): 래퍼의 자식 실패 경로를 exit 0 으로 (v0.30.3) (#113) (9fed779)
- chore(changelog): 스쿼시 머지 #111 누락분 정정 (#112) (a00fe9b)
- fix: prompt-audit 지적 사항 반영 (v0.30.2) (#111) (5f34246)

## 2026-12-18

- chore(changelog): 스쿼시 머지 #109 누락분 정정 (#110) (205a97e)
- docs: 플러그인 업데이트(2026-12-18) 후 상시 토큰 비용 재측정 반영 (#109) (cceeb8c)
- chore(changelog): 스쿼시 머지 #107 누락분 정정 (#108) (e16d3f9)
- fix(commands): cross-review 의 diff 수집·codex 호출 결함 수정 (v0.30.1) (#107) (c586dbb)
- chore(changelog): 스쿼시 머지 #105 누락분 정정 (#106) (57af916)
- fix(skills): obsidian-plugin-develop 예제 버그 3건 수정 + 린터 0.6.0·타입 1.16.0 기준 보정 (v0.30.0) (#105) (2601103)

## 2026-12-17

- chore(changelog): 스쿼시 머지 #103 누락분 정정 (#104) (b195dfd)
- ci: test 워크플로에 eslint 단계 추가 (#103) (253d3a4)
- chore(changelog): 스쿼시 머지 #101 누락분 정정 (#102) (26f7679)
- fix: eslint no-unused-vars 11건 정리 — 미사용 테스트 헬퍼 삭제 (#101) (0d7f5af)
- chore(changelog): 스쿼시 머지 #99 누락분 정정 (#100) (b9514f4)
- chore: npm 의존성 최신화 — eslint 10, @types/node 26 (v0.29.1) (#99) (1561a34)
- chore(changelog): 스쿼시 머지 #97 누락분 정정 (#98) (d6b11b1)
- docs: plugin.md 에 REA 7.2.0 업그레이드 절차(Ghidra 12.2 네이티브 빌드·npx 핀 복원) 기록 (#97) (d1269f9)
- chore(changelog): 스쿼시 머지 #95 누락분 정정 (#96) (b44d8e6)
- docs: README 동반 플러그인 표를 설치된 13종 + 외부 설치(REA·ego-browser 등)로 갱신 (#95) (f002691)
- chore(changelog): 스쿼시 머지 #93 누락분 정정 (#94) (c42d1b4)
- docs: plugin.md 목록에 REA 를 14번 항목으로 추가 (#93) (c691581)
- chore(changelog): 스쿼시 머지 #91 누락분 정정 (#92) (165cba0)
- refactor: 겹치는 스킬 26개 정리, 브라우저 1순위 ego-browser (v0.29.0) (#91) (b465ac9)
- chore(changelog): 스쿼시 머지 #89 누락분 정정 (#90) (2e437e6)
- docs: aws-architecture-diagram 상시 비용을 설치 후 실측값으로 갱신 (#89) (3875442)
- chore(changelog): 스쿼시 머지 #87 누락분 정정 (#88) (63e2f04)
- docs: 동반 플러그인 목록에 aws-architecture-diagram 추가 (#87) (36e153a)

## 2026-12-13

- chore(changelog): 스쿼시 머지 #85 누락분 정정 (#86) (b8cd9ab)
- feat(skills): Cloudflare security-audit 스킬 벤더링 (v0.28.0) (#85) (b604306)

## 2026-12-11

- chore(changelog): 스쿼시 머지 #83 누락분 정정 (#84) (aaba594)
- feat(skills): readme-rule 에 상단 구성(한 문장 설명·데모·Quick Start) 추가 (v0.27.0) (#83) (fa1f4bc)

## 2026-12-07

- chore(changelog): 스쿼시 머지 #81 누락분 정정 (#82) (6f9d65b)
- docs: 동반 플러그인 목록을 현재 설치 12종으로 갱신 (#81) (b1d8877)

## 2026-12-04

- chore(changelog): 스쿼시 머지 #79 누락분 정정 (#80) (86d0756)
- feat(skills): rust-patterns 에 AI 생성 Rust 코드 설계 점검 보강 (v0.26.0) (#79) (b9fc555)

## 2026-11-15

- chore(changelog): 스쿼시 머지 #77 누락분 정정 (#78) (94211fb)
- feat: Fable 5.2 역할 정의·운영 스킬 + 현재 세대 모델만 쓰도록 고정 (v0.25.0) (#77) (ec12330)

## 2026-11-13

- chore(changelog): 스쿼시 머지 #75 누락분 정정 (#76) (b8808e0)
- feat(skills): obsidian-plugin-develop 를 2026-11 공식 문서·리뷰 린터 기준으로 갱신 (v0.24.0) (#75) (9437726)

## 2026-11-03

- chore(changelog): 스쿼시 머지 #73 누락분 정정 (#74) (17bbb5f)
- feat(rules): 의존성은 항상 최신 stable, Python 은 항상 uv (v0.23.0) (#73) (436f820)
- chore(changelog): 스쿼시 머지 #71 누락분 정정 (#72) (da13266)
- docs(model-routing): Haiku 5.5 핀 적용·검증 결과 반영 (#71) (25c857b)
- chore(changelog): 스쿼시 머지 #69 누락분 정정 (#70) (2bf524b)
- perf(agents): 5.5 공식 프롬프트 지침 반영 — haiku 에이전트 effort medium, docs-lookup 검색 유도 (v0.22.0) (#69) (885dc2c)
- chore(changelog): 스쿼시 머지 #67 누락분 정정 (#68) (bd45a7f)
- perf(skills): Haiku 5.5 대응 — 위험 작업 스킬 트리거 전진 배치, 문서 Haiku 5.5 반영 (v0.21.0) (#67) (bad9ec8)
- chore(changelog): 스쿼시 머지 #65 누락분 정정 (#66) (96a9f8d)
- perf(skills): Opus 5.5·Sonnet 5.5·Haiku 4.5 실측 기반 스킬 튜닝 + eval 러너 (v0.20.0) (#65) (3635f52)

## 2026-11-02

- chore(changelog): 스쿼시 머지 #63 누락분 정정 (#64) (0c70283)
- fix(skills): 스킬 점검 남은 위험 조치 — 규칙 2·5·6 전수 정독, 설치 명령 검증, CI 추가 (v0.19.0) (#63) (f1ed587)
- chore(changelog): 스쿼시 머지 #61 누락분 정정 (#62) (7ccca8d)
- feat(skills): Anthropic 스킬 작성 규칙(2026-10) 기준 전체 스킬 점검·보완 (v0.18.0) (#61) (4ce6ba7)

## 2026-10-08

- chore(changelog): 스쿼시 머지 #59 누락분 정정 (#60) (8c893c1)
- feat: korean-language 상시 설치 + readme-rule 스킬화 (v0.17.0) (#59) (727cbc1)

## 2026-10-07

- chore(changelog): 스쿼시 머지 #57 누락분 정정 (#58) (a22e8d4)
- chore: 모델 라인업을 Sonnet 5.5 로 갱신 (v0.16.0) (#57) (ff9da22)

## 2026-09-25

- chore(changelog): 스쿼시 머지 #55 누락분 정정 (#56) (9826112)
- fix(cross-review): 동반변경 분석이 항상 빈 결과를 내던 문제 수정 (v0.15.1) (#55) (18211cc)
- chore(changelog): 스쿼시 머지 #53 누락분 정정 (#54) (1b7110c)
- refactor: humanize-korean 을 im-not-ai 플러그인으로, archify 를 skills CLI 로 이관 + eli5 등록 (v0.15.0) (#53) (5dea8cc)
- chore(changelog): 스쿼시 머지 #51 누락분 정정 (#52) (16bf237)
- fix(claude-api): 예제의 content[0] 위치 가정 제거 + Haiku 절감률·end_turn 주석 정정 (v0.14.1) (#51) (605d82f)
- chore(changelog): 스쿼시 머지 #49 누락분 정정 (#50) (dfb9cf8)
- feat(model-routing): Opus 5.5 / Fable 5.1 라인업 반영 + Bedrock 별칭·effort 함정 정리 (v0.14.0) (#49) (4b4ea92)

## 2026-09-20

- feat(skills): 외부 출처 스킬 4개 소스 상류 동기화 (v0.13.0) (#48) (f3e547b)

## 2026-09-10

- feat(obsidian): 커뮤니티 플러그인 패스 기준을 2026-09 현행으로 동기화 (v0.12.0) (#47) (13c4950)

## 2026-09-09

- chore(changelog): 스쿼시 머지 #43·#44·#45 누락분 정정 (#46) (f07b21f)
- feat(model-routing): Fable 5 라우팅 반영 — per-call judge 계단 + 세션 모델 인지 (v0.11.0) (#45) (e1a43f3)

## 2026-09-02

- feat(humanize): 상류 im-not-ai v2.3.2 동기화 — route_hint 3경로 + 의미 함축 방지 게이트 (v0.10.0) (#44) (962f353)

## 2026-09-01

- feat(fastapi): Swagger 태그·요약·그룹 규율과 JWT 인증 누락 방지를 넣는다 (v0.9.0) (#43) (0417bcb)
- chore(lessons): 2026-09-01 세션 실수 6건 기록 + 비밀값 마스킹을 상시 규칙으로 승격 (v0.8.0) (#42) (e4a74aa)

## 2026-08-30

- feat: 브라우저 경로를 "Orca 1순위 → 실패 시 Playwright" 두 갈래로 확정 (v0.7.0) (#41) (96354e1)
- feat: 브라우저 컨트롤을 Orca 임베디드 브라우저로 라우팅 (v0.6.0) (#40) (49e6829)
- docs(mcp): Orca 안에서는 임베디드 브라우저가 playwright MCP 를 대체한다 (#39) (93bca8d)
- fix(mcp): playwright 를 번들 chromium 으로 고정 (v0.5.2) (#38) (ae2a200)
- fix(mcp): mcp-proxy v2 스키마 대응 + 재구축 절차 기록 (v0.5.1) (#37) (31b0476)
- docs: 동반 플러그인 6종 재편(obsidian·karpathy 제거, easy-rdbms 추가) + 범프 적용 범위 명확화 (#36) (c004b70)
- chore(release): VERSION 파일도 0.5.0 으로 + 릴리스 필수 3종을 CLAUDE.md 에 명기 (#35) (99c63fb)
- chore(release): v0.5.0 — 서브에이전트 위임 전환 반영 (#34) (0894563)
- feat: 서브에이전트를 적극 위임으로 전환하고 하네스·플러그인을 상속시킨다 (#33) (13f0438)

## 2026-08-16

- docs: RDBMS 제거·훅 축소 이후의 문서 동기화 + 깨진 링크 5건 복구 (#32) (e717a9c)
- refactor: RDBMS 자산을 하네스에서 제거 (별도 플러그인으로 분리) (#31) (bcb4bcb)
- docs: CLAUDE.md 를 결론만 남기고 41% 줄임 (근거·이력은 docs/ 로) (#30) (6d7d0ed)
- feat(install): 설치가 minimal 프로파일을 명시하고 settings.json 점검 도구 추가 (#29) (784dbc3)
- refactor(hooks): 코어 스택을 2그룹으로 줄이고 죽은 스크립트 7개 제거 (#28) (00a9dc6)

## 2026-08-15

- docs: 낡은 문서 4개 갱신 — rules-reference 유령 언어, hooks 코어/옵트인, 자산 카운트 (#27) (a525462)
- docs: README 사실 오류 9건 + 윤문 34건, .gitignore 정리 (#26) (54f9b9e)
- docs: 오케스트레이션 담당 확정 — Orca 우선, 없으면 ultracode (#25) (cfb6596)
- chore: 생성된 AGENTS.md 제거 + gitignore (#24) (5041a86)
- refactor: 코어 훅 7→6그룹 (post:bash 옵트인화) + readme-rule 후원 배지 규칙 제거 (#23) (6322481)
- docs: 제거된 자기진화 스택 참조 정리 + lock version 동기화 (#22) (f7ad493)

## 2026-08-14

- chore(install): 0.4.0 재설치 + Orca 의존성 문서 + MCP 통짜 빌드 함정 기록 (#21) (89af6cc)
- chore(plugins): motion-creative·scroll-world·rust-analyzer-lsp 제거 (#20) (92c097e)
- feat(install): 메뉴 baseline 에 글쓰기·기술문서 포함 (#19) (c83a2e6)
- refactor: 하네스 최소화 — 훅 30→7, 상시 rule 15.4k→1.8k tok, Orca 역할 분리, 루프 제어 (#18) (4be1e39)

## 2026-08-04

- refactor(agents): 모델 티어를 "박스가 열려 있는가" 기준으로 재정렬 (#17) (5803867)
- chore(tests): subagent-budget 테스트 포맷 정리 (#16) (c89fd0e)

## 2026-08-03

- fix(hooks): 리뷰 에이전트에는 findings 압박 없는 예산 브리프 적용 (#15) (faee6d9)
- fix(hooks): 서브에이전트에 ponytail 예산 브리프 주입 (subagent:budget) (#14) (35130c8)
- fix(rules): 서브에이전트 남발 통제 게이트 추가 (#13) (51e1cc9)

## 2026-08-02

- fix(mcp): mcp<2 핀을 카탈로그(SSOT)로 이전 (#12) (ba903f0)
- fix(install): build-mcp-config 가 미인식 인자에 config 를 덮어쓰지 않게 (#11) (e3bbf7e)
- fix(mcp): uvx 서버에 mcp<2 핀 + terraform 프록시 라우팅 추가 (#10) (ca050ce)

## 2026-07-31

- chore: npm test 초록화 + v0.3.0 승격 + 중복 자산 정리 (-2,606줄) (#9) (ff86b41)
- refactor(skills): 메뉴 비노출 lab 스킬 30개 제거 (-7,426줄) (#8) (f853b40)
- refactor: 산출물 0인 자기진화 스택 제거 (-13,062줄) (#7) (627dd9f)
- refactor(skills): Apple 스킬 23개 카테고리 제거 (-155,912줄, 레포의 50%) (#6) (36b4ef6)
- refactor(models): Fable 티어 제거 — Opus 5 를 천장으로, 그 위는 effort·Codex (#5) (5f74354)

## 2026-07-30

- feat(ci): 훅 카운트 정합 검증 + cross-review blast radius 프리앰블 (#4) (547079f)

## 2026-07-26

- feat(git): 커밋→푸시→PR→머지 파이프라인 강제 (#3) (c14070c)
- chore(mcp): 프로젝트 .mcp.json 을 context7 만 남기도록 축소 (f438430)
- chore(plugin): motion-creative 동반 플러그인 목록에서 제거 (6daa711)
- refactor(cross-review): Codex 모델 핀 제거 — CLI 기본 모델 사용 (28b3af8)
- feat(cross-review): Codex 리뷰 축 모델을 gpt-5.6-sol로 고정 (3450c44)
- chore(release): v0.2.0 — 플러그인 이중 노출 정리·자산 재편 기록 (6d7ac70)
- fix(install): check-drift 기본 워크로드를 설치 매니페스트에서 읽도록 수정 (2edcc02)
- docs(rules): uv 섹션 중복 정리 — 리베이스로 겹친 두 uv 규약을 하나로 병합 (71c7b9d)
- refactor(skills): 동반 플러그인과 중복인 스킬 4종 제거·참조 재배선 (2ab738a)
- feat(models): Opus 5 라인업 반영·Fable 5 티어 신설, Python 환경 uv-first 전환 (905751c)

## 2026-07-21

- docs(rules): Python 환경 규약 추가 — uv 기본 + 안정 버전 웹체크 (3b579e0)

## 2026-07-19

- feat(skills): MySQL 개발·네이밍 가이드 두 문서 반영·고도화 (57a5bd3)

## 2026-07-16

- feat(skills): archify 다이어그램 스킬 추가 (문서·목록 반영) (aaf971b)

## 2026-07-14

- chore(mcp): proxy config 에 exa·brave-search·aws-documentation 추가 (0cf1d96)
- fix(install): skill 을 ~/.claude/skills/ 최상위에 링크 (자동 발견 복구) (0c1dedb)

## 2026-07-13

- docs: README·CLAUDE.md 에 aws-finops·analysis-methodology 스킬 반영 (2166e85)
- refactor(skills): data-analysis 스킬 → analysis-methodology 로 rename (40c0147)
- feat(skills): aws-finops + data-analysis 스킬 신설 (2-way 리뷰 반영) (97b4508)
- fix(workloads): devops 성격 자산을 [cloud, devops] 로 재분류 (52b6229)
- style(install): select-workloads 에러 메시지 줄바꿈 (linter) (4c125fa)
- refactor(commands): /cross-review 를 2-way(Claude+Codex)로 — kiro 제거 (eda80b2)
- style(install): build-mcp-config 경고 메시지 들여쓰기 (linter) (17f0675)
- fix(install): 3-way 리뷰 발견 2건 — 오설치 유발 플래그 처리 수정 (055aff0)
- refactor(install): 메뉴를 도메인 축 6대분류로 재편 + research·report 워크로드 분리 (5d150dd)
- feat(mcp): AWS MCP 2차 배치(42종) + research·integration·aws-rds 워크로드 + core 축소 (3004320)
- feat(mcp): AWS MCP 서버군 + devops·finops·data-analysis 워크로드 신설 (7144a13)
- feat(mcp): 워크로드별 선택 빌드 — 필요한 MCP 만 config.json 에 담아 기동 (9f4e72c)
- docs: README MCP proxy 항목에 docker 미설치 안내 흐름 반영 (--with-mcp·colima) (5461539)
- fix(install): MCP proxy — docker 미설치·데몬 미동작 시 설치·재실행 안내 명확화 (2b89ec2)
- feat(install): --with-mcp (-WithMcp) 플래그로 MCP proxy 비대화형 기동 (60e49bb)
- feat(mcp): drift 6개 서버 harness 편입 (obsidian·drawio·fetch·token-optimizer·aws-documentation·terraform) (f637483)
- feat(hooks): stop:command-registry — commands/*.md 변경 시 레지스트리 자동 재생성 (61c754d)
- docs: /cross-review·stop:run-tests 반영 (README·hooks README·레지스트리 카운트 갱신) (ccdbc73)
- feat(hooks): stop:run-tests — 소스 변경 시 프로젝트 테스트 자동 실행 (strict, 비차단) (7f2df60)
- feat(commands): /cross-review — codex·kiro-cli 교차 모델 코드리뷰 (2ac763b)
- feat(install): --no-core 플래그로 baseline core 제외 지원 (5b0a8bc)

## 2026-07-11

- docs: 설계 문서 상태를 구현 완료로 갱신 (9ddd9c3)
- docs: README·CLAUDE.md 3단계 메뉴·apple/social 3분할·매니페스트 반영 (405947f)
- feat(install): 글로벌 상태 검사·매니페스트 기록 플로우 (install.sh/ps1) (e55e314)
- feat(install): 방향키 체크박스 3-tier 대화형 메뉴 (b10474b)
- feat(install): apple/social 3분할 + manifest·check-global + menu 상세 tier (ef7157f)
- docs: 설치 설계 리뷰 반영 — detailOptions leaf 부착·교차소속·별칭 확정 (30a472a)
- docs: 대화형 세분화 설치 설계 문서 추가 (4eb5ee1)

## 2026-07-09

- docs: README 모델 라우팅 섹션 추가 + 테스트 수·CHANGELOG 동기화 (bffdc58)
- feat(models): 모델별 라우팅 정책 + Codex·문서생성 스킬 추가 (bb28acc)

## 2026-07-03

- chore(skills): 유니코드 세이프티 자동 정리 및 android 스킬 추가 (ba5298c)
- feat(skills): 소셜 콘텐츠·랜딩페이지·Apple 플랫폼 스킬 세트 통합 (4e64898)
- feat(mcp): 샘플 카탈로그에 agent-browser·higgsfield·zapier MCP 추가 (e0e5bc0)

## 2026-07-01

- docs: 매니페스트 수치를 실제 코드와 동기화 (757c43d)
- feat(skills): ai-tui 스킬 추가 — 터미널 에이전트 초기화면·두뇌 크로스 언어 레퍼런스 (e9d6e5d)

## 2026-06-28

- feat(install): 워크로드 설치 후 hooks·mcp 추가 설치 프롬프트 (c737b36)
- docs(common): MCP 변경에 맞춰 공통 영역 문서·설정 동기화 (6f49c9c)
- i18n(skills): 한글 작성 스킬 6종을 영어로 번역 (토큰 절감) (2155577)
- feat(skills): mysql-guideline 에 개발 원칙·안티패턴·JDBC ref 2개 추가 (d374522)
- feat(skills): RDBMS 공통 네이밍 규칙 rdbms-naming 신규 + guideline 정렬 (04d58df)
- feat(skills): mongodb-patterns 신규 + motor→PyMongo Async 정정 (647e146)
- docs(rules): paths frontmatter 자동로드 컨벤션을 README 에 문서화 (ae48977)
- refactor(commands): /pr 와 중복인 /prp-pr 제거 (53→52) (2fdc994)
- refactor(hooks): strict 프로파일 차별화 — 차단형 훅 2종을 strict 전용으로 (e8296f1)
- refactor(agents): humanize 메타 유지보수 에이전트 7종을 lab 그룹으로 격리 (74a8906)
- refactor(agents): core 마이크로 리뷰어 3종을 code-reviewer 로 흡수 (6526b53)
- docs(mcp): 템플릿을 .mcp.json 7개 구성에 동기화 (0b0173a)
- feat(mcp): github remote 전환 + brave/sentry/time 추가, memory/seq-thinking 제거 (ecb33f5)

## 2026-06-20

- refactor(git): changelog 훅을 post-commit → pre-commit 으로 전환 (c50e51b)
- docs(changelog): post-commit 훅 산출 CHANGELOG.md 추가 (76c8c75)
- feat(git): 날짜별 CHANGELOG 자동 생성 post-commit 훅 추가 (3424c5e)

## 2026-06-19

- feat(skills): tech-writer 기술 문서 작성·윤문 스킬 통합 (2722f5e)
- refactor(install): 메타/실험 스킬 31종을 메뉴 비노출 lab 그룹으로 격리 (73bbda0)

## 2026-06-18

- refactor(learning): continuous-learning v1 완전 제거 (9fa805b)
- style(humanize): unicode-safety 게이트 위반 이모지 정리 (498a849)
- Merge remote-tracking branch 'origin/main' (dd08618)
- test(harness): npm test 완전 녹색화 + drawio 스킬 커밋 (26f1b36)
- chore(harness): 글로벌 최소화 + 드리프트 감지 + 학습 명령 통합 (db37ee8)

## 2026-06-13

- docs: update command registry and README counts for humanize-korean (1075607)
- feat(writing): integrate humanize-korean (한글 AI 티 제거) from im-not-ai (c6990b4)

## 2026-06-04

- fix(hooks): capture-lessons uses systemMessage, not additionalContext (756afbf)
- docs: highlight AWS Bedrock optimization in README (afea97b)
- feat(hooks): add lightweight lessons-learned self-evolution mechanism (422993a)
- fix(hooks): retune context-monitor thresholds for 1M-context models (3a8a4ce)

## 2026-05-23

- fix(hooks): resolve harness root via CLAUDE_PROJECT_DIR for project-local installs (7454930)
- feat(install): add workload-tagged install with 2-tier menu (14aab45)
- feat(rules): add korean-language and readme-rule common rules (38d42f9)
- docs: rewrite README with verified counts, install/test workflow, and badges (c140fb3)

## 2026-05-22

- test: drop unused catalog validator helpers and schema path constants (e900438)
- chore: fix unicode safety violations and skill frontmatter format (6212e3c)
- Initial commit: personal Claude Code harness (7dc94e1)

