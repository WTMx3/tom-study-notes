// Concise, independently worded extracts of the linked official requirements.
// Rechecked in the signed-in HackerRank browser on 2026-12-14.
const B = (objective, inputs, output, ordering, requirements) => ({
  objective,
  inputs,
  output,
  ordering,
  requirements,
  reviewedOn: "December 14, 2026",
});

export const questionBriefs = {
  "weather-observation-station-5": B(
    "Identify both extremes of city-name length in the station records and report the winning city at each extreme.",
    [
      "STATION supplies city names; the latitude, longitude, state, and identifier fields are not needed for this task.",
    ],
    ["CITY", "Character count of CITY"],
    "Return the shortest-name winner, followed by the longest-name winner.",
    [
      "When several cities have the same extreme length, select the alphabetically earliest name.",
      "The problem explicitly permits two separate SQL statements.",
    ],
  ),
  "binary-search-tree-1": B(
    "Determine each tree node’s structural role from its parent relationship.",
    ["BST.N identifies a node; BST.P identifies that node’s parent."],
    ["N", "One label: Root, Leaf, or Inner"],
    "Sort by the node value, ascending.",
    [
      "Root identifies the tree’s top node.",
      "Leaf identifies a node with no children.",
      "Inner identifies a node that is neither the root nor a leaf.",
    ],
  ),
  "the-company": B(
    "Produce an organization-size report for each company, covering all four personnel levels.",
    [
      "Company holds the company identifier and founder.",
      "Lead_Manager, Senior_Manager, Manager, and Employee hold their level’s identifiers and company associations; lower levels also record their reporting chain.",
    ],
    [
      "company_code",
      "founder",
      "Lead-manager count",
      "Senior-manager count",
      "Manager count",
      "Employee count",
    ],
    "Sort company_code as text, ascending—not by the numeric-looking suffix.",
    [
      "Source tables may contain repeated records; a repeated person should not inflate a headcount.",
    ],
  ),
  "weather-observation-station-20": B(
    "Calculate the median of the northern latitude observations.",
    [
      "Use LAT_N from STATION. LAT_N represents northern latitude; LONG_W represents western longitude.",
    ],
    ["One numeric value: the median LAT_N, rounded to 4 decimal places"],
    "The output is a single aggregate result, so row ordering is not applicable.",
    ["The target statistic is the median rather than the arithmetic mean."],
  ),
  "the-report": B(
    "Create a student grade report while suppressing the names associated with lower grades.",
    [
      "Students provides the student identifier, name, and marks.",
      "Grades supplies grade numbers and their inclusive mark ranges.",
    ],
    ["Name, with NULL substituted below grade 8", "Grade", "Marks"],
    "Grade descending. Within grades 8–10, use name alphabetically; within grades 1–7, use marks ascending.",
    [
      "Students below grade 8 remain in the result; only their displayed names are hidden.",
      "Determine the grade using the supplied grade bands.",
    ],
  ),
  "full-score": B(
    "Find contest participants who earned the maximum available score on at least two different challenges.",
    [
      "Submissions identifies the participant, challenge, and achieved score.",
      "Challenges associates each challenge with a difficulty level; Difficulty supplies that level’s full score. Hackers supplies participant names.",
    ],
    ["hacker_id", "name"],
    "Number of full-score challenges descending, then hacker_id ascending.",
    [
      "A full score depends on the challenge’s difficulty level.",
      "Qualification requires more than one challenge; the count used for sorting is not an output column.",
    ],
  ),
  "harry-potter-and-wands": B(
    "Find the least costly eligible wands for each combination of age and power.",
    [
      "Wands provides id, code, coins_needed, and power.",
      "Wands_Property associates code with age and is_evil. Code and age have a one-to-one mapping.",
    ],
    ["id", "age", "coins_needed", "power"],
    "Power descending, then age descending.",
    [
      "Only is_evil = 0 is eligible.",
      "Minimize price within the age-and-power group, not across the entire inventory.",
    ],
  ),
  challenges: B(
    "Report the number of challenges authored by each qualifying hacker, applying a special rule for shared counts.",
    [
      "Hackers gives names and identifiers.",
      "Challenges.hacker_id identifies the challenge author.",
    ],
    ["hacker_id", "name", "Number of authored challenges"],
    "Authored count descending, then hacker_id ascending.",
    [
      "Keep every author whose count equals the overall maximum.",
      "For a count below that maximum, keep the author only when no other author has the same count.",
    ],
  ),
  "contest-leaderboard": B(
    "Compute each participant’s total from their best result on each challenge.",
    [
      "Submissions records attempts, participant identifiers, challenge identifiers, and scores.",
      "Hackers maps participant identifiers to names.",
    ],
    ["hacker_id", "name", "Total score"],
    "Total score descending, then hacker_id ascending.",
    [
      "For each participant–challenge combination, only its maximum score contributes to the total.",
      "Omit participants whose resulting total is zero.",
    ],
  ),
  "sql-projects": B(
    "Combine consecutive daily tasks into projects and report each project’s overall date boundaries.",
    [
      "Projects contains Task_ID, Start_Date, and End_Date.",
      "Every task spans exactly one day. Consecutive task end dates identify tasks belonging to one project.",
    ],
    ["Project start date", "Project end date"],
    "Project duration ascending, then project start date ascending.",
    [
      "Report one interval per project, rather than one interval per task.",
      "The requested output contains date pairs; it does not include a separate project-count column.",
    ],
  ),
  placements: B(
    "Find students whose best friend’s salary offer exceeds their own offer.",
    [
      "Students associates ID with Name; Friends maps each ID to its one best friend’s Friend_ID.",
      "Packages associates each student ID with Salary, measured in thousands of dollars per month.",
    ],
    ["Student Name"],
    "Best friend’s offered salary, ascending.",
    [
      "The salary comparison is strictly greater.",
      "The statement guarantees different students have different salary offers.",
      "Return the student’s name, while ordering by the friend’s salary.",
    ],
  ),
  "symmetric-pairs": B(
    "Find coordinate pairs whose reversed coordinates also appear in the input.",
    ["Functions contains the two coordinates X and Y for each row."],
    ["X", "Y"],
    "X ascending.",
    [
      "A matching pair reverses both coordinates: the first X equals the second Y, and the first Y equals the second X.",
      "Use the canonical orientation X ≤ Y when listing results.",
    ],
  ),
  interviews: B(
    "Aggregate challenge activity into a contest-level interview report.",
    [
      "Contests links through Colleges to Challenges. A contest can serve multiple colleges; each college uses one contest.",
      "Submission_Stats and View_Stats provide the challenge-level activity metrics.",
    ],
    [
      "contest_id",
      "Contest creator’s hacker_id",
      "Creator’s name",
      "Sum of total_submissions",
      "Sum of total_accepted_submissions",
      "Sum of total_views",
      "Sum of total_unique_views",
    ],
    "contest_id ascending.",
    [
      "Exclude a contest only when every one of its four metric totals is zero.",
      "A nonzero total in any metric is enough to retain the contest.",
    ],
  ),
  "15-days-of-learning-sql": B(
    "For every day of the March 1–15, 2016 contest, report continued participation and that day’s most active participant.",
    [
      "Submissions records submission_date, submission_id, hacker_id, and score. Hackers provides participant names.",
    ],
    [
      "submission_date",
      "Number of hackers active on every date from March 1 through this date",
      "Daily winner’s hacker_id",
      "Daily winner’s name",
    ],
    "Date ascending.",
    [
      "Count a hacker as consistent only if they made at least one submission on every contest day so far.",
      "The daily winner has the most submissions that day; ties go to the smallest hacker_id.",
      "The source’s illustrated sample ends March 6; the full contest ends March 15.",
    ],
  ),
  "draw-the-triangle-1": B(
    "Generate the decreasing version of the asterisk triangle shown in the question.",
    ["No input tables are supplied; construct the pattern using SQL."],
    ["20 rows of space-separated asterisks"],
    "Begin with 20 asterisks and remove one on every subsequent row, ending with one.",
    [
      "The displayed illustration uses 5 rows, but the requested answer uses 20.",
    ],
  ),
  "draw-the-triangle-2": B(
    "Generate the increasing version of the asterisk triangle shown in the question.",
    ["No input tables are supplied; construct the pattern using SQL."],
    ["20 rows of space-separated asterisks"],
    "Begin with one asterisk and add one on every subsequent row, ending with 20.",
    [
      "The displayed illustration uses 5 rows, but the requested answer uses 20.",
    ],
  ),
  "print-prime-numbers": B(
    "Generate the prime integers from 2 through 1000 and format them as one result string.",
    ["No source table is given; the query generates its candidate integers."],
    ["One line containing the primes, separated by & characters"],
    "List the prime values in increasing numeric order.",
    [
      "1000 is the inclusive upper limit.",
      "Use an ampersand between adjacent values, with no space separators.",
      "The small illustration stops at 10; the actual answer must cover the range through 1000.",
    ],
  ),
};

export function questionBriefMarkdown(question, includeTitle = true) {
  const brief = questionBriefs[question.id];
  if (!brief) return "";
  return (
    `${includeTitle ? `# ${question.title}\n\n` : ""}## Question brief\n\n${brief.objective}\n\n` +
    `### Inputs and relationships\n\n${brief.inputs.map((text) => `- ${text}`).join("\n")}\n\n` +
    `\`\`\`text\n${question.schema}\n\`\`\`\n\n` +
    `### Required output\n\n${brief.output.map((text, index) => `${index + 1}. ${text}`).join("\n")}\n\n` +
    `**Ordering:** ${brief.ordering}\n\n### Important requirements\n\n${brief.requirements.map((text) => `- ${text}`).join("\n")}\n\n` +
    `Paraphrased from [HackerRank — ${question.title}](${question.url}). Reviewed ${brief.reviewedOn}.\n`
  );
}
