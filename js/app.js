/* LightBoat app — vanilla JS, no framework, no network calls.
 * All data lives in IndexedDB on the device (see js/db.js).
 * Review scheduling lives in js/scheduler.js (1/3/7/14/30-day ladder).
 */
(function () {
  'use strict';

  var S = window.LightBoatScheduler;
  var DB = window.LightBoatDB;
  var Seed = window.LightBoatSeed;

  var TYPES = { listening: '听力', reading: '阅读', translation: '翻译', writing: '写作', vocab: '词汇' };
  var CAUSES = { vocab: '单词不认识', grammar: '语法', careless: '粗心', listening: '没听懂', translation: '翻译不准' };

  var state = { questions: [], words: [], tab: 'review', reviewIndex: 0, showAnswer: false, seeded: false };

  function $(id) { return document.getElementById(id); }
  function today() { return S.todayStr(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- data --------------------------------------------------------
  function loadAll() {
    return Promise.all([DB.questions().all(), DB.words().all()]).then(function (res) {
      state.questions = res[0] || [];
      state.words = res[1] || [];
      state.seeded = state.questions.some(function (q) { return q.seed; });
    });
  }

  function saveQuestion(q) { return DB.questions().put(q); }
  function deleteQuestion(id) {
    return DB.questions().del(id).then(function () {
      state.questions = state.questions.filter(function (q) { return q.id !== id; });
      render();
    });
  }

  function loadSeed() {
    var now = today();
    var added = Seed.SEED_QUESTIONS.map(function (sq, i) {
      return {
        id: DB.newId() + '-' + i,
        stem: sq.stem, options: sq.options, answer: sq.answer, ownAnswer: sq.ownAnswer,
        type: sq.type, causes: sq.causes, note: sq.note, seed: true,
        created: now, schedule: S.newItem(now)
      };
    });
    var jobs = added.map(function (q) { return saveQuestion(q); });
    return Promise.all(jobs).then(function () {
      state.questions = state.questions.concat(added);
      state.seeded = true;
      render();
    });
  }

  // ---------- review ------------------------------------------------------
  function dueList() {
    var t = today();
    return state.questions
      .filter(function (q) { return S.isDue(q.schedule, t); })
      .sort(function (a, b) { return a.schedule.nextReview < b.schedule.nextReview ? -1 : 1; });
  }

  function currentDue() { return dueList()[state.reviewIndex] || null; }

  function answerReview(outcome) {
    var q = currentDue();
    if (!q) return;
    q.schedule = S.review(q.schedule, outcome, today());
    saveQuestion(q).then(function () {
      state.showAnswer = false;
      if (state.reviewIndex >= dueList().length) state.reviewIndex = 0;
      render();
    });
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) { alert('这个浏览器不支持朗读'); return; }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = /[\u4e00-\u9fa5]/.test(text) ? 'zh-CN' : 'en-US';
    window.speechSynthesis.speak(u);
  }

  // ---------- rendering ---------------------------------------------------
  function renderTabs() {
    document.querySelectorAll('[data-tab]').forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === state.tab;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.classList.toggle('active', active);
    });
  }

  function renderReview() {
    var due = dueList();
    var el = $('view-review');
    if (state.questions.length === 0) {
      el.innerHTML = '<p class="empty">还没有错题。先去“录入错题”加一道，或点下面加载 8 道示例错题。</p>' +
        '<p><button class="btn primary" id="btn-seed">加载 8 道示例错题</button></p>';
      $('btn-seed').addEventListener('click', loadSeed);
      return;
    }
    if (due.length === 0) {
      el.innerHTML = '<p class="empty">今天没有到期的复习题，干得好。下一批到期：' +
        esc(nextDueDate() || '—') + '。共 ' + state.questions.length + ' 道错题，' +
        state.questions.filter(function (q) { return q.schedule.mastered; }).length + ' 道已掌握。</p>';
      return;
    }
    var q = due[state.reviewIndex] || due[0];
    var idx = due.indexOf(q);
    var html = '<p class="muted">今日待复习 ' + due.length + ' 道 · 第 ' + (idx + 1) + ' / ' + due.length +
      ' 道 · 下次复习 ' + esc(q.schedule.nextReview) + '</p>' +
      '<article class="card"><p class="q-type">' + esc(TYPES[q.type] || q.type) + ' · 错因：' +
      q.causes.map(function (c) { return esc(CAUSES[c] || c); }).join('、') + '</p>' +
      '<p class="q-stem">' + esc(q.stem) + '</p>' +
      '<ol class="options">' + q.options.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol>' +
      '<p><button class="btn" id="btn-speak">朗读题干</button></p>';
    if (!state.showAnswer) {
      html += '<p><button class="btn primary" id="btn-reveal">核对答案</button></p>';
    } else {
      html += '<div class="answer"><p>正确答案：<strong>' + esc(q.answer) + '</strong> · 你的答案：' + esc(q.ownAnswer) + '</p>' +
        (q.note ? '<p>解析：' + esc(q.note) + '</p>' : '') + '</div>' +
        '<p><button class="btn good" id="btn-correct">这次答对了</button> ' +
        '<button class="btn bad" id="btn-wrong">还是错了</button></p>' +
        '<p class="muted">答对：间隔延长（1→3→7→14→30 天）；答错：明天再来。</p>';
    }
    html += '<p><button class="btn ghost" id="btn-del">删除这道题</button></p></article>';
    el.innerHTML = html;
    $('btn-speak').addEventListener('click', function () { speak(q.stem); });
    var rev = $('btn-reveal');
    if (rev) rev.addEventListener('click', function () { state.showAnswer = true; render(); });
    var ok = $('btn-correct');
    if (ok) ok.addEventListener('click', function () { answerReview('correct'); });
    var no = $('btn-wrong');
    if (no) no.addEventListener('click', function () { answerReview('wrong'); });
    $('btn-del').addEventListener('click', function () {
      if (confirm('确定删除这道错题吗？')) deleteQuestion(q.id);
    });
  }

  function nextDueDate() {
    var future = state.questions
      .map(function (q) { return q.schedule.nextReview; })
      .filter(function (d) { return d > today(); })
      .sort();
    return future[0] || null;
  }

  function barChart(title, counts, total) {
    var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    if (keys.length === 0) return '<h3>' + esc(title) + '</h3><p class="muted">暂无数据</p>';
    var rows = keys.map(function (k) {
      var pct = total ? Math.round(counts[k] / total * 100) : 0;
      return '<div class="bar-row"><span class="bar-label">' + esc(k) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="bar-num">' + counts[k] + '（' + pct + '%）</span></div>';
    }).join('');
    return '<h3>' + esc(title) + '</h3>' + rows;
  }

  function renderStats() {
    var agg = S.aggregate(state.questions);
    var typeNames = {};
    Object.keys(agg.byType).forEach(function (k) { typeNames[TYPES[k] || k] = agg.byType[k]; });
    var causeNames = {};
    Object.keys(agg.byCause).forEach(function (k) { causeNames[CAUSES[k] || k] = agg.byCause[k]; });
    $('view-stats').innerHTML =
      '<p class="stat-line">错题总数 <strong>' + agg.total + '</strong> · 已掌握 <strong>' + agg.mastered +
      '</strong> · 今日待复习 <strong>' + dueList().length + '</strong></p>' +
      barChart('按题型', typeNames, agg.total) +
      barChart('按错因', causeNames, agg.total);
  }

  function renderWords() {
    var saved = {};
    state.words.forEach(function (w) { saved[w.word] = true; });
    var rows = Seed.WORDLIST.map(function (item) {
      var on = !!saved[item.w];
      return '<li><span class="word">' + esc(item.w) + '</span> <span class="muted">' + esc(item.gloss) + '</span> ' +
        '<button class="btn small" data-word="' + esc(item.w) + '" data-gloss="' + esc(item.gloss) + '">' +
        (on ? '已收藏 ✓' : '收藏') + '</button></li>';
    }).join('');
    $('view-words').innerHTML = '<p class="muted">CET-4 高频词 ' + Seed.WORDLIST.length +
      ' 个（内置词表）。点“收藏”进生词本，生词本存在本地，断网也能看。已收藏 ' +
      state.words.length + ' 个。</p><ul class="wordlist">' + rows + '</ul>';
    $('view-words').querySelectorAll('[data-word]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var w = btn.getAttribute('data-word');
        if (saved[w]) {
          DB.words().del(w).then(function () {
            state.words = state.words.filter(function (x) { return x.word !== w; });
            render();
          });
        } else {
          var rec = { word: w, gloss: btn.getAttribute('data-gloss'), added: today() };
          DB.words().put(rec).then(function () { state.words.push(rec); render(); });
        }
      });
    });
  }

  function renderAdd() {
    // Static form is in index.html; just wire it once.
  }

  function renderSettings() {
    var totalKB = 0;
    try {
      totalKB = Math.round((JSON.stringify(state.questions).length + JSON.stringify(state.words).length) / 1024);
    } catch (e) { totalKB = -1; }
    $('view-settings').innerHTML =
      '<h3>数据与导出</h3>' +
      '<p class="muted">全部数据存在本机（IndexedDB），不上传、不注册。当前本地数据约 ' + totalKB + ' KB。</p>' +
      '<p><button class="btn" id="btn-export-json">导出错题本（JSON 备份）</button> ' +
      '<button class="btn" id="btn-export-print">导出可打印错题本</button></p>' +
      '<p><label>导入备份 / 班级合并：<input type="file" id="file-import" accept=".json" multiple></label></p>' +
      '<div id="merge-result"></div>' +
      '<h3>无障碍</h3>' +
      '<p><button class="btn" id="btn-large">大字模式：<span id="large-state">关</span></button> ' +
      '<button class="btn" id="btn-contrast">高对比模式：<span id="contrast-state">关</span></button></p>' +
      '<h3>离线</h3><p class="muted" id="offline-state">正在检测…</p>' +
      '<p><button class="btn ghost" id="btn-clear">清空全部本地数据</button></p>';
    $('btn-export-json').addEventListener('click', exportJSON);
    $('btn-export-print').addEventListener('click', exportPrint);
    $('file-import').addEventListener('change', importFiles);
    $('btn-large').addEventListener('click', function () {
      document.body.classList.toggle('large-text');
      $('large-state').textContent = document.body.classList.contains('large-text') ? '开' : '关';
    });
    $('btn-contrast').addEventListener('click', function () {
      document.body.classList.toggle('high-contrast');
      $('contrast-state').textContent = document.body.classList.contains('high-contrast') ? '开' : '关';
    });
    $('btn-clear').addEventListener('click', function () {
      if (confirm('确定清空全部错题和生词吗？此操作不可恢复。')) {
        Promise.all([DB.questions().clear(), DB.words().clear()]).then(function () {
          state.questions = []; state.words = []; state.seeded = false; render();
        });
      }
    });
    var off = $('offline-state');
    off.textContent = navigator.onLine
      ? '当前在线。断网测试：开飞行模式后刷新页面，全部核心功能照常可用。'
      : '当前已断网——你正在看的就是离线运行的页面。';
  }

  // ---------- export / import / class merge --------------------------------
  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function exportJSON() {
    download('lightboat-backup-' + today() + '.json',
      JSON.stringify({ app: 'lightboat', version: 1, exported: today(), questions: state.questions, words: state.words }, null, 2));
  }

  function exportPrint() {
    var rows = state.questions.map(function (q, i) {
      return '<div class="print-q"><p><strong>' + (i + 1) + '. [' + esc(TYPES[q.type] || q.type) + ']</strong> ' + esc(q.stem) + '</p>' +
        '<p>' + q.options.map(esc).join('<br>') + '</p>' +
        '<p>答案：' + esc(q.answer) + '　我的答案：' + esc(q.ownAnswer) + (q.note ? '　解析：' + esc(q.note) : '') + '</p></div>';
    }).join('');
    var w = window.open('', '_blank');
    if (!w) { alert('请允许弹出窗口后重试'); return; }
    w.document.write('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>轻舟错题本（打印版）</title>' +
      '<style>body{font-family:serif;line-height:1.7;padding:24px}h1{font-size:20px}.print-q{border-bottom:1px solid #999;padding:10px 0;page-break-inside:avoid}</style></head>' +
      '<body><h1>轻舟错题本（打印版）</h1><p>共 ' + state.questions.length + ' 道 · 导出日期 ' + today() + ' · 轻舟错题本 LightBoat</p>' +
      rows + '<script>window.onload=function(){window.print();}<\/script></body></html>');
    w.document.close();
  }

  // Import one or more backup JSON files; show the class frequency list
  // (which stems appear most across files) without overwriting local data
  // unless the user confirms.
  function importFiles(ev) {
    var files = Array.prototype.slice.call(ev.target.files || []);
    if (!files.length) return;
    var freq = {};
    var imported = [];
    var jobs = files.map(function (f) {
      return new Promise(function (resolve) {
        var r = new FileReader();
        r.onload = function () {
          try {
            var data = JSON.parse(r.result);
            var qs = Array.isArray(data) ? data : (data.questions || []);
            qs.forEach(function (q) {
              if (!q || !q.stem) return;
              freq[q.stem] = (freq[q.stem] || 0) + 1;
              imported.push(q);
            });
          } catch (e) { /* bad file: counted below */ }
          resolve();
        };
        r.onerror = function () { resolve(); };
        r.readAsText(f);
      });
    });
    Promise.all(jobs).then(function () {
      var top = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 10);
      var html = '<h4>班级高频错题（共导入 ' + imported.length + ' 道，来自 ' + files.length + ' 个文件）</h4>' +
        (top.length ? '<ol>' + top.map(function (s) {
          return '<li>' + esc(s) + ' —— ' + freq[s] + ' 人错</li>';
        }).join('') + '</ol>' : '<p class="muted">没有读到有效错题。</p>') +
        '<p><button class="btn primary" id="btn-merge-in">把这些错题并入我的错题本</button></p>';
      $('merge-result').innerHTML = html;
      var btn = $('btn-merge-in');
      if (btn) btn.addEventListener('click', function () {
        var now = today();
        var fresh = imported.map(function (q) {
          return {
            id: DB.newId(), stem: q.stem, options: q.options || [], answer: q.answer || '',
            ownAnswer: q.ownAnswer || '', type: q.type || 'reading',
            causes: q.causes || ['vocab'], note: q.note || '', seed: false,
            created: now, schedule: S.newItem(now)
          };
        });
        Promise.all(fresh.map(saveQuestion)).then(function () {
          state.questions = state.questions.concat(fresh);
          $('merge-result').innerHTML = '<p>已并入 ' + fresh.length + ' 道错题。</p>';
          render();
        });
      });
    });
  }

  // ---------- add form -----------------------------------------------------
  function wireAddForm() {
    var form = $('form-add');
    if (!form || form.dataset.wired) return;
    form.dataset.wired = '1';
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fd = new FormData(form);
      var causes = fd.getAll('cause');
      if (!causes.length) causes = ['vocab'];
      var q = {
        id: DB.newId(),
        stem: (fd.get('stem') || '').trim(),
        options: ['A', 'B', 'C', 'D'].map(function (letter) {
          return letter + '. ' + (fd.get('opt' + letter) || '').trim();
        }),
        answer: fd.get('answer'),
        ownAnswer: fd.get('ownAnswer'),
        type: fd.get('type'),
        causes: causes,
        note: (fd.get('note') || '').trim(),
        seed: false,
        created: today(),
        schedule: S.newItem(today())
      };
      if (!q.stem || !q.answer || !q.ownAnswer) { alert('请把题干、正确答案、你的答案填完整'); return; }
      saveQuestion(q).then(function () {
        state.questions.push(q);
        form.reset();
        state.tab = 'review';
        state.reviewIndex = 0;
        state.showAnswer = false;
        render();
        alert('已录入，明天它会出现在复习里。');
      });
    });
  }

  // ---------- boot ---------------------------------------------------------
  function render() {
    renderTabs();
    document.querySelectorAll('.view').forEach(function (v) { v.hidden = true; });
    var active = $('view-' + state.tab);
    if (active) active.hidden = false;
    if (state.tab === 'review') renderReview();
    if (state.tab === 'stats') renderStats();
    if (state.tab === 'words') renderWords();
    if (state.tab === 'settings') renderSettings();
  }

  function init() {
    document.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-tab');
        state.showAnswer = false;
        render();
      });
    });
    wireAddForm();
    loadAll().then(render).catch(function (err) {
      $('view-review').innerHTML = '<p>本地存储初始化失败：' + esc(err && err.message ? err.message : err) +
        '。请换一个现代浏览器重试。</p>';
    });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline still works from cache-less load */ });
    }
    window.addEventListener('online', render);
    window.addEventListener('offline', render);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
