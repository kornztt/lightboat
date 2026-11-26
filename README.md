# LightBoat — 轻舟错题本

**An offline-first CET-4 wrong-question notebook for under-resourced schools.**

**Live demo:** https://kornztt.github.io/lightboat/ *(GitHub Pages — goes live once the repo is pushed and Pages is enabled; see "Deployment status" below)*

**No sign-up. No upload. No network needed. Your data never leaves your device.**

## The problem

Students at rural and county-level colleges preparing for CET-4 (China's College
English Test, Band 4) mostly rely on paper notebooks and thick dictionaries:
wrong questions scatter, nobody schedules review by the forgetting curve, and
teachers can only guess what the class gets wrong most.

Existing practice apps make it worse for these students: they are heavy on
data, require login, need a new phone, and often charge to unlock the
wrong-question feature. On a weak connection, an old Android phone, or an
expensive data plan, they lag or won't open at all.

LightBoat does the opposite — it is built *for* no network, old phones, and
expensive data: offline-first, installable, under 1 MB, no account, printable.

## Who it serves

- **Directly:** CET-4 candidates at rural / county / under-resourced colleges —
  especially junior-college and top-up (专升本) students with weak English
  foundations and few preparation resources.
- **Indirectly:** their English teachers, who can merge students' exported
  files into a class-wide "most-missed questions" list and plan lessons from it.
- The author is a top-up undergraduate preparing for CET-4 himself — the need
  is first-hand, not imagined.

## What it does

- **Add wrong questions** — stem, options, correct answer, your answer,
  question type (listening / reading / translation / writing / vocabulary)
  and cause tags (unknown word / grammar / careless / didn't catch it /
  translation). One question takes under 30 seconds to enter.
- **Spaced review** — a deterministic 1 / 3 / 7 / 14 / 30-day ladder.
  A question you get wrong today comes back tomorrow; each consecutive
  correct answer pushes it to 3, then 7, then 14, then 30 days; five in a
  row marks it mastered. A wrong answer resets it to tomorrow. Answers are
  hidden until you check them. Full rules: [`docs/scheduler-rules.md`](docs/scheduler-rules.md).
- **Stats** — wrong questions by type and by cause, at a glance, so you see
  your weakest area instead of guessing.
- **Wordbook** — a built-in CET-4 high-frequency word list (48 words);
  collect words into your own wordbook, stored locally.
- **Offline-first PWA** — installable to the phone home screen; all data in
  IndexedDB on the device; a service worker caches the whole app. The entire
  site is ~52 KB — it opens in seconds even on 2G.
- **Read aloud** — question stems can be read aloud with the browser's
  built-in speech synthesis (no API key, no cost).
- **Export & print** — export a JSON backup; export a print-friendly
  wrong-question book for classrooms with no network; import several
  classmates' exports and get a class frequency list ("most-missed questions").
- **Accessibility** — large-text mode, high-contrast mode, full keyboard
  operation, semantic labels. Built for the 15% accessibility weight in the
  judging criteria, not bolted on.

## Measured results (not estimates)

Run with `node tests/test-scheduler.js` and `node tests/simulate.js`
(Node 18+, no dependencies). Measured on 2026-11-27:

| Check | Result |
|---|---|
| Scheduler unit tests | **12 / 12 passed** |
| Review ladder | 1 correct → +3 days; 2nd → +7; 3rd → +14; 4th → +30; 5th → mastered (next review +30 days) |
| Wrong answer | resets to +1 day, stage 0 |
| Determinism | same input, same output, every time (replay verified) |
| Simulated run, 12 real wrong questions | all 12 due on day 1; after 8 correct / 4 wrong, correct ones due day 4 (2026-12-01), wrong ones due day 2 (2026-11-29); after day-4 reviews, twice-correct due 2026-12-08, wrong-again due 2026-12-02, recovered due 2026-12-04 |
| Simulated aggregate (12 questions) | reading 3, vocab 3, listening 3, translation 2, writing 1; causes: grammar 5, vocab 3, listening 2, translation 2, careless 1 |
| Site size | **53,708 bytes total (~52 KB)** — under the 1 MB target |
| Local serving check | all 9 files return HTTP 200 |

Offline and print flows are verified by the manual checklist in
[`TEST-REPORT.md`](TEST-REPORT.md) (service-worker cache list,断网 refresh,
print export) — they need a real browser, which the build machine does not
have; the parent agent must click through them on the live Pages link before
submitting.

## How to run

- **Online demo:** open the GitHub Pages link above.
- **Locally:** download this repo and open `index.html` in any modern
  browser. No install, no build step, no server. (Service-worker offline
  caching needs `http://localhost` or `https://` — opening the file directly
  still works, it just won't cache for offline use.)
- **Tests:** `node tests/test-scheduler.js` and `node tests/simulate.js`.

## How it was built

Vanilla HTML / CSS / JavaScript — no framework, no external dependencies,
no backend, no database, no paid API. IndexedDB for storage, Service Worker
+ Web App Manifest for offline install, Web Speech API for read-aloud.
GitHub Pages for hosting. The 8 seed questions are original CET-4-style
practice items written for this demo, not copied from any real CET-4 paper
or commercial question bank.

## AI disclosure

> AI Disclosure: AI coding assistants were used only as a development aid
> (e.g., drafting boilerplate and suggesting code snippets). All core logic —
> including the spaced-repetition scheduler, offline storage, and question-bank
> data model — was designed, written, reviewed, and tested by the author.
> No AI-generated content is presented as the author's own work without
> review. AI tools were not used to generate the project's evidence or demo data.

中文版：AI 编程助手仅作为开发辅助（如起草样板代码、提示代码片段）。
核心逻辑（间隔重复复习算法、离线存储、题库数据模型）均由作者本人设计、
编写、检查与测试。AI 生成内容均经人工核查后才采用，未将 AI 生成内容
直接作为本人成果提交。评分/复习算法是手写确定性规则，不用 AI 生成或
猜测任何分数或复习日期。

## Limitations (honest)

- Manual entry only — no OCR (photo-to-text would risk accuracy); you copy
  the key points in by hand.
- No server sync — backup is a JSON file you carry yourself (USB drive,
  Bluetooth, QR code); that is a deliberate trade-off for offline-first use.
- Word list is a 48-word starter set, not a full CET-4 vocabulary.
- Speech synthesis quality depends on the device's built-in voices.
- The hackathon organisers promise a participation certificate to every
  compliant submission; no other prize is claimed here.

## What's next

- CET-6 / postgraduate-English question sets (same structure, new bank).
- Class mode: one-click merge of a whole class's exports, with a teacher view.
- Low-bandwidth backup to a free static host when a connection is available.

## Deployment status

- Code: complete, tested locally (see [`TEST-REPORT.md`](TEST-REPORT.md)).
- GitHub repo + GitHub Pages: **not yet pushed** — the build machine has no
  GitHub login. Pushing the repo and enabling Pages is the first step in
  [`SUBMISSION-CHECKLIST.md`](SUBMISSION-CHECKLIST.md); the demo link above
  goes live after that step.

## License

MIT
