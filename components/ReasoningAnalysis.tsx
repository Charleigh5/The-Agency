import React, { useState, useMemo } from 'react';
import type { ReasoningItem } from '../types';

/**
 * Escapes special characters in a string for use in a regular expression.
 */
const escapeRegExp = (string: string): string => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Takes a body of text and an array of quotes, and returns an HTML string
 * with all occurrences of the quotes wrapped in <mark> tags.
 */
const highlightContext = (context: string, quotes: string[]): string => {
  if (!quotes || quotes.length === 0) return context;
  
  // Create a single regex to find all unique quotes, avoiding duplicates
  const uniqueQuotes = [...new Set(quotes)];
  const regex = new RegExp(uniqueQuotes.map(escapeRegExp).join('|'), 'g');
  
  return context.replace(regex, (match) => 
    `<mark class="bg-yellow-500/30 text-yellow-200 rounded px-1 py-0.5">${match}</mark>`
  );
};

interface ReasoningAnalysisProps {
  reasoning: ReasoningItem[];
  context: string;
}

const ReasoningAnalysis: React.FC<ReasoningAnalysisProps> = ({ reasoning, context }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const allQuotes = useMemo(() => reasoning.map(r => r.source_quote), [reasoning]);

  const highlightedContextHtml = useMemo(() => {
    return highlightContext(context, allQuotes);
  }, [context, allQuotes]);

  return (
    <div className="my-6 px-0 sm:px-2">
      <div className="border-2 border-yellow-500/50 bg-yellow-900/20 rounded-lg shadow-lg shadow-yellow-500/10 overflow-hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex justify-between items-center p-4 text-left font-bold text-lg text-yellow-300 hover:bg-yellow-500/10 transition-colors"
          aria-expanded={isExpanded}
          aria-controls="reasoning-analysis-content"
        >
          <span className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Reasoning Analysis
          </span>
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <div
          id="reasoning-analysis-content"
          className={`transition-all duration-500 ease-in-out grid ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        >
          <div className="overflow-hidden">
            <div className="p-4 border-t border-yellow-500/30">
              <h4 className="font-semibold text-yellow-200 mb-2">Key Context Fragments</h4>
              <div className="p-3 bg-slate-800/50 rounded-md max-h-48 overflow-y-auto">
                <pre
                  className="text-sm text-gray-300 whitespace-pre-wrap break-words"
                  dangerouslySetInnerHTML={{ __html: highlightedContextHtml }}
                />
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-yellow-200 mb-3">Decision Log</h4>
              <div className="space-y-3">
                {reasoning.map((item, index) => (
                  <div key={index} className="group p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 hover:border-yellow-400/80 hover:bg-slate-800/80 transition-all">
                    <blockquote className="border-l-4 border-yellow-500 pl-3 italic text-slate-300 group-hover:text-white">
                      "{item.source_quote}"
                    </blockquote>
                    <p className="mt-2 pl-4 flex items-start gap-2 text-slate-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0 text-yellow-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="flex-1">{item.explanation}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReasoningAnalysis;