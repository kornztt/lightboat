# Spaced-repetition rules (frozen)

These rules are implemented in `js/scheduler.js` and covered by
`tests/test-scheduler.js` (12 tests) and `tests/simulate.js` (measured run).
They are deterministic: the same question history always produces the same
next-review date. No AI, no randomness, no hidden state.

## The ladder

```
INTERVALS = [1, 3, 7, 14, 30] days
```

| Event | Result |
|---|---|
| New wrong question recorded | Due in **1 day** (tomorrow) |
| 1st consecutive correct review | Due in **3 days**, stage 1 |
| 2nd consecutive correct review | Due in **7 days**, stage 2 |
| 3rd consecutive correct review | Due in **14 days**, stage 3 |
| 4th consecutive correct review | Due in **30 days**, stage 4 |
| 5th consecutive correct review | **Mastered**; maintenance review in **30 days**, stage 5 |
| Any wrong answer | Stage resets to 0, due in **1 day** (mastered items are un-mastered too) |

## Due rule

A question is due when `nextReview <= today` (calendar-day comparison,
`YYYY-MM-DD` strings, UTC midnight — no timezone drift).

## Why a fixed ladder instead of SM-2 easiness factors

The plan mentioned "SM-2 simplified". The implementation uses a fixed
ladder instead of a floating easiness factor, deliberately:

1. **Explainable to a judge and to a student** — a learner can see exactly
   why a question returns in 3 days and not 2.6 days.
2. **Reproducible** — no floating-point drift, no hidden parameters.
3. **Honest about the evidence** — the ladder is a study schedule, not a
   claim about memory science; no retention-rate numbers are promised
   anywhere in the product, README, or video script.

## Verified examples (from `tests/simulate.js`, 2026-11-27)

- 12 questions created 2026-11-27 → all 12 due 2026-11-28.
- 8 correct on 2026-11-28 → next review 2026-12-01; 4 wrong → 2026-11-29.
- On 2026-12-01 all 12 are due again (the 4 wrong ones have been due since 11-29).
- Twice-correct → next review 2026-12-08; wrong-again → 2026-12-02;
  recovered (wrong then correct) → 2026-12-04.
- Five consecutive correct reviews → mastered, next review 2027-02-20
  (30 days after the 5th review on 2027-01-21).
- Replaying the whole simulation produces identical aggregates.
