
import React, { useEffect, useMemo, useRef } from 'react';

declare const marked: {
  parse(markdown: string): string;
};

declare const hljs: {
  highlightElement(element: HTMLElement): void;
};

interface ContextViewerProps {
  context: string;
}

const ContextViewer: React.FC<ContextViewerProps> = ({ context }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const contextHtml = useMemo(() => {
    // Wrap the raw context in a markdown code block for consistent styling
    const markdown = `\`\`\`markdown\n${context || 'No context was provided.'}\n\`\`\``;
    if (typeof marked !== 'undefined') {
      return marked.parse(markdown);
    }
    return `<pre><code>${context}</code></pre>`;
  }, [context]);

  useEffect(() => {
    if (contentRef.current && typeof hljs !== 'undefined') {
      const codeBlock = contentRef.current.querySelector('pre > code');
      if (codeBlock) {
        hljs.highlightElement(codeBlock as HTMLElement);
      }
    }
  }, [contextHtml]);

  return (
    <div className="p-4 sm:p-6 h-full overflow-y-auto">
        <div 
          ref={contentRef}
          className="prose prose-invert max-w-none prose-pre:my-0 prose-pre:bg-slate-900/70 prose-pre:border prose-pre:border-slate-700 prose-pre:rounded-lg prose-pre:p-4"
          dangerouslySetInnerHTML={{ __html: contextHtml }}
        />
    </div>
  );
};

export default ContextViewer;
