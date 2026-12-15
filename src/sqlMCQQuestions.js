// Original MySQL MCQs, with separately identified public quiz/exercise links.
export function buildSQLQuestions(M, ref) {
  const mysql = (page, section) => ref(`MySQL 8.4 — ${section}`, `https://dev.mysql.com/doc/refman/8.4/en/${page}.html`, section);
  const strings = mysql("string-functions", "TRIM, REPLACE, SUBSTRING, LENGTH, CONCAT");
  const aggregates = mysql("aggregate-functions", "COUNT, SUM, AVG, and empty sets");
  const comparison = mysql("comparison-operators", "NULL comparisons, COALESCE, and IN");
  const nulls = mysql("working-with-null", "Working with NULL values");
  const flow = mysql("flow-control-functions", "CASE, IFNULL, and NULLIF");
  const create = mysql("create-table", "CREATE TABLE syntax");
  const like = mysql("create-table-like", "CREATE TABLE ... LIKE");
  const ctas = mysql("create-table-select", "CREATE TABLE ... SELECT");
  const jsonSearch = mysql("json-search-functions", "JSON_EXTRACT and unquoting operators");
  const jsonModify = mysql("json-modification-functions", "JSON_SET, JSON_INSERT, JSON_REPLACE");
  const jsonAttributes = mysql("json-attribute-functions", "JSON_TYPE and JSON_VALID");
  const join = mysql("join", "JOIN conditions and unmatched rows");
  const select = mysql("select", "WHERE, HAVING, ORDER BY, and LIMIT");
  const windows = mysql("window-function-descriptions", "ROW_NUMBER, RANK, and DENSE_RANK");
  const subqueries = mysql("subqueries", "Scalar and correlated subqueries");
  const example = (title, url) => [{title, url, relationship:"Related public quiz or exercise. This MCQ uses independently authored wording, data, choices, and explanations; it is not a HackerRank bank item."}];
  const zoo = (page, title) => example(`SQLZoo — ${title}`, `https://sqlzoo.net/wiki/${page}`);
  const bolt = (page, title) => example(`SQLBolt — ${title}`, `https://sqlbolt.com/lesson/${page}`);
  function Q(id, title, topic, prompt, choices, correct, steps, refs, settings = {}) {
    return M(`sql-mcq-${id}`, "sql", title, topic, prompt, choices, correct,
      steps.map((s, i) => `${i + 1}. ${s}`).join("\n"), steps.at(-1), refs,
      {level:"Intermediate", difficulty:"Medium", minutes:3,
       guideTopics:[topic, "MySQL syntax and platform-specific behavior"], ...settings});
  }
  function O(id, title, topic, query, answers, correct, reasons, steps, refs, settings = {}) {
    const {setup = "", rows, portable = false, ...rest} = settings;
    const prompt = "What does this MySQL query return? Options separate columns with `|` and rows with `;`.\n\n" +
      (setup ? "Use exactly these rows:\n\n```sql\n" + setup + "\n```\n\n" : "") +
      "```sql\n" + query + "\n```";
    return Q(id,title,topic,prompt,answers.map((a,i)=>["`"+a+"`",reasons[i]]),correct,steps,refs,
      {...rest, sqlCheck: rows ? {setup,query,expectedRows:rows,portable} : undefined});
  }
  const amounts = "CREATE TABLE payments (amount INT);\nINSERT INTO payments VALUES (10), (NULL), (20), (10);";
  const staff = "CREATE TABLE staff (team VARCHAR(10), pay INT);\nINSERT INTO staff VALUES ('A', 10), ('A', 20), ('B', 8);";
  const departments = "CREATE TABLE departments (id INT PRIMARY KEY);\nCREATE TABLE employees (id INT PRIMARY KEY, department_id INT);\nINSERT INTO departments VALUES (1), (2);\nINSERT INTO employees VALUES (10, 1), (11, 1);";
  return [
    O("trim-spaces", "Trim boundary spaces", "String functions",
      "SELECT TRIM('  red blue  ');", ["redblue","red blue","  red blue","An error"], "b",
      ["TRIM does not remove internal spaces.","Correct. Only boundary spaces are removed.","TRIM removes both boundaries by default.","This is valid MySQL syntax."],
      ["Start with two leading and two trailing spaces.","TRIM without a mode removes spaces from both ends.","The space between red and blue remains."], [strings], {rows:[["red blue"]],portable:true}),

    O("trim-leading", "Use the LEADING TRIM syntax", "String functions",
      "SELECT TRIM(LEADING 'x' FROM 'xxboxx');", ["bo","boxx","xxbo","box"], "b",
      ["Trailing characters are not removed in LEADING mode.","Correct. Remove the two leading x characters only.","This would remove the opposite boundary.","The trailing x characters are retained."],
      ["LEADING selects only the start of the string.","Repeated x prefixes are removed until the first different character.","The remaining string is boxx; MySQL uses FROM in this form."], [strings]),

    O("replace-all", "Replace every matching substring", "String functions",
      "SELECT REPLACE('red-red-blue', 'red', 'green');", ["green-red-blue","green-green-blue","red-red-green","green green blue"], "b",
      ["REPLACE replaces all occurrences, not just the first.","Correct. Both red substrings match.","The search substring is red, not blue.","The hyphens are not part of the replacement."],
      ["Find each exact red substring.","Replace each with green, leaving other characters intact.","REPLACE changes matching text anywhere, whereas TRIM works at boundaries."], [strings], {rows:[["green-green-blue"]],portable:true}),

    O("replace-case", "Match case in MySQL REPLACE", "String functions",
      "SELECT REPLACE('Cat cat CAT', 'cat', 'dog');", ["dog dog dog","Cat dog CAT","Cat cat dog","dog cat CAT"], "b",
      ["REPLACE searches case-sensitively.","Correct. Only the lowercase occurrence matches.","Uppercase CAT is not an exact match.","Capitalized Cat is not an exact match."],
      ["The search text is lowercase cat.","MySQL REPLACE uses a case-sensitive search.","The other case variants remain unchanged."], [strings], {rows:[["Cat dog CAT"]],portable:true}),

    O("substring-position", "Count SUBSTRING positions from one", "String functions",
      "SELECT SUBSTRING('database', 2, 3);", ["dat","tab","ata","atabase"], "c",
      ["That starts at position 1.","That treats position 2 as if it were zero-based.","Correct. Start at a and take three characters.","That omits the requested length."],
      ["MySQL numbers the first character as position 1.","Position 2 is a.","Take three characters from there: ata."], [strings], {rows:[["ata"]],portable:true}),

    O("substring-negative", "Read SUBSTRING from the end", "String functions",
      "SELECT SUBSTRING('database', -4, 3);", ["dat","bas","ase","base"], "b",
      ["Negative positions count from the end.","Correct. Start four characters from the end and take three.","That starts three characters from the end.","The requested length is three, not four."],
      ["The last four characters are base.","A start of -4 points to b.","The length of 3 returns bas."], [strings], {rows:[["bas"]],portable:true}),

    Q("character-bytes", "Distinguish character count from byte length", "MySQL dialect details",
      "A utf8mb4 string contains exactly one precomposed é character (U+00E9). Which pair is returned by `CHAR_LENGTH(value), LENGTH(value)` for that string?",
      [["1, 1","Its UTF-8 encoding uses more than one byte."],["2, 2","Character count is not byte count."],["1, 2","Correct. One character is encoded as two UTF-8 bytes."],["2, 1","These counts are reversed."]], "c",
      ["The question specifies utf8mb4, so encoding is known.","CHAR_LENGTH counts characters; LENGTH counts bytes.","Use CHAR_LENGTH for names measured in characters."], [strings]),

    Q("concat-null", "Predict CONCAT with a NULL argument", "String functions",
      "In MySQL, what is the result of `CONCAT('Order ', NULL, '!')`?",
      [["Order !","MySQL CONCAT does not silently skip NULL."],["Order NULL!","SQL NULL is not the text NULL."],["NULL (the SQL value)","Correct. A NULL argument makes this CONCAT return NULL."],["An empty string","NULL and the empty string differ."]], "c",
      ["Inspect every CONCAT argument for SQL NULL.","MySQL CONCAT returns NULL if any argument is NULL.","If a missing value should be blank, replace it explicitly with COALESCE or IFNULL first."], [strings]),

    O("count-null", "Compare COUNT star and COUNT column", "Aggregate functions",
      "SELECT COUNT(*), COUNT(amount) FROM payments;", ["4 | 4","3 | 3","4 | 3","3 | 4"], "c",
      ["COUNT(amount) skips NULL.","COUNT(*) includes every row.","Correct. Four rows contain three non-NULL amounts.","The meanings are reversed."],
      ["There are four input rows.","Only three amount cells are non-NULL.","COUNT(*) counts rows; COUNT(column) counts non-NULL values."], [aggregates], {setup:amounts,rows:[[4,3]],portable:true,publicExamples:zoo("SUM_and_COUNT_Quiz","SUM and COUNT Quiz")}),

    O("count-distinct", "Count distinct non-NULL values", "Aggregate functions",
      "SELECT COUNT(DISTINCT amount) FROM payments;", ["4","3","2","1"], "c",
      ["Repeated values are collapsed.","NULL does not become an extra counted value.","Correct. The distinct non-NULL values are 10 and 20.","There are two distinct values."],
      ["Ignore the NULL value.","Collapse the repeated 10 values.","COUNT(DISTINCT amount) counts the remaining distinct values."], [aggregates], {setup:amounts,rows:[[2]],portable:true}),

    O("empty-aggregates", "Return an aggregate row when nothing matches", "No matching rows",
      "SELECT COUNT(*), SUM(amount) FROM payments WHERE amount > 100;", ["No rows","0 | 0","NULL | NULL","0 | NULL"], "d",
      ["An aggregate without GROUP BY still produces its single summary row.","SUM of an empty set is NULL in MySQL.","COUNT of an empty set is zero.","Correct. The single summary row contains zero and NULL."],
      ["WHERE removes every input row.","Without GROUP BY, the query still produces one aggregate row.","COUNT returns 0 while SUM returns NULL; empty input and no output row are different."], [aggregates], {setup:amounts,rows:[[0,null]],portable:true}),

    O("coalesce-empty-sum", "Show zero for an empty total", "No matching rows",
      "SELECT COALESCE(SUM(amount), 0) FROM payments WHERE amount > 100;", ["No rows","NULL","0","100"], "c",
      ["The ungrouped aggregate produces a row.","COALESCE supplies the fallback.","Correct. The empty SUM becomes zero.","The filter value is not data to add."],
      ["SUM has no matching values and returns NULL.","COALESCE selects the first non-NULL argument.","Wrap the aggregate with COALESCE when the desired empty total is zero."], [aggregates,comparison], {setup:amounts,rows:[[0]],portable:true}),

    O("avg-null", "Use the right denominator for AVG", "Aggregate functions",
      "SELECT AVG(amount) FROM (SELECT 10 AS amount UNION ALL SELECT NULL UNION ALL SELECT 20) AS sample;", ["10","15","30","NULL"], "b",
      ["AVG does not treat NULL as a third zero.","Correct. It averages 10 and 20 only.","That is the sum, not the average.","Non-NULL values are available."],
      ["Exclude the NULL amount from the calculation.","Add 10 and 20, then divide by two non-NULL values.","If NULL must count as zero, replace it before AVG; that changes the question being answered."], [aggregates], {rows:[[15]],portable:true}),

    O("grouped-empty", "Know when GROUP BY returns no rows", "No matching rows",
      "SELECT team, COALESCE(SUM(pay), 0) FROM staff WHERE pay > 100 GROUP BY team;", ["A | 0 ; B | 0","NULL | 0","No rows","0"], "c",
      ["Filtering removes the rows before groups are formed.","There is no group to produce this row.","Correct. COALESCE cannot create missing groups.","The query has no aggregate output group."],
      ["WHERE discards every staff row.","GROUP BY therefore forms no team groups.","COALESCE changes a NULL value in an existing output row; it does not invent absent groups. Use a driving team table and LEFT JOIN to retain teams."], [aggregates,select], {setup:staff,rows:[],portable:true}),

    Q("is-null", "Test SQL NULL correctly", "NULL handling",
      "Which WHERE condition selects staff rows whose manager_id is missing?",
      [["`manager_id = NULL`","Equality with NULL evaluates to unknown."],["`manager_id IS NULL`","Correct. IS NULL is the missing-value predicate."],["`manager_id = 'NULL'`","This compares with text, not SQL NULL."],["`manager_id <> NULL`","Inequality with NULL is also unknown."]], "b",
      ["SQL NULL represents missing or unknown data.","An ordinary comparison with NULL does not evaluate to true.","Use IS NULL or IS NOT NULL to test missingness."], [nulls], {publicExamples:bolt("select_queries_with_nulls","A short note on NULLs")}),

    Q("null-safe", "Use MySQL NULL-safe equality", "MySQL dialect details",
      "What does MySQL return for `NULL <=> NULL, 7 <=> NULL`?",
      [["NULL, NULL","That describes ordinary equality, not <=>."],["1, 1","A non-NULL value is not NULL-safe equal to NULL."],["1, 0","Correct. Two NULLs compare equal; exactly one NULL compares unequal."],["0, 0","Two NULL operands are NULL-safe equal."]], "c",
      ["Identify the MySQL-specific <=> operator.","It returns a true/false result even with NULL operands.","Do not substitute = when NULL-safe equality is required."], [comparison]),

    O("coalesce-first", "Choose the first non-NULL fallback", "NULL handling",
      "SELECT COALESCE(NULL, 0, 9);", ["NULL","9","0","An error"], "c",
      ["COALESCE continues past the first NULL.","It stops at 0 before reaching 9.","Correct. Zero is non-NULL.","All three arguments are valid."],
      ["Read COALESCE arguments from left to right.","Skip NULL, then stop at 0.","Zero and an empty string are values, not automatically missing data."], [comparison], {rows:[[0]],portable:true,publicExamples:zoo("Using_Null_Quiz","Using Null Quiz")}),

    O("nullif-ifnull", "Distinguish NULLIF from IFNULL", "NULL handling",
      "SELECT NULLIF(4, 4), IFNULL(NULL, 4);", ["4 | NULL","NULL | 4","4 | 4","NULL | NULL"], "b",
      ["The function roles are reversed.","Correct. Equal values become NULL; a NULL input receives a fallback.","NULLIF returns NULL for equal arguments.","IFNULL replaces its NULL first argument."],
      ["NULLIF(a,b) returns NULL when a equals b.","IFNULL(a,b) returns b when a is NULL.","Read the full function name; these functions solve different problems."], [flow], {rows:[[null,4]],portable:true}),

    O("not-in-null", "Avoid the NOT IN NULL trap", "NULL handling",
      "SELECT 5 NOT IN (2, NULL);", ["1","0","NULL","An error"], "c",
      ["The NULL comparison prevents a true NOT IN result.","5 does not equal 2, but the other comparison is unknown.","Correct. The result is unknown, represented by NULL.","NULL in a list is legal."],
      ["5 differs from 2, but comparison with NULL is unknown.","NOT does not turn unknown into true.","A WHERE condition requires true, so this expression would not retain a row. For exclusion queries, consider NOT EXISTS or remove unwanted NULLs."], [comparison], {rows:[[null]],portable:true}),

    Q("create-definition", "Write a valid CREATE TABLE", "CREATE TABLE",
      "Which statement creates a MySQL table with an integer primary key and a required name of up to 60 characters?",
      [["`CREATE TABLE labels (id INT PRIMARY KEY, name VARCHAR(60) NOT NULL);`","Correct. Types and constraints belong to their column definitions."],
       ["`CREATE labels TABLE (id INT, name VARCHAR 60);`","The CREATE TABLE keywords and VARCHAR parentheses are wrong."],
       ["`CREATE TABLE labels (id PRIMARY KEY, name VARCHAR(60) NOT NULL);`","id needs a data type."],
       ["`CREATE TABLE labels id INT PRIMARY KEY, name VARCHAR(60);`","The column definition list needs parentheses, and name is not required here."]], "a",
      ["Start with CREATE TABLE and the table name.","Put typed column definitions inside parentheses.","PRIMARY KEY identifies the key; NOT NULL makes name required."], [create], {publicExamples:bolt("creating_tables","Creating tables")}),

    Q("create-like", "Clone a table structure with LIKE", "CREATE TABLE LIKE",
      "In MySQL, which statement makes an empty structural copy of an existing table named orders?",
      [["`CREATE TABLE archive AS orders;`","AS requires a query in CREATE TABLE ... SELECT."],["`CREATE TABLE archive LIKE orders;`","Correct. This copies supported table structure without copying data."],["`SELECT * INTO archive FROM orders;`","That is not MySQL’s table-creation syntax."],["`CREATE TABLE archive FROM orders;`","FROM alone does not express a structural copy."]], "b",
      ["Choose the structure-copy form, CREATE TABLE ... LIKE.","The new table is initially empty.","Verify the copied attributes you need; this is not a complete clone of every database object."], [like]),

    Q("create-like-attributes", "Know what CREATE TABLE LIKE copies", "CREATE TABLE LIKE",
      "Select TWO attributes copied by MySQL `CREATE TABLE copy LIKE original` for an ordinary base table.",
      [["Column definitions","Correct. Columns are part of the copied structure."],["All existing data rows","The new table is empty."],["Indexes","Correct. Index definitions are copied."],["Foreign key definitions","MySQL does not preserve foreign key definitions in this form."]], "ac",
      ["LIKE copies the table’s column definitions and indexes.","It does not copy its rows or foreign key definitions.","A structural copy still needs review before it is used as a full replacement."], [like]),

    Q("create-select-indexes", "Separate copying rows from copying indexes", "CREATE TABLE",
      "What is true of `CREATE TABLE snapshot AS SELECT id, total FROM orders;` in MySQL, with no extra definitions?",
      [["It copies every index from orders.","Indexes are not automatically copied by this form."],["It copies the selected rows and does not automatically create their source indexes.","Correct. Define desired indexes separately or in supported table definitions."],["It always creates an empty table.","The SELECT result is inserted."],["It creates a live view that follows future source changes.","This creates a table, not a view."]], "b",
      ["The SELECT supplies both selected columns and rows.","Source indexes are not automatically recreated.","Use LIKE for structural copying, SELECT for result copying, and explicit index definitions when needed."], [ctas]),

    Q("create-if-not-exists", "Understand IF NOT EXISTS", "CREATE TABLE",
      "A table accounts already exists with the wrong columns. What does `CREATE TABLE IF NOT EXISTS accounts (id INT);` do to fix its schema?",
      [["It adds any missing columns.","CREATE TABLE is not a schema migration command."],["It replaces the table and keeps its rows.","This clause does not replace an existing table."],["It leaves the existing schema unchanged.","Correct. It suppresses the table-already-exists error; it does not reconcile definitions."],["It converts accounts into a view.","No view is created."]], "c",
      ["IF NOT EXISTS checks whether the table is already present.","It does not compare or repair the existing column layout.","Use a deliberate ALTER TABLE migration when an existing schema must change."], [create]),

    Q("json-extract-string", "Keep JSON strings distinct from SQL text", "JSON functions",
      "For `JSON_EXTRACT('{\"name\":\"Mira\"}', '$.name')`, which description is correct?",
      [["It returns a JSON string value, displayed with double quotes around Mira.","Correct. JSON_EXTRACT retains JSON typing."],["It always returns unquoted SQL text.","Explicit unquoting is needed for that representation."],["It returns the entire object.","The path selects name only."],["It returns SQL NULL because paths cannot select strings.","A valid matching path can select a string."]], "a",
      ["The root path $ identifies the JSON document.",".name selects that property’s JSON value.","Use JSON_UNQUOTE or ->> when unquoted text is required."], [jsonSearch]),

    Q("json-unquote", "Choose two unquoted JSON access forms", "JSON functions",
      "profiles.doc is a MySQL JSON column. Select TWO expressions that return an existing string name property as unquoted SQL text.",
      [["`JSON_EXTRACT(doc, '$.name')`","This retains the JSON string representation."],["`doc->>'$.name'`","Correct. ->> performs extraction followed by unquoting."],["`JSON_UNQUOTE(JSON_EXTRACT(doc, '$.name'))`","Correct. This explicitly extracts and unquotes."],["`doc->'$.name'`","The single-arrow extraction retains JSON typing."]], "bc",
      ["First select the name property.","Then remove JSON string quoting when text is needed.","In MySQL, ->> is shorthand for JSON_UNQUOTE(JSON_EXTRACT(...)) for this column/path form."], [jsonSearch]),

    Q("json-missing", "Handle a missing JSON path", "JSON functions",
      "What is returned by `JSON_EXTRACT('{\"active\":true}', '$.missing')`?",
      [["The text missing","A path is not a fallback string."],["An empty JSON object","Missing fields are not manufactured."],["SQL NULL","Correct. No value matches this valid path."],["Always a syntax error","A valid path is allowed to match nothing."]], "c",
      ["The document and path are valid.","No missing property is present.","A missing path returns SQL NULL; malformed JSON or an invalid path can instead cause an error."], [jsonSearch]),

    Q("json-null-type", "Distinguish JSON null from SQL NULL", "JSON functions",
      "What does `JSON_TYPE(JSON_EXTRACT('{\"x\":null}', '$.x'))` return in MySQL?",
      [["The SQL value NULL","The selected value exists and is JSON null."],["The SQL text 'NULL'","Correct. JSON_TYPE names the JSON null type with this string."],["The SQL text 'STRING'","JSON null is not the string null."],["The SQL text 'OBJECT'","The selected value is not its containing object."]], "b",
      ["The x property exists and contains the JSON null literal.","JSON_TYPE returns its type name as SQL text.","JSON null, the string null, a missing path, and SQL NULL are different cases."], [jsonSearch,jsonAttributes]),

    Q("json-set-insert-replace", "Choose the right JSON update function", "JSON functions",
      "Which MySQL function both changes an existing path and adds a missing object property?",
      [["`JSON_INSERT`","It inserts missing paths but does not replace existing values."],["`JSON_REPLACE`","It replaces existing paths but does not add missing ones."],["`JSON_SET`","Correct. It combines replacement and addition behavior."],["`JSON_EXTRACT`","Extraction reads values rather than changing them."]], "c",
      ["Decide whether the path already exists.","INSERT handles missing paths; REPLACE handles existing ones.","SET handles both cases. These functions return a modified document; persist it with UPDATE when desired."], [jsonModify]),

    Q("json-valid", "Validate JSON text before extracting", "JSON functions",
      "Which pair is returned by `JSON_VALID('plain'), JSON_VALID('\"plain\"')`?",
      [["1, 1","An unquoted bare word is not valid JSON."],["0, 1","Correct. The second argument is a valid JSON string document."],["1, 0","JSON string values require their double quotes."],["An error for both inputs","JSON_VALID reports validity instead of parsing both as extraction requests."]], "b",
      ["SQL single quotes delimit each input string.","JSON has its own syntax inside that string.","A JSON string document includes JSON double quotes; SQL quoting alone is not enough."], [jsonAttributes]),

    O("having-groups", "Filter aggregate groups with HAVING", "Grouping and HAVING",
      "SELECT team, SUM(pay) AS total FROM staff GROUP BY team HAVING SUM(pay) >= 20 ORDER BY team;", ["A | 30","A | 20","A | 30 ; B | 8","No rows"], "a",
      ["Correct. Only team A’s grouped total meets the condition.","The total includes both A rows.","B is removed by HAVING.","A’s total is at least 20."],
      ["Group the rows by team.","Compute A=30 and B=8.","HAVING filters those aggregate results; WHERE filters source rows before grouping."], [select,aggregates], {setup:staff,rows:[["A",30]],portable:true,priority:"Supplementary",publicExamples:bolt("select_queries_with_aggregates_pt_2","Queries with aggregates, part 2")}),

    O("left-count-zero", "Count zero matches after a LEFT JOIN", "Joins and missing matches",
      "SELECT d.id, COUNT(e.id) FROM departments d LEFT JOIN employees e ON e.department_id = d.id GROUP BY d.id ORDER BY d.id;", ["1 | 2","1 | 2 ; 2 | 1","1 | 2 ; 2 | 0","1 | 1 ; 2 | 0"], "c",
      ["LEFT JOIN preserves department 2.","COUNT(e.id) ignores the unmatched NULL placeholder.","Correct. The unmatched department has zero employee ids.","Department 1 has two matching employees."],
      ["Start from departments so every department can appear.","The unmatched department receives NULL employee columns.","Count the non-NULL child key to show zero; COUNT(*) would count its placeholder row."], [join,aggregates], {setup:departments,rows:[[1,2],[2,0]],portable:true,priority:"Supplementary"}),

    O("join-where-trap", "Preserve unmatched rows when filtering a join", "Joins and missing matches",
      "SELECT d.id FROM departments d LEFT JOIN employees e ON e.department_id = d.id WHERE e.id > 10 ORDER BY d.id;", ["1 ; 2","1","2","No rows"], "b",
      ["Department 2’s NULL e.id does not satisfy the WHERE comparison.","Correct. Only the row matched to employee 11 survives.","The unmatched row is filtered out.","Employee 11 satisfies the predicate."],
      ["LEFT JOIN first creates an unmatched NULL row for department 2.","WHERE e.id > 10 then removes that row.","Put a child-side match restriction in ON when unmatched parents should still be kept."], [join], {setup:departments,rows:[[1]],portable:true,priority:"Supplementary"}),

    Q("join-key", "Join a detail row to its parent", "Joins and missing matches",
      "orders(id, customer_name) has one row per order. items(order_id, product) has its line items. Which JOIN condition attaches each item to its own order?",
      [["`orders JOIN items ON orders.id = items.order_id`","Correct. The item’s foreign reference matches the parent identifier."],["`orders JOIN items ON orders.id = items.product`","A product is not the order reference."],["`orders JOIN items ON orders.customer_name = items.product`","These fields do not represent the same relationship."],["`orders CROSS JOIN items` without a condition","This pairs every order with every item."]], "a",
      ["Identify the parent key: orders.id.","Identify the child reference: items.order_id.","Join matching relationship keys; shared-looking values alone do not establish a relationship."], [join], {priority:"Supplementary",publicExamples:zoo("JOIN_Quiz","JOIN Quiz")}),

    O("like-suffix", "Match either of two suffixes", "Filtering and patterns",
      "SELECT name FROM places WHERE name LIKE '%a' OR name LIKE '%n' ORDER BY name;", ["Alma ; Berlin ; Lima","Alma ; Lima","Berlin","No rows"], "a",
      ["Correct. Each row ends with a or n.","Berlin satisfies the second condition.","The a-ending names satisfy the first condition.","OR requires only one matching suffix."],
      ["A leading % allows any prefix before the final character.","Write a complete LIKE predicate on both sides of OR.","Use OR for alternative suffixes; AND would require both endings at once."], [mysql("string-comparison-functions","LIKE patterns")], {setup:"CREATE TABLE places (name VARCHAR(20));\nINSERT INTO places VALUES ('Alma'), ('Berlin'), ('Lima'), ('Oslo');",rows:[["Alma"],["Berlin"],["Lima"]],portable:true,priority:"Supplementary",publicExamples:zoo("SELECT_Quiz","SELECT Quiz")}),

    O("correlated-min", "Keep ties for the smallest value per group", "Subqueries",
      "SELECT x.team, x.pay FROM staff x WHERE x.pay = (SELECT MIN(y.pay) FROM staff y WHERE y.team = x.team) ORDER BY x.team;", ["A | 10 ; B | 8","B | 8","A | 20 ; B | 8","A | 10"], "a",
      ["Correct. The subquery computes a minimum for the current outer team.","That would use the overall minimum only.","Team A’s minimum is 10.","Team B also has its own minimum."],
      ["For each outer row, restrict the inner query to that row’s team.","Compare its pay with that team’s minimum.","Correlation keeps groups separate; equality to the minimum retains every tied minimum if ties exist."], [subqueries,aggregates], {setup:staff,rows:[["A",10],["B",8]],portable:true,priority:"Supplementary",publicExamples:zoo("Nested_SELECT_Quiz","Nested SELECT Quiz")}),

    Q("row-number-ties", "Make a top-row choice deterministic", "Window functions",
      "You need exactly one latest event per account. created_at can tie and id is unique. Which window expression chooses deterministically?",
      [["`ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY created_at DESC, id DESC)`","Correct. The unique id breaks timestamp ties."],["`ROW_NUMBER() OVER (PARTITION BY account_id)`","Without ordering, the selected row is not defined by recency."],["`RANK() OVER (PARTITION BY account_id ORDER BY created_at DESC)`","Tied latest events can all receive rank 1."],["`ROW_NUMBER() OVER (ORDER BY created_at DESC)`","This numbers all accounts together."]], "a",
      ["PARTITION BY restarts numbering for each account.","Order newest timestamps first, then use a unique tie-breaker.","Filter row number 1 in an outer query or CTE to keep exactly one row per account."], [windows], {priority:"Supplementary"}),

    O("dense-rank", "Distinguish dense rank from rank", "Window functions",
      "SELECT score, DENSE_RANK() OVER (ORDER BY score DESC) AS r FROM scores ORDER BY score DESC;", ["90 | 1 ; 90 | 2 ; 70 | 3","90 | 1 ; 90 | 1 ; 70 | 3","90 | 1 ; 90 | 1 ; 70 | 2","90 | 2 ; 90 | 2 ; 70 | 1"], "c",
      ["That resembles row numbering, not shared ranks.","That is the gap behavior of RANK.","Correct. Ties share a rank and the next rank has no gap.","The ordering puts the highest score first."],
      ["Both 90 scores are peers under this window order.","They share rank 1.","DENSE_RANK gives 70 rank 2; RANK would give rank 3."], [windows], {setup:"CREATE TABLE scores (score INT);\nINSERT INTO scores VALUES (90), (90), (70);",rows:[[90,1],[90,1],[70,2]],portable:true,priority:"Supplementary"}),

    O("union-all", "Preserve duplicates with UNION ALL", "Sets and expressions",
      "SELECT 2 AS value UNION ALL SELECT 2;", ["2","2 ; 2","4","No rows"], "b",
      ["UNION without ALL would remove the duplicate.","Correct. Both input rows are kept.","Combining rows does not add their numeric values.","Both branches produce a row."],
      ["Each SELECT produces the value 2 once.","UNION ALL appends both rows without duplicate removal.","Use UNION when duplicate removal is desired; do not confuse it with aggregation."], [mysql("union","UNION and UNION ALL")], {rows:[[2],[2]],portable:true,priority:"Supplementary"}),

    O("conditional-count", "Count matches without counting false values", "Sets and expressions",
      "SELECT COUNT(CASE WHEN pay >= 20 THEN 1 END), SUM(CASE WHEN pay >= 20 THEN 1 ELSE 0 END) FROM staff;", ["3 | 1","1 | 1","1 | 3","0 | 1"], "b",
      ["The CASE has no ELSE, so nonmatches become NULL in COUNT.","Correct. Both expressions count the one matching row here.","The SUM adds one zero or one per row.","The pay=20 row matches."],
      ["Only one staff row has pay at least 20.","COUNT skips the NULL produced for the other rows.","An ELSE 0 inside COUNT would count false rows too, because zero is non-NULL. Empty-input behavior still differs between COUNT and SUM."], [flow,aggregates], {setup:staff,rows:[[1,1]],portable:true,priority:"Supplementary"}),
  ];
}
