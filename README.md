# FORM / 2027 — Svelte edition

A personal fitness journal implemented with **Svelte 5**, **Vite 8**, Lucide icons, and custom responsive CSS. This is a complete Svelte rewrite, not a wrapper around the previous website. It preserves the original January 4–December 31 schedule and backup format, and adds a premium dark/light interface.

## What's included
- Overview with daily routine, monthly ring, annual attendance, nutrition totals, week calendar, habits and measurement chart.
- Workout A/B with fourteen exercises, editable sets, alternatives, actual reps / time / load / RIR, auto-saved set entries, session completion and workout history.
- Nutrition diary, optional calorie and macronutrient references, Filipino meal examples, editable meal entries.
- Optional body measurement history, charts, exercise performance comparison.
- Recovery, daily habits, weekly check-ins, six-phase annual roadmap with 156 planned sessions.
- Private profile, light/dark theme, backup export/import and reset.

## Run locally
Use Node.js **22.12+ or 24 LTS**; the recommended version is Node 24.
1. Extract this archive into `C:\Development\fitness-2027-svelte`.
2. In VS Code, open the extracted folder containing `package.json`.
3. In the VS Code terminal:

```powershell
npm ci
npm run dev
```

Open the address printed by Vite (usually http://localhost:5173). Build and preview the production app using:

```powershell
npm test
npm run build
npm run preview
```

## GitHub Pages deployment (GitHub Actions)
Create a **new empty** GitHub repository named `fitness-2027-svelte` (public if using GitHub Free Pages). The repository should not be initialized with a README as the project already has one.

```powershell
git init
git add .
git commit -m "Build FORM 2027 in Svelte"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/fitness-2027-svelte.git
git push -u origin main
```

Replace YOUR_USERNAME. At GitHub: repository **Settings → Pages → Build and deployment → Source → GitHub Actions**.
The included `.github/workflows/deploy.yml` installs the lockfile dependencies, runs the automated tests, builds the app and uploads the production `dist/` folder through GitHub Pages.

If the first push ran before Pages was enabled, open **Actions → Deploy FORM 2027 → Run workflow**. After a successful deployment, Settings → Pages shows the live address. The expected project URL is `https://YOUR_USERNAME.github.io/fitness-2027-svelte/`. Vite uses relative assets and hash navigation to support repository subpaths. The new site is not published until you configure and run the workflow.

Official Vite deployment instructions: https://vite.dev/guide/static-deploy#github-pages

## Migrating from the original FORM 2027
Before changing versions, open the original website, then **Settings & backup → Export backup**. In the Svelte edition, use **Import backup** and select the file. The v1 schema and storage key remain compatible. Data on the same origin is loaded automatically, but a different URL or browser requires manual transfer. Do not upload the private JSON file to GitHub.

## Privacy
There are no accounts, remote databases, tracking services or automatic cloud synchronization. The site itself can be public, but personal information is entered locally into your browser, not embedded in source code. LocalStorage is not encrypted or protected by a login: anyone who has access to the browser profile can view the journal. Clearing browser/site data or using private browsing can lose records. Keep regular JSON backups safely. Optional progress photos are kept outside the project.

## Initial setup
- Visit Settings and enter your name, age, height, starting weight and desired goals. Nutrition targets are optional estimates.
- Set the journal date to January 3 to record optional baseline measurements, then January 4 to begin Workout A.
- Train Monday, Wednesday and Friday, alternating A/B. January weeks 1–2 start with two sets; progress to three only if recovered. Later phases are adjustable rather than guaranteed advanced prescriptions.
- Add logs daily, review weekly, and use the calendar to revisit entries.

## Validation
`npm test` runs 14 dependency-free model tests (calendar, alternating schedule, January progression, completion, validated data format and migration). `npm run build` verifies compilation. A browser smoke test checked reactive workouts, meal totals, measurements and exercise history, habit persistence, both themes, profile updates, calendar render, reset and refresh persistence. The previous backup schema is covered by model tests; do an actual backup/restore on your device before relying on it. GitHub Actions is supplied but not yet run on your repository.

Safety: Training and nutrition references are flexible, not medical advice. Use secure equipment, work within your abilities and prioritize recovery. Stop for sharp pain, dizziness or unusual discomfort; ask a qualified clinician if injuries or conditions may affect training.
