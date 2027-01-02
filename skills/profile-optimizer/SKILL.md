---
name: profile-optimizer
description: >
  Rebuild a LinkedIn profile for maximum conversions. Produces new headline options, about section, experience section, featured section strategy, and 4 image generation prompts (banner, profile picture, 2 featured tiles). Use this skill whenever the user says "optimize my profile", "fix my LinkedIn", "rewrite my headline", "profile review", "LinkedIn audit", "rebuild my profile", or wants help with any part of their LinkedIn profile. Also trigger when the user uploads a LinkedIn profile PDF or screenshot for review.
origin: charlie947/social-media-skills
disable-model-invocation: true
workloads: [social-voice]
---

# Profile Optimizer

## Ground rules

- Read `about-me.md`, `voice.md` and any brand file in the project first, and say what you took from them. If they conflict or still hold starter text, ask whose profile this is.
- **Use only facts the user supplied.** No invented numbers, clients, awards or life story. Where a fact would make the line stronger, leave `[…]` and ask for it.
- Drafting is not publishing. Don't change the account or post anything.
- Spelling and punctuation follow `voice.md`; without one, British English and no em dashes.

## 1. Inputs

Start here without an introduction. Ask only for what the files don't answer, in at most two rounds (`AskUserQuestion` if available):

- Goal: booked calls, inbound leads, newsletter subscribers, or job offers
- Main offer, and who it is for
- Proof that can be shown: years, results, media
- Brand colours as hex, or permission to suggest
- Up to two external links for the Featured section
- The current profile: pasted, a screenshot or PDF, or start fresh

## 2. Headline — three options, then the user picks

Direct (outcome + audience), pain-focused (problem + audience), differentiator (angle + audience).

- 50 characters at most, sentence case, core value first.
- No job titles (Founder, CEO, Designer) and no filler.
- Count the characters of each option and rewrite any that fails before showing them.

## 3. About

Hook → struggle the reader knows → method → authority → call to action. First person, direct, human. Full sentences, one line break between them and a blank line between parts. Don't wrap lines by hand; LinkedIn does that.

## 4. Experience — top two roles

Context → challenge → action → result, told as a story in 8–15 sentences, not bullets.

Not "Responsible for Q3 revenue targets", but "I walked into a team that had lost [3] managers in [2] years. I started with listening…" — with the user's own facts.

## 5. Featured — two items, both external links

1. The main conversion: booking page, application, sales page.
2. The trust builder: newsletter, free resource, portfolio, case study.

Titles of 3–5 words that name the benefit. No LinkedIn posts, no "DM me".

## 6. Four image prompts

State the primary and secondary hex and one line on why they fit. Each prompt goes in its own code block and must work alone when pasted into Gemini.

| Asset | Size | Must include |
|---|---|---|
| Banner | 1584 × 396 | "Using the attached photo of me…", the chosen headline centre-right, a 5–8 word tagline, a 3–4 word button, confirmed proof only, background style. Keep the lower left clear — the profile photo covers it |
| Profile picture | 400 × 400 | "Using the attached headshot photo as the base…", brand background, face at 60–70% of the frame, works as a circle |
| Featured tile 1 | 552 × 368 | Title 1 as the focal point, an arrow, no body text, no photo |
| Featured tile 2 | 552 × 368 | Title 2, colours swapped so it differs from tile 1 |

End with: attach the headshot for the banner and the profile picture; the tiles need none. If images come back, open each at full size and at feed size and check the text, crop, colours and likeness. Until then they are prompts, not finished assets.

All profile copy goes in code blocks. Stop after the image prompts — don't offer a launch post.
