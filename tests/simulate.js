/* Measured run — simulates 12 real wrong questions through the scheduler.
 * Run: node tests/simulate.js  (prints JSON; numbers are computed, not typed)
 * The 12 questions: the 8 seed questions + 4 extra hand-written wrong
 * questions, all created 2026-11-27 and first reviewed 2026-11-28.
 */
'use strict';
const S = require('../js/scheduler.js');
const Seed = require('../js/seed.js');

const EXTRA = [
  { type: 'reading', causes: ['grammar'] },
  { type: 'vocab', causes: ['vocab'] },
  { type: 'listening', causes: ['listening'] },
  { type: 'translation', causes: ['translation'] }
];

function makeItems() {
  const items = Seed.SEED_QUESTIONS.map((q, i) => ({
    id: 'seed-' + i, type: q.type, causes: q.causes,
    schedule: S.newItem('2026-11-27')
  }));
  EXTRA.forEach((q, i) => items.push({
    id: 'extra-' + i, type: q.type, causes: q.causes,
    schedule: S.newItem('2026-11-27')
  }));
  return items;
}

const items = makeItems();
const out = { created: '2026-11-27', total: items.length };

// Day 1 (2026-11-28): all 12 due. 8 correct, 4 wrong (indices 8-11 wrong).
const dueDay1 = S.dueItems(items, '2026-11-28');
out.dueOn2026_11_28 = dueDay1.length;
items.forEach((it, i) => {
  it.schedule = S.review(it.schedule, i < 8 ? 'correct' : 'wrong', '2026-11-28');
});
out.afterDay1 = {
  correct8_nextReview: items[0].schedule.nextReview, // expect 2026-12-01 (+3d)
  wrong4_nextReview: items[8].schedule.nextReview,   // expect 2026-11-29 (+1d)
  stageOfCorrect: items[0].schedule.stage,
  stageOfWrong: items[8].schedule.stage
};

// Day 4 (2026-12-01): the 8 correct ones are due again; the 4 wrong ones
// were already due since 2026-11-29, so all 12 are due.
out.dueOn2026_12_01 = S.dueItems(items, '2026-12-01').length;

// Day 4 reviews: 6 of the 8 correct again -> due 2026-12-08 (+7d);
// 2 wrong -> due 2026-12-02. The 4 wrong-from-day-1 are reviewed correct
// on 12-01 as well -> due 2026-12-04 (+3d).
items.forEach((it, i) => {
  if (i < 6) it.schedule = S.review(it.schedule, 'correct', '2026-12-01');
  else if (i < 8) it.schedule = S.review(it.schedule, 'wrong', '2026-12-01');
  else it.schedule = S.review(it.schedule, 'correct', '2026-12-01');
});
out.afterDay4 = {
  twiceCorrect_nextReview: items[0].schedule.nextReview, // expect 2026-12-08
  twiceCorrect_stage: items[0].schedule.stage,
  wrongAgain_nextReview: items[6].schedule.nextReview,   // expect 2026-12-02
  recovered_nextReview: items[8].schedule.nextReview     // expect 2026-12-04
};

// Full ladder to mastered for one item, with fixed dates.
let m = S.newItem('2026-11-27');
for (const d of ['2026-11-28', '2026-12-01', '2026-12-08', '2026-12-22', '2027-01-21']) {
  m = S.review(m, 'correct', d);
}
out.masteredAfter5Correct = { mastered: m.mastered, nextReview: m.nextReview };

// Aggregate stats on the 12 items after day 4.
out.aggregate = S.aggregate(items);

// Determinism: replay the whole simulation and compare.
const replay = JSON.stringify(out);
const items2 = makeItems();
items2.forEach((it, i) => { it.schedule = S.review(it.schedule, i < 8 ? 'correct' : 'wrong', '2026-11-28'); });
items2.forEach((it, i) => {
  if (i < 6) it.schedule = S.review(it.schedule, 'correct', '2026-12-01');
  else if (i < 8) it.schedule = S.review(it.schedule, 'wrong', '2026-12-01');
  else it.schedule = S.review(it.schedule, 'correct', '2026-12-01');
});
out.deterministicReplayMatches = JSON.stringify(S.aggregate(items2)) === JSON.stringify(out.aggregate);

console.log(JSON.stringify(out, null, 2));
