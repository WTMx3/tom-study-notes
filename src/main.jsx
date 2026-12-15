import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Database,
  Terminal,
  Atom,
  Search,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Check,
  CheckCheck,
  Bookmark,
  BookOpen,
  Layers,
  Plus,
  X,
  Clock3,
  Copy,
  Download,
  Code2,
  Sparkles,
  ListFilter,
  SlidersHorizontal,
  Menu,
  CircleHelp,
  StickyNote,
  CheckCircle2,
  FileText,
  RotateCcw,
} from "lucide-react";
import {
  collections as baseCollections,
  questions as baseQuestions,
  reviewedOn,
  guideMarkdown,
  executableCode,
  codeLanguage,
} from "./data";
import "./styles.css";
import { questionBriefMarkdown } from "./briefs";
import { mcqQuestions, mcqMarkdown } from "./mcq";

const icons = { database: Database, terminal: Terminal, atom: Atom };
const storageKey = "fieldnotes-library-v1";
function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "{}");
  } catch {
    return {};
  }
}
const initial = readStorage();
const Markdown = lazy(() => import("./Markdown.jsx"));
const ProblemPanel = lazy(() => import("./ProblemPanel.jsx"));
const QueryEvolution = lazy(() => import("./QueryEvolution.jsx"));
const MCQPanel = lazy(() => import("./MCQPanel.jsx"));
function download(name, text, type = "text/markdown") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function App() {
  const [customCollections, setCustomCollections] = useState(
    initial.collections || [],
  );
  const [customQuestions, setCustomQuestions] = useState(
    initial.questions || [],
  );
  const [progress, setProgress] = useState(initial.progress || {});
  const [bookmarks, setBookmarks] = useState(initial.bookmarks || []);
  const [notes, setNotes] = useState(initial.notes || {});
  const [quizResults, setQuizResults] = useState(initial.quizResults || {});
  const [quizDrafts, setQuizDrafts] = useState({});
  const [originalTexts, setOriginalTexts] = useState(
    initial.originalTexts || {},
  );
  const [collectionId, setCollectionId] = useState("sql");
  const [view, setView] = useState("collection");
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All levels");
  const [difficulty, setDifficulty] = useState("All difficulties");
  const [status, setStatus] = useState("All progress");
  const [sort, setSort] = useState("Recommended");
  const [topic, setTopic] = useState("All topics");
  const [priority, setPriority] = useState("All priorities");
  const [quizFilter, setQuizFilter] = useState("All answers");
  const [practiceSource, setPracticeSource] = useState("All practice sources");
  const [questionFormat, setQuestionFormat] = useState("All formats");
  const [exerciseFilter, setExerciseFilter] = useState("All exercises");
  const [selectedId, setSelectedId] = useState(
    decodeURIComponent(location.hash.slice(1)) || null,
  );
  const [questionSequence, setQuestionSequence] = useState([]);
  const [kind, setKind] = useState("typical");
  const [tabName, setTabName] = useState("walkthrough");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const searchRef = useRef();
  const allCollections = [...baseCollections, ...customCollections];
  const questions = [...baseQuestions, ...mcqQuestions, ...customQuestions];
  const collection =
    allCollections.find((c) => c.id === collectionId) || allCollections[0];
  const selected = questions.find((q) => q.id === selectedId);
  useEffect(() => {
    if (selected) setCollectionId(selected.collection);
  }, [selectedId]);
  const getProgress = (q) => progress[q.id] || "Not started";
  const inCollection = questions.filter((q) => q.collection === collectionId);
  const collectionMCQs = inCollection.filter((q) => q.type === "mcq");
  const collectionExercises = inCollection.filter((q) => q.type !== "mcq");
  const hasMixedFormats = collectionMCQs.length > 0 && collectionExercises.length > 0;
  const isMCQCollection = view === "collection" && collectionMCQs.length > 0;
  const checkedCount = collectionMCQs.filter((q) => quizResults[q.id]).length;
  const correctCount = collectionMCQs.filter(
    (q) => quizResults[q.id]?.correct,
  ).length;
  const topics = [...new Set(collectionMCQs.map((q) => q.topic))];
  const priorities = [...new Set(collectionMCQs.map((q) => q.priority))];
  const linkedConcepts = selected?.type !== "mcq"
    ? mcqQuestions.filter((q) => q.relatedExercises?.some((exercise) => exercise.id === selected?.id))
    : [];
  const mastered = inCollection.filter(
    (q) => getProgress(q) === "Understood",
  ).length;
  const started = inCollection.filter(
    (q) => getProgress(q) !== "Not started",
  ).length;
  const totalMastered = questions.filter(
    (q) => getProgress(q) === "Understood",
  ).length;
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          collections: customCollections,
          questions: customQuestions,
          progress,
          bookmarks,
          notes,
          originalTexts,
          quizResults,
        }),
      );
    } catch {
      setToast(
        "Browser storage is full. Export your library to keep a backup.",
      );
    }
  }, [
    customCollections,
    customQuestions,
    progress,
    bookmarks,
    notes,
    originalTexts,
    quizResults,
  ]);
  useEffect(() => {
    const f = () =>
      setSelectedId(decodeURIComponent(location.hash.slice(1)) || null);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const f = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setModal(null);
        setMobileMenu(false);
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  function openQuestion(q) {
    if (!selected) {
      const list = filtered.some((item) => item.id === q.id)
        ? filtered
        : questions.filter((item) => item.collection === q.collection);
      setQuestionSequence(list.map((item) => item.id));
    }
    setKind("typical");
    setTabName("walkthrough");
    setSelectedId(q.id);
    location.hash = encodeURIComponent(q.id);
    if (getProgress(q) === "Not started")
      setProgress((p) => ({ ...p, [q.id]: "Studying" }));
    window.scrollTo(0, 0);
  }
  function closeQuestion() {
    setSelectedId(null);
    history.replaceState(null, "", location.pathname + location.search);
  }
  function navigate(id, newView = "collection") {
    closeQuestion();
    setCollectionId(id);
    setView(newView);
    setSearch("");
    setLevel("All levels");
    setDifficulty("All difficulties");
    setStatus("All progress");
    setTopic("All topics");
    setPriority("All priorities");
    setQuizFilter("All answers");
    setPracticeSource("All practice sources");
    setQuestionFormat("All formats");
    setExerciseFilter("All exercises");
    setMobileMenu(false);
  }
  function toggleBookmark(q) {
    setBookmarks((b) =>
      b.includes(q.id) ? b.filter((id) => id !== q.id) : [...b, q.id],
    );
  }
  async function copy(code) {
    try {
      await navigator.clipboard.writeText(code);
      setToast("Code copied to clipboard");
    } catch {
      setToast("Clipboard unavailable. Select the code to copy it.");
    }
  }
  let filtered = (
    view === "saved"
      ? questions.filter((q) => bookmarks.includes(q.id))
      : inCollection
  ).filter(
    (q) =>
      `${q.title} ${q.topic} ${q.summary}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (level === "All levels" || q.level === level) &&
      (difficulty === "All difficulties" || q.difficulty === difficulty) &&
      (status === "All progress" || getProgress(q) === status) &&
      (questionFormat === "All formats" || (questionFormat === "Multiple choice" ? q.type === "mcq" : q.type !== "mcq")) &&
      (topic === "All topics" || q.topic === topic) &&
      (priority === "All priorities" || q.priority === priority) &&
      (practiceSource === "All practice sources" ||
        (practiceSource === "Public example linked" ? q.publicExamples?.length > 0 : q.relatedExercises?.length > 0)) &&
      (exerciseFilter === "All exercises" || q.relatedExercises?.some((exercise) => exercise.id === exerciseFilter)) &&
      (quizFilter === "All answers" ||
        (q.type === "mcq" && ((quizFilter === "Not answered" && !quizResults[q.id]) ||
        (quizFilter === "Correct" && quizResults[q.id]?.correct) ||
        (quizFilter === "Needs review" &&
          quizResults[q.id] &&
          !quizResults[q.id].correct)))),
  );
  if (sort === "Title A–Z")
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "Shortest first") filtered.sort((a, b) => a.minutes - b.minutes);
  if (sort === "Difficulty")
    filtered.sort(
      (a, b) =>
        ["Easy", "Medium", "Hard"].indexOf(a.difficulty) -
        ["Easy", "Medium", "Hard"].indexOf(b.difficulty),
    );
  const nextQuestion =
    filtered.find((q) => getProgress(q) !== "Understood") || filtered[0];
  const hasActiveFilters = Boolean(
    search ||
    level !== "All levels" ||
    difficulty !== "All difficulties" ||
    status !== "All progress" ||
    topic !== "All topics" ||
    priority !== "All priorities" ||
    quizFilter !== "All answers" ||
    practiceSource !== "All practice sources" ||
    questionFormat !== "All formats" ||
    exerciseFilter !== "All exercises",
  );
  // Keep the starting list stable as answers and progress change its filters.
  const navigationQuestions = selected
    ? questionSequence.includes(selected.id)
      ? questionSequence.map((id) => questions.find((q) => q.id === id)).filter(Boolean)
      : questions.filter((q) => q.collection === selected.collection)
    : [];
  const questionPosition = navigationQuestions.findIndex((q) => q.id === selectedId);
  const previousQuestion = navigationQuestions[questionPosition - 1];
  const followingQuestion = navigationQuestions[questionPosition + 1];
  return (
    <div className="app-shell">
      {mobileMenu && (
        <button
          className="sidebar-scrim"
          onClick={() => setMobileMenu(false)}
          aria-label="Close navigation"
        />
      )}
      <aside className={`sidebar ${mobileMenu ? "is-open" : ""}`}>
        <a
          href="#"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            navigate("sql");
          }}
        >
          <span className="brand-icon">
            <Layers size={21} />
          </span>
          Tom's Notes
        </a>
        <div className="workspace-label">YOUR LEARNING SPACE</div>
        <button
          className={`nav-item ${view === "collection" ? "muted-active" : ""}`}
          onClick={() => navigate(collectionId)}
        >
          <BookOpen size={18} /> Study library{" "}
          <span className="nav-count">{questions.length}</span>
        </button>
        <button
          className={`nav-item ${view === "saved" ? "active" : ""}`}
          onClick={() => navigate(collectionId, "saved")}
        >
          <Bookmark size={18} /> Saved for later{" "}
          <span className="nav-count">{bookmarks.length}</span>
        </button>
        <div className="section-label">
          COLLECTIONS{" "}
          <button
            className="icon-button"
            aria-label="Create collection"
            onClick={() => setModal("collection")}
          >
            <Plus size={16} />
          </button>
        </div>
        <nav aria-label="Collections">
          {allCollections.map((c) => {
            const Icon = icons[c.icon] || Database;
            const count = questions.filter((q) => q.collection === c.id).length;
            return (
              <button
                key={c.id}
                className={`nav-item collection-nav ${view === "collection" && collectionId === c.id ? "active" : ""}`}
                onClick={() => navigate(c.id)}
              >
                <Icon size={18} style={{ color: c.color }} />
                {c.name}
                <span className="nav-count">{count}</span>
              </button>
            );
          })}
        </nav>
        <button
          className="new-collection"
          onClick={() => setModal("collection")}
        >
          <Plus size={16} /> New collection
        </button>
        <div className="sidebar-bottom">
          <div className="little-spark">
            <Sparkles size={17} />
          </div>
          <strong>A little progress, every day.</strong>
          <p>
            Understanding beats memorizing.
            <br />
            Make each problem yours.
          </p>
          <div className="mini-progress">
            <i
              style={{
                width: `${questions.length ? (totalMastered / questions.length) * 100 : 0}%`,
              }}
            />
          </div>
          <span>
            {totalMastered} of {questions.length} questions understood
          </span>
        </div>
        <button className="profile" onClick={() => setModal("library")}>
          <span className="avatar">TM</span>
          <span>
            <strong>My study workspace</strong>
            <small>Stored on this device</small>
          </span>
          <SlidersHorizontal size={16} />
        </button>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-toggle"
              onClick={() => setMobileMenu(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <span>Study library</span>
            <ChevronRight size={14} />
            <span className="crumb-current">
              {view === "saved" ? "Saved for later" : collection.name}
            </span>
            {selected && (
              <>
                <ChevronRight size={14} />
                <span className="crumb-question">{selected.title}</span>
              </>
            )}
          </div>
          <div className="topbar-right">
            <span className="private-dot" /> Personal library{" "}
            <button
              className="icon-button"
              aria-label="About this library"
              onClick={() => setModal("about")}
            >
              <CircleHelp size={18} />
            </button>
          </div>
        </header>
        {selected ? (
          <div className="detail-page has-question-navigation">
            <button className="back-button" onClick={closeQuestion}>
              <ChevronLeft size={16} /> Back to questions
            </button>
            <div className="detail-heading">
              <div>
                <div className="eyebrow">
                  {
                    allCollections.find((c) => c.id === selected.collection)
                      ?.name
                  }{" "}
                  COLLECTION <span>/</span> GUIDED PRACTICE
                </div>
                <h1>{selected.title}</h1>
                <div className="question-meta">
                  <span
                    className={`difficulty ${selected.difficulty.toLowerCase()}`}
                  >
                    {selected.difficulty}
                  </span>
                  <span>{selected.level}</span>
                  <span className="meta-dot" />
                  <span>{selected.topic}</span>
                  <span className="meta-dot" />
                  <Clock3 size={13} />
                  <span>{selected.minutes} min</span>
                  {selected.points > 0 && (
                    <>
                      <span className="meta-dot" />
                      <span>{selected.points} points</span>
                    </>
                  )}
                  {selected.solved && (
                    <span className="source-solved">
                      <CheckCircle2 size={12} /> Solved on HackerRank
                    </span>
                  )}
                </div>
              </div>
              <button
                className={`bookmark-large ${bookmarks.includes(selected.id) ? "is-saved" : ""}`}
                onClick={() => toggleBookmark(selected)}
              >
                <Bookmark
                  size={17}
                  fill={
                    bookmarks.includes(selected.id) ? "currentColor" : "none"
                  }
                />
                {bookmarks.includes(selected.id) ? "Saved" : "Save question"}
              </button>
            </div>
            <div className="detail-layout">
              <div className="detail-content">
                {selected.type === "mcq" ? (
                  <MCQPanel
                    key={selected.id}
                    question={selected}
                    previousResult={quizResults[selected.id]}
                    onOpenExercise={(id) => {
                      setQuestionSequence([]);
                      openQuestion(questions.find((q) => q.id === id));
                    }}
                    draftSelection={quizDrafts[selected.id] || []}
                    onDraftChange={(choices) => setQuizDrafts((drafts) => ({ ...drafts, [selected.id]: choices }))}
                    onCheck={(result) =>
                      setQuizResults((previous) => ({
                        ...previous,
                        [selected.id]: {
                          ...result,
                          attempts: (previous[selected.id]?.attempts || 0) + 1,
                          checkedAt: new Date().toISOString(),
                        },
                      }))
                    }
                    onExport={() =>
                      download(
                        `${selected.id}-mcq.md`,
                        mcqMarkdown(selected, quizResults[selected.id]),
                      )
                    }
                  />
                ) : (
                  <>
                    {linkedConcepts.length > 0 && (
                      <section className="exercise-concept-panel" aria-label="Concept questions for this exercise">
                        <div className="panel-heading">
                          <h2><BookOpen size={18} /> Understand the SQL used here</h2>
                        </div>
                        <p>Practice the functions and query decisions in this guide with {linkedConcepts.length} short MCQs.</p>
                        <div className="exercise-concept-links">
                          {linkedConcepts.map((question) => (
                            <button key={question.id} onClick={() => {
                              setQuestionSequence(linkedConcepts.map((q) => q.id));
                              openQuestion(question);
                            }}>{question.title}<ArrowRight size={14} /></button>
                          ))}
                        </div>
                        <button className="secondary-button" onClick={() => {
                          const id = selected.id;
                          navigate("sql");
                          setQuestionFormat("Multiple choice");
                          setExerciseFilter(id);
                        }}>Practice these concepts <ArrowRight size={15} /></button>
                      </section>
                    )}
                    <ProblemPanel
                      key={selected.id}
                      question={selected}
                      originalText={originalTexts[selected.id] || ""}
                      onDownload={() =>
                        download(
                          `${selected.id}-question-brief.md`,
                          questionBriefMarkdown(selected),
                        )
                      }
                      onSave={(text) => {
                        setOriginalTexts((previous) => ({
                          ...previous,
                          [selected.id]: text,
                        }));
                        setToast("Problem text saved on this device");
                      }}
                    />
                    <section className="solution-panel">
                      <div className="solution-title">
                        <div className="eyebrow">FROM REASONING TO QUERY</div>
                        <h2>Build the solution.</h2>
                        <p>Start with a clear approach. Then refine it.</p>
                      </div>
                      <div
                        className="approach-tabs"
                        role="tablist"
                        aria-label="Solution approach"
                      >
                        <button
                          role="tab"
                          aria-selected={kind === "typical"}
                          className={kind === "typical" ? "selected" : ""}
                          onClick={() => setKind("typical")}
                        >
                          <Code2 size={17} />
                          <div>
                            Typical solution<small>Build the intuition</small>
                          </div>
                        </button>
                        <button
                          role="tab"
                          aria-selected={kind === "optimized"}
                          className={kind === "optimized" ? "selected" : ""}
                          onClick={() => setKind("optimized")}
                        >
                          <Sparkles size={17} />
                          <div>
                            Optimized solution<small>Refine the approach</small>
                          </div>
                        </button>
                      </div>
                      <div className="approach-intro">
                        <span className="approach-number">
                          {kind === "typical" ? "01" : "02"}
                        </span>
                        <div>
                          <h3>{selected[kind].label}</h3>
                          <Markdown>{selected[kind].idea}</Markdown>
                        </div>
                      </div>
                      <div className="guide-toolbar">
                        <div className="view-tabs">
                          <button
                            className={
                              tabName === "walkthrough" ? "selected" : ""
                            }
                            onClick={() => setTabName("walkthrough")}
                          >
                            <BookOpen size={14} /> Step-by-step guide
                          </button>
                          <button
                            className={tabName === "code" ? "selected" : ""}
                            onClick={() => setTabName("code")}
                          >
                            <Code2 size={14} /> Complete{" "}
                            {codeLanguage(selected) === "sql" ? "SQL" : "code"}
                          </button>
                        </div>
                        <button
                          className="icon-button"
                          aria-label="Download Markdown guide"
                          title="Download Markdown guide"
                          onClick={() =>
                            download(
                              `${selected.id}-${kind}.md`,
                              guideMarkdown(selected, kind),
                            )
                          }
                        >
                          <Download size={17} />
                        </button>
                      </div>
                      {selected.id === "print-prime-numbers" && (
                        <div className="dialect-note">
                          Before either query, run{" "}
                          <code>SET SESSION group_concat_max_len = 10000;</code>{" "}
                          to prevent truncated output. It is included in
                          Complete SQL.
                        </div>
                      )}
                      {tabName === "walkthrough" ? (
                        <div className="steps">
                          <div className="walkthrough-roadmap">
                            <span>
                              {selected[kind].steps.length} steps · reasoning,
                              evolving queries, and checkpoints
                            </span>
                            <details>
                              <summary>Jump to a step</summary>
                              <ol>
                                {selected[kind].steps.map((step, index) => (
                                  <li key={index}>
                                    <a
                                      href={`#walkthrough-${selected.id}-${kind}-${index}`}
                                      onClick={(event) => {
                                        event.preventDefault();
                                        document
                                          .getElementById(
                                            `walkthrough-${selected.id}-${kind}-${index}`,
                                          )
                                          ?.scrollIntoView({
                                            behavior: "smooth",
                                            block: "start",
                                          });
                                      }}
                                    >
                                      {step.title}
                                    </a>
                                  </li>
                                ))}
                              </ol>
                            </details>
                          </div>
                          {selected[kind].steps.map((step, i) => (
                            <article
                              className="step"
                              id={`walkthrough-${selected.id}-${kind}-${i}`}
                              key={`${selected.id}-${kind}-${i}`}
                            >
                              <span className="step-index">{i + 1}</span>
                              <div className="step-body">
                                <h3>{step.title}</h3>
                                <Markdown>{step.body}</Markdown>
                                {step.change && (
                                  <div className="step-change">
                                    <span>WHAT CHANGES</span>
                                    <p>{step.change}</p>
                                  </div>
                                )}
                                {step.code && (
                                  <QueryEvolution
                                    key={`${selected.id}-${kind}-${i}`}
                                    code={step.code}
                                    previous={
                                      selected[kind].steps
                                        .slice(0, i)
                                        .reverse()
                                        .find((previous) => previous.code)?.code
                                    }
                                    language={codeLanguage(selected)}
                                    number={i + 1}
                                    onCopy={copy}
                                  />
                                )}
                                {step.expected && (
                                  <div className="step-expected">
                                    <h4>What to expect</h4>
                                    <Markdown>{step.expected}</Markdown>
                                  </div>
                                )}
                                {step.checkpoint && (
                                  <div className="step-checkpoint">
                                    <CheckCircle2 size={15} />
                                    <div>
                                      <h4>Pause and check</h4>
                                      <Markdown>{step.checkpoint}</Markdown>
                                    </div>
                                  </div>
                                )}
                                {step.pitfall && (
                                  <div className="step-pitfall">
                                    <strong>Watch out</strong>
                                    <Markdown>{step.pitfall}</Markdown>
                                  </div>
                                )}
                              </div>
                            </article>
                          ))}
                        </div>
                      ) : (
                        <div className="complete-code code-wrap">
                          <div className="code-label">
                            {codeLanguage(selected) === "sql"
                              ? "MYSQL 8+"
                              : codeLanguage(selected).toUpperCase()}{" "}
                            <button
                              onClick={() =>
                                copy(executableCode(selected, kind))
                              }
                            >
                              <Copy size={14} /> Copy{" "}
                              {codeLanguage(selected) === "sql"
                                ? "SQL"
                                : "code"}
                            </button>
                          </div>
                          <Markdown>
                            {"```" +
                              codeLanguage(selected) +
                              "\n" +
                              executableCode(selected, kind) +
                              "\n```"}
                          </Markdown>
                        </div>
                      )}
                      <div className="performance">
                        <Sparkles size={18} />
                        <div>
                          <h3>What improves, and why</h3>
                          <Markdown>{selected[kind].performance}</Markdown>
                        </div>
                      </div>
                      <div className="solution-footer">
                        <span>
                          {codeLanguage(selected) === "sql"
                            ? "MySQL 8+"
                            : codeLanguage(selected)}{" "}
                          <span>·</span> Authored study solution
                        </span>
                        <button
                          onClick={() =>
                            download(
                              `${selected.id}-${kind}.md`,
                              guideMarkdown(selected, kind),
                            )
                          }
                        >
                          <Download size={14} /> Export Markdown
                        </button>
                      </div>
                    </section>
                  </>
                )}
                <section className="notes-panel">
                  <h2>
                    <StickyNote size={18} /> Your notes
                  </h2>
                  <p>What clicked? What would you do differently next time?</p>
                  <textarea
                    aria-label="Your study notes"
                    placeholder="Write in Markdown. Your notes save automatically on this device…"
                    value={notes[selected.id] || ""}
                    onChange={(e) =>
                      setNotes((n) => ({ ...n, [selected.id]: e.target.value }))
                    }
                  />
                  {notes[selected.id] && (
                    <details>
                      <summary>Preview Markdown</summary>
                      <Markdown>{notes[selected.id]}</Markdown>
                    </details>
                  )}
                </section>
              </div>
              <aside className="study-aside">
                <div className="study-card">
                  <div className="eyebrow">YOUR STUDY PROGRESS</div>
                  <h3>Make it stick.</h3>
                  <p>
                    {selected.type === "mcq"
                      ? "Choose, check, then explain it simply."
                      : "Read, reason, then write it yourself."}
                  </p>
                  <label htmlFor="question-progress">Status</label>
                  <select
                    id="question-progress"
                    value={getProgress(selected)}
                    onChange={(e) =>
                      setProgress((p) => ({
                        ...p,
                        [selected.id]: e.target.value,
                      }))
                    }
                  >
                    <option>Not started</option>
                    <option>Studying</option>
                    <option>Understood</option>
                  </select>
                  <button
                    className="primary-button"
                    onClick={() => {
                      setProgress((p) => ({
                        ...p,
                        [selected.id]:
                          getProgress(selected) === "Understood"
                            ? "Studying"
                            : "Understood",
                      }));
                      setToast(
                        getProgress(selected) === "Understood"
                          ? "Moved back to studying"
                          : "Progress saved. One more concept understood.",
                      );
                    }}
                  >
                    <CheckCheck size={16} />
                    {getProgress(selected) === "Understood"
                      ? "Revisit question"
                      : "Mark as understood"}
                  </button>
                  <div className="study-divider" />
                  <span className="tiny-label">A GOOD PRACTICE LOOP</span>
                  <ol>
                    {selected.type === "mcq" ? (
                      <>
                        <li>Read the exact question</li>
                        <li>Choose before checking</li>
                        <li>Understand every option</li>
                        <li>Retry the missed concept</li>
                      </>
                    ) : (
                      <>
                        <li>Read the problem & example</li>
                        <li>Try the typical approach</li>
                        <li>Compare the optimization</li>
                        <li>Rewrite it from memory</li>
                      </>
                    )}
                  </ol>
                </div>
                <div className="source-card">
                  <ArrowUpRight size={17} />
                  <h4>
                    {selected.type === "mcq"
                      ? "Verify the explanation"
                      : "Practice on the original"}
                  </h4>
                  <p>
                    {selected.type === "mcq"
                      ? "Use the cited documentation to verify the rule behind the answer."
                      : "Use the linked challenge to run your code and check the judge’s test cases."}
                  </p>
                  <a href={selected.url} target="_blank" rel="noreferrer">
                    {selected.type === "mcq"
                      ? "Open documentation"
                      : "Go to HackerRank"}{" "}
                    <ArrowRight size={14} />
                  </a>
                </div>
                <p className="source-note">
                  {selected.type === "mcq"
                    ? "Original practice question. Documentation verifies the answer; HackerRank origin is not claimed."
                    : selected.id.startsWith("custom-")
                      ? "Your authored guide. Use the original challenge to verify your solution."
                      : `Summaries reviewed ${reviewedOn}. SQL guides are independently written and tested on local fixtures, not submitted to HackerRank.`}
                </p>
              </aside>
            </div>
            <nav className="question-navigation" aria-label="Question navigation">
              <button
                className="question-nav-button"
                disabled={!previousQuestion}
                onClick={() => openQuestion(previousQuestion)}
                title={previousQuestion?.title}
                aria-label="Previous question"
              >
                <ChevronLeft size={20} />
                <span>Previous</span>
              </button>
              <div className="question-nav-position">
                <label htmlFor="jump-question">
                  Question {questionPosition + 1} of {navigationQuestions.length}
                </label>
                <select
                  id="jump-question"
                  aria-label="Jump to question"
                  value={selected.id}
                  onChange={(event) => openQuestion(navigationQuestions.find((q) => q.id === event.target.value))}
                >
                  {navigationQuestions.map((q, index) => (
                    <option key={q.id} value={q.id}>{index + 1}. {q.title}</option>
                  ))}
                </select>
              </div>
              <button
                className="question-nav-button question-nav-next"
                disabled={!followingQuestion}
                onClick={() => openQuestion(followingQuestion)}
                title={followingQuestion?.title}
                aria-label="Next question"
              >
                <span>Next</span>
                <ChevronRight size={20} />
              </button>
            </nav>
          </div>
        ) : (
          <div className="collection-page">
            <section className="collection-hero">
              <div className="hero-copy">
                <div className="eyebrow">
                  <span />{" "}
                  {view === "saved" ? "YOUR SHORTLIST" : "THE STUDY LIBRARY"}
                </div>
                <h1>
                  {view === "saved" ? (
                    <>
                      Worth coming
                      <br className="mobile-break" /> back to
                      <span className="orange">.</span>
                    </>
                  ) : (
                    <>
                      A deeper understanding
                      <br />
                      of{" "}
                      <span
                        className="serif"
                        style={{ color: collection.color }}
                      >
                        {collection.name}
                      </span>
                      <span className="orange">.</span>
                    </>
                  )}
                </h1>
                <p>
                  {view === "saved"
                    ? "The questions you want to revisit, all in one place."
                    : collection.description}
                </p>
                <div className="hero-tags">
                  <span>
                    <BookOpen size={14} />
                    {view === "saved"
                      ? `${bookmarks.length} saved questions`
                      : hasMixedFormats
                        ? `${collectionExercises.length} exercises + ${collectionMCQs.length} MCQs`
                        : `${inCollection.length} ${isMCQCollection ? "original MCQs" : "study questions"}`}
                  </span>
                  <span>
                    <Code2 size={14} />
                    {isMCQCollection
                      ? "Check your answers"
                      : view === "saved"
                        ? "Practice & explanations"
                        : "2 approaches each"}
                  </span>
                  <span>
                    <CheckCircle2 size={14} />
                    {isMCQCollection
                      ? "Simple cited explanations"
                      : "Step-by-step Markdown"}
                  </span>
                </div>
              </div>
              <div className="hero-illustration" aria-hidden="true">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="illus-dot dot-one" />
                <div className="illus-dot dot-two" />
                <div className="floating-chip chip-one">
                  <span className="chip-indicator" /> learn by doing
                </div>
                <div className="sql-tile">
                  <Database size={49} strokeWidth={1.4} />
                  <span>{collection.name}</span>
                  <small>
                    {view === "saved"
                      ? "SAVE. REVISIT. LEARN."
                      : "LESS GUESSING. MORE KNOWING."}
                  </small>
                </div>
                <div className="floating-chip chip-two">
                  <Code2 size={14} />{" "}
                  {collectionId === "sql"
                    ? "one query at a time"
                    : "one concept at a time"}{" "}
                  <span>↗</span>
                </div>
                <div className="illus-spark">✳</div>
              </div>
            </section>
            {isMCQCollection && (
              <section className="mcq-collection-brief">
                <div>
                  <span className="eyebrow">MATCHED TO YOUR PREP GUIDE</span>
                  <h3>
                    {collectionId === "sql"
                      ? "MySQL exercises and multiple-choice practice."
                      : collectionId === "react"
                      ? "Class components first. Syntax matters."
                      : "Modules and asynchronous JavaScript first."}
                  </h3>
                  <p>
                    {collectionId === "sql"
                      ? "Study MySQL fundamentals, then practice concepts from all 17 exercises: COALESCE, CASE, EXISTS, aggregates, joins, windows, dates, recursion, and more. Filter by linked exercise to focus your practice."
                      : collectionId === "react"
                      ? "Constructors, super(props), lifecycle, state updates, JSX, styles, and exact property names."
                      : "Promise states, chaining, errors, finally, all / allSettled / race / any, async/await, and Node.js Promise APIs. Newer APIs are supplementary."}
                  </p>
                  <small>
                    Original practice MCQs with documentation-backed answers. No
                    HackerRank question-bank origin is claimed.
                  </small>
                </div>
                <div className="mcq-collection-score">
                  <strong>
                    {checkedCount ? correctCount : "—"}
                    {checkedCount > 0 && <span> / {checkedCount}</span>}
                  </strong>
                  <span>
                    {checkedCount
                      ? "latest checked answers correct"
                      : "Check an answer to start"}
                  </span>
                  <small>
                    {checkedCount} of {collectionMCQs.length} answered
                  </small>
                </div>
              </section>
            )}
            {view === "collection" && inCollection.length > 0 && (
              <div className="learning-overview">
                <div className="overview-icon">
                  <CheckCheck size={23} />
                </div>
                <div className="overview-copy">
                  <strong>
                    {started
                      ? "Keep the momentum going."
                      : "Your next chapter starts here."}
                  </strong>
                  <p>
                    {mastered} of {inCollection.length} questions understood{" "}
                    <span>·</span>{" "}
                    {started
                      ? "Every concept is another step forward."
                      : "Start anywhere. Build at your own pace."}
                  </p>
                </div>
                <div className="overview-progress">
                  <div>
                    <span>Collection progress</span>
                    <strong>
                      {Math.round((mastered / inCollection.length) * 100)}%
                    </strong>
                  </div>
                  <div className="progress-track">
                    <i
                      style={{
                        width: `${(mastered / inCollection.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <button disabled={!nextQuestion} onClick={() => openQuestion(nextQuestion)}>
                  {started ? "Continue learning" : "Start learning"}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
            <section className="questions-section">
              <div className="section-heading">
                <div>
                  <h2>
                    {view === "saved"
                      ? "Saved questions"
                      : "Explore the questions"}{" "}
                    <span>{filtered.length}</span>
                  </h2>
                  <p>
                    {view === "saved"
                      ? "A personal queue for your next study session."
                      : "A little structure for your next “aha” moment."}
                  </p>
                </div>
                <button
                  className="secondary-button"
                  onClick={() => setModal("question")}
                >
                  <Plus size={16} /> Add question
                </button>
              </div>
              {view === "collection" && hasMixedFormats && (
                <div className="question-format-switch" role="group" aria-label="Question format">
                  {[["All formats", inCollection.length], ["Exercises", collectionExercises.length], ["Multiple choice", collectionMCQs.length]].map(([format, count]) => (
                    <button key={format} aria-pressed={questionFormat === format}
                      onClick={() => {
                        setQuestionFormat(format);
                        setTopic("All topics");
                        setPriority("All priorities");
                        setQuizFilter("All answers");
                        setPracticeSource("All practice sources");
                        setExerciseFilter("All exercises");
                      }}>
                      {format} <span>{count}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="filter-bar">
                <div className="search-field">
                  <Search size={17} />
                  <input
                    ref={searchRef}
                    placeholder="Search questions or concepts…"
                    aria-label="Search questions or concepts"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search ? (
                    <button
                      className="icon-button"
                      aria-label="Clear search"
                      onClick={() => setSearch("")}
                    >
                      <X size={14} />
                    </button>
                  ) : (
                    <kbd>Ctrl K</kbd>
                  )}
                </div>
                <div className="filters">
                  <ListFilter size={16} />
                  <select
                    aria-label="Filter skill level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <option>All levels</option>
                    <option>Basic</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                  <select
                    aria-label="Filter difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option>All difficulties</option>
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                  <select
                    aria-label="Filter progress"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option>All progress</option>
                    <option>Not started</option>
                    <option>Studying</option>
                    <option>Understood</option>
                  </select>
                </div>
              </div>
              {isMCQCollection && questionFormat !== "Exercises" && (
                <div className="mcq-collection-filters">
                  <select
                    aria-label="Filter MCQ topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                  >
                    <option>All topics</option>
                    {topics.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter guide priority"
                    value={priority}
                    onChange={(event) => setPriority(event.target.value)}
                  >
                    <option>All priorities</option>
                    {priorities.map((value) => <option key={value}>{value}</option>)}
                  </select>
                  <select
                    aria-label="Filter answer result"
                    value={quizFilter}
                    onChange={(event) => setQuizFilter(event.target.value)}
                  >
                    <option>All answers</option>
                    <option>Not answered</option>
                    <option>Correct</option>
                    <option>Needs review</option>
                  </select>
                  {collectionMCQs.some((q) => q.publicExamples?.length || q.relatedExercises?.length) && (
                    <select aria-label="Filter practice source" value={practiceSource}
                      onChange={(event) => setPracticeSource(event.target.value)}>
                      <option>All practice sources</option>
                      {collectionMCQs.some((q) => q.publicExamples?.length) && <option>Public example linked</option>}
                      {collectionMCQs.some((q) => q.relatedExercises?.length) && <option>Library exercise linked</option>}
                    </select>
                  )}
                  {collectionMCQs.some((q) => q.relatedExercises?.length) && (
                    <select aria-label="Filter linked SQL exercise" value={exerciseFilter}
                      onChange={(event) => setExerciseFilter(event.target.value)}>
                      <option value="All exercises">All exercises</option>
                      {baseQuestions.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}
                    </select>
                  )}
                </div>
              )}
              <div className="results-toolbar">
                <span>
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "question" : "questions"}{" "}
                  <span className="results-sub">
                    {view === "collection" && collectionId === "sql"
                      ? "· Exercise catalog: 13 Intermediate / 4 Advanced"
                      : ""}
                  </span>
                </span>
                <label>
                  Sort by{" "}
                  <select
                    aria-label="Sort questions"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option>Recommended</option>
                    <option>Title A–Z</option>
                    <option>Shortest first</option>
                    <option>Difficulty</option>
                  </select>
                </label>
              </div>
              {filtered.length ? (
                <div className="question-grid">
                  {filtered.map((q, i) => (
                    <article
                      className={`question-card ${getProgress(q) === "Understood" ? "understood" : ""}`}
                      key={q.id}
                    >
                      <div className="card-top">
                        <span
                          className={`difficulty ${q.difficulty.toLowerCase()}`}
                        >
                          <i />
                          {q.difficulty}
                        </span>
                        <span className="level-label">{q.level}</span>
                        {q.type === "mcq" && (
                          <span className="mcq-card-origin">Original MCQ</span>
                        )}
                        {hasMixedFormats && q.type !== "mcq" && <span className="mcq-card-origin">Exercise</span>}
                        <button
                          className={`save-button ${bookmarks.includes(q.id) ? "saved" : ""}`}
                          aria-label={`${bookmarks.includes(q.id) ? "Unsave" : "Save"} ${q.title}`}
                          aria-pressed={bookmarks.includes(q.id)}
                          onClick={() => toggleBookmark(q)}
                        >
                          <Bookmark
                            size={17}
                            fill={
                              bookmarks.includes(q.id) ? "currentColor" : "none"
                            }
                          />
                        </button>
                      </div>
                      <button
                        className="card-title"
                        onClick={() => openQuestion(q)}
                      >
                        {q.title}
                        <ArrowUpRight size={18} />
                      </button>
                      <p className="card-summary">{q.summary}</p>
                      {q.publicExamples?.length > 0 && <span className="mcq-public-tag">Public exercise linked</span>}
                      {q.relatedExercises?.length > 0 && <span className="mcq-public-tag">From {q.relatedExercises[0].title}</span>}
                      <span className="topic-tag">
                        <span>#</span> {q.topic}
                      </span>
                      <div className="card-bottom">
                        <span
                          className={`progress-status ${q.type === "mcq" && quizResults[q.id] ? (quizResults[q.id].correct ? "understood" : "needs-review") : getProgress(q).toLowerCase().replace(" ", "-")}`}
                        >
                          {getProgress(q) === "Understood" ? (
                            <CheckCircle2 size={13} />
                          ) : getProgress(q) === "Studying" ? (
                            <BookOpen size={13} />
                          ) : (
                            <span className="status-circle" />
                          )}
                          {q.type === "mcq" && quizResults[q.id]
                            ? quizResults[q.id].correct
                              ? "Correct"
                              : "Needs review"
                            : getProgress(q)}
                        </span>
                        <span>
                          <Clock3 size={13} />
                          {q.minutes} min <span className="card-divider" />
                          {q.type === "mcq"
                            ? q.format === "multiple"
                              ? `${q.correctAnswers.length} answers`
                              : "1 answer"
                            : "2 solutions"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span>
                    <BookOpen size={27} />
                  </span>
                  <h3>
                    {inCollection.length || view === "saved"
                      ? "No questions here yet."
                      : "A fresh page for your next skill."}
                  </h3>
                  <p>
                    {hasActiveFilters
                      ? "Try a different search or clear your filters."
                      : view === "saved"
                        ? "Bookmark a question to keep it here for later."
                        : `Add your first ${collection.name} question with a problem summary and two guided solutions.`}
                  </p>
                  {hasActiveFilters ? (
                    <button
                      className="secondary-button"
                      onClick={() => {
                        setSearch("");
                        setLevel("All levels");
                        setDifficulty("All difficulties");
                        setStatus("All progress");
                        setTopic("All topics");
                        setPriority("All priorities");
                        setQuizFilter("All answers");
                        setPracticeSource("All practice sources");
                        setQuestionFormat("All formats");
                        setExerciseFilter("All exercises");
                      }}
                    >
                      <RotateCcw size={15} /> Reset filters
                    </button>
                  ) : (
                    <button
                      className="primary-button"
                      onClick={() =>
                        view === "saved"
                          ? navigate("sql")
                          : setModal("question")
                      }
                    >
                      {view === "saved" ? "Explore SQL" : "Add a question"}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              )}
            </section>
            <footer className="page-footer">
              <span>
                <Layers size={14} /> Tom's Notes <span> / </span> Built for
                understanding.
              </span>
              <span>
                Independent study guides <span>·</span>{" "}
                {collectionId === "sql" && view === "collection"
                  ? "MySQL 8+"
                  : isMCQCollection
                  ? "JavaScript & JSX"
                  : view === "saved"
                    ? "SQL & JavaScript"
                    : "MySQL 8+"}{" "}
                <span>·</span>
                <a
                  href={
                    collectionId === "sql" && view === "collection"
                      ? "https://dev.mysql.com/doc/refman/8.4/en/"
                      : isMCQCollection
                      ? collectionId === "react"
                        ? "https://react.dev/reference/react/Component"
                        : "https://nodejs.org/api/modules.html"
                      : "https://www.hackerrank.com/domains/sql"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  {isMCQCollection
                    ? "Answer references"
                    : view === "saved"
                      ? "SQL sources: HackerRank"
                      : "Source: HackerRank"}{" "}
                  <ArrowUpRight size={12} />
                </a>
              </span>
            </footer>
          </div>
        )}
      </main>
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
      {modal && (
        <Modal
          title={
            modal === "collection"
              ? "Create a collection"
              : modal === "question"
                ? "Add a question"
                : modal === "library"
                  ? "Your library"
                  : "About Tom's Notes"
          }
          onClose={() => setModal(null)}
        >
          {modal === "collection" ? (
            <CollectionForm
              onSave={(name) => {
                const id = `collection-${Date.now()}`;
                setCustomCollections((c) => [
                  ...c,
                  {
                    id,
                    name,
                    label: "Keep learning.",
                    icon: "database",
                    color: "#b27743",
                    description: `A place to explore ${name}, one problem at a time.`,
                  },
                ]);
                setModal(null);
                navigate(id);
                setToast("Collection created");
              }}
            />
          ) : modal === "question" ? (
            <QuestionForm
              collections={allCollections}
              defaultCollection={collectionId}
              onSave={(q) => {
                setCustomQuestions((p) => [...p, q]);
                setModal(null);
                navigate(q.collection);
                setToast("Question added to your library");
              }}
            />
          ) : modal === "library" ? (
            <div className="library-settings">
              <p>
                Your study progress, bookmarks, notes, and added content are
                saved in this browser. Export a backup to keep a portable copy.
              </p>
              <button
                className="primary-button"
                onClick={() =>
                  download(
                    "toms-notes-library.json",
                    JSON.stringify(
                      {
                        version: 1,
                        collections: customCollections,
                        questions: customQuestions,
                        progress,
                        bookmarks,
                        notes,
                        originalTexts,
                        quizResults,
                      },
                      null,
                      2,
                    ),
                    "application/json",
                  )
                }
              >
                <Download size={16} /> Export library backup
              </button>
              <label className="import-label">
                Restore from a library backup
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={async (e) => {
                    try {
                      const backup = JSON.parse(await e.target.files[0].text());
                      if (
                        backup.version !== 1 ||
                        !Array.isArray(backup.collections) ||
                        !Array.isArray(backup.questions) ||
                        !Array.isArray(backup.bookmarks) ||
                        !backup.progress ||
                        !backup.notes
                      )
                        throw Error();
                      if (
                        backup.collections.some((c) => !c.id || !c.name) ||
                        backup.questions.some(
                          (q) =>
                            !q.id ||
                            !q.title ||
                            !q.collection ||
                            !q.typical?.steps ||
                            !q.optimized?.steps ||
                            !Array.isArray(q.rules) ||
                            !q.example ||
                            !q.schema ||
                            !/^https:\/\/(www\.)?hackerrank\.com\//.test(q.url),
                        )
                      )
                        throw Error();
                      if (
                        backup.originalTexts &&
                        (typeof backup.originalTexts !== "object" ||
                          Array.isArray(backup.originalTexts) ||
                          Object.values(backup.originalTexts).some(
                            (text) => typeof text !== "string",
                          ))
                      )
                        throw Error();
                      setCustomCollections(backup.collections);
                      setCustomQuestions(backup.questions);
                      setProgress(backup.progress);
                      setBookmarks(backup.bookmarks);
                      setNotes(backup.notes);
                      setOriginalTexts(backup.originalTexts || {});
                      setQuizResults(backup.quizResults || {});
                      setQuizDrafts({});
                      navigate("sql");
                      setModal(null);
                      setToast("Library restored from backup");
                    } catch {
                      setToast("That file is not a valid Tom's Notes backup.");
                    }
                  }}
                />
              </label>
              <p className="source-note">
                Restoring a backup replaces the current saved library state.
                Export it first if you want to keep both.
              </p>
            </div>
          ) : (
            <div className="about">
              <p>
                Tom's Notes is your personal study library. SQL includes all 17
                HackerRank questions listed under the Intermediate and Advanced
                skill filters as reviewed on {reviewedOn}.
              </p>
              <p>
                Skill level and problem difficulty are separate. The summaries,
                examples, and walkthroughs are original teaching material with
                links to the original challenges.
              </p>
              <p>
                Solutions target <strong>MySQL 8+</strong>. “Optimized” may
                improve performance, clarity, or maintainability; each guide
                states the tradeoff. They have local fixture tests, but have not
                been submitted to HackerRank’s judge.
              </p>
              <p>
                SQL also includes {mcqQuestions.filter((q) => q.collection === "sql").length} original MySQL MCQs.
                Switch between exercises and multiple choice in the SQL collection.
                Related public quizzes and answer documentation are cited separately.
              </p>
              <p>
                React has {mcqQuestions.filter((q) => q.collection === "react").length} and Node.js has {mcqQuestions.filter((q) => q.collection === "nodejs").length} original practice MCQs matched
                to your prep guide, with supplementary newer API coverage. Five Node.js questions link related public exercises. Answers cite documentation. These are not
                verified HackerRank question-bank items. Answer results and
                study progress are stored separately, on this device.
              </p>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
function Modal({ title, onClose, children }) {
  const ref = useRef();
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={ref}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          const items = ref.current.querySelectorAll(
            "button,input,textarea,select,a[href]",
          );
          const first = items[0],
            last = items[items.length - 1];
          if (
            e.shiftKey &&
            (document.activeElement === first ||
              document.activeElement === ref.current)
          ) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <button
            className="icon-button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
function CollectionForm({ onSave }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const name = new FormData(e.currentTarget).get("name").trim();
        if (name) onSave(name);
      }}
    >
      <p>Give your next area of learning a home.</p>
      <label>
        Collection name
        <input
          name="name"
          maxLength="60"
          placeholder="e.g. Python, System design, TypeScript"
          required
        />
      </label>
      <button className="primary-button" type="submit">
        <Plus size={16} /> Create collection
      </button>
    </form>
  );
}
function QuestionForm({ collections, defaultCollection, onSave }) {
  const [error, setError] = useState("");
  return (
    <form
      className="question-form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        if (!/^https:\/\/(www\.)?hackerrank\.com\//.test(f.url)) {
          setError("Use an HTTPS HackerRank challenge URL.");
          return;
        }
        const make = (kind) => {
          const blocks = f[`${kind}guide`].trim().split(/\n\s*\n/);
          const steps = blocks.map((body, i) => ({
            title: `Step ${i + 1}`,
            body,
            code: "",
          }));
          steps.push({
            title: "Write the complete solution",
            body: "Put the approach together, then run it against the challenge examples.",
            code: f[`${kind}code`],
          });
          return {
            label:
              f[`${kind}label`] ||
              `${kind === "typical" ? "Typical" : "Optimized"} approach`,
            idea: blocks[0],
            steps,
            code: f[`${kind}code`],
            performance: f[`${kind}performance`],
          };
        };
        onSave({
          id: `custom-${Date.now()}`,
          collection: f.collection,
          language: f.language,
          title: f.title.trim(),
          url: f.url,
          difficulty: f.difficulty,
          level: f.level,
          points: 0,
          minutes: Number(f.minutes),
          topic: f.topic.trim(),
          summary: f.summary,
          rules: f.rules.split("\n").filter(Boolean),
          schema: f.schema,
          example: {
            input: f.input,
            output: f.output,
            explanation: f.explanation,
          },
          typical: make("typical"),
          optimized: make("optimized"),
          solved: false,
        });
      }}
    >
      <p>
        Add a HackerRank problem and your own Markdown explanations. Separate
        guide steps with blank lines.
      </p>
      <label>
        Title
        <input name="title" required maxLength="120" />
      </label>
      <div className="form-grid">
        <label>
          Collection
          <select name="collection" defaultValue={defaultCollection}>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Topic
          <input name="topic" placeholder="e.g. Async patterns" required />
        </label>
        <label>
          Skill level
          <select name="level">
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </label>
        <label>
          Difficulty
          <select name="difficulty">
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </label>
      </div>
      <label>
        HackerRank URL
        <input
          type="url"
          name="url"
          placeholder="https://www.hackerrank.com/challenges/…/problem"
          required
        />
      </label>
      <label>
        Code language
        <select
          name="language"
          defaultValue={defaultCollection === "sql" ? "sql" : "javascript"}
        >
          <option value="sql">SQL · MySQL 8+</option>
          <option value="javascript">JavaScript / JSX</option>
          <option value="typescript">TypeScript / TSX</option>
          <option value="python">Python</option>
        </select>
      </label>
      <label>
        Estimated minutes
        <input
          type="number"
          name="minutes"
          min="1"
          max="300"
          defaultValue="25"
          required
        />
      </label>
      <label>
        Problem summary (Markdown)
        <textarea name="summary" required />
      </label>
      <label>
        Requirements (one per line)
        <textarea name="rules" required />
      </label>
      <label>
        Input schema / parameters
        <textarea name="schema" required />
      </label>
      <div className="form-grid">
        <label>
          Example input
          <textarea name="input" required />
        </label>
        <label>
          Expected output
          <textarea name="output" required />
        </label>
      </div>
      <label>
        Example explanation
        <textarea name="explanation" required />
      </label>
      {["typical", "optimized"].map((kind) => (
        <fieldset key={kind}>
          <legend>
            {kind === "typical" ? "Typical solution" : "Optimized solution"}
          </legend>
          <label>
            Approach title
            <input name={`${kind}label`} required />
          </label>
          <label>
            Step-by-step guide (Markdown)
            <textarea
              name={`${kind}guide`}
              placeholder="Explain the first step.\n\nExplain the next step…"
              required
            />
          </label>
          <label>
            Complete code
            <textarea className="code-input" name={`${kind}code`} required />
          </label>
          <label>
            Performance / tradeoffs
            <textarea name={`${kind}performance`} required />
          </label>
        </fieldset>
      ))}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="primary-button" type="submit">
        <Plus size={16} /> Add to collection
      </button>
    </form>
  );
}

createRoot(document.getElementById("root")).render(
  <Suspense
    fallback={<div className="app-loading">Opening your study guide…</div>}
  >
    <App />
  </Suspense>,
);
