/* Tests for js/scheduler.js — run: node tests/test-scheduler.js
 * All dates are fixed strings, so the run is fully deterministic.
 * Node v18+, no dependencies. Exit code 0 = all pass.
 */
'use strict';
const S = require('../js/scheduler.js');
const assert = require('node:assert/strict');

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log('ok - ' + name);
}

// --- ladder: 1 -> 3 -> 7 -> 14 -> 30 -> mastered -------------------------
check('new item is due in 1 day', () => {
  const s = S.newItem('2026-11-27');
  assert.equal(s.nextReview, '2026-11-28');
  assert.equal(s.stage, 0);
  assert.equal(s.mastered, false);
});

check('correct answers climb the ladder 1/3/7/14/30', () => {
  let s = S.newItem('2026-11-27');            // due 2026-11-28
  s = S.review(s, 'correct', '2026-11-28');  // 1st correct -> +3d
  assert.equal(s.nextReview, '2026-12-01');
  assert.equal(s.stage, 1);
  s = S.review(s, 'correct', '2026-12-01');  // 2nd correct -> +7d
  assert.equal(s.nextReview, '2026-12-08');
  assert.equal(s.stage, 2);
  s = S.review(s, 'correct', '2026-12-08');  // 3rd correct -> +14d
  assert.equal(s.nextReview, '2026-12-22');
  assert.equal(s.stage, 3);
  s = S.review(s, 'correct', '2026-12-22');  // 4th correct -> +30d
  assert.equal(s.nextReview, '2027-01-21');
  assert.equal(s.stage, 4);
  s = S.review(s, 'correct', '2027-01-21');  // 5th correct -> mastered
  assert.equal(s.mastered, true);
  assert.equal(s.stage, 5);
  assert.equal(s.nextReview, '2027-02-20');  // maintenance review, +30d
});

check('a wrong answer resets the ladder to 1 day', () => {
  let s = S.newItem('2026-11-27');
  s = S.review(s, 'correct', '2026-11-28');
  s = S.review(s, 'correct', '2026-12-01');
  assert.equal(s.stage, 2);
  s = S.review(s, 'wrong', '2026-12-08');    // wrong -> back to 1 day
  assert.equal(s.stage, 0);
  assert.equal(s.consecutiveCorrect, 0);
  assert.equal(s.mastered, false);
  assert.equal(s.nextReview, '2026-12-09');
  assert.equal(s.wrong, 1);
});

check('wrong on a mastered item un-masters it', () => {
  let s = S.newItem('2026-11-27');
  for (const d of ['2026-11-28', '2026-12-01', '2026-12-08', '2026-12-22', '2027-01-21']) {
    s = S.review(s, 'correct', d);
  }
  assert.equal(s.mastered, true);
  s = S.review(s, 'wrong', '2027-02-20');
  assert.equal(s.mastered, false);
  assert.equal(s.nextReview, '2027-02-21');
});

// --- determinism ---------------------------------------------------------
check('same input always gives the same output', () => {
  const run = () => {
    let s = S.newItem('2026-11-27');
    s = S.review(s, 'correct', '2026-11-28');
    s = S.review(s, 'wrong', '2026-12-01');
    s = S.review(s, 'correct', '2026-12-02');
    return s;
  };
  assert.deepEqual(run(), run());
});

check('review() does not mutate its input', () => {
  const s = S.newItem('2026-11-27');
  const before = JSON.stringify(s);
  S.review(s, 'correct', '2026-11-28');
  assert.equal(JSON.stringify(s), before);
});

check('invalid outcome throws', () => {
  assert.throws(() => S.review(S.newItem('2026-11-27'), 'maybe', '2026-11-28'));
});

// --- due selection --------------------------------------------------------
check('isDue: today and earlier are due, tomorrow is not', () => {
  const s = S.newItem('2026-11-27'); // due 2026-11-28
  assert.equal(S.isDue(s, '2026-11-27'), false);
  assert.equal(S.isDue(s, '2026-11-28'), true);
  assert.equal(S.isDue(s, '2026-11-29'), true);
});

check('dueItems filters by date', () => {
  const items = [
    { id: 'a', schedule: S.newItem('2026-11-27') },                       // due 11-28
    { id: 'b', schedule: S.review(S.newItem('2026-11-27'), 'correct', '2026-11-28') }, // due 12-01
    { id: 'c', schedule: S.newItem('2026-11-30') }                        // due 12-01
  ];
  assert.deepEqual(S.dueItems(items, '2026-11-28').map(i => i.id), ['a']);
  assert.deepEqual(S.dueItems(items, '2026-12-01').map(i => i.id), ['a', 'b', 'c']);
});

// --- date helpers ---------------------------------------------------------
check('addDays crosses month and year boundaries', () => {
  assert.equal(S.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(S.addDays('2027-02-28', 1), '2027-03-01'); // 2027 is not a leap year
  assert.equal(S.addDays('2026-11-27', 0), '2026-11-27');
});

// --- aggregation ----------------------------------------------------------
check('aggregate counts by type, cause and mastered', () => {
  const mk = (type, causes, mastered) => ({
    type, causes,
    schedule: Object.assign(S.newItem('2026-11-27'), { mastered: !!mastered })
  });
  const items = [
    mk('reading', ['vocab'], false),
    mk('reading', ['vocab', 'grammar'], false),
    mk('listening', ['listening'], true),
    mk('vocab', ['vocab'], false)
  ];
  const agg = S.aggregate(items);
  assert.equal(agg.total, 4);
  assert.equal(agg.mastered, 1);
  assert.deepEqual(agg.byType, { reading: 2, listening: 1, vocab: 1 });
  assert.deepEqual(agg.byCause, { vocab: 3, grammar: 1, listening: 1 });
});

check('aggregate of an empty list is all zeros', () => {
  assert.deepEqual(S.aggregate([]), { total: 0, mastered: 0, byType: {}, byCause: {} });
});

console.log('\n' + passed + ' tests passed.');
