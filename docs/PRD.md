# PRD — Resolute: A New Year Resolution Companion

> **Status:** Draft · **Version:** 0.2 · **Last updated:** 2026-12-06
> **Author:** oliverwang008 · **Lifecycle stage:** ADLC → *Define*
>
> This document is the **initial Product Requirements Document (PRD)** for the
> Resolute website. It follows the **AI Development Lifecycle (ADLC)** convention
> of a living, machine-readable spec that drives downstream design, agentic
> implementation, and evaluation. Sections marked 🟡 **[ASSUMPTION]** are
> provisional and listed again under *Open Questions*.

---

## 0. ADLC Context

| ADLC Stage | Artifact | Status |
|------------|----------|--------|
| **Define** | This PRD | 🟢 In progress |
| **Design** | UX flows, wireframes, system design → [`DESIGN.md`](./DESIGN.md) | 🟢 In progress |
| **Build** | Implementation (spec-driven / agentic) | ⚪ Not started |
| **Evaluate** | Acceptance criteria + metrics (see §9, §11) | ⚪ Not started |
| **Operate** | Analytics, feedback loop, iteration | ⚪ Not started |

**How this PRD is used downstream:** Every functional requirement (§7) has a
stable ID (`FR-x`) and testable acceptance criteria so that design, code, and
evals can each reference a single source of truth. Changes flow top-down: amend
this doc first, then regenerate downstream artifacts.

---

## 1. Summary

**Resolute** is a creative, genuinely useful website that helps people turn vague
New Year's resolutions into resolutions they actually keep. Instead of a static
"list of goals," Resolute reframes each resolution as a **system of tiny repeatable
actions**, visualizes progress as a living **year-long journey**, and closes the
loop with a reflective **"letter to your future self."**

The core insight: ~88% of resolutions fail not from lack of desire but from lack
of *structure, visible progress, and gentle accountability*. Resolute supplies all
three in a product that is delightful enough to return to daily.

**One-liner:** *Don't just set resolutions — build the system that keeps them.*

---

## 2. Problem Statement

People love the fresh-start energy of a new year, but the standard resolution
loop is broken:

- **Goals are too big and too vague** ("get fit," "read more") with no next action.
- **Progress is invisible** — motivation fades within ~2–3 weeks ("Quitter's Day").
- **No feedback loop** — a resolution set in January is never revisited until it's
  already abandoned.
- **Existing tools are joyless** — generic to-do apps and habit trackers feel like
  chores, not celebrations of growth.

**Opportunity:** A seasonal, emotionally resonant, low-friction web app that makes
starting easy, progress visible, and reflection rewarding.

---

## 3. Goals & Non-Goals

### 3.1 Goals
- **G1** — Convert a vague aspiration into a concrete, trackable *system* in under 3 minutes.
- **G2** — Make progress visually rewarding enough to drive repeat daily/weekly visits.
- **G3** — Create an emotional "bookend" to the year (intention-setting → reflection).
- **G4** — Work beautifully with **no account required** to start (friction-free trial).
- **G5** — Be shareable: a resolution or a year-end recap worth posting.

### 3.2 Non-Goals (for v1)
- ❌ Full-featured habit/productivity suite competing with Notion/Habitica.
- ❌ Native mobile apps (responsive web only in v1).
- ❌ Social network / friend graph / messaging.
- ❌ Paid coaching, AI chat therapist, or medical/health advice.
- ❌ Monetization — v1 is free; business model is a later decision. 🟡 **[ASSUMPTION]**

---

## 4. Target Users & Personas

**Primary audience:** 🟡 **[ASSUMPTION]** general consumers aged ~18–45 who make
New Year's resolutions and are comfortable with web apps.

| Persona | Need | Resolute helps by |
|---------|------|-------------------|
| **"Fresh-Start Fiona"** — enthusiastic each January, fades by February | Structure + momentum | Micro-actions, streaks, visible journey |
| **"Reflective Raj"** — values meaning over metrics | Intention & reflection | Future-self letter, prompts, year recap |
| **"Skeptical Sam"** — "resolutions never work for me" | Low commitment, quick win | 3-min setup, tiny first action, no login |

---

## 5. User Stories (Jobs To Be Done)

- **US-1** — *As a visitor*, I want to turn a vague goal into a concrete plan quickly, so I feel I've actually started.
- **US-2** — *As a user*, I want to log a check-in in seconds, so staying on track isn't a burden.
- **US-3** — *As a user*, I want to *see* my progress grow over time, so I stay motivated.
- **US-4** — *As a user*, I want to be reminded and re-engaged when I drift, so a missed day doesn't become a quit.
- **US-5** — *As a reflective user*, I want to write to my future self and read it later, so the year feels meaningful.
- **US-6** — *As a proud user*, I want to share a resolution or my year recap, so I can invite accountability/celebrate.
- **US-7** — *As a privacy-conscious user*, I want to try the product without signing up, so I control my data.

---

## 6. Experience Overview & Creative Pillars

Three signature features differentiate Resolute from a generic habit tracker:

1. **🌱 The Resolution Journey (visual progress)**
   Each resolution is rendered as a growing visual — e.g. a constellation that
   lights up, a path that advances, or a tree that leafs out — one increment per
   check-in. Progress is *felt*, not just counted.

2. **✂️ Resolution → System converter**
   A short guided flow breaks a big goal into: a **keystone micro-habit**, a
   **cue** (when/where), and a **tiny first step for today**. Optional starter
   templates (Move, Read, Save, Learn, Rest, Connect).

3. **✉️ Letter to Your Future Self**
   At setup, the user writes a short note to their Dec-31 self. It's sealed and
   resurfaced at year's end alongside an auto-generated **Year in Review** recap.

Supporting: daily/weekly **check-ins**, a dedicated **Progress Dashboard** (§7,
FR-13) that turns raw check-ins into insight, **streaks with a forgiveness/"grace
day"** mechanic (to resist all-or-nothing quitting), gentle **re-engagement
nudges**, and a shareable **resolution card** / **recap card**.

---

## 7. Functional Requirements

> Each requirement has a stable ID and acceptance criteria. Priority: **P0** = MVP,
> **P1** = fast-follow, **P2** = later.

### Onboarding & Creation
- **FR-1 (P0)** — Create a resolution via guided flow (title → category → keystone micro-habit → cue → first step).
  *Accept:* a resolution can be created end-to-end in ≤ 5 steps and ≤ 3 minutes; no login required.
- **FR-2 (P0)** — Offer starter templates per category to reduce blank-page friction.
  *Accept:* ≥ 6 categories, each with ≥ 1 prefilled template the user can edit.
- **FR-3 (P1)** — Support 1–5 active resolutions per user.
  *Accept:* user can add/archive; UI remains usable with 5 active.

### Tracking & Motivation
- **FR-4 (P0)** — One-tap check-in to mark today's action done.
  *Accept:* check-in completes in a single interaction; idempotent per day.
- **FR-5 (P0)** — Visual progress updates immediately on check-in (the Journey visual).
  *Accept:* visible state change within 300ms; reflects total + current streak.
- **FR-6 (P0)** — Streak tracking with a **grace-day** rule that prevents one miss from resetting to zero.
  *Accept:* defined, documented rule; a single missed day within window does not zero the streak.
- **FR-7 (P1)** — Re-engagement: email or local reminder after N days of inactivity. 🟡 **[ASSUMPTION: channel]**
  *Accept:* configurable; user can disable; respects consent.
- **FR-13 (P0)** — **Progress Dashboard**: a dedicated view that turns check-in history into insight for each resolution and across all of them.
  Must include: (a) **current streak** + **longest streak** + **grace days used**; (b) **total check-ins** and **completion rate** over a selected window (7/30/365 days, all-time); (c) a **year-long consistency calendar/heatmap** (one cell per day, intensity = activity); (d) a **trend sparkline** of weekly consistency; (e) **next milestone** indicator (e.g. "3 days to a 30-day streak").
  *Accept:* all stats derive solely from stored check-in data (no separate source of truth); dashboard renders for 0 check-ins (empty state), 1 resolution, and 5 resolutions; values reconcile exactly with FR-4/FR-5/FR-6; calendar + sparkline honor `prefers-reduced-motion` and are keyboard/screen-reader accessible with text equivalents.

### Reflection
- **FR-8 (P0)** — Write & store a "Letter to Future Self" at setup.
  *Accept:* saved, non-editable-by-default after sealing, retrievable later.
- **FR-9 (P1)** — Year-in-Review recap generated from the user's data (totals, best streak, consistency, the letter).
  *Accept:* recap renders from stored data; available on-demand and surfaced near year-end.

### Sharing & Persistence
- **FR-10 (P1)** — Generate a shareable image/card for a resolution and for the year recap.
  *Accept:* downloadable image; no private data leaked beyond what user chose to show.
- **FR-11 (P0)** — Persist data with **no account** (local storage) and offer optional account to sync across devices. 🟡 **[ASSUMPTION]**
  *Accept:* a returning visitor on the same device sees their data; account sign-in is optional, not required.

### Accessibility & Platform (cross-cutting)
- **FR-12 (P0)** — Fully responsive (mobile-first) and keyboard navigable.
  *Accept:* usable 320px–1440px; all interactive elements reachable by keyboard.

---

## 8. Non-Functional Requirements

- **NFR-1 Performance** — First meaningful content < 2s on a mid-tier phone over 4G; interactions feel instant (< 300ms).
- **NFR-2 Accessibility** — Target **WCAG 2.1 AA**: color contrast, focus states, reduced-motion support for animated visuals, semantic markup, alt text.
- **NFR-3 Privacy** — No-login default; no selling data; clear, minimal data collection; honor "prefers-reduced-motion" and Do-Not-Track intent. 🟡 **[ASSUMPTION: no auth provider chosen]**
- **NFR-4 Reliability** — No data loss on refresh/offline for local-first data; graceful handling when storage is unavailable.
- **NFR-5 Browser support** — Latest 2 versions of Chrome, Safari, Firefox, Edge.
- **NFR-6 Maintainability** — Spec-driven: components map to FR IDs; content (templates, prompts) is data-driven, not hardcoded in markup.
- **NFR-7 Internationalization-ready** — Copy externalized to allow future localization (v1 ships English only).

---

## 9. Success Metrics

| Metric | Definition | Target (v1) 🟡 |
|--------|------------|----------------|
| **Activation** | % of visitors who create ≥ 1 resolution | ≥ 40% |
| **First-action rate** | % who complete the "today's first step" at setup | ≥ 60% of creators |
| **Week-1 retention** | % returning to check in within 7 days | ≥ 35% |
| **Week-3 survival** | % still active past "Quitter's Day" (~Jan 19) | ≥ 25% |
| **Reflection loop** | % who wrote a future-self letter | ≥ 50% of creators |
| **Shareability** | Share-card generations per active user | ≥ 0.2 |

> Targets are initial hypotheses to be validated during *Evaluate/Operate*.

---

## 10. Scope & Milestones

**MVP (v1) — the core loop:** FR-1, FR-2, FR-4, FR-5, FR-6, FR-8, FR-11, FR-12, FR-13.
*The end-to-end experience: create a system → check in → watch it grow → write to future self.*

**Fast-follow (v1.1):** FR-3 (multiple resolutions), FR-7 (nudges), FR-9 (recap), FR-10 (share cards).

**Later (v2+):** accounts/sync at scale, localization, richer visual themes, optional community/accountability, monetization exploration.

| Milestone | Deliverable |
|-----------|-------------|
| M0 | PRD approved (this doc) |
| M1 | UX flows + visual direction for the Journey |
| M2 | MVP build (core loop, local-first) |
| M3 | Accessibility + performance pass; share/recap |
| M4 | Launch-ready before season peak (late Dec) |

---

## 11. Acceptance Criteria (Definition of Done for v1)

- [ ] A new visitor can create a resolution and complete a first check-in with **no account**, in **≤ 3 minutes**.
- [ ] Check-ins visibly advance the Journey visual and update streak + grace-day logic correctly.
- [ ] The Progress Dashboard (FR-13) shows streaks, completion rate, and a consistency calendar whose numbers reconcile exactly with check-in data, including correct empty states.
- [ ] A future-self letter can be written, sealed, and retrieved.
- [ ] Data survives refresh and return visits on the same device.
- [ ] Meets WCAG 2.1 AA checks and `prefers-reduced-motion`.
- [ ] Core loop performs within NFR-1 targets on a mid-tier phone.

---

## 12. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Seasonality** — demand spikes in Jan, fades after | Usage cliff | Year-round framing ("start anytime"); recap/reflection drives Q4 return |
| **Novelty churn** — pretty visual, shallow retention | Low W3 survival | Grace-day + nudges target the real failure moment; keep daily action trivial |
| **Privacy expectations** vs sync convenience | Trust / scope creep | Local-first default; account strictly optional |
| **Animation vs accessibility/perf** | A11y + speed regressions | Reduced-motion variant; lightweight rendering budget |
| **Scope creep into full habit app** | Missed season window | Enforce Non-Goals (§3.2); ship the core loop first |

---

## 13. Open Questions

1. 🟡 Is there a monetization goal for v1, or is it purely a portfolio/free product? (§3.2)
2. 🟡 Should persistence be **local-only** for v1, or include optional accounts/sync at launch? (FR-11, NFR-3)
3. 🟡 Re-engagement channel — **email** (needs email capture/consent) vs **browser/local notifications only**? (FR-7)
4. 🟡 Confirm target audience & primary persona — consumer-general, or a niche (e.g., students, fitness)? (§4)
5. What is the signature **Journey visual** metaphor (constellation / tree / path / other)? *(Design stage)*
6. Tech stack & hosting preference? (static site, framework, deployment target) *(Design stage)*

---

## 14. Appendix — Glossary

- **ADLC** — AI Development Lifecycle: Define → Design → Build → Evaluate → Operate; a living spec drives each stage.
- **Keystone micro-habit** — the single smallest repeatable action that anchors a larger resolution.
- **Grace day** — an allowance that prevents a single missed check-in from resetting a streak (anti all-or-nothing).
- **Journey** — the visual representation of cumulative progress for a resolution.

---

*Next step (ADLC → Design): resolve the Open Questions in §13, then produce UX
flows and the visual direction for the Journey.*
