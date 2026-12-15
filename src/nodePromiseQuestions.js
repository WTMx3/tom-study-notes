// Independently authored MCQs. Public exercises are linked as related examples,
// separately from the documentation used to verify each answer.
export function buildNodePromiseQuestions(M, ref) {
  const mdn = (method, section = "Behavior and examples") => ref(
    `MDN — ${method ? `Promise.${method}()` : "Promise"}`,
    `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise${method ? "/" + method : ""}`,
    section,
  );
  const using = ref("MDN — Using promises", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises", "Chaining, floating promises, and scheduling");
  const asyncRef = ref("MDN — async function", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function", "Async return values and concurrent execution");
  const awaitRef = ref("MDN — await", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await", "Rejections and return await");
  const timerRef = ref("Node.js — Timers", "https://nodejs.org/api/timers.html#timers-promises-api", "Promise timers and AbortSignal cancellation");
  const utilRef = ref("Node.js — util.promisify", "https://nodejs.org/api/util.html#utilpromisifyoriginal", "Error-first callback conversion");
  const publicTask = (slug, title) => [{
    title: `JavaScript.info — ${title}`,
    url: `https://javascript.info/task/${slug}`,
    relationship: "Related public exercise. This MCQ, its code, options, and explanation were written for Tom’s Notes; it is not a HackerRank item.",
  }];
  function Q(id, title, topic, prompt, options, correct, steps, refs, settings = {}) {
    return M(`node-${id}`, "nodejs", title, topic, prompt, options, correct,
      steps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
      settings.takeaway || steps.at(-1), refs, {
        level: "Intermediate", difficulty: "Medium", minutes: 3,
        guideTopics: ["Promises", "Asynchronous JavaScript", "Exact syntax and behavior"],
        assumptions: "Node.js with standard built-in Promises. Output examples run independently. No external services are called.",
        ...settings,
      });
  }
  function O(id, title, topic, source, answers, correct, reasons, steps, refs, settings = {}) {
    return Q(id, title, topic,
      "What is printed? Read the chain one operation at a time.\n\n" +
      (settings.assumptions ? settings.assumptions + "\n\n" : "") +
      "```javascript\n" + source + "\n```",
      answers.map((answer, index) => ["`" + answer + "`", reasons[index]]),
      correct, steps, refs, {
        ...settings,
        runtimeCheck: {
          source,
          expected: answers[correct.charCodeAt(0) - 97].split(" → ").join("\n"),
          ...(settings.runtimeFeature ? { feature: settings.runtimeFeature } : {}),
        },
      });
  }
  return [
    Q("promise-states", "Distinguish Promise states", "Promise fundamentals",
      "Which list contains exactly the three states of a JavaScript Promise?",
      [["pending, fulfilled, rejected", "Correct. These describe whether work is unfinished, successful, or failed."],
       ["waiting, running, complete", "These are informal descriptions, not the Promise states."],
       ["pending, resolved, cancelled", "Resolved can include adopting a pending Promise; cancelled is not a built-in state."],
       ["fulfilled, rejected, settled", "Settled groups fulfilled and rejected; it is not a third state."]],
      "a", ["Pending means no final outcome yet.", "Fulfilled and rejected are the two final outcomes.", "Settled means either fulfilled or rejected; resolved is a separate idea."], [mdn()], {level:"Basic", difficulty:"Easy"}),

    O("promise-first-settlement", "Resolve only once", "Promise fundamentals",
      'const p = new Promise((resolve, reject) => {\n  resolve("saved");\n  reject(new Error("late"));\n  resolve("changed");\n});\np.then(console.log, e => console.log(e.message));',
      ["saved", "late", "changed", "saved → late → changed"], "a",
      ["Correct. The first resolving call locks the outcome.", "The later rejection cannot replace it.", "The second resolve cannot overwrite it.", "A Promise does not emit each attempted outcome."],
      ["The executor first resolves with saved.", "The following reject and resolve calls have no effect on that Promise.", "Its fulfillment handler therefore prints saved once."], [mdn("Promise")],
      {publicExamples:publicTask("re-resolve", "Re-resolve a promise?")}),

    O("promise-executor-throw", "Catch a synchronous executor error", "Promise error handling",
      'new Promise(() => {\n  throw new Error("setup failed");\n}).catch(error => console.log(error.message));',
      ["undefined", "setup failed", "Nothing; permanently pending", "A synchronous error escapes the constructor"], "b",
      ["The Error supplies a message.", "Correct. The constructor converts this synchronous throw into rejection.", "Throwing rejects the Promise.", "The executor is invoked with error-to-rejection handling."],
      ["The executor runs during construction.", "Its synchronous throw rejects the new Promise.", "The attached catch receives that Error."], [mdn("Promise")]),

    Q("promise-executor-return", "Return versus resolve in an executor", "Promise fundamentals",
      "What happens to `const p = new Promise(() => { return 17; });` if nothing else can settle it?",
      [["It fulfills with 17.", "Returning from an executor does not supply a fulfillment value."],
       ["It remains pending.", "Correct. No resolve or reject function was called."],
       ["It rejects with 17.", "A normal return is not a rejection."],
       ["It fulfills with undefined.", "The executor returning does not automatically settle the Promise."]], "b",
      ["Find a call to resolve or reject: there is none.", "The constructor ignores the executor’s return value.", "Returning from an executor is different from returning from a then handler."], [mdn("Promise")]),

    O("promise-adopt-pending", "Resolve with a pending Promise", "Promise fundamentals",
      'let finish;\nconst inner = new Promise(resolve => { finish = resolve; });\nconst outer = new Promise(resolve => { resolve(inner); });\nouter.then(console.log);\nfinish("ready");',
      ["[object Promise]", "undefined", "ready", "Nothing, because resolve cannot take a Promise"], "c",
      ["The outer Promise adopts the inner outcome instead of exposing it as the value.", "The inner fulfillment supplies ready.", "Correct. Outer follows inner.", "Resolving with a Promise is supported."],
      ["Resolving outer with inner locks outer to inner’s eventual outcome.", "Outer can still be pending while inner is pending.", "Finishing inner with ready also fulfills outer with ready."], [mdn(), mdn("resolve")]),

    O("then-missing-return", "Spot a missing return in a chain", "Promise chaining",
      'Promise.resolve(6)\n  .then(value => { value * 3; })\n  .then(value => console.log(String(value)));',
      ["6", "18", "undefined", "A TypeError"], "c",
      ["The handler does not pass its input through automatically when it runs.", "The multiplication result is not returned.", "Correct. A block-bodied arrow without return returns undefined.", "Omitting return is legal JavaScript."],
      ["The first handler receives 6.", "Its expression computes 18, but the block never returns it.", "The next handler receives undefined. Write return value * 3 to pass 18."], [mdn("then"), using]),

    O("then-return-promise", "Wait for a returned Promise", "Promise chaining",
      'Promise.resolve(4)\n  .then(n => Promise.resolve(n + 5))\n  .then(n => console.log(n * 2));',
      ["8", "18", "[object Promise]", "NaN"], "b",
      ["The second operation uses the updated value.", "Correct. The returned Promise is adopted before the next handler.", "The next handler receives the fulfillment value.", "It receives the number 9, not a Promise object."],
      ["The first handler returns a Promise for 9.", "The chain waits for that Promise’s outcome.", "The next handler doubles 9 to 18."], [mdn("then")]),

    O("then-independent-branches", "Separate subscriptions from a chain", "Promise chaining",
      'const base = Promise.resolve(8);\nbase.then(n => n + 1).then(console.log);\nbase.then(n => console.log(n));',
      ["9 → 9", "8 → 9", "9 → 8", "8 → 8"], "b",
      ["Changing a derived Promise does not change base.", "Correct. The direct base handler runs before the next stage of the other branch.", "The 9 handler must first wait for the n + 1 handler.", "The first branch eventually receives 9."],
      ["Both initial handlers subscribe to base, whose value remains 8.", "Returning 9 creates the value for only the first branch’s next stage.", "The direct logging handler prints 8 before that next stage prints 9."], [using]),

    O("then-nonfunction", "Pass a function to then", "Promise chaining",
      'Promise.resolve("blue")\n  .then("green")\n  .then(console.log);',
      ["green", "blue", "undefined", "A TypeError"], "b",
      ["A string is not invoked as a transformation.", "Correct. A non-function fulfillment handler is ignored.", "The existing fulfillment value passes through.", "then allows a non-function argument and passes the value through."],
      ["then expects handler functions.", "The string green is not a function, so it has no handler effect.", "The next then still receives blue."], [mdn("then")]),

    Q("then-catch-scope", "Catch an error thrown by a fulfillment handler", "Promise error handling",
      "Assume `task` fulfills and `transform` throws. Which expression sends that throw to `recover`?",
      [["`task.then(transform, recover)`", "The second handler handles task’s rejection, not a throw from its sibling transform."],
       ["`task.then(transform).catch(recover)`", "Correct. catch is attached to the Promise returned by transform’s then."],
       ["`task.catch(recover).then(transform)`", "This catch comes before the failing transform."],
       ["`task.finally(recover).then(transform)`", "Cleanup before transform cannot recover its later throw."]], "b",
      ["Identify which operation throws: transform.", "Attach recovery to the Promise produced by that operation.", "A later catch can handle an earlier handler’s throw; a sibling rejection handler cannot."], [mdn("catch"), mdn("then")],
      {publicExamples:publicTask("then-vs-catch", "Promise: then versus catch")}),

    O("catch-rethrow", "Keep a failure rejected after logging", "Promise error handling",
      'Promise.reject(new Error("disk"))\n  .catch(error => { throw new Error(error.message + " retry"); })\n  .then(() => console.log("success"))\n  .catch(error => console.log(error.message));',
      ["success", "disk", "disk retry", "undefined"], "c",
      ["The first catch throws, so fulfillment is skipped.", "The new Error replaces the earlier rejection reason.", "Correct. The rethrow keeps the chain rejected.", "Throwing differs from returning nothing."],
      ["The first catch receives the disk Error.", "It throws a replacement Error, so its returned Promise rejects.", "The success handler is skipped and the final catch prints disk retry."], [mdn("catch")]),

    O("finally-preserve", "Keep the value through finally", "Promise.finally()",
      'Promise.resolve("report")\n  .finally(() => "cleanup result")\n  .then(console.log);',
      ["cleanup result", "undefined", "report", "report → cleanup result"], "c",
      ["A normal finally return does not replace the prior value.", "The prior fulfillment value is preserved.", "Correct. Successful cleanup passes the previous outcome along.", "Only the final then logs."],
      ["The Promise has fulfilled with report.", "finally completes successfully; its ordinary return value is ignored.", "The next handler still receives report."], [mdn("finally")]),

    O("finally-throw", "Handle a failure inside finally", "Promise.finally()",
      'Promise.resolve("report")\n  .finally(() => { throw new Error("cleanup failed"); })\n  .then(console.log)\n  .catch(e => console.log(e.message));',
      ["report", "cleanup failed", "report → cleanup failed", "undefined"], "b",
      ["A cleanup failure changes the resulting Promise to rejected.", "Correct. The throw overrides the previous success.", "The fulfillment handler is skipped.", "The catch receives an Error with a message."],
      ["The original operation succeeds.", "Cleanup then throws, making the Promise returned by finally reject.", "The final catch handles cleanup failed."], [mdn("finally")]),

    O("finally-wait", "Wait for asynchronous cleanup", "Promise.finally()",
      'Promise.resolve("payload")\n  .finally(() => Promise.resolve().then(() => console.log("cleaned")))\n  .then(console.log);',
      ["payload → cleaned", "cleaned → payload", "cleaned → undefined", "payload"], "b",
      ["The chain waits for the cleanup Promise.", "Correct. Cleanup finishes before the original value continues.", "Successful cleanup preserves payload.", "The cleanup handler also logs."],
      ["finally returns a Promise representing cleanup.", "The next stage waits until cleanup fulfills and prints cleaned.", "Cleanup’s success lets payload continue to the final then."], [mdn("finally")]),

    O("finally-arguments", "Know what finally receives", "Promise.finally()",
      'Promise.reject("network")\n  .finally((...args) => console.log(args.length))\n  .catch(console.log);',
      ["1 → network", "0 → network", "0 → undefined", "1 → undefined"], "b",
      ["finally receives no arguments.", "Correct. Cleanup has no outcome arguments and preserves this rejection.", "Successful cleanup does not consume a rejection.", "Both argument count and rejection reasoning are wrong."],
      ["finally runs on rejection as well as fulfillment.", "It is called without the result or error, so args.length is 0.", "Because it succeeds, the original network rejection reaches catch."], [mdn("finally")]),

    O("all-plain-values", "Mix values and Promises in all", "Promise.all()",
      'Promise.all([Promise.resolve(3), 7])\n  .then(values => console.log(JSON.stringify(values)));',
      ["[3,7]", "[3]", "[7,3]", "A TypeError"], "a",
      ["Correct. Ordinary values participate as fulfillment values.", "The second entry is retained.", "Output positions follow input positions.", "Inputs do not all need to be Promise objects."],
      ["The first entry fulfills with 3.", "The ordinary value 7 becomes the second result.", "all fulfills with the array in input order."], [mdn("all")]),

    Q("all-call-functions", "Call tasks before passing them to all", "Promise.all()",
      "`loadA` and `loadB` are functions returning Promises. Which expression starts both and awaits their values?",
      [["`await Promise.all([loadA, loadB])`", "This passes function objects; all does not call them."],
       ["`await Promise.all(loadA(), loadB())`", "all takes one iterable argument, not two separate Promises."],
       ["`await Promise.all([loadA(), loadB()])`", "Correct. Each function is called and its returned Promise enters the array."],
       ["`Promise.all[loadA(), loadB()]`", "Square brackets access a property; this does not invoke all."]], "c",
      ["Call each function to start its work.", "Put the returned Promises into one iterable.", "Await the Promise returned by Promise.all."], [mdn("all")]),

    Q("all-no-cancellation", "Separate fail-fast from cancellation", "Promise.all()",
      "Two operations are already running. `Promise.all([a, b])` rejects because `a` rejects. What happens to `b` automatically?",
      [["It is cancelled.", "Promise.all does not have general cancellation powers."],
       ["It is forced to reject with the same reason.", "The aggregate result does not rewrite b’s outcome."],
       ["It is restarted.", "all does not retry its inputs."],
       ["It continues unless its own API is separately cancelled.", "Correct. The combined Promise rejects, but underlying work can continue."]], "d",
      ["The rejection settles the combined Promise.", "That does not stop the operations used to create the inputs.", "Use an API’s cancellation mechanism when you also need to stop work."], [using]),

    Q("promise-empty-combinators", "Compare combinators on empty input", "Promise combinators",
      "Select the TWO calls whose returned Promises fulfill with an empty array. Their then handlers still run asynchronously.",
      [["`Promise.all([])`", "Correct. No required operation is missing or failing."],
       ["`Promise.race([])`", "With no contenders, there is no settlement to win the race."],
       ["`Promise.any([])`", "There is no success; it rejects with AggregateError."],
       ["`Promise.allSettled([])`", "Correct. The list of outcomes is empty."]], "ad",
      ["all and allSettled have nothing left to wait for and fulfill with [].", "any has no possible success and rejects; race has no winner and stays pending.", "An already fulfilled Promise still invokes its then callback later."], [mdn("all"), mdn("allSettled"), mdn("any"), mdn("race")]),

    O("allsettled-records", "Read allSettled outcome records", "Promise.allSettled()",
      'Promise.allSettled([Promise.resolve("ok"), Promise.reject("offline")])\n  .then(results => console.log(JSON.stringify(results)));',
      ['[{"status":"fulfilled","value":"ok"},{"status":"rejected","reason":"offline"}]', '["ok","offline"]', 'offline', '[{"status":"fulfilled","value":"ok"}]'], "a",
      ["Correct. Each input has a status and either value or reason.", "The results contain outcome objects, not just raw values.", "An input rejection is recorded instead of rejecting this aggregate.", "Rejected inputs are included too."],
      ["Wait for both inputs to settle.", "Represent success with status/value and failure with status/reason.", "The aggregate fulfills with both records."], [mdn("allSettled")]),

    Q("allsettled-order", "Keep every result in input order", "Promise.allSettled()",
      "Input A is still pending, B has rejected, and C has fulfilled. When does `Promise.allSettled([A, B, C])` finish, and in what order are its records?",
      [["Immediately when B rejects; only B is returned.", "That confuses allSettled with a fail-fast operation."],
       ["After A settles; records remain A, B, C.", "Correct. It waits for every outcome and preserves input positions."],
       ["After A settles; records are in completion order.", "Completion timing does not rearrange positions."],
       ["It never finishes because an input rejected.", "Rejected is a settled state, so it can be recorded."]], "b",
      ["B and C already have final outcomes; A does not.", "Wait until A also fulfills or rejects.", "Store each record at its original input index."], [mdn("allSettled")]),

    O("race-rejection", "Let rejection win a race", "Promise.race()",
      'let finish;\nconst later = new Promise(resolve => { finish = resolve; });\nPromise.race([Promise.reject("unavailable"), later])\n  .catch(console.log);\nsetTimeout(() => finish("backup"), 0);',
      ["backup", "unavailable", "[unavailable,backup]", "Nothing"], "b",
      ["race does not wait for a success after an earlier rejection.", "Correct. The first settlement is a rejection.", "race yields one outcome, not a collection.", "The winning rejection is handled by catch."],
      ["The rejection is available before later is finished.", "race adopts the first settled input, whether success or failure.", "Its catch receives unavailable."], [mdn("race")]),

    Q("race-timeout-cancel", "Understand a Promise-based timeout", "Promise.race()",
      "`Promise.race([request, timeout])` rejects because the timeout wins. Which statement is correct?",
      [["The request must have stopped.", "The race result alone does not cancel the underlying request."],
       ["The request must now fulfill with the timeout error.", "A race does not modify an input Promise."],
       ["The request may continue; use a supported AbortSignal to stop it.", "Correct. Timing out the result and cancelling work are separate actions."],
       ["race waits until the request also settles before rejecting.", "race settles as soon as its winning contender settles."]], "c",
      ["The timer settles the aggregate first.", "The request’s underlying work can keep running.", "For APIs supporting it, pass an AbortSignal and abort the operation too."], [mdn("race"),timerRef]),

    O("any-first-success", "Ignore a rejection while seeking a success", "Promise.any()",
      'Promise.any([Promise.reject("mirror down"), Promise.resolve("cached")])\n  .then(console.log);',
      ["mirror down", "cached", "[mirror down,cached]", "An AggregateError"], "b",
      ["One rejection is not enough to reject any while success remains possible.", "Correct. The available fulfillment wins.", "any returns one fulfillment value.", "AggregateError is for when every input rejects."],
      ["One source fails, but another fulfills.", "any looks for the first fulfillment instead of the first settlement.", "It fulfills with cached."], [mdn("any")]),

    O("any-errors-order", "Inspect AggregateError reasons", "Promise.any()",
      'let rejectFirst;\nconst first = new Promise((_, reject) => { rejectFirst = reject; });\nconst second = Promise.reject("B");\nPromise.any([first, second]).catch(error => {\n  console.log(error.name + ":" + error.errors.join(","));\n});\nrejectFirst("A");',
      ["AggregateError:B,A", "Error:A", "AggregateError:A,B", "A,B"], "c",
      ["Reasons use input order, not rejection timing.", "The combined failure is an AggregateError.", "Correct. Both fail; errors follows the input positions.", "The code includes the Error name."],
      ["Both inputs reject, so any has no success.", "Its AggregateError contains every rejection reason.", "The errors array follows [first, second], giving A,B."], [mdn("any")]),

    O("resolve-identity", "Reuse a native Promise with resolve", "Promise.resolve/reject",
      'const original = Promise.resolve(12);\nconsole.log(Promise.resolve(original) === original);',
      ["false", "true", "12", "undefined"], "b",
      ["With an ordinary native Promise of the same constructor, no extra wrapper is needed.", "Correct. This native Promise is returned unchanged.", "The code compares identities rather than awaiting a value.", "The strict comparison produces a boolean."],
      ["original is a normal built-in Promise.", "Promise.resolve sees the same Promise constructor and reuses it.", "The identity comparison is true; this is different from an async function’s returned wrapper Promise."], [mdn("resolve")]),

    O("resolve-thenable", "Adopt a thenable object", "Promise.resolve/reject",
      'const item = { then(resolve) { resolve("accepted"); } };\nPromise.resolve(item).then(console.log);',
      ["[object Object]", "undefined", "accepted", "A TypeError"], "c",
      ["A callable then makes this a thenable whose outcome is adopted.", "The thenable supplies accepted.", "Correct. resolve assimilates this thenable.", "Thenables need not be native Promise instances."],
      ["Check whether item has a callable then.", "Promise.resolve adopts the outcome supplied by that then method.", "Its fulfillment handler receives accepted."], [mdn("resolve")]),

    O("reject-promise-reason", "Reject with a Promise object as the reason", "Promise.resolve/reject",
      'const inner = Promise.resolve("inside");\nPromise.reject(inner).catch(reason => console.log(reason === inner));',
      ["inside", "false", "true", "undefined"], "c",
      ["reject does not unwrap a Promise used as its reason.", "The exact object is retained as the reason.", "Correct. The rejection reason is inner itself.", "catch receives the supplied reason."],
      ["Promise.reject creates a rejected Promise.", "It uses inner itself as the reason instead of adopting inner’s fulfillment.", "The reason and inner are the same object."], [mdn("reject")]),

    O("return-await-catch", "Catch a returned rejection locally", "Async/Await",
      'async function load() {\n  try {\n    return await Promise.reject(new Error("not found"));\n  } catch {\n    return "fallback";\n  }\n}\nload().then(console.log);',
      ["not found", "fallback", "undefined", "A rejection escapes load"], "b",
      ["The local catch replaces the rejection with a successful value.", "Correct. await raises the rejection inside try.", "The catch explicitly returns fallback.", "This awaited rejection is caught locally."],
      ["await makes a rejection throw inside this try block.", "The catch returns fallback, which fulfills load’s returned Promise.", "Without await here, returning the rejected Promise would bypass this local catch."], [awaitRef]),

    O("async-map-all", "Collect async map results", "Async/Await",
      '(async () => {\n  const tasks = [2, 4].map(async n => n * 3);\n  const values = await Promise.all(tasks);\n  console.log(JSON.stringify(values));\n})();',
      ["[6,12]", "[2,4]", "[{},{}]", "12"], "a",
      ["Correct. Each async callback returns a Promise, and all collects their values.", "The callbacks multiply the inputs.", "The code awaits all rather than serializing the Promise objects.", "Both mapped values are retained."],
      ["map immediately builds an array of two Promises.", "Promise.all waits for their fulfillment values.", "Use all to turn an array of Promises into a Promise for an array."], [asyncRef,mdn("all")]),

    O("async-foreach", "Spot an async forEach trap", "Async/Await",
      '(async () => {\n  const values = [];\n  await [1, 2].forEach(async n => {\n    await Promise.resolve();\n    values.push(n);\n  });\n  console.log(JSON.stringify(values));\n})();',
      ["[]", "[1,2]", "[2,1]", "A TypeError"], "b",
      ["In this exact microtask example the callbacks finish before the outer continuation, but that is not a general forEach guarantee.", "Correct for this exact code. Both callback continuations were queued before the outer await continuation.", "The callbacks queue in input order.", "Awaiting undefined is legal."],
      ["forEach returns undefined and does not collect the callback Promises.", "Here, each callback awaits an already fulfilled Promise, so both pushes happen before the outer continuation logs.", "Do not infer that forEach waits: replacing callback work with I/O can change the result. Use for...of with await or map with Promise.all."],
      [ref("MDN — Array.forEach", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach", "Async callback caveat"),awaitRef], {difficulty:"Hard"}),

    Q("async-call-from-regular", "Use an async result from a regular function", "Async/Await",
      "`getLabel()` is async. A regular, non-async function must print its eventual value without changing its own declaration. Which statement works?",
      [["`console.log(getLabel())`", "This logs the returned Promise, not its eventual value."],
       ["`getLabel().then(value => console.log(value))`", "Correct. An async function returns a Promise that a normal function can subscribe to."],
       ["`console.log(await getLabel())` inside this ordinary function", "await is not allowed inside a non-async function body."],
       ["`getLabel().value`", "Promises do not expose their eventual result as a synchronous value property."]], "b",
      ["Calling async code gives the caller a Promise.", "A regular function can attach a then handler.", "Use the value inside that handler instead of attempting a synchronous read."], [asyncRef],
      {publicExamples:publicTask("async-from-regular", "Call async from non-async")}),

    Q("promise-delay-wrapper", "Build a Promise-based delay", "Promise fundamentals",
      "Which function returns a Promise that fulfills after the timer callback runs?",
      [["`const pause = ms => new Promise(resolve => setTimeout(resolve, ms));`", "Correct. The timer calls resolve later."],
       ["`const pause = ms => new Promise(resolve => setTimeout(resolve(), ms));`", "resolve is invoked immediately and its undefined result is passed instead of a callback."],
       ["`const pause = ms => Promise.resolve(setTimeout(() => {}, ms));`", "This fulfills with a timer handle instead of waiting for the timer."],
       ["`const pause = ms => new Promise(() => setTimeout(() => {}, ms));`", "No code calls resolve or reject, so it stays pending."]], "a",
      ["Create a Promise and retain its resolve function.", "Pass the function to the timer rather than calling it now.", "The timer callback settles the Promise when it actually executes; timer delays are not exact execution deadlines."], [timerRef,mdn("Promise")],
      {publicExamples:publicTask("delay-promise", "Delay with a promise")}),

    Q("promise-timer-throw", "Handle errors from a later timer callback", "Promise error handling",
      "A Promise executor schedules a timer whose callback later throws an Error. It never calls reject. Does catch on that Promise automatically handle the timer’s throw?",
      [["Yes, every callback created by the executor is covered.", "The constructor’s synchronous error handling does not wrap later callbacks."],
       ["Yes, but only if catch is attached first.", "Attaching catch early does not turn that throw into this Promise’s rejection."],
       ["No. Catch inside the callback and call reject, or use a Promise API.", "Correct. Later callback errors need to be connected to rejection explicitly."],
       ["No, because timer callbacks cannot throw.", "Callbacks can throw; that does not automatically reject the enclosing Promise."]], "c",
      ["The executor has returned before the timer callback executes.", "A later callback’s throw is outside the constructor’s synchronous handling.", "Bridge callback errors to reject; an uncaught timer throw can otherwise reach Node’s uncaught-exception handling."], [mdn("Promise")],
      {publicExamples:publicTask("error-async", "Error in setTimeout")}),

    O("promisify-callback", "Convert an error-first callback", "Node.js Promise APIs",
      'const { promisify } = require("node:util");\nfunction double(n, callback) { callback(null, n * 2); }\npromisify(double)(9).then(console.log);',
      ["null", "undefined", "18", "9"], "c",
      ["A null error means success, not the result value.", "The callback supplies a value.", "Correct. promisify turns the callback’s successful value into fulfillment.", "The function doubles the input."],
      ["double follows the (error, value) callback convention.", "promisify returns a function that returns a Promise.", "A null error fulfills that Promise with the callback’s second argument, 18."], [utilRef]),

    O("timers-promise-value", "Await a Node.js timer value", "Node.js Promise APIs",
      'const { setTimeout: pause } = require("node:timers/promises");\npause(1, "awake").then(console.log);',
      ["A Timeout object", "awake", "1", "undefined"], "b",
      ["This imports the Promise timer API, not the callback-based timer.", "Correct. The second argument becomes the fulfillment value.", "The delay is not the fulfillment value.", "An explicit fulfillment value is supplied."],
      ["The import selects the Promise-based setTimeout.", "Its first argument is the delay and its second is the value.", "The then handler receives awake after the timer runs."], [timerRef]),

    O("timers-promise-abort", "Cancel a Promise timer with AbortSignal", "Node.js Promise APIs",
      'const { setTimeout: pause } = require("node:timers/promises");\nconst controller = new AbortController();\npause(1000, "done", { signal: controller.signal })\n  .catch(error => console.log(error.name));\ncontroller.abort();',
      ["done", "undefined", "AbortError", "The Promise stays pending forever"], "c",
      ["The timer is cancelled before fulfillment.", "Cancellation supplies an Error.", "Correct. The timer API rejects with AbortError.", "This API explicitly supports signal-based cancellation."],
      ["Pass the controller’s signal into the timer options.", "Abort before the timer fires.", "The timer API cancels its work and rejects; Promises alone do not supply a general cancel method."], [timerRef], {priority:"Supplementary"}),

    O("promise-node-microtasks", "Order nextTick and Promise callbacks in CommonJS", "Promise scheduling",
      'console.log("sync");\nsetTimeout(() => console.log("timer"), 0);\nPromise.resolve().then(() => console.log("promise"));\nqueueMicrotask(() => console.log("microtask"));\nprocess.nextTick(() => console.log("nextTick"));',
      ["sync → promise → microtask → nextTick → timer", "sync → nextTick → promise → microtask → timer", "sync → timer → nextTick → promise → microtask", "nextTick → sync → promise → microtask → timer"], "b",
      ["Top-level CommonJS drains nextTick first; ESM can differ.", "Correct for the explicitly stated top-level CommonJS context.", "The zero-delay timer does not run before these queued callbacks.", "Synchronous logging finishes first."],
      ["Run the synchronous log first.", "At the end of this top-level CommonJS work, drain nextTick before the microtask queue.", "Promise and queueMicrotask callbacks run in enqueue order, then the timer runs. Do not reuse this ordering blindly in ESM."],
      [ref("Node.js — process.nextTick and queueMicrotask", "https://nodejs.org/api/process.html#when-to-use-queuemicrotask-vs-processnexttick", "CommonJS versus ESM scheduling")],
      {assumptions:"Run this entire snippet at the top level of a .cjs file, not an ES module or inside another Promise callback.",difficulty:"Hard"}),

    O("promise-withresolvers", "Use Promise.withResolvers", "Newer Promise APIs",
      'const { promise, resolve } = Promise.withResolvers();\npromise.then(console.log);\nresolve("delivered");',
      ["undefined", "delivered", "[object Promise]", "A Promise cannot be resolved outside its executor"], "b",
      ["An explicit fulfillment value is supplied.", "Correct. The exposed resolver settles its associated Promise.", "then receives the fulfillment value.", "withResolvers deliberately exposes the resolver functions."],
      ["withResolvers returns an object with promise, resolve, and reject.", "Subscribe to promise and call its associated resolve function.", "This is useful for adapting events; check runtime support before using newer APIs."], [mdn("withResolvers")],
      {priority:"Supplementary",runtimeFeature:"withResolvers",assumptions:"Assume this runtime implements Promise.withResolvers. This newer API is supplementary to the guide’s core topics."}),

    O("promise-try", "Capture a synchronous throw with Promise.try", "Newer Promise APIs",
      'console.log("before");\nPromise.try(() => {\n  console.log("callback");\n  throw new Error("broken");\n}).catch(error => console.log(error.message));\nconsole.log("after");',
      ["before → after → callback → broken", "before → callback → after → broken", "before → callback → broken → after", "The throw escapes before after prints"], "b",
      ["Promise.try invokes its callback synchronously, unlike then.", "Correct. The callback runs now and catch runs asynchronously.", "The catch reaction waits until synchronous code finishes.", "Promise.try turns this throw into a rejection."],
      ["Promise.try invokes the callback immediately.", "It converts the synchronous throw into a rejected Promise.", "The after log runs before the catch callback. Feature-check newer APIs; Promise.resolve(fn()) alone cannot catch a synchronous throw from fn."], [mdn("try")],
      {priority:"Supplementary",runtimeFeature:"try",assumptions:"Assume Promise.try is implemented. Availability varies by Node.js version; this is supplementary newer-API coverage."}),
  ];
}
