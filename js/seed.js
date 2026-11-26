/* Seed data — all example questions are written for this demo.
 * They are original, CET-4-style practice items, NOT copied from any
 * real CET-4 paper or commercial question bank.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.LightBoatSeed = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Question types: listening | reading | translation | writing | vocab
  // Causes: vocab | grammar | careless | listening | translation
  var SEED_QUESTIONS = [
    {
      stem: 'The library will be closed for repairs next Monday. Students who need books should borrow them ____ Friday.',
      options: ['A. until', 'B. by', 'C. in', 'D. on'],
      answer: 'B',
      ownAnswer: 'A',
      type: 'reading',
      causes: ['grammar'],
      note: 'by + 时间点 = 不晚于；until 强调持续到某时。'
    },
    {
      stem: 'Choose the word closest in meaning to "abundant":',
      options: ['A. scarce', 'B. plentiful', 'C. expensive', 'D. ancient'],
      answer: 'B',
      ownAnswer: 'A',
      type: 'vocab',
      causes: ['vocab'],
      note: 'abundant = 大量的；scarce 是反义词。'
    },
    {
      stem: 'Listening note (sample): The speaker says the meeting has been moved to Thursday because the manager is on a business trip. When is the meeting now?',
      options: ['A. Tuesday', 'B. Wednesday', 'C. Thursday', 'D. Friday'],
      answer: 'C',
      ownAnswer: 'B',
      type: 'listening',
      causes: ['listening'],
      note: '没听清 moved to Thursday，听到 trip 就猜了周三。'
    },
    {
      stem: '翻译：随着经济的发展，人们的生活水平不断提高。',
      options: ['A. With the development of the economy, people\'s living standards keep improving.',
        'B. With the economy developing, people live better and better.',
        'C. The economy develops, so people\'s life is improving.',
        'D. As economy develops, living standard of people improves.'],
      answer: 'A',
      ownAnswer: 'D',
      type: 'translation',
      causes: ['translation', 'grammar'],
      note: 'living standards 常用复数；keep improving 比 is improving 更地道。'
    },
    {
      stem: 'Neither the teacher nor the students ____ in the classroom at that time.',
      options: ['A. was', 'B. were', 'C. is', 'D. are'],
      answer: 'B',
      ownAnswer: 'A',
      type: 'reading',
      causes: ['grammar'],
      note: 'neither...nor 就近原则，谓语与 students 一致，用 were。'
    },
    {
      stem: 'The new policy aims to reduce plastic waste. Which word best fits: "The city has ____ a ban on single-use plastic bags."',
      options: ['A. imposed', 'B. impressed', 'C. improved', 'D. imported'],
      answer: 'A',
      ownAnswer: 'C',
      type: 'vocab',
      causes: ['vocab'],
      note: 'impose a ban = 实施禁令；impress 是“给人印象”。'
    },
    {
      stem: 'Listening note (sample): "Could you please turn down the music? I\'m trying to study." What does the speaker want?',
      options: ['A. Louder music', 'B. Quieter music', 'C. A different song', 'D. To join the party'],
      answer: 'B',
      ownAnswer: 'A',
      type: 'listening',
      causes: ['careless'],
      note: 'turn down = 调小；听成 turn up（调大）就错了。'
    },
    {
      stem: '写作：请用英语表达“养成良好的学习习惯对学生很重要”。',
      options: ['A. It is important for students to develop good study habits.',
        'B. To develop good study habits is very important to students.',
        'C. Developing good study habits is important for students.',
        'D. 以上都对'],
      answer: 'D',
      ownAnswer: 'A',
      type: 'writing',
      causes: ['grammar'],
      note: '三个句式都对；D 项考的是“多解并存”，别只认一种标准答案。'
    }
  ];

  // CET-4 high-frequency words (common public wordlist range, glosses written here).
  var WORDLIST = [
    { w: 'abundant', gloss: '大量的，丰富的' },
    { w: 'acquire', gloss: '获得，学到' },
    { w: 'adequate', gloss: '足够的，适当的' },
    { w: 'adopt', gloss: '采用，收养' },
    { w: 'affect', gloss: '影响' },
    { w: 'afford', gloss: '负担得起' },
    { w: 'aim', gloss: '目标；瞄准' },
    { w: 'announce', gloss: '宣布' },
    { w: 'approach', gloss: '方法；接近' },
    { w: 'appropriate', gloss: '适当的' },
    { w: 'available', gloss: '可获得的' },
    { w: 'benefit', gloss: '利益；有益于' },
    { w: 'challenge', gloss: '挑战' },
    { w: 'commit', gloss: '承诺；投入' },
    { w: 'compare', gloss: '比较' },
    { w: 'concentrate', gloss: '集中（注意力）' },
    { w: 'concern', gloss: '关心；担忧' },
    { w: 'conduct', gloss: '进行；行为' },
    { w: 'confirm', gloss: '确认，证实' },
    { w: 'consider', gloss: '考虑，认为' },
    { w: 'consume', gloss: '消费，消耗' },
    { w: 'contain', gloss: '包含' },
    { w: 'convenient', gloss: '方便的' },
    { w: 'demand', gloss: '需求；要求' },
    { w: 'depend', gloss: '依靠，取决于' },
    { w: 'describe', gloss: '描述' },
    { w: 'determine', gloss: '决定，确定' },
    { w: 'develop', gloss: '发展，培养' },
    { w: 'economy', gloss: '经济' },
    { w: 'effective', gloss: '有效的' },
    { w: 'efficient', gloss: '高效的' },
    { w: 'encourage', gloss: '鼓励' },
    { w: 'environment', gloss: '环境' },
    { w: 'essential', gloss: '必要的，本质的' },
    { w: 'establish', gloss: '建立，设立' },
    { w: 'estimate', gloss: '估计' },
    { w: 'evidence', gloss: '证据' },
    { w: 'exchange', gloss: '交换，交流' },
    { w: 'expect', gloss: '期待，预料' },
    { w: 'experience', gloss: '经验；经历' },
    { w: 'explain', gloss: '解释' },
    { w: 'express', gloss: '表达' },
    { w: 'factor', gloss: '因素' },
    { w: 'failure', gloss: '失败' },
    { w: 'familiar', gloss: '熟悉的' },
    { w: 'feature', gloss: '特点' },
    { w: 'finally', gloss: '最后，终于' },
    { w: 'focus', gloss: '集中，焦点' }
  ];

  return { SEED_QUESTIONS: SEED_QUESTIONS, WORDLIST: WORDLIST };
});
