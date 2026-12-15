import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mcqQuestions, mcqMarkdown } from "../src/mcq.js";
import { questions as exercises } from "../src/data.js";

const questions = mcqQuestions.filter(q => q.collection === "sql");
assert.equal(questions.length, 82);
assert.equal(questions.filter(q => q.priority === "Guide priority").length, 30);
assert.equal(questions.filter(q => q.publicExamples.length).length, 8);
assert(questions.every(q => q.language === "sql" && q.assumptions.includes("MySQL")));
const portable = questions.filter(q => q.sqlCheck?.portable);
assert.equal(portable.length, 35);
const concepts = questions.filter(q => q.relatedExercises.length);
assert.equal(concepts.length, 42);
assert(concepts.every(q => q.priority === "Exercise focus"));
for (const exercise of exercises) {
  assert(concepts.filter(q => q.relatedExercises.some(source => source.id === exercise.id)).length >= 2,
    `${exercise.title} needs at least two concept questions`);
}
for (const question of concepts) {
  for (const source of question.relatedExercises) {
    const original = exercises.find(q => q.id === source.id);
    assert(original && original.url === source.url && original.title === source.title);
    assert(original[source.approach].code.includes(source.excerpt), `${question.id}: snippet drifted from the linked solution`);
    const exported = mcqMarkdown(question);
    assert(exported.includes(source.url) && exported.includes(source.excerpt));
  }
}
for (const question of questions) {
  assert(question.references.every(r => new URL(r.url).hostname === "dev.mysql.com"));
  assert(mcqMarkdown(question).includes("MySQL"));
  if (!question.sqlCheck?.portable) continue;
  const { setup, query, expectedRows } = question.sqlCheck;
  assert(question.prompt.includes(query));
  if (setup) assert(question.prompt.includes(setup));
  const resultText = expectedRows.length
    ? expectedRows.map(row => row.map(value => value === null ? "NULL" : String(value)).join(" | ")).join(" ; ")
    : "No rows";
  const answer = question.choices.find(c => c.id === question.correctAnswers[0]);
  assert.equal(answer.text, "`" + resultText + "`", question.id);
}

// These queries use the SQL subset shared by MySQL and SQLite. No MySQL shims
// are installed here, and dialect-specific DDL/JSON questions are docs-verified.
const python = `import json, sqlite3, sys
fixtures = json.load(sys.stdin)
for fixture in fixtures:
    connection = sqlite3.connect(":memory:")
    try:
        connection.executescript(fixture["setup"])
        actual = [list(row) for row in connection.execute(fixture["query"])]
        assert actual == fixture["expectedRows"], (fixture["id"], actual, fixture["expectedRows"])
    finally:
        connection.close()
print("Executed " + str(len(fixtures)) + " portable SQL MCQ fixtures in SQLite; MySQL-specific behavior is documentation-verified.")
`;
const result = spawnSync("python", ["-c", python], {
  input: JSON.stringify(portable.map(q => ({id:q.id, ...q.sqlCheck}))),
  encoding: "utf8", timeout: 10000,
});
assert.equal(result.status, 0, result.stderr || result.stdout);
console.log(result.stdout.trim());
