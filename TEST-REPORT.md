# LightBoat — test report

Date: 2026-11-27. Commands: `node tests/test-scheduler.js`
and `node tests/simulate.js` (Node v24, no dependencies).

## 1. Scheduler unit tests — 12 / 12 passed

| Test | Result |
|---|---|
| New item is due in 1 day | pass |
| Correct answers climb the ladder 1/3/7/14/30 | pass |
| A wrong answer resets the ladder to 1 day | pass |
| Wrong on a mastered item un-masters it | pass |
| Same input always gives the same output | pass |
| review() does not mutate its input | pass |
| Invalid outcome throws | pass |
| isDue: today and earlier are due, tomorrow is not | pass |
| dueItems filters by date | pass |
| addDays crosses month and year boundaries | pass |
| aggregate counts by type, cause and mastered | pass |
| aggregate of an empty list is all zeros | pass |

## 2. Measured simulation — 12 real wrong questions

Command: `node tests/simulate.js`. The 12 questions are the 8 seed
questions plus 4 extra hand-written ones, all created 2026-11-27.

| Check | Measured value |
|---|---|
| Total questions | 12 |
| Due on 2026-11-28 (day 1) | 12 |
| After day-1 reviews (8 correct, 4 wrong) | correct → next review 2026-12-01, stage 1; wrong → 2026-11-29, stage 0 |
| Due on 2026-12-01 | 12 |
| After day-4 reviews | twice-correct → 2026-12-08, stage 2; wrong-again → 2026-12-02; recovered (wrong then correct) → 2026-12-04 |
| Mastered after 5 consecutive correct | mastered = true, next review 2027-02-20 |
| Aggregate by type | reading 3, vocab 3, listening 3, translation 2, writing 1 |
| Aggregate by cause | grammar 5, vocab 3, listening 2, translation 2, careless 1 |
| Deterministic replay | aggregates identical on replay: true |

## 3. Syntax and serving checks (2026-11-27)

- `node --check` passes for all 7 JS files
  (scheduler, db, seed, app, sw, test-scheduler, simulate).
- All `src`/`href` references in `index.html` resolve to existing files
  (README.md was missing at first check and has since been written).
- Served locally with `python3 -m http.server`: all 9 files return HTTP 200
  (index.html, style.css, 4 app JS files, sw.js, manifest, icon).
- **Total site size: 53,708 bytes (~52 KB)** — under the 1 MB target.
  No external fonts, images, or CDN dependencies.

## 4. Manual checks still required in a real browser (no browser on this machine)

The parent agent must do these on the live GitHub Pages link before
submitting, and tick them off in `SUBMISSION-CHECKLIST.md`:

1. Open the Pages link, click "加载 8 道示例错题", confirm 8 questions load.
2. Add one question by hand, refresh the page, confirm it is still there.
3. Do one review round: hide answer → reveal → "这次答对了" → next-review
   date moves to +3 days.
4. Turn on airplane mode / disconnect, refresh the page, confirm the app
   loads and review still works (service worker).
5. Open the print export, confirm the printable page lists all questions
   and the print dialog opens.
6. Export JSON, delete one question, import the JSON back, confirm the
   class-frequency list appears.
7. Toggle large-text and high-contrast modes; tab through add → review
   using only the keyboard.
8. Confirm the PWA install prompt appears (or "Add to Home screen" works)
   on a phone.

## 5. Known limitations (not hidden)

- No automated UI test; acceptance is the manual click-through above.
- `db.js` localStorage fallback is not covered by Node tests (IndexedDB
  does not exist in Node); it is only exercised in the browser.
- Speech synthesis depends on the device's built-in voices; if a device
  has none, the button shows a message instead of failing silently.
- The 48-word list is a starter set, not a full CET-4 vocabulary.
- GitHub Pages link is not live yet (no GitHub login on this machine).
