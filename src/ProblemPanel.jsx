import React, { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Download,
  FileText,
  Pencil,
  X,
} from "lucide-react";
import Markdown from "./Markdown";
import { questionBriefs } from "./briefs";

export default function ProblemPanel({
  question,
  originalText,
  onSave,
  onDownload,
}) {
  const brief = questionBriefs[question.id];
  const [view, setView] = useState(brief ? "brief" : "summary");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(originalText);

  function edit() {
    setDraft(originalText);
    setEditing(true);
  }

  return (
    <section className="problem-panel">
      <div className="panel-heading">
        <h2>
          <FileText size={18} /> The question
        </h2>
        <a href={question.url} target="_blank" rel="noreferrer">
          HackerRank <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="problem-tabs" role="tablist" aria-label="Problem content">
        {brief && (
          <button
            role="tab"
            aria-selected={view === "brief"}
            aria-controls="question-brief-panel"
            id="question-brief-tab"
            onClick={() => setView("brief")}
          >
            Question brief
          </button>
        )}
        <button
          role="tab"
          aria-selected={view === "original"}
          aria-controls="original-problem-panel"
          id="original-problem-tab"
          onClick={() => setView("original")}
        >
          Original problem
        </button>
        <button
          role="tab"
          aria-selected={view === "summary"}
          aria-controls="study-summary-panel"
          id="study-summary-tab"
          onClick={() => setView("summary")}
        >
          Study summary
        </button>
      </div>
      {view === "brief" && brief ? (
        <div
          id="question-brief-panel"
          role="tabpanel"
          aria-labelledby="question-brief-tab"
          className="question-brief"
        >
          <div className="brief-disclosure">
            <span>EXTRACTED REQUIREMENTS</span>
            <button
              onClick={onDownload}
              aria-label="Download cited question brief"
            >
              <Download size={14} /> Markdown
            </button>
          </div>
          <p className="brief-objective">{brief.objective}</p>
          <h3>Inputs and relationships</h3>
          <ul>
            {brief.inputs.map((text, index) => (
              <li key={index}>{text}</li>
            ))}
          </ul>
          <pre className="brief-schema">
            <code>{question.schema}</code>
          </pre>
          <h3>
            Required output <span>in this column order</span>
          </h3>
          <ol className="brief-output">
            {brief.output.map((text, index) => (
              <li key={index}>{text}</li>
            ))}
          </ol>
          <div className="brief-ordering">
            <strong>Ordering</strong>
            <p>{brief.ordering}</p>
          </div>
          <h3>Important requirements</h3>
          <ul>
            {brief.requirements.map((text, index) => (
              <li key={index}>{text}</li>
            ))}
          </ul>
          <div className="brief-citation">
            <span>Paraphrased from the official question:</span>
            <a href={question.url} target="_blank" rel="noreferrer">
              HackerRank — {question.title}
              <ArrowUpRight size={13} />
            </a>
            <small>
              Reviewed {brief.reviewedOn}. Solution advice and teaching examples
              are in the other sections.
            </small>
          </div>
        </div>
      ) : view === "original" ? (
        <div
          id="original-problem-panel"
          role="tabpanel"
          aria-labelledby="original-problem-tab"
        >
          {editing ? (
            <form
              className="original-editor"
              onSubmit={(event) => {
                event.preventDefault();
                onSave(draft.trim());
                setEditing(false);
              }}
            >
              <label htmlFor="original-problem-text">
                Paste the problem text
              </label>
              <p>
                Paste text you want to keep alongside this guide. Markdown,
                tables, and code blocks are supported.
              </p>
              <textarea
                id="original-problem-text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Paste the problem statement, constraints, and examples here…"
              />
              <div className="original-actions">
                <button className="primary-button" type="submit">
                  <Check size={14} /> Save problem text
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => setEditing(false)}
                >
                  <X size={14} /> Cancel
                </button>
              </div>
            </form>
          ) : originalText ? (
            <>
              <div className="original-text-toolbar">
                <span>Your saved problem text</span>
                <button onClick={edit}>
                  <Pencil size={13} /> Edit text
                </button>
              </div>
              <div className="original-prose">
                <Markdown>{originalText}</Markdown>
              </div>
            </>
          ) : (
            <div className="original-source">
              <span className="eyebrow">OFFICIAL QUESTION</span>
              <h3>Read the complete problem on HackerRank.</h3>
              <p>
                The official page contains the exact question wording, table
                diagrams, sample inputs, outputs, and explanations. It opens in
                a separate tab so you can keep this guide alongside it.
              </p>
              <a
                className="primary-button"
                href={question.url}
                target="_blank"
                rel="noreferrer"
              >
                Read original problem <ArrowUpRight size={16} />
              </a>
              <div className="original-paste-option">
                <p>Want the text in your study library?</p>
                <button className="secondary-button" onClick={edit}>
                  <FileText size={14} /> Paste problem text
                </button>
              </div>
            </div>
          )}
          {originalText && !editing && (
            <a
              className="original-source-link"
              href={question.url}
              target="_blank"
              rel="noreferrer"
            >
              View official question on HackerRank <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      ) : (
        <div
          id="study-summary-panel"
          role="tabpanel"
          aria-labelledby="study-summary-tab"
          className="study-summary-content"
        >
          <p className="summary-disclosure">
            Rewritten study notes and a teaching example. For the official
            wording and examples, use Original problem.
          </p>
          <Markdown>{question.summary}</Markdown>
          <h3>What your solution needs to do</h3>
          <ul>
            {question.rules.map((rule, index) => (
              <li key={index}>{rule}</li>
            ))}
          </ul>
          <details className="schema" open>
            <summary>Input schema</summary>
            <pre>
              <code>{question.schema}</code>
            </pre>
          </details>
          <details className="example" open>
            <summary>
              A small example <span>Original teaching example</span>
            </summary>
            <div className="example-grid">
              <div>
                <small>INPUT</small>
                <pre>{question.example.input}</pre>
              </div>
              <div>
                <small>EXPECTED OUTPUT</small>
                <pre>{question.example.output}</pre>
              </div>
            </div>
            <p>{question.example.explanation}</p>
          </details>
        </div>
      )}
    </section>
  );
}
