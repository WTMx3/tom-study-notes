# Tom's Notes — SQL question briefs

Requirements extracted and paraphrased from 17 official HackerRank problems. Each brief cites its source.

# Weather Observation Station 5

## Question brief

Identify both extremes of city-name length in the station records and report the winning city at each extreme.

### Inputs and relationships

- STATION supplies city names; the latitude, longitude, state, and identifier fields are not needed for this task.

```text
STATION(ID, CITY, STATE, LAT_N, LONG_W)
```

### Required output

1. CITY
2. Character count of CITY

**Ordering:** Return the shortest-name winner, followed by the longest-name winner.

### Important requirements

- When several cities have the same extreme length, select the alphabetically earliest name.
- The problem explicitly permits two separate SQL statements.

Paraphrased from [HackerRank — Weather Observation Station 5](https://www.hackerrank.com/challenges/weather-observation-station-5/problem). Reviewed December 14, 2026.


---

# Binary Tree Nodes

## Question brief

Determine each tree node’s structural role from its parent relationship.

### Inputs and relationships

- BST.N identifies a node; BST.P identifies that node’s parent.

```text
BST(N, P) — node value and nullable parent value
```

### Required output

1. N
2. One label: Root, Leaf, or Inner

**Ordering:** Sort by the node value, ascending.

### Important requirements

- Root identifies the tree’s top node.
- Leaf identifies a node with no children.
- Inner identifies a node that is neither the root nor a leaf.

Paraphrased from [HackerRank — Binary Tree Nodes](https://www.hackerrank.com/challenges/binary-search-tree-1/problem). Reviewed December 14, 2026.


---

# New Companies

## Question brief

Produce an organization-size report for each company, covering all four personnel levels.

### Inputs and relationships

- Company holds the company identifier and founder.
- Lead_Manager, Senior_Manager, Manager, and Employee hold their level’s identifiers and company associations; lower levels also record their reporting chain.

```text
Company(company_code, founder)
Lead_Manager(lead_manager_code, company_code)
Senior_Manager(senior_manager_code, lead_manager_code, company_code)
Manager(manager_code, senior_manager_code, lead_manager_code, company_code)
Employee(employee_code, manager_code, senior_manager_code, lead_manager_code, company_code)
```

### Required output

1. company_code
2. founder
3. Lead-manager count
4. Senior-manager count
5. Manager count
6. Employee count

**Ordering:** Sort company_code as text, ascending—not by the numeric-looking suffix.

### Important requirements

- Source tables may contain repeated records; a repeated person should not inflate a headcount.

Paraphrased from [HackerRank — New Companies](https://www.hackerrank.com/challenges/the-company/problem). Reviewed December 14, 2026.


---

# Weather Observation Station 20

## Question brief

Calculate the median of the northern latitude observations.

### Inputs and relationships

- Use LAT_N from STATION. LAT_N represents northern latitude; LONG_W represents western longitude.

```text
STATION(ID, CITY, STATE, LAT_N, LONG_W)
```

### Required output

1. One numeric value: the median LAT_N, rounded to 4 decimal places

**Ordering:** The output is a single aggregate result, so row ordering is not applicable.

### Important requirements

- The target statistic is the median rather than the arithmetic mean.

Paraphrased from [HackerRank — Weather Observation Station 20](https://www.hackerrank.com/challenges/weather-observation-station-20/problem). Reviewed December 14, 2026.


---

# The Report

## Question brief

Create a student grade report while suppressing the names associated with lower grades.

### Inputs and relationships

- Students provides the student identifier, name, and marks.
- Grades supplies grade numbers and their inclusive mark ranges.

```text
Students(ID, Name, Marks)
Grades(Grade, Min_Mark, Max_Mark)
```

### Required output

1. Name, with NULL substituted below grade 8
2. Grade
3. Marks

**Ordering:** Grade descending. Within grades 8–10, use name alphabetically; within grades 1–7, use marks ascending.

### Important requirements

- Students below grade 8 remain in the result; only their displayed names are hidden.
- Determine the grade using the supplied grade bands.

Paraphrased from [HackerRank — The Report](https://www.hackerrank.com/challenges/the-report/problem). Reviewed December 14, 2026.


---

# Top Competitors

## Question brief

Find contest participants who earned the maximum available score on at least two different challenges.

### Inputs and relationships

- Submissions identifies the participant, challenge, and achieved score.
- Challenges associates each challenge with a difficulty level; Difficulty supplies that level’s full score. Hackers supplies participant names.

```text
Hackers(hacker_id, name)
Difficulty(difficulty_level, score)
Challenges(challenge_id, hacker_id, difficulty_level)
Submissions(submission_id, hacker_id, challenge_id, score)
```

### Required output

1. hacker_id
2. name

**Ordering:** Number of full-score challenges descending, then hacker_id ascending.

### Important requirements

- A full score depends on the challenge’s difficulty level.
- Qualification requires more than one challenge; the count used for sorting is not an output column.

Paraphrased from [HackerRank — Top Competitors](https://www.hackerrank.com/challenges/full-score/problem). Reviewed December 14, 2026.


---

# Ollivander's Inventory

## Question brief

Find the least costly eligible wands for each combination of age and power.

### Inputs and relationships

- Wands provides id, code, coins_needed, and power.
- Wands_Property associates code with age and is_evil. Code and age have a one-to-one mapping.

```text
Wands(id, code, coins_needed, power)
Wands_Property(code, age, is_evil)
```

### Required output

1. id
2. age
3. coins_needed
4. power

**Ordering:** Power descending, then age descending.

### Important requirements

- Only is_evil = 0 is eligible.
- Minimize price within the age-and-power group, not across the entire inventory.

Paraphrased from [HackerRank — Ollivander's Inventory](https://www.hackerrank.com/challenges/harry-potter-and-wands/problem). Reviewed December 14, 2026.


---

# Challenges

## Question brief

Report the number of challenges authored by each qualifying hacker, applying a special rule for shared counts.

### Inputs and relationships

- Hackers gives names and identifiers.
- Challenges.hacker_id identifies the challenge author.

```text
Hackers(hacker_id, name)
Challenges(challenge_id, hacker_id)
```

### Required output

1. hacker_id
2. name
3. Number of authored challenges

**Ordering:** Authored count descending, then hacker_id ascending.

### Important requirements

- Keep every author whose count equals the overall maximum.
- For a count below that maximum, keep the author only when no other author has the same count.

Paraphrased from [HackerRank — Challenges](https://www.hackerrank.com/challenges/challenges/problem). Reviewed December 14, 2026.


---

# Contest Leaderboard

## Question brief

Compute each participant’s total from their best result on each challenge.

### Inputs and relationships

- Submissions records attempts, participant identifiers, challenge identifiers, and scores.
- Hackers maps participant identifiers to names.

```text
Hackers(hacker_id, name)
Submissions(submission_id, hacker_id, challenge_id, score)
```

### Required output

1. hacker_id
2. name
3. Total score

**Ordering:** Total score descending, then hacker_id ascending.

### Important requirements

- For each participant–challenge combination, only its maximum score contributes to the total.
- Omit participants whose resulting total is zero.

Paraphrased from [HackerRank — Contest Leaderboard](https://www.hackerrank.com/challenges/contest-leaderboard/problem). Reviewed December 14, 2026.


---

# SQL Project Planning

## Question brief

Combine consecutive daily tasks into projects and report each project’s overall date boundaries.

### Inputs and relationships

- Projects contains Task_ID, Start_Date, and End_Date.
- Every task spans exactly one day. Consecutive task end dates identify tasks belonging to one project.

```text
Projects(Task_ID, Start_Date, End_Date)
```

### Required output

1. Project start date
2. Project end date

**Ordering:** Project duration ascending, then project start date ascending.

### Important requirements

- Report one interval per project, rather than one interval per task.
- The requested output contains date pairs; it does not include a separate project-count column.

Paraphrased from [HackerRank — SQL Project Planning](https://www.hackerrank.com/challenges/sql-projects/problem). Reviewed December 14, 2026.


---

# Placements

## Question brief

Find students whose best friend’s salary offer exceeds their own offer.

### Inputs and relationships

- Students associates ID with Name; Friends maps each ID to its one best friend’s Friend_ID.
- Packages associates each student ID with Salary, measured in thousands of dollars per month.

```text
Students(ID, Name)
Friends(ID, Friend_ID)
Packages(ID, Salary)
```

### Required output

1. Student Name

**Ordering:** Best friend’s offered salary, ascending.

### Important requirements

- The salary comparison is strictly greater.
- The statement guarantees different students have different salary offers.
- Return the student’s name, while ordering by the friend’s salary.

Paraphrased from [HackerRank — Placements](https://www.hackerrank.com/challenges/placements/problem). Reviewed December 14, 2026.


---

# Symmetric Pairs

## Question brief

Find coordinate pairs whose reversed coordinates also appear in the input.

### Inputs and relationships

- Functions contains the two coordinates X and Y for each row.

```text
Functions(X, Y)
```

### Required output

1. X
2. Y

**Ordering:** X ascending.

### Important requirements

- A matching pair reverses both coordinates: the first X equals the second Y, and the first Y equals the second X.
- Use the canonical orientation X ≤ Y when listing results.

Paraphrased from [HackerRank — Symmetric Pairs](https://www.hackerrank.com/challenges/symmetric-pairs/problem). Reviewed December 14, 2026.


---

# Interviews

## Question brief

Aggregate challenge activity into a contest-level interview report.

### Inputs and relationships

- Contests links through Colleges to Challenges. A contest can serve multiple colleges; each college uses one contest.
- Submission_Stats and View_Stats provide the challenge-level activity metrics.

```text
Contests(contest_id, hacker_id, name)
Colleges(college_id, contest_id)
Challenges(challenge_id, college_id)
Submission_Stats(challenge_id, total_submissions, total_accepted_submissions)
View_Stats(challenge_id, total_views, total_unique_views)
```

### Required output

1. contest_id
2. Contest creator’s hacker_id
3. Creator’s name
4. Sum of total_submissions
5. Sum of total_accepted_submissions
6. Sum of total_views
7. Sum of total_unique_views

**Ordering:** contest_id ascending.

### Important requirements

- Exclude a contest only when every one of its four metric totals is zero.
- A nonzero total in any metric is enough to retain the contest.

Paraphrased from [HackerRank — Interviews](https://www.hackerrank.com/challenges/interviews/problem). Reviewed December 14, 2026.


---

# 15 Days of Learning SQL

## Question brief

For every day of the March 1–15, 2016 contest, report continued participation and that day’s most active participant.

### Inputs and relationships

- Submissions records submission_date, submission_id, hacker_id, and score. Hackers provides participant names.

```text
Hackers(hacker_id, name)
Submissions(submission_date, submission_id, hacker_id, score)
```

### Required output

1. submission_date
2. Number of hackers active on every date from March 1 through this date
3. Daily winner’s hacker_id
4. Daily winner’s name

**Ordering:** Date ascending.

### Important requirements

- Count a hacker as consistent only if they made at least one submission on every contest day so far.
- The daily winner has the most submissions that day; ties go to the smallest hacker_id.
- The source’s illustrated sample ends March 6; the full contest ends March 15.

Paraphrased from [HackerRank — 15 Days of Learning SQL](https://www.hackerrank.com/challenges/15-days-of-learning-sql/problem). Reviewed December 14, 2026.


---

# Draw The Triangle 1

## Question brief

Generate the decreasing version of the asterisk triangle shown in the question.

### Inputs and relationships

- No input tables are supplied; construct the pattern using SQL.

```text
No input table. Generate the row counts in SQL.
```

### Required output

1. 20 rows of space-separated asterisks

**Ordering:** Begin with 20 asterisks and remove one on every subsequent row, ending with one.

### Important requirements

- The displayed illustration uses 5 rows, but the requested answer uses 20.

Paraphrased from [HackerRank — Draw The Triangle 1](https://www.hackerrank.com/challenges/draw-the-triangle-1/problem). Reviewed December 14, 2026.


---

# Draw The Triangle 2

## Question brief

Generate the increasing version of the asterisk triangle shown in the question.

### Inputs and relationships

- No input tables are supplied; construct the pattern using SQL.

```text
No input table. Generate the row counts in SQL.
```

### Required output

1. 20 rows of space-separated asterisks

**Ordering:** Begin with one asterisk and add one on every subsequent row, ending with 20.

### Important requirements

- The displayed illustration uses 5 rows, but the requested answer uses 20.

Paraphrased from [HackerRank — Draw The Triangle 2](https://www.hackerrank.com/challenges/draw-the-triangle-2/problem). Reviewed December 14, 2026.


---

# Print Prime Numbers

## Question brief

Generate the prime integers from 2 through 1000 and format them as one result string.

### Inputs and relationships

- No source table is given; the query generates its candidate integers.

```text
No input table. Generate candidate integers in SQL.
```

### Required output

1. One line containing the primes, separated by & characters

**Ordering:** List the prime values in increasing numeric order.

### Important requirements

- 1000 is the inclusive upper limit.
- Use an ampersand between adjacent values, with no space separators.
- The small illustration stops at 10; the actual answer must cover the range through 1000.

Paraphrased from [HackerRank — Print Prime Numbers](https://www.hackerrank.com/challenges/print-prime-numbers/problem). Reviewed December 14, 2026.
