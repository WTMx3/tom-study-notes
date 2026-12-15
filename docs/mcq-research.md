# MCQ research

Reviewed December 14, 2026. The user approved original questions verified against
documentation if accessible HackerRank MCQs could not be verified.

## Provenance

No React or Node.js multiple-choice question was imported as a verified
HackerRank bank item. The signed-in public dashboard offered React coding
exercises. Searching the accessible public sources did not expose a verifiable
React/Node.js MCQ bank. The 162 MCQs in Tom's Notes are independently authored
practice, not reconstructed assessment questions.

HackerRank says it does not disclose certification questions or official
solutions in its [certification FAQ](https://help.hackerrank.com/articles/8941367927-certifications-faqs?lang=en).
Its [MCQ documentation](https://support.hackerrank.com/articles/2513748038-multiple-choice-questions)
describes question creation in the Work library. Neither page is used as
evidence that an original practice question appeared in an assessment.

## Prep guide priorities

The supplied `Hacker Rank Prep Guide.docx` emphasizes older React class-component
syntax and exact framework details. React priorities are constructors,
super(props), lifecycle methods, state initialization and setState, JSX,
inline styles, and naming conventions. Node.js priorities are module syntax,
Promises, async/await, and fundamentals. The SQL MCQ addition covers the guide's
MySQL syntax, TRIM/REPLACE/SUBSTRING, aggregates, NULL handling, missing results,
CREATE TABLE, CREATE TABLE LIKE, JSON functions, and dialect differences.

There are 24 React and 56 Node.js MCQs. The original 16 Node.js questions are
joined by 40 Promise-focused questions. Six Node.js items are Supplementary:
three original fundamentals questions plus AbortSignal timer cancellation,
Promise.withResolvers, and Promise.try. The remaining items are Guide priority.
The guide names broad Promise and async/await concepts, not individual methods;
the expanded API coverage is our study interpretation, not a claim about the test.

There are also 82 SQL MCQs: 30 Guide priority, 10 Supplementary, and 42 Exercise focus. Supplementary
items cover HAVING, joins, pattern filtering, correlated subqueries, window
functions, UNION ALL, and conditional aggregation. These sit beside the existing
17 guided SQL exercises; the SQL format switch selects either or both.

## Concepts from the existing HackerRank exercise guides

The 42 Exercise focus questions follow a review of both canonical solutions for
each of the 17 exercises in src/data.js. They address functions and decisions in
our authored study solutions, not claims that HackerRank requires those functions
or publishes these MCQs. All 17 exercises have at least two questions. Each link
records the exercise id/title, typical or optimized approach, exact SQL excerpt,
concept, and official problem URL. Tests check the excerpts against their sources.

Six COALESCE questions cover missing joined counts, retaining zero, absent grouped
summary rows versus scalar COUNT, SELECT output versus stored data, an empty
statistics SUM, and the difference between an inner and outer aggregate fallback.
Other concepts include CASE priority, EXISTS, COUNT DISTINCT, join fanout,
ROW_NUMBER, COUNT OVER, median positions, BETWEEN, HAVING, tied minima, frequency
windows, best-score aggregation, date islands, aliases, scalar subqueries, reverse
pairs, diagonal duplicates, streaks, recursion, REPEAT/RTRIM, MOD and divisibility,
and ordered GROUP_CONCAT.

Quiz pages show an excerpt without exposing its explanation before checking.
Exercise pages list their linked quizzes and offer Practice these concepts.
The collection supports a linked-exercise filter; exports include excerpts and
official problem/local study links. Source snippets are from our authored guides.

## Public question examples

Five Node.js MCQs link related public exercises, reviewed December 14, 2026:

- [Re-resolve a promise?](https://javascript.info/task/re-resolve) — repeated resolving calls.
- [Delay with a promise](https://javascript.info/task/delay-promise) — wrapping a timer.
- [Promise: then versus catch](https://javascript.info/task/then-vs-catch) — recovery placement.
- [Error in setTimeout](https://javascript.info/task/error-async) — a later callback throw.
- [Call async from non-async](https://javascript.info/task/async-from-regular) — consuming async results.

Their question text was read publicly. Our code, choices, and numbered explanations
are independently authored MCQ treatments of those concepts, not verbatim imports.
The Node.js collection's Public example linked filter locates all five. Each study
page and Markdown export separates the public exercise from answer documentation.
The BFE.dev Promise executor quiz was also found, but its code was not exposed in
the readable page, so it was not used to reconstruct a question.

Eight SQL MCQs link distinct public quiz/exercise pages reviewed the same day:

- [SQLZoo SUM and COUNT Quiz](https://sqlzoo.net/wiki/SUM_and_COUNT_Quiz)
- [SQLZoo Using Null Quiz](https://sqlzoo.net/wiki/Using_Null_Quiz)
- [SQLZoo JOIN Quiz](https://sqlzoo.net/wiki/JOIN_Quiz)
- [SQLZoo SELECT Quiz](https://sqlzoo.net/wiki/SELECT_Quiz)
- [SQLZoo Nested SELECT Quiz](https://sqlzoo.net/wiki/Nested_SELECT_Quiz)
- [SQLBolt NULLs](https://sqlbolt.com/lesson/select_queries_with_nulls)
- [SQLBolt Creating tables](https://sqlbolt.com/lesson/creating_tables)
- [SQLBolt Aggregates part 2](https://sqlbolt.com/lesson/select_queries_with_aggregates_pt_2)

SQLZoo exposes multiple-choice question text publicly. SQLBolt supplies public
interactive exercises; its readable page includes lesson and exercise context,
but some task details require JavaScript. Links indicate related concepts, not
claims of verbatim question imports. Names, tables, data, options, and explanations
in Tom's Notes are independently authored. MySQL-specific answers cite the
[MySQL 8.4 manual](https://dev.mysql.com/doc/refman/8.4/en/), including individual
function and DDL sections. Public exercise sites are not used to assert MySQL
dialect behavior.

## SQL MCQ verification

All 82 items have official MySQL references and exact-set grading checks. Thirty-five
displayed queries execute unchanged against SQLite fixture databases using shared
SQL syntax, with no custom MySQL functions. Every query's result is compared with
the keyed option and its expected rows. This validates shared semantics, not
MySQL-specific syntax or plans. Docker was installed but its server was not running;
no live MySQL verification was performed. DDL cloning, JSON typing, UTF-8 byte
counts, and MySQL-specific operators remain documentation-verified.

## Expanded Promise verification

The tests execute 28 new displayed code examples and check the answer against their
real stdout on Node 22. Further checks cover pending/empty cases, functions passed
to all without invocation, continuing work after all rejects, and an isolated
uncaught timer error. Promise.try is not available in that test runtime, so its
native example is explicitly skipped and verified against MDN instead. The UI
and exports state the support assumptions for newer APIs and the top-level
CommonJS assumption for the nextTick ordering question.

## Answer evidence

Every item stores its own references, section names, and review date, visible
under Verify the answer and included in Markdown exports. Core references:

- [React class Component API](https://react.dev/reference/react/Component)
- [React legacy State and Lifecycle](https://legacy.reactjs.org/docs/state-and-lifecycle.html)
- [React legacy Handling Events](https://legacy.reactjs.org/docs/handling-events.html)
- [React JSX rules](https://react.dev/learn/writing-markup-with-jsx)
- [JavaScript expressions in JSX](https://react.dev/learn/javascript-in-jsx-with-curly-braces)
- [React DOM common props and styles](https://react.dev/reference/react-dom/components/common)
- [Node.js CommonJS modules](https://nodejs.org/api/modules.html)
- [Node.js ECMAScript modules](https://nodejs.org/api/esm.html)
- [Node.js Promises](https://nodejs.org/learn/asynchronous-work/discover-promises-in-nodejs)
- [Node.js file APIs](https://nodejs.org/api/fs.html)
- [Node.js blocking and non-blocking I/O](https://nodejs.org/learn/asynchronous-work/overview-of-blocking-vs-non-blocking)
- [npm run](https://docs.npmjs.com/cli/npm-run/)

MDN provides additional JavaScript-language references for Promise.then,
Promise.catch, Promise.all, async function, and await. Legacy React sources are
deliberate: the guide explicitly emphasizes classes, which React continues to
support. Mount-order questions exclude Strict Mode development checks, and
module questions use explicit .cjs/.mjs filenames where interpretation matters.

## Study app grading

Single-answer questions require exactly one correct choice. Multi-answer
questions require the exact correct set, without extras. This is the study
app's grading rule; it does not claim to reproduce every HackerRank test's
partial-credit or negative-marking configuration.

The UI shows feedback only after Check answer, explains each distractor, supports
retry, and stores the latest answer plus an attempt count. Latest-answer
correctness is distinct from the user's manually marked Understood status.
