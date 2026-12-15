import { questions as exercises } from "./data.js";

// These test concepts used by our authored solutions to the existing exercises.
// They are original MCQs, not additional HackerRank assessment questions.
export function buildExerciseConceptQuestions(M, ref) {
  const doc = (page, section) => ref(`MySQL 8.4 — ${section}`, `https://dev.mysql.com/doc/refman/8.4/en/${page}.html`, section);
  const cmp = doc("comparison-operators", "COALESCE and comparisons");
  const agg = doc("aggregate-functions", "COUNT, SUM, AVG, MIN, and GROUP_CONCAT");
  const flow = doc("flow-control-functions", "CASE expressions");
  const win = doc("window-functions-usage", "Window functions preserve individual rows");
  const ranks = doc("window-function-descriptions", "ROW_NUMBER and partitioning");
  const exists = doc("exists-and-not-exists-subqueries", "EXISTS and NOT EXISTS");
  const joins = doc("join", "Joins and unmatched rows");
  const select = doc("select", "Grouping, sorting, and HAVING");
  const str = doc("string-functions", "CHAR_LENGTH, REPEAT, RTRIM");
  const cte = doc("with", "Common table expressions and recursion");
  const dates = doc("date-and-time-functions", "DATE_SUB and DATEDIFF");
  const math = doc("mathematical-functions", "FLOOR, ROUND, and MOD");
  const sub = doc("subqueries", "Scalar and correlated subqueries");
  const union = doc("union", "UNION ALL preserves duplicate rows");
  function Q(id, exerciseId, title, topic, concept, excerpt, prompt, choices, correct, steps, refs, settings = {}) {
    const exercise = exercises.find(q => q.id === exerciseId);
    const approach = settings.approach || (exercise?.optimized.code.includes(excerpt) ? "optimized" : "typical");
    if (!exercise || !exercise[approach].code.includes(excerpt)) throw new Error(`Missing concept evidence: ${id}`);
    return M(`sql-concept-${id}`, "sql", title, topic, prompt, choices, correct,
      steps.map((step,index)=>`${index+1}. ${step}`).join("\n"), steps.at(-1), refs, {
        level:"Intermediate", difficulty:"Medium", minutes:3,
        priority:"Exercise focus", guideTopics:[topic, "Linked SQL exercise"],
        summary:`Practice ${topic} as used in ${exercise.title}.`,
        relatedExercises:[{id:exercise.id,title:exercise.title,url:exercise.url,approach,excerpt,concept}],
        ...settings,
      });
  }
  function O(id, exerciseId, title, topic, concept, excerpt, setup, query, answers, correct, reasons, steps, refs, rows) {
    return Q(id,exerciseId,title,topic,concept,excerpt,
      "Predict this small example of the concept used in the linked solution. Results use `|` between columns and `;` between rows.\n\n" +
      (setup ? "```sql\n" + setup + "\n```\n\n" : "") + "```sql\n" + query + "\n```",
      answers.map((answer,index)=>["`"+answer+"`",reasons[index]]),correct,steps,refs,
      {sqlCheck:{setup,query,expectedRows:rows,portable:true}});
  }
  const company="the-company", interviews="interviews", station="weather-observation-station-5", tree="binary-search-tree-1";
  const median="weather-observation-station-20", report="the-report", top="full-score", wands="harry-potter-and-wands";
  const challenge="challenges", board="contest-leaderboard", projects="sql-projects", placement="placements", pairs="symmetric-pairs";
  const days="15-days-of-learning-sql", triangle1="draw-the-triangle-1", triangle2="draw-the-triangle-2", primes="print-prime-numbers";
  return [
    Q("coalesce-purpose",company,"Why does New Companies use COALESCE?","COALESCE","COALESCE supplies a missing-value fallback","COALESCE(l.n,0)",
      "A company survives a LEFT JOIN but has no row in the lead-manager summary. What does `COALESCE(l.n, 0)` do?",
      [["Shows 0 when l.n is SQL NULL.","Correct. The join’s missing count receives a numeric fallback."],["Counts lead managers by itself.","The summary already computed the count; COALESCE selects a value."],["Removes companies without managers.","It changes an expression, not which company rows survive."],["Changes every manager count to 0.","A non-NULL count is retained."]],"a",
      ["The grouped summary has no row for this company.","LEFT JOIN preserves the company and fills missing summary columns with NULL.","COALESCE reads left to right and returns the first non-NULL value, here 0."],[cmp,joins]),

    O("coalesce-keeps-zero",company,"Does COALESCE replace zero?","COALESCE","Zero is a value, not NULL","COALESCE(l.n,0)","",
      "SELECT COALESCE(0, 9), COALESCE(NULL, 9);",["9 | 9","0 | 9","0 | NULL","NULL | 9"],"b",
      ["Zero does not trigger a NULL fallback.","Correct. The first input is retained unless it is NULL.","The second expression has a fallback.","The first expression has a real value."],
      ["Inspect the first argument of each expression.","Keep 0 in the first expression and skip NULL in the second.","COALESCE replaces missing values, not false-looking values such as zero."],[cmp],[[0,9]]),

    O("company-distinct",company,"Count people rather than duplicate records","COUNT DISTINCT","COUNT(DISTINCT) removes duplicate people","COUNT(DISTINCT lead_manager_code)",
      "CREATE TABLE Lead_Manager (lead_manager_code VARCHAR(10));\nINSERT INTO Lead_Manager VALUES ('L1'), ('L1'), ('L2');",
      "SELECT COUNT(*), COUNT(DISTINCT lead_manager_code) FROM Lead_Manager;",["3 | 3","2 | 2","3 | 2","2 | 3"],"c",
      ["The duplicate code is counted once by DISTINCT.","COUNT(*) still sees three rows.","Correct. Three records represent two distinct manager codes.","These meanings are reversed."],
      ["There are three stored records.","L1 appears twice but identifies one manager.","Use the identity column inside COUNT(DISTINCT ...) when duplicate records must not inflate the person count."],[agg],[[3,2]]),

    Q("count-vs-joined-summary",company,"Why can a joined count become NULL?","COALESCE","A missing summary row differs from a zero count","LEFT JOIN l ON l.company_code=c.company_code",
      "Why might the grouped-summary approach need COALESCE even though a scalar `SELECT COUNT(*) ...` returns 0 when nothing matches?",
      [["COUNT always returns NULL on empty input.","Ungrouped COUNT returns zero."],["A GROUP BY summary may have no row for that company; joining it yields NULL columns.","Correct. The NULL comes from an absent joined row, not a COUNT value."],["LEFT JOIN converts all zeroes to NULL.","Existing zero values are not rewritten by the join."],["COALESCE makes the join faster in every database.","Its purpose here is result meaning, not a universal performance guarantee."]],"b",
      ["A scalar COUNT without GROUP BY produces one summary result, including 0.","A grouped query produces only groups that exist in its input.","LEFT JOIN against a missing group creates NULL columns, which COALESCE can display as zero."],[agg,joins,cmp]),

    Q("coalesce-not-update",company,"Does a SELECT fallback change stored data?","COALESCE","SELECT computes an output value","COALESCE(e.n,0)",
      "After running a SELECT containing `COALESCE(e.n, 0)`, what happens to stored NULL values in the source tables?",
      [["They are permanently replaced with zero.","SELECT does not issue an UPDATE."],["They are deleted.","No DELETE is executed."],["They stay unchanged; the SELECT computes a fallback in its result.","Correct. Output transformation and stored-data modification are different operations."],["A new default constraint is installed.","A result expression does not alter table definitions."]],"c",
      ["Identify the statement being run: SELECT.","COALESCE computes a value for that output expression.","A fallback in query output does not repair or overwrite stored source values."],[select,cmp]),

    O("interviews-missing-sum",interviews,"Turn an absent statistics sum into zero","COALESCE","SUM of no matching rows is NULL","COALESCE((SELECT SUM(total_views)",
      "CREATE TABLE View_Stats (challenge_id INT, total_views INT);",
      "SELECT COALESCE((SELECT SUM(total_views) FROM View_Stats WHERE challenge_id = 9), 0);",["No rows","NULL","0","9"],"c",
      ["The outer SELECT still produces its expression row.","COALESCE supplies zero.","Correct. An empty SUM is converted to zero.","The challenge id is a filter, not a total."],
      ["The statistics query finds no rows for challenge 9.","SUM returns NULL for that empty input.","The outer COALESCE supplies 0 so the missing metric can participate in a numeric report."],[agg,cmp],[[0]]),

    Q("interviews-fanout",interviews,"Why summarize each statistics table first?","Preaggregation","Preaggregation avoids multiplying independent detail rows","LEFT JOIN s ON s.challenge_id=h.challenge_id",
      "A challenge has two submission-stat rows and three view-stat rows. How many combinations can a direct join of both details create for that challenge?",
      [["2","Each submission can pair with all three view rows."],["3","Each view can pair with both submission rows."],["5","Joining these independent details does not append their row counts."],["6","Correct. Two times three combinations can repeat each metric."]],"d",
      ["The relationship between the two detail tables is only their shared challenge.","Joining both raw details can form 2 × 3 pairs.","Group each table to one row per challenge before joining so SUM does not add repeated metrics."],[joins,agg]),

    Q("interviews-any-metric",interviews,"Keep a contest with any nonzero metric","HAVING","OR keeps rows when any metric qualifies","HAVING SUM(COALESCE(s.ts,0))<>0 OR SUM(COALESCE(s.ta,0))<>0",
      "A contest has zero submissions but seven views. Why does the guide combine its nonzero-metric tests with OR?",
      [["OR requires every metric to be nonzero.","That is the role of AND."],["Any one nonzero metric should keep the contest.","Correct. Seven views satisfy one of the alternative tests."],["OR removes all NULL handling needs.","The metric expressions still need their intended NULL semantics."],["OR adds the view count to the submission count.","Logical alternatives do not sum values."]],"b",
      ["Evaluate each grouped metric test separately.","The submission test is false, but the view test is true.","OR retains the contest; AND would incorrectly require all metrics to be nonzero."],[select,cmp]),

    O("sum-coalesce-empty",interviews,"Can COALESCE inside SUM create an empty total?","COALESCE","Input fallback and aggregate fallback differ","SUM(COALESCE(s.ts,0))",
      "CREATE TABLE metrics (value INT);",
      "SELECT SUM(COALESCE(value, 0)), COALESCE(SUM(value), 0) FROM metrics;",["0 | 0","NULL | 0","NULL | NULL","No rows"],"b",
      ["There are no input rows on which the inner COALESCE can run.","Correct. Only the outer fallback handles a completely empty SUM.","The second expression explicitly supplies zero.","An ungrouped aggregate still returns a row."],
      ["This fixture is completely empty, unlike a preserved parent row after a LEFT JOIN.","SUM(COALESCE(...)) has no values to add and returns NULL.","COALESCE(SUM(...),0) applies after aggregation and converts that empty total to zero. Neither form invents missing GROUP BY groups."],[agg,cmp],[[null,0]]),

    Q("station-tiebreak",station,"Break equal city-length ties","ORDER BY","A secondary sort makes LIMIT deterministic","ORDER BY CHAR_LENGTH(CITY), CITY",
      "Two shortest city names have the same character count. What does the extra `CITY` term in ORDER BY do before LIMIT 1?",
      [["Chooses the alphabetically earliest tied city under the database collation.","Correct. The second key decides among equal first-key values."],["Removes duplicate city names.","ORDER BY does not perform DISTINCT."],["Makes the city name longer.","Ordering does not change stored text."],["Changes the first sort to descending.","The first key remains ascending here."]],"a",
      ["Sort by character count first.","For tied lengths, compare city names using the active collation.","LIMIT 1 then selects the required tie winner rather than an arbitrary equal-length row."],[select,str]),

    Q("station-union-all",station,"Keep two logical answer rows","UNION ALL","UNION ALL preserves duplicate output rows","UNION ALL",
      "In a small study variation with one city, the shortest and longest answers are identical. Why does the combined guide use UNION ALL instead of UNION?",
      [["UNION ALL sorts the result automatically.","The explicit final ORDER BY supplies presentation order."],["UNION ALL keeps both logical answer rows even if their values match.","Correct. UNION could collapse identical result rows."],["UNION ALL averages the name lengths.","Set combination is not averaging."],["UNION rejects all text columns.","UNION supports compatible text columns."]],"b",
      ["The shortest selection and longest selection are separate required answers.","They can happen to have equal values in this variation.","UNION ALL preserves both rows; an explicit output-position key supplies their final order."],[union]),

    Q("tree-case-priority",tree,"Check Root before Inner","CASE","CASE uses the first true branch","CASE WHEN b.P IS NULL THEN 'Root'",
      "A root node also has children. Why is `P IS NULL` checked before the child-existence test in the CASE expression?",
      [["A CASE expression chooses the last true branch.","It chooses the first true branch."],["Root must take priority when both descriptions might match.","Correct. Otherwise a root with children could be called Inner."],["NULL parent values mean the node cannot have children.","Parentlessness and having children are separate relationships."],["SQL requires every CASE to start with IS NULL.","This order follows the classification rule, not a syntax requirement."]],"b",
      ["Ask whether the node has a parent and whether other nodes reference it.","A root can be parentless and still have children.","Put the higher-priority Root rule first because CASE stops at its first true condition."],[flow]),

    O("tree-exists-select-one",tree,"What does SELECT 1 mean inside EXISTS?","EXISTS","EXISTS asks whether a qualifying row exists","EXISTS (SELECT 1 FROM BST c WHERE c.P = b.N)",
      "CREATE TABLE BST (N INT, P INT);\nINSERT INTO BST VALUES (1, NULL), (2, 1), (3, 1);",
      "SELECT EXISTS (SELECT 1 FROM BST c WHERE c.P = 1);",["1","2","3","NULL"],"a",
      ["Correct. At least one child row qualifies.","EXISTS does not return the count of children.","It does not return a child identifier.","A matching row makes EXISTS true."],
      ["The WHERE clause finds rows whose parent is node 1.","EXISTS needs to know only whether the result has any row.","SELECT 1 is a conventional projection here; the boolean result is not a count or node value."],[exists],[[1]]),

    O("median-count-over",median,"Repeat a total without collapsing rows","Window aggregates","COUNT(*) OVER () gives a total on every row","COUNT(*) OVER () AS n",
      "CREATE TABLE sample (id INT);\nINSERT INTO sample VALUES (1), (2), (3);",
      "SELECT id, COUNT(*) OVER () AS n FROM sample ORDER BY id;",["1 | 1 ; 2 | 2 ; 3 | 3","1 | 3 ; 2 | 3 ; 3 | 3","3","1 | 1 ; 2 | 1 ; 3 | 1"],"b",
      ["That resembles a running count; this window has no ordering.","Correct. Each original row is retained with the overall count.","An ordinary ungrouped COUNT collapses rows; the window form does not.","The empty OVER clause uses all three rows."],
      ["OVER () defines one window containing all input rows.","COUNT computes 3 over that window.","A window function adds information to each row, allowing the median query to keep both positions and population size."],[win,agg],[[1,3],[2,3],[3,3]]),

    Q("median-row-number",median,"Give duplicate latitudes separate positions","ROW_NUMBER","ROW_NUMBER assigns a position to every row","ROW_NUMBER() OVER (ORDER BY LAT_N, ID)",
      "Why does the median guide use ROW_NUMBER with LAT_N and ID rather than a rank that gives equal latitudes the same position?",
      [["Every stored observation needs its own ordered position, including duplicates.","Correct. Repeated measurements still occupy separate positions."],["ROW_NUMBER removes repeated latitudes.","It numbers rows; it does not deduplicate them."],["The median always ignores repeated values.","Ordinary medians count repeated observations."],["ID is the latitude being averaged.","ID breaks ties; LAT_N supplies the measured values."]],"a",
      ["Keep all observations, including equal latitude values.","Number those rows consecutively and use ID to make tied ordering stable.","Select the central positions by row count; do not collapse repeated observations into one rank."],[ranks]),

    O("median-central-average",median,"Average the two middle observations","AVG and median","An even-size median uses two central rows","SELECT ROUND(AVG(LAT_N),4)",
      "CREATE TABLE ranked (LAT_N INT, rn INT);\nINSERT INTO ranked VALUES (3, 1), (7, 2), (11, 3), (20, 4);",
      "SELECT ROUND(AVG(LAT_N), 4) FROM ranked WHERE rn IN (2, 3);",["7","11","9","10.25"],"c",
      ["That is only the lower central observation.","That is only the upper central observation.","Correct. (7 + 11) / 2 is 9.","That averages the full input, not the central pair."],
      ["For four sorted observations, the middle positions are 2 and 3.","Keep values 7 and 11 before applying AVG.","The median is their average; ROUND changes the reported precision, not which rows are central."],[agg,math],[[9]]),

    O("report-between",report,"Include both grade-band endpoints","BETWEEN","BETWEEN includes both boundaries","s.Marks BETWEEN g.Min_Mark AND g.Max_Mark","",
      "SELECT 80 BETWEEN 80 AND 89, 89 BETWEEN 80 AND 89;",["0 | 0","1 | 0","0 | 1","1 | 1"],"d",
      ["Both endpoints are included.","The upper endpoint is included too.","The lower endpoint is included too.","Correct. BETWEEN is inclusive at each end."],
      ["Compare each mark against the lower bound with >=.","Compare it against the upper bound with <=.","Nonoverlapping grade bands should be designed with that inclusive behavior in mind."],[cmp],[[1,1]]),

    Q("report-case-hide",report,"Hide a name without removing the student","CASE","CASE transforms an output column","CASE WHEN g.Grade>=8 THEN s.Name ELSE NULL END",
      "Why does the optimized report use CASE in SELECT instead of putting `Grade >= 8` in WHERE?",
      [["CASE can hide low-grade names while retaining their report rows.","Correct. Only the displayed name changes."],["WHERE changes only the Name column.","WHERE removes rows that fail its condition."],["CASE permanently deletes source names.","This SELECT expression does not modify stored names."],["WHERE and CASE always produce identical reports.","Filtering a row differs from changing one value in it."]],"a",
      ["The report still needs low-grade students’ grade and marks.","A WHERE filter would discard those students entirely.","CASE replaces only the output name with NULL, preserving the required rows."],[flow,select]),

    O("top-distinct-attempts",top,"Do repeated perfect attempts count as different challenges?","COUNT DISTINCT","Deduplicate a hacker/challenge pair","SELECT DISTINCT s.hacker_id, s.challenge_id",
      "CREATE TABLE perfect (hacker_id INT, challenge_id INT);\nINSERT INTO perfect VALUES (1, 7), (1, 7), (1, 8);",
      "SELECT hacker_id, COUNT(DISTINCT challenge_id) FROM perfect GROUP BY hacker_id;",["1 | 3","1 | 2","1 | 1","No rows"],"b",
      ["Two attempts on challenge 7 represent one challenge.","Correct. The hacker perfected challenges 7 and 8.","There are two distinct challenges.","The group exists."],
      ["Identify what qualifies: distinct completed challenges, not attempts.","Collapse repeated challenge 7 for this hacker.","Count the remaining hacker/challenge identities before testing the threshold."],[agg],[[1,2]]),

    Q("top-having",top,"Filter the number of completed challenges","HAVING","HAVING evaluates after grouping","GROUP BY hacker_id HAVING COUNT(*)>1",
      "Why is `COUNT(*) > 1` placed in HAVING after the perfect-pair CTE has grouped by hacker?",
      [["HAVING filters a hacker’s completed group count.","Correct. The count exists at group level."],["WHERE and HAVING can always be swapped.","WHERE is evaluated before grouping and does not directly test this aggregate."],["HAVING sorts hackers by name.","ORDER BY controls sorting."],["HAVING creates the perfect-score pairs.","The earlier CTE establishes those qualifying pairs."]],"a",
      ["First identify unique perfect hacker/challenge pairs.","Then group those pairs by hacker and count them.","Use HAVING to keep only groups above the challenge-count threshold."],[select,agg]),

    Q("wands-window-min",wands,"Find the cheapest price while keeping each wand","MIN OVER","A window minimum keeps candidate identities","MIN(w.coins_needed) OVER (PARTITION BY p.age,w.power)",
      "Why compute `MIN(coins_needed) OVER (PARTITION BY age, power)` rather than selecting only age, power, and MIN with GROUP BY?",
      [["The window minimum annotates each wand row so its id can still be filtered and returned.","Correct. Grouping only those fields collapses individual wand rows."],["MIN OVER automatically deletes expensive rows.","A later filter performs that step."],["The window function changes each wand’s stored price.","It adds a calculated result value."],["GROUP BY is forbidden whenever ids exist.","Grouping is valid, but its result grain differs."]],"a",
      ["The answer needs individual wand ids.","A window minimum attaches the cheapest group price to every candidate row.","Filter each candidate against that minimum while keeping its original columns."],[win,agg]),

    O("wands-retain-ties",wands,"Keep every tied cheapest wand","MIN OVER","Equality to a group minimum preserves ties","WHERE coins_needed=cheapest",
      "CREATE TABLE priced (id INT, coins_needed INT, cheapest INT);\nINSERT INTO priced VALUES (4, 5, 5), (8, 5, 5), (9, 7, 5);",
      "SELECT id FROM priced WHERE coins_needed = cheapest ORDER BY id;",["4","8","4 ; 8","4 ; 8 ; 9"],"c",
      ["The equal-cost wand with id 8 also qualifies.","The equal-cost wand with id 4 also qualifies.","Correct. Both cheapest rows pass the equality check.","The price 7 is above the minimum."],
      ["Compare each candidate’s price with its group minimum.","Both price-5 wands match.","A row-number-one filter could discard a legitimate tied minimum; equality to MIN preserves all required ties."],[agg,win],[[4],[8]]),

    O("challenge-frequency",challenge,"Count how often a challenge total occurs","Window aggregates","Partition by the count value to find equal totals","COUNT(*) OVER (PARTITION BY n) AS frequency",
      "CREATE TABLE counts (hacker_id INT, n INT);\nINSERT INTO counts VALUES (1, 5), (2, 5), (3, 3);",
      "SELECT hacker_id, COUNT(*) OVER (PARTITION BY n) AS frequency FROM counts ORDER BY hacker_id;",["1 | 5 ; 2 | 5 ; 3 | 3","1 | 2 ; 2 | 2 ; 3 | 1","1 | 1 ; 2 | 1 ; 3 | 1","1 | 3 ; 2 | 3 ; 3 | 3"],"b",
      ["frequency counts hackers sharing n, not challenges.","Correct. Two hackers share 5; one has 3.","Partitioning by n groups equal totals together.","There are multiple partitions here."],
      ["Each row already contains one hacker’s challenge count n.","PARTITION BY n gathers hackers with the same count.","COUNT OVER tells whether that count is unique without collapsing the hacker rows."],[win,agg],[[1,2],[2,2],[3,1]]),

    Q("challenge-max-exception",challenge,"Keep ties at the highest challenge count","MAX OVER","An OR rule preserves the maximum-count exception","WHERE c.n=c.max_n OR c.frequency=1",
      "Counts are 7, 7, 4, 3, 3. Which count values qualify under the guide’s `n = max_n OR frequency = 1` rule?",
      [["Only 4","Ties at the maximum are explicitly allowed."],["Both 7 rows and the 4 row","Correct. Maximum ties survive, and 4 is unique."],["All five rows","The repeated lower count 3 is excluded."],["Only one 7 row","The rule does not select a single maximum winner."]],"b",
      ["Find the overall maximum, 7.","Keep every row with that maximum, regardless of its frequency.","For lower counts, keep only those occurring once; this retains 4 and excludes both 3s."],[cmp,win]),

    O("board-best-first",board,"Take each challenge’s best score before summing","Two-stage aggregation","MAX per challenge prevents repeated-attempt inflation","GROUP BY hacker_id, challenge_id",
      "CREATE TABLE attempts (hacker_id INT, challenge_id INT, score INT);\nINSERT INTO attempts VALUES (1, 10, 20), (1, 10, 50), (1, 11, 30);",
      "WITH best AS (SELECT challenge_id, MAX(score) AS score FROM attempts WHERE hacker_id = 1 GROUP BY challenge_id) SELECT SUM(score) FROM best;",["100","80","50","30"],"b",
      ["That adds every attempt.","Correct. Best scores 50 and 30 total 80.","There is also a second challenge to include.","There is also challenge 10’s best score."],
      ["Group attempts by the intended score unit: one hacker and one challenge.","Keep the maximum attempt for each challenge.","Sum those maxima, rather than summing attempts or taking one maximum across all challenges."],[agg],[[80]]),

    Q("board-order-ties",board,"Order equal leaderboard totals","ORDER BY","A unique secondary key resolves score ties","ORDER BY t.total_score DESC, h.hacker_id",
      "Two hackers have the same total score. What decides their order in the guide’s final ORDER BY?",
      [["The larger hacker_id comes first.","The second key has the default ascending direction."],["The smaller hacker_id comes first.","Correct. DESC applies to total_score; hacker_id is ascending."],["The longer hacker name comes first.","Name is not an ordering key."],["Equal totals are removed.","Sorting does not remove tied result rows."]],"b",
      ["Read each ordering expression separately.","Sort total scores descending.","For equal totals, sort hacker ids ascending; a DESC keyword does not automatically apply to later keys."],[select]),

    Q("project-not-exists",projects,"Identify a project start with NOT EXISTS","NOT EXISTS","A missing predecessor marks an interval start","WHERE NOT EXISTS (SELECT 1 FROM Projects x WHERE x.End_Date=p.Start_Date)",
      "What does this NOT EXISTS condition establish about a task’s Start_Date?",
      [["No other task ends exactly when this task begins.","Correct. There is no adjacent predecessor in the chain."],["The task has no End_Date.","The test searches other rows; it does not inspect this task’s end for NULL."],["The task is the earliest task in the entire table.","Each separate project can have its own start."],["All tasks must last more than one day.","The linked exercise uses one-day tasks; this is a relationship test."]],"a",
      ["For the current task, search for any task ending at its start.","EXISTS would mean an immediate predecessor was found.","NOT EXISTS therefore identifies a chain start without relying on a nullable NOT IN list."],[exists],{approach:"typical"}),

    Q("project-island-key",projects,"Why subtract row numbers from consecutive dates?","Gaps and islands","DATE_SUB creates a shared key across consecutive dates","DATE_SUB(Start_Date, INTERVAL rn DAY)",
      "After sorting one task per day, the guide subtracts each row number in days from Start_Date. Why do consecutive tasks receive the same island key?",
      [["Each date advances one day while the row number also advances one.","Correct. The two advances cancel in the subtraction."],["DATE_SUB removes duplicates automatically.","It calculates dates; it does not deduplicate rows."],["Every date in the table becomes the same date even across gaps.","A date gap changes the difference and starts a new key."],["ROW_NUMBER resets at every missing date by itself.","The supplied window has only ORDER BY; it does not detect gaps automatically."]],"a",
      ["Track the date and row number side by side.","Across consecutive days both increase by one, so date minus row-number days stays constant.","A date jump without the same row-number jump changes the key; grouping that key merges each continuous interval."],[dates,ranks]),

    Q("project-datediff",projects,"Read DATEDIFF in the right direction","Date functions","DATEDIFF subtracts its second date from its first","DATEDIFF(MAX(End_Date),MIN(Start_Date))",
      "What is `DATEDIFF('2026-04-05', '2026-04-02')` in MySQL, and why does the project guide pass end before start?",
      [["-3; DATEDIFF always subtracts the first argument.","The subtraction direction is reversed here."],["3; end minus start gives the interval’s day difference.","Correct. The first date is three days after the second."],["4; both endpoints are always included as extra days.","DATEDIFF is a date difference, not an inclusive row count."],["72; the result is in hours.","DATEDIFF returns a difference in days."]],"b",
      ["Name the arguments explicitly: first date minus second date.","April 5 minus April 2 is three days.","The project guide orders by end-minus-start duration; add one only when a separate inclusive-day requirement calls for it."],[dates]),

    Q("placement-aliases",placement,"Join the salary table in two different roles","Table aliases","Aliases identify own and friend salary separately","JOIN Packages own ON own.ID=s.ID\nJOIN Packages friend ON friend.ID=f.Friend_ID",
      "Why does the optimized Placements solution join Packages twice as own and friend?",
      [["The two aliases create permanent copies of Packages.","Aliases label query references, not stored tables."],["Each student needs their own salary and their friend’s salary in separate roles.","Correct. The two joins use different identifiers."],["The second join automatically doubles every salary.","Joining does not multiply the stored numeric value."],["MySQL forbids comparing two columns from one table.","This is a relationship/role requirement, not a general restriction."]],"b",
      ["The student row supplies the student id; Friends supplies the friend id.","Join one Packages reference for each identity.","Use role-based aliases so friend.Salary > own.Salary compares the intended offers."],[joins]),

    Q("placement-scalar",placement,"Know the assumption behind a salary subquery","Scalar subqueries","A scalar subquery must produce at most one row","(SELECT Salary FROM Packages p WHERE p.ID=s.ID)",
      "The typical guide reads a salary with a scalar subquery. If its matching id unexpectedly has two salary rows, what happens in MySQL?",
      [["It silently takes the first salary.","A multirow result is invalid in this scalar position."],["It silently sums both salaries.","No SUM was requested."],["It raises a subquery-returns-more-than-one-row error.","Correct. One output value was required."],["It automatically duplicates the student into two output rows.","That resembles a join’s behavior, not this scalar expression."]],"c",
      ["A SELECT-list scalar subquery is expected to supply one value.","Zero matches yield NULL; multiple matches cannot supply one unambiguous scalar.","Validate uniqueness assumptions or use an explicit aggregation when multiple rows are legitimate."],[sub],{approach:"typical"}),

    Q("pairs-reverse",pairs,"Join a pair to its reverse","Self joins","Swap both coordinates when matching the reverse","a.X=b.Y AND a.Y=b.X",
      "Which row is the reverse partner of (2, 9) under the guide’s self-join condition?",
      [["(2, 9)","For unequal coordinates, the reverse must swap them."],["(9, 2)","Correct. Each coordinate equals the other row’s opposite coordinate."],["(2, 2)","Both equalities must hold, not only one."],["(9, 9)","Both equalities must hold, not only one."]],"b",
      ["Match a.X with b.Y.","Also match a.Y with b.X.","A self join compares different roles in the same table; the two swapped equalities identify the reverse relationship."],[joins]),

    Q("pairs-diagonal",pairs,"Require two copies of a diagonal pair","Duplicates and self joins","A row must not prove its own diagonal partner","a.X=a.Y AND a.n>1",
      "Why does a pair (6, 6) require a count greater than one in the grouped guide?",
      [["Any pair with equal coordinates is forbidden.","It is allowed when two occurrences supply the pair relationship."],["A single row would otherwise join to itself and look like its own partner.","Correct. The count distinguishes two occurrences from one self-match."],["COUNT changes 6 into a prime number.","The count measures occurrences, not arithmetic properties."],["Every pair needs six copies.","The threshold is two occurrences, independent of coordinate value."]],"b",
      ["The reversed coordinates of (6,6) are still (6,6).", "A self join alone can match a single row to itself.","For the diagonal case, require at least two occurrences so one row is not treated as both members."],[joins,agg]),

    Q("days-daily-grain",days,"Collapse submissions to one hacker per day","GROUP BY","Daily aggregation makes row numbers count active days","GROUP BY submission_date,hacker_id",
      "Why does the streak guide group submissions by submission_date and hacker_id before numbering active days?",
      [["Multiple submissions on one day should still count as one active day.","Correct. The daily CTE also records that day’s submission count."],["It removes hackers who submit more than once.","Their submissions are aggregated, not disqualified."],["It forces every hacker to submit on missing dates.","Grouping cannot create missing activity."],["It changes the contest’s starting date.","The date filter and calendar comparison determine that."]],"a",
      ["Raw data can contain many submissions for the same hacker/day.","Group that pair so each active date appears once per hacker.","Then ROW_NUMBER counts distinct active days, while n retains the submission frequency used to choose the daily winner."],[select,agg]),

    Q("days-streak-gap",days,"Detect a break in an all-days streak","ROW_NUMBER","Compare active-day position with contest-day position","active_day=DATEDIFF(submission_date,'2016-03-01')+1",
      "A hacker submits on contest days 1 and 3, but not day 2. On day 3, active_day is 2 and the calendar-day number is 3. Does the equality in the guide count this hacker as continuously active?",
      [["Yes, because there is a submission today.","Submitting today does not repair an earlier missed day."],["Yes, because ROW_NUMBER skips missing calendar dates.","ROW_NUMBER numbers present daily rows consecutively."],["No, because active_day 2 differs from contest-day number 3.","Correct. The mismatch exposes a missing earlier active day."],["No hacker can qualify after day 1.","A hacker submitting every day has matching positions."]],"c",
      ["Count only the hacker’s active daily rows: there have been two.","Compare with the three contest days elapsed since the fixed start.","Equality works after daily deduplication and the contest date filter; a missed earlier day makes active_day lag behind the calendar."],[ranks,dates]),

    Q("days-winner-ties",days,"Break daily submission-count ties","ROW_NUMBER","Partition by date and order count descending, id ascending","ROW_NUMBER() OVER (PARTITION BY submission_date ORDER BY n DESC,hacker_id)",
      "On one contest day, hackers 12 and 5 each have four submissions. Who receives daily_rank 1 in the guide?",
      [["12, because larger ids come first.","Only n is descending; hacker_id is ascending."],["5, because the smaller id breaks the submission-count tie.","Correct. The ordering names the intended tie rule."],["Both, because ROW_NUMBER gives equal ranks to ties.","ROW_NUMBER assigns distinct positions."],["Neither, because equal submission counts are excluded.","No such exclusion is applied."]],"b",
      ["PARTITION BY submission_date treats this day separately.","Both hackers tie on descending n.","The ascending hacker_id key selects 5 for position 1; the final winner expression can pick that row."],[ranks]),

    Q("triangle-repeat-rtrim",triangle1,"Build star text and remove its trailing space","String functions","REPEAT builds the row; RTRIM cleans its right edge","RTRIM(REPEAT('* ',n))",
      "What text does `RTRIM(REPEAT('* ', 3))` produce in MySQL?",
      [["***","The spaces between repeated chunks remain."],["* * *","Correct. Repeat produces three star-space chunks; RTRIM removes trailing spaces."],["* * * followed by one space","RTRIM removes that final boundary space."],["Three separate result rows","String repetition returns one value, not multiple SQL rows."]],"b",
      ["REPEAT duplicates the entire '* ' chunk three times.","The intermediate string has a space after the last star.","RTRIM removes spaces at the right edge while retaining separators between stars."],[str]),

    Q("triangle-descending",triangle1,"Separate generated numbers from output order","ORDER BY","ORDER BY controls presentation order","ORDER BY n DESC",
      "A recursive CTE generates 1 through 20. Why does the descending triangle still start with 20 stars?",
      [["The CTE must physically generate 20 before 1.","Generation order need not match presentation order."],["ORDER BY n DESC sorts the final rows from 20 down to 1.","Correct. The row pattern uses each sorted n."],["RTRIM reverses the rows.","RTRIM acts on text within each row."],["REPEAT always returns the longest string first.","REPEAT does not order a result set."]],"b",
      ["The CTE defines which n values exist.","The string expression defines the text for each n.","The final ORDER BY defines the row sequence; generation, transformation, and presentation are separate decisions."],[select,cte]),

    O("triangle-recursion-stop",triangle2,"Understand the recursive anchor and stopping test","Recursive CTEs","The condition checks the current row before emitting the next","SELECT n+1 FROM numbers WHERE n<20","",
      "WITH RECURSIVE numbers(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM numbers WHERE n<3) SELECT n FROM numbers ORDER BY n;",["1 ; 2","1 ; 2 ; 3","0 ; 1 ; 2 ; 3","1 ; 2 ; 3 ; 4"],"b",
      ["Current n=2 satisfies n<3, so it emits 3.","Correct. The anchor supplies 1 and recursion emits 2 then 3.","The anchor starts at 1, not 0.","Current n=3 fails the condition, so 4 is not emitted."],
      ["The nonrecursive anchor creates n=1.","Each row satisfying n<3 emits n+1.","The generated 3 is included; it simply produces no successor. Check whether the predicate applies before or after the increment."],[cte],[[1],[2],[3]]),

    Q("triangle-ascending",triangle2,"Grow the triangle without changing its numbers","ORDER BY","Ascending order makes repeated patterns grow","ORDER BY n ASC",
      "Which single presentation change turns the descending triangle’s 20-to-1 rows into a growing 1-to-20 triangle using the same generated numbers?",
      [["Change final ORDER BY n DESC to ORDER BY n ASC.","Correct. The generated values and string expression can stay the same."],["Change REPEAT('* ', n) to REPEAT(n, '* ').","That reverses argument roles and is not the desired repetition."],["Remove the recursive anchor.","The recursion needs its starting row."],["Change UNION ALL to an UPDATE.","Updating data is unrelated to presenting these generated rows."]],"a",
      ["Keep the same sequence values 1 through 20.","Keep the pattern expression that repeats '* ' n times.","Sort those rows ascending to make the displayed star count increase."],[select,str]),

    Q("prime-mod-sqrt",primes,"Test divisibility only through the square root","MOD and divisors","A composite number has a small factor","d*d<=p.n AND MOD(p.n,d)=0",
      "For candidate n=49, which divisor proves it is composite, and why must the guide use d*d <= n instead of d*d < n?",
      [["7; including equality detects a perfect square’s square-root divisor.","Correct. 7×7 equals 49, and MOD(49,7) is zero."],["1; every number divisible by 1 is composite.","The divisor search starts at 2 because 1 divides primes too."],["49; every divisor up to n must be tried.","A factor no larger than the square root is sufficient."],["None; squares are always prime.","49 has the nontrivial factor 7."]],"a",
      ["MOD(n,d)=0 means d divides n without a remainder.","A composite number has at least one nontrivial divisor no larger than its square root.","Include the equality boundary so perfect squares such as 49 are rejected by NOT EXISTS."],[math,exists]),

    Q("prime-group-concat",primes,"Serialize ordered primes with a separator","GROUP_CONCAT","GROUP_CONCAT combines rows into one ordered string","GROUP_CONCAT(n ORDER BY n SEPARATOR '&')",
      "If the surviving prime rows are 2, 3, and 5, what does the guide’s GROUP_CONCAT expression produce?",
      [["Three separate rows: 2, then 3, then 5","GROUP_CONCAT aggregates those values into a string."],["The text 2&3&5","Correct. Its internal ORDER BY sorts values and SEPARATOR chooses &."],["The number 10","That would be a sum."],["The text 5&3&2 because SELECT rows are always reversed","The expression explicitly orders n ascending."]],"b",
      ["Filter the candidates to prime rows first.","GROUP_CONCAT orders their values inside the aggregate and joins them with &.","For longer output, size group_concat_max_len deliberately to avoid truncation; an outer ORDER BY alone does not specify concatenation order."],[agg]),
  ];
}
