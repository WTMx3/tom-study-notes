// Problem summaries and guides are original study material, reviewed against
// the linked HackerRank problem pages on 2026-12-14. Not official editorials.
import { questionBriefMarkdown } from "./briefs.js";
import { buildWalkthrough } from "./walkthroughs.js";
export const reviewedOn = "December 14, 2026";
export const collections = [
  {
    id: "sql",
    name: "SQL",
    label: "Query, connect, understand.",
    icon: "database",
    color: "#7263dc",
    description:
      "Work through guided SQL exercises or check your MySQL knowledge with multiple-choice questions on functions, NULLs, table creation, JSON, joins, and more.",
  },
  {
    id: "nodejs",
    name: "Node.js",
    label: "Modules, Promises, and async syntax.",
    icon: "terminal",
    color: "#48876c",
    description:
      "Study Promises from construction to combinators, error handling, async/await, and Node.js APIs. Practice original MCQs with documentation-backed answers and linked public exercises.",
  },
  {
    id: "react",
    name: "React",
    label: "Class components, lifecycle, and JSX.",
    icon: "atom",
    color: "#4d8fac",
    description:
      "Focus on class components, lifecycle, state, JSX, and styles. Original multiple-choice practice matched to your prep guide.",
  },
];

// Annotations define the canonical SQL. buildWalkthrough supplies the deeper
// reasoning and complete intermediate snapshots; tests keep the final in sync.
export function solution(label, idea, annotated, performance) {
  const parts = annotated
    .trim()
    .split(/^-- @ /m)
    .filter(Boolean);
  const steps = parts.map((part) => {
    const [head, ...lines] = part.split("\n");
    const [title, ...body] = head.split(" | ");
    return {
      title: title.trim(),
      body: body.join(" | ").trim(),
      code: lines.join("\n").trim(),
    };
  });
  return {
    label,
    idea,
    steps,
    code: steps.map((s) => s.code).join("\n"),
    performance,
  };
}
const S = solution;
const Q = (
  id,
  title,
  difficulty,
  level,
  points,
  topic,
  minutes,
  solved,
  summary,
  schema,
  rules,
  example,
  typical,
  optimized,
) => ({
  id,
  title,
  difficulty,
  level,
  points,
  topic,
  minutes,
  solved,
  summary,
  schema,
  rules,
  example,
  typical,
  optimized,
  collection: "sql",
  url: `https://www.hackerrank.com/challenges/${id}/problem`,
});
export const questions = [
  Q(
    "weather-observation-station-5",
    "Weather Observation Station 5",
    "Easy",
    "Intermediate",
    30,
    "Sorting & strings",
    15,
    false,
    "Find the city with the shortest name and the city with the longest name. Return each city and its character count.",
    "STATION(ID, CITY, STATE, LAT_N, LONG_W)",
    [
      "Break length ties alphabetically.",
      "Return the shortest city first, then the longest. Two statements are allowed.",
      "Use character length, rather than byte length.",
    ],
    {
      input: "CITY\nBirch\nAsh\nElm\nSequoia",
      output: "Ash 3\nSequoia 7",
      explanation:
        "Ash and Elm both have three characters. Ash wins alphabetically.",
    },
    S(
      "Two ordered lookups",
      "Translate each requirement directly into an ordered lookup. The secondary sort is part of the answer.",
      `-- @ Find the shortest name | Sort by character count, then city. LIMIT keeps the first alphabetical winner.
SELECT CITY, CHAR_LENGTH(CITY)
FROM STATION
ORDER BY CHAR_LENGTH(CITY), CITY
LIMIT 1;
-- @ Find the longest name | Reverse only the length ordering. Alphabetical ties still use ascending order.
SELECT CITY, CHAR_LENGTH(CITY)
FROM STATION
ORDER BY CHAR_LENGTH(CITY) DESC, CITY
LIMIT 1;`,
      "Two scans with top-one sorts. A good practical choice for this small task; a compatible expression index may help.",
    ),
    S(
      "Aggregate the boundaries",
      "Compute the two extreme lengths, then choose the alphabetically smallest city at each boundary.",
      `-- @ Compute extreme lengths | This aggregation produces exactly one row with both boundaries.
WITH bounds AS (
  SELECT MIN(CHAR_LENGTH(CITY)) AS lo,
         MAX(CHAR_LENGTH(CITY)) AS hi FROM STATION
),
-- @ Choose each alphabetical winner | Conditional MIN ignores nonmatching NULLs and selects the earliest matching city.
picked AS (
  SELECT MIN(CASE WHEN CHAR_LENGTH(CITY) = b.lo THEN CITY END) AS shortest,
         MIN(CASE WHEN CHAR_LENGTH(CITY) = b.hi THEN CITY END) AS longest
  FROM STATION CROSS JOIN bounds b
)
-- @ Preserve both result rows | UNION ALL keeps both rows even when one city is both shortest and longest. Explicit ordering puts the shortest first.
SELECT city, name_length FROM (
  SELECT shortest AS city, CHAR_LENGTH(shortest) AS name_length, 1 AS position FROM picked
  UNION ALL
  SELECT longest, CHAR_LENGTH(longest), 2 FROM picked
) result ORDER BY position;`,
      "Avoids sorting city rows by using two linear aggregations. The optimizer and indexes determine whether this beats the two simple queries.",
    ),
  ),

  Q(
    "binary-search-tree-1",
    "Binary Tree Nodes",
    "Medium",
    "Intermediate",
    30,
    "CASE & existence",
    20,
    true,
    "Label every node in a binary tree as Root, Inner, or Leaf, and return nodes in numeric order.",
    "BST(N, P) — node value and nullable parent value",
    [
      "A NULL parent identifies the root.",
      "A non-root node with at least one child is Inner.",
      "All other nodes are Leaf. Test the root first.",
    ],
    {
      input: "N | P\n2 | NULL\n1 | 2\n3 | 2",
      output: "1 Leaf\n2 Root\n3 Leaf",
      explanation: "Node 2 has no parent; nodes 1 and 3 have no children.",
    },
    S(
      "Correlated existence check",
      "For each node, ask whether another row references it as a parent.",
      `-- @ Classify root and child-bearing nodes | EXISTS needs only one matching child. Checking P IS NULL first also handles a one-node tree.
SELECT b.N,
  CASE WHEN b.P IS NULL THEN 'Root'
       WHEN EXISTS (SELECT 1 FROM BST c WHERE c.P = b.N) THEN 'Inner'
       ELSE 'Leaf' END AS node_type
-- @ Return nodes in order | Use the node value, rather than the label, as the sort key.
FROM BST b
ORDER BY b.N;`,
      "An index on BST(P) makes child existence lookups efficient. Without it, a naive plan may scan repeatedly.",
    ),
    S(
      "Join the distinct parent set",
      "Build the parent membership set once and join it to the nodes.",
      `-- @ Deduplicate parents | Remove NULL and duplicates so a node is never repeated by the join.
WITH parents AS (SELECT DISTINCT P FROM BST WHERE P IS NOT NULL)
-- @ Classify using the joined membership | A missing parent-set match means the node has no children.
SELECT b.N,
  CASE WHEN b.P IS NULL THEN 'Root'
       WHEN p.P IS NOT NULL THEN 'Inner'
       ELSE 'Leaf' END AS node_type
FROM BST b LEFT JOIN parents p ON p.P = b.N
ORDER BY b.N;`,
      "One distinct-parent aggregation plus a join. Often useful for large unindexed inputs; indexed EXISTS can be equally good.",
    ),
  ),

  Q(
    "the-company",
    "New Companies",
    "Medium",
    "Intermediate",
    30,
    "Aggregation & joins",
    25,
    true,
    "For every company, report the founder and the number of distinct people at each level of its organization.",
    "Company(company_code, founder)\nLead_Manager(lead_manager_code, company_code)\nSenior_Manager(senior_manager_code, lead_manager_code, company_code)\nManager(manager_code, senior_manager_code, lead_manager_code, company_code)\nEmployee(employee_code, manager_code, senior_manager_code, lead_manager_code, company_code)",
    [
      "Records may be duplicated: count distinct identifiers.",
      "Count each level from its own table.",
      "Sort company codes as text, so C_10 precedes C_2.",
    ],
    {
      input:
        "Company: C_1, Ada\nLead_Manager: L1, L1\nSenior_Manager: S1, S2\nManager: M1\nEmployee: E1, E2",
      output: "C_1 Ada 1 2 1 2",
      explanation:
        "The repeated lead manager contributes only one to the count.",
    },
    S(
      "Independent subqueries",
      "Compute each level independently, avoiding multiplication between unrelated manager rows.",
      `-- @ Select each company | Keep the company table as the outer result grain.
SELECT c.company_code, c.founder,
-- @ Count distinct people per level | Each scalar subquery is restricted to the current company and returns zero for an empty level.
  (SELECT COUNT(DISTINCT lead_manager_code) FROM Lead_Manager l WHERE l.company_code=c.company_code),
  (SELECT COUNT(DISTINCT senior_manager_code) FROM Senior_Manager s WHERE s.company_code=c.company_code),
  (SELECT COUNT(DISTINCT manager_code) FROM Manager m WHERE m.company_code=c.company_code),
  (SELECT COUNT(DISTINCT employee_code) FROM Employee e WHERE e.company_code=c.company_code)
FROM (SELECT DISTINCT company_code,founder FROM Company) c
ORDER BY c.company_code;`,
      "Simple with company_code indexes. A naive plan can rescan the level tables once per company.",
    ),
    S(
      "Preaggregate each level",
      "Reduce every personnel table to one row per company before joining.",
      `-- @ Summarize the four levels | COUNT(DISTINCT) removes duplicate personnel records at the correct grain.
WITH l AS (SELECT company_code, COUNT(DISTINCT lead_manager_code) AS n FROM Lead_Manager GROUP BY company_code),
s AS (SELECT company_code, COUNT(DISTINCT senior_manager_code) AS n FROM Senior_Manager GROUP BY company_code),
m AS (SELECT company_code, COUNT(DISTINCT manager_code) AS n FROM Manager GROUP BY company_code),
e AS (SELECT company_code, COUNT(DISTINCT employee_code) AS n FROM Employee GROUP BY company_code)
-- @ Join only the compact summaries | LEFT JOIN preserves companies with an empty level; COALESCE converts missing counts to zero.
SELECT c.company_code, c.founder,
       COALESCE(l.n,0), COALESCE(s.n,0), COALESCE(m.n,0), COALESCE(e.n,0)
FROM (SELECT DISTINCT company_code,founder FROM Company) c
LEFT JOIN l ON l.company_code=c.company_code
LEFT JOIN s ON s.company_code=c.company_code
LEFT JOIN m ON m.company_code=c.company_code
LEFT JOIN e ON e.company_code=c.company_code
ORDER BY c.company_code;`,
      "Aggregates each source once and joins small summaries. Avoids a many-to-many intermediate result.",
    ),
  ),

  Q(
    "weather-observation-station-20",
    "Weather Observation Station 20",
    "Medium",
    "Intermediate",
    40,
    "Window functions",
    25,
    false,
    "Find the median northern latitude and round it to four decimal places.",
    "STATION(ID, CITY, STATE, LAT_N, LONG_W)",
    [
      "Order the LAT_N values.",
      "For an odd count, take the middle value. For an even count, average the two middle values.",
      "Round the final median to four decimals.",
    ],
    {
      input: "LAT_N\n10\n20\n30\n40",
      output: "25.0000",
      explanation: "The middle two values are 20 and 30. Their average is 25.",
    },
    S(
      "Calculate each ordered position",
      "Derive a unique position from the number of rows that sort before the current row. ID resolves equal latitudes.",
      `-- @ Compute position and population | The tie-breaking ID makes equal values occupy distinct positions. LAT_N is non-null in this problem.
WITH ranked AS (
  SELECT s.LAT_N,
    1 + (SELECT COUNT(*) FROM STATION t
         WHERE t.LAT_N < s.LAT_N OR (t.LAT_N=s.LAT_N AND t.ID<s.ID)) AS rn,
    (SELECT COUNT(*) FROM STATION) AS n
  FROM STATION s
)
-- @ Average the central positions | These formulas select one row for odd n and two for even n.
SELECT ROUND(AVG(LAT_N),4)
FROM ranked
WHERE rn IN (FLOOR((n+1)/2.0), FLOOR((n+2)/2.0));`,
      "Correlated position counting can take quadratic work. Useful for understanding order statistics, not for large tables.",
    ),
    S(
      "Rank once with a window",
      "Let the database assign row numbers in a single ordered pass.",
      `-- @ Number the sorted latitudes | ROW_NUMBER handles duplicate values; COUNT OVER gives the same population size on every row.
WITH ranked AS (
  SELECT LAT_N,
         ROW_NUMBER() OVER (ORDER BY LAT_N, ID) AS rn,
         COUNT(*) OVER () AS n
  FROM STATION
)
-- @ Select and average the middle | Average before rounding so even-sized inputs are handled correctly.
SELECT ROUND(AVG(LAT_N),4)
FROM ranked
WHERE rn IN (FLOOR((n+1)/2.0), FLOOR((n+2)/2.0));`,
      "One ordered window pass, typically O(n log n) for the sort. Requires MySQL 8 window support.",
    ),
  ),

  Q(
    "the-report",
    "The Report",
    "Medium",
    "Intermediate",
    20,
    "Range joins & CASE",
    20,
    true,
    "Match students to grade bands and produce a report that hides the names of students below grade 8.",
    "Students(ID, Name, Marks)\nGrades(Grade, Min_Mark, Max_Mark)",
    [
      "Return Name, Grade, Marks. Use NULL for names below grade 8.",
      "Sort grades descending. For grades 8–10, sort names alphabetically.",
      "Within each grade below 8, sort marks ascending.",
    ],
    {
      input:
        "Students: Ada 95, Bea 76, Cal 65\nGrades: 10=90..100, 8=70..79, 7=60..69",
      output: "Ada 10 95\nBea 8 76\nNULL 7 65",
      explanation: "Cal’s grade is below 8, so the report hides the name.",
    },
    S(
      "Split the two report groups",
      "Write the visible-name and hidden-name cases separately, then combine them.",
      `-- @ Build the grade mapping | BETWEEN includes both grade boundaries.
WITH graded AS (
  SELECT s.Name, s.Marks, g.Grade FROM Students s
  JOIN Grades g ON s.Marks BETWEEN g.Min_Mark AND g.Max_Mark
),
-- @ Separate the display rules | UNION ALL retains students with identical report values.
report AS (
  SELECT Name, Grade, Marks FROM graded WHERE Grade>=8
  UNION ALL
  SELECT NULL AS Name, Grade, Marks FROM graded WHERE Grade<8
)
-- @ Apply conditional ordering | Lower grades all have NULL names, so Marks breaks their ties.
SELECT Name, Grade, Marks FROM report
ORDER BY Grade DESC, Name, Marks;`,
      "Clear branch logic, but the graded result may be materialized or visited for both branches.",
    ),
    S(
      "One join and a CASE",
      "Apply the visibility rule while selecting, with explicit sort keys for each grade group.",
      `-- @ Map marks to the supplied grade bands | Do not hardcode grade arithmetic: the Grades table is the source of truth.
SELECT CASE WHEN g.Grade>=8 THEN s.Name ELSE NULL END AS Name,
       g.Grade, s.Marks
FROM Students s
JOIN Grades g ON s.Marks BETWEEN g.Min_Mark AND g.Max_Mark
-- @ Encode the two tie-breakers | Each CASE is active for only one grade group.
ORDER BY g.Grade DESC,
         CASE WHEN g.Grade>=8 THEN s.Name END,
         CASE WHEN g.Grade<8 THEN s.Marks END;`,
      "One range join and one final sort; avoids the UNION branches. Grade bands are tiny in this task.",
    ),
  ),

  Q(
    "full-score",
    "Top Competitors",
    "Medium",
    "Intermediate",
    30,
    "Joins & HAVING",
    25,
    false,
    "List hackers who earned the full available score on more than one distinct challenge.",
    "Hackers(hacker_id, name)\nDifficulty(difficulty_level, score)\nChallenges(challenge_id, hacker_id, difficulty_level)\nSubmissions(submission_id, hacker_id, challenge_id, score)",
    [
      "Compare each submission to the maximum score for that challenge’s difficulty.",
      "Count challenges, not repeat full-score submissions.",
      "Sort qualifying counts descending, then hacker_id ascending.",
    ],
    {
      input:
        "Ada: challenge 1=100, challenge 1=100, challenge 2=50\nMaxima: challenge 1=100, challenge 2=50",
      output: "1 Ada",
      explanation:
        "Ada completed two distinct challenges at full score, despite submitting three times.",
    },
    S(
      "Join and count distinct",
      "Connect submissions to their difficulty-level score, then aggregate by hacker.",
      `-- @ Connect each submission to its target score | Join the hacker via the submitter, not the challenge creator.
SELECT h.hacker_id, h.name
FROM Hackers h
JOIN Submissions s ON s.hacker_id=h.hacker_id
JOIN Challenges c ON c.challenge_id=s.challenge_id
JOIN Difficulty d ON d.difficulty_level=c.difficulty_level
-- @ Keep full scores and group | DISTINCT avoids counting repeat perfect submissions to one challenge.
WHERE s.score=d.score
GROUP BY h.hacker_id, h.name
HAVING COUNT(DISTINCT s.challenge_id)>1
ORDER BY COUNT(DISTINCT s.challenge_id) DESC, h.hacker_id;`,
      "One joined aggregation. COUNT DISTINCT prevents duplicate attempts from affecting correctness.",
    ),
    S(
      "Reduce before joining names",
      "Build unique successful hacker–challenge pairs before the final aggregation.",
      `-- @ Keep unique full-score completions | Remove repeated attempts before joining the descriptive Hackers table.
WITH perfect AS (
  SELECT DISTINCT s.hacker_id, s.challenge_id
  FROM Submissions s
  JOIN Challenges c ON c.challenge_id=s.challenge_id
  JOIN Difficulty d ON d.difficulty_level=c.difficulty_level
  WHERE s.score=d.score
),
-- @ Count successful challenges | Each remaining row is exactly one completed challenge.
totals AS (
  SELECT hacker_id, COUNT(*) AS n FROM perfect
  GROUP BY hacker_id HAVING COUNT(*)>1
)
-- @ Attach names last | Join only qualifying hackers and apply the required tie-break.
SELECT h.hacker_id, h.name FROM totals t
JOIN Hackers h ON h.hacker_id=t.hacker_id
ORDER BY t.n DESC, h.hacker_id;`,
      "Can reduce downstream join and grouping work when there are many repeat attempts. Plans may be similar on small inputs.",
    ),
  ),

  Q(
    "harry-potter-and-wands",
    "Ollivander's Inventory",
    "Medium",
    "Intermediate",
    30,
    "Minimum per group",
    25,
    false,
    "For every age and power combination, find the least expensive non-evil wand and report its id, age, price, and power.",
    "Wands(id, code, coins_needed, power)\nWands_Property(code, age, is_evil)",
    [
      "Filter is_evil = 0.",
      "Compare prices within the same age and power group.",
      "Sort power descending, then age descending. Preserve ties at the minimum price.",
    ],
    {
      input:
        "id | age | coins | power | evil\n1 | 20 | 50 | 8 | 0\n2 | 20 | 30 | 8 | 0\n3 | 40 | 10 | 9 | 1",
      output: "2 20 30 8",
      explanation:
        "Wand 2 is cheaper at the same age and power. Wand 3 is excluded.",
    },
    S(
      "Correlated minimum",
      "Keep a wand when its price equals the minimum for the same code and power. The problem maps code and age one-to-one.",
      `-- @ Join the properties | Exclude evil wands before considering candidates.
SELECT w.id, p.age, w.coins_needed, w.power
FROM Wands w JOIN Wands_Property p ON p.code=w.code
WHERE p.is_evil=0
-- @ Compare within the group | Equality with MIN retains every tied cheapest wand.
  AND w.coins_needed=(
    SELECT MIN(w2.coins_needed) FROM Wands w2
    WHERE w2.code=w.code AND w2.power=w.power
  )
ORDER BY w.power DESC, p.age DESC;`,
      "An index on (code, power, coins_needed) supports the lookup; otherwise it may rescan per wand.",
    ),
    S(
      "Compute the group minimum once",
      "Annotate each eligible row with its age-and-power minimum, then filter in an outer query.",
      `-- @ Add the minimum price window | Partition by the two attributes that define a comparison group.
WITH priced AS (
  SELECT w.id, p.age, w.coins_needed, w.power,
    MIN(w.coins_needed) OVER (PARTITION BY p.age,w.power) AS cheapest
  FROM Wands w JOIN Wands_Property p ON p.code=w.code
  WHERE p.is_evil=0
)
-- @ Retain all cheapest rows | Do not use ROW_NUMBER here: it would arbitrarily discard tied cheapest wands.
SELECT id, age, coins_needed, power FROM priced
WHERE coins_needed=cheapest
ORDER BY power DESC, age DESC;`,
      "One partitioned pass over eligible wands. Avoids repeated minimum lookups; actual benefit depends on indexes.",
    ),
  ),

  Q(
    "challenges",
    "Challenges",
    "Medium",
    "Intermediate",
    30,
    "Grouped counts",
    30,
    false,
    "Count challenges authored by each hacker. Keep all hackers tied at the highest count, plus hackers whose lower count is unique.",
    "Hackers(hacker_id, name)\nChallenges(challenge_id, hacker_id)",
    [
      "Exclude a shared count when it is lower than the maximum.",
      "Retain every hacker tied at the maximum.",
      "Sort count descending, then hacker_id ascending.",
    ],
    {
      input: "Authored counts: Ada=5, Bea=5, Cal=3, Dan=2, Eve=2",
      output: "1 Ada 5\n2 Bea 5\n3 Cal 3",
      explanation:
        "The shared maximum of 5 is retained. The shared lower count of 2 is excluded.",
    },
    S(
      "Filter a count summary",
      "Aggregate first, then compare every count against both the maximum and its frequency.",
      `-- @ Count the authored challenges | The inner join includes hackers who authored at least one challenge.
WITH counts AS (
  SELECT hacker_id, COUNT(*) AS n FROM Challenges GROUP BY hacker_id
)
-- @ Keep maxima or unique counts | OR is essential: shared maximum counts must survive.
SELECT h.hacker_id, h.name, c.n
FROM counts c JOIN Hackers h ON h.hacker_id=c.hacker_id
WHERE c.n=(SELECT MAX(n) FROM counts)
   OR 1=(SELECT COUNT(*) FROM counts c2 WHERE c2.n=c.n)
ORDER BY c.n DESC, h.hacker_id;`,
      "The frequency subquery may revisit the summary for each hacker.",
    ),
    S(
      "Window over the summary",
      "Compute maximum and count-frequency together on the compact per-hacker result.",
      `-- @ Reduce to one row per author | Aggregate before applying windows.
WITH counts AS (
  SELECT hacker_id, COUNT(*) AS n FROM Challenges GROUP BY hacker_id
),
-- @ Annotate count frequency and maximum | Partition by n to count how many hackers share that count.
classified AS (
  SELECT hacker_id, n, MAX(n) OVER () AS max_n,
         COUNT(*) OVER (PARTITION BY n) AS frequency FROM counts
)
-- @ Filter and attach names | Keep the maximum group or a frequency of one.
SELECT h.hacker_id, h.name, c.n FROM classified c
JOIN Hackers h ON h.hacker_id=c.hacker_id
WHERE c.n=c.max_n OR c.frequency=1
ORDER BY c.n DESC, h.hacker_id;`,
      "Runs windows over the much smaller author summary, avoiding correlated frequency checks.",
    ),
  ),

  Q(
    "contest-leaderboard",
    "Contest Leaderboard",
    "Medium",
    "Intermediate",
    30,
    "Two-stage aggregation",
    25,
    false,
    "Build a leaderboard using each hacker’s best score for each challenge, then sum those best scores.",
    "Hackers(hacker_id, name)\nSubmissions(submission_id, hacker_id, challenge_id, score)",
    [
      "Use MAX per hacker and challenge before summing.",
      "Exclude hackers with a total of zero.",
      "Sort total descending, then hacker_id ascending.",
    ],
    {
      input:
        "Hacker 1: challenge A scores 20, 80; challenge B score 30\nHacker 2: challenge A score 0",
      output: "1 Ada 110",
      explanation:
        "Only 80 + 30 counts for Ada. The zero-total hacker is omitted.",
    },
    S(
      "Nested grouped query",
      "Express the two levels of aggregation directly.",
      `-- @ Find the best score per challenge | This inner query establishes the correct grain for summation.
SELECT h.hacker_id, h.name, SUM(b.best) AS total_score
FROM (
  SELECT hacker_id, challenge_id, MAX(score) AS best
  FROM Submissions GROUP BY hacker_id, challenge_id
) b
-- @ Sum by hacker and filter | HAVING runs after aggregation, unlike WHERE.
JOIN Hackers h ON h.hacker_id=b.hacker_id
GROUP BY h.hacker_id, h.name
HAVING SUM(b.best)>0
ORDER BY total_score DESC, h.hacker_id;`,
      "Already a strong solution: scan submissions, aggregate twice, then sort the leaderboard.",
    ),
    S(
      "Aggregate before the name join",
      "Finish both numeric aggregations before attaching names.",
      `-- @ Compute each challenge maximum | Never sum raw attempts or use SUM(DISTINCT score).
WITH best AS (
  SELECT hacker_id, challenge_id, MAX(score) AS score
  FROM Submissions GROUP BY hacker_id, challenge_id
),
-- @ Compute qualifying totals | Each row now contributes exactly one challenge’s best score.
totals AS (
  SELECT hacker_id, SUM(score) AS total_score FROM best
  GROUP BY hacker_id HAVING SUM(score)>0
)
-- @ Join names to the final grain | This can reduce name-join work when hackers attempt many challenges.
SELECT h.hacker_id, h.name, t.total_score FROM totals t
JOIN Hackers h ON h.hacker_id=t.hacker_id
ORDER BY t.total_score DESC, h.hacker_id;`,
      "Same asymptotic work as the typical approach. The smaller final join is the practical refinement, not a guaranteed speedup.",
    ),
  ),

  Q(
    "sql-projects",
    "SQL Project Planning",
    "Medium",
    "Intermediate",
    40,
    "Gaps & islands",
    35,
    false,
    "Merge consecutive one-day tasks into project intervals. Report each project’s start and end dates.",
    "Projects(Task_ID, Start_Date, End_Date)",
    [
      "Each task spans exactly one day. Consecutive task dates belong to one project.",
      "Sort by project duration ascending, then project start ascending.",
      "End_Date is the boundary after the last task, so duration is End_Date − Start_Date.",
    ],
    {
      input:
        "2020-01-01 → 2020-01-02\n2020-01-02 → 2020-01-03\n2020-01-06 → 2020-01-07",
      output: "2020-01-06 2020-01-07\n2020-01-01 2020-01-03",
      explanation:
        "The isolated one-day project sorts before the two-day project.",
    },
    S(
      "Match project boundaries",
      "A start not found among end dates begins a project. Match it to the first following terminal end date.",
      `-- @ Find starts and ends | NOT EXISTS avoids the NULL pitfalls of NOT IN.
WITH starts AS (
  SELECT Start_Date FROM Projects p
  WHERE NOT EXISTS (SELECT 1 FROM Projects x WHERE x.End_Date=p.Start_Date)
), ends AS (
  SELECT End_Date FROM Projects p
  WHERE NOT EXISTS (SELECT 1 FROM Projects x WHERE x.Start_Date=p.End_Date)
)
-- @ Pair each start with its nearest end | Candidate boundary combinations can grow quadratically.
SELECT s.Start_Date, MIN(e.End_Date) AS End_Date
FROM starts s JOIN ends e ON e.End_Date>s.Start_Date
GROUP BY s.Start_Date
ORDER BY DATEDIFF(MIN(e.End_Date),s.Start_Date), s.Start_Date;`,
      "Easy to reason about, but the range join of starts and ends can produce many candidates.",
    ),
    S(
      "Label contiguous islands",
      "Subtract the ordered row number from each start date. Consecutive dates share the same shifted date.",
      `-- @ Assign a stable island key | In a daily sequence, both Start_Date and the row number increase by one, so their difference stays constant.
WITH numbered AS (
  SELECT Start_Date, End_Date,
    ROW_NUMBER() OVER (ORDER BY Start_Date) AS rn
  FROM Projects
), islands AS (
  SELECT Start_Date, End_Date, DATE_SUB(Start_Date, INTERVAL rn DAY) AS island
  FROM numbered
)
-- @ Collapse each island | The first start and final end describe the whole project.
SELECT MIN(Start_Date) AS Start_Date, MAX(End_Date) AS End_Date
FROM islands GROUP BY island
ORDER BY DATEDIFF(MAX(End_Date),MIN(Start_Date)), MIN(Start_Date);`,
      "One chronological sort and a group aggregation; avoids boundary cross-combinations. Assumes the problem’s one-day, nonoverlapping task sequence.",
    ),
  ),

  Q(
    "placements",
    "Placements",
    "Medium",
    "Intermediate",
    40,
    "Self joins",
    20,
    false,
    "Return students whose best friend received a higher salary offer, ordered by that friend’s salary.",
    "Students(ID, Name)\nFriends(ID, Friend_ID)\nPackages(ID, Salary)",
    [
      "Compare the student’s package with the best friend’s package.",
      "Order by friend salary ascending, not the student’s salary.",
      "Each student has one best friend; salary offers are distinct.",
    ],
    {
      input:
        "Ada earns 10; friend Bea earns 15\nBea earns 15; friend Cal earns 12\nCal earns 12; friend Ada earns 10",
      output: "Ada",
      explanation: "Only Ada has a friend with a higher offer.",
    },
    S(
      "Scalar salary lookups",
      "First give each student a personal salary and a friend salary, then compare.",
      `-- @ Look up both salaries | Alias the two values clearly to prevent comparing the wrong person.
WITH offers AS (
  SELECT s.Name,
    (SELECT Salary FROM Packages p WHERE p.ID=s.ID) AS own_salary,
    (SELECT Salary FROM Packages p WHERE p.ID=f.Friend_ID) AS friend_salary
  FROM Students s JOIN Friends f ON f.ID=s.ID
)
-- @ Filter and sort by the friend | Strictly greater excludes equal offers.
SELECT Name FROM offers WHERE friend_salary>own_salary
ORDER BY friend_salary;`,
      "Two scalar lookups per student. Efficient with unique indexes on Packages(ID), but more indirect than explicit joins.",
    ),
    S(
      "Join packages in two roles",
      "Use two aliases of Packages so both salary roles are visible in the same row.",
      `-- @ Connect the student and best friend | Friends.ID identifies the student; Friend_ID identifies the comparison person.
SELECT s.Name FROM Students s
JOIN Friends f ON f.ID=s.ID
-- @ Attach both package roles | The same table can be joined twice with different aliases.
JOIN Packages own ON own.ID=s.ID
JOIN Packages friend ON friend.ID=f.Friend_ID
WHERE friend.Salary>own.Salary
ORDER BY friend.Salary;`,
      "Straight equijoins with primary-key lookups. The optimizer may produce a similar plan to the typical version.",
    ),
  ),

  Q(
    "symmetric-pairs",
    "Symmetric Pairs",
    "Medium",
    "Intermediate",
    40,
    "Self joins & duplicates",
    30,
    false,
    "Find pairs (X,Y) that also occur in reverse as (Y,X). Output one canonical pair with X ≤ Y.",
    "Functions(X, Y)",
    [
      "Sort by X ascending.",
      "A diagonal pair (X=X) needs two source rows; one row cannot pair with itself.",
      "Return each qualifying pair once.",
    ],
    {
      input: "1 2\n2 1\n3 3\n4 4\n4 4",
      output: "1 2\n4 4",
      explanation:
        "The single (3,3) row is not a pair. Two copies of (4,4) qualify.",
    },
    S(
      "Self join with a diagonal check",
      "Find reversals with a self join; separately ensure a diagonal has at least two original occurrences.",
      `-- @ Match reversed coordinates | DISTINCT collapses repeated join matches.
SELECT DISTINCT a.X, a.Y
FROM Functions a JOIN Functions b ON a.X=b.Y AND a.Y=b.X
WHERE a.X<a.Y
-- @ Require two original diagonal rows | Off-diagonal reversals already refer to different coordinate values.
   OR (a.X=a.Y AND (SELECT COUNT(*) FROM Functions f WHERE f.X=a.X AND f.Y=a.Y)>1)
ORDER BY a.X;`,
      "Duplicate source rows may multiply the self-join result before DISTINCT removes them.",
    ),
    S(
      "Count pairs before matching",
      "Compress duplicates into pair counts, then join the small coordinate set.",
      `-- @ Count each coordinate pair | Keep multiplicity for the diagonal rule, but remove it from the join input.
WITH pairs AS (
  SELECT X,Y,COUNT(*) AS n FROM Functions GROUP BY X,Y
)
-- @ Match reversed pairs once | Canonical orientation avoids printing both (a,b) and (b,a).
SELECT a.X,a.Y FROM pairs a
JOIN pairs b ON a.X=b.Y AND a.Y=b.X
WHERE a.X<a.Y OR (a.X=a.Y AND a.n>1)
ORDER BY a.X;`,
      "Reduces duplicate-heavy joins and eliminates correlated diagonal counts. A composite (X,Y) index helps.",
    ),
  ),

  Q(
    "interviews",
    "Interviews",
    "Hard",
    "Intermediate",
    50,
    "Preaggregation",
    40,
    false,
    "For each contest, total its submission, accepted-submission, view, and unique-view metrics across associated colleges and challenges.",
    "Contests(contest_id, hacker_id, name)\nColleges(college_id, contest_id)\nChallenges(challenge_id, college_id)\nSubmission_Stats(challenge_id, total_submissions, total_accepted_submissions)\nView_Stats(challenge_id, total_views, total_unique_views)",
    [
      "Return contest id, creator id, name, then the four sums.",
      "Exclude a contest only if all four totals are zero.",
      "Stats tables can have multiple rows per challenge. Avoid multiplying submissions by views. Sort contest_id ascending.",
    ],
    {
      input:
        "Contest 1, challenge 10\nSubmission rows: (3,2), (4,1)\nView rows: (5,4), (8,6)",
      output: "1 7 Ada 7 3 13 10",
      explanation:
        "Joining both raw stats tables would create four rows and inflate each metric. Sum each metric source independently.",
    },
    S(
      "Correlated per-challenge totals",
      "For each challenge, calculate each metric independently. This keeps raw fact tables from multiplying each other.",
      `-- @ Resolve each challenge to its contest | Carry contest metadata with each challenge.
WITH metrics AS (
  SELECT c.contest_id,c.hacker_id,c.name,
    COALESCE((SELECT SUM(total_submissions) FROM Submission_Stats s WHERE s.challenge_id=h.challenge_id),0) AS ts,
    COALESCE((SELECT SUM(total_accepted_submissions) FROM Submission_Stats s WHERE s.challenge_id=h.challenge_id),0) AS ta,
    COALESCE((SELECT SUM(total_views) FROM View_Stats v WHERE v.challenge_id=h.challenge_id),0) AS tv,
    COALESCE((SELECT SUM(total_unique_views) FROM View_Stats v WHERE v.challenge_id=h.challenge_id),0) AS tu
  FROM Contests c JOIN Colleges l ON l.contest_id=c.contest_id
  JOIN Challenges h ON h.college_id=l.college_id
)
-- @ Sum the per-challenge metrics | OR retains contests with only one nonzero metric.
SELECT contest_id,hacker_id,name,SUM(ts),SUM(ta),SUM(tv),SUM(tu)
FROM metrics GROUP BY contest_id,hacker_id,name
HAVING SUM(ts)<>0 OR SUM(ta)<>0 OR SUM(tv)<>0 OR SUM(tu)<>0
ORDER BY contest_id;`,
      "Correct, but four correlated sums per challenge can repeat fact-table work.",
    ),
    S(
      "Preaggregate both fact tables",
      "Summarize each fact source to one row per challenge before combining them.",
      `-- @ Aggregate submissions and views separately | This is the key correctness and performance step: align the grains before joining.
WITH s AS (
  SELECT challenge_id,SUM(total_submissions) AS ts,
    SUM(total_accepted_submissions) AS ta
  FROM Submission_Stats GROUP BY challenge_id
), v AS (
  SELECT challenge_id,SUM(total_views) AS tv,SUM(total_unique_views) AS tu
  FROM View_Stats GROUP BY challenge_id
)
-- @ Roll up the aligned facts | LEFT JOIN retains a challenge with views but no submissions, or the reverse.
SELECT c.contest_id,c.hacker_id,c.name,
  SUM(COALESCE(s.ts,0)) AS ts,SUM(COALESCE(s.ta,0)) AS ta,
  SUM(COALESCE(v.tv,0)) AS tv,SUM(COALESCE(v.tu,0)) AS tu
FROM Contests c JOIN Colleges l ON l.contest_id=c.contest_id
JOIN Challenges h ON h.college_id=l.college_id
LEFT JOIN s ON s.challenge_id=h.challenge_id
LEFT JOIN v ON v.challenge_id=h.challenge_id
GROUP BY c.contest_id,c.hacker_id,c.name
-- @ Exclude only all-zero contests | Metric totals are nonnegative in the problem data.
HAVING SUM(COALESCE(s.ts,0))<>0 OR SUM(COALESCE(s.ta,0))<>0
    OR SUM(COALESCE(v.tv,0))<>0 OR SUM(COALESCE(v.tu,0))<>0
ORDER BY c.contest_id;`,
      "Each fact table is aggregated once. This avoids repeated scans and raw fact fanout.",
    ),
  ),

  Q(
    "15-days-of-learning-sql",
    "15 Days of Learning SQL",
    "Hard",
    "Advanced",
    50,
    "Windows & streaks",
    50,
    false,
    "For each contest day from March 1 through March 15, 2016, report the number of hackers who submitted every day since day one, plus that day’s most active hacker.",
    "Hackers(hacker_id, name)\nSubmissions(submission_date, submission_id, hacker_id, score)",
    [
      "A consistent hacker must submit on every day from March 1 through the current date.",
      "The daily winner is chosen from all hackers active that day, not only the consistent hackers.",
      "Break daily submission-count ties with the lowest hacker_id. Sort dates ascending.",
    ],
    {
      input:
        "Mar 1: hacker 1 ×1, hacker 2 ×1\nMar 2: hacker 1 ×1, hacker 3 ×2\nMar 3: hacker 1 ×1, hacker 2 ×3",
      output: "2016-03-01 2 1 Ada\n2016-03-02 1 3 Cal\n2016-03-03 1 2 Bea",
      explanation:
        "Hacker 2 loses the day-one streak by missing March 2, but can still win March 3.",
    },
    S(
      "Count the history at each date",
      "Build daily counts, then check the number of active dates in each hacker’s history.",
      `-- @ Build daily counts | Restrict to the contest interval before counting historical activity.
WITH daily AS (
  SELECT submission_date,hacker_id,COUNT(*) AS n FROM Submissions
  WHERE submission_date BETWEEN '2016-03-01' AND '2016-03-15'
  GROUP BY submission_date,hacker_id
), dates AS (SELECT DISTINCT submission_date FROM daily),
-- @ Calculate streak counts and daily winners | daily has one row per hacker per date, so historical COUNT equals active-day count.
results AS (
  SELECT d.submission_date,
    (SELECT COUNT(*) FROM daily x WHERE x.submission_date=d.submission_date
      AND (SELECT COUNT(*) FROM daily y WHERE y.hacker_id=x.hacker_id AND y.submission_date<=d.submission_date)
          =DATEDIFF(d.submission_date,'2016-03-01')+1) AS consistent,
    (SELECT x.hacker_id FROM daily x WHERE x.submission_date=d.submission_date
     ORDER BY x.n DESC,x.hacker_id LIMIT 1) AS winner
  FROM dates d
)
-- @ Attach the winning name | The winner calculation is independent of the streak filter.
SELECT r.submission_date,r.consistent,r.winner,h.name
FROM results r JOIN Hackers h ON h.hacker_id=r.winner
ORDER BY r.submission_date;`,
      "Repeated history counts can be expensive. Assumes every contest date has at least one submission, as in the challenge data.",
    ),
    S(
      "Rank active days and daily winners",
      "A hacker has a day-one streak exactly when their active-day number equals the elapsed contest day number.",
      `-- @ Reduce submissions to daily activity | One row per hacker-date avoids counting multiple submissions as multiple active days.
WITH daily AS (
  SELECT submission_date,hacker_id,COUNT(*) AS n FROM Submissions
  WHERE submission_date BETWEEN '2016-03-01' AND '2016-03-15'
  GROUP BY submission_date,hacker_id
),
-- @ Compute two independent rankings | active_day tracks attendance; daily_rank tracks the winner among everyone active that day.
ranked AS (
  SELECT *,
    ROW_NUMBER() OVER (PARTITION BY hacker_id ORDER BY submission_date) AS active_day,
    ROW_NUMBER() OVER (PARTITION BY submission_date ORDER BY n DESC,hacker_id) AS daily_rank
  FROM daily
),
-- @ Summarize attendance and pick the winner | A missed day makes active_day smaller than elapsed day, permanently breaking the initial streak.
results AS (
  SELECT submission_date,
    SUM(CASE WHEN active_day=DATEDIFF(submission_date,'2016-03-01')+1 THEN 1 ELSE 0 END) AS consistent,
    MAX(CASE WHEN daily_rank=1 THEN hacker_id END) AS winner
  FROM ranked GROUP BY submission_date
)
SELECT r.submission_date,r.consistent,r.winner,h.name
FROM results r JOIN Hackers h ON h.hacker_id=r.winner
ORDER BY r.submission_date;`,
      "Aggregates raw attempts once and uses two ordered windows over daily rows. Requires MySQL 8; assumes each contest day has submissions.",
    ),
  ),

  ...["1", "2"].map((n) =>
    Q(
      `draw-the-triangle-${n}`,
      `Draw The Triangle ${n}`,
      "Easy",
      "Advanced",
      25,
      "Recursive CTEs",
      15,
      false,
      `Generate a 20-row triangle of space-separated asterisks, ${n === "1" ? "starting with 20 stars and decreasing to one" : "starting with one star and increasing to 20"}.`,
      "No input table. Generate the row counts in SQL.",
      [
        "Produce exactly 20 rows.",
        "Separate stars with one space.",
        "Use explicit ordering; recursive generation order is not a result-order guarantee.",
      ],
      {
        input: "Illustration with 3 rows",
        output: n === "1" ? "* * *\n* *\n*" : "*\n* *\n* * *",
        explanation: "The actual challenge requests 20 rows.",
      },
      S(
        "Explicit number sequence",
        "Use a small, explicit sequence and format each number as a row of stars.",
        `-- @ Define the row lengths | UNION ALL makes a deterministic source of the integers 1 through 20.
WITH numbers AS (
  SELECT 1 AS n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
  UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
  UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12
  UNION ALL SELECT 13 UNION ALL SELECT 14 UNION ALL SELECT 15 UNION ALL SELECT 16
  UNION ALL SELECT 17 UNION ALL SELECT 18 UNION ALL SELECT 19 UNION ALL SELECT 20
)
-- @ Repeat and trim the stars | REPEAT adds a trailing space; RTRIM removes it from each output line.
SELECT RTRIM(REPEAT('* ',n)) AS pattern FROM numbers ORDER BY n ${n === "1" ? "DESC" : "ASC"};`,
        "For 20 rows this is perfectly adequate. The drawback is maintaining an explicit list when the requested size changes.",
      ),
      S(
        "Generate rows recursively",
        "Replace the manual sequence with a bounded recursive counter.",
        `-- @ Seed and advance the counter | Start at one; n<20 permits a final row of 20 and then stops recursion.
WITH RECURSIVE numbers(n) AS (
  SELECT 1
  UNION ALL
  SELECT n+1 FROM numbers WHERE n<20
)
-- @ Format in the required direction | Explicitly sort the number used for each row’s star count.
SELECT RTRIM(REPEAT('* ',n)) AS pattern FROM numbers ORDER BY n ${n === "1" ? "DESC" : "ASC"};`,
        "Improves maintainability, not meaningful runtime at 20 rows. Both approaches must emit 210 stars; the recursion is bounded.",
      ),
    ),
  ),

  Q(
    "print-prime-numbers",
    "Print Prime Numbers",
    "Medium",
    "Advanced",
    40,
    "Recursion & anti-joins",
    35,
    false,
    "Generate every prime number up to and including 1000, sorted ascending and joined into one ampersand-separated line.",
    "No input table. Generate candidate integers in SQL.",
    [
      "Exclude 1, which is not prime.",
      "A prime has no integer divisor between 2 and its square root.",
      "Join the values with & and no spaces; order the concatenation explicitly.",
    ],
    {
      input: "Illustration with upper bound 10",
      output: "2&3&5&7",
      explanation: "The actual challenge uses an upper bound of 1000.",
    },
    S(
      "Test every smaller divisor",
      "Generate the candidate range, then reject numbers with a divisor below themselves.",
      `-- @ Generate candidates from 2 through 1000 | This uses 998 recursive expansions, within MySQL 8’s usual 1000-level recursion limit.
WITH RECURSIVE numbers(n) AS (
  SELECT 2 UNION ALL SELECT n+1 FROM numbers WHERE n<1000
)
-- @ Reject composites and concatenate | Set an explicit GROUP_CONCAT capacity before serializing the output; the current answer has 642 characters.
SELECT GROUP_CONCAT(n ORDER BY n SEPARATOR '&') AS primes
FROM numbers p
WHERE NOT EXISTS (SELECT 1 FROM numbers d WHERE d.n<p.n AND MOD(p.n,d.n)=0);`,
      "Up to O(N²) divisor comparisons. The full prime string has 642 characters. The complete code explicitly sets group_concat_max_len to 10000, providing extra capacity if the range is extended.",
    ),
    S(
      "Stop divisors at the square root",
      "Every composite number has a factor at most its square root. Only generate the small divisor range.",
      `-- @ Generate candidates and a smaller divisor set | Floor(sqrt(1000)) is 31, so the divisor CTE needs only 2 through 31.
WITH RECURSIVE numbers(n) AS (
  SELECT 2 UNION ALL SELECT n+1 FROM numbers WHERE n<1000
), divisors(d) AS (
  SELECT 2 UNION ALL SELECT d+1 FROM divisors WHERE d<31
)
-- @ Reject candidates using only relevant divisors | d*d<=n avoids floating-point square-root boundary issues.
SELECT GROUP_CONCAT(n ORDER BY n SEPARATOR '&') AS primes
FROM numbers p
WHERE NOT EXISTS (
  SELECT 1 FROM divisors WHERE d*d<=p.n AND MOD(p.n,d)=0
);`,
      "At most O(N√N) trial division with a small divisor relation. Execute SET SESSION group_concat_max_len = 10000; first to prevent output truncation.",
    ),
  ),
];

for (const question of questions) {
  for (const kind of ["typical", "optimized"]) {
    question[kind].steps = buildWalkthrough(question, kind);
  }
}

export function codeLanguage(question) {
  return (
    question.language || (question.collection === "sql" ? "sql" : "javascript")
  );
}
export function guideMarkdown(question, kind) {
  const s = question[kind];
  return (
    `# ${question.title}\n\n${questionBriefMarkdown(question, false)}\n\n## ${kind === "optimized" ? "Optimized" : "Typical"} solution · ${s.label}\n\n${s.idea}\n\n` +
    s.steps
      .map(
        (step, i) =>
          `### ${i + 1}. ${step.title}\n\n${step.body}` +
          (step.change ? `\n\n**What changes:** ${step.change}` : "") +
          (step.code
            ? `\n\n**Query after step ${i + 1} — complete snapshot:**\n\n\`\`\`${codeLanguage(question)}\n${step.code}\n\`\`\``
            : "") +
          (step.expected ? `\n\n**What to expect:**\n\n${step.expected}` : "") +
          (step.checkpoint ? `\n\n**Checkpoint:** ${step.checkpoint}` : "") +
          (step.pitfall ? `\n\n**Watch out:** ${step.pitfall}` : ""),
      )
      .join("\n\n") +
    `\n\n## Complete solution\n\n\`\`\`${codeLanguage(question)}\n${executableCode(question, kind)}\n\`\`\`\n\n## Performance notes\n\n${s.performance}\n\n${codeLanguage(question) === "sql" ? "Dialect: MySQL 8+. " : ""}These are authored study solutions, not official HackerRank editorials or judge-verified submissions.\n\n[Original challenge](${question.url})\n`
  );
}
export function executableCode(q, kind) {
  return (
    (q.id === "print-prime-numbers"
      ? "SET SESSION group_concat_max_len = 10000;\n\n"
      : "") + q[kind].code
  );
}
