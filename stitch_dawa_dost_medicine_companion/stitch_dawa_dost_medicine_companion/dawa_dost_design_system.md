---
name: "Dawa Dost — Calm Care Design System"
description: "A warm, voice-first medicine-routine companion design system built on soft ivory surfaces, deep teal trust anchors, restrained cobalt accents, and high-legibility contemporary sans-serif typography."
---

## Overview

Dawa Dost is a calm, trustworthy, voice-first medicine-routine companion for adults in India and the family members who help them. The design system prioritizes effortless legibility, large tap targets (minimum 48px), clear progress cues, and zero visual clutter. Every surface is designed to feel reassuring and human—never clinical, alarmist, or overwhelming.

The aesthetic blends **Minimalism** (generous breathing room, soft ivory ground, crisp hierarchy) with **Modern Humanist Utility** (tactile, clearly bounded cards, distinctive voice controls, and paired icon + text status indicators).

## Colors

The palette pairs a **Soft Ivory** canvas (`#FAF8F4`) with a **Deep Teal** primary (`#0E5A55`) for trust and calm authority, and a **Restrained Cobalt Blue** secondary (`#1D4ED8`) for interactive accents, voice highlights, and informational states. Status and destructive roles avoid alarmist bright red, using warm amber and muted terracotta instead. Every status indicator pairs color with both an icon and explicit text.

- **Primary (Deep Teal):** Primary actions, active navigation states, and the signature voice capture button.
- **Secondary (Cobalt Blue):** Focus rings, secondary accents, spoken-prompt highlights, and "Taken" confirmation badges.
- **Surfaces (Soft Ivory & Warm Paper):** Layered neutral surfaces (`surface` -> `surface-container-low` -> `surface-container-lowest`) create gentle separation without heavy shadows.
- **Status Roles:** `success` (calm teal-green) for confirmed actions, `warning` (warm amber) for snoozed or pending attention, and `destructive` (muted terracotta) for remove/clear actions.

```yaml
colors:
  primary: "#0E5A55"
  on-primary: "#FFFFFF"
  primary-container: "#E2F1EF"
  on-primary-container: "#093E3A"
  secondary: "#1D4ED8"
  on-secondary: "#FFFFFF"
  secondary-container: "#E8EFFD"
  on-secondary-container: "#163A9E"
  surface: "#FAF8F4"
  on-surface: "#18201F"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F3EFE7"
  surface-container: "#EBE6DC"
  surface-container-high: "#E2DDD1"
  on-surface-variant: "#4A5452"
  outline: "#687270"
  outline-variant: "#D7D1C5"
  success: "#146C43"
  on-success: "#FFFFFF"
  success-container: "#E3F3EB"
  on-success-container: "#0D4B2E"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  warning-container: "#FDF2DC"
  on-warning-container: "#6B3F00"
  destructive: "#9F3A2C"
  on-destructive: "#FFFFFF"
  destructive-container: "#FBECE9"
  on-destructive-container: "#6E2319"
  scrim: "#18201F"
```

## Typography

**Plus Jakarta Sans** leads headlines and screen titles with warm, open letterforms that feel approachable and clear. **Instrument Sans** handles body copy, form labels, and medicine details with generous x-height and crisp legibility at small sizes. **Spline Sans Mono** is reserved for tabular timestamps and demo labels where precision aids scanning.

No body text drops below `14px` (`body-sm`), ensuring comfortable reading on mobile phones for older adults and caregivers alike. Every level above `32px` defines a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
```

## Layout & Spacing

Dawa Dost is **mobile-first** (`390px` priority) and adapts cleanly to **desktop** (`1440px`). On mobile, screens use a single-column layout with `16px` horizontal page padding, `16px` card gaps, and a fixed `72px` bottom navigation bar. On desktop (`lg:` and above), the bottom navigation transforms into a persistent `240px` left side rail, and main content centers inside a `720px`–`960px` fluid container with `32px` padding.

A strict `4px` / `8px` spacing rhythm keeps all touch targets at least `48px` tall and separates distinct task groups with generous whitespace.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering and subtle 1px borders** (`outline-variant` `#D7D1C5`) rather than heavy drop shadows. Elevated cards sit on `surface-container-lowest` (`#FFFFFF`) over the `surface` (`#FAF8F4`) ground with a `1px` `outline-variant` border and a whisper-soft ambient shadow (`0 2px 8px rgba(24, 32, 31, 0.04)`). Interactive modals and bottom sheets use a `scrim` backdrop at 40% opacity without backdrop blur, keeping text crisp and readable.

## Shapes

Friendly, approachable geometry with generous corner radii. Cards and confirmation panels use `lg` (`16px`), form inputs and buttons use `md` (`12px`), status badges and language pills use `full` (`9999px`), and the signature microphone button uses `full` (`9999px`) with a soft outer halo ring.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, purposeful, and restrained. Button presses and focus transitions respond within `120ms` (`state-change`) so controls feel reliable. Screen transitions, dialogs, and toast notifications ease in smoothly over `220ms` (`surface-enter`). Voice capture listening states use a gentle, rhythmic scale/opacity pulse (`voice-pulse`) only while actively listening—never looping decoratively on static screens. All animations respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, respectful, plain-spoken, and non-judgmental. Never clinical, patronizing, or alarmist.
- **Safety & neutrality:** Dawa Dost never diagnoses, recommends medicines, or judges adherence. Use neutral phrasing: "Taken" means the person tapped Taken; unanswered reminders say "No response yet" (never "Missed"). Always attribute medicine details as "Entered by you" or "User-provided".
- **Capitalisation:** Sentence case for all headings, buttons, badges, and navigation labels (e.g., "Add reminder", "Remind me later", "No response yet").
- **Button labels:** Clear verb phrases naming the outcome ("Confirm reminder", "Speak details", "View today").
- **Timestamps & numbers:** Use `tabular-nums` and 12-hour Indian standard time format (e.g., `8:00 AM`, `1:30 PM`, `9:00 PM`).
- **Bilingual support:** English is the primary UI language with a clear `EN / हिं` language control in the header and a Hindi voice-prompt example on the welcome screen.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
