import { mkdirSync, writeFileSync } from "node:fs";
import { questions } from "../src/data.js";
import { questionBriefMarkdown } from "../src/briefs.js";

mkdirSync("docs", { recursive: true });
writeFileSync(
  "docs/sql-question-briefs.md",
  "# Tom's Notes — SQL question briefs\n\n" +
    "Requirements extracted and paraphrased from 17 official HackerRank problems. Each brief cites its source.\n\n" +
    questions.map((q) => questionBriefMarkdown(q)).join("\n\n---\n\n"),
);
console.log("Exported 17 cited question briefs to docs/sql-question-briefs.md");
