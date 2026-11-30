# Friend & Cold-Start Verification Checklist (Dawa-Dost)

Use this short checklist to ask a friend or independent reviewer to test Dawa-Dost on a separate computer before hackathon submission.

> **Before sharing with a friend:** Commit and push your local changes (`Dockerfile`, `docker-compose.yml`, `docker/nginx.conf`, `.dockerignore`, updated `README.md`, and `submission/`) to GitHub first so `git clone` downloads the Docker setup automatically.

---

## 1. Prerequisites
- [ ] **Git** installed
- [ ] **Docker Desktop** (Windows/macOS) or **Docker Engine + Docker Compose v2** (Linux) installed and running
- [ ] A modern browser (**Chrome** or **Edge** recommended if testing browser voice input; voice input is optional)
- [ ] **No `.env` file, API key, or login required**

---

## 2. Clone & One-Command Start
Open a terminal (PowerShell, Terminal, or bash) and run:

```bash
git clone https://github.com/meetkapadia1710-tech/Dawa-Dost.git
cd Dawa-Dost
docker compose up --build
```

Verify in terminal output:
- [ ] Docker builds the multi-stage image without errors (`npm ci`, Vite build, Nginx image).
- [ ] Container starts and listens on port `3000`.
- [ ] You did **not** need to create a `.env` file or enter any secrets.

---

## 3. Browser Functional Checks (`http://localhost:3000/`)
> **Privacy reminder:** Enter **fictional sample names only** (for example, `Sample Morning Vitamin` or `Demo Tablet`). Never enter real patient names, prescriptions, or personal health details.

- [ ] **Root loads Dawa-Dost:** Open `http://localhost:3000/` and confirm the Dawa-Dost Welcome screen appears (not a default Nginx welcome page or broken blank screen).
- [ ] **Language switch:** Toggle between **English** and **हिन्दी (Hindi)** and confirm headings, buttons, and labels update cleanly.
- [ ] **Demo data setup:** Load the sample demo profile/routine and confirm sample reminders appear on **Today**.
- [ ] **Mobile & desktop layout check:** Open DevTools device view at ~`360px`–`390px` width (or test on a narrow window) and confirm the **Add reminder** button stays accessible without overlapping reminder cards, text, or bottom navigation, with no sideways scrolling.
- [ ] **Add reminder (typed flow):** Complete the step-by-step typed reminder flow using a fictional item and confirm it appears in **Today** and **Reminders**.
- [ ] **Voice input check (optional, Chrome/Edge/Safari):** Open voice entry once. Either test a short single-field spoken phrase with mic permission allowed, **or** deny/skip mic permission and verify the **`Type this instead`** fallback lets you finish cleanly.
- [ ] **Due notification & History flow:** Open a due reminder card, mark it taken/skipped/snoozed, and confirm **History** updates and persists after refreshing the page.
- [ ] **Deep-route refresh check:** Open or refresh `http://localhost:3000/today` and `http://localhost:3000/settings` directly in the address bar and confirm the React app loads normally (no `404 Not Found`).

---

## 4. Clean Shutdown
In the terminal (or a second terminal inside the `Dawa-Dost` folder), stop the container:

```bash
docker compose down
```

- [ ] Container stops cleanly and `http://localhost:3000/` is no longer served.

---

## 5. Also Check the Live Hosted Link (Optional Comparison)
- [ ] Open **https://meetkapadia1710-tech.github.io/Dawa-Dost/** and confirm it loads the same Dawa-Dost prototype experience.

---

## 6. If Something Breaks — What to Send Back
If any step fails, send the project owner:
1. Your OS & browser (e.g., `Windows 11 + Chrome 131` or `macOS + Safari`).
2. Whether **Docker Desktop** was open and running before `docker compose up --build`.
3. The exact URL you opened when it failed.
4. Copy-pasted terminal output from `docker compose up --build`.
5. Screenshot + any red error lines from **Browser DevTools -> Console / Network**.
