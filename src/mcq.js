// Original practice questions, not extracted or reconstructed HackerRank items.
// Topic priorities come from the user-supplied Hacker Rank Prep Guide.docx.
import { buildNodePromiseQuestions } from "./nodePromiseQuestions.js";
import { buildSQLQuestions } from "./sqlMCQQuestions.js";
import { buildExerciseConceptQuestions } from "./exerciseConceptQuestions.js";
export const mcqReviewedOn = "December 14, 2026";
const ref = (title, url, section) => ({
  title,
  url,
  section,
  checkedOn: mcqReviewedOn,
});
const component = (section) =>
  ref(
    "React — Component",
    `https://react.dev/reference/react/Component#${section}`,
    section,
  );
const state = ref(
  "React legacy docs — State and Lifecycle",
  "https://legacy.reactjs.org/docs/state-and-lifecycle.html",
  "State updates and lifecycle",
);
const events = ref(
  "React legacy docs — Handling Events",
  "https://legacy.reactjs.org/docs/handling-events.html",
  "Event syntax and method binding",
);
const jsx = ref(
  "React — Writing Markup with JSX",
  "https://react.dev/learn/writing-markup-with-jsx",
  "JSX rules and naming",
);
const braces = ref(
  "React — JavaScript in JSX with Curly Braces",
  "https://react.dev/learn/javascript-in-jsx-with-curly-braces",
  "Expressions and inline styles",
);
const dom = ref(
  "React DOM — Common components",
  "https://react.dev/reference/react-dom/components/common",
  "DOM props, style, and events",
);
const modules = ref(
  "Node.js — CommonJS modules",
  "https://nodejs.org/api/modules.html",
  "require, module.exports, exports shortcut",
);
const esm = ref(
  "Node.js — ECMAScript modules",
  "https://nodejs.org/api/esm.html",
  "Enabling ESM and import syntax",
);
const promise = ref(
  "Node.js Learn — Discover Promises",
  "https://nodejs.org/learn/asynchronous-work/discover-promises-in-nodejs",
  "Promises and asynchronous execution",
);
const then = ref(
  "MDN — Promise.then",
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then",
  "Return values in a chain",
);
const all = ref(
  "MDN — Promise.all",
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all",
  "Fulfillment and rejection behavior",
);
const caught = ref(
  "MDN — Promise.catch",
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch",
  "Recovery after rejection",
);
const asyncFn = ref(
  "MDN — async function",
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function",
  "Async return values",
);
const awaitRef = ref(
  "MDN — await",
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await",
  "Suspension and rejected promises",
);
const fs = ref(
  "Node.js — File system",
  "https://nodejs.org/api/fs.html",
  "Promise and callback APIs",
);
const blocking = ref(
  "Node.js Learn — Blocking vs non-blocking",
  "https://nodejs.org/learn/asynchronous-work/overview-of-blocking-vs-non-blocking",
  "I/O and the event loop",
);
const npm = ref(
  "npm — npm run",
  "https://docs.npmjs.com/cli/npm-run/",
  "Running package scripts",
);

// options: [option text, explanation]; answer keys stay stable for saved attempts.
function M(
  id,
  collection,
  title,
  topic,
  prompt,
  options,
  correct,
  explanation,
  takeaway,
  references,
  settings = {},
) {
  return {
    id,
    collection,
    title,
    topic,
    prompt,
    summary: settings.summary || prompt.split("\n")[0],
    type: "mcq",
    language: collection === "sql" ? "sql" : "javascript",
    level: settings.level || "Basic",
    difficulty: settings.difficulty || "Easy",
    minutes: settings.minutes || 2,
    priority: settings.priority || "Guide priority",
    choices: options.map(([text, reason], index) => ({
      id: String.fromCharCode(97 + index),
      text,
      reason,
    })),
    correctAnswers: correct.split(""),
    format: correct.length > 1 ? "multiple" : "single",
    explanation,
    takeaway,
    references,
    guideTopics: settings.guideTopics || [topic],
    publicExamples: settings.publicExamples || [],
    runtimeCheck: settings.runtimeCheck,
    sqlCheck: settings.sqlCheck,
    relatedExercises: settings.relatedExercises || [],
    assumptions:
      settings.assumptions ||
      (collection === "sql"
        ? "MySQL 8.0+ with ONLY_FULL_GROUP_BY enabled. Each question states any additional data or character-set assumptions."
        : collection === "react"
        ? "React class-component questions use supported class APIs. JSX examples assume React is available."
        : "Examples run in Node.js. Module questions identify the module format when it affects the answer."),
    provenance: {
      kind: "original",
      label: "Original MCQ · docs verified",
      questionOrigin:
        "Written for Tom’s Notes; not a HackerRank question-bank item.",
      verification:
        "Answer checked against the linked MySQL, React, Node.js, npm, or MDN documentation.",
    },
    url: references[0].url,
    solved: false,
    points: 0,
  };
}
const code = (text) => "```jsx\n" + text + "\n```";
const js = (text) => "```javascript\n" + text + "\n```";

export const mcqQuestions = [
  M(
    "react-class-definition",
    "react",
    "Recognize a class component",
    "Class components",
    "Which declaration defines a React class component, assuming `React` is imported?",
    [
      [
        "`class Greeting extends React.Component { render() { return <h1>Hi</h1>; } }`",
        "Correct. The class extends the React base class and provides render().",
      ],
      [
        "`class Greeting implements React.Component {}`",
        "JavaScript classes do not use implements to inherit React behavior.",
      ],
      [
        "`class Greeting extends React {}`",
        "The React namespace is not the Component base class.",
      ],
      [
        "`function Greeting extends React.Component() {}`",
        "This mixes function syntax with class inheritance and is invalid JavaScript.",
      ],
    ],
    "a",
    "A class component inherits from React.Component and describes its UI in render().",
    "Look for extends React.Component and a render method.",
    [component("defining-a-class-component")],
  ),

  M(
    "react-super-props",
    "react",
    "Read props inside the constructor",
    "constructor() and super(props)",
    "Which statement belongs before `this.state` in this constructor?\n\n" +
      code(
        "class Badge extends React.Component {\n  constructor(props) {\n    // Missing statement\n    this.state = { label: this.props.label };\n  }\n  render() { return <span>{this.state.label}</span>; }\n}",
      ),
    [
      [
        "`this.props = props;`",
        "A derived constructor cannot use this before super().",
      ],
      [
        "`React.Component(props);`",
        "Calling the class like a normal function does not initialize this.",
      ],
      [
        "`super(props);`",
        "Correct. It initializes the base class and makes props available through this.props during construction.",
      ],
      [
        "`this.setState(props);`",
        "This uses this too early and does not replace the superclass constructor call.",
      ],
    ],
    "c",
    "Call super(props) before accessing this in an explicit derived constructor. Passing props also supports this.props inside that constructor.",
    "Initialize the base class before using this.",
    [component("constructor")],
  ),

  M(
    "react-state-initialization",
    "react",
    "Choose valid state initialization",
    "State initialization",
    "Select both valid ways to initialize state in a class extending React.Component. Assume modern class-field syntax is supported.",
    [
      [
        "`state = { count: 0 };` as a class field",
        "Correct. A state class field is supported initialization syntax.",
      ],
      [
        "`this.setState({ count: 0 });` before `super(props)`",
        "This is unavailable before the superclass constructor, and setState is not the initialization tool here.",
      ],
      [
        "`state.count = 0;` outside any declaration",
        "This does not declare the component’s state object.",
      ],
      [
        "`super(props); this.state = { count: 0 };` inside a constructor",
        "Correct. Direct assignment initializes state during construction.",
      ],
    ],
    "ad",
    "State can be initialized in a class field or assigned in the constructor after super(props).",
    "Initialization is different from updating an already mounted component.",
    [component("state"), state],
    { guideTopics: ["Class components", "State initialization"] },
  ),

  M(
    "react-state-update",
    "react",
    "Request a state update",
    "setState()",
    "A mounted class component has `this.state = { open: false }`. Which action requests a React state update?",
    [
      [
        "`this.state.open = true;`",
        "Direct mutation does not request React’s update process.",
      ],
      [
        "`this.setState({ open: true });`",
        "Correct. It queues a state update for React to process.",
      ],
      [
        "`this.props.open = true;`",
        "Props are inputs; mutating them is not a state update.",
      ],
      [
        "`render({ open: true });`",
        "Calling a method yourself does not update the stored state.",
      ],
    ],
    "b",
    "Use setState to request changes after initialization. Changing the state object directly does not ask React to update the UI.",
    "Use setState for updates after initialization.",
    [state, component("setstate")],
  ),

  M(
    "react-state-merge",
    "react",
    "Understand class state merging",
    "setState()",
    'In a class component, state starts as `{ count: 1, theme: "dark" }`. After `this.setState({ count: 2 })` is applied, what is state?',
    [
      [
        "`{ count: 2 }`",
        "Class setState merges the supplied top-level fields instead of replacing the whole object.",
      ],
      ['`{ count: 1, theme: "dark" }`', "The applied update changes count."],
      [
        "`{ count: 2, theme: undefined }`",
        "Omitted top-level state fields are retained.",
      ],
      [
        '`{ count: 2, theme: "dark" }`',
        "Correct. count changes while the existing theme field remains.",
      ],
    ],
    "d",
    "An object passed to class setState is shallowly merged with existing state. This question is about class setState, not a Hook setter.",
    "Class setState retains top-level fields you do not update.",
    [component("setstate"), state],
  ),

  M(
    "react-updater-function",
    "react",
    "Update from the pending state",
    "setState()",
    "A click handler needs to increment a class component’s count using the previous pending value. Which call best expresses that dependency?",
    [
      [
        "`this.setState(prev => ({ count: prev.count + 1 }));`",
        "Correct. React supplies the pending state to the updater.",
      ],
      [
        "`this.setState({ count: this.props.count + 1 });`",
        "This reads a prop, not the pending state value.",
      ],
      [
        "`this.state.count++;`",
        "It mutates state directly without queuing a React update.",
      ],
      [
        "`this.setState(prev => { count: prev.count + 1 });`",
        "These braces form a function body with no returned update object.",
      ],
    ],
    "a",
    "Use an updater function when the next value depends on pending state. Parentheses around the returned object avoid confusing it with a function body.",
    "Previous-state calculations belong in an updater function.",
    [component("setstate"), state],
  ),

  M(
    "react-object-batching",
    "react",
    "Trace two object updates",
    "setState()",
    "Count starts at 0. React batches the two calls in this one click handler. After the batch is applied, what is count?\n\n" +
      code(
        "handleClick = () => {\n  this.setState({ count: this.state.count + 1 });\n  this.setState({ count: this.state.count + 1 });\n};",
      ),
    [
      ["0", "Both calls request an update; count does change."],
      [
        "2",
        "Both object expressions read the same current count before the batch is applied.",
      ],
      [
        "1",
        "Correct. Both calls request count: 1, rather than chaining two increments.",
      ],
      [
        "It is random",
        "The batching assumption makes this example’s result well-defined.",
      ],
    ],
    "c",
    "Both object expressions are evaluated while this.state.count is still 0. Each requests 1. Two functional updater calls would instead build on each other.",
    "Object updates capture values now; updater functions use pending state.",
    [component("setstate"), state],
    { difficulty: "Medium", level: "Intermediate", minutes: 3 },
  ),

  M(
    "react-constructor-optional",
    "react",
    "Know when a constructor is optional",
    "constructor() and super(props)",
    "Does this class need an explicit constructor just to initialize its state?\n\n" +
      code(
        "class Meter extends React.Component {\n  state = { value: 0 };\n  render() { return <span>{this.state.value}</span>; }\n}",
      ),
    [
      [
        "Yes, every React class must declare constructor().",
        "A class can rely on its default constructor.",
      ],
      [
        "No; the state class field is sufficient here.",
        "Correct. The class-field initializer sets the initial state.",
      ],
      [
        "Yes, because render() cannot read class fields.",
        "render can read the initialized instance state.",
      ],
      [
        "No, because this is a function component.",
        "It is explicitly a class extending React.Component.",
      ],
    ],
    "b",
    "An explicit constructor is unnecessary when the class field already performs the required initialization. Class syntax is still supported.",
    "Do not add a constructor only because the component is a class.",
    [component("constructor")],
  ),

  M(
    "react-mount-order",
    "react",
    "Trace the initial mount",
    "Lifecycle methods",
    "On one ordinary client mount of this class in production, which listed order is correct? Ignore other lifecycle APIs and assume no Strict Mode development checks.",
    [
      [
        "`render → constructor → componentDidMount`",
        "The instance must be constructed before render runs.",
      ],
      [
        "`constructor → componentDidMount → render`",
        "The mount callback follows rendering and committing the UI.",
      ],
      [
        "`componentDidMount → render → constructor`",
        "This reverses the creation and mount sequence.",
      ],
      [
        "`constructor → render → componentDidMount`",
        "Correct. Construct the instance, describe the UI, then run post-mount work.",
      ],
    ],
    "d",
    "For the methods named here, construction comes first, render describes the UI, and componentDidMount runs after the component mounts.",
    "Think initialize, describe, then perform post-mount work.",
    [component("componentdidmount"), state],
    {
      assumptions:
        "One client production mount, without Strict Mode development remount checks.",
      guideTopics: ["Class components", "Component lifecycle methods"],
    },
  ),

  M(
    "react-did-mount",
    "react",
    "Place post-mount work",
    "Lifecycle methods",
    "Which class lifecycle method is the usual place to start a subscription after the component is mounted?",
    [
      [
        "`componentDidMount()`",
        "Correct. It runs after mounting and can set up work requiring the mounted component.",
      ],
      [
        "`render()`",
        "Render should describe UI without creating subscriptions.",
      ],
      [
        "`constructor()`",
        "Constructors should not start side effects or subscriptions.",
      ],
      [
        "`componentWillUnmount()`",
        "That is the cleanup point, not the setup point.",
      ],
    ],
    "a",
    "Start the subscription after mounting and arrange corresponding cleanup when the component unmounts.",
    "Pair setup after mounting with cleanup before unmounting.",
    [component("componentdidmount"), state],
  ),

  M(
    "react-did-update-guard",
    "react",
    "Guard work in componentDidUpdate",
    "Lifecycle methods",
    "Why compare `this.props.userId` with `prevProps.userId` before refetching and setting state inside `componentDidUpdate`?",
    [
      [
        "Because prevProps contains the next props.",
        "prevProps contains the earlier props.",
      ],
      [
        "Because componentDidUpdate runs only once.",
        "It can run after later prop or state updates.",
      ],
      [
        "To avoid unnecessary work and an update loop.",
        "Correct. An unconditional state update can trigger another update and another callback.",
      ],
      [
        "To force React to ignore future updates.",
        "The comparison does not disable future updates.",
      ],
    ],
    "c",
    "componentDidUpdate can run again after setState. A relevant-change check stops repeated work when userId has not changed.",
    "Only do update-driven work when its relevant input changes.",
    [component("componentdidupdate")],
    { difficulty: "Medium", level: "Intermediate" },
  ),

  M(
    "react-unmount-cleanup",
    "react",
    "Clean up a timer",
    "Lifecycle methods",
    "A class starts `this.timer = setInterval(...)` in componentDidMount. Where should it call `clearInterval(this.timer)` when leaving the screen?",
    [
      [
        "In every render call.",
        "This would repeatedly stop the timer during normal rendering.",
      ],
      [
        "In componentWillUnmount.",
        "Correct. Cleanup belongs at the unmount lifecycle point.",
      ],
      [
        "Only in the constructor.",
        "The constructor runs before the interval is started.",
      ],
      [
        "It never needs cleanup.",
        "The interval can keep running after the component is removed.",
      ],
    ],
    "b",
    "Clear timers and remove subscriptions when the component unmounts so background work does not outlive it.",
    "Undo external work when the component leaves the screen.",
    [component("componentwillunmount"), state],
  ),

  M(
    "react-render-purity",
    "react",
    "Keep render free of side effects",
    "Lifecycle methods",
    "Which operation belongs in a class component’s render method?",
    [
      [
        "Starting a repeating timer.",
        "A timer is a side effect, not a UI description.",
      ],
      [
        "Calling setState unconditionally.",
        "That can start a render-update loop.",
      ],
      [
        "Subscribing to a websocket.",
        "Subscription setup belongs outside render.",
      ],
      [
        "Returning JSX derived from props and state.",
        "Correct. Render describes the UI for the current inputs.",
      ],
    ],
    "d",
    "Render should compute and return the UI. External work and unguarded updates make it unpredictable.",
    "Render describes; lifecycle methods handle external work.",
    [component("render")],
  ),

  M(
    "react-event-binding",
    "react",
    "Keep this in an event handler",
    "Class components",
    "Which class-field handler preserves the component instance as `this` when passed as `onClick={this.increment}`?",
    [
      [
        "`increment = () => { this.setState(p => ({ count: p.count + 1 })); };`",
        "Correct. The arrow field captures the instance’s this.",
      ],
      [
        "`increment() { this.setState(...); }` without binding",
        "An unbound method does not retain the instance automatically when passed as a callback.",
      ],
      [
        "`increment = this.increment();`",
        "This calls the method during initialization instead of defining the handler.",
      ],
      [
        '`increment = "this.setState(...)";`',
        "A string is not the event-handler function requested here.",
      ],
    ],
    "a",
    "An arrow class field keeps the surrounding instance’s this. Another valid approach is explicitly binding a normal method in the constructor.",
    "Pass a bound method or an arrow handler, not a method call.",
    [events, component("constructor")],
  ),

  M(
    "react-jsx-expression",
    "react",
    "Insert a JavaScript value in JSX",
    "JSX syntax",
    "With `const points = 7`, which JSX displays the number 7?",
    [
      ["`<p>points</p>`", "This is literal text, so it displays points."],
      [
        '`<p>"points"</p>`',
        "The quotes are also text inside this JSX content.",
      ],
      [
        "`<p>{points}</p>`",
        "Correct. Curly braces evaluate the JavaScript expression.",
      ],
      [
        "`<p>${points}</p>`",
        "Dollar-sign template syntax does not replace JSX expression braces.",
      ],
    ],
    "c",
    "Use braces when JSX should evaluate a JavaScript value rather than display literal text.",
    "Braces switch JSX content into a JavaScript expression.",
    [braces],
  ),

  M(
    "react-jsx-root",
    "react",
    "Return adjacent JSX elements",
    "JSX syntax",
    "Which return value groups two sibling elements without adding an extra DOM wrapper?",
    [
      [
        "`return (<h1>A</h1><p>B</p>);`",
        "Adjacent JSX expressions need grouping into one returned expression.",
      ],
      [
        "`return (<><h1>A</h1><p>B</p></>);`",
        "Correct. A Fragment groups siblings without an extra DOM element.",
      ],
      [
        "`return {<h1>A</h1>, <p>B</p>};`",
        "This is not valid grouping syntax for JSX.",
      ],
      ["`return (<h1>A<p>B</h1></p>);`", "The tags are incorrectly nested."],
    ],
    "b",
    "A Fragment provides the single JSX grouping while leaving the DOM without a new container element.",
    "Use a Fragment when grouping should not add markup.",
    [jsx],
  ),

  M(
    "react-jsx-close-tags",
    "react",
    "Close an input element in JSX",
    "JSX syntax",
    "Which input element is syntactically valid JSX?",
    [
      [
        '`<input type="text">`',
        "JSX requires this tag to be explicitly closed.",
      ],
      ["`<input type=text />`", "A literal string attribute needs quotes."],
      [
        '`<input type="text"></button>`',
        "The closing tag does not match the input element.",
      ],
      [
        '`<input type="text" />`',
        "Correct. The attribute is quoted and the element is self-closed.",
      ],
    ],
    "d",
    "Even elements that are void in HTML need the proper self-closing syntax in JSX.",
    "Close JSX tags explicitly.",
    [jsx],
  ),

  M(
    "react-component-name",
    "react",
    "Distinguish a component from a DOM tag",
    "Naming conventions",
    "A custom component is defined as `function StatusBadge() { return <span>Ready</span>; }`. How should it be used in JSX?",
    [
      [
        "`<StatusBadge />`",
        "Correct. The capitalized name refers to the JavaScript component.",
      ],
      [
        "`<statusbadge />`",
        "A lowercase JSX tag is treated as an intrinsic element name, not this function.",
      ],
      [
        "`<status-badge />`",
        "This names a custom DOM element, not the defined function variable.",
      ],
      [
        "`<StatusBadge>` with no close tag",
        "It still needs a closing or self-closing tag.",
      ],
    ],
    "a",
    "Capitalization distinguishes a component reference from a built-in or custom DOM tag name.",
    "Start custom React component names with a capital letter.",
    [jsx],
  ),

  M(
    "react-dom-prop-names",
    "react",
    "Choose React DOM property names",
    "Naming conventions",
    "Select both standard React DOM prop names for a CSS class and a label’s control association.",
    [
      ["`classname`", "The capital N matters in className."],
      ["`className`", "Correct. This supplies a CSS class name."],
      ["`htmlFor`", "Correct. This associates a label with a control id."],
      ["`htmlfor`", "The capital F matters in htmlFor."],
    ],
    "bc",
    "React DOM uses className for classes and htmlFor on labels. Exact spelling and capitalization matter.",
    "Recognize className and htmlFor exactly.",
    [dom, jsx],
  ),

  M(
    "react-onclick-syntax",
    "react",
    "Pass a click handler correctly",
    "JSX syntax",
    "Assume `save` is a function. Which prop passes that function to run when the button is clicked?",
    [
      [
        "`<button onClick={save()}>Save</button>`",
        "This calls save during rendering and passes its return value.",
      ],
      [
        '`<button onclick="save()">Save</button>`',
        "This uses HTML-style spelling and a string instead of the React handler function.",
      ],
      [
        "`<button onClick={save}>Save</button>`",
        "Correct. It passes the function itself with the React event prop name.",
      ],
      [
        '`<button onClick="save">Save</button>`',
        "A string is not the requested callback function.",
      ],
    ],
    "c",
    "Use the camelCase prop onClick and pass the function value. Braces around save() would call it immediately.",
    "Pass the function; do not call it while rendering.",
    [events, dom],
  ),

  M(
    "react-inline-style-object",
    "react",
    "Supply inline styles as an object",
    "Inline styles",
    "Which style prop sets a blue background in React JSX?",
    [
      [
        '`style={{ backgroundColor: "blue" }}`',
        "Correct. The outer braces enter JavaScript and the inner braces create the style object.",
      ],
      [
        '`style="background-color: blue"`',
        "React’s style prop expects an object rather than a CSS declaration string.",
      ],
      [
        '`style={backgroundColor: "blue"}`',
        "This is missing the object-expression braces inside the JSX braces.",
      ],
      [
        '`style={{ backgroundColor = "blue" }}`',
        "Object properties use a colon, not an assignment operator.",
      ],
    ],
    "a",
    "The style value is a JavaScript object. The two brace pairs do different jobs: JSX expression and object literal.",
    "JSX braces contain a style object.",
    [braces, dom],
  ),

  M(
    "react-style-camelcase",
    "react",
    "Translate a CSS property into a style key",
    "Inline styles",
    "Which object key represents CSS `margin-top` in a normal React inline style object?",
    [
      [
        "`margin_top`",
        "Underscores do not perform the CSS-to-JavaScript name conversion.",
      ],
      ["`MarginTop`", "The initial letter remains lowercase."],
      ["`margintop`", "The word boundary needs a capital T."],
      ["`marginTop`", "Correct. This is the camelCase form."],
    ],
    "d",
    "Ordinary multiword CSS property names become camelCase keys in a React style object.",
    "For example, margin-top becomes marginTop.",
    [dom, braces],
  ),

  M(
    "react-style-units",
    "react",
    "Interpret numeric style values",
    "Inline styles",
    "For `<div style={{ width: 24, opacity: 0.5 }} />`, how are these two values interpreted?",
    [
      [
        "width is 24% and opacity is 0.5px",
        "Numbers do not automatically mean percentages, and opacity is unitless.",
      ],
      [
        "width is 24px and opacity is the unitless 0.5",
        "Correct. Width is a length property; opacity is unitless.",
      ],
      [
        "Both numbers automatically receive px",
        "Unitless properties such as opacity do not receive px.",
      ],
      [
        "Numeric values are always invalid in React styles",
        "Many React style properties accept numbers.",
      ],
    ],
    "b",
    "React adds px for numeric length properties such as width, but leaves unitless properties such as opacity as numbers.",
    "A number does not mean every CSS property gets the same unit.",
    [dom],
  ),

  M(
    "react-aria-data-names",
    "react",
    "Recognize naming exceptions",
    "Naming conventions",
    "Select all three valid React DOM attributes below.",
    [
      [
        '`aria-label="Close"`',
        "Correct. aria-* attributes keep their lowercase hyphenated spelling.",
      ],
      [
        '`data-testid="close-button"`',
        "Correct. data-* attributes keep their lowercase hyphenated spelling.",
      ],
      ["`tabIndex={0}`", "Correct. This standard DOM prop uses camelCase."],
      ['`class-name="button"`', "Use className for the standard class prop."],
    ],
    "abc",
    "The general camelCase rule has exceptions: aria-* and data-* stay hyphenated.",
    "Remember the aria-* and data-* exceptions.",
    [dom, jsx],
    { difficulty: "Medium", level: "Intermediate" },
  ),

  M(
    "node-commonjs-import",
    "nodejs",
    "Load a local CommonJS module",
    "Modules and imports",
    "`math.cjs` exports `{ double: n => n * 2 }`. Which line loads its double function from `app.cjs` in the same folder?",
    [
      [
        '`const { double } = require("./math.cjs");`',
        "Correct. require returns the local module’s exported object.",
      ],
      [
        '`const { double } = import "./math.cjs";`',
        "This is invalid import syntax.",
      ],
      ['`include("math.cjs").double;`', "include is not Node’s module loader."],
      ['`require.math("./math.cjs");`', "require has no math loader method."],
    ],
    "a",
    "In a .cjs file, require loads the module and returns module.exports. The ./ prefix identifies a relative path.",
    "CommonJS uses require and module.exports.",
    [modules],
    { assumptions: "Both files use the explicit .cjs extension." },
  ),

  M(
    "node-exports-reassignment",
    "nodejs",
    "Understand the exports shortcut",
    "Modules and imports",
    "What is printed by app.cjs?\n\n" +
      js(
        '// util.cjs\nexports = { value: 9 };\n\n// app.cjs\nconst util = require("./util.cjs");\nconsole.log(util.value);',
      ),
    [
      [
        "9",
        "Reassigning the local exports variable does not replace module.exports.",
      ],
      ["A syntax error", "The code is syntactically valid CommonJS."],
      [
        "undefined",
        "Correct. The module still exports its original empty object.",
      ],
      ["The function require", "util is the exported object, not the loader."],
    ],
    "c",
    "exports initially points at module.exports. Assigning a new object to exports only changes that local variable; use module.exports = {...} to replace the export.",
    "Changing an alias is different from changing the exported object.",
    [modules],
    {
      difficulty: "Medium",
      level: "Intermediate",
      assumptions: "Separate .cjs files; util.cjs has no other statements.",
    },
  ),

  M(
    "node-esm-named-import",
    "nodejs",
    "Use a named ES module import",
    "Modules and imports",
    "`math.mjs` contains `export function triple(n) { return n * 3; }`. Which import loads that named export into `app.mjs`?",
    [
      [
        '`import triple from "./math.mjs";`',
        "This asks for a default export, which this module does not declare.",
      ],
      [
        '`import { triple } from "./math.mjs";`',
        "Correct. Braces select the declared named export.",
      ],
      [
        "`const triple = import { triple };`",
        "This is not valid static import syntax.",
      ],
      [
        '`include { triple } from "./math.mjs";`',
        "include is not a JavaScript import keyword.",
      ],
    ],
    "b",
    "A named export is imported with its exported name in braces. A default import is a different form.",
    "Match the import form to the export form.",
    [esm],
    { assumptions: "Both files are ES modules identified by .mjs." },
  ),

  M(
    "node-explicit-module-types",
    "nodejs",
    "Identify explicit module formats",
    "Modules and imports",
    "Select both accurate statements about explicit Node.js module formats.",
    [
      [
        "A .mjs file is an ES module.",
        "Correct. The extension explicitly identifies ESM.",
      ],
      [
        "Every .js file is always CommonJS.",
        "The package type and other Node rules can affect .js interpretation.",
      ],
      [
        "A .cjs file is an ES module.",
        "The .cjs extension explicitly identifies CommonJS.",
      ],
      [
        "A .cjs file is CommonJS.",
        "Correct. The extension explicitly identifies CommonJS.",
      ],
    ],
    "ad",
    "The explicit extensions remove ambiguity: .mjs means ESM and .cjs means CommonJS. Avoid blanket assumptions about .js.",
    "Check the extension and package type before judging module syntax.",
    [esm, modules],
  ),

  M(
    "node-promise-chain-return",
    "nodejs",
    "Follow a returned Promise-chain value",
    "Promises",
    "What does this log?\n\n" +
      js(
        "Promise.resolve(3)\n  .then(value => value * 4)\n  .then(value => console.log(value));",
      ),
    [
      ["3", "The first handler transforms the fulfillment value."],
      ["undefined", "The expression-bodied arrow returns its product."],
      [
        "A Promise object",
        "The second handler receives the resolved value, not the outer Promise object.",
      ],
      ["12", "Correct. The returned product becomes the next handler’s value."],
    ],
    "d",
    "The first then handler returns 3 × 4. The next then receives 12.",
    "A then handler’s returned value feeds the next link.",
    [then, promise],
  ),

  M(
    "node-promise-executor-order",
    "nodejs",
    "Separate the executor from then callbacks",
    "Promises",
    "In a normal Node.js script, which output order is produced?\n\n" +
      js(
        'console.log("A");\nnew Promise(resolve => {\n  console.log("B");\n  resolve();\n}).then(() => console.log("C"));\nconsole.log("D");',
      ),
    [
      [
        "A, B, D, C",
        "Correct. The executor runs immediately; then runs after this synchronous work.",
      ],
      ["A, D, B, C", "The Promise executor is not deferred."],
      [
        "A, B, C, D",
        "The then callback waits until the synchronous code finishes.",
      ],
      [
        "B, A, D, C",
        "The first console.log runs before the Promise is constructed.",
      ],
    ],
    "a",
    "Constructing the Promise runs its executor now. Registering then schedules its callback for later, so D prints before C.",
    "The executor is synchronous; then callbacks are asynchronous.",
    [promise, then],
    { difficulty: "Medium", level: "Intermediate", minutes: 3 },
  ),

  M(
    "node-promise-all-reject",
    "nodejs",
    "Handle a rejection in Promise.all",
    "Promises",
    'Assume no rejection is caught beforehand. What happens to `Promise.all([Promise.resolve(1), Promise.reject(new Error("bad"))])`?',
    [
      [
        "It fulfills with [1, undefined].",
        "Promise.all does not silently turn a rejection into undefined.",
      ],
      ["It fulfills with just [1].", "It does not drop the rejected entry."],
      [
        "It rejects with the rejection reason.",
        "Correct. One rejected input makes the combined Promise reject.",
      ],
      [
        "It automatically cancels every underlying task.",
        "Rejection does not automatically cancel the other operations.",
      ],
    ],
    "c",
    "Promise.all fulfills only when all inputs fulfill. One rejection rejects the combined Promise; cancellation is a separate concern.",
    "All must succeed for Promise.all to fulfill.",
    [all],
  ),

  M(
    "node-promise-catch-recover",
    "nodejs",
    "Recover a rejected chain",
    "Promises",
    "What does the final then log?\n\n" +
      js(
        'Promise.reject(new Error("offline"))\n  .catch(() => "cached")\n  .then(value => console.log(value));',
      ),
    [
      ["offline", "The catch handler returns a replacement value."],
      [
        "cached",
        "Correct. Returning a normal value from catch fulfills the next link.",
      ],
      ["undefined", "The expression-bodied catch handler does return a value."],
      [
        "Nothing, because then can never follow catch",
        "A catch handler returns a Promise and can be followed by then.",
      ],
    ],
    "b",
    "The catch handles the rejection and returns cached. The chain continues as a fulfillment with that value.",
    "Returning a value from catch can recover a chain.",
    [caught],
  ),

  M(
    "node-async-return",
    "nodejs",
    "Understand an async return value",
    "Async/Await",
    "What does calling `async function getCount() { return 6; }` return?",
    [
      [
        "The number 6 directly.",
        "The async function wraps the returned value in a Promise.",
      ],
      ["undefined", "The function has an explicit return value."],
      [
        "A callback that must be called.",
        "Async functions return Promises, not callbacks.",
      ],
      [
        "A Promise that fulfills with 6.",
        "Correct. Awaiting it obtains the value 6.",
      ],
    ],
    "d",
    "An async function returns a Promise even when its body immediately returns a plain value.",
    "async changes the function’s return contract to a Promise.",
    [asyncFn, promise],
  ),

  M(
    "node-await-order",
    "nodejs",
    "See what await pauses",
    "Async/Await",
    "Which output order is produced?\n\n" +
      js(
        'async function run() {\n  console.log("start");\n  await Promise.resolve();\n  console.log("after");\n}\nrun();\nconsole.log("outside");',
      ),
    [
      [
        "start, outside, after",
        "Correct. run pauses at await while the caller continues.",
      ],
      [
        "start, after, outside",
        "Even awaiting an already fulfilled Promise defers continuation.",
      ],
      [
        "outside, start, after",
        "Calling run executes its initial synchronous part immediately.",
      ],
      [
        "after, start, outside",
        "The code before await executes before the continuation.",
      ],
    ],
    "a",
    "await suspends this async function’s continuation. It does not stop the caller or the whole Node.js process.",
    "await pauses the current async function, not all JavaScript.",
    [awaitRef, asyncFn],
    { difficulty: "Medium", level: "Intermediate", minutes: 3 },
  ),

  M(
    "node-await-catch",
    "nodejs",
    "Catch an awaited rejection",
    "Async/Await",
    "Which pattern lets this local try/catch handle the rejected Promise?",
    [
      [
        '`try { Promise.reject(new Error("bad")); } catch (e) { ... }`',
        "A later Promise rejection is not caught just by constructing it in this synchronous try block.",
      ],
      [
        "`try { throw Promise.resolve(); } catch (e) { ... }`",
        "This throws a Promise object; it is not handling the requested rejection.",
      ],
      [
        '`try { await Promise.reject(new Error("bad")); } catch (e) { ... }` inside an async function',
        "Correct. await turns the rejection into a throw at that await expression.",
      ],
      [
        "`try { await.catch(error); } catch (e) { ... }`",
        "This is not valid await syntax.",
      ],
    ],
    "c",
    "Await the Promise inside try. If it rejects, control enters that catch block.",
    "Await inside try when the local catch should handle a rejection.",
    [awaitRef, caught],
    { difficulty: "Medium", level: "Intermediate" },
  ),

  M(
    "node-promise-all-order",
    "nodejs",
    "Read the result order of Promise.all",
    "Async/Await",
    'Assume `slow` eventually fulfills with "first" and `fast` fulfills with "second" sooner. What does `await Promise.all([slow, fast])` produce?',
    [
      [
        '["second", "first"]',
        "Completion order does not reorder Promise.all’s result positions.",
      ],
      [
        '["first", "second"]',
        "Correct. The output positions match the input order.",
      ],
      ['Only "second"', "Promise.all waits for all inputs to fulfill."],
      [
        "A callback function",
        "Awaiting the fulfilled combined Promise obtains the values array.",
      ],
    ],
    "b",
    "Promise.all keeps results in input order even when the operations finish in another order.",
    "Input order determines result positions.",
    [all, awaitRef],
  ),

  M(
    "node-fs-promises",
    "nodejs",
    "Read a file using the Promise API",
    "Node.js fundamentals",
    "Which ES-module pattern reads a text file with Node’s Promise-based file API?",
    [
      [
        '`import { readFile } from "node:fs"; const text = await readFile("a.txt", "utf8");`',
        "This imports the callback API, which requires a callback instead of this usage.",
      ],
      [
        '`const text = require.readFile("a.txt");`',
        "readFile is not a property of the require loader.",
      ],
      [
        '`import readFile from "node:fs/promises";`',
        "The default module object is not a direct readFile function import.",
      ],
      [
        '`import { readFile } from "node:fs/promises"; const text = await readFile("a.txt", "utf8");`',
        "Correct. The Promise API can be awaited and the encoding produces text.",
      ],
    ],
    "d",
    "Import the named readFile function from node:fs/promises. Await it to obtain the file content.",
    "Choose the Promise API when you want await-based file access.",
    [fs, esm],
    {
      assumptions: "An ES module; a.txt exists and is readable.",
      guideTopics: [
        "Modules and imports",
        "Async/Await",
        "General Node.js fundamentals",
      ],
    },
  ),

  M(
    "node-error-first-callback",
    "nodejs",
    "Read an error-first callback",
    "Node.js fundamentals",
    'In `readFile("a.txt", "utf8", (err, data) => { ... })`, what should be checked first?',
    [
      [
        "Whether err indicates a failure.",
        "Correct. Handle the error before using data as successful file content.",
      ],
      [
        "Whether data is always a Promise.",
        "This is the callback API, not the Promise API.",
      ],
      [
        "Whether err contains the successful file text.",
        "Successful content is supplied through data.",
      ],
      [
        "Whether the callback runs before readFile returns.",
        "The asynchronous file read does not use that execution assumption.",
      ],
    ],
    "a",
    "Node’s callback-style readFile follows the error-first convention. Check err before treating data as a successful result.",
    "In an error-first callback, handle the error argument first.",
    [fs],
    { priority: "Supplementary" },
  ),

  M(
    "node-nonblocking-io",
    "nodejs",
    "Understand non-blocking I/O",
    "Node.js fundamentals",
    "Why is an asynchronous file read generally preferable to readFileSync in a busy request handler?",
    [
      [
        "It makes every JavaScript calculation run in parallel.",
        "Asynchronous I/O does not make ordinary JavaScript calculations automatically parallel.",
      ],
      [
        "It guarantees the file is already cached.",
        "The API does not promise that the file is cached.",
      ],
      [
        "It allows the event loop to handle other work while I/O is pending.",
        "Correct. The request handler does not block the event-loop thread waiting on that file read.",
      ],
      [
        "It removes the need to handle file errors.",
        "Asynchronous operations can still fail.",
      ],
    ],
    "c",
    "A synchronous read blocks the calling thread until it finishes. With asynchronous I/O, other event-loop work can continue while the read is pending.",
    "Non-blocking I/O keeps the event loop available.",
    [blocking, fs],
    { priority: "Supplementary" },
  ),

  M(
    "node-npm-script",
    "nodejs",
    "Run a named package script",
    "Basic Node.js syntax",
    'A package.json has `"scripts": { "check": "node check.cjs" }`. Which npm command runs that named script?',
    [
      ["`npm check.cjs`", "This is not the named package-script invocation."],
      ["`npm run check`", "Correct. run selects the check entry in scripts."],
      ["`node npm check`", "This asks Node to execute a file called npm."],
      [
        "`npm import check`",
        "import is not the command for executing this package script.",
      ],
    ],
    "b",
    "npm run followed by the script name executes that entry from package.json.",
    "Use npm run <script-name> for a named package script.",
    [npm],
    { priority: "Supplementary" },
  ),
];

mcqQuestions.push(...buildNodePromiseQuestions(M, ref));
mcqQuestions.push(...buildSQLQuestions(M, ref));
mcqQuestions.push(...buildExerciseConceptQuestions(M, ref));

export function validateMCQ(question, selection) {
  const ids = [...new Set(selection)];
  const known = new Set(question.choices.map((choice) => choice.id));
  if (!ids.length)
    return {
      valid: false,
      correct: false,
      message: "Choose an answer before checking.",
    };
  if (
    ids.some((id) => !known.has(id)) ||
    (question.format === "single" && ids.length !== 1)
  )
    return {
      valid: false,
      correct: false,
      message: "Choose only valid answer options.",
    };
  const correctSet = new Set(question.correctAnswers);
  const missed = question.correctAnswers.filter((id) => !ids.includes(id));
  const extra = ids.filter((id) => !correctSet.has(id));
  return {
    valid: true,
    correct: missed.length === 0 && extra.length === 0,
    selectedIds: ids,
    missed,
    extra,
  };
}

export function mcqMarkdown(question, result) {
  const studyOrigin = typeof location === "undefined" ? "https://notes.thomasmiller.cv" : location.origin;
  const letters = question.correctAnswers
    .map((id) => id.toUpperCase())
    .join(", ");
  const exerciseContext = question.relatedExercises?.length
    ? "\n\n## Linked study exercises\n\n" + question.relatedExercises.map((exercise) =>
      `### ${exercise.title}\n\nConcept: ${exercise.concept}\n\nExcerpt from our authored ${exercise.approach} study solution:\n\n` +
      "```sql\n" + exercise.excerpt + "\n```\n\n" +
      `[HackerRank problem](${exercise.url}) · [Review in Tom’s Notes](${studyOrigin}/#${exercise.id})`
    ).join("\n\n")
    : "";
  const examples = exerciseContext + (question.publicExamples?.length
    ? "\n\n## Public question examples\n\n" + question.publicExamples.map((example) => `- [${example.title}](${example.url}) — ${example.relationship}`).join("\n")
    : "");
  return `# ${question.title}\n\nOriginal practice MCQ for Tom's Notes. Not a verified HackerRank question-bank item.\n\nTopic: ${question.topic}\nPriority: ${question.priority}\n\nContext: ${question.assumptions}\n\n${question.prompt}\n\n${question.choices.map((c) => `${c.id.toUpperCase()}. ${c.text}`).join("\n\n")}\n\n## Answer\n\n${letters}\n\n${question.explanation}\n\n${question.choices.map((c) => `- **${c.id.toUpperCase()}:** ${c.reason}`).join("\n")}\n\n**Remember:** ${question.takeaway}${examples}\n\n## References\n\n${question.references.map((r) => `- [${r.title}](${r.url}) — ${r.section}. Checked ${r.checkedOn}.`).join("\n")}\n${result ? `\nLast checked answer: ${result.correct ? "Correct" : "Needs review"}.\n` : ""}`;
}
