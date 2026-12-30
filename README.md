# FORM / 2027

A responsive, standalone fitness journal for a three-day-per-week, at-home full-body strength routine. The scheduled year runs January 4 through December 31, 2027, alternating Workout A and B on Monday, Wednesday and Friday. January is a detailed foundation phase; later phases are adjustable rather than forced increases.

## What's included

- **Overview:** selected-day workout, weekly calendar, training completion, latest measurement, protein journal and daily habit checklist.
- **Workouts:** fourteen exercises with form cues and easier alternatives; editable set counts; actual reps/time, added resistance and RIR (reps in reserve); notes, draft/complete status, history, and last logged exercise comparison.
- **Nutrition:** manual food logging and optional macro estimates, editable personal targets, Filipino meal examples and affordable protein sources. Example values are approximate.
- **Progress:** optional measurements, historical trends, exercise-by-exercise performance table, and monthly photo-taking guidance. No arbitrary weight-loss target.
- **Habits:** date-specific checklist, walking time, sleep, recovery notes and weekly check-ins.
- **Roadmap:** six phases, full 2027 calendar and January progression.
- **Settings:** private profile, optional nutrition references, JSON backup/import and reset.

## Start locally (Windows)

1. Extract the ZIP into a dedicated folder, e.g. `C:\Development\fitness-2027`.
2. Open the folder in VS Code (make sure **index.html** is directly inside it).
3. Open `index.html` in your browser for a quick preview. For reliable storage use a local HTTP server instead. If Python is installed, run:

   ```powershell
   py -m http.server 8000
   ```

   Open http://localhost:8000 in your browser. Alternatively, use VS Code Live Server if you already have it installed.

There is no npm installation, build step, database, API key or paid service.

## Publish with GitHub Pages

Create a new, empty repository named `fitness-2027` under your GitHub account. GitHub Free supports Pages for public repositories. Avoid initializing the GitHub repository with a README because this project already includes one.

Open the extracted project folder in VS Code. In its terminal:

```powershell
git init
git add .
git commit -m "Initial FORM 2027 fitness journal"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/fitness-2027.git
git push -u origin main
```

Replace YOUR_USERNAME with your GitHub username. If the terminal asks for authentication, use your normal GitHub sign-in / Git Credential Manager flow.

On GitHub:
1. Open the repository, then Settings → Pages.
2. Under Build and deployment, choose **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then Save.
4. Wait for deployment and use the displayed Visit site link. For the repository name above, the normal project URL is `https://YOUR_USERNAME.github.io/fitness-2027/`.

Official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

For updates, modify files, then use `git add .`, `git commit -m "Update fitness journal"`, and `git push`.

## First use

1. Go to Settings & backup. Fill in your private display name, baseline age, height and weight, experience and goals. Set nutrition targets only if useful.
2. In Progress, choose January 3, 2027, and save any baseline measurements you wish to track. Photos are optional; keep them privately outside the repository.
3. Choose January 4 in the calendar and open Workout A. Log actual performance; check completion when done.
4. On training days alternate A and B, and prioritize recovery. The calendar tracks planned dates. Extra completed sessions on recovery days remain in workout history but don't inflate planned-attendance totals.
5. Log habits, nutrition and optional measurements; review every week and export backups regularly.

**Privacy:** A public GitHub Pages site exposes the website's source, not the personal journal stored in your personal browser. No profile name, personal starting measurements, completed sessions or other private data are embedded in the source. Everything you enter stays in localStorage for the current browser profile and site origin. It is not encrypted or account-protected, so anyone with access to that browser profile can view it. There is no cross-device synchronization. Export your backup from the old origin and import at the new one. Do not commit JSON backups, private photos, or health records to GitHub. Clearing website data or using private browsing can erase your records.

## Project contents

```text
index.html            # Entry point for GitHub Pages
assets/
  styles.css          # Responsive dashboard styling
  core.js             # Model, workout plans, validation and date helpers
  app.js              # Views, forms, calculations, local storage and backup
tests/
  core.test.js        # Dependency-free Node.js automated tests
.nojekyll             # Serve static files as-is through GitHub Pages
.gitignore            # Excludes backup and local private files
README.md
```

## Validation

Run with Node.js 20 or later:

```powershell
node --test tests/core.test.js
node --check assets/app.js
```

The tests validate the full 2027 schedule, alternation, January progression, calendar boundaries, phases, optional nutrition totals, attendance, measurement and exercise history, and backup normalization. Browser smoke tests checked workout completion, meal addition, measurement chart rendering, habit logging and persistence after refresh. Import/export data format is covered by the model tests; test the actual file transfer on your chosen browser before depending on it.

## Important notes

This journal converts a previously discussed plan into a flexible tracker. It is not individualized medical care or a promise of a particular physique. Training targets are suggestions; use a stable chair or counter, a secure backpack and manageable resistance, and take recovery seriously. Stop if you experience sharp pain, unusual dizziness or discomfort. Seek a qualified professional if a condition or prior injury may affect training. Calories/macros are optional and not instructions to restrict food. Eat enough to support energy and recovery, and adjust habits to suit your abilities.
