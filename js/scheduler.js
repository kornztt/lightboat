/* LightBoat spaced-repetition scheduler.
 *
 * Deterministic, explainable, no AI, no randomness, no hidden state.
 * Rule (documented in docs/scheduler-rules.md and README):
 *   INTERVALS = [1, 3, 7, 14, 30] days.
 *   A new wrong question is due again in 1 day.
 *   Each consecutive correct review moves one step up the ladder:
 *     1st correct -> due in 3 days, 2nd -> 7 days, 3rd -> 14 days,
 *     4th -> 30 days, 5th -> mastered (maintenance review in 30 days).
 *   Any wrong answer resets the ladder to 1 day.
 * Dates are plain YYYY-MM-DD strings (local calendar day); the same
 * input always produces the same output.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.LightBoatScheduler = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var INTERVALS = [1, 3, 7, 14, 30];
  var MASTERED_STAGE = 5;

  function parseDate(s) {
    // s is "YYYY-MM-DD"; parse as UTC midnight to avoid TZ drift.
    var p = String(s).split('-');
    return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  }

  function formatDate(d) {
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  function addDays(dateStr, days) {
    var d = parseDate(dateStr);
    d.setUTCDate(d.getUTCDate() + days);
    return formatDate(d);
  }

  function todayStr(now) {
    var d = now ? new Date(now) : new Date();
    return formatDate(d);
  }

  // A new wrong question: due tomorrow.
  function newItem(dateStr) {
    return {
      stage: 0,
      consecutiveCorrect: 0,
      reviews: 0,
      correct: 0,
      wrong: 0,
      mastered: false,
      nextReview: addDays(dateStr, INTERVALS[0]),
      lastReviewed: null
    };
  }

  // Apply one review outcome. Returns a NEW state object (no mutation).
  // outcome: 'correct' | 'wrong'. dateStr: the day of the review.
  function review(state, outcome, dateStr) {
    if (outcome !== 'correct' && outcome !== 'wrong') {
      throw new Error('outcome must be "correct" or "wrong"');
    }
    var next = {
      stage: state.stage,
      consecutiveCorrect: state.consecutiveCorrect,
      reviews: (state.reviews || 0) + 1,
      correct: state.correct || 0,
      wrong: state.wrong || 0,
      mastered: false,
      nextReview: state.nextReview,
      lastReviewed: dateStr
    };
    if (outcome === 'correct') {
      next.correct += 1;
      next.consecutiveCorrect = (state.consecutiveCorrect || 0) + 1;
      next.stage = next.consecutiveCorrect;
      if (next.stage >= MASTERED_STAGE) {
        next.mastered = true;
        next.nextReview = addDays(dateStr, INTERVALS[4]); // maintenance: 30 days
      } else {
        next.nextReview = addDays(dateStr, INTERVALS[next.stage]);
      }
    } else {
      next.wrong += 1;
      next.consecutiveCorrect = 0;
      next.stage = 0;
      next.mastered = false;
      next.nextReview = addDays(dateStr, INTERVALS[0]); // back to 1 day
    }
    return next;
  }

  // Due if nextReview is today or earlier (date comparison, no time).
  function isDue(state, dateStr) {
    return state.nextReview <= dateStr;
  }

  function dueItems(items, dateStr) {
    return items.filter(function (it) { return isDue(it.schedule, dateStr); });
  }

  // Aggregate stats: counts by question type and by cause.
  function aggregate(items) {
    var byType = {};
    var byCause = {};
    var mastered = 0;
    items.forEach(function (it) {
      byType[it.type] = (byType[it.type] || 0) + 1;
      (it.causes || []).forEach(function (c) {
        byCause[c] = (byCause[c] || 0) + 1;
      });
      if (it.schedule && it.schedule.mastered) mastered += 1;
    });
    return { total: items.length, mastered: mastered, byType: byType, byCause: byCause };
  }

  return {
    INTERVALS: INTERVALS,
    MASTERED_STAGE: MASTERED_STAGE,
    parseDate: parseDate,
    formatDate: formatDate,
    addDays: addDays,
    todayStr: todayStr,
    newItem: newItem,
    review: review,
    isDue: isDue,
    dueItems: dueItems,
    aggregate: aggregate
  };
});
