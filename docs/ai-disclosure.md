# AI disclosure

## English (paste into the Devpost description and README)

> AI Disclosure: AI coding assistants were used only as a development aid
> (e.g., drafting boilerplate and suggesting code snippets). All core logic —
> including the spaced-repetition scheduler, offline storage, and question-bank
> data model — was designed, written, reviewed, and tested by the author.
> No AI-generated content is presented as the author's own work without
> review. AI tools were not used to generate the project's evidence or demo data.

## 中文版

> AI 使用披露：AI 编程助手仅作为开发辅助（如起草样板代码、提示代码片段）。
> 核心逻辑（间隔重复复习算法、离线存储、题库数据模型）均由作者本人设计、
> 编写、检查与测试。AI 生成内容均经人工核查后才采用，未将 AI 生成内容
> 直接作为本人成果提交。

## What AI did and did not do

| Area | Who did it |
|---|---|
| Spaced-repetition rules (1/3/7/14/30 ladder) | Author designed; hand-written deterministic code |
| IndexedDB storage, service worker, UI | Author designed and reviewed; AI assisted with boilerplate |
| Seed questions (8 CET-4-style examples) | Author wrote; they are original practice items, not copied from any real paper or question bank |
| Test numbers in README / TEST-REPORT | Measured by running the code (`node tests/test-scheduler.js`, `node tests/simulate.js`) |
| Scores and review dates | Computed by deterministic rules — no AI generates or guesses any of them |

Note: the hackathon's official rules page does not state an AI policy
(checked 2026-11-27). This disclosure follows Devpost's general practice of
disclosing AI assistance. Re-check the rules page around 2027-01-08 and
adjust this text if the organisers add an AI clause.
