import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { transformSync } from "esbuild";
import { mcqQuestions, validateMCQ, mcqMarkdown } from "../src/mcq.js";

assert.equal(mcqQuestions.length, 162);
assert.equal(mcqQuestions.filter((q) => q.collection === "react").length, 24);
assert.equal(mcqQuestions.filter((q) => q.collection === "nodejs").length, 56);
assert.equal(mcqQuestions.filter((q) => q.collection === "sql").length, 82);
assert.equal(new Set(mcqQuestions.map((q) => q.id)).size, 162);
assert.equal(mcqQuestions.filter((q) => q.publicExamples?.length).length, 13);
const allowedHosts = new Set([
  "react.dev",
  "legacy.reactjs.org",
  "nodejs.org",
  "developer.mozilla.org",
  "docs.npmjs.com",
  "dev.mysql.com",
]);
for (const q of mcqQuestions) {
  assert.equal(q.type, "mcq");
  assert.equal(q.provenance.kind, "original");
  assert(q.provenance.questionOrigin.includes("not a HackerRank"));
  assert.equal(q.choices.length, 4);
  assert.equal(new Set(q.choices.map((c) => c.id)).size, 4);
  assert(q.choices.every((c) => c.text && c.reason));
  assert(q.explanation && q.takeaway && q.guideTopics.length);
  assert(
    q.references.length &&
      q.references.every(
        (r) =>
          allowedHosts.has(new URL(r.url).hostname) &&
          r.title &&
          r.section &&
          r.checkedOn,
      ),
  );
  assert.equal(validateMCQ(q, []).valid, false);
  assert.equal(validateMCQ(q, ["unknown"]).valid, false);
  assert.equal(validateMCQ(q, q.correctAnswers).correct, true);
  for (const choice of q.choices) {
    const expected =
      q.format === "single" && q.correctAnswers.includes(choice.id);
    assert.equal(
      validateMCQ(q, [choice.id]).correct,
      expected,
      `${q.id}/${choice.id}`,
    );
  }
  if (q.format === "multiple") {
    assert(q.correctAnswers.length > 1);
    assert.equal(validateMCQ(q, q.correctAnswers.slice(0, -1)).correct, false);
    const wrong = q.choices.find((c) => !q.correctAnswers.includes(c.id));
    assert.equal(
      validateMCQ(q, [...q.correctAnswers, wrong.id]).correct,
      false,
    );
    assert.equal(validateMCQ(q, [...q.correctAnswers].reverse()).correct, true);
  } else {
    assert.equal(q.correctAnswers.length, 1);
    assert.equal(validateMCQ(q, ["a", "b"]).valid, false);
  }
  const exported = mcqMarkdown(q);
  assert(exported.includes("Not a verified HackerRank"));
  assert(exported.includes(q.references[0].url));
  assert(exported.includes(q.explanation));
  for (const example of q.publicExamples || []) {
    assert(new Set(["javascript.info", "sqlzoo.net", "sqlbolt.com"]).has(new URL(example.url).hostname));
    assert(example.relationship.includes("not a HackerRank"));
    assert(exported.includes(example.url));
  }
}

function run(code, cwd) {
  const result = spawnSync(
    process.execPath,
    ["--input-type=commonjs", "-e", code],
    { encoding: "utf8", cwd, timeout: 5000 },
  );
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}
let checkedNewExamples = 0;
const unavailableFeatures = [];
for (const question of mcqQuestions.filter((q) => q.runtimeCheck)) {
  const check = question.runtimeCheck;
  assert(question.prompt.includes(check.source), `${question.id}: runtime check must use displayed code`);
  const answer = question.choices.find((c) => c.id === question.correctAnswers[0]).text;
  assert.equal(answer.slice(1, -1).split(" → ").join("\n"), check.expected);
  if (check.feature && typeof Promise[check.feature] !== "function") {
    unavailableFeatures.push(`Promise.${check.feature}`);
    continue;
  }
  assert.equal(run(check.source), check.expected, question.id);
  checkedNewExamples++;
}
assert(checkedNewExamples >= 25);
assert.equal(run('Promise.race([Promise.all([]).then(v=>JSON.stringify(v)), new Promise(r=>setTimeout(()=>r("late"),10))]).then(console.log)'), "[]");
assert.equal(run('Promise.any([]).catch(e=>console.log(e.name+":"+e.errors.length))'), "AggregateError:0");
assert.equal(run('let settled=false;Promise.race([]).then(()=>settled=true,()=>settled=true);setTimeout(()=>console.log(settled),1)'), "false");
assert.equal(run('let settled=false;new Promise(()=>17).then(()=>settled=true);setTimeout(()=>console.log(settled),1)'), "false");
assert.equal(run('Promise.all([()=>1]).then(v=>console.log(typeof v[0]))'), "function");
assert.equal(run('const events=[];const b=new Promise(r=>setTimeout(()=>{events.push("b finished");r()},1));Promise.all([Promise.reject("fail"),b]).catch(()=>events.push("aggregate rejected"));b.then(()=>console.log(events.join(",")))'), "aggregate rejected,b finished");
const timerThrow = spawnSync(process.execPath, ["-e", 'new Promise(()=>setTimeout(()=>{throw new Error("timer-marker")},0)).catch(()=>console.log("caught"));'], {encoding:"utf8",timeout:5000});
assert.notEqual(timerThrow.status, 0);
assert(timerThrow.stderr.includes("timer-marker"));
assert(!timerThrow.stdout.includes("caught"));
console.log(`Executed ${checkedNewExamples} new Promise code examples. Docs-only on this runtime: ${unavailableFeatures.join(", ") || "none"}.`);
for (const id of [
  "node-promise-chain-return",
  "node-promise-executor-order",
  "node-promise-catch-recover",
  "node-await-order",
]) {
  const q = mcqQuestions.find((q) => q.id === id);
  const source = q.prompt.match(/```javascript\n([\s\S]*?)\n```/)[1];
  const answer = q.choices.find((c) => q.correctAnswers.includes(c.id)).text;
  assert.equal(run(source).split(/\r?\n/).join(", "), answer, id);
}
assert.equal(
  run(
    "async function getCount(){return 6}; const p=getCount(); console.log(p instanceof Promise);p.then(console.log);",
  ),
  "true\n6",
);
assert.equal(
  run(
    'Promise.all([Promise.resolve(1),Promise.reject(new Error("bad"))]).catch(e=>console.log(e.message));',
  ),
  "bad",
);
assert.equal(
  run(
    'const slow=new Promise(r=>setTimeout(()=>r("first"),5)); const fast=Promise.resolve("second"); Promise.all([slow,fast]).then(v=>console.log(v.join(",")));',
  ),
  "first,second",
);
assert.equal(
  run(
    '(async()=>{try{await Promise.reject(new Error("caught"));}catch(e){console.log(e.message)}})();',
  ),
  "caught",
);

const fixtureDir = mkdtempSync(join(tmpdir(), "toms-notes-mcq-"));
const moduleFile = join(fixtureDir, "util.cjs");
const textFile = join(fixtureDir, "a.txt");
try {
  writeFileSync(moduleFile, "exports = {value:9};");
  writeFileSync(textFile, "sample");
  assert.equal(
    run('console.log(require("./util.cjs").value);', fixtureDir),
    "undefined",
  );
  assert.equal(
    run(
      'require("node:fs/promises").readFile("a.txt","utf8").then(console.log);',
      fixtureDir,
    ),
    "sample",
  );
  assert.equal(
    run(
      'require("node:fs").readFile("a.txt","utf8",(err,data)=>{if(err)throw err;console.log(data)});',
      fixtureDir,
    ),
    "sample",
  );
} finally {
  unlinkSync(moduleFile);
  unlinkSync(textFile);
  rmdirSync(fixtureDir);
}

class Badge extends React.Component {
  constructor(props) {
    super(props);
    this.state = { label: this.props.label };
  }
  render() {
    return React.createElement("span", null, this.state.label);
  }
}
class Meter extends React.Component {
  state = { value: 0 };
  render() {
    return React.createElement("span", null, this.state.value);
  }
}
assert.equal(
  renderToStaticMarkup(React.createElement(Badge, { label: "Ready" })),
  "<span>Ready</span>",
);
assert.equal(
  renderToStaticMarkup(React.createElement(Meter)),
  "<span>0</span>",
);
const styleMarkup = renderToStaticMarkup(
  React.createElement("div", { style: { width: 24, opacity: 0.5 } }),
);
assert(styleMarkup.includes("width:24px"));
assert(styleMarkup.includes("opacity:0.5"));

const closing = mcqQuestions.find((q) => q.id === "react-jsx-close-tags");
for (const choice of closing.choices) {
  const snippet = choice.text.slice(1, -1);
  let valid = true;
  try {
    transformSync("const element = " + snippet + ";", {
      loader: "jsx",
      logLevel: "silent",
    });
  } catch {
    valid = false;
  }
  assert.equal(
    valid,
    closing.correctAnswers.includes(choice.id),
    `JSX closing syntax ${choice.id}`,
  );
}
console.log(
  "Verified 162 MCQ records, exact answer-set grading, public exercise citations, reference provenance, runnable Node examples, React initialization/styles, and JSX closing syntax.",
);
