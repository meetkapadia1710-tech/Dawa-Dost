# Dawa Dost

A bilingual (English and हिन्दी) mobile-first web prototype for organizing daily family medicine reminders in the browser.

> **Prototype & Health-Safety Notice:** Dawa Dost is a **prototype reminder tool, not a medical service**, and does **not** provide medical advice. Always follow instructions from a healthcare professional. All data shown uses fictional demo examples or user-entered test schedules saved locally in the browser—no backend server, account system, clinical database, or real patient records are used.

---

## What Dawa Dost Does & Who It Is For

Dawa Dost is built for family caregivers and adults helping manage everyday medication schedules on a phone or computer without creating accounts or setting up cloud servers:

- **Voice-first or typed reminder entry:** Enter reminders in English (`en-IN`) or Hindi (`hi-IN`) using step-by-step guided browser speech input (when supported) or a structured keyboard form (`Once`, `Every day`, or `Selected days of the week`, with explicit local calendar dates).
- **Reviewable voice extraction:** The original recognized transcript stays visible. Clear spoken clock times are converted to a time field, and a complete explicit breakfast/lunch/dinner count can be formatted in that order (for example, `1-1-1`). The person reviews the formatted value before continuing; unclear dose or schedule details are never guessed.
- **Calm in-app check-ins & History:** Surfaces reminders on **Today** as they become due (`Upcoming → Due → Taken or Remind me later`, with unanswered items shown neutrally as `No response yet`) and groups past occurrences in reverse chronological order in **History**.
- **Shared-device awareness:** Includes an optional **Hide details** display toggle on **Today**, **Reminders**, **Family**, and **Reminder due** that masks medicine names and doses on screen and omits them from spoken prompts.

---

## Main User Journey & Secondary Screens

**Primary voice-first reminder flow:**

1. **Welcome & language** (`/welcome`) — Introduces Dawa Dost and selects **English** or **हिन्दी (Hindi)**.
2. **Caregiver setup** (`/caregiver-setup`) — Optional display name or quick-fill nickname (`Maa (Sunita)`, `Papa (Rajesh)`, `Dadi`), or load the fictional demo scenario.
3. **Today** (`/today`) — Morning / Afternoon / Evening schedule overview, due reminders section, quick add CTA, and optional **Try demo reminder now** preview.
4. **Add reminder: input method** (`/add/method`) — Choose **Speak details** or **Type details** while preserving drafts when navigating back.
5. **Voice capture** (`/add/voice`) **or Typing fallback** (`/add/type`):
   - **Voice capture:** Explains microphone permission before starting, requests permission only after tapping **Continue with voice**, and captures 5 steps (`Medicine name` → `Dose` → `Reminder time` → `Repeat` → `Date`) with verbatim transcript editing and per-step retry.
   - **Typed entry:** Full keyboard form (`Type details` / `Type this instead` fallback) enforcing local calendar dates, times, and repeat patterns with past-date/past-time validation.
6. **Review & confirm** (`/add/review`) — Shows the summary (`"I heard …"`), optional **Read details aloud**, inline editing, and explicit confirmation (`Confirm and save`, plus impact confirmation when editing an existing reminder’s schedule).
7. **Reminder saved** (`/add/saved`) — Displays the saved summary (or clearly explains when held only in session memory if browser storage failed), linking to **Today** or **Add another reminder**.
8. **Reminder due** (`/reminder-due`) — Focused prompt with optional **Hear prompt** audio playback, optional tap-to-speak **Say a response**, **Taken**, **Remind me later**, and **Edit reminder**.
9. **Taken response** (`/taken`) **or Remind me later** (`/remind-later`):
   - **Taken:** Records only the user’s in-app tap (`Taken — reported by the user`) and links to **Today** and **History**.
   - **Remind me later:** Lets the user pick a future time/date for that occurrence alone without altering the recurring schedule, linking to **Today** and **History**.

**Secondary navigation & views (`AppLayout` sidebar + mobile bottom bar):**

- **Reminders** (`/reminders`) — Manage active and paused schedules (`Edit`, `Pause`/`Resume`, `Remove` confirmation dialog), view upcoming/past occurrences, and open **History** (`/reminders/history`).
- **Family** (`/family`) — Same-device caregiver view displaying Today’s local schedules and user-reported tap statuses (no external messaging or remote sync).
- **Settings & privacy** (`/settings`) — Language toggle, spoken prompts toggle, optional neutral browser notifications opt-in, **Hide details** toggle, microphone/voice privacy explanation, static-shell offline & install status, live browser storage status card, and **Clear demo data from this device**.

---

## Technologies & Project Structure

### Tech Stack (`package.json`)

- **UI & Routing:** React (`^19.0.0`), React DOM (`^19.0.0`), React Router (`react-router-dom` `^7.1.0`)
- **Language & Build:** TypeScript (`^5.7.2`), Vite (`^6.0.0`), `@vitejs/plugin-react` (`^4.3.4`)
- **Styling:** Tailwind CSS (`^3.4.17`), `@tailwindcss/forms` (`^0.5.9`), PostCSS (`^8.4.49`), Autoprefixer (`^10.4.20`)
- **Browser APIs (client-side only):** Web Storage (`localStorage`), Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` and `speechSynthesis`), Permissions API, Web Notifications API (`Notification`), Service Worker + Web App Manifest (`public/sw.js`, `public/manifest.webmanifest`, `beforeinstallprompt`)
- **Backend / External APIs:** None

### Repository Layout

```text
├── .github/workflows/
│   └── deploy-pages.yml        # GitHub Actions workflow to build & deploy dist/ to Pages
├── index.html                  # App shell HTML, font links, base-aware manifest & icons
├── package.json                # Dependencies and Vite/TypeScript scripts
├── vite.config.ts              # Vite base ('/Dawa-Dost/'), React, 404 fallback & SW precache
├── tailwind.config.ts          # Calm Care theme colors, typography, spacing & radii
├── public/
│   ├── manifest.webmanifest    # PWA metadata with relative paths ("./", "icons/...")
│   ├── sw.js                   # Static-shell-only SW derived from script base path
│   └── icons/                  # App SVG/PNG icons (192, 512, maskable, Apple touch)
├── src/
│   ├── App.tsx                 # BrowserRouter (base-aware basename), speech cleanup, DueReminderWatcher
│   ├── main.tsx                # React 19 root mount
│   ├── components/             # Shared UI (ReminderCard, VoiceResponsePanel, StatusBadge,
│   │   └── layout/             # StorageStatusBanner, OfflineSupportBanner, ConfirmDialog, etc.)
│   ├── context/                # AppStateContext (store/persistence), PwaContext (online/install/SW)
│   ├── data/demoData.ts        # Fictional sample reminder & demo profile constants
│   ├── i18n/                   # English & Devanagari Hindi dictionaries (translations.ts)
│   ├── lib/                    # Storage schema, occurrence scheduler, speech/date/time helpers
│   ├── pages/                  # Screen implementations (Welcome, Caregiver, Today, Add flows, Due, etc.)
│   ├── routes/screens.ts       # Route constants, navigation items & Stitch screen metadata
│   ├── styles/tokens.css       # CSS custom properties matching Stitch Calm Care
│   └── types/reminder.ts       # TypeScript models for schedules, occurrences & drafts
└── stitch_dawa_dost_medicine_companion/
                                # Preserved Stitch UI exports & dawa_dost_design_system.md
```

---

## Reviewer Quick Start (Docker & Live Demo)

Run the prototype locally in one command using Docker Compose, or open the hosted GitHub Pages demo directly:

- **Live GitHub Pages Demo:** https://meetkapadia1710-tech.github.io/Dawa-Dost/
- **Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with the `docker compose` v2 plugin). No Node.js install, API key, or `.env` file is required — the app runs completely client-side with built-in demo data in browser `localStorage`.
- **Start locally (one command):**
  ```bash
  docker compose up --build
  ```
- **Open locally:** [http://localhost:3000/](http://localhost:3000/) (port `3000` mapped to container port `3000`, serving the SPA directly at `/` with client-side deep-route refresh support while leaving GitHub Pages' `/Dawa-Dost/` base path untouched).
- **Stop the container:** Press `Ctrl+C` in the running terminal, or run:
  ```bash
  docker compose down
  ```

---

## Setup & Run Commands (Local Node.js)

Copied directly from `package.json` (`scripts`):

```bash
# Install dependencies
npm install

# Start Vite development server at http://localhost:5173/Dawa-Dost/ (SW caching skipped)
npm run dev

# Run TypeScript typecheck only (tsc -b --noEmit)
npm run typecheck

# Typecheck & create production bundle in dist/ with /Dawa-Dost/ base, 404.html & sw.js
npm run build

# Serve the production dist/ build locally at http://localhost:4173/Dawa-Dost/
npm run preview
```

> **Note on base path:** Because `vite.config.ts` sets `base: '/Dawa-Dost/'`, local `npm run dev` and `npm run preview` serve the app under the `/Dawa-Dost/` sub-path rather than `/`.
>
> **Note on tests:** `package.json` does not define a `test` script or ship an automated test suite in the repository.

---

## GitHub Pages Demo Deployment

This repository includes deployment configuration ready for GitHub Pages without pushing or publishing automatically:

- **Vite base path & routing:** `vite.config.ts` sets `base: '/Dawa-Dost/'` for the `Dawa-Dost` repository, generates `dist/404.html` from the built shell for client-route refreshes on static hosting, and prefixes precached assets in `dist/sw.js`. `<BrowserRouter>` (`src/App.tsx`), `index.html`, `public/manifest.webmanifest`, `public/sw.js`, and `src/lib/pwa.ts` resolve routes and static assets relative to Vite's configured base rather than assuming `/`.
- **GitHub Actions workflow:** `.github/workflows/deploy-pages.yml` builds `./dist` using `npm ci` and `npm run build` (`tsc -b && vite build`) and deploys using GitHub's official Pages actions on pushes to `main` or manual `workflow_dispatch`.
- **Forks / renamed repos:** If hosting under a different repository name, update `base` in `vite.config.ts` to match `/<your-repo-name>/`.

### Steps to Enable & Publish on GitHub

1. Commit your changes locally and push the `main` branch to GitHub (`origin`).
2. Confirm your GitHub repository visibility allows GitHub Pages (public repository for free GitHub accounts).
3. On GitHub, open the repository → **Settings** → **Pages**.
4. Under **Build and deployment** → **Source**, select **GitHub Actions**.
5. Open the **Actions** tab → select **Deploy static site to GitHub Pages** → click **Run workflow** (or push a new commit to `main`).

### Finding the Published URL (After Deployment Succeeds)

The live GitHub Pages deployment is available at **https://meetkapadia1710-tech.github.io/Dawa-Dost/**. Whenever new commits trigger the workflow and the `deploy` job finishes, you can also verify the published URL in any of these places on GitHub:

- **Actions** → the completed **Deploy static site to GitHub Pages** run summary (shown under the `deploy` job / `github-pages` environment card)
- Repository **Settings** → **Pages** (banner at the top showing where the site is published)
- Repository home sidebar → **Deployments** → `github-pages`

For `meetkapadia1710-tech/Dawa-Dost`, the expected repository Pages URL path structure once published is `https://meetkapadia1710-tech.github.io/Dawa-Dost/` (always verify the exact URL reported by GitHub after deployment).

---

## How to Use the Demo Scenario

1. Click **Load demo scenario** on **Caregiver setup**, **Today** (empty state), **Reminders** (empty state), or **Family** (empty state).
2. This loads only fictional sample data in the browser:
   - Profile: `Demo family member`
   - Reminder: `Sample medicine`, dose `As written on sample instructions`, scheduled at `09:00` for today (`Demo entry • Sample schedule`)
3. On **Today**, tap **Try demo reminder now** to preview **Reminder due** (`/reminder-due`), **Taken** (`/taken`), **Remind me later** (`/remind-later`), and **History** (`/reminders/history`) immediately—even before creating your own reminders.
4. Click **Reset demo** on **Today**, **Reminders**, or **Family** to remove only the demo profile and sample entry while leaving any reminders you added intact.

---

## What Data Is Stored Locally & How to Clear It

### Local Storage Format

Dawa Dost stores its working data locally in **one versioned JSON record** under the `localStorage` key `dawadost_foundation_state_v1` (`CURRENT_STORAGE_SCHEMA_VERSION = 1` in `src/lib/storage.ts`):

- `schemaVersion`: schema integer (`1`), preserving unrecognized fields across compatible reads/writes
- `preferences`: app language (`en` / `hi`), optional member display name, spoken prompts toggle, optional browser notifications toggle, and visual **Hide details** flag
- `reminders`: saved reminder schedules (medicine name, dose text, explicit date/start date, time, repeat pattern, active/paused state, origin)
- `occurrences`: individual scheduled/deferred occurrences and user-tapped response timestamps
- `alertedOccurrences` / `selectedInputMethod` / `draftReminder` / `lastSavedReminderId`

**Important storage facts:**

- **Unencrypted storage:** Records in `localStorage` are stored unencrypted in plain JSON. Anyone who can access the browser profile on this device can view them.
- **No audio stored:** Dawa Dost never records or stores raw microphone audio files.
- **Service worker exclusion:** In production builds (`npm run build`), `public/sw.js` caches only static app shell assets (`index.html`, icons, manifest, built CSS/JS). Profiles, medicine names, dose text, reminders, occurrences, and transcripts stay strictly in `localStorage` and are never written to Cache Storage.
- **Corrupt / full / blocked recovery:** If `localStorage` is blocked, full (`QuotaExceededError`), or holds malformed JSON / unsupported schema versions, Dawa Dost keeps any existing unreadable bytes untouched (never auto-wiping them) and displays a banner offering session-only memory continuation (**Keep existing data untouched**), **Retry save**, or confirmed **Clear demo data**. Confirmation screens never report `"Saved"` unless the write actually succeeded.

### Clearing Local Data

- **In the app:** Open **Settings & privacy** (`/settings`) → click **Clear demo data from this device** and confirm in the dialog (or click **Clear demo data** in the storage recovery banner when storage is full or unreadable).
- **Via browser tools:** Open Browser DevTools → **Application** → **Local Storage** → delete `dawadost_foundation_state_v1` (or use browser site settings to clear site data/caches).

---

## Known Technical & Feature Limits

- **In-tab reminders only (no reliable closed-app alarms):** `DueReminderWatcher` checks schedules only while a Dawa Dost tab remains open in an active browser. Alerts do not fire when the tab or browser is closed, or when mobile operating systems suspend background tabs.
- **Speech input & voice output limits:**
  - Relies on the browser’s Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` and `speechSynthesis`), which is unsupported or restricted in some browsers (such as Firefox desktop or certain embedded webviews).
  - Requests `en-IN` or `hi-IN` where supported, which does not cover every Indian language or accent variation.
  - Depending on the browser and OS, spoken audio may be transmitted to the browser or OS vendor’s speech service for transcription—Dawa Dost cannot guarantee on-device-only speech processing.
  - Offline voice recognition typically requires internet connectivity depending on browser vendor; keyboard typed entry remains available.
- **Browser notifications limits:**
  - Notifications are optional, require explicit user toggle + browser permission, and are unsupported in some runtimes.
  - Triggered notifications show only `"Dawa Dost"` and `"A Dawa Dost reminder is due"` (no medicine names or doses), though the notification still appears on system notification panels or lock screens visible to anyone looking at the device.
- **Offline behavior limits:**
  - Offline static-shell loading requires a **production build** (`npm run build` + `npm run preview` or HTTPS/localhost hosting) after the app has loaded at least once online (`src/lib/pwa.ts` intentionally skips service worker registration during `npm run dev`). Local `localStorage` data remains accessible while offline unless blocked or cleared by the browser.
- **Shared-device privacy limit:** **Hide details** is a visual display setting only (on **Today**, **Reminders**, **Family**, and **Reminder due**, plus omitting medicine/dose text from spoken prompts). It is not a lock, password, authentication gate, or encryption.

---

## Health-Safety Limits

- **Not a medical service:** Dawa Dost does not diagnose, advise, verify prescriptions, check drug interactions, recommend catch-up doses, or issue clinical guidance.
- **No inferred medicine details:** Dawa Dost does not autocorrect, translate, suggest a dose, or guess an unclear schedule/date. Voice input keeps the original transcript visible and only formats a complete explicit meal-count phrase into breakfast-lunch-dinner shorthand for confirmation. Past or ambiguous dates/times are rejected rather than silently moved to another day.
- **Neutral reporting only:** Tapping **Taken** records only a user-reported in-app tap (`Taken — reported by the user`) and does not prove medication ingestion. Unanswered due or past items remain neutral (`No response yet`), without adherence scores, compliance percentages, or `"missed"` labels.

---

## Stitch Reference Map

The original Stitch exports remain preserved untouched under `stitch_dawa_dost_medicine_companion/stitch_dawa_dost_medicine_companion/` (along with `stitch_dawa_dost_medicine_companion.zip`) and `dawa_dost_design_system.md` ("Dawa Dost — Calm Care Design System").

### Screens Implemented vs. Stitch Exports

All 13 Stitch screen definitions in `src/routes/screens.ts` have full interactive React page implementations (plus two companion task screens added for the complete flow):

| #   | Screen                      | Route                | Notes                                                                                                         |
| --- | --------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | Welcome & language          | `/welcome`           | `WelcomeLanguagePage.tsx` (EN / हिन्दी selection + Hindi voice example)                                       |
| 2   | Caregiver setup             | `/caregiver-setup`   | `CaregiverSetupPage.tsx` (nickname/suggestions, draft preserved on Back, demo loader)                         |
| 3   | Today dashboard             | `/today`             | `TodayPage.tsx` (Morning/Afternoon/Evening groups, Due today section, demo preview)                           |
| 4   | Add reminder: input method  | `/add/method`        | `AddReminderMethodPage.tsx` (Speak vs. Type chooser with Back-draft preservation)                             |
| 5   | Add reminder: voice capture | `/add/voice`         | `AddReminderVoicePage.tsx` (explicit permission intro, 5-step Web Speech capture, typing fallback)            |
| —   | Add reminder: type details  | `/add/type`          | `AddReminderTypePage.tsx` (full typed schedule form & voice fallback editor)                                  |
| 6   | Add reminder: review & edit | `/add/review`        | `AddReminderReviewPage.tsx` (read-aloud verification, verbatim editor, safe edit impact prompt)               |
| 7   | Reminder saved              | `/add/saved`         | `ReminderSavedPage.tsx` (verifies persistence status; session-only notice on storage failure)                 |
| 8   | Reminder due                | `/reminder-due`      | `ReminderDuePage.tsx` (in-app prompt, audio playback, tap-to-speak response, Taken / Remind me later)         |
| 9   | Taken response              | `/taken`             | `TakenResponsePage.tsx` (neutral tap record + links to Today and History)                                     |
| 10  | Remind me later             | `/remind-later`      | `RemindLaterPage.tsx` (user-picked local time/date deferral for a single occurrence + History link)           |
| 11  | Family caregiver view       | `/family`            | `FamilyCaregiverPage.tsx` (same-device local response status overview)                                        |
| 12  | Reminders list              | `/reminders`         | `RemindersListPage.tsx` (schedule management: Edit, Pause/Resume, confirmed Remove, History link)             |
| —   | History                     | `/reminders/history` | `HistoryPage.tsx` (reverse-chronological grouped occurrence history)                                          |
| 13  | Settings & privacy          | `/settings`          | `SettingsPrivacyPage.tsx` (language, speech, notifications, hide details, PWA/offline, storage status, reset) |
