import assert from "node:assert/strict";
import { lineDiff } from "../src/lineDiff.js";

const cases = [
  ["", "SELECT N;"],
  ["SELECT N;", ""],
  ["SELECT N;", "SELECT N;"],
  ["SELECT N\nFROM BST;", "SELECT N, P\nFROM BST\nORDER BY N;"],
  ["a\nb\na\nc", "a\na\nb\nc"],
  [
    "WITH counts AS (\nSELECT 1\n)\nSELECT * FROM counts;",
    "WITH counts AS (\nSELECT 2\n)\nSELECT * FROM counts\nORDER BY 1;",
  ],
];
for (const [before, after] of cases) {
  const rows = lineDiff(before, after);
  const original = rows
    .filter((r) => r.type !== "added")
    .map((r) => r.text)
    .join("\n");
  const updated = rows
    .filter((r) => r.type !== "removed")
    .map((r) => r.text)
    .join("\n");
  assert.equal(original, before);
  assert.equal(updated, after);
}
const edits = lineDiff("SELECT N\nFROM BST;", "SELECT N,P\nFROM BST;");
assert(edits.some((r) => r.type === "added" && r.text === "SELECT N,P"));
assert(edits.some((r) => r.type === "removed" && r.text === "SELECT N"));
assert(edits.some((r) => r.type === "same" && r.text === "FROM BST;"));
console.log("Verified SQL evolution diffs preserve both query versions.");
