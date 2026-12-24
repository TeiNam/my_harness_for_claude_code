---
name: ppt-authoring
description: >
  Authoring presentation slides — picking the tool, assertion titles, one idea
  per slide, Korean typography, and python-pptx traps. Tools: Keynote,
  PowerPoint, Marp, Slidev, reveal.js, python-pptx. Trigger: keynote, marp,
  slidev, reveal.js, python-pptx, slide deck, PPT, 발표 자료, pitch, talk,
  conference talk, webinar, internal review.
origin: custom
workloads: [writing]
---

# Presentation Authoring

## Before writing slides

Settle three things with the user: who is in the room, how many minutes, and what they should decide or do afterwards. The last slide is that action, not "감사합니다".

| Context | Structure | Tool |
|---|---|---|
| Executive review, 5–15 min | Recommendation → reasons → evidence | PowerPoint / Keynote |
| Investor or product pitch | Problem → insight → solution → proof → ask | PowerPoint / Keynote |
| Engineering talk, code on slides | Before → change → result | Slidev (`npm init slidev@latest`) |
| Quick deck kept in git | Any | Marp (`npx @marp-team/marp-cli deck.md --pptx`) |
| Same deck every week from data | Fixed template | python-pptx |
| Animated deck in the browser | Any | `frontend-slides` skill |

If others will edit it in PowerPoint, deliver `.pptx`. Marp's PPTX is images — not editable.

## Rules for every slide

1. **The title is a claim, not a topic.** Not "3분기 실적" but "3분기 매출 28% 증가 — 기업 고객 상향 판매가 이끌었다". Reading only the titles should give the whole argument.
2. **One idea.** If the title needs "그리고", split it.
3. **At most six short lines, body 24 pt or larger.** More text means another slide or a handout.
4. **A chart shows one point.** Highlight that series, grey out the rest, label it directly, and put the source in small type. One number that matters can be the whole slide.
5. Numbers carry a unit, a period and a comparison.

No more slides than minutes. Backup goes in an appendix.

## Korean typography

- Pretendard, or Apple SD Gothic Neo / Noto Sans KR. Use one family for Korean and Latin so English doesn't look pasted in.
- Line spacing 1.4–1.6 for body text; the default is tight for Hangul.
- Break lines between phrases, never inside a word. Fix the last line if one syllable is left alone.
- `₩`, not `\`. In tables, align numbers right and use tabular figures.
- Fonts are not embedded by default. Send a PDF along with the `.pptx`, or use a font the room's machine has.

## python-pptx

- **`run.font.name` sets the Latin font only.** Hangul keeps the theme font until the East Asian typeface is set:

  ```python
  from lxml import etree
  from pptx.oxml.ns import qn

  def set_font(run, name: str) -> None:
      run.font.name = name
      props = run._r.get_or_add_rPr()
      east_asian = props.find(qn("a:ea"))
      if east_asian is None:
          east_asian = etree.SubElement(props, qn("a:ea"))
      east_asian.set("typeface", name)
  ```
- **An empty `Presentation()` is 4:3.** Start from the brand template, or set `slide_width = Inches(13.333)` and `slide_height = Inches(7.5)`.
- Fill the template's placeholders instead of drawing text boxes; they keep the theme and the outline view.
- Native charts (`add_chart`) stay editable. Pasted images don't.

## Before handing it over

Render every slide to an image and look at each one: clipped or overflowing text, wrong font, low contrast, leftover placeholder text, a title that is only a topic. Fix, then look again. Say which numbers still need the user to confirm them.

Voice for the talk or the companion memo: `brand-voice`.
