/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Check, Copy, Code, Terminal } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!content) return null;

  // Split content by code block markers (```)
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-slate-200">
      {parts.map((part, index) => {
        // Check if this part is a code block
        if (part.startsWith('```') && part.endsWith('```')) {
          const lines = part.slice(3, -3).trim().split('\n');
          // Determine language if specified on the first line
          let language = 'code';
          let codeText = lines.join('\n');

          if (lines.length > 0 && lines[0].trim().length > 0 && !lines[0].includes(' ') && lines[0].length < 15) {
            language = lines[0].trim();
            codeText = lines.slice(1).join('\n');
          }

          return (
            <div
              key={index}
              id={`code-block-${index}`}
              className="my-4 overflow-hidden rounded-lg border border-slate-700/60 bg-slate-900/90 shadow-lg font-mono text-xs"
            >
              {/* Terminal header */}
              <div className="flex items-center justify-between border-b border-slate-700/40 bg-slate-950/70 px-4 py-2 text-[10px] uppercase tracking-wider text-slate-400">
                <div className="flex items-center gap-1.5 font-sans font-medium text-slate-300">
                  <Terminal size={12} className="text-violet-400" />
                  <span>{language}</span>
                </div>
                <button
                  onClick={() => handleCopy(codeText, index)}
                  id={`btn-copy-${index}`}
                  className="flex items-center gap-1 hover:text-white transition-colors duration-200 py-1 px-2 hover:bg-slate-800/60 rounded"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check size={12} className="text-emerald-400" />
                      <span className="text-emerald-400 font-sans font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span className="font-sans font-medium">Copy</span>
                    </>
                  )}
                </button>
              </div>
              {/* Code text content */}
              <div className="overflow-x-auto p-4 select-text">
                <pre className="text-slate-300 whitespace-pre">{codeText}</pre>
              </div>
            </div>
          );
        }

        // Render standard text with custom simple formatting (bold, lists, headers, inline-code)
        const lines = part.split('\n');
        return (
          <div key={index} className="space-y-2">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();

              // Headers
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lineIdx} id={`h4-${lineIdx}`} className="text-base font-semibold text-white tracking-tight mt-4 mb-2 flex items-center gap-1 bg-gradient-to-r from-violet-400 to-emerald-400 bg-clip-text text-transparent">
                    {trimmed.slice(4)}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lineIdx} id={`h3-${lineIdx}`} className="text-lg font-bold text-white tracking-tight mt-5 mb-2 border-b border-slate-800/80 pb-1">
                    {trimmed.slice(3)}
                  </h3>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h2 key={lineIdx} id={`h2-${lineIdx}`} className="text-xl font-extrabold text-white tracking-tight mt-6 mb-3">
                    {trimmed.slice(2)}
                  </h2>
                );
              }

              // Unordered List item
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <ul key={lineIdx} className="list-disc pl-5 space-y-1 my-1">
                    <li className="text-slate-300">
                      {renderInlineFormatting(trimmed.slice(2))}
                    </li>
                  </ul>
                );
              }

              // Ordered List item
              const matchOrdered = trimmed.match(/^(\d+)\.\s(.*)/);
              if (matchOrdered) {
                return (
                  <ol key={lineIdx} className="list-decimal pl-5 space-y-1 my-1">
                    <li className="text-slate-300">
                      {renderInlineFormatting(matchOrdered[2])}
                    </li>
                  </ol>
                );
              }

              // Blockquote
              if (trimmed.startsWith('> ')) {
                return (
                  <blockquote key={lineIdx} className="border-l-4 border-violet-500 bg-violet-950/10 px-4 py-2 rounded-r my-2 italic text-slate-400">
                    {renderInlineFormatting(trimmed.slice(2))}
                  </blockquote>
                );
              }

              // Plain line
              if (trimmed === '') return <div key={lineIdx} className="h-2" />;
              return (
                <p key={lineIdx} className="text-slate-300">
                  {renderInlineFormatting(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

// Function to replace **bold** and `code` with visual JSX tags
function renderInlineFormatting(text: string) {
  // Regex to split on either bold (**), italic (*), or inline code (`)
  const regex = /(\*\*.*?\*\*|`.*?`|\*.*?\*)/g;
  const tokens = text.split(regex);

  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code key={idx} className="bg-slate-800 text-violet-300 px-1.5 py-0.5 rounded font-mono text-xs border border-slate-700/40 select-all mx-0.5">
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-300">
          {token.slice(1, -1)}
        </em>
      );
    }
    return token;
  });
}
