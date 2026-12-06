# DESIGN — Resolute

> **Status:** Draft · **Version:** 0.1 · **Last updated:** 2026-12-06
> **Lifecycle stage:** ADLC → *Design* · **Upstream spec:** [`PRD.md`](./PRD.md)
>
> This is the **Design-stage** artifact. It translates the PRD's requirements
> (`FR-x`) into information architecture, user flows, wireframes, a visual design
> system, and a component inventory. Every screen and component traces back to one
> or more `FR-x` so that Build and Evaluate stay anchored to the spec.
>
> Wireframes are intentionally **low-fidelity (ASCII)** — they fix *structure and
> hierarchy*, not pixels. High-fidelity comps / a clickable prototype are the next
> deliverable (see §11).

---

## 1. Design Principles

1. **Start in one breath.** The first resolution + first action happen before any
   friction (no login, no setup walls). *(FR-1, FR-11)*
2. **Progress you can feel.** Every check-in produces an immediate, visible,
   rewarding change. Motivation is a UI responsibility. *(FR-5, FR-13)*
3. **Forgiving, not fragile.** The system never punishes a single miss; grace is
   designed-in and visible. *(FR-6)*
4. **Calm, seasonal, warm.** Reflective and encouraging — closer to a journal than
   a productivity dashboard. Celebrate, don't nag.
5. **Accessible by construction.** Motion is optional, contrast is AA+, every visual
   has a text equivalent. *(NFR-2, FR-12, FR-13)*

---

## 2. Information Architecture

```
Resolute
├── Landing / Hero            (value prop + "Start" CTA)         [entry]
├── Create flow (modal/steps) FR-1, FR-2, FR-8
│     1. Aspiration  →  2. Category/template  →  3. Keystone habit
│     4. Cue (when/where)  →  5. First step today  →  6. Future-self letter
├── Home / Today             FR-4, FR-5           [primary daily surface]
│     • Today's action(s) + one-tap check-in
│     • The Journey visual (per active resolution)
│     • Quick glance: streak chips
├── Progress Dashboard       FR-13                [insight surface]
│     • Per-resolution + All view
│     • Streaks · completion rate · consistency calendar · trend · next milestone
├── Reflection              FR-8, FR-9
│     • The sealed letter · Year in Review recap
├── Resolution detail        FR-3
│     • Edit, archive, history, share card (FR-10)
└── Settings                 FR-7, NFR-3
      • Reminders, reduced-motion, data export/clear, optional account (FR-11)
```

**Navigation (v1):** bottom tab bar on mobile / left rail on desktop →
**Today · Progress · Reflect · Settings**. The Create flow is launched from a
persistent **+** and from the landing CTA.

---

## 3. Core User Flows

### 3.1 First-run → activation *(US-1, US-2 · FR-1,2,8,11)*
```
Landing ──"Start"──▶ Create: Aspiration ▶ Category/Template ▶ Keystone habit
       ▶ Cue ▶ First step (today) ▶ Future-self letter (skippable)
       ──▶ Home/Today with the new resolution + a nudge to do the first step now
       ──▶ First check-in ──▶ Journey visual animates + streak = 1  🎉
```
**Design intent:** the *first step today* and the *first check-in* are the
activation moment (metric: first-action rate ≥ 60%). The letter is offered but
skippable so it never blocks activation.

### 3.2 Daily return → check-in *(US-2,3 · FR-4,5,6)*
```
Open ▶ Home/Today ▶ tap the check-in control ▶ visual grows + streak updates
     ▶ (if a day was missed within window) grace-day is auto-applied and shown calmly
```

### 3.3 Review progress *(US-3 · FR-13)*  ← newly added feature
```
Progress tab ▶ choose [All | a resolution] ▶ pick window [7d|30d|365d|All]
   ▶ read streaks + completion rate ▶ scan consistency calendar
   ▶ see trend sparkline + "next milestone"
```

### 3.4 Drift & recovery *(US-4 · FR-7)*
```
N days inactive ▶ gentle nudge ▶ return ▶ Home shows "pick up where you left off"
   (never a broken-streak shaming screen; grace first, encouragement second)
```

### 3.5 Year-end reflection *(US-5,6 · FR-8,9,10)*
```
Near Dec 31 (or on demand) ▶ Reflect ▶ unseal letter ▶ Year in Review recap
   ▶ generate shareable recap card
```

---

## 4. Wireframes (low-fidelity)

### 4.1 Landing / Hero
```
┌──────────────────────────────────────────────┐
│  Resolute                         [Start ▸]    │
│                                                │
│   Don't just set resolutions —                 │
│   build the system that keeps them.            │
│                                                │
│   [ Start your first resolution ▸ ]            │
│   no sign-up needed · takes 3 minutes          │
│                                                │
│   🌱 grows with you   ✉ letter to future self  │
│   📊 see your progress  🩹 forgiving streaks    │
└──────────────────────────────────────────────┘
```

### 4.2 Create flow (step 3 of 6 shown)
```
┌──────────────────────────────────────────────┐
│  ● ● ● ○ ○ ○            step 3 · Keystone habit │
│                                                │
│  Your goal: “Get stronger”                     │
│                                                │
│  What is the ONE tiny action?                  │
│  ┌──────────────────────────────────────────┐ │
│  │ do 5 push-ups                             │ │
│  └──────────────────────────────────────────┘ │
│  Templates:  [10-min walk] [1 page] [1 glass…] │
│                                                │
│                       [ Back ]   [ Continue ▸ ]│
└──────────────────────────────────────────────┘
```

### 4.3 Home / Today
```
┌──────────────────────────────────────────────┐
│  Today · Fri Jan 2                    [ + ]    │
│                                                │
│  ┌── Get stronger ───────── 🔥 7 ─────────┐    │
│  │                                         │    │
│  │        ·  ✦   ·    ✦   ·                │    │  ← Journey visual
│  │     ✦      (constellation grows         │    │     (one node per
│  │        ·        with each check-in)     │    │      check-in)
│  │                                         │    │
│  │   Today: do 5 push-ups                  │    │
│  │            [ ✓ Mark done ]              │    │  ← FR-4 one-tap
│  └─────────────────────────────────────────┘    │
│                                                │
│  ┌── Read more ──────────── 🔥 3 ─────────┐    │
│  │   Today: read 1 page     [ ✓ Mark done ]│    │
│  └─────────────────────────────────────────┘    │
│                                                │
│  [ Today ] [ Progress ] [ Reflect ] [ ⚙ ]      │
└──────────────────────────────────────────────┘
```

### 4.4 Progress Dashboard  (FR-13)
```
┌──────────────────────────────────────────────┐
│  Progress        [ All ▾ ]   [7d][30d][365d][All]│
│                                                │
│  ┌ Current ─┐ ┌ Longest ─┐ ┌ Completion ─┐     │
│  │  🔥 7    │ │   14     │ │    82%      │     │  ← stat tiles (a,b)
│  │  days    │ │  days    │ │  last 30d   │     │
│  └──────────┘ └──────────┘ └─────────────┘     │
│   grace days used: 1                           │
│                                                │
│  Consistency                                   │  ← calendar/heatmap (c)
│   Jan ▓▓░▓▓▓▓ ▓▓▓░▓▓▓ ░░▓▓▓▓▓ ...               │
│   Feb ▓▓▓▓░░▓ ...        (▓ done · ░ missed)    │
│                                                │
│  Weekly trend  ▁▂▄▅▆▇▇  (consistency ↑)        │  ← sparkline (d)
│                                                │
│  ◎ Next milestone: 3 days to a 30-day streak   │  ← (e)
└──────────────────────────────────────────────┘
```
*Empty state (0 check-ins):* tiles show `—`, calendar shows a dimmed year grid,
copy reads *"Your first check-in starts the story. Do today's action to begin."*

### 4.5 Reflection
```
┌──────────────────────────────────────────────┐
│  Reflect                                       │
│  ✉  A letter from Jan-you to Dec-you           │
│     [ Sealed until Dec 31 · peek 🔒 ]          │
│                                                │
│  Year in Review (preview)                      │
│   • 214 check-ins   • best streak 31 days      │
│   • most consistent: “Read more”               │
│                     [ See full recap ▸ ]       │
└──────────────────────────────────────────────┘
```

---

## 5. The Journey Visual — direction

**Recommended metaphor: a growing night-sky constellation.** Each check-in lights
a new star; streaks connect them into lines/shapes; milestones reveal a named
constellation. It reads as *accumulation + beauty*, suits a reflective/seasonal
mood, and scales to hundreds of points without clutter.

| Candidate | Pros | Cons |
|-----------|------|------|
| **Constellation** ⭐ (rec.) | Beautiful, scales, "year" mood, calm | Needs care for a11y/empty state |
| Growing tree | Intuitive growth | Hard to scale past ~a season gracefully |
| Advancing path/trail | Clear forward motion | Less emotionally distinctive |

**Rules:** one increment per check-in; streaks emphasized via connecting lines;
`prefers-reduced-motion` → cross-fade instead of animated draw; **always** provide
a text equivalent (e.g. *"42 stars · 7-day streak"*) so the visual is never the
only information channel *(NFR-2)*. Metaphor choice is still **Open Decision OD-1**.

---

## 6. Visual Design System

**Mood:** calm, warm, nocturnal-optimistic — "a quiet sky at the turn of the year."

### 6.1 Color (placeholder tokens — finalize in hi-fi)
| Token | Role | Light | Dark |
|-------|------|-------|------|
| `--bg` | Canvas | `#FBF7F0` warm paper | `#0E1324` deep night |
| `--surface` | Cards | `#FFFFFF` | `#161C30` |
| `--ink` | Primary text | `#1C2230` | `#EAEEF7` |
| `--muted` | Secondary text | `#5A6274` | `#9AA3B8` |
| `--accent` | Primary action / star | `#E7A33E` warm gold | `#F4C56B` |
| `--accent-2` | Streak/fire | `#E8623A` ember | `#F58259` |
| `--ok` | Done state | `#3E9B6C` | `#5CC28C` |
> All text/background pairs must meet **WCAG AA (≥4.5:1 body, ≥3:1 large)**;
> state is never color-only (pair with icon/label). Dark mode is first-class.

### 6.2 Typography
- **Display/headings:** a warm humanist serif (e.g. *Fraunces* / *Newsreader*) — gives the reflective, editorial feel.
- **Body/UI:** a clean geometric-humanist sans (e.g. *Inter*). Numerals **tabular** in the dashboard so stats don't jitter.
- Scale (modular ~1.25): 12 / 14 / 16(base) / 20 / 25 / 32 / 40.

### 6.3 Spacing, radius, elevation
- 4px base grid: `4 · 8 · 12 · 16 · 24 · 32 · 48`.
- Radius: cards `16px`, controls `10px`, chips/pills `999px`.
- Elevation: soft, low shadows; rely on surface contrast over heavy shadows.

### 6.4 Motion
- Purposeful + short (150–350ms), ease-out. Reserved for: check-in confirmation,
  Journey growth, milestone celebration.
- **`prefers-reduced-motion: reduce`** → replace animation with instant/fade; no
  parallax, no auto-playing motion. Motion never conveys information alone.

### 6.5 Iconography & tone
- Rounded, light-weight line icons. Microcopy is warm and second-person
  ("Nice — that's 7 in a row"), never guilt-based.

---

## 7. Component Inventory → FR traceability

| Component | Purpose | FR |
|-----------|---------|-----|
| `HeroCTA` | Landing value prop + start | FR-1 |
| `CreateWizard` (+`StepDots`) | Guided resolution creation | FR-1, FR-2, FR-8 |
| `TemplatePicker` | Starter templates per category | FR-2 |
| `ResolutionCard` | Today surface for one resolution | FR-4, FR-5 |
| `CheckInButton` | One-tap, idempotent-per-day check-in | FR-4 |
| `JourneyVisual` | Constellation progress render + text alt | FR-5 |
| `StreakChip` | Current streak + grace indicator | FR-6 |
| `StatTile` | Streak / completion / grace figures | FR-13 |
| `ConsistencyCalendar` | Year heatmap w/ accessible table fallback | FR-13 |
| `TrendSparkline` | Weekly consistency trend + text alt | FR-13 |
| `MilestoneBadge` | "Next milestone" + celebration | FR-6, FR-13 |
| `LetterComposer` / `LetterSealed` | Future-self letter write & reveal | FR-8 |
| `RecapView` / `ShareCard` | Year in Review + shareable image | FR-9, FR-10 |
| `Nav` (tab bar / rail) | Primary navigation | FR-12 |
| `SettingsPanel` | Reminders, reduced-motion, data, account | FR-7, FR-11, NFR-3 |

---

## 8. States & Edge Cases (design coverage)

- **Empty:** no resolutions (landing-like prompt on Home); 0 check-ins (dashboard empty copy, §4.4).
- **Already-checked-in today:** button becomes a calm "Done for today ✓" (prevents double count — FR-4 idempotency).
- **Grace applied:** streak persists; a small, non-alarming note explains it (FR-6).
- **Max resolutions (5):** `+` disabled with explanation (FR-3).
- **Storage unavailable / cleared:** non-destructive warning + export reminder (NFR-4).
- **Reduced motion / screen reader:** every visual has a text/table equivalent (NFR-2).

---

## 9. Data Model Sketch (local-first — informs Design & Build)

```jsonc
// persisted in local storage (v1); schema versioned for later sync (FR-11)
{
  "schemaVersion": 1,
  "resolutions": [
    {
      "id": "uuid",
      "title": "Get stronger",
      "category": "move",
      "keystoneHabit": "do 5 push-ups",
      "cue": "after morning coffee",
      "createdAt": "2027-01-01",
      "archivedAt": null,
      "checkIns": ["2027-01-01", "2027-01-02", "..."], // unique days (idempotent)
      "graceDaysUsed": 1
    }
  ],
  "letter": { "body": "...", "sealedUntil": "2027-12-31", "createdAt": "2027-01-01" },
  "settings": { "reducedMotion": "auto", "reminderDays": 3, "reminderChannel": "local" }
}
```
*All FR-13 stats are **derived** from `checkIns` (single source of truth) — no
duplicated counters to drift out of sync.*

---

## 10. Accessibility Design Checklist (NFR-2, FR-12)

- [ ] AA contrast for all text + essential UI (verify tokens in hi-fi).
- [ ] Full keyboard path: create → check-in → navigate → dashboard.
- [ ] Visible focus rings; logical tab/heading order.
- [ ] `prefers-reduced-motion` honored everywhere motion exists.
- [ ] Journey, calendar, sparkline each expose a text/table equivalent.
- [ ] Targets ≥ 44×44px; state never color-only (icon + label).

---

## 11. Open Design Decisions

| ID | Decision | Options | Owner/next |
|----|----------|---------|-----------|
| **OD-1** | Journey metaphor | Constellation (rec.) / Tree / Path | pick before hi-fi |
| **OD-2** | Check-in cadence | Daily default; allow weekly? | affects streak/calendar math |
| **OD-3** | Dashboard default scope | "All" vs last-viewed resolution | lean "All" |
| **OD-4** | Type pairing | Fraunces+Inter vs Newsreader+Inter | finalize in hi-fi |
| **OD-5** | Tech stack / framework | (inherits PRD §13 Q6) | blocks Build |

---

## 12. Next Deliverables (Design → Build)

1. Resolve **OD-1** (Journey metaphor) and **OD-5** (stack).
2. High-fidelity comps for: Landing, Create, Home/Today, **Progress Dashboard**.
3. A **clickable prototype** of the core loop + dashboard for a quick usability pass.
4. Finalize color tokens against the AA contrast validator; lock the type scale.

---

*Traceability: every component in §7 maps to a PRD `FR-x`; every `FR-x` in the v1
MVP scope has at least one screen in §4. Changes start in [`PRD.md`](./PRD.md),
then propagate here.*
