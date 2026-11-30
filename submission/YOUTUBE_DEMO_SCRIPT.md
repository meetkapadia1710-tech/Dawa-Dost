# Dawa-Dost YouTube Demo Script (Under 3 Minutes)

**Target length:** `2:40 – 2:50` (hard hackathon limit: `<= 3:00`)  
**Format:** Screen recording (`1920x1080`, browser window clear of personal bookmarks/tabs) with spoken English voiceover.  
**Live demo URL to show on screen / link:** `https://meetkapadia1710-tech.github.io/Dawa-Dost/`

> **BEFORE YOU HIT RECORD — PRIVACY & DATA SAFETY CHECK:**
> - Enter **fictional demo data only** (for example: `Sample Morning Tablet`, `500 mg`, `1-0-1`).
> - Do **not** type or speak real medicines you or your family take, real patient names, phone numbers, or prescription photos.
> - Open a **fresh browser window or clear local storage** before starting (`Settings -> Clear all local data` or Incognito) so the walkthrough starts cleanly on `/` (`Welcome`).

---

## Pre-Recording Setup Checklist
1. Open Chrome or Edge (recommended so Web Speech API works if you demonstrate mic input; have `https://meetkapadia1710-tech.github.io/Dawa-Dost/` loaded on the Welcome screen `/` — or use `http://localhost:3000/` started via `docker compose up --build`).
2. Keep a browser tab or clean slide note ready showing the live link `meetkapadia1710-tech.github.io/Dawa-Dost/` at the start and end.
3. Optional: keep DevTools Device Toolbar handy (`390px` width or split view) if you want a 10-second mobile glance on `Today`, or stay full desktop for maximum readability.
4. Keep notifications / microphone permissions ready **only** if you want to show live voice capture — otherwise use the **built-in `Type this instead` fallback plan** below.

---

## Timed Recording Script (`0:00` – `2:45`)

### `0:00 – 0:20` | Hook, Live Link & Problem Boundary (Welcome `/`)
- **On screen:** `/` (`Welcome` screen). Point cursor clearly at the live URL bar (`https://meetkapadia1710-tech.github.io/Dawa-Dost/`) and toggle once between **English** and **हिन्दी**.
- **Voiceover:**  
  *"Hi, this is Dawa-Dost — a bilingual English and Hindi browser prototype exploring calmer daily medicine reminders for adults and shared family phones. You can try the live prototype at meetkapadia1710-tech.github.io/Dawa-Dost without creating an account or signing in."*

### `0:20 – 0:45` | Instant Demo Setup (`Caregiver setup` -> `Today`)
- **On screen:** Continue to `/caregiver-setup`. Point out the optional nickname chips (`Maa (Sunita)`, `Papa (Rajesh)`), leave or pick a fictional demo label, and click **Load demo scenario** -> arrive on `/today`.
- **Voiceover:**  
  *"Instead of sign-up forms, Dawa-Dost stores preferences right in browser storage on the device. For testing, tapping 'Load demo scenario' loads fictional sample data onto Today—notice there are no anxious 'Missed' badges or adherence scores."*

### `0:45 – 1:15` | Prominent Add Reminder & Step-by-Step Voice Design (`/today` -> `/add/method` -> `/add/voice`)
- **On screen:** On `/today`, point out the prominent **Add reminder** button sitting cleanly in the layout above the cards. Click **Add reminder** (`/add/method`) -> choose voice entry (`/add/voice`). Pause briefly on the **Before we listen** privacy note (showing the mic stays off until you tap Continue).
- **Voiceover:**  
  *"Adding a reminder opens a focused flow. Notice the microphone stays off until I tap Continue. Instead of trying to split one rushed spoken sentence into five fields—which often breaks on medicine names or Hinglish—Dawa-Dost captures one field at a time so each step stays editable."*

### `1:15 – 1:50` | Field-by-Field Capture & Fallback (`/add/voice` -> `/add/type` -> `/add/review` -> `/add/saved`)
- **On screen (Plan A — Mic works):** Allow mic once, speak Step 1 (`Sample Morning Tablet`), inspect verbatim transcript, continue to Dose (`1 tablet` or `1-0-1`), then tap **Type this instead** on a remaining step (time `09:00`, repeat `Daily`, date) to show seamless switching -> land on `/add/review`, review details, click Save -> `/add/saved`.
- **On screen (Plan B — Speech-Recognition Fallback if Mic Fails):** *Do NOT panic or stop recording!* Keep talking calmly while clicking **`Type this instead`**:  
  *"If the browser speech service is unsupported, blocked, or offline, every step keeps a one-tap 'Type this instead' fallback. Here I type the fictional dose and schedule directly, review every field before saving, and save strictly to local browser storage."*
- **Key accuracy line to include:**  
  *"Vague times like '9 o'clock' without AM or PM are never guessed automatically—you pick the exact time on `/add/review`."*

### `1:50 – 2:15` | Open-Tab Due Reminder & Neutral History (`/today` -> `/reminder-due` -> `/taken` -> `/reminders/history`)
- **On screen:** On `/today`, click **Try demo reminder now** -> opens `/reminder-due`. Click **Taken** -> opens `/taken` (`Taken — reported by the user`), then continue to `/reminders/history` and `/family`.
- **Voiceover:**  
  *"While the browser tab stays open, clicking 'Try demo reminder now' previews the due-time card with two clear actions: 'Taken' or 'Remind me later'. Recording 'Taken' logs a self-reported tap in History—never proof of ingestion—while unlogged items stay neutral as 'No response yet'."*

### `2:15 – 2:45` | Privacy Masking, Shared-Phone Limits & Live Link Close (`/settings` -> `/today`)
- **On screen:** Open `/settings`. Toggle **Hide details** on (show masked sample details on screen), note **Reset demo** & the always-visible prototype safety note, and finish on `https://meetkapadia1710-tech.github.io/Dawa-Dost/`.
- **Voiceover:**  
  *"On a shared phone, 'Hide details' lets users mask medicine and dose text on screen and in spoken prompts—though as our Settings note makes clear, data is local JSON masking, not encryption, and reminders only fire while this tab stays open. Dawa-Dost is a prototype reminder companion, not a medical service. You can run it locally in one Docker command via GitHub or test the live demo at meetkapadia1710-tech.github.io/Dawa-Dost. Thanks for watching."*

---

## Speech-Recognition Backup Plan (Quick Summary)
If `SpeechRecognition` throws an error (`network`, `not-allowed`, `no-speech`, or unsupported browser like Firefox):
1. Point briefly to the inline error/notice banner in the app so reviewers see graceful error handling in action.
2. Click **`Type this instead`** immediately and finish entering the fictional fields via keyboard/chips in `< 10` seconds.
3. Frame it intentionally in narration: *"Browser speech recognition varies by browser and vendor connectivity, so Dawa-Dost always gives users a one-tap typed fallback."* — this actually highlights one of your core architectural strengths!

---

## Suggested YouTube Upload Metadata
- **Visibility:** Public or Unlisted (verify hackathon rules; Unlisted works for all direct-link grading).
- **Suggested Title:** `Dawa-Dost — Calm Bilingual (EN/Hindi) Medicine Reminder Prototype Demo`
- **Suggested Description:**
  ```text
  Dawa-Dost is an early-stage, browser-only bilingual (English + हिन्दी) medicine reminder prototype designed for adults and shared household phones.

  Live Demo: https://meetkapadia1710-tech.github.io/Dawa-Dost/
  GitHub Repository: https://github.com/meetkapadia1710-tech/Dawa-Dost

  Note: Prototype only — not a medical service. No account, backend, or API keys required. Reminders fire only while the browser tab stays open. Sample data shown in this video is fictional.
  ```
