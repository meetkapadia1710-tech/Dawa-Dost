# Dawa Dost — Project Overview & Technical Documentation

> **Prototype & Health-Safety Notice:** Dawa Dost is a browser-only web prototype for organizing daily medication reminders. It is **not a medical service**, provides **no medical advice or clinical verification**, and has **no backend server, account login, encryption, or closed-app alarm service**. Findings below come strictly from inspecting the repository (`HEAD` `970e46f`) and the live GitHub Pages site at `https://meetkapadia1710-tech.github.io/Dawa-Dost/`.

---

## 1. Project Overview

**Dawa Dost** (*“Medicine Friend”*) is a bilingual (**English** and **हिन्दी / Devanagari Hindi**) client-side web application built with React, TypeScript, Vite, and Tailwind CSS (`package.json:1-28`). It helps adults and family caregivers organize medicine schedules via guided field-by-field voice entry or keyboard forms, receive calm in-app reminder prompts while the browser tab stays open, record simple user taps (`Taken` or `Remind me later`), and review local history without creating accounts (`README.md:3-16`; `src/i18n/translations.ts:33-34`).

Rooted in a 13-screen Stitch interface specification (`stitch_dawa_dost_medicine_companion/`, mapped in `src/routes/screens.ts:30-161`), the implementation expands to 15 interactive screens (`src/App.tsx:112-124`) centered on three design commitments (`dawa_dost_design_system.md:8-10, 194-199`): keeping user-entered instructions exact without clinical guessing, framing responses neutrally without adherence scoring, and surfacing honest browser/storage constraints directly in the UI. Both the repository `HEAD` (`970e46f`) and live GitHub Pages deployment serve identical built bundle hashes (`index-DJpNgnsF.js`, `index-DiWQYYqW.css`).

---

## 2. Problem and Users

### 2.1 User Needs & Design Problem

Codebase copy, validation rules, and Stitch documentation (`dawa_dost_design_system.md:8-10, 194-199`; `src/i18n/translations.ts:218-230, 353-379`) target four practical problems:

1. **Zero-account entry on shared household devices:** Onboarding avoids registration or patient-record forms, taking only a language choice and an optional display nickname saved locally (`src/pages/WelcomeLanguagePage.tsx`; `src/pages/CaregiverSetupPage.tsx:16-19`).
2. **Voice accessibility without silent transcription errors:** Continuous dictation often mishears medicine names or English/Hindi mixtures. Dawa Dost captures one field at a time, keeps recognized text visible and editable, displays genuine browser confidence warnings when low, and lets users type anytime without losing captured fields (`src/pages/AddReminderVoicePage.tsx:57-63, 280-412`).
3. **Calm, non-judgmental tone:** Unanswered reminders remain neutrally labeled `"No response yet"` (`"अभी कोई जवाब नहीं"`) rather than `"Missed"`, and `"Taken"` records only an in-app tap (`src/i18n/translations.ts:83-92, 665-667`).
4. **Refusal to guess unclear schedules:** Ambiguous times (such as `"9 o'clock"` without AM/PM or Hindi day-part context), unmapped intervals, and past-due timestamps are flagged for explicit user selection rather than silently shifted (`src/lib/time.ts:252-313`; `src/pages/AddReminderTypePage.tsx:261-303`).

### 2.2 Assumed User Groups & Usage Scenarios *(Assumptions — Not Researched)*

> **Scope Caveat:** The repository contains **no user research, usability studies, analytics, or clinical trials**. The user profiles and situations below are **unverified design assumptions** inferred from UI copy and design docs (`dawa_dost_design_system.md:8, 59`; `src/i18n/translations.ts:926-966`).

* **Assumed Primary Group A — Adults managing daily medicine routines:** Users needing large tap targets (`>= 44px–56px`), readable typography (`>= 14px` body), English/Hindi switching, optional spoken prompts, and simple two-button due responses.
* **Assumed Primary Group B — Family caregivers assisting on a shared device:** Household helpers reflected in quick-fill nickname chips (`Maa (Sunita)`, `Papa (Rajesh)`, `Dadi` / `माँ (सुनीता)`, `पापा (राजेश)`, `दादी`, `translations.ts:935, 1957`) who configure schedules or check same-device tap records under **Family caregiver view** (`/family`).
* **Likely Usage Situations *(Assumptions)*:** Transcribing printed prescription instructions side by side into a phone; keeping Dawa Dost open in a tablet/desktop tab at home while active; toggling **Hide details** on a shared phone before handing it to someone else (`src/components/HideDetailsControl.tsx:11-43`).

---

## 3. Product Experience & End-to-End Journey

Routes split between `flow` mode (focused single-column tasks) and `app` mode (persistent dashboard shell) (`src/routes/screens.ts:3`). Every route below was verified in source and on `https://meetkapadia1710-tech.github.io/Dawa-Dost/`.

| Step | Route & Screen | Behavior & Live Observation |
| :--- | :--- | :--- |
| **1. Startup** | `/` (`src/App.tsx:87-95`) | `StartupRedirect` routes to `/welcome` when no local profile or reminder exists, or `/today` otherwise. Live site loads `/welcome` on first visit. |
| **2. Welcome** | `/welcome` (`WelcomeLanguagePage.tsx`) | No-login intro with **English** / **हिन्दी (Hindi)** radio cards and Hindi voice example quote. Live H1: *"A calm voice companion for daily medicine routines."* |
| **3. Caregiver setup** | `/caregiver-setup` (`CaregiverSetupPage.tsx`) | Optional nickname field, 3 quick-fill chips, unencrypted browser storage alert, **Skip for now** (`"Family member"`), and **Load demo scenario**. Draft persists on back (`caregiverNameDraft`). |
| **4. Today** | `/today` (`TodayPage.tsx`) | Time-of-day greeting, **Hide details** & **Install app** controls, neutral count summary, accented **Due today** section (`data-testid="today-due-section"`), **Morning/Afternoon/Evening** groups, inline `AddReminderButton`, **Try demo reminder now**, **Reset demo**, and **Preview empty state**. Live H1: *"Good morning"*. |
| **5. Input method** | `/add/method` (`AddReminderMethodPage.tsx`) | Step 1 of 3 chooser for **Speak details** or **Type details**, offline caveat if disconnected, and draft preservation on back (`lines 18-32`). |
| **6a. Voice capture** | `/add/voice` (`AddReminderVoicePage.tsx`) | Step 2 of 3. Opens on a **Before we listen** explanation (`permission-intro`); mic waits for **Continue with voice**. Captures 5 fields one by one (`medicineName`, `doseText`, `scheduledTimeText`, `repeat`, `scheduledDate`), with clickable step progress, EN/HI switch, **Hear guidance**, retry, and **Type this instead**. |
| **6b. Typed entry** | `/add/type` (`AddReminderTypePage.tsx`) | Step 2 of 3 keyboard form (`autoCorrect="off"`, `spellCheck={false}`) with `RepeatScheduleField` and local date/time controls rejecting past timestamps (`lines 260-303`). |
| **7. Review & confirm** | `/add/review` (`AddReminderReviewPage.tsx`) | Step 3 of 3. `"I heard …"` read-back summary, optional **Read details aloud**, `User-provided` tag, and editable fields. Editing an existing schedule opens a confirmation dialog detailing upcoming recalculations (`lines 482-553, 873-916`). |
| **8. Reminder saved** | `/add/saved` (`ReminderSavedPage.tsx`) | Reports `"Reminder saved"` / `"Reminder updated"` **only** when `localStorage` write succeeds; otherwise displays `"Kept for this session only"` warnings (`lines 42-118`). |
| **9. Reminder due** | `/reminder-due` (`ReminderDuePage.tsx`) | Opened from **Today** or auto-opened by `DueReminderWatcher` when one active item crosses due. Shows **Hear prompt**, `VoiceResponsePanel`, **Taken**, **Remind me later**, and **Edit reminder**. Unseeded live route shows *"No reminders to open yet"*. |
| **10a. Taken** | `/taken` (`TakenResponsePage.tsx`) | Calls `markOccurrenceTaken` on mount, displays `"User tap on “Taken”"`, notes it does not prove ingestion, and links to **Today** and **History**. Unseeded live route shows *"Reminder not found"*. |
| **10b. Remind me later** | `/remind-later` (`RemindLaterPage.tsx`) | User picks a future local date/time (no preset durations or preselection) to defer **only** that occurrence without altering recurring schedules (`lines 373-401, 564-571`). |
| **11. Reminders** | `/reminders` (`RemindersListPage.tsx`) | Separates **Added by you** and **Demo examples**; supports **Edit** (**Review schedule** if unscheduled), **Pause / Resume**, confirmed **Remove**, and expandable timelines (`DEFAULT_VISIBLE_OCCURRENCES = 3`). |
| **12. History** | `/reminders/history` (`HistoryPage.tsx`) | Reverse-chronological log grouped by local date (`Today • ...`, `Yesterday • ...`) keeping historical medicine/dose snapshots (`lines 83-140, 244-247`). |
| **13. Family** | `/family` (`FamilyCaregiverPage.tsx`) | Same-device chronological status view for the local profile, clearly labeled `"Demo on this device"` with zero remote sync (`lines 255-278`). |
| **14. Settings** | `/settings` (`SettingsPrivacyPage.tsx`) | Language buttons, **Spoken prompts**, optional neutral **Browser notifications**, **Hide details**, local counts, **Browser storage status**, voice/mic privacy guide, PWA/offline status, `SafetyNote`, and confirmed **Clear demo data from this device**. |

---

## 4. Features and Components

### 4.1 Reusable UI Components

* **Shell (`src/components/layout/`):** `AppLayout.tsx` composes the keyboard skip link (`Skip to main content`), `OfflineSupportBanner`, `StorageStatusBanner`, and `AppFooter`. `AppHeader.tsx` houses the profile switcher, `DemoDataLabel` badge, `EN / हिं` language toggle, and tablet `Add reminder` CTA (`hidden sm:inline-flex lg:hidden`). `SideNavigation.tsx` provides a persistent desktop rail (`lg:w-60 xl:w-64`), while `BottomNavigation.tsx` renders 4 mobile/tablet tabs. `AddReminderButton.tsx` centralizes the primary `Add reminder` link (`state={{ freshAdd: true }}`, `setDraftReminder(null)`), rendered inline on `Today`, `Reminders`, `Family`, `History`, and `Settings` without floating overlays. `AppFooter.tsx` pairs `DemoDataLabel`, `SafetyNote`, and a collapsible `"All 13 screens"` inspector linking to the 13 `SCREENS`.
* **Cards, Forms & Modals (`src/components/`):** `ReminderCard.tsx` and `StatusBadge.tsx` combine color, icon (`Icon.tsx`, 43 inline SVGs replacing icon fonts), and explicit text labels across `response` and `schedule` modes. `RepeatScheduleField.tsx` renders un-preselected `Once` / `Every day` / `Selected days of the week` options plus Mon–Sun weekday checkboxes. `FormField.tsx`, `Button.tsx`, `ActionFeedbackBanner.tsx`, `InfoAlert.tsx`, `EmptyState.tsx`, `HideDetailsControl.tsx`, and `ConfirmDialog.tsx` standardize accessible inputs, live banners, visual masking, and focus-trapped dialogs.

### 4.2 Bilingual English / Hindi Support

`src/i18n/translations.ts` (2,139 lines) stores full `en` and `hi` dictionaries resolved via `mergeWithFallback(en, hi)` (`lines 2073-2103`) so missing keys degrade gracefully to English. `AppStateContext` updates `document.documentElement.lang` (`lines 253-257`), activating `Noto Sans Devanagari` when Hindi is active (`src/index.css:72-74`). System provenance tags (`"Entered by you"`, `"Entered by voice"`, `"Demo entry • Sample schedule"`) localize via `translateSourceLabel` while user medicine text stays untouched (`translations.ts:2117-2132`). One minor leftover: `ScreenPlaceholder.tsx` (unreachable router fallback kept for TypeScript exhaustiveness) retains hardcoded English strings on several entries (`lines 105-289`).

### 4.3 Voice Entry Behavior & Deterministic Parsing (Verified)

**Voice entry does NOT automatically parse a single spoken sentence into medicine, dose, time, repeat, and date.** Confirmed in `src/pages/AddReminderVoicePage.tsx:57-63, 298-355`:

1. **Single-field sequential capture:** Five separate steps (`medicineName` → `doseText` → `scheduledTimeText` → `repeat` → `scheduledDate`) invoke `SpeechRecognition` with `continuous = false`, `interimResults = true`, `maxAlternatives = 1` (`lines 301-303`).
2. **Verbatim transcript retention:** `extractSpeechTranscripts` (`src/lib/speech.ts:176-207`) preserves raw English, Hindi, or mixed-language output without autocorrecting or translating. The verbatim quote stays visible (`data-testid="voice-verbatim-transcript"`, `AddReminderVoicePage.tsx:1510`) above the editable review input.
3. **Scoped deterministic formatters (no guessing):**
   * *Dose (`parseExplicitMealDoseSchedule`, `speech.ts:581-623`):* Formats only complete explicit `breakfast` + `lunch` + `dinner` counts (`0–5`) into shorthand like `1-1-1` with an explanatory confirmation note; other English/Hindi phrases stay verbatim.
   * *Time (`parseSpokenTimeTo24Hour`, `src/lib/time.ts:258-313`):* Normalizes Devanagari digits `०–९` and parses explicit `AM/PM`, 24-hour `HH:MM`, or Hindi day-part expressions (`सुबह 9 बजे`, `दोपहर`, `शाम`, `रात`), leaving vague times like `"9 o'clock"` blank for manual selection.
   * *Repeat (`matchSpokenRepeatSchedule`, `speech.ts:536-559`):* Accepts explicit English, Hindi, or Romanized repeat phrases/weekdays (`once`, `daily`, `हर दिन`, `सोमवार और बुधवार`) and leaves ambiguous/interval instructions unmatched with an explicit warning (`repeatStep.unmatchedTitle`).
   * *Date (`parseExplicitSpokenDate`, `speech.ts:684-759`):* Accepts unambiguous EN/HI calendar phrases (`today`, `tomorrow`, `आज`, `कल`, `YYYY-MM-DD`, `<day> <month> [year]`), returning `null` for relative/slash phrases.
4. **Authentic confidence handling:** `extractValidSpeechConfidence` (`speech.ts:155-163`) filters out missing, `NaN`, or sentinel `0` browser values; genuine scores `< 0.6` (`LOW_SPEECH_CONFIDENCE_THRESHOLD`, `line 141`) surface a review warning pill without fabricating scores.
5. **Spoken response panel (`VoiceResponsePanel.tsx`):** On `/reminder-due`, tap-to-speak **Say a response** recognizes explicit EN/HI `"Taken"` / `"Remind me later"` commands (`matchReminderVoiceCommand`, `speech.ts:317-327`) and requires an explicit confirmation tap before changing state (`lines 353-417`).

### 4.4 Occurrence Engine & Scheduling Logic

`src/types/reminder.ts:36-85` separates recurring `Reminder` definitions from `ReminderOccurrence` instances (`${reminderId}::${scheduledDate}`). `syncOccurrences` (`src/lib/occurrences.ts:354-498`) projects active schedules over a 14-day local-calendar window (`UPCOMING_OCCURRENCE_HORIZON_DAYS = 14`, `line 22`) using `Date(year, month, day + offset)` arithmetic to avoid timezone/DST drift, settles prior-day unanswered occurrences as `'no_response'`, and skips pending occurrences when paused. Confirmed schedule edits via `reconcileOccurrencesAfterReminderEdit` (`lines 586-622`) preserve all past history and responses with their original medicine/dose snapshots intact.

---

## 5. Technical Overview

| Component | Verified Implementation Details | Code References |
| :--- | :--- | :--- |
| **Framework & Routing** | React `^19.0.0`, React DOM `^19.0.0`, `react-router-dom` `^7.1.0`; `<BrowserRouter basename={getRouterBasename()}>` derives basename dynamically from Vite `BASE_URL`. | `package.json:12-15`; `src/App.tsx:97-130` |
| **Build & Toolchain** | TypeScript `^5.7.2` (`strict: true`, `noUnusedLocals`), Vite `^6.0.0`, `@vitejs/plugin-react`. Custom `staticShellServiceWorkerPlugin` copies `dist/index.html` to `dist/404.html` and injects asset paths + 12-char SHA-256 hash into `dist/sw.js`. | `tsconfig.app.json`; `vite.config.ts:40-85` |
| **Design Tokens & CSS** | Tailwind CSS `^3.4.17` + `@tailwindcss/forms`, mapped to `--dd-*` CSS custom properties and Google Fonts (`Instrument Sans`, `Plus Jakarta Sans`, `Spline Sans Mono`, `Noto Sans Devanagari`). | `tailwind.config.ts`; `src/styles/tokens.css`; `index.html:15-20` |
| **GitHub Pages CI/CD** | `.github/workflows/deploy-pages.yml` builds with Node 22 (`npm ci`, `npm run build`) and deploys `./dist` via `upload-pages-artifact@v3` & `deploy-pages@v4`. `vite.config.ts:83` sets `base: '/Dawa-Dost/'`. | `.github/workflows/deploy-pages.yml`; `vite.config.ts:83` |
| **PWA & Offline Shell** | `manifest.webmanifest` defines relative `./` URLs and 4 icons. `public/sw.js` (`CACHE_VERSION = '63d702df2653'` live) caches **only** static shell HTML, JS, CSS, icons, and manifest—never `localStorage` data, `404.html`, `sw.js`, or query-string URLs. Registers only when `import.meta.env.PROD` (`src/lib/pwa.ts:60`). `PwaContext.tsx` manages `beforeinstallprompt`, online status, and user-approved `SKIP_WAITING` reloads. | `public/manifest.webmanifest`; `public/sw.js:1-136`; `src/context/PwaContext.tsx`; `src/lib/pwa.ts` |
| **Local Storage Schema** | Single JSON key `dawadost_foundation_state_v1` (`schemaVersion: 1`) storing preferences, reminders, occurrences, `alertedOccurrences` (max 200), `selectedInputMethod`, `draftReminder`, and `lastSavedReminderId`. Strips prototype-pollution keys and preserves unknown fields for forward/backward compatibility. | `src/lib/storage.ts:17-161, 578-901` |
| **Speech & Notifications** | Browser Web Speech `SpeechRecognition` / `webkitSpeechRecognition` (`en-IN`/`hi-IN`), `speechSynthesis` (`speechOutput.ts`), Permissions API mic check, and `Notification` API (`notifications.ts`). | `src/lib/speech.ts`; `src/lib/speechOutput.ts`; `src/lib/notifications.ts` |
| **Due Monitor** | `DueReminderWatcher.tsx` checks `findDueOccurrencesForDate` every `5,000 ms` plus `focus`/`visibilitychange` events (`AUTO_ALERT_ROUTES`). Navigates automatically to `/reminder-due` only when a single occurrence crosses due live; multiple due items stay selectable on **Today**. | `src/components/DueReminderWatcher.tsx:16-204`; `src/lib/dueMonitor.ts` |

**Live Routing & Asset Verification:** Inspecting `https://meetkapadia1710-tech.github.io/Dawa-Dost/` confirms Vite-rewritten `/Dawa-Dost/` references across HTML, manifest, icons, CSS, and JS (all HTTP `200`). Direct requests to sub-routes (e.g., `/Dawa-Dost/today`) return HTTP **`404 Not Found`** carrying the `404.html` SPA shell, which headless Chrome executes to render all 15 React views cleanly (`<h1>Good morning</h1>`, etc.). Notice `sw.js:102-110` updates cached `index.html` only on `response.ok` for base/index URLs so HTTP `404` sub-route shells are never wrongly cached.

---

## 6. Responsive Design and Accessibility

### 6.1 Fluid Layout & Cross-Device Navigation

* **Fluid root & wrapping:** `src/index.css:9, 22-34` sets root font scaling `clamp(1rem, calc(0.984rem + 0.09vw), 1.0625rem)`, `100svh`/`100dvh` viewport heights, and `overflow-x: clip`. Components apply `min-w-0` and `[overflow-wrap:anywhere]` to prevent overflow down to `320px`.
* **Adaptive navigation:** Mobile (`<640px`) uses a sticky `AppHeader` (with an above-the-fold demo storage strip, `AppHeader.tsx:87-95`), fixed 4-tab `BottomNavigation`, and inline `AddReminderButton` placed near headings so scrolling never passes content under a fixed action button (`AppLayout.tsx:35-60`). Tablet (`640px–1023px`) switches `BottomNavigation` items to horizontal labels and exposes `Add reminder` in `AppHeader`. Desktop (`1024px+`) replaces bottom nav with a sticky `SideNavigation` rail and expands multi-card lists to 2 columns at `xl:` (`grid-cols-1 xl:grid-cols-2`). Note: on `RemindersListPage.tsx:445-457`, mobile renders `<AddReminderButton>` (`mic` icon) while `>=640px` renders a separate heading `ButtonLink` (`add` icon); CSS breakpoints prevent duplicates in the same viewport.
* **Safe areas & short viewports:** Applies `env(safe-area-inset-*)` padding across shells/modals and `[@media(max-height:500px)]` compaction rules un-sticking mobile headers, compressing bottom tabs, and resizing the mic button (`AddReminderVoicePage.tsx:1179`).

### 6.2 Accessibility, Keyboard & Motion

* **Touch targets & contrast:** Minimum button heights span `44px–56px` (`Button.tsx:28-33`, `BottomNavigation.tsx:42`). Theme tokens pair `#18201F` ink on `#FAF8F4` surface, `#0E5A55` primary teal, and `#57615F` outlines (`src/styles/tokens.css:19`, darkened from `#687270` in `dawa_dost_design_system.md:38`).
* **Keyboard & assistive semantics:** Includes a `Skip to main content` link targeting `#main-content` (`tabIndex={-1}`) with `scroll-padding`/`scroll-margin` offsets (`index.css:15-70`), modal focus trapping + return focus + `Escape` in `ConfirmDialog.tsx:55-131`, arrow-key `radiogroup` navigation on `/welcome`, `Escape` mic abort in voice capture, `aria-invalid`/`aria-describedby` form errors (`FormField.tsx`, `RepeatScheduleField.tsx`), and `aria-live="polite"` status regions (`ActionFeedbackBanner.tsx:47-55`).
* **Reduced motion:** `@media (prefers-reduced-motion: reduce)` stops `.wave-bar` pulses, disables smooth scrolling, and collapses transitions (`index.css:110-126`; `AddReminderReviewPage.tsx:329-335`).

### 6.3 Known Responsive & Accessibility Gaps

* **Network-dependent webfonts:** Offline launches fall back from Google Fonts (`index.html:17-20`) to system sans-serif stacks (`tailwind.config.ts:59-65`).
* **No automated accessibility test suite:** `package.json` includes no `axe`, Lighthouse, or automated Playwright/Vitest accessibility checks; compliance rests on manual code patterns and ad-hoc checks.
* **Unused English fallback file & HTTP 404 headers:** `ScreenPlaceholder.tsx` retains English preview copy (unreachable via `SCREENS`), and GitHub Pages returns an HTTP `404` status code on direct sub-route loads before JS hydration.

---

## 7. Data, Privacy, Safety, and Limitations

### 7.1 Local Storage Security & Failure Recovery

* **Plaintext storage only:** All user profiles, medicines, doses, occurrences, and draft fields persist **unencrypted** as JSON in `localStorage` (`dawadost_foundation_state_v1`). Any user with access to the browser profile can read or clear it (`translations.ts:866-867`).
* **Visual masking vs. privacy:** **Hide details** obscures medicine/dose strings visually and in `speechSynthesis` on `Today`, `Reminders`, `Family`, and `Reminder due`, while `localStorage`, `History`, and response confirmation cards keep full text and no PIN/auth exists (`HideDetailsControl.tsx:12-13`).
* **Safe corruption/full/blocked handling:** `loadLocalStateWithStatus` and `commitState` (`storage.ts:578-901`; `AppStateContext.tsx:179-241`) distinguish `unavailable`, `full` (`QuotaExceededError`), `corrupt_json`, `corrupt_structure`, `unsupported_schema`, and `partial_invalid`. Unreadable data is **never auto-overwritten**; instead `StorageStatusBanner` switches writes to in-memory session mode, warns clearly that changes may be lost on close, never prints `"Saved"` after a failed write (`ReminderSavedPage.tsx:42-56`), and offers **Keep existing data untouched**, **Retry save**, or confirmed **Clear demo data**. Console logging avoids medicine names, doses, or transcripts (verified: `src/` contains zero `console.*` statements).

### 7.2 Voice, Notification & Health-Safety Limits

* **Speech routing & language limits:** No raw microphone audio is stored (`MediaRecorder` is unused), yet browser `SpeechRecognition` (`en-IN` / `hi-IN` only) may transmit audio to browser/OS cloud speech vendors, lacks coverage for other Indian languages/accents, fails when offline on cloud-reliant browsers, and is unavailable in browsers such as Firefox desktop (`translations.ts:305-308, 874`; `README.md:183-187`).
* **Open-tab-only timing & lock-screen exposure:** `DueReminderWatcher` works **only while the tab remains active in an open browser**—closing the tab or OS tab suspension stops prompts (`DueReminderWatcher.tsx`; `README.md:182`). Optional Web Notifications emit only `"Dawa Dost"` / `"A Dawa Dost reminder is due"` (`notifications.ts:69`), omitting medicine details while still revealing app usage on visible lock screens.
* **Strict non-medical scope & demo separation:** Dawa Dost performs **zero** dose checks, drug-interaction screening, or clinical recommendations, and never claims ingestion proof (`SafetyNote.tsx`). Fictional demo data (`origin: 'demo'`, `Sample medicine`, `09:00`) stays tagged separately so **Reset demo** preserves user-entered reminders (`src/data/demoData.ts`; `AppStateContext.tsx:944-987`).

---

## 8. Current Status and Next Steps

### 8.1 Summary Status Breakdown

* **Implemented:** Full 15-route React SPA covering onboarding, EN/HI localization, 5-step guided voice entry + typed fallback, review/confirmation + safe edit recalculation, 14-day local-calendar occurrence engine, `DueReminderWatcher`, `VoiceResponsePanel`, `Taken` / `Remind me later` flows, `Reminders` + `History` + same-device `Family` views, `Hide details`, schema-v1 storage recovery, static-shell PWA caching/install UI, and GitHub Pages CI deployment (`npm run typecheck` and `npm run build` pass cleanly on `HEAD`).
* **Partially Supported / Dependent:** Web Speech voice entry (`en-IN`/`hi-IN` only; vendor cloud dependency and browser support vary), `speechSynthesis` voices, optional Web Notifications (tab-open only; mobile support varies), offline PWA launching (requires production build + prior online load; fonts fall back offline), and GitHub Pages deep-link refreshes (render via `404.html` with HTTP `404` header).
* **Planned / Missing:** Single-utterance multi-field NLP extraction, automated unit/E2E/accessibility tests (`package.json` has no `test` script), regional Indian languages beyond English/Hindi, encrypted/authenticated storage, cross-device caregiver sync, and closed-app push alarms.
* **Unknown / Unverified:** Real-world recognition accuracy across diverse Indian household speech patterns and actual comprehension/usability with target older adults and caregivers.

### 8.2 Practical Next-Step Roadmap

1. **Automated QA Foundation:** Add Vitest unit tests (`storage.ts` recovery/migration, `occurrences.ts` scheduling/edit safety, `speech.ts` parsers) plus Playwright E2E and axe-core accessibility checks in CI before GitHub Pages deploy.
2. **Prototype Usability Testing:** Run small task-based tests in English and Hindi with older adults and caregivers covering voice error recovery, `"1-1-1"` meal-dose confirmation, date/time deferral, and shared-device `Hide details` expectations.
3. **Offline & Accessibility Hardening:** Bundle core UI/Devanagari font subsets locally if full visual fidelity offline is desired, audit screen-reader announcements (`NVDA`, `TalkBack`, `VoiceOver`), and remove or localize unused `ScreenPlaceholder.tsx` fallback copy.
4. **Post-Prototype Architecture Gate:** Only if validated user needs require closed-app alarms or multi-device family sync should the project introduce a backend/Web Push service or native wrapper—paired with authentication, encryption, and formal health-software regulatory review.

---

## 9. Live Demo and Setup

* **Live Website:** `https://meetkapadia1710-tech.github.io/Dawa-Dost/`
* **Repository:** `https://github.com/meetkapadia1710-tech/Dawa-Dost`

Commands defined in `package.json:6-11`:

```bash
npm install        # Install dependencies (CI runs Node 22 with npm ci)
npm run dev        # Start local dev server at http://localhost:5173/Dawa-Dost/
npm run typecheck  # Run TypeScript check (tsc -b --noEmit)
npm run build      # Typecheck and bundle dist/ with /Dawa-Dost/, 404.html & sw.js
npm run preview    # Serve production dist/ build at http://localhost:4173/Dawa-Dost/
```

Vite serves the app under `/Dawa-Dost/` (`vite.config.ts:83`). To preview quickly, select **Load demo scenario** on **Caregiver setup** or any empty view, launch **Try demo reminder now** on **Today**, and clear local state anytime via **Settings & privacy → Clear demo data from this device**.

---

## 10. Sources Reviewed

* **Configuration, Build & Deployment:** `package.json`, `vite.config.ts`, `index.html`, `tailwind.config.ts`, `postcss.config.js`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.github/workflows/deploy-pages.yml`, `public/manifest.webmanifest`, `public/sw.js`, `README.md`.
* **Core App, Design System & State:** `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/styles/tokens.css`, `src/routes/screens.ts`, `src/types/reminder.ts`, `src/data/demoData.ts`, `src/context/AppStateContext.tsx`, `src/context/PwaContext.tsx`, `stitch_dawa_dost_medicine_companion/stitch_dawa_dost_medicine_companion/dawa_dost_design_system.md`, `1._welcome_language/code.html`.
* **Libraries & Localization:** `src/i18n/translations.ts`, `src/i18n/useTranslation.ts`, `src/lib/storage.ts`, `src/lib/occurrences.ts`, `src/lib/repeat.ts`, `src/lib/time.ts`, `src/lib/speech.ts`, `src/lib/speechOutput.ts`, `src/lib/dueMonitor.ts`, `src/lib/notifications.ts`, `src/lib/pwa.ts`.
* **Components & Pages:** `src/components/*` (`AddReminderButton`, `Button`, `FormField`, `RepeatScheduleField`, `ReminderCard`, `StatusBadge`, `VoiceResponsePanel`, `HideDetailsControl`, `DueReminderWatcher`, `StorageStatusBanner`, `OfflineSupportBanner`, `ActionFeedbackBanner`, `ConfirmDialog`, `EmptyState`, `InfoAlert`, `Icon`), `src/components/layout/*` (`AppLayout`, `AppHeader`, `BottomNavigation`, `SideNavigation`, `FlowHeader`, `AppFooter`, `SafetyNote`, `DemoDataLabel`), and all 16 files in `src/pages/*`.
* **Live Website Checks (`https://meetkapadia1710-tech.github.io/Dawa-Dost/`):** HTTP & asset checks on `/`, `manifest.webmanifest`, `sw.js`, `icons/*`, and `/today`; rendered headless Chrome DOM verification across `/`, `/caregiver-setup`, `/today`, `/add/method`, `/add/voice`, `/add/type`, `/add/review`, `/add/saved`, `/reminders`, `/reminders/history`, `/family`, `/settings`, `/reminder-due`, `/taken`, and `/remind-later`.
