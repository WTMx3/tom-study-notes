# Tom's Notes

A personal study library built with React and Vite. Includes all 17 questions
listed in HackerRank's SQL Intermediate and Advanced skill filters when reviewed
on December 14, 2026 (13 Intermediate, 4 Advanced). Solved questions are included.
Also includes 82 SQL, 24 React, and 56 Node.js original practice MCQs, prioritized from
the supplied prep guide and verified against documentation.

## Run

Published site: https://notes.thomasmiller.cv.
Source repository: https://github.com/WTMx3/tom-study-notes.
Cloudflare Workers automatically builds pushes to `codex/publish-notes` (the
repository's default and production branch) with `npm run build` and deploys its
static assets with `npx wrangler@4.173.1 deploy`. The Worker name is `tom-study-notes`;
its assets directory and SPA fallback are configured in `wrangler.jsonc`.
Study progress and personal notes remain browser-local; use library backup export
and restore to move them from localhost to the published domain.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173. Use `npm run build` for a production build and
`npm run preview` to serve that build locally.

## Included

- Original problem summaries, input schemas, requirements, and teaching examples.
- A default Question brief view extracts inputs, relationships, output column
  order, sorting, constraints, and exceptions, with a source citation for each
  question. Download individual briefs or read `docs/sql-question-briefs.md`.
- Separate Original problem and Study summary views. Original opens the official
  HackerRank page; users can paste a statement for local Markdown rendering.
  Pasted text is saved per question and included in library backups.
- 34 typical/optimized solutions, each with Markdown reasoning, code-writing
  steps, complete MySQL 8+ SQL, and specific performance tradeoffs.
- Detailed evolving walkthroughs (7–13 stages per approach), with a mental
  model, complete intermediate query snapshots, line-by-line change views,
  expected results, checkpoints, and pitfalls. A step outline helps navigation.
  Markdown exports contain the same explanations and accumulated queries.
- Collection navigation, search, level/difficulty/progress filters, and sorting.
- Fixed Previous/Next question navigation, a position counter, and a jump menu
  for SQL and MCQs. Navigation retains the starting list's filters and order;
  unchecked MCQ selections remain available while moving between questions.
- Bookmarks, study progress, Markdown notes with preview, and guide downloads.
- Create collections and add questions with both solution approaches.
- React and Node.js MCQs with single-answer and multi-answer checks, retries,
  simple explanations, reasons for every option, and reference links.
- Prep guide priorities, topic filters, latest-answer scores, and a Needs review
  filter for checked MCQs. Quiz results persist locally and in library backups.
- SQL supports both formats: 17 guided exercises and 82 MySQL MCQs. The format
  switch preserves exercise access; question navigation follows the selected list.
  MCQs cover all SQL topics in the prep guide plus joins, HAVING, subqueries,
  window functions, sets, and conditional aggregation. Eight link public exercises.
- 42 SQL MCQs target concepts used in the authored exercise guides. All 17 exercises
  have at least two linked questions, including six questions on COALESCE. Each
  displays an exact source snippet and links back to its exercise; exercise pages
  provide their own concept quiz lists. Filter by Exercise focus priority, Library
  exercise linked source, topic, or a specific linked exercise.
- Browser-local persistence plus JSON backup export and restore.
- Responsive layouts, keyboard search (Ctrl/Cmd K), labeled controls, and dialogs.

## Content and validation

Each built-in SQL question links to its original HackerRank statement. The catalog's
skill level (Intermediate/Advanced) differs from its Easy/Medium/Hard difficulty.
The summaries and small examples are independently authored; these are not
official editorials. Study progress is local and separate from HackerRank's
solved state. The app does not connect to the account, submit solutions, or run SQL.

MCQs are clearly labeled original practice, not verified HackerRank
question-bank items. Accessible HackerRank sources did not provide a verifiable
MCQ bank; the user approved this fallback. Each answer cites official React,
Node.js, npm, MySQL, or supporting MDN documentation. Class-component topics follow the
prep guide. See `docs/mcq-research.md` for research and provenance details.
Single-answer grading requires one correct choice; multi-answer grading requires
the exact correct set. Explanations appear after checking, with reasons for all
options and a short takeaway. The latest checked score is separate from manually
marked study progress.

Run `npm test` (requires Node and Python 3.14+ with SQLite 3.44+). This validates
content completeness and executes all 34 SQL approaches and every intermediate
query snapshot against local fixtures, plus edge cases. Diff tests check that
both versions of a query can be reconstructed from their edit view.
MCQ tests validate all 162 records and grading rules, execute representative Node.js
examples, render React class/state/style examples, and parse JSX syntax choices.
Fixtures cover duplicate attempts, tied maxima, empty company
levels, tied wand prices, missing stats, stat fanout, streak breaks, odd/even
medians, single-node trees, triangle order, and the full prime output.

Tests execute in SQLite with MySQL function shims and explicit translations for
DATE_SUB and GROUP_CONCAT. They validate result semantics; they do not validate
MySQL query plans or HackerRank judge acceptance. CTEs and window functions
require MySQL 8+. The 168 primes through 1000 serialize to 642 characters;
the prime solutions include an explicit session capacity setting, with room for
larger exercise variants. Optimization benefits depend on the database's
indexes, cardinality, and execution plan; the guides explain these limits.

Canonical SQL lives in `src/data.js`; `src/walkthroughs.js` supplies the detailed
reasoning and complete intermediate queries. Tests ensure the final snapshot
matches the canonical executable solution. `src/briefs.js` holds cited problem
requirements. `guideMarkdown()` exports the same walkthrough displayed by the UI.
`src/mcq.js` contains the original MCQs, answer keys, references, grading, and
Markdown export. `src/MCQPanel.jsx` provides the interactive practice flow.
`src/nodePromiseQuestions.js` adds 40 Promise-focused Node.js MCQs, with numbered
reasoning and five related public exercise links. A source filter locates those
five questions. Coverage includes construction, settlement, chaining, rejection,
finally, all/allSettled/race/any, thenables, async collections, Node.js timers,
promisify, cancellation, and scheduling. withResolvers and try are supplementary
and explicitly assume runtime support. Tests execute 28 new examples on Node 22;
Promise.try is documentation-verified and skipped when unavailable in the test runtime.
`src/sqlMCQQuestions.js` holds MySQL MCQs. `scripts/test-sql-mcq.mjs` executes
35 displayed portable queries against SQLite fixtures without MySQL shims. This
checks their shared SQL result semantics. MySQL-specific DDL, JSON, encodings,
and operators are verified against the MySQL manual, not a live MySQL server.
`src/exerciseConceptQuestions.js` maps concept MCQs to their actual source guides.
Tests check at least two questions per exercise, exact matching of source snippets,
SQL results, and exported source links.
No credentials or account tokens are
stored. Google Fonts is optional; local fallback fonts remain available offline.
