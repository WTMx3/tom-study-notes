import React, { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Check,
  Download,
  RotateCcw,
  ShieldCheck,
  XCircle,
  BookOpen,
} from "lucide-react";
import Markdown from "./Markdown";
import { validateMCQ } from "./mcq";

const inline = { p: "span" };
export default function MCQPanel({
  question,
  previousResult,
  draftSelection,
  onDraftChange,
  onCheck,
  onExport,
  onOpenExercise,
}) {
  const previous = previousResult
    ? validateMCQ(question, previousResult.selectedIds || [])
    : null;
  const [selection, setSelection] = useState(
    previous?.valid ? previous.selectedIds : draftSelection,
  );
  const [checked, setChecked] = useState(previous?.valid ? previous : null);
  const [message, setMessage] = useState("");
  const correctSet = new Set(question.correctAnswers);
  function toggle(id) {
    if (checked) return;
    const next =
      question.format === "single"
        ? [id]
        : selection.includes(id)
          ? selection.filter((value) => value !== id)
          : [...selection, id];
    setSelection(next);
    onDraftChange(next);
    setMessage("");
  }
  function submit(event) {
    event.preventDefault();
    const result = validateMCQ(question, selection);
    if (!result.valid) {
      setMessage(result.message);
      return;
    }
    setChecked(result);
    onCheck(result);
  }
  return (
    <div className="mcq-study">
      <div className="mcq-origin">
        <ShieldCheck size={17} />
        <div>
          <strong>Original MCQ · answers verified against documentation</strong>
          <p>
            Written for Tom’s Notes. This is not a verified HackerRank
            question-bank item.
          </p>
        </div>
      </div>
      {question.relatedExercises?.length > 0 && (
        <section className="mcq-exercise-context" aria-label="Linked exercise and solution snippet">
          <span className="eyebrow">FROM YOUR SQL EXERCISES</span>
          {question.relatedExercises.map((exercise) => (
            <div key={exercise.id}>
              <h3>{exercise.title}</h3>
              <p>This snippet comes from our {exercise.approach} study solution. The MCQ below tests the concept it uses.</p>
              <Markdown>{"```sql\n" + exercise.excerpt + "\n```"}</Markdown>
              <div className="mcq-exercise-actions">
                <button className="secondary-button" onClick={() => onOpenExercise(exercise.id)}>Review exercise <ArrowUpRight size={14} /></button>
                <a href={exercise.url} target="_blank" rel="noreferrer">HackerRank problem <ArrowUpRight size={13} /></a>
              </div>
            </div>
          ))}
        </section>
      )}
      <section className="mcq-question-panel">
        <div className="mcq-question-top">
          <span>
            <BookOpen size={14} />
            {question.priority}
          </span>
          <button
            onClick={onExport}
            aria-label="Export MCQ with answer and explanation"
          >
            <Download size={15} /> Export
          </button>
        </div>
        <div className="guide-alignment">
          <span>PREP GUIDE FOCUS</span>
          {question.guideTopics.join(" · ")}
        </div>
        <div className="mcq-prompt">
          <Markdown>{question.prompt}</Markdown>
        </div>
        <p className="mcq-answer-instruction" id="answer-instruction">
          {question.format === "multiple"
            ? `Select ${question.correctAnswers.length} answers. All correct choices are required, with no extra choices.`
            : "Choose one answer, then check it."}
        </p>
        <form onSubmit={submit}>
          <fieldset
            className="mcq-options"
            aria-describedby="answer-instruction"
          >
            <legend className="sr-only">Answer choices</legend>
            {question.choices.map((choice) => {
              const chosen = selection.includes(choice.id);
              const right = correctSet.has(choice.id);
              return (
                <label
                  className={`mcq-option ${chosen ? "is-selected" : ""} ${checked && right ? "is-correct" : ""} ${checked && chosen && !right ? "is-incorrect" : ""}`}
                  key={choice.id}
                >
                  <input
                    type={question.format === "multiple" ? "checkbox" : "radio"}
                    name={`answer-${question.id}`}
                    checked={chosen}
                    disabled={Boolean(checked)}
                    onChange={() => toggle(choice.id)}
                    value={choice.id}
                  />
                  <span className="mcq-letter">{choice.id.toUpperCase()}</span>
                  <span className="mcq-option-copy">
                    <Markdown components={inline}>{choice.text}</Markdown>
                    {checked && right && (
                      <small>
                        <Check size={12} />
                        Correct choice
                      </small>
                    )}
                    {checked && chosen && !right && (
                      <small>
                        <XCircle size={12} />
                        Your choice · incorrect
                      </small>
                    )}
                  </span>
                </label>
              );
            })}
          </fieldset>
          <div className="mcq-action-row">
            {checked ? (
              <button
                className="secondary-button"
                type="button"
                onClick={() => {
                  setSelection([]);
                  onDraftChange([]);
                  setChecked(null);
                  setMessage("");
                }}
              >
                <RotateCcw size={15} />
                Try again
              </button>
            ) : (
              <button
                type="submit"
                className="primary-button"
                disabled={!selection.length}
              >
                <CheckCircle2 size={15} />
                Check answer
              </button>
            )}
          </div>
          {message && (
            <p role="alert" className="mcq-input-error">
              {message}
            </p>
          )}
        </form>
        <details className="mcq-assumptions">
          <summary>Context and assumptions</summary>
          <p>{question.assumptions}</p>
        </details>
      </section>
      {checked && (
        <section
          className={`mcq-feedback ${checked.correct ? "correct" : "incorrect"}`}
          aria-label="Answer explanation"
        >
          <div className="mcq-verdict" role="status">
            {checked.correct ? (
              <CheckCircle2 size={21} />
            ) : (
              <XCircle size={21} />
            )}
            <div>
              <h2>{checked.correct ? "Correct." : "Not quite yet."}</h2>
              <p>
                {checked.correct
                  ? "You selected the complete correct answer."
                  : `Correct ${question.format === "multiple" ? "choices" : "choice"}: ${question.correctAnswers.map((id) => id.toUpperCase()).join(", ")}.`}
              </p>
            </div>
          </div>
          <div className="mcq-simple-explanation">
            <h3>The simple explanation</h3>
            <Markdown>{question.explanation}</Markdown>
          </div>
          <details className="mcq-choice-reasons" open>
            <summary>Why each option is right or wrong</summary>
            {question.choices.map((choice) => (
              <div key={choice.id} className="mcq-choice-reason">
                <span className={correctSet.has(choice.id) ? "right" : "wrong"}>
                  {choice.id.toUpperCase()}
                </span>
                <div>
                  <strong>
                    {correctSet.has(choice.id) ? "Correct" : "Incorrect"}
                    {selection.includes(choice.id)
                      ? " · You selected this"
                      : ""}
                  </strong>
                  <Markdown>{choice.reason}</Markdown>
                </div>
              </div>
            ))}
          </details>
          <div className="mcq-remember">
            <strong>Remember this</strong>
            <p>{question.takeaway}</p>
          </div>
        </section>
      )}
      <section className="mcq-reference-panel">
        {question.publicExamples?.length > 0 && (
          <div className="mcq-public-examples">
            <h3><BookOpen size={17} /> Public question example</h3>
            {question.publicExamples.map((example) => (
              <a key={example.url} href={example.url} target="_blank" rel="noreferrer">
                <span><strong>{example.title}</strong><small>{example.relationship}</small></span>
                <ArrowUpRight size={15} />
              </a>
            ))}
          </div>
        )}
        <h3>
          <ShieldCheck size={17} />
          Verify the answer
        </h3>
        <p>
          These references support the answer and explanation. They do not
          establish that the question appeared in a HackerRank assessment.
        </p>
        {question.references.map((reference) => (
          <a
            key={reference.url}
            href={reference.url}
            target="_blank"
            rel="noreferrer"
          >
            <span>
              <strong>{reference.title}</strong>
              <small>
                {reference.section} · Checked {reference.checkedOn}
              </small>
            </span>
            <ArrowUpRight size={15} />
          </a>
        ))}
      </section>
    </div>
  );
}
