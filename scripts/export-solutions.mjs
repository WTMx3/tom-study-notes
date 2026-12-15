import { writeFileSync } from "node:fs";
import { questions, executableCode, guideMarkdown } from "../src/data.js";
import { questionBriefs, questionBriefMarkdown } from "../src/briefs.js";
for (const q of questions) {
  const brief = questionBriefs[q.id];
  if (
    !brief?.objective ||
    !brief.inputs.length ||
    !brief.output.length ||
    !brief.ordering ||
    !brief.requirements.length ||
    !questionBriefMarkdown(q).includes(`](${q.url})`)
  ) {
    throw Error(`Missing cited question brief: ${q.id}`);
  }
  if (
    !q.summary ||
    !q.schema ||
    !q.example.input ||
    !q.example.output ||
    !q.rules.length
  )
    throw Error(`Missing problem content: ${q.id}`);
  for (const kind of ["typical", "optimized"]) {
    if (
      q[kind].steps.length < 7 ||
      !q[kind].code ||
      !q[kind].performance ||
      q[kind].steps.some(
        (s) => !s.title || !s.body || !s.expected || !s.checkpoint || !s.change,
      ) ||
      q[kind].steps.filter((s) => s.code).length < 3
    )
      throw Error(`Incomplete guide: ${q.id}/${kind}`);
    const finalSnapshot = q[kind].steps.filter((s) => s.code).at(-1);
    if (
      finalSnapshot.code !== executableCode(q, kind) ||
      !guideMarkdown(q, kind).includes("**Checkpoint:**")
    ) {
      throw Error(
        `Walkthrough does not match its complete solution: ${q.id}/${kind}`,
      );
    }
  }
}
writeFileSync(".study-test-solutions.json", JSON.stringify(questions));
console.log(
  `Validated content for ${questions.length} questions and ${questions.length * 2} guided solutions.`,
);
