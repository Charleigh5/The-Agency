import React, { useEffect, useMemo, useState, useRef } from 'react';

declare const marked: {
  parse(markdown: string): string;
};

declare const hljs: {
  highlightElement(element: HTMLElement): void;
};

interface ToolInvocationSectionProps {
    agentId: string;
    artifactContent: string;
}

const ToolInvocationSection: React.FC<ToolInvocationSectionProps> = ({ agentId, artifactContent }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const toolInfoContent = useMemo(() => {
    if (agentId !== 'dev') return null;
    // This regex captures the 'LLM Tool Information' section.
    // It starts with the header and continues until it hits the 'Simulated Tool Invocation' header or the end of the string.
    const toolInfoRegex = /(### LLM Tool Information[\s\S]*?)(?=### Simulated Tool Invocation|$)/s;
    const match = artifactContent.match(toolInfoRegex);
    return match ? match[1].trim() : null;
  }, [agentId, artifactContent]);

  const toolInvocationContent = useMemo(() => {
    if (agentId !== 'dev') return null;
    const toolInvocationRegex = /(### Simulated Tool Invocation[\s\S]*?```[\s\S]*?```)/;
    const match = artifactContent.match(toolInvocationRegex);
    return match ? match[0] : null;
  }, [agentId, artifactContent]);

  const toolInfoHtml = useMemo(() => {
    if (!toolInfoContent) return null;
    return typeof marked !== 'undefined' ? marked.parse(toolInfoContent) : `<pre>${toolInfoContent}</pre>`;
  }, [toolInfoContent]);

  const { title: invocationTitle, html: invocationHtml } = useMemo(() => {
    if (!toolInvocationContent) return { title: null, html: null };

    const titleMatch = toolInvocationContent.match(/### (.*)/);
    const title = titleMatch ? titleMatch[1] : 'Simulated Tool Invocation';
    // Isolate just the code block for highlighting.
    const codeBlock = toolInvocationContent.substring(toolInvocationContent.indexOf('```'));

    const html = typeof marked !== 'undefined' ? marked.parse(codeBlock) : `<pre>${codeBlock}</pre>`;
    return { title, html };
  }, [toolInvocationContent]);

  useEffect(() => {
    if (contentRef.current && isExpanded && typeof hljs !== 'undefined') {
      contentRef.current.querySelectorAll('pre > code').forEach((block) => {
        hljs.highlightElement(block as HTMLElement);
      });
    }
  }, [isExpanded, toolInfoHtml, invocationHtml]);
  
  // Auto-expand if content is available, but only on first render
  useEffect(() => {
    if(toolInfoContent || toolInvocationContent) {
        setIsExpanded(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!toolInfoContent && !toolInvocationContent) {
    return null;
  }

  return (
    <div className="my-6 px-0 sm:px-2">
      <div className="border-2 border-purple-500/50 bg-purple-900/20 rounded-lg shadow-lg shadow-purple-500/10 overflow-hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex justify-between items-center p-4 text-left font-bold text-lg text-purple-300 hover:bg-purple-500/10 transition-colors"
          aria-expanded={isExpanded}
          aria-controls="tool-invocation-content"
        >
          <span className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Active Tool Discovery Protocol (ATDP) Report
          </span>
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <div
          id="tool-invocation-content"
          className={`transition-all duration-500 ease-in-out grid ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        >
          <div className="overflow-hidden">
            <div ref={contentRef} className="p-4 border-t border-purple-500/30 divide-y divide-purple-500/20">
              {toolInfoHtml && (
                <div
                    className="prose prose-invert max-w-none py-2 prose-p:text-gray-300 prose-headings:text-purple-300 prose-headings:text-lg prose-strong:text-white prose-li:marker:text-purple-300"
                    dangerouslySetInnerHTML={{ __html: toolInfoHtml }}
                />
              )}
              {invocationHtml && (
                <div className="pt-4">
                   <h3 className="text-lg font-bold text-purple-300 mb-2">{invocationTitle}</h3>
                   <div
                    className="prose prose-invert max-w-none prose-pre:my-0 prose-pre:bg-slate-900/70 prose-pre:border prose-pre:border-slate-700 prose-pre:rounded-lg prose-pre:p-4"
                    dangerouslySetInnerHTML={{ __html: invocationHtml }}
                   />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolInvocationSection;
