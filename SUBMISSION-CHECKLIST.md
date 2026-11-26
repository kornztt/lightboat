# Code for Humanity — submission checklist

Competition: Code for Humanity (Devpost, https://code-for-humanity.devpost.com/)
Deadline: **2027-01-15 20:00 Beijing time** (2027-01-15 07:00 EST).
Target: **submit on 2027-01-14 daytime** — one full day of buffer.
Project: LightBoat 轻舟错题本 — offline-first CET-4 wrong-question notebook.
Code directory: `~/workspace/competitions/code-for-humanity-2026/lightboat/`
Repo name to create: `lightboat` (public). Do NOT create the repo from this
machine — repo creation is the parent agent's step (GitHub App cannot create
repositories; use the browser with the user's account, as was done for
`cleanscore`).

## Step 1 — Push to GitHub (parent agent)

- [ ] Create empty public repo `kornztt/lightboat` (no README, no .gitignore,
      no license — the code already contains README.md and LICENSE).
- [ ] Select the new repo in the GitHub App installation so the connector
      can push to it.
- [ ] Push all files in `lightboat/` to `main` with `push-files`
      (snapshot procedure, same as `cleanscore`).
- [ ] Read back README.md from GitHub and confirm the commit SHA.
- [ ] Fix the "Deployment status" section in README.md if it still says
      "not yet pushed" (same fix as was applied to cleanscore).

## Step 2 — Enable GitHub Pages (parent agent, browser)

- [ ] Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.
- [ ] Open https://kornztt.github.io/lightboat/ and confirm it loads.

## Step 3 — Browser click-through (parent agent, before 2027-01-10)

Tick off every item in `TEST-REPORT.md` §4 on the live Pages link:

- [ ] 8 seed questions load.
- [ ] Add a question by hand → refresh → still there.
- [ ] One review round moves the next-review date to +3 days.
- [ ] Airplane mode → refresh → app loads, review works.
- [ ] Print export lists all questions; print dialog opens.
- [ ] JSON export → import back → class-frequency list appears.
- [ ] Large-text + high-contrast toggles; keyboard-only add → review.
- [ ] PWA install prompt / Add to Home screen works on a phone.

## Step 4 — Video (2027-01-04 to 2027-01-10)

- [ ] Record per `docs/demo-script.md` (≤ 3 minutes, target 2:30).
- [ ] Show the offline switch on camera (airplane mode on, refresh, works).
- [ ] Upload as a public YouTube link; confirm it plays without logging in.

## Step 5 — Re-check the rules (around 2027-01-08)

- [ ] Open https://code-for-humanity.devpost.com/rules — check for a new AI
      clause, changed deadlines, or changed video-hosting requirements.
- [ ] Adjust `docs/ai-disclosure.md` and the README if the rules changed.

## Step 6 — Devpost submission (2027-01-14 daytime, parent agent, browser)

Use the user's existing Devpost account (same as Codegeist 1310254 and
STEM2Connect 1321648). Do not create a new account. Free entry.

- [ ] Title: LightBoat — Offline CET-4 Wrong-Question Notebook for
      Under-Resourced Schools (or the Chinese title used in the README).
- [ ] Description: follow the outline in the tech plan — Inspiration,
      What it does, How we built it, Challenges, Accomplishments,
      What we learned, What's next. Use only measured numbers from
      TEST-REPORT.md (12/12 tests, 52 KB site, ladder dates).
- [ ] Paste the AI disclosure from `docs/ai-disclosure.md` (English).
- [ ] Links: public GitHub repo `https://github.com/kornztt/lightboat`
      and the ≤ 3-minute video link.
- [ ] Submit, screenshot the confirmation page, save the public project URL.

## After submitting

- [ ] Results: 2027-01-23. Check Devpost and the registration email for
      the participation certificate (delivery method unconfirmed — watch
      for the notification).
- [ ] Do not edit the repo in ways that break the demo link after submitting.

## What is NOT claimed

- No cash prize is claimed (the contest has none — 5 non-cash awards only).
- No retention-rate or score-improvement numbers are claimed anywhere.
- No certificate format (electronic/paper) is claimed — delivery is unconfirmed.
