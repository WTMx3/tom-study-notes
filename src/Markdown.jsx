import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import sql from "highlight.js/lib/languages/sql";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";

const highlightOptions = {
  languages: { sql, javascript, typescript, python },
  detect: false,
};
export default function Markdown({ children, components }) {
  return (
    <ReactMarkdown
      components={components}
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypeHighlight, highlightOptions]]}
    >
      {children}
    </ReactMarkdown>
  );
}
