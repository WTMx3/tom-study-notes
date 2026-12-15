// Walkthrough snapshots are complete queries, not disconnected clause fragments.
// The accepted end state is kept in data.js; teaching stages may intentionally
// return intermediate data so readers can inspect the shape before adding rules.
const step = (
  title,
  body,
  code,
  expected,
  checkpoint,
  change,
  pitfall = "",
) => ({
  title,
  body,
  code,
  expected,
  checkpoint,
  change,
  pitfall,
});
const stage = step;
const query = (ctes, select, recursive = false) =>
  `WITH${recursive ? " RECURSIVE" : ""} ${ctes.join(",\n")}\n${select}`;

const models = {
  "weather-observation-station-5": [
    "Two ranked selections",
    "Think of this as **two independent top-one searches** over city names. Each search has a primary key (length) and a secondary key (the name). The second key resolves ties; it is part of correctness, not presentation.",
    "A name is a string; its character count is a numeric expression. Do not confuse sorting the names alphabetically with sorting their lengths.",
  ],
  "binary-search-tree-1": [
    "Classify one node at a time",
    "The result must keep **one row per input node**. A node’s parent tells you whether it is a root; other rows pointing to that node tell you whether it has children. These are two different directions through the same table.",
    "A root can also have children. Test the root condition before the child condition, or it will be mislabeled Inner.",
  ],
  "the-company": [
    "Count independent populations",
    "The output grain is **one company**. Every personnel level is an independent population to count. Joining all raw personnel tables together multiplies combinations; it does not create more people.",
    "Identifiers identify people. Repeated records and repeated reporting-chain values must not increase headcounts.",
  ],
  "weather-observation-station-20": [
    "Turn a position into a value",
    "A median is an **order statistic**: first determine the central position or positions, then read the values in those positions. Sorting alone does not calculate a median.",
    "An odd population has one middle position. An even population has two. Use a formula that handles both before rounding.",
  ],
  "the-report": [
    "Map, mask, then order",
    "Keep **one row per student**. First map marks to the supplied grade bands. Then decide which name is visible. Finally apply a different secondary sort rule above and below grade 8.",
    "Hiding a name is a projection rule. Filtering the student out would remove a required report row.",
  ],
  "full-score": [
    "Identify successful completions",
    "The important intermediate grain is **one hacker–challenge completion**. An attempt is evidence of completion, but two perfect attempts on the same challenge are still only one completed challenge.",
    "The challenge’s creator and the person submitting a solution both have a hacker_id. The leaderboard concerns the submitter.",
  ],
  "harry-potter-and-wands": [
    "Find a minimum inside each group",
    "Compare prices only among **eligible wands of the same age and power**. After finding a group’s cheapest price, retain the original wand rows that have that price so the output still has an id.",
    "A global MIN chooses only one inventory price. Grouping by id makes every wand its own group. Neither expresses this task.",
  ],
  challenges: [
    "Classify a count of counts",
    "There are **two aggregation levels**. First count challenges per author. Then count how many authors share each of those counts. The exception for the overall maximum is applied after both facts are known.",
    "A shared count is not always excluded. Shared maxima survive; only shared counts below the maximum are removed.",
  ],
  "contest-leaderboard": [
    "Aggregate at two grains",
    "Move from **attempts → best score per hacker–challenge → total per hacker**. Each arrow discards information you no longer need. Summing at the wrong grain is the central failure mode.",
    "SUM(DISTINCT score) removes equal score values, not duplicate attempts. Equal scores on different challenges must both contribute.",
  ],
  "sql-projects": [
    "Find contiguous islands",
    "A project is a **run of consecutive one-day tasks**. Return the outside boundaries of each run. A missing day starts a new island, even if all of its tasks belong to the same table.",
    "End_Date is the boundary after the last task. A task from January 1 to January 2 lasts one day, not two.",
  ],
  placements: [
    "Use one table in two roles",
    "Build **one comparison row per student** containing their own salary and their best friend’s salary. Both values come from Packages, but the lookup keys are different.",
    "The output person is the student. The person whose salary determines output order is the friend.",
  ],
  "symmetric-pairs": [
    "Pair coordinates, not just rows",
    "A non-diagonal pair needs its reversed coordinates elsewhere in the table. A diagonal pair such as (4,4) needs **two source occurrences**; a row is not allowed to be its own second occurrence.",
    "Deduplicating too early without retaining an occurrence count destroys the information needed to validate diagonal pairs.",
  ],
  interviews: [
    "Align fact-table grains",
    "The output grain is **one contest**, reached through college and challenge relationships. View statistics and submission statistics are independent fact sources. Reduce or summarize them separately before combining their metrics.",
    "Two submission rows joined to three view rows produce six rows. SUM after that join repeats every submission three times and every view twice.",
  ],
  "15-days-of-learning-sql": [
    "Keep attendance and winning separate",
    "For each date answer **two independent questions**: who has attended every contest day so far, and who submitted most on this date? A participant can lose the attendance streak and still win a later day.",
    "Multiple submissions on one date count many times for the daily winner, but only once for attendance.",
  ],
  "draw-the-triangle-1": [
    "Generate a relation before formatting",
    "Represent every output line as an integer: **20, 19, …, 1**. Once that integer relation is correct, convert each integer to a repeated-star string.",
    "SQL result order is not guaranteed by the order of UNION branches or recursive production. Specify ORDER BY.",
  ],
  "draw-the-triangle-2": [
    "Generate a relation before formatting",
    "Represent every output line as an integer: **1, 2, …, 20**. Generate the counts first, then convert each count to one line of stars.",
    "The five-row illustration is only an example. The actual output needs twenty rows.",
  ],
  "print-prime-numbers": [
    "Generate, test, then serialize",
    "Treat primality as an **absence-of-divisors test**. Generate candidate numbers, remove candidates with a proper divisor, and only then join the surviving values into the requested string.",
    "One is not prime. Two must survive the divisor test. Test these boundaries before trusting the long output.",
  ],
};

const plans = {};
plans["weather-observation-station-5"] = (kind) =>
  kind === "typical"
    ? [
        stage(
          "Inspect the names before computing anything",
          "Select only CITY. This establishes the row set used by both searches and keeps unrelated geographic fields out of the reasoning. At this point every source city should still be present.",
          "SELECT CITY\nFROM STATION;",
          "On the teaching example the rows are Birch, Ash, Elm, and Sequoia. Their input order does not determine the answer.",
          "Can you identify which two names tie for the shortest length without looking at SQL?",
          "Start with the source column.",
        ),
        stage(
          "Make the length an explicit value",
          "Add CHAR_LENGTH(CITY) to the projection. An expression in SELECT computes a value for each row; it does not group or remove rows. Give it an alias so the next ordering clause reads like the requirement.",
          "SELECT CITY, CHAR_LENGTH(CITY) AS name_length\nFROM STATION;",
          "Birch has length 5; Ash and Elm have length 3; Sequoia has length 7.",
          "The row count must be unchanged. Only a second column has been added.",
          "Add the derived character-count column.",
          "LENGTH may count bytes in MySQL. CHAR_LENGTH expresses the requested character count.",
        ),
        stage(
          "Order the shortest candidates, including ties",
          "Add two sort keys. The database compares name_length first. Only when that value is equal does it compare CITY. This is lexicographic ordering over a pair of values.",
          "SELECT CITY, CHAR_LENGTH(CITY) AS name_length\nFROM STATION\nORDER BY name_length ASC, CITY ASC;",
          "Ash precedes Elm even though both have length 3. Birch and Sequoia follow them.",
          "Would swapping the input order of Ash and Elm change the first row? It must not.",
          "Add length ordering and an alphabetical tie-break.",
        ),
        stage(
          "Keep just the shortest winner",
          "Apply LIMIT 1 after sorting. The sort expresses which row is best; LIMIT expresses how many winners to return. Without the alphabetical key, a top-one result could choose either tied city.",
          "SELECT CITY, CHAR_LENGTH(CITY) AS name_length\nFROM STATION\nORDER BY name_length ASC, CITY ASC\nLIMIT 1;",
          "One row remains: Ash, 3.",
          "The first statement should return exactly two columns and one row.",
          "Add LIMIT 1 after the complete ordering.",
        ),
        stage(
          "Build the longest search from the working shortest search",
          "Copy the whole query and change only the direction of the length key. CITY remains ascending because the alphabetical tie rule has not changed. This is an intentional change to one decision, rather than a fresh unexplained query.",
          "SELECT CITY, CHAR_LENGTH(CITY) AS name_length\nFROM STATION\nORDER BY name_length DESC, CITY ASC\nLIMIT 1;",
          "The teaching example now returns Sequoia, 7. If two names were equally long, the earlier alphabetical name would win.",
          "Check that DESC applies to length alone, not to CITY.",
          "Replace ASC with DESC on the primary sort key.",
        ),
      ]
    : [
        stage(
          "Measure the two length boundaries",
          "Instead of ordering all names twice, reduce their lengths to one summary row. MIN and MAX act on the numeric character counts, not on the strings themselves.",
          "SELECT MIN(CHAR_LENGTH(CITY)) AS lo,\n       MAX(CHAR_LENGTH(CITY)) AS hi\nFROM STATION;",
          "The teaching data produces lo = 3 and hi = 7.",
          "MIN(CITY) would mean alphabetically first city. Why is that different from the shortest city?",
          "Replace sorting with boundary aggregation.",
        ),
        stage(
          "Attach the boundaries to every city",
          "Name the summary bounds and CROSS JOIN it to STATION. Because bounds contains exactly one row, this does not multiply the city population. It makes both boundaries available for conditional expressions.",
          query(
            [
              "bounds AS (\n  SELECT MIN(CHAR_LENGTH(CITY)) AS lo,\n         MAX(CHAR_LENGTH(CITY)) AS hi FROM STATION\n)",
            ],
            "SELECT CITY, CHAR_LENGTH(CITY) AS len, b.lo, b.hi\nFROM STATION CROSS JOIN bounds b;",
          ),
          "Each city has its own length plus the same lo and hi values.",
          "Count the resulting rows: it should still equal the number of city rows.",
          "Keep the aggregate as a CTE and join its single row.",
        ),
        stage(
          "Mark the shortest and longest candidates separately",
          "Each CASE returns a city name only when its length matches the relevant boundary. All other rows become NULL in that candidate column. The two candidate columns are independent.",
          query(
            [
              "bounds AS (\n  SELECT MIN(CHAR_LENGTH(CITY)) AS lo,\n         MAX(CHAR_LENGTH(CITY)) AS hi FROM STATION\n)",
            ],
            "SELECT CASE WHEN CHAR_LENGTH(CITY)=b.lo THEN CITY END AS short_candidate,\n       CASE WHEN CHAR_LENGTH(CITY)=b.hi THEN CITY END AS long_candidate\nFROM STATION CROSS JOIN bounds b;",
          ),
          "Ash and Elm appear in short_candidate; Sequoia appears in long_candidate. Other candidate cells are NULL.",
          "A city can populate both columns when all names have the same length. That is valid.",
          "Replace the display columns with conditional candidates.",
        ),
        stage(
          "Resolve the alphabetical ties with conditional MIN",
          "MIN ignores NULLs. Applied to a string column, it selects the alphabetically earliest matching name under the database collation. The outer aggregation therefore reduces both candidate lists to one row.",
          query(
            [
              "bounds AS (\n  SELECT MIN(CHAR_LENGTH(CITY)) AS lo,\n         MAX(CHAR_LENGTH(CITY)) AS hi FROM STATION\n)",
            ],
            "SELECT MIN(CASE WHEN CHAR_LENGTH(CITY)=b.lo THEN CITY END) AS shortest,\n       MIN(CASE WHEN CHAR_LENGTH(CITY)=b.hi THEN CITY END) AS longest\nFROM STATION CROSS JOIN bounds b;",
          ),
          "One row contains shortest = Ash and longest = Sequoia.",
          "Why does numeric MIN choose lengths in the first stage while string MIN chooses a name in this stage?",
          "Aggregate each candidate column to its alphabetical winner.",
        ),
        stage(
          "Convert the two winner columns into two result rows",
          "Move the winner calculation into picked, then use UNION ALL to turn the wide summary into a vertical answer. A private position column makes the final order explicit. It is omitted from the final projection.",
          null,
          "The answer must keep two rows even when the same city wins both categories. The completed query in the final step supplies this reshape.",
          "UNION removes duplicate rows. Why would that be wrong for a one-city station table?",
          "Reshape the summary; preserve duplicates with UNION ALL.",
        ),
      ];

plans["binary-search-tree-1"] = (kind) =>
  kind === "typical"
    ? [
        stage(
          "Read the relationship in the correct direction",
          "Start with each node and its parent. The current row answers “who is my parent?” To discover children later, look for other rows whose P equals this row’s N.",
          "SELECT N, P FROM BST ORDER BY N;",
          "In the teaching tree, node 2 has a NULL parent while nodes 1 and 3 reference 2.",
          "Point to the column used to identify a root. It is P, not N.",
          "Expose the two sides of the relationship.",
        ),
        stage(
          "Separate the root from the remaining nodes",
          "Introduce CASE with the condition that can be answered directly from the row. Use a temporary Pending label for all other nodes; we have not yet distinguished leaves from inner nodes.",
          "SELECT N,\n  CASE WHEN P IS NULL THEN 'Root' ELSE 'Pending' END AS node_type\nFROM BST ORDER BY N;",
          "Node 2 is Root. Nodes 1 and 3 are still Pending.",
          "Use IS NULL rather than = NULL: SQL comparisons with NULL do not yield true.",
          "Add the root branch before classifying other nodes.",
        ),
        stage(
          "Test whether another row references the current node",
          "Add a correlated EXISTS expression as an inspectable column. b is the outer node; c ranges over potential children. The subquery asks only whether at least one matching child exists.",
          "SELECT b.N, b.P,\n  EXISTS (SELECT 1 FROM BST c WHERE c.P=b.N) AS has_child\nFROM BST b ORDER BY b.N;",
          "The root has has_child = 1; its two leaves have 0. Larger trees can have non-root nodes with 1.",
          "The correlation is c.P = b.N. Reversing the roles would ask about the parent instead of children.",
          "Add an existence probe for child rows.",
        ),
        stage(
          "Turn the existence test into the remaining CASE branches",
          "After ruling out Root, has-child means Inner. If neither branch matches, the node is Leaf. EXISTS can stop after the first match, so there is no need to count all children.",
          "SELECT b.N,\n  CASE WHEN b.P IS NULL THEN 'Root'\n       WHEN EXISTS (SELECT 1 FROM BST c WHERE c.P=b.N) THEN 'Inner'\n       ELSE 'Leaf' END AS node_type\nFROM BST b;",
          "Every node now has exactly one final label. The result is not yet explicitly sorted in this version.",
          "Run the mental test of a one-node tree: the result must be Root, not Leaf.",
          "Replace Pending with Inner and Leaf using the child probe.",
        ),
      ]
    : [
        stage(
          "Build the set of values that are used as parents",
          "Read P rather than N. Every non-NULL value appearing in P identifies a node with at least one child. Repeated occurrences do not matter for membership.",
          "SELECT P FROM BST WHERE P IS NOT NULL;",
          "If a parent has two children, its value appears twice at this stage.",
          "This is a membership set, not a list of output nodes.",
          "Derive child-bearing node values from the parent column.",
        ),
        stage(
          "Deduplicate the membership set",
          "Use DISTINCT before joining. Otherwise a parent with multiple children would produce multiple copies of its output node.",
          "SELECT DISTINCT P FROM BST WHERE P IS NOT NULL;",
          "Every child-bearing node value now appears at most once.",
          "The row count of this relation is the number of distinct parents, not the number of children.",
          "Remove duplicates while preserving membership.",
        ),
        stage(
          "Left join membership onto every node",
          "Keep BST as the left side, so leaves are preserved even though they have no match. Name the set parents and expose the matched value while inspecting the join.",
          query(
            ["parents AS (SELECT DISTINCT P FROM BST WHERE P IS NOT NULL)"],
            "SELECT b.N, b.P, p.P AS parent_set_match\nFROM BST b LEFT JOIN parents p ON p.P=b.N\nORDER BY b.N;",
          ),
          "A parent-set match is present for nodes with children. Leaves have NULL in parent_set_match.",
          "The join must retain exactly one output row per BST row.",
          "Join the compact set, retaining unmatched nodes.",
        ),
        stage(
          "Classify from the direct and joined facts",
          "The root test still uses b.P. The child-membership test uses p.P. Their names are similar, so keep aliases visible while writing CASE.",
          query(
            ["parents AS (SELECT DISTINCT P FROM BST WHERE P IS NOT NULL)"],
            "SELECT b.N,\n  CASE WHEN b.P IS NULL THEN 'Root'\n       WHEN p.P IS NOT NULL THEN 'Inner'\n       ELSE 'Leaf' END AS node_type\nFROM BST b LEFT JOIN parents p ON p.P=b.N;",
          ),
          "The join now yields the same labels as the correlated approach without a child subquery per row.",
          "Explain why checking p.P before b.P would mislabel a root with children.",
          "Replace inspection columns with the ordered classification rules.",
        ),
      ];

plans["the-company"] = (kind) => {
  const countCtes = [
    "l AS (SELECT company_code, COUNT(DISTINCT lead_manager_code) AS n FROM Lead_Manager GROUP BY company_code)",
    "s AS (SELECT company_code, COUNT(DISTINCT senior_manager_code) AS n FROM Senior_Manager GROUP BY company_code)",
    "m AS (SELECT company_code, COUNT(DISTINCT manager_code) AS n FROM Manager GROUP BY company_code)",
    "e AS (SELECT company_code, COUNT(DISTINCT employee_code) AS n FROM Employee GROUP BY company_code)",
  ];
  return kind === "typical"
    ? [
        stage(
          "Establish one company row",
          "Start from the company dimension and deduplicate identical company–founder records. This makes the intended result grain visible before introducing personnel counts.",
          "SELECT DISTINCT company_code, founder FROM Company;",
          "Each company–founder pair appears once, even if a source record was repeated.",
          "Do not start from Employee: that would omit companies without employee rows.",
          "Choose and deduplicate the result-driving relation.",
        ),
        stage(
          "Count one company’s lead managers",
          "Add a scalar correlated aggregate. It returns exactly one value for the outer company. COUNT(DISTINCT identifier) treats repeated records as the same person.",
          "SELECT c.company_code,c.founder,\n  (SELECT COUNT(DISTINCT lead_manager_code) FROM Lead_Manager l\n   WHERE l.company_code=c.company_code) AS lead_count\nFROM (SELECT DISTINCT company_code,founder FROM Company) c;",
          "The teaching company has one lead manager even though L1 occurs twice.",
          "If a company has no matching lead managers, COUNT returns 0 rather than NULL.",
          "Add one independently computed personnel count.",
        ),
        stage(
          "Add the senior-manager population independently",
          "Repeat the pattern against Senior_Manager. Do not join senior rows to lead rows merely to count both. Each table already carries company_code, which is sufficient for this report.",
          "SELECT c.company_code,c.founder,\n  (SELECT COUNT(DISTINCT lead_manager_code) FROM Lead_Manager l WHERE l.company_code=c.company_code) AS lead_count,\n  (SELECT COUNT(DISTINCT senior_manager_code) FROM Senior_Manager s WHERE s.company_code=c.company_code) AS senior_count\nFROM (SELECT DISTINCT company_code,founder FROM Company) c;",
          "The teaching company now has lead_count = 1 and senior_count = 2.",
          "A lead manager with two senior managers is still one lead manager.",
          "Extend the projection with a second independent count.",
        ),
        stage(
          "Complete the manager and employee counts",
          "Use the same correlation key for Manager and Employee, but count each table’s own identifier. Preserve the two working counts and add the remaining populations alongside them. Ordering is the only report decision left afterward.",
          "SELECT c.company_code,c.founder,\n  (SELECT COUNT(DISTINCT lead_manager_code) FROM Lead_Manager l WHERE l.company_code=c.company_code) AS lead_count,\n  (SELECT COUNT(DISTINCT senior_manager_code) FROM Senior_Manager s WHERE s.company_code=c.company_code) AS senior_count,\n  (SELECT COUNT(DISTINCT manager_code) FROM Manager m WHERE m.company_code=c.company_code) AS manager_count,\n  (SELECT COUNT(DISTINCT employee_code) FROM Employee e WHERE e.company_code=c.company_code) AS employee_count\nFROM (SELECT DISTINCT company_code,founder FROM Company) c;",
          "The four counts on the teaching example should be 1, 2, 1, and 2.",
          "Check every counted column against the table it belongs to; copy-and-paste mistakes can silently duplicate a count.",
          "Repeat the scalar-count pattern for the remaining two populations.",
        ),
        stage(
          "Reason about string order before finalizing",
          "Company codes are strings. C_10 sorts before C_2 in lexical order. Do not extract a numeric suffix or cast it: that would solve a different ordering requirement.",
          null,
          "The ordering of C_1, C_10, C_2 differs from numeric ordering of 1, 10, 2.",
          "Say the required code order aloud before writing the last ORDER BY.",
          "Confirm the final ordering key without transforming it.",
        ),
      ]
    : [
        stage(
          "Summarize a single personnel table",
          "Group Lead_Manager by company_code. Each group becomes one summary row, and COUNT DISTINCT gives its population. This is the grain every summary must have before joining.",
          "SELECT company_code, COUNT(DISTINCT lead_manager_code) AS n\nFROM Lead_Manager GROUP BY company_code;",
          "One row per company represented in the lead-manager source; duplicate identifiers do not increase n.",
          "There should be no more than one summary row per company_code.",
          "Move repeated per-company counting into a grouped scan.",
        ),
        stage(
          "Join the first summary without losing companies",
          "Give the summary a CTE name and LEFT JOIN it to the company list. An absent summary means no records at that level; COALESCE turns that missing value into a count of zero.",
          query(
            countCtes.slice(0, 1),
            "SELECT c.company_code,c.founder,COALESCE(l.n,0) AS lead_count\nFROM (SELECT DISTINCT company_code,founder FROM Company) c\nLEFT JOIN l ON l.company_code=c.company_code;",
          ),
          "Companies with no lead-manager rows remain visible with lead_count = 0.",
          "An INNER JOIN would remove those companies instead of showing zero.",
          "Attach the first aggregate with a null-safe display value.",
        ),
        stage(
          "Add a second summary at the same grain",
          "Summarize Senior_Manager independently and join its single company row. Because both summaries are already unique by company, this join does not multiply their metrics.",
          query(
            countCtes.slice(0, 2),
            "SELECT c.company_code,c.founder,\n       COALESCE(l.n,0) AS lead_count,COALESCE(s.n,0) AS senior_count\nFROM (SELECT DISTINCT company_code,founder FROM Company) c\nLEFT JOIN l ON l.company_code=c.company_code\nLEFT JOIN s ON s.company_code=c.company_code;",
          ),
          "The company still occupies one row, now carrying two population values.",
          "Two lead rows and three senior rows must never create a 2×3 raw-personnel join.",
          "Join a second compact company summary.",
        ),
        stage(
          "Extend the aligned summaries to all four levels",
          "Manager and Employee follow the same grouping contract. Notice how the hierarchy is irrelevant to the final joins once each population has been reduced to company_code and n.",
          query(
            countCtes,
            "SELECT c.company_code,c.founder,\n       COALESCE(l.n,0),COALESCE(s.n,0),COALESCE(m.n,0),COALESCE(e.n,0)\nFROM (SELECT DISTINCT company_code,founder FROM Company) c\nLEFT JOIN l ON l.company_code=c.company_code\nLEFT JOIN s ON s.company_code=c.company_code\nLEFT JOIN m ON m.company_code=c.company_code\nLEFT JOIN e ON e.company_code=c.company_code;",
          ),
          "Every company has the founder and four numeric counts. Sorting is the remaining presentation step.",
          "Each personnel table is scanned for its own summary, and all joined keys are company_code.",
          "Finish the summaries and joins before ordering.",
        ),
      ];
};

plans["weather-observation-station-20"] = (kind) => {
  const windowCte =
    "ranked AS (\n  SELECT LAT_N, ROW_NUMBER() OVER (ORDER BY LAT_N,ID) AS rn,\n         COUNT(*) OVER () AS n FROM STATION\n)";
  const countCte =
    "ranked AS (\n  SELECT s.LAT_N,\n    1+(SELECT COUNT(*) FROM STATION t\n       WHERE t.LAT_N<s.LAT_N OR (t.LAT_N=s.LAT_N AND t.ID<s.ID)) AS rn,\n    (SELECT COUNT(*) FROM STATION) AS n\n  FROM STATION s\n)";
  return [
    stage(
      "Sort the values you will take the median of",
      "Inspect LAT_N in ascending order. ID is a secondary key so identical latitudes have a stable relative order. We are not choosing a middle value yet; we are establishing the sequence.",
      "SELECT ID,LAT_N FROM STATION ORDER BY LAT_N,ID;",
      "For 10, 20, 30, 40 the middle values are 20 and 30. Their final median will be 25.",
      "The median depends on sorted values, not the physical input order.",
      "Start with an ordered latitude sequence.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Count rows that come before each row",
            "For an outer row s, count t rows with a smaller latitude. For equal latitudes, count the ones with smaller IDs. This pairwise ordering assigns separate positions to duplicate values.",
            "SELECT s.ID,s.LAT_N,\n  (SELECT COUNT(*) FROM STATION t\n   WHERE t.LAT_N<s.LAT_N OR (t.LAT_N=s.LAT_N AND t.ID<s.ID)) AS preceding\nFROM STATION s ORDER BY s.LAT_N,s.ID;",
            "The first sorted row has zero preceding rows; the second has one.",
            "Why is the ID comparison needed when two latitude values are equal?",
            "Add a correlated count of preceding rows.",
          ),
          stage(
            "Turn the preceding count into a one-based position",
            "Add one because positions start at 1 while the preceding count starts at 0. Also calculate the total population n. A scalar COUNT returns the same population size for every outer row.",
            query([countCte], "SELECT LAT_N,rn,n FROM ranked ORDER BY rn;"),
            "The four example latitudes get rn values 1, 2, 3, 4 and n = 4 on every row.",
            "Every position should occur once. If two equal latitudes receive the same rn, the ordering comparison is incomplete.",
            "Name the position calculation and add the population size.",
          ),
        ]
      : [
          stage(
            "Assign row positions with ROW_NUMBER",
            "A window function annotates rows without collapsing them. ORDER BY inside OVER controls position numbering; it is distinct from any final result ordering.",
            "SELECT LAT_N, ROW_NUMBER() OVER (ORDER BY LAT_N,ID) AS rn\nFROM STATION ORDER BY rn;",
            "The sorted sequence receives positions 1 through n, including separate positions for equal latitude values.",
            "GROUP BY would collapse rows. Why is that undesirable while assigning median positions?",
            "Replace repeated position counts with an ordered window.",
          ),
          stage(
            "Add the population with COUNT OVER",
            "COUNT(*) OVER () has an empty window specification, so it sees the entire input. It repeats the population size on every row and keeps each latitude available.",
            query([windowCte], "SELECT LAT_N,rn,n FROM ranked ORDER BY rn;"),
            "Each row carries its latitude, its unique position, and the same total count.",
            "Do not put ORDER BY into this COUNT window: that could turn it into a running count.",
            "Add a whole-population window and wrap the annotated rows in a CTE.",
          ),
        ]),
    stage(
      "Derive both middle positions before filtering",
      "Use floor((n+1)/2) and floor((n+2)/2). For n = 5 they both equal 3; for n = 4 they equal 2 and 3. Writing both formulas handles odd and even populations with one rule.",
      query(
        [kind === "typical" ? countCte : windowCte],
        "SELECT LAT_N,rn,n,FLOOR((n+1)/2.0) AS left_middle,\n       FLOOR((n+2)/2.0) AS right_middle\nFROM ranked ORDER BY rn;",
      ),
      "Even n = 4 selects positions 2 and 3. Odd n = 5 selects position 3 once through IN membership.",
      "Use 2.0 to make the division intention explicit. Check n = 1 as a boundary case.",
      "Add inspectable expressions for the two central positions.",
    ),
    stage(
      "Keep only the middle row or rows",
      "Filter in an outer query because the position annotations need to exist first. IN expresses membership in the set of central positions; duplicate position formulas do not duplicate a row.",
      query(
        [kind === "typical" ? countCte : windowCte],
        "SELECT LAT_N,rn FROM ranked\nWHERE rn IN (FLOOR((n+1)/2.0),FLOOR((n+2)/2.0))\nORDER BY rn;",
      ),
      "The four-value example keeps latitudes 20 and 30. The five-value case keeps only its third latitude.",
      "Before adding AVG, inspect this small result. It must contain one row for odd n and two for even n.",
      "Replace the full annotated population with the middle selection.",
    ),
    stage(
      "Average the selected values, then round",
      "AVG works for both shapes: a single selected value averages to itself, while two selected values produce the even-population median. Rounding belongs outside AVG so precision is not discarded before the statistic is calculated.",
      query(
        [kind === "typical" ? countCte : windowCte],
        "SELECT ROUND(AVG(LAT_N),4) AS median_latitude\nFROM ranked\nWHERE rn IN (FLOOR((n+1)/2.0),FLOOR((n+2)/2.0));",
      ),
      "For 10, 20, 30, 40 the result is 25 rounded to four decimal places. The client may display fewer trailing zero characters.",
      "Distinguish a numeric rounded value from a formatted string representation.",
      "Collapse the middle selection to its average and apply final rounding.",
    ),
  ];
};

plans["the-report"] = (kind) => {
  const graded =
    "graded AS (\n  SELECT s.Name,s.Marks,g.Grade FROM Students s\n  JOIN Grades g ON s.Marks BETWEEN g.Min_Mark AND g.Max_Mark\n)";
  const mapped =
    "SELECT s.Name,s.Marks,g.Grade\nFROM Students s JOIN Grades g\n  ON s.Marks BETWEEN g.Min_Mark AND g.Max_Mark";
  return [
    stage(
      "Inspect how mark ranges represent grades",
      "Read the Grades table in grade order. Each row gives a lower and upper mark boundary. The table defines the mapping, so an arithmetic shortcut based on assumed ten-point intervals is unnecessary.",
      "SELECT Grade,Min_Mark,Max_Mark FROM Grades ORDER BY Grade DESC;",
      "A mark at either endpoint belongs to that inclusive band.",
      "Test the lower and upper boundaries of grade 8 before writing the join.",
      "Start with the grade-band relation.",
    ),
    stage(
      "Join each student to the matching grade band",
      "This is a range join rather than an equality join. BETWEEN includes both boundaries. Keep the original name visible temporarily so you can inspect whether the grade mapping is correct.",
      mapped + ";",
      "The teaching example maps Ada to grade 10, Bea to grade 8, and Cal to grade 7.",
      "The result should still have one row per student when the supplied bands do not overlap.",
      "Attach the grade using the student’s Marks value.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Build the visible-name half of the report",
            "Name the mapping graded and select the grade-8-or-higher rows. This branch keeps real names; it is only one part of the report, not the final filter for all students.",
            query(
              [graded],
              "SELECT Name,Grade,Marks FROM graded WHERE Grade>=8;",
            ),
            "Ada and Bea appear; Cal will be handled by the second branch.",
            "Using this filter alone would incorrectly remove every low-grade student.",
            "Separate the branch that keeps names visible.",
          ),
          stage(
            "Add the hidden-name half without removing students",
            "The second branch projects a NULL Name but preserves Grade and Marks. UNION ALL appends the branches and retains identical output rows from different students.",
            query(
              [graded],
              "SELECT Name,Grade,Marks FROM graded WHERE Grade>=8\nUNION ALL\nSELECT NULL AS Name,Grade,Marks FROM graded WHERE Grade<8;",
            ),
            "All students return, but Cal’s name is NULL. At this point branch order is not the required report order.",
            "Why is UNION ALL safer than UNION when two students can share the same grade and marks?",
            "Append the low-grade branch with a masked name.",
          ),
          stage(
            "Order the combined report with the correct tie behavior",
            "Wrap the union as report so the sort applies to the complete result. Grade is the primary key. Name orders visible-name ties; the hidden-name rows all have NULL Name, allowing Marks to order their ties.",
            query(
              [
                graded,
                "report AS (\n  SELECT Name,Grade,Marks FROM graded WHERE Grade>=8\n  UNION ALL SELECT NULL AS Name,Grade,Marks FROM graded WHERE Grade<8\n)",
              ],
              "SELECT Name,Grade,Marks FROM report\nORDER BY Grade DESC,Name,Marks;",
            ),
            "High grades lead the report; names order grades 8–10; marks order grades 1–7.",
            "Test two grade-7 students with different marks and two grade-9 students with names in reverse input order.",
            "Apply one ordering over the combined branches.",
          ),
        ]
      : [
          stage(
            "Mask the name in the projection",
            "A CASE expression can express both display branches in one joined row set. The condition changes only the projected name; it never excludes a student.",
            "SELECT CASE WHEN g.Grade>=8 THEN s.Name ELSE NULL END AS Name,\n       g.Grade,s.Marks\nFROM Students s JOIN Grades g\n  ON s.Marks BETWEEN g.Min_Mark AND g.Max_Mark;",
            "The number of output rows is unchanged. Only names for grades below 8 become NULL.",
            "Check that there is no WHERE Grade>=8 left over from a first attempt.",
            "Replace the Name projection with its conditional display rule.",
          ),
          stage(
            "Inspect the two conditional sorting expressions",
            "Build one sort key active only for high grades and another active only for low grades. This keeps the intent explicit rather than relying on the masked output alias to explain the behavior.",
            "SELECT g.Grade,s.Name,s.Marks,\n  CASE WHEN g.Grade>=8 THEN s.Name END AS high_grade_name_key,\n  CASE WHEN g.Grade<8 THEN s.Marks END AS low_grade_mark_key\nFROM Students s JOIN Grades g\n  ON s.Marks BETWEEN g.Min_Mark AND g.Max_Mark;",
            "For Ada the name key is active and the mark key is NULL; for Cal the opposite is true.",
            "A NULL sort key is harmless here because Grade already separates the relevant groups.",
            "Expose both secondary ordering keys before hiding them.",
          ),
          stage(
            "Move the inspection keys into ORDER BY",
            "Return only the three requested columns. Keep the conditional keys in ORDER BY, where they can influence order without becoming extra output columns.",
            "SELECT CASE WHEN g.Grade>=8 THEN s.Name ELSE NULL END AS Name,\n       g.Grade,s.Marks\nFROM Students s JOIN Grades g\n  ON s.Marks BETWEEN g.Min_Mark AND g.Max_Mark\nORDER BY g.Grade DESC,\n  CASE WHEN g.Grade>=8 THEN s.Name END,\n  CASE WHEN g.Grade<8 THEN s.Marks END;",
            "The same report is produced through one join and one conditional projection.",
            "The final SELECT must not accidentally include the two debugging sort-key columns.",
            "Apply explicit conditional ordering while trimming the output.",
          ),
        ]),
  ];
};

plans["full-score"] = (kind) => {
  const perfect =
    "perfect AS (\n  SELECT DISTINCT s.hacker_id,s.challenge_id\n  FROM Submissions s JOIN Challenges c ON c.challenge_id=s.challenge_id\n  JOIN Difficulty d ON d.difficulty_level=c.difficulty_level\n  WHERE s.score=d.score\n)";
  return [
    stage(
      "Attach the challenge difficulty to each attempt",
      "Use challenge_id to connect an attempt to the problem it answered. Select both the submitter id and the difficulty level so you can inspect the relationship before adding the maximum score.",
      "SELECT s.submission_id,s.hacker_id,s.challenge_id,s.score,c.difficulty_level\nFROM Submissions s JOIN Challenges c ON c.challenge_id=s.challenge_id;",
      "Each attempt now carries the metadata needed to determine its target full score.",
      "Do not use Challenges.hacker_id as the participant: that column identifies the author.",
      "Join attempts to challenge definitions.",
    ),
    stage(
      "Attach the full score and compare it to the achieved score",
      "Difficulty supplies the target score for the challenge’s level. Keep achieved and target scores in separate columns while inspecting the join. Their values need not be the same across different difficulty levels.",
      "SELECT s.hacker_id,s.challenge_id,s.score AS achieved,d.score AS target\nFROM Submissions s JOIN Challenges c ON c.challenge_id=s.challenge_id\nJOIN Difficulty d ON d.difficulty_level=c.difficulty_level;",
      "A score of 50 may be perfect for one difficulty and incomplete for another.",
      "Trace the target for one submission through challenge_id and difficulty_level.",
      "Add the difficulty-to-target-score relationship.",
    ),
    stage(
      "Keep only attempts that reached their target",
      "Filtering on s.score = d.score selects full-score evidence. Do this before aggregation so partial attempts cannot affect the success count.",
      "SELECT s.hacker_id,s.challenge_id\nFROM Submissions s JOIN Challenges c ON c.challenge_id=s.challenge_id\nJOIN Difficulty d ON d.difficulty_level=c.difficulty_level\nWHERE s.score=d.score;",
      "A participant with two perfect attempts on challenge 1 still has two rows at this stage.",
      "This relation is still at attempt grain. It is not yet a list of distinct completions.",
      "Filter the enriched attempts to exact full scores.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Count distinct challenges per submitter",
            "Group by the submitter. COUNT(DISTINCT challenge_id) changes the measure from perfect attempts to different challenges completed. This distinction matters even if the sample contains no repeated perfect submissions.",
            "SELECT s.hacker_id,COUNT(DISTINCT s.challenge_id) AS completed\nFROM Submissions s JOIN Challenges c ON c.challenge_id=s.challenge_id\nJOIN Difficulty d ON d.difficulty_level=c.difficulty_level\nWHERE s.score=d.score\nGROUP BY s.hacker_id;",
            "Three perfect attempts on two different challenges produce completed = 2.",
            "Compare COUNT(*) to COUNT(DISTINCT challenge_id) on a repeated-perfect-attempt example.",
            "Aggregate at participant grain using distinct challenges.",
          ),
          stage(
            "Filter grouped counts and bring in names",
            "Join Hackers using the submitter’s hacker_id. HAVING applies the “more than one” requirement after the grouped count exists. Add both requested sort keys while keeping the count out of the final projection.",
            "SELECT h.hacker_id,h.name\nFROM Hackers h JOIN Submissions s ON s.hacker_id=h.hacker_id\nJOIN Challenges c ON c.challenge_id=s.challenge_id\nJOIN Difficulty d ON d.difficulty_level=c.difficulty_level\nWHERE s.score=d.score\nGROUP BY h.hacker_id,h.name\nHAVING COUNT(DISTINCT s.challenge_id)>1\nORDER BY COUNT(DISTINCT s.challenge_id) DESC,h.hacker_id;",
            "Only qualified participants appear, ordered by completion count and then identifier.",
            "WHERE cannot replace HAVING here because it runs before the grouped count is available.",
            "Finish group qualification, names, and ordering.",
          ),
        ]
      : [
          stage(
            "Reduce the evidence to unique completions",
            "DISTINCT on the pair of keys is important: deduplicating hacker_id alone would erase information about which challenges were completed. This step can substantially shrink repeat-attempt data.",
            query(
              [perfect],
              "SELECT hacker_id,challenge_id FROM perfect ORDER BY hacker_id,challenge_id;",
            ),
            "There is now exactly one row per successful hacker–challenge pair.",
            "Two different challenge IDs for the same hacker must remain two rows.",
            "Deduplicate successful pairs before further joins.",
          ),
          stage(
            "Summarize the reduced completion relation",
            "Because perfect is already unique at the right grain, COUNT(*) is now the correct number of challenges. Apply HAVING here to shrink the next join to qualifying participants only.",
            query(
              [perfect],
              "SELECT hacker_id,COUNT(*) AS n FROM perfect\nGROUP BY hacker_id HAVING COUNT(*)>1;",
            ),
            "The summary has one row per qualifying participant, with their completion count n.",
            "COUNT(*) is safe now for a reason it was not safe on raw full-score attempts.",
            "Count the deduplicated pairs and discard nonqualifiers early.",
          ),
          stage(
            "Join the descriptive name after qualification",
            "Keep the numeric qualification in totals and join names last. This reduces the number of rows carrying descriptive text through the aggregation.",
            query(
              [
                perfect,
                "totals AS (\n  SELECT hacker_id,COUNT(*) AS n FROM perfect\n  GROUP BY hacker_id HAVING COUNT(*)>1\n)",
              ],
              "SELECT h.hacker_id,h.name FROM totals t\nJOIN Hackers h ON h.hacker_id=t.hacker_id\nORDER BY t.n DESC,h.hacker_id;",
            ),
            "The required id-and-name answer matches the typical approach.",
            "The count is used in ordering but remains absent from the two-column answer.",
            "Attach names to the final participant summary.",
          ),
        ]),
  ];
};

plans["harry-potter-and-wands"] = (kind) => {
  const joined = "FROM Wands w JOIN Wands_Property p ON p.code=w.code";
  const priced =
    "priced AS (\n  SELECT w.id,p.age,w.coins_needed,w.power,\n    MIN(w.coins_needed) OVER (PARTITION BY p.age,w.power) AS cheapest\n  FROM Wands w JOIN Wands_Property p ON p.code=w.code\n  WHERE p.is_evil=0\n)";
  return [
    stage(
      "Connect each wand to its properties",
      "Join on code, which is the shared key. Keep id, age, price, power, and is_evil while inspecting. The output needs age from the property table and price from the inventory table.",
      `SELECT w.id,w.code,p.age,w.coins_needed,w.power,p.is_evil\n${joined};`,
      "The joined row contains every fact needed to decide eligibility and compare prices.",
      "Make sure every price remains associated with the id of the wand that has that price.",
      "Enrich inventory rows with age and eligibility.",
    ),
    stage(
      "Remove evil wands before comparing prices",
      "Filter is_evil = 0. The candidate population for minimization should contain only purchasable wands. Separating eligibility from price ranking makes each decision inspectable.",
      `SELECT w.id,p.age,w.coins_needed,w.power\n${joined}\nWHERE p.is_evil=0;`,
      "The cheap evil wand in the teaching example disappears even though its price is attractive.",
      "No minimum should be allowed to come from a wand the buyer cannot choose.",
      "Restrict the comparison population to eligible wands.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Calculate the comparison price for each candidate",
            "A correlated MIN looks up the cheapest inventory price with the same code and power. The statement maps code and age one-to-one, so the code match identifies the required age group.",
            `SELECT w.id,p.age,w.coins_needed,w.power,\n  (SELECT MIN(w2.coins_needed) FROM Wands w2\n   WHERE w2.code=w.code AND w2.power=w.power) AS group_min\n${joined}\nWHERE p.is_evil=0;`,
            "Every wand in the same code-and-power group sees the same group_min.",
            "Omitting power would compare wands with different quality. Omitting code would compare different ages.",
            "Add the correlated minimum as a temporary inspection column.",
          ),
          stage(
            "Keep rows whose price matches the group minimum",
            "Move the correlated expression into WHERE. Retain the original wand row, rather than replacing it with a GROUP BY result that has no trustworthy id. Equality retains all rows tied at the cheapest price.",
            `SELECT w.id,p.age,w.coins_needed,w.power\n${joined}\nWHERE p.is_evil=0 AND w.coins_needed=(\n  SELECT MIN(w2.coins_needed) FROM Wands w2\n  WHERE w2.code=w.code AND w2.power=w.power\n);`,
            "Of the two age-20, power-8 teaching wands, the 30-coin row survives and the 50-coin row does not.",
            "If two eligible wands share the same minimum price, neither should be discarded arbitrarily.",
            "Turn the comparison value into a row filter.",
          ),
        ]
      : [
          stage(
            "Annotate each eligible row with its group minimum",
            "MIN OVER calculates the cheapest price for an age-and-power partition while preserving every original row and id. The partition columns are the definition of “comparable” for this task.",
            query(
              [priced],
              "SELECT id,age,coins_needed,power,cheapest FROM priced;",
            ),
            "Each eligible wand keeps its own price and receives the cheapest price among its peers.",
            "A plain MIN with GROUP BY would collapse the wand rows. A window keeps them available for selection.",
            "Replace repeated lookups with a partitioned minimum.",
          ),
          stage(
            "Filter the annotation in an outer SELECT",
            "The window result is not available to WHERE at the same query level. Naming the annotated result priced gives the outer query a normal cheapest column to filter.",
            query(
              [priced],
              "SELECT id,age,coins_needed,power FROM priced\nWHERE coins_needed=cheapest;",
            ),
            "Only rows tied at their group’s minimum survive; their original ids are preserved.",
            "ROW_NUMBER() = 1 would keep just one tied row, unlike equality to the minimum.",
            "Use a CTE boundary to filter the window result.",
          ),
        ]),
    stage(
      "Apply both descending priority keys",
      "Power is the primary display priority. For equal power, age is the next priority. Both keys descend; do not use price or id as a replacement for the specified age key.",
      kind === "typical"
        ? `SELECT w.id,p.age,w.coins_needed,w.power\n${joined}\nWHERE p.is_evil=0 AND w.coins_needed=(\n  SELECT MIN(w2.coins_needed) FROM Wands w2\n  WHERE w2.code=w.code AND w2.power=w.power\n)\nORDER BY w.power DESC,p.age DESC;`
        : query(
            [priced],
            "SELECT id,age,coins_needed,power FROM priced\nWHERE coins_needed=cheapest\nORDER BY power DESC,age DESC;",
          ),
      "The candidate set stays unchanged; only its presentation order changes.",
      "Distinguish selecting cheapest within groups from ordering the already selected groups.",
      "Add output ordering after minimum-price selection.",
    ),
  ];
};

plans["challenges"] = (kind) => {
  const counts =
    "counts AS (\n  SELECT hacker_id,COUNT(*) AS n FROM Challenges GROUP BY hacker_id\n)";
  const classified =
    "classified AS (\n  SELECT hacker_id,n,MAX(n) OVER () AS max_n,\n         COUNT(*) OVER (PARTITION BY n) AS frequency FROM counts\n)";
  return [
    stage(
      "Count challenges at author grain",
      "Group the Challenges rows by the author key. This first aggregation answers how many challenges each author made; it does not yet answer whether that count is shared.",
      "SELECT hacker_id,COUNT(*) AS n FROM Challenges GROUP BY hacker_id;",
      "The teaching counts are 5, 5, 3, 2, 2 for the five authors.",
      "One row now represents an author, not an individual challenge.",
      "Create the first-level author summary.",
    ),
    stage(
      "Inspect the population of counts",
      "Use the author summary as input to a second grouping. Grouping by n counts how many authors share each count value. This is different from counting Challenges again.",
      query(
        [counts],
        "SELECT n,COUNT(*) AS authors_with_this_count\nFROM counts GROUP BY n ORDER BY n DESC;",
      ),
      "Count 5 is shared by two authors, count 3 by one, and count 2 by two.",
      "The sum of authors_with_this_count should equal the number of rows in counts.",
      "Analyze the frequency distribution of author counts.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Attach the maximum and matching frequency as scalar facts",
            "Use two scalar subqueries over counts. One is uncorrelated and finds the overall maximum. The other correlates on c.n and counts how many authors have that same number.",
            query(
              [counts],
              "SELECT c.hacker_id,c.n,\n  (SELECT MAX(n) FROM counts) AS max_n,\n  (SELECT COUNT(*) FROM counts c2 WHERE c2.n=c.n) AS frequency\nFROM counts c;",
            ),
            "Each count-5 author has max_n = 5 and frequency = 2; the count-3 author has frequency = 1.",
            "The correlated key is the count value, not hacker_id.",
            "Expose both facts needed to decide qualification.",
          ),
          stage(
            "Keep the union of two qualifying conditions",
            "A row qualifies if its count is the maximum OR its count occurs only once. Use OR because these are independent ways to qualify. An AND would incorrectly reject tied maximum authors.",
            query(
              [counts],
              "SELECT c.hacker_id,c.n FROM counts c\nWHERE c.n=(SELECT MAX(n) FROM counts)\n   OR 1=(SELECT COUNT(*) FROM counts c2 WHERE c2.n=c.n);",
            ),
            "Both count-5 authors survive despite sharing a count; the unique count-3 author survives; both count-2 authors disappear.",
            "Write a truth table for a shared maximum, unique lower count, and shared lower count.",
            "Apply the maximum exception and unique-count rule together.",
          ),
        ]
      : [
          stage(
            "Calculate maximum and frequency without repeated lookups",
            "MAX(n) OVER () repeats the overall maximum on each author row. COUNT OVER PARTITION BY n repeats the number of authors sharing that count. Windows annotate this compact summary rather than the raw challenges.",
            query(
              [counts, classified],
              "SELECT hacker_id,n,max_n,frequency FROM classified ORDER BY n DESC,hacker_id;",
            ),
            "The same annotations as the scalar approach are available on every author row.",
            "The partition key is n. Partitioning by hacker_id would make every frequency equal one.",
            "Add both classification facts with windows.",
          ),
          stage(
            "Filter after the window results exist",
            "Wrap the window annotations in classified, then filter using the ordinary columns max_n and frequency. This separation follows SQL’s evaluation order.",
            query(
              [counts, classified],
              "SELECT hacker_id,n FROM classified\nWHERE n=max_n OR frequency=1;",
            ),
            "The shared maximum and unique lower counts remain. Shared lower counts are removed.",
            "Do not attempt WHERE frequency=1 at the query level that defines the window alias.",
            "Use the annotated summary as a filterable relation.",
          ),
        ]),
    stage(
      "Attach names and return the required ranking",
      "Join only the surviving author summary to Hackers. The count is an output column in this challenge, so select n in addition to id and name. Sort by n descending and then the identifier ascending.",
      kind === "typical"
        ? query(
            [counts],
            "SELECT h.hacker_id,h.name,c.n FROM counts c\nJOIN Hackers h ON h.hacker_id=c.hacker_id\nWHERE c.n=(SELECT MAX(n) FROM counts)\n   OR 1=(SELECT COUNT(*) FROM counts c2 WHERE c2.n=c.n)\nORDER BY c.n DESC,h.hacker_id;",
          )
        : query(
            [counts, classified],
            "SELECT h.hacker_id,h.name,c.n FROM classified c\nJOIN Hackers h ON h.hacker_id=c.hacker_id\nWHERE c.n=c.max_n OR c.frequency=1\nORDER BY c.n DESC,h.hacker_id;",
          ),
      "The teaching result contains Ada and Bea at 5, followed by Cal at 3.",
      "Confirm that the two shared maximum rows are both included and ordered by id.",
      "Add descriptive names and final ranking keys.",
    ),
  ];
};

plans["contest-leaderboard"] = (kind) => {
  const best =
    "best AS (\n  SELECT hacker_id,challenge_id,MAX(score) AS score\n  FROM Submissions GROUP BY hacker_id,challenge_id\n)";
  const totals =
    "totals AS (\n  SELECT hacker_id,SUM(score) AS total_score FROM best\n  GROUP BY hacker_id HAVING SUM(score)>0\n)";
  return [
    stage(
      "Inspect attempts in participant-and-challenge order",
      "Order the attempts by their two grouping keys. This makes repeated attempts on the same challenge adjacent and exposes why summing raw rows is incorrect.",
      "SELECT hacker_id,challenge_id,score FROM Submissions\nORDER BY hacker_id,challenge_id,score;",
      "For the teaching hacker, challenge A has scores 20 and 80; challenge B has 30.",
      "A raw sum would be 130, but the requested total is 110. Explain the difference before proceeding.",
      "Inspect the raw attempt grain.",
    ),
    stage(
      "Reduce each participant–challenge group to its best score",
      "Group by both hacker_id and challenge_id. MAX discards inferior attempts inside one group. Leaving out either key would combine data that must remain separate.",
      "SELECT hacker_id,challenge_id,MAX(score) AS best\nFROM Submissions GROUP BY hacker_id,challenge_id;",
      "The teaching hacker now has two rows: challenge A = 80 and challenge B = 30.",
      "Two challenges with equal best scores must still remain two rows.",
      "Change from attempt grain to best-per-challenge grain.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Join names to the per-challenge scores",
            "Use the grouped query as a derived table b. It has one row per participant–challenge, so joining Hackers adds the name without reintroducing inferior attempts.",
            "SELECT h.hacker_id,h.name,b.challenge_id,b.best\nFROM (\n  SELECT hacker_id,challenge_id,MAX(score) AS best\n  FROM Submissions GROUP BY hacker_id,challenge_id\n) b\nJOIN Hackers h ON h.hacker_id=b.hacker_id;",
            "The teaching hacker’s name is present on both best-score rows.",
            "There are still multiple rows per participant; summation has not happened yet.",
            "Add descriptive information after the first aggregation.",
          ),
          stage(
            "Sum the best-score rows per participant",
            "The outer GROUP BY operates on the output of the inner GROUP BY. SUM now adds at most one score from each challenge. This is the second and final grain change.",
            "SELECT h.hacker_id,h.name,SUM(b.best) AS total_score\nFROM (\n  SELECT hacker_id,challenge_id,MAX(score) AS best\n  FROM Submissions GROUP BY hacker_id,challenge_id\n) b\nJOIN Hackers h ON h.hacker_id=b.hacker_id\nGROUP BY h.hacker_id,h.name;",
            "The teaching total is 80 + 30 = 110. A participant who only scored zero still appears until filtering.",
            "If two different challenges both have best score 55, the total must include 55 twice.",
            "Aggregate the best scores to participant totals.",
          ),
        ]
      : [
          stage(
            "Name the best-score summary and sum it before names",
            "Put the first aggregation in best and perform the second over its numeric columns. There is no need to carry each name through this calculation.",
            query(
              [best],
              "SELECT hacker_id,SUM(score) AS total_score FROM best GROUP BY hacker_id;",
            ),
            "One total row exists per participant who submitted. The teaching total is 110.",
            "The input to SUM is best, not Submissions.",
            "Complete the numeric aggregation before joining descriptive text.",
          ),
          stage(
            "Filter positive totals at the aggregate stage",
            "HAVING applies the total-score requirement after summation. Defining totals with this filter makes the final name join process only qualifying participants.",
            query([best, totals], "SELECT hacker_id,total_score FROM totals;"),
            "Zero-total participants have been removed; nonzero totals remain intact.",
            "Filtering raw score=0 rows is not the same operation as expressing the total-score rule, even when nonnegative scores can make results coincide.",
            "Apply the rule at its stated participant-total grain.",
          ),
        ]),
    stage(
      "Order by total and break ties with the participant id",
      "Use descending total score as the primary key. Tied totals require ascending hacker_id, so equal totals remain deterministic even if participants were aggregated in a different order.",
      kind === "typical"
        ? "SELECT h.hacker_id,h.name,SUM(b.best) AS total_score\nFROM (\n  SELECT hacker_id,challenge_id,MAX(score) AS best\n  FROM Submissions GROUP BY hacker_id,challenge_id\n) b\nJOIN Hackers h ON h.hacker_id=b.hacker_id\nGROUP BY h.hacker_id,h.name\nHAVING SUM(b.best)>0\nORDER BY total_score DESC,h.hacker_id;"
        : query(
            [best, totals],
            "SELECT h.hacker_id,h.name,t.total_score FROM totals t\nJOIN Hackers h ON h.hacker_id=t.hacker_id\nORDER BY t.total_score DESC,h.hacker_id;",
          ),
      "A tie at total 110 is resolved by participant id rather than name.",
      "Check the final output column sequence: id, name, total.",
      "Apply final qualification or name attachment and the two-key order.",
    ),
  ];
};

plans["sql-projects"] = (kind) => {
  const starts =
    "starts AS (\n  SELECT Start_Date FROM Projects p\n  WHERE NOT EXISTS (SELECT 1 FROM Projects x WHERE x.End_Date=p.Start_Date)\n)";
  const ends =
    "ends AS (\n  SELECT End_Date FROM Projects p\n  WHERE NOT EXISTS (SELECT 1 FROM Projects x WHERE x.Start_Date=p.End_Date)\n)";
  const numbered =
    "numbered AS (\n  SELECT Start_Date,End_Date,ROW_NUMBER() OVER (ORDER BY Start_Date) AS rn\n  FROM Projects\n)";
  const islands =
    "islands AS (\n  SELECT Start_Date,End_Date,DATE_SUB(Start_Date, INTERVAL rn DAY) AS island\n  FROM numbered\n)";
  return [
    stage(
      "Put the daily tasks into chronological order",
      "Inspect both boundaries of each task. The source guarantees a one-day span, so consecutive tasks connect when one task ends on the next task’s start date.",
      "SELECT Task_ID,Start_Date,End_Date FROM Projects ORDER BY Start_Date;",
      "The teaching tasks on January 1 and January 2 connect; the January 6 task is separated by a gap.",
      "Notice that the first project ends January 3, the boundary after its last daily task.",
      "Expose the chronological task chain.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Find starts that have no predecessor",
            "For each task, ask whether any task ends at its start. If not, it begins a project. NOT EXISTS handles the absence test directly without depending on NOT IN and nullable values.",
            query(
              [starts],
              "SELECT Start_Date FROM starts ORDER BY Start_Date;",
            ),
            "The teaching starts are January 1 and January 6. January 2 is not a project start.",
            "The matching test is x.End_Date = p.Start_Date, not equal start dates.",
            "Identify the left boundaries of the islands.",
          ),
          stage(
            "Find ends that have no successor",
            "Reverse the relationship: a terminal End_Date is not used by another task as a Start_Date. This gives the right boundaries independently of the start list.",
            query([ends], "SELECT End_Date FROM ends ORDER BY End_Date;"),
            "The teaching terminal ends are January 3 and January 7.",
            "Write the predecessor and successor predicates next to each other and verify their directions.",
            "Identify the right boundaries of the islands.",
          ),
          stage(
            "Inspect all later end candidates for each start",
            "Join each project start to every terminal end after it. This deliberately exposes extra candidates. The nearest valid later end is the one that closes that start’s contiguous project.",
            query(
              [starts, ends],
              "SELECT s.Start_Date,e.End_Date FROM starts s\nJOIN ends e ON e.End_Date>s.Start_Date\nORDER BY s.Start_Date,e.End_Date;",
            ),
            "January 1 matches both January 3 and January 7; January 6 matches only January 7.",
            "The range join has more than one row per project start. We must reduce it before returning results.",
            "Generate possible start–end boundary pairings.",
          ),
          stage(
            "Choose the nearest later terminal end",
            "Group by each start and take MIN(End_Date). In the problem’s daily task chain, the first terminal end closes the project that starts at that boundary.",
            query(
              [starts, ends],
              "SELECT s.Start_Date,MIN(e.End_Date) AS End_Date\nFROM starts s JOIN ends e ON e.End_Date>s.Start_Date\nGROUP BY s.Start_Date;",
            ),
            "The candidate pairings collapse to January 1–3 and January 6–7.",
            "The final row count should equal the number of project starts.",
            "Reduce each start’s boundary candidates to its first terminal end.",
          ),
          stage(
            "Sort completed intervals by duration",
            "Calculate duration from the outer boundaries, then use start date for equal durations. DATEDIFF takes end first and start second; reversing them would make longer durations more negative.",
            query(
              [starts, ends],
              "SELECT s.Start_Date,MIN(e.End_Date) AS End_Date\nFROM starts s JOIN ends e ON e.End_Date>s.Start_Date\nGROUP BY s.Start_Date\nORDER BY DATEDIFF(MIN(e.End_Date),s.Start_Date),s.Start_Date;",
            ),
            "January 6–7 sorts ahead of January 1–3 because one day is shorter than two.",
            "The duration expression affects ordering but is not an extra requested output column.",
            "Add the duration-first display order.",
          ),
        ]
      : [
          stage(
            "Number the chronologically ordered tasks",
            "ROW_NUMBER increases by one for each task in order. We will compare this steady counter with the calendar date, which increases by one day only while a project continues.",
            query(
              [numbered],
              "SELECT Start_Date,End_Date,rn FROM numbered ORDER BY rn;",
            ),
            "The three teaching task starts receive row numbers 1, 2, 3.",
            "Row numbers increase even across a calendar gap; the date does not stay consecutive there.",
            "Add a sequence counter for comparison with the dates.",
          ),
          stage(
            "Subtract the row number in days from each start",
            "Within a contiguous run, the date and row number advance together. Subtracting them cancels that advance. At a gap, the date jumps farther, so the shifted value changes and becomes an island label.",
            query(
              [numbered],
              "SELECT Start_Date,End_Date,rn,DATE_SUB(Start_Date, INTERVAL rn DAY) AS island\nFROM numbered ORDER BY rn;",
            ),
            "January 1 minus 1 day and January 2 minus 2 days both yield December 31. January 6 minus 3 days yields January 3, a different label.",
            "Calculate these three shifted dates by hand. This is the key invariant, not a formula to memorize.",
            "Derive the invariant key shared by consecutive tasks.",
          ),
          stage(
            "Group by the invariant instead of matching boundaries",
            "Wrap the shifted values as islands. Grouping by island puts all tasks from a contiguous run together. MIN(Start_Date) and MAX(End_Date) recover the run’s outer boundaries.",
            query(
              [numbered, islands],
              "SELECT island,MIN(Start_Date) AS project_start,MAX(End_Date) AS project_end\nFROM islands GROUP BY island;",
            ),
            "Two project rows remain; the island label is useful for inspection but not part of the answer.",
            "Do not group by Start_Date as well: that would split the project back into daily rows.",
            "Collapse each contiguous island to its boundary dates.",
          ),
          stage(
            "Remove the helper key and order projects",
            "Keep only the interval boundaries in SELECT. Sort by their difference and then the earliest start. The window sort created the islands; this final sort serves a different purpose: the requested report order.",
            query(
              [numbered, islands],
              "SELECT MIN(Start_Date) AS Start_Date,MAX(End_Date) AS End_Date\nFROM islands GROUP BY island\nORDER BY DATEDIFF(MAX(End_Date),MIN(Start_Date)),MIN(Start_Date);",
            ),
            "The one-day teaching project appears before the two-day project.",
            "Be able to explain why both chronological window ordering and duration output ordering are needed.",
            "Finish the report without exposing its internal grouping key.",
          ),
        ]),
  ];
};

plans["placements"] = (kind) => {
  const offers =
    "offers AS (\n  SELECT s.Name,\n    (SELECT Salary FROM Packages p WHERE p.ID=s.ID) AS own_salary,\n    (SELECT Salary FROM Packages p WHERE p.ID=f.Friend_ID) AS friend_salary\n  FROM Students s JOIN Friends f ON f.ID=s.ID\n)";
  return [
    stage(
      "Connect each student to the best-friend identifier",
      "Join Students to Friends using the student’s own ID. Keep both IDs visible before looking up salaries; this catches a mistaken self-comparison early.",
      "SELECT s.ID,s.Name,f.Friend_ID\nFROM Students s JOIN Friends f ON f.ID=s.ID;",
      "Ada’s row points to Bea’s ID. Ada remains the person who will be named in the output.",
      "The friend relationship is directional. Do not assume the best-friend relation is mutual.",
      "Create the per-student comparison relation.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Look up the student’s own salary",
            "The scalar lookup uses s.ID. It should find the package belonging to the person named on the row. Keep the friend ID in the result for the next lookup.",
            "SELECT s.ID,s.Name,f.Friend_ID,\n  (SELECT Salary FROM Packages p WHERE p.ID=s.ID) AS own_salary\nFROM Students s JOIN Friends f ON f.ID=s.ID;",
            "The teaching row for Ada now has own_salary = 10.",
            "Using Friend_ID in both salary lookups would compare the friend to themselves.",
            "Add the first lookup in the student role.",
          ),
          stage(
            "Look up the friend’s salary with the other key",
            "The second scalar lookup deliberately uses f.Friend_ID. Name both values and put the comparison-ready rows in a CTE, which also makes the aliases easy to filter.",
            query(
              [offers],
              "SELECT Name,own_salary,friend_salary FROM offers;",
            ),
            "Ada has 10 versus 15. Bea has 15 versus 12. Cal has 12 versus 10.",
            "For every row, point to the source of each lookup key.",
            "Add the second role and name the completed comparison rows.",
          ),
          stage(
            "Filter using the strict comparison",
            "Keep only rows where friend_salary exceeds own_salary. Equal offers would not qualify, even though this challenge guarantees distinct salary offers.",
            query(
              [offers],
              "SELECT Name,own_salary,friend_salary FROM offers\nWHERE friend_salary>own_salary;",
            ),
            "Only Ada qualifies on the three-student teaching example.",
            "Verify that the comparison sign expresses the friend earning more, not less.",
            "Select qualifying comparisons without changing the named person.",
          ),
        ]
      : [
          stage(
            "Join Packages in the student role",
            "Alias the package table own and join it with s.ID. An alias names the role of a table reference; it does not create a different physical table.",
            "SELECT s.ID,s.Name,f.Friend_ID,own.Salary AS own_salary\nFROM Students s JOIN Friends f ON f.ID=s.ID\nJOIN Packages own ON own.ID=s.ID;",
            "The per-student row now includes the student’s own offer.",
            "Check the row count after this join against the source’s one-package-per-student relationship.",
            "Attach the package for the student role.",
          ),
          stage(
            "Join the same Packages table in the friend role",
            "A second alias, friend, makes a separate lookup into the same table using Friend_ID. Both salaries now exist on one comparison row without scalar subqueries.",
            "SELECT s.Name,own.Salary AS own_salary,friend.Salary AS friend_salary\nFROM Students s JOIN Friends f ON f.ID=s.ID\nJOIN Packages own ON own.ID=s.ID\nJOIN Packages friend ON friend.ID=f.Friend_ID;",
            "The teaching salary pairs are again 10/15, 15/12, and 12/10.",
            "The two join predicates must differ: own.ID = s.ID versus friend.ID = f.Friend_ID.",
            "Attach the package for the friend role.",
          ),
          stage(
            "Filter the joined comparison rows",
            "Apply friend.Salary > own.Salary after the joins. Keep the salary columns temporarily so the qualification is visible before reducing the output to names.",
            "SELECT s.Name,own.Salary,friend.Salary\nFROM Students s JOIN Friends f ON f.ID=s.ID\nJOIN Packages own ON own.ID=s.ID\nJOIN Packages friend ON friend.ID=f.Friend_ID\nWHERE friend.Salary>own.Salary;",
            "Ada’s row survives because 15 > 10.",
            "If every row compared a salary with itself, none would pass this strict comparison.",
            "Keep only friend-higher-offer rows.",
          ),
        ]),
    stage(
      "Return student names ordered by their friends’ offers",
      "Remove salary inspection columns from SELECT, but retain the friend salary in ORDER BY. SQL can order by a value that is available from the joined relation without displaying it.",
      kind === "typical"
        ? query(
            [offers],
            "SELECT Name FROM offers WHERE friend_salary>own_salary\nORDER BY friend_salary;",
          )
        : "SELECT s.Name FROM Students s\nJOIN Friends f ON f.ID=s.ID\nJOIN Packages own ON own.ID=s.ID\nJOIN Packages friend ON friend.ID=f.Friend_ID\nWHERE friend.Salary>own.Salary\nORDER BY friend.Salary;",
      "With multiple qualifying students, the one whose friend earns less among the qualifying friends appears first.",
      "Sorting by own salary or alphabetically by student name would violate the requirement.",
      "Trim the output and use the friend’s salary as the sort key.",
    ),
  ];
};

plans["symmetric-pairs"] = (kind) => {
  const pairs =
    "pairs AS (SELECT X,Y,COUNT(*) AS n FROM Functions GROUP BY X,Y)";
  return [
    stage(
      "Inspect coordinates and occurrence counts",
      "Group identical coordinate pairs to see which rows repeat. This inspection is important for diagonal pairs, where two equal-looking rows are still required as two source occurrences.",
      "SELECT X,Y,COUNT(*) AS occurrences FROM Functions\nGROUP BY X,Y ORDER BY X,Y;",
      "The teaching pair (3,3) occurs once, while (4,4) occurs twice.",
      "Those two diagonal situations must produce different outcomes.",
      "Reveal duplicate multiplicity before applying symmetry.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Join the coordinates to their reversals",
            "Reference Functions as a and b, then match a.X to b.Y and a.Y to b.X. This finds reversed coordinates, but it also allows a diagonal row to match itself.",
            "SELECT a.X,a.Y,b.X AS reverse_x,b.Y AS reverse_y\nFROM Functions a JOIN Functions b ON a.X=b.Y AND a.Y=b.X;",
            "Both (1,2) and (2,1) find matches. Even a single (3,3) currently matches itself, which must be fixed.",
            "Treat this as an exploratory relation, not a correct final answer yet.",
            "Add the self join that expresses coordinate reversal.",
          ),
          stage(
            "Keep only the strict canonical direction for non-diagonals",
            "For a non-diagonal pair, a.X < a.Y chooses one orientation. The reverse row has the opposite inequality and is excluded. This avoids printing both directions.",
            "SELECT DISTINCT a.X,a.Y\nFROM Functions a JOIN Functions b ON a.X=b.Y AND a.Y=b.X\nWHERE a.X<a.Y;",
            "The teaching non-diagonal answer is (1,2). Neither (3,3) nor (4,4) appears yet.",
            "Using <= here would admit the self-matched single diagonal row.",
            "Solve the non-diagonal branch first.",
          ),
          stage(
            "Add diagonals only when the source has two occurrences",
            "The OR branch handles equality separately. Count matching original rows in Functions, not rows in the joined result: self-join fanout can distort the count you are trying to validate.",
            "SELECT DISTINCT a.X,a.Y\nFROM Functions a JOIN Functions b ON a.X=b.Y AND a.Y=b.X\nWHERE a.X<a.Y\n   OR (a.X=a.Y AND (SELECT COUNT(*) FROM Functions f\n       WHERE f.X=a.X AND f.Y=a.Y)>1);",
            "The teaching result now includes (1,2) and (4,4), but excludes the lone (3,3).",
            "DISTINCT removes repeated joined output; the correlated count preserves the evidence needed for diagonal qualification.",
            "Add the separate multiplicity condition for diagonals.",
          ),
        ]
      : [
          stage(
            "Keep the compressed coordinate population",
            "Name the counted relation pairs. Its n column preserves multiplicity while its unique X,Y keys prevent duplicate source rows from multiplying the self join.",
            query([pairs], "SELECT X,Y,n FROM pairs ORDER BY X,Y;"),
            "Each distinct coordinate occupies one row regardless of how many times it appeared.",
            "Deduplicating with DISTINCT alone would lose n and make the diagonal rule impossible to check.",
            "Retain duplicate counts while reducing join inputs.",
          ),
          stage(
            "Self join the compressed coordinates",
            "Match the same reversed-key predicate against pairs instead of raw Functions. Because each side is unique by coordinates, each coordinate can find at most one reverse-coordinate summary.",
            query(
              [pairs],
              "SELECT a.X,a.Y,a.n,b.n AS reverse_occurrences\nFROM pairs a JOIN pairs b ON a.X=b.Y AND a.Y=b.X;",
            ),
            "A diagonal still finds its own summary, but now n tells us whether two original occurrences existed.",
            "The self-match is no longer dangerous when its original multiplicity is explicitly checked.",
            "Perform reversal matching on compact coordinate summaries.",
          ),
          stage(
            "Apply orientation and multiplicity in one filter",
            "The strict branch handles non-diagonals. The equality branch requires a.n > 1. No correlated recount and no final DISTINCT are needed because the input summaries are already unique.",
            query(
              [pairs],
              "SELECT a.X,a.Y FROM pairs a\nJOIN pairs b ON a.X=b.Y AND a.Y=b.X\nWHERE a.X<a.Y OR (a.X=a.Y AND a.n>1);",
            ),
            "The teaching pairs (1,2) and (4,4) survive exactly once.",
            "The retained n belongs to original source occurrences, not to the compressed relation’s row count.",
            "Combine the two qualification branches on the compressed join.",
          ),
        ]),
    stage(
      "Sort the canonical pairs by X",
      "After correctness is established, add X ascending. This changes only the presentation. Retain Y as the second output column; the helper counts and reverse columns were for reasoning, not the requested result.",
      kind === "typical"
        ? "SELECT DISTINCT a.X,a.Y\nFROM Functions a JOIN Functions b ON a.X=b.Y AND a.Y=b.X\nWHERE a.X<a.Y\n   OR (a.X=a.Y AND (SELECT COUNT(*) FROM Functions f\n       WHERE f.X=a.X AND f.Y=a.Y)>1)\nORDER BY a.X;"
        : query(
            [pairs],
            "SELECT a.X,a.Y FROM pairs a\nJOIN pairs b ON a.X=b.Y AND a.Y=b.X\nWHERE a.X<a.Y OR (a.X=a.Y AND a.n>1)\nORDER BY a.X;",
          ),
      "Every listed pair has X ≤ Y and a valid distinct source counterpart.",
      "Try a repeated non-diagonal without its reverse: duplicates alone must not make it symmetric.",
      "Apply the final ordering after canonical selection.",
    ),
  ];
};

plans["interviews"] = (kind) => {
  const path =
    "FROM Contests c JOIN Colleges l ON l.contest_id=c.contest_id\nJOIN Challenges h ON h.college_id=l.college_id";
  const scalar = [
    "COALESCE((SELECT SUM(total_submissions) FROM Submission_Stats s WHERE s.challenge_id=h.challenge_id),0) AS ts",
    "COALESCE((SELECT SUM(total_accepted_submissions) FROM Submission_Stats s WHERE s.challenge_id=h.challenge_id),0) AS ta",
    "COALESCE((SELECT SUM(total_views) FROM View_Stats v WHERE v.challenge_id=h.challenge_id),0) AS tv",
    "COALESCE((SELECT SUM(total_unique_views) FROM View_Stats v WHERE v.challenge_id=h.challenge_id),0) AS tu",
  ];
  const metrics = `metrics AS (\n  SELECT c.contest_id,c.hacker_id,c.name,\n    ${scalar.join(",\n    ")}\n  ${path}\n)`;
  const stats = [
    "s AS (\n  SELECT challenge_id,SUM(total_submissions) AS ts,\n         SUM(total_accepted_submissions) AS ta\n  FROM Submission_Stats GROUP BY challenge_id\n)",
    "v AS (\n  SELECT challenge_id,SUM(total_views) AS tv,\n         SUM(total_unique_views) AS tu\n  FROM View_Stats GROUP BY challenge_id\n)",
  ];
  const joins =
    path +
    "\nLEFT JOIN s ON s.challenge_id=h.challenge_id\nLEFT JOIN v ON v.challenge_id=h.challenge_id";
  const rollup =
    "SELECT c.contest_id,c.hacker_id,c.name,\n  SUM(COALESCE(s.ts,0)) AS ts,SUM(COALESCE(s.ta,0)) AS ta,\n  SUM(COALESCE(v.tv,0)) AS tv,SUM(COALESCE(v.tu,0)) AS tu\n" +
    joins +
    "\nGROUP BY c.contest_id,c.hacker_id,c.name";
  return [
    stage(
      "Resolve the contest-to-challenge path",
      "Join Contests to Colleges, then Colleges to Challenges. A contest can serve several colleges, so every challenge must travel through its college to reach the correct contest.",
      "SELECT c.contest_id,c.hacker_id,c.name,l.college_id,h.challenge_id\n" +
        path +
        ";",
      "Each row identifies a challenge and the contest creator metadata it will eventually contribute to.",
      "The result is at challenge grain, not contest grain. Counting rows here would count challenges.",
      "Build the dimension path before adding any metrics.",
    ),
    stage(
      "See why a raw fact-to-fact join inflates totals",
      "This query is intentionally an **exploration, not the solution**. Joining both raw statistics tables by challenge_id creates every matching combination of submission and view rows. Inspect the repeated values before considering SUM.",
      "SELECT h.challenge_id,s.total_submissions,v.total_views\nFROM Challenges h\nLEFT JOIN Submission_Stats s ON s.challenge_id=h.challenge_id\nLEFT JOIN View_Stats v ON v.challenge_id=h.challenge_id;",
      "Two submission rows and two view rows for one challenge become four joined rows. Each original metric appears twice.",
      "The teaching example’s submission sum is 7 and view sum is 13. Summing this raw join would instead give 14 and 26.",
      "Expose the fanout that the real approach must prevent.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Calculate one metric independently for each challenge",
            "Use a correlated SUM over Submission_Stats. Because it is a scalar subquery, its result adds a column to the challenge row rather than adding joined combinations.",
            "SELECT c.contest_id,h.challenge_id,\n  (SELECT SUM(total_submissions) FROM Submission_Stats s\n   WHERE s.challenge_id=h.challenge_id) AS ts\n" +
              path +
              ";",
            "The teaching challenge receives ts = 7. A challenge with no submission-stat rows receives NULL from SUM.",
            "An empty SUM differs from COUNT: it returns NULL, which should be handled explicitly.",
            "Replace the raw fact join with an independent per-challenge sum.",
          ),
          stage(
            "Normalize a missing metric to zero",
            "Wrap the scalar SUM in COALESCE(...,0). This gives absence a numeric meaning and makes later aggregation and all-zero filtering easier to reason about.",
            "SELECT c.contest_id,h.challenge_id,\n  " +
              scalar[0] +
              "\n" +
              path +
              ";",
            "Challenges with only view activity now carry ts = 0 rather than disappearing.",
            "Do not use an inner join to submission statistics just to avoid NULLs; it would lose view-only challenges.",
            "Add zero handling without removing challenge rows.",
          ),
          stage(
            "Add accepted submissions from the same independent source",
            "Use the same challenge correlation but sum the accepted-submissions metric. The fact table is read independently again; this typical approach favors straightforward reasoning over minimizing repeated reads.",
            "SELECT c.contest_id,h.challenge_id,\n  " +
              scalar.slice(0, 2).join(",\n  ") +
              "\n" +
              path +
              ";",
            "The teaching challenge has ts = 7 and ta = 3.",
            "Do not replace accepted submissions with COUNT(*): the table stores metric amounts, not necessarily individual attempts.",
            "Extend the challenge row with the second submission metric.",
          ),
          stage(
            "Add both view metrics independently",
            "Add total views and total unique views using their own correlated sums. “Unique views” is already a stored metric: this report sums it, rather than trying to infer distinct people from the aggregated statistics.",
            query(
              [metrics],
              "SELECT contest_id,hacker_id,name,ts,ta,tv,tu FROM metrics;",
            ),
            "The teaching challenge now carries 7, 3, 13, 10, with no multiplication between sources.",
            "Verify each metric’s table and column separately. Similar field names make copying the wrong expression easy.",
            "Complete all four per-challenge metrics before contest aggregation.",
          ),
          stage(
            "Roll the challenge metrics up to contests",
            "Group the metrics relation by the contest identifier and its creator metadata. All four numbers are now additive at challenge grain, so their SUM values have a clear meaning.",
            query(
              [metrics],
              "SELECT contest_id,hacker_id,name,SUM(ts),SUM(ta),SUM(tv),SUM(tu)\nFROM metrics GROUP BY contest_id,hacker_id,name;",
            ),
            "All challenges across every college using the contest contribute to the same report row.",
            "The creator’s id and name describe the contest; they are not the people submitting attempts.",
            "Change the result grain from challenge to contest.",
          ),
          stage(
            "Keep a contest when any metric total is nonzero",
            "Use HAVING with OR between the four aggregate comparisons. AND would require every metric to be nonzero and would incorrectly remove view-only or submission-only contests.",
            query(
              [metrics],
              "SELECT contest_id,hacker_id,name,SUM(ts),SUM(ta),SUM(tv),SUM(tu)\nFROM metrics GROUP BY contest_id,hacker_id,name\nHAVING SUM(ts)<>0 OR SUM(ta)<>0 OR SUM(tv)<>0 OR SUM(tu)<>0;",
            ),
            "A contest with zero submissions but positive views remains in the report.",
            "Build one all-zero case and one case with only the fourth metric nonzero.",
            "Apply the all-zero exclusion at contest grain.",
          ),
        ]
      : [
          stage(
            "Preaggregate the submission fact source",
            "Group Submission_Stats by challenge_id and calculate both submission metrics together. This replaces repeated per-challenge scalar scans with one summary relation.",
            "SELECT challenge_id,SUM(total_submissions) AS ts,\n       SUM(total_accepted_submissions) AS ta\nFROM Submission_Stats GROUP BY challenge_id;",
            "The teaching challenge gets one row containing ts = 7 and ta = 3.",
            "The summary must have no more than one row per challenge_id before being joined.",
            "Reduce the first fact table to challenge grain.",
          ),
          stage(
            "Preaggregate the view fact source separately",
            "Perform the equivalent aggregation on View_Stats. Keep this calculation independent: combining raw facts first and aggregating later cannot repair the multiplication already introduced.",
            "SELECT challenge_id,SUM(total_views) AS tv,\n       SUM(total_unique_views) AS tu\nFROM View_Stats GROUP BY challenge_id;",
            "The teaching challenge gets one view summary row containing 13 and 10.",
            "The view relation and submission relation now share the same unique key.",
            "Align the second fact source to the same grain.",
          ),
          stage(
            "Attach one compact summary to the challenge path",
            "LEFT JOIN the submission summary to the already resolved dimensions. An unmatched challenge must remain because it may have views in the other source.",
            query(
              stats.slice(0, 1),
              "SELECT c.contest_id,h.challenge_id,s.ts,s.ta\n" +
                path +
                "\nLEFT JOIN s ON s.challenge_id=h.challenge_id;",
            ),
            "Each challenge has at most one submission-summary match, so its dimension row is not multiplied.",
            "Check a challenge that has only view statistics: it must still appear with missing submission values.",
            "Join the first aligned summary without losing sparse activity.",
          ),
          stage(
            "Attach the second compact summary",
            "Join v on the same challenge key. A one-row summary on each side avoids the 2×2 fanout seen in the exploration stage.",
            query(
              stats,
              "SELECT c.contest_id,h.challenge_id,s.ts,s.ta,v.tv,v.tu\n" +
                joins +
                ";",
            ),
            "The teaching challenge occupies one row carrying all four correct sums.",
            "Compare this one-row shape with the four-row raw fact join.",
            "Combine metrics only after both sources are unique by challenge.",
          ),
          stage(
            "Turn missing summary values into additive zeros",
            "COALESCE each metric independently. A missing view summary should affect only view metrics, not submissions. This step is about sparse data, separate from duplicate fanout.",
            query(
              stats,
              "SELECT c.contest_id,h.challenge_id,\n  COALESCE(s.ts,0) AS ts,COALESCE(s.ta,0) AS ta,\n  COALESCE(v.tv,0) AS tv,COALESCE(v.tu,0) AS tu\n" +
                joins +
                ";",
            ),
            "A view-only challenge becomes 0, 0, positive views, positive unique views.",
            "A blanket filter that requires both summaries to exist would remove valid activity.",
            "Normalize each absent source without filtering the row.",
          ),
          stage(
            "Aggregate the aligned challenge rows into contest totals",
            "The statistics are safe to sum now because each challenge has one combined metrics row. Group by contest id and the two creator fields required in the output.",
            query(stats, rollup + ";"),
            "A contest spanning multiple colleges still produces one combined report row.",
            "Write the output grain under each CTE: raw stats, challenge summary, joined challenge, contest total.",
            "Perform the final grain change after alignment.",
          ),
          stage(
            "Filter all-zero contest totals with aggregate expressions",
            "Use OR across all four summed metrics. Keep the full SUM(COALESCE(...)) expressions in HAVING to avoid ambiguity between source column names and output aliases.",
            query(
              stats,
              rollup +
                "\nHAVING SUM(COALESCE(s.ts,0))<>0 OR SUM(COALESCE(s.ta,0))<>0\n    OR SUM(COALESCE(v.tv,0))<>0 OR SUM(COALESCE(v.tu,0))<>0;",
            ),
            "All-zero contests disappear while contests with activity in just one metric remain.",
            "The HAVING test belongs after the contest aggregation, not on individual challenge rows.",
            "Apply the output-level exclusion with unambiguous aggregate conditions.",
          ),
        ]),
  ];
};

plans["15-days-of-learning-sql"] = (kind) => {
  const daily =
    "daily AS (\n  SELECT submission_date,hacker_id,COUNT(*) AS n FROM Submissions\n  WHERE submission_date BETWEEN '2016-03-01' AND '2016-03-15'\n  GROUP BY submission_date,hacker_id\n)";
  const dates = "dates AS (SELECT DISTINCT submission_date FROM daily)";
  const ranked =
    "ranked AS (\n  SELECT *,\n    ROW_NUMBER() OVER (PARTITION BY hacker_id ORDER BY submission_date) AS active_day,\n    ROW_NUMBER() OVER (PARTITION BY submission_date ORDER BY n DESC,hacker_id) AS daily_rank\n  FROM daily\n)";
  const attendanceRanked =
    "ranked AS (\n  SELECT *,\n    ROW_NUMBER() OVER (PARTITION BY hacker_id ORDER BY submission_date) AS active_day\n  FROM daily\n)";
  const attendance =
    "(SELECT COUNT(*) FROM daily y WHERE y.hacker_id=x.hacker_id AND y.submission_date<=d.submission_date)";
  const resultsTypical = `results AS (\n  SELECT d.submission_date,\n    (SELECT COUNT(*) FROM daily x WHERE x.submission_date=d.submission_date\n      AND ${attendance}=DATEDIFF(d.submission_date,'2016-03-01')+1) AS consistent,\n    (SELECT x.hacker_id FROM daily x WHERE x.submission_date=d.submission_date\n     ORDER BY x.n DESC,x.hacker_id LIMIT 1) AS winner\n  FROM dates d\n)`;
  const resultsWindow =
    "results AS (\n  SELECT submission_date,\n    SUM(CASE WHEN active_day=DATEDIFF(submission_date,'2016-03-01')+1 THEN 1 ELSE 0 END) AS consistent,\n    MAX(CASE WHEN daily_rank=1 THEN hacker_id END) AS winner\n  FROM ranked GROUP BY submission_date\n)";
  return [
    stage(
      "Bound the contest population before any history calculation",
      "Filter the raw submissions to March 1 through March 15 inclusive. A submission before the start must not create a fake attendance day; one after the end is outside this report.",
      "SELECT submission_date,hacker_id,submission_id FROM Submissions\nWHERE submission_date BETWEEN '2016-03-01' AND '2016-03-15'\nORDER BY submission_date,hacker_id,submission_id;",
      "Only contest-window attempts remain, including repeated attempts on the same date.",
      "The filter must be inside the daily aggregation so both attendance and winner calculations use the same contest interval.",
      "Define the correct input timeline.",
    ),
    stage(
      "Reduce attempts to one row per hacker and date",
      "COUNT(*) preserves the number of attempts as n while grouping away duplicate attendance dates. This single relation supports both measures: n is daily activity, while the existence of a row is attendance.",
      query(
        [daily],
        "SELECT submission_date,hacker_id,n FROM daily ORDER BY submission_date,hacker_id;",
      ),
      "In the teaching example, hacker 3 has n = 2 on March 2 but occupies only one attendance row for that date.",
      "One date with three attempts is one active day, not three days of attendance.",
      "Create daily activity at hacker–date grain.",
    ),
    stage(
      "Calculate the elapsed contest-day number",
      "DATEDIFF(date,start)+1 turns March 1 into day 1, March 2 into day 2, and so on. This is the number of distinct dates a hacker must have attended to remain consistent on that date.",
      query(
        [daily],
        "SELECT submission_date,hacker_id,n,\n  DATEDIFF(submission_date,'2016-03-01')+1 AS contest_day\nFROM daily ORDER BY submission_date,hacker_id;",
      ),
      "March 3 requires three attended dates since March 1. Submitting only on March 1 and March 3 is insufficient.",
      "The +1 matters because DATEDIFF is zero on the start date.",
      "Add the required attendance target for each date.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Count one hacker’s active dates up to the current date",
            "For every daily row x, count earlier-or-current daily rows y for the same hacker. Because daily already removed repeated attendance dates, COUNT(*) now measures distinct active dates.",
            query(
              [daily],
              "SELECT x.submission_date,x.hacker_id,\n  (SELECT COUNT(*) FROM daily y\n   WHERE y.hacker_id=x.hacker_id AND y.submission_date<=x.submission_date) AS attended\nFROM daily x ORDER BY x.submission_date,x.hacker_id;",
            ),
            "The teaching hacker 2 has attended = 2 on March 3, while the elapsed target is 3.",
            "History must stop at the current date. Future submissions cannot repair missing past attendance.",
            "Add a correlated historical attendance count.",
          ),
          stage(
            "Keep the hackers whose history fills every elapsed day",
            "Compare attended dates with the elapsed-day target. Since there are only contest_day possible dates in the bounded history, equality means none is missing.",
            query(
              [daily],
              "SELECT x.submission_date,x.hacker_id FROM daily x\nWHERE (SELECT COUNT(*) FROM daily y\n       WHERE y.hacker_id=x.hacker_id AND y.submission_date<=x.submission_date)\n      =DATEDIFF(x.submission_date,'2016-03-01')+1\nORDER BY x.submission_date,x.hacker_id;",
            ),
            "In the teaching example, both hackers qualify on March 1; only hacker 1 qualifies on March 2 and 3.",
            "A hacker who starts on March 2 has one attended day and a target of two, so they never enter the initial streak.",
            "Apply the continuous-from-day-one attendance rule.",
          ),
          stage(
            "Count consistent hackers for each observed contest date",
            "Build a separate date relation and calculate the consistent count as a scalar subquery. This retains a date even when its consistent count is zero. Filtering daily rows first and grouping them would lose zero-streak dates.",
            query(
              [daily, dates],
              `SELECT d.submission_date,\n  (SELECT COUNT(*) FROM daily x WHERE x.submission_date=d.submission_date\n   AND ${attendance}=DATEDIFF(d.submission_date,'2016-03-01')+1) AS consistent\nFROM dates d ORDER BY d.submission_date;`,
            ),
            "If all initial streaks have ended but someone still submits, that date remains with consistent = 0.",
            "The approach assumes at least one submission exists on each reported contest date; the guide states that data assumption explicitly.",
            "Summarize attendance while preserving zero-consistent dates.",
          ),
          stage(
            "Find each day’s winner from everyone active that day",
            "Do not reuse the consistent-hacker filter. Sort that date’s daily rows by n descending and hacker_id ascending; LIMIT 1 chooses the correctly tie-broken winner.",
            query(
              [daily, dates],
              "SELECT d.submission_date,\n  (SELECT x.hacker_id FROM daily x WHERE x.submission_date=d.submission_date\n   ORDER BY x.n DESC,x.hacker_id LIMIT 1) AS winner\nFROM dates d ORDER BY d.submission_date;",
            ),
            "Hacker 3 wins March 2 with two attempts despite lacking day-one attendance. Hacker 2 can win March 3 despite missing March 2.",
            "A daily winner need not belong to the consistent set.",
            "Compute the second measure independently over all daily activity.",
          ),
          stage(
            "Combine the two independently computed measures",
            "Place the attendance count and winner lookup in results. They share the report date, but they intentionally use different qualifying populations.",
            query(
              [daily, dates, resultsTypical],
              "SELECT submission_date,consistent,winner FROM results ORDER BY submission_date;",
            ),
            "Each date now has a consistent-count value and one daily winner id.",
            "There must be one row per reported date, even if consistent is zero.",
            "Assemble the two daily answers before joining the winning name.",
          ),
        ]
      : [
          stage(
            "Number each hacker’s active dates",
            "Partition by hacker_id and order dates. Because daily has one row per active date, ROW_NUMBER gives the number of distinct active dates so far. This replaces the correlated history count.",
            query(
              [daily],
              "SELECT submission_date,hacker_id,n,\n  ROW_NUMBER() OVER (PARTITION BY hacker_id ORDER BY submission_date) AS active_day\nFROM daily ORDER BY hacker_id,submission_date;",
            ),
            "A hacker attending March 1 and March 3 gets active_day 1 and 2, not 1 and 3.",
            "The row number represents attendance count, not calendar day.",
            "Replace historical recounting with a per-hacker ordered window.",
          ),
          stage(
            "Compare attendance rank with elapsed calendar day",
            "A continuous initial streak has active_day equal to contest_day. Once a date is missed, active_day falls behind and cannot catch up because each later date increases both quantities by at most one.",
            query(
              [daily, attendanceRanked],
              "SELECT submission_date,hacker_id,active_day,\n  DATEDIFF(submission_date,'2016-03-01')+1 AS contest_day,\n  CASE WHEN active_day=DATEDIFF(submission_date,'2016-03-01')+1 THEN 1 ELSE 0 END AS consistent_flag\nFROM ranked ORDER BY submission_date,hacker_id;",
            ),
            "The teaching hacker 2 has active_day = 2 on contest day 3 and receives consistent_flag = 0.",
            "Prove the invariant using a hacker who begins late and one who misses a middle day.",
            "Turn the attendance invariant into a per-row flag.",
          ),
          stage(
            "Rank daily winners with a different partition",
            "The second window partitions by submission_date rather than hacker_id. Its ordering uses activity n descending, then id ascending. Both windows operate on all daily rows, so inconsistent hackers remain eligible to win.",
            query(
              [daily, ranked],
              "SELECT submission_date,hacker_id,n,active_day,daily_rank\nFROM ranked ORDER BY submission_date,daily_rank;",
            ),
            "Each date has exactly one daily_rank = 1, even when multiple hackers tie on n.",
            "Compare the two PARTITION BY clauses: one asks about a hacker’s timeline, the other about a date’s competitors.",
            "Add an independent window for the daily competition.",
          ),
          stage(
            "Count the consistent flags per day",
            "SUM of a 1-or-0 CASE counts qualifying hackers without filtering other rows away. Keeping all daily rows is necessary for winner selection and for dates whose consistent count is zero.",
            query(
              [daily, ranked],
              "SELECT submission_date,\n  SUM(CASE WHEN active_day=DATEDIFF(submission_date,'2016-03-01')+1 THEN 1 ELSE 0 END) AS consistent\nFROM ranked GROUP BY submission_date ORDER BY submission_date;",
            ),
            "A date with activity but no unbroken initial streaks still yields a row containing zero.",
            "Do not put the consistency test in WHERE; it would remove possible winners.",
            "Aggregate the attendance flags without narrowing the winner population.",
          ),
          stage(
            "Select the one winner id through conditional aggregation",
            "CASE emits hacker_id only on daily_rank = 1. MAX ignores the other NULL values and retrieves that single winning id. MAX is a selector here; it does not mean the highest id wins.",
            query(
              [daily, ranked],
              "SELECT submission_date,\n  MAX(CASE WHEN daily_rank=1 THEN hacker_id END) AS winner\nFROM ranked GROUP BY submission_date ORDER BY submission_date;",
            ),
            "The selected id is already the lowest tied id because the window ordering made that decision.",
            "Explain why MAX around the CASE cannot undo the tie-break.",
            "Extract one ranked winner per date.",
          ),
          stage(
            "Combine both daily aggregates in a results CTE",
            "Compute the consistency SUM and winner MAX in the same group-by pass. They are separate expressions over the complete daily population.",
            query(
              [daily, ranked, resultsWindow],
              "SELECT submission_date,consistent,winner FROM results ORDER BY submission_date;",
            ),
            "The teaching daily rows contain counts 2, 1, 1 and winner ids 1, 3, 2.",
            "Check those two columns independently against the hand-worked timeline.",
            "Assemble attendance and winner answers without mixing their filters.",
          ),
        ]),
    stage(
      "Attach the winner’s name after the daily calculations",
      "Join results.winner to Hackers.hacker_id. The name belongs to the daily winner, not an arbitrary consistent participant. Sorting by date is the last report step.",
      query(
        kind === "typical"
          ? [daily, dates, resultsTypical]
          : [daily, ranked, resultsWindow],
        "SELECT r.submission_date,r.consistent,r.winner,h.name\nFROM results r JOIN Hackers h ON h.hacker_id=r.winner\nORDER BY r.submission_date;",
      ),
      "The teaching timeline returns Ada, Cal, then Bea as winners for its three dates.",
      "The final four columns are date, consistent count, winning id, and winning name.",
      "Join descriptive information only after the daily winner is fixed.",
    ),
  ];
};

for (const direction of ["1", "2"]) {
  plans[`draw-the-triangle-${direction}`] = (kind) => {
    const desc = direction === "1";
    const list =
      "numbers AS (\n  " +
      Array.from(
        { length: 20 },
        (_, i) => `SELECT ${i + 1}${i === 0 ? " AS n" : ""}`,
      ).join(" UNION ALL ") +
      "\n)";
    const recursive =
      "numbers(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n+1 FROM numbers WHERE n<20\n)";
    const cte = kind === "typical" ? list : recursive;
    return [
      stage(
        "Represent a line as a number",
        "Before drawing any stars, represent one output line by its star count. This separates generating the right row counts from formatting each count correctly.",
        "SELECT 1 AS n;",
        "One numeric row exists; it is a blueprint for a one-star output line.",
        "The final query needs twenty blueprint rows, not twenty columns.",
        "Begin with one row-length value.",
      ),
      ...(kind === "typical"
        ? [
            stage(
              "Combine a small sequence using UNION ALL",
              "Append one SELECT per row length. UNION ALL retains every branch without asking the database to remove duplicate values. Use a three-row preview to make the construction easy to inspect.",
              "WITH numbers AS (\n  SELECT 1 AS n UNION ALL SELECT 2 UNION ALL SELECT 3\n)\nSELECT n FROM numbers ORDER BY n;",
              "The preview contains the integers 1, 2, 3 as three separate rows.",
              "A comma-separated SELECT 1,2,3 would instead produce one row with three columns.",
              "Expand the numeric blueprint into several rows.",
            ),
            stage(
              "Extend the explicit sequence to twenty lengths",
              "Continue the same pattern through 20. This is intentionally straightforward for a fixed-size pattern. It becomes cumbersome when the size changes, which motivates the recursive approach.",
              query([list], "SELECT n FROM numbers ORDER BY n;"),
              "There are twenty blueprint rows covering every integer from 1 through 20.",
              "Count the rows and check both endpoints before adding any formatting.",
              "Complete the fixed-size number relation.",
            ),
          ]
        : [
            stage(
              "Understand the recursive seed and transition on a short range",
              "The seed SELECT produces 1. The recursive member reads the current n, emits n+1 while n<3, and stops after emitting 3. The stopping condition is evaluated on the current row before the increment.",
              "WITH RECURSIVE numbers(n) AS (\n  SELECT 1 UNION ALL SELECT n+1 FROM numbers WHERE n<3\n)\nSELECT n FROM numbers ORDER BY n;",
              "The sequence is 1 → 2 → 3. The row containing 3 does not emit 4.",
              "Why does a condition n<=3 incorrectly produce a fourth row?",
              "Replace a manual list with a seed, transition, and bound.",
            ),
            stage(
              "Scale the same recursion to the actual row count",
              "Change the bound to 20. No new formatting logic is needed: the relation still contains one blueprint row per required line.",
              query([recursive], "SELECT n FROM numbers ORDER BY n;", true),
              "The numeric population is exactly the twenty integers from 1 to 20.",
              "The recursion is bounded and uses UNION ALL. Check the seed and final emitted value.",
              "Change the generator’s bound without changing its structure.",
            ),
          ]),
      stage(
        "Turn each count into repeated star tokens",
        "REPEAT takes a string and a repetition count. Repeating the token star-plus-space makes adjacent stars separated correctly. At this exploratory stage each line still has a trailing space.",
        query(
          [cte],
          "SELECT n,REPEAT('* ',n) AS pattern FROM numbers ORDER BY n;",
          kind === "optimized",
        ),
        "For n = 3 the generated text is a star, space, star, space, star, space.",
        "REPEAT takes n as the repetition count, not a number of characters to truncate to.",
        "Add the numeric-to-text transformation.",
      ),
      stage(
        "Remove the final separator from every line",
        "RTRIM removes trailing spaces after the last star. Keep n visible temporarily so you can compare each formatted line with its intended star count.",
        query(
          [cte],
          "SELECT n,RTRIM(REPEAT('* ',n)) AS pattern FROM numbers ORDER BY n;",
          kind === "optimized",
        ),
        "A three-star row now contains exactly two separator spaces and no trailing space.",
        "There should be n stars and n−1 internal spaces in each line.",
        "Clean the trailing separator without changing the row lengths.",
      ),
      stage(
        "Apply the pattern direction and hide the numeric blueprint",
        `Return only the pattern string and order by n ${desc ? "descending" : "ascending"}. The generator can count upward in either challenge; the final ORDER BY determines which line appears first.`,
        query(
          [cte],
          `SELECT RTRIM(REPEAT('* ',n)) AS pattern FROM numbers ORDER BY n ${desc ? "DESC" : "ASC"};`,
          kind === "optimized",
        ),
        desc
          ? "The first row has twenty stars; every later row loses one until the last row has one."
          : "The first row has one star; every later row adds one until the last row has twenty.",
        "The sum of star counts is 1+2+…+20 = 210 in either direction. Direction changes order, not total work.",
        "Separate generation order from the required output order.",
      ),
    ];
  };
}

plans["print-prime-numbers"] = (kind) => {
  const numbers =
    "numbers(n) AS (\n  SELECT 2 UNION ALL SELECT n+1 FROM numbers WHERE n<1000\n)";
  const divisors =
    "divisors(d) AS (\n  SELECT 2 UNION ALL SELECT d+1 FROM divisors WHERE d<31\n)";
  const rejection =
    kind === "typical"
      ? "NOT EXISTS (SELECT 1 FROM numbers d WHERE d.n<p.n AND MOD(p.n,d.n)=0)"
      : "NOT EXISTS (SELECT 1 FROM divisors WHERE d*d<=p.n AND MOD(p.n,d)=0)";
  const ctes = kind === "typical" ? [numbers] : [numbers, divisors];
  return [
    stage(
      "Generate a short candidate preview starting at two",
      "Begin at 2 so that 1 never enters the prime candidate population. Use a small bound first to inspect the recursive counter before scaling it to the real limit.",
      "WITH RECURSIVE numbers(n) AS (\n  SELECT 2 UNION ALL SELECT n+1 FROM numbers WHERE n<10\n)\nSELECT n FROM numbers ORDER BY n;",
      "The numeric preview is 2 through 10 inclusive. It is not yet a prime list.",
      "The candidate 2 must be included, and 1 must be excluded before divisor testing.",
      "Create a bounded candidate generator with the correct lower endpoint.",
    ),
    stage(
      "Expand the generator to the requested inclusive limit",
      "Change only the upper bound to 1000. The recursive member emits 1000 when its current n is 999; the n<1000 test then prevents another row.",
      query(
        [numbers],
        "SELECT MIN(n) AS first_candidate,MAX(n) AS last_candidate,COUNT(*) AS candidates FROM numbers;",
        true,
      ),
      "The generator contains 999 candidate rows from 2 through 1000.",
      "A test n<=1000 would emit 1001, which is outside the requested range.",
      "Set the full candidate interval and inspect its endpoints.",
    ),
    ...(kind === "typical"
      ? [
          stage(
            "Inspect possible proper divisors for one composite",
            "For candidate 12, inspect integers from 2 up to but not including 12. A proper divisor is smaller than the candidate; allowing the candidate itself would reject every number.",
            query(
              [numbers],
              "SELECT p.n AS candidate,d.n AS possible_divisor,MOD(p.n,d.n) AS remainder\nFROM numbers p JOIN numbers d ON d.n<p.n\nWHERE p.n=12 ORDER BY d.n;",
              true,
            ),
            "Divisors 2, 3, 4, and 6 have remainder zero for 12. Other tested values have nonzero remainders.",
            "The remainder test is MOD(candidate,divisor), not MOD(divisor,candidate).",
            "Inspect the evidence that makes a number composite.",
          ),
          stage(
            "Express compositeness as the existence of a divisor",
            "Move the test into a correlated EXISTS expression. It produces a boolean annotation for each candidate without materializing every candidate–divisor pair in the displayed result.",
            query(
              [numbers],
              "SELECT p.n,EXISTS (\n  SELECT 1 FROM numbers d WHERE d.n<p.n AND MOD(p.n,d.n)=0\n) AS is_composite\nFROM numbers p WHERE p.n<=20 ORDER BY p.n;",
              true,
            ),
            "2, 3, 5, 7, 11, 13, 17, 19 have is_composite = 0; 4 has a matching divisor 2.",
            "Candidate 2 has no tested smaller divisor, so EXISTS is false. That is the correct prime boundary behavior.",
            "Convert divisor rows into an existence decision.",
          ),
        ]
      : [
          stage(
            "Prove why large divisors are unnecessary",
            "If a composite number n = a×b had both factors larger than √n, their product would exceed n. Therefore at least one factor is at most √n. You only need to search that smaller side of a factor pair.",
            null,
            "For 12, checking 2 and 3 is enough; the factors 4 and 6 do not add new evidence. For 49, the divisor 7 is exactly on the boundary.",
            "The inequality must include equality. A strict d×d<n test would fail to detect square composites such as 49.",
            "Reduce the mathematical search space before changing SQL.",
          ),
          stage(
            "Generate the small divisor population separately",
            "The largest possible useful divisor for candidates up to 1000 is floor(√1000) = 31. Generate only 2 through 31 rather than reusing the full candidate relation.",
            query(
              [divisors],
              "SELECT MIN(d),MAX(d),COUNT(*) FROM divisors;",
              true,
            ),
            "The divisor relation contains thirty integers, 2 through 31.",
            "This population is only the possible divisors. The candidate population must still reach 1000.",
            "Create a separate compact relation for divisor trials.",
          ),
          stage(
            "Restrict each candidate to its own square-root boundary",
            "The global divisor set reaches 31, but small candidates need fewer tests. d*d<=p.n applies the per-candidate boundary and avoids floating-point square-root rounding concerns.",
            query(
              [numbers, divisors],
              "SELECT p.n AS candidate,d,MOD(p.n,d) AS remainder\nFROM numbers p JOIN divisors ON d*d<=p.n\nWHERE p.n=12 ORDER BY d;",
              true,
            ),
            "For 12 only d = 2 and d = 3 are tested; both divide it. For candidate 2, the joined divisor population is empty.",
            "An empty tested-divisor set for 2 is a reason to keep it, not to drop it with an inner-join-only solution.",
            "Apply the exact square-root cutoff to each candidate.",
          ),
        ]),
    stage(
      "Keep candidates for which no divisor exists",
      "NOT EXISTS reverses the composite test. It naturally keeps 2 and other candidates with no valid divisor, while discarding a candidate as soon as a factor is found.",
      query(
        ctes,
        `SELECT n FROM numbers p WHERE ${rejection} ORDER BY n;`,
        true,
      ),
      "The relation now contains the prime numbers, still as separate numeric rows. There are 168 primes up to 1000.",
      "Test 2, 4, 49, and 997: keep 2 and 997; reject 4 and 49.",
      "Filter the generated population through the absence-of-divisors rule.",
    ),
    stage(
      "Serialize primes only after filtering them",
      "GROUP_CONCAT turns the prime relation into one string. Its internal ORDER BY controls the order of values inside that string; an outer ORDER BY would only order the one result row.",
      query(
        ctes,
        `SELECT GROUP_CONCAT(n ORDER BY n SEPARATOR '&') AS primes\nFROM numbers p WHERE ${rejection};`,
        true,
      ),
      "The output begins 2&3&5&7 and ends with 997. The complete string has 642 characters, including separators.",
      "The separator is & with no surrounding spaces. A numeric ORDER BY is applied before concatenation.",
      "Convert the verified prime relation into the required single line.",
    ),
    stage(
      "Make the string-size limit explicit before the final query",
      "The completed code includes a session setting for the concatenation capacity. The current 642-character answer is small, but an explicit larger cap also accommodates extensions of the exercise. This setting does not change which numbers are prime.",
      null,
      "The complete solution uses SET SESSION group_concat_max_len = 10000 before the query.",
      "Keep output serialization settings separate from the mathematical filter when explaining the solution.",
      "Prepare the session setting used by the complete SQL.",
    ),
  ];
};

const validationCases = {
  "weather-observation-station-5": [
    "**Tied extremes:** use Ash and Elm as shortest names. The alphabetical winner is Ash regardless of input order.",
    "**One city only:** the same city wins both categories. The answer still contains the two required winner rows.",
  ],
  "binary-search-tree-1": [
    "**Single-node tree:** a node with no parent and no children must be Root, because root takes priority over leaf.",
    "**Branching parent:** a non-root node with two children appears once and is Inner; both childless children are Leaf.",
  ],
  "the-company": [
    "**Duplicate personnel:** repeat the same employee record. The employee headcount must not increase.",
    "**Missing level:** a company with no matching personnel at one level remains present with a zero at that level.",
    "**Text ordering:** C_1 precedes C_10, which precedes C_2.",
  ],
  "weather-observation-station-20": [
    "**Even population:** 10, 20, 30, 40 has median 25; returning only 20 or 30 is incorrect.",
    "**Odd population with duplicates:** 10, 20, 20, 30, 100 has median 20. Repeated values still occupy individual positions.",
    "**Single observation:** its median is that same observation, rounded only at the end.",
  ],
  "the-report": [
    "**Visibility boundary:** grade 8 keeps its name; grade 7 hides the name while retaining the row.",
    "**Two high-grade students:** within the same grade, names determine their order even when marks suggest the reverse.",
    "**Two low-grade students:** within the same grade, ascending marks determine the order of the NULL-name rows.",
  ],
  "full-score": [
    "**Repeated perfect attempts:** two full-score attempts on one challenge are one completion and do not qualify alone.",
    "**Different challenges:** one full score on each of two challenges qualifies; compare each attempt with its own difficulty target.",
    "**Tied completion counts:** the lower hacker_id appears first.",
  ],
  "harry-potter-and-wands": [
    "**Cheap evil wand:** it must never displace a more expensive eligible wand.",
    "**Equal minimum prices:** two eligible wands tied at their age-and-power minimum both survive.",
    "**Different comparison groups:** a cheap low-power wand does not eliminate a costly high-power wand.",
  ],
  challenges: [
    "**Shared maximum:** two authors at the maximum count both survive.",
    "**Shared lower count:** two authors sharing a count below the maximum are both excluded.",
    "**Unique lower count:** an author alone at a lower count is included.",
  ],
  "contest-leaderboard": [
    "**Repeated attempts:** scores 20 and 80 on one challenge contribute 80, not 100.",
    "**Equal scores on separate challenges:** best scores 55 and 55 contribute 110, not 55.",
    "**Zero total and tied totals:** zero is excluded; equal nonzero totals are ordered by ascending hacker_id.",
  ],
  "sql-projects": [
    "**Connected tasks:** January 1–2 and January 2–3 form the project January 1–3.",
    "**Gap:** January 6–7 is a separate one-day project and sorts before that two-day project.",
    "**Equal project lengths:** the earlier start date sorts first.",
  ],
  placements: [
    "**Friend earns more:** own offer 10 and friend offer 15 qualifies and returns the student’s name.",
    "**Friend earns less:** own offer 15 and friend offer 12 does not qualify.",
    "**Several qualifying students:** sort by the friends’ offers, even when the student-name order is different.",
  ],
  "symmetric-pairs": [
    "**Diagonal multiplicity:** a lone (3,3) is excluded; two (4,4) rows produce one output pair.",
    "**Missing reversal:** repeating (1,2) without any (2,1) does not create a symmetric pair.",
    "**Both orientations:** (1,2) and (2,1) produce only canonical output (1,2).",
  ],
  interviews: [
    "**Fact fanout:** submission rows (3,2) and (4,1), plus view rows (5,4) and (8,6), must sum to 7, 3, 13, 10—not doubled values.",
    "**Sparse source:** a contest with only positive view activity is retained with zero submission totals.",
    "**All-zero contest:** remove it only when every metric total is zero.",
  ],
  "15-days-of-learning-sql": [
    "**Late starter:** someone first submitting on March 2 is not consistent from day one, even if they submit every later date.",
    "**Missed middle date:** someone who skips March 2 may win March 3, but is no longer counted in the consistent population.",
    "**No initial streaks remain:** a date with submissions still appears with consistent = 0. A tied daily activity count chooses the lowest id.",
  ],
  "draw-the-triangle-1": [
    "**Endpoints:** the first line has 20 stars and the last line has 1.",
    "**Size and formatting:** exactly 20 rows and 210 total stars, with one space between stars and no trailing space.",
  ],
  "draw-the-triangle-2": [
    "**Endpoints:** the first line has 1 star and the last line has 20.",
    "**Size and formatting:** exactly 20 rows and 210 total stars, with one space between stars and no trailing space.",
  ],
  "print-prime-numbers": [
    "**Small boundaries:** include 2 and 3; exclude 1 and 4.",
    "**Square boundary:** reject 49 because 7×7 = 49. Keep the inclusive square-root divisor comparison.",
    "**Full serialization:** the result has 168 values, ends with 997, and has 642 characters including 167 ampersands.",
  ],
};

export function buildWalkthrough(question, kind) {
  const model = models[question.id];
  const specific = plans[question.id]?.(kind) || [];
  const finalCode =
    (question.id === "print-prime-numbers"
      ? "SET SESSION group_concat_max_len = 10000;\n\n"
      : "") + question[kind].code;
  const intro = step(
    `Start with the model: ${model[0].toLowerCase()}`,
    `${model[1]}\n\n**Before writing SQL:** identify the smallest piece of information one result row represents. Work through the small teaching example in the question panel by hand; this gives you an expected answer independent of the query.`,
    null,
    `Teaching example input:\n\n\`\`\`text\n${question.example.input}\n\`\`\`\n\nExpected final output:\n\n\`\`\`text\n${question.example.output}\n\`\`\``,
    "Explain what one final result row represents without naming a SQL keyword.",
    "Plan the result before choosing clauses.",
    model[2],
  );
  const finish = step(
    "Put the complete query together",
    `This is the complete **${kind} approach** from the preceding decisions. Compare it to the previous snapshot: preserve the input grain, the filters, and the tie rules while applying the final projection and ordering. The complete query is shown here so you do not have to assemble fragments from different steps.`,
    finalCode,
    `On the teaching example, expect:\n\n\`\`\`text\n${question.example.output}\n\`\`\`\n\n${question.example.explanation}`,
    "Trace a source row or generated value through every transformation. Can you explain its result, then predict what changes at a boundary, tie, or exception?",
    "Finish the required columns, ordering, and statement boundaries.",
  );
  const verify = step(
    "Check the result and reproduce the reasoning",
    `After checking the teaching example, work through these cases:\n\n${validationCases[question.id].map((text) => `- ${text}`).join("\n")}\n\n**Verification routine:** check the output column order, the result grain, filters, and every tie-breaker against the cited question brief. Read each intermediate SELECT and explain what rows it produces. Finally, close the code and rebuild the query from its decisions rather than memorizing its formatting.\n\n**Tradeoff:** ${question[kind].performance}`,
    null,
    "Each case above has a stated outcome. Predict that outcome first, then use it to distinguish a correct query from one that only happens to pass the original example.",
    "Which stage would fail first if a tie, repeated source row, or boundary value appeared? State the expected behavior before rerunning.",
    "Validate the assembled result; no additional SQL is required.",
  );
  return [intro, ...specific, finish, verify].map((s, index) => ({
    ...s,
    number: index + 1,
  }));
}
