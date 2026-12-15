import React, { useState } from "react";
import { Copy, GitCompareArrows } from "lucide-react";
import Markdown from "./Markdown";
import { lineDiff } from "./lineDiff";

export default function QueryEvolution({
  code,
  previous,
  language,
  number,
  onCopy,
}) {
  const [mode, setMode] = useState("query");
  const changes = previous ? lineDiff(previous, code) : [];
  const added = changes.filter((row) => row.type === "added").length;
  const removed = changes.filter((row) => row.type === "removed").length;
  return (
    <div className="code-wrap evolving-code">
      <div className="code-label">
        <span>
          QUERY AFTER STEP {number}{" "}
          <span className="snapshot-badge">Complete snapshot</span>
        </span>
        <button
          aria-label={`Copy query after step ${number}`}
          onClick={() => onCopy(code)}
        >
          <Copy size={13} /> Copy
        </button>
      </div>
      {previous && (
        <div className="evolution-tabs">
          <button
            className={mode === "query" ? "selected" : ""}
            onClick={() => setMode("query")}
            aria-label={`Show full query for step ${number}`}
          >
            Query so far
          </button>
          <button
            className={mode === "diff" ? "selected" : ""}
            onClick={() => setMode("diff")}
            aria-label={`Show changes for step ${number}`}
          >
            <GitCompareArrows size={13} /> Changes from previous query{" "}
            <span>
              +{added} −{removed}
            </span>
          </button>
        </div>
      )}
      {mode === "diff" && previous ? (
        <>
          <div className="diff-key">
            <span>+ Added</span>
            <span>− Removed</span>
            <span>Unmarked lines are retained</span>
          </div>
          <pre
            className="query-diff"
            aria-label={`Query changes for step ${number}`}
          >
            <code>
              {changes.map((row, index) => (
                <span className={`diff-line ${row.type}`} key={index}>
                  <span className="diff-sign" aria-hidden="true">
                    {row.type === "added"
                      ? "+"
                      : row.type === "removed"
                        ? "−"
                        : " "}
                  </span>
                  {row.text || " "}
                </span>
              ))}
            </code>
          </pre>
        </>
      ) : (
        <Markdown>{"```" + language + "\n" + code + "\n```"}</Markdown>
      )}
    </div>
  );
}
