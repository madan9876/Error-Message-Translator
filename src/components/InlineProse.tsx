import React from "react";

interface InlineProseProps {
  text: string;
  className?: string;
}

/**
 * Safely renders inline `code` and **bold** spans without dangerouslySetInnerHTML.
 */
export function InlineProse({ text, className = "" }: InlineProseProps) {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
          return (
            <code
              key={idx}
              className="mx-0.5 rounded-md border border-stone-200 bg-stone-100 px-1.5 py-0.5 font-mono text-[0.88em] text-amber-800 dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-amber-300"
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-stone-900 dark:text-white">
              {token.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
    </span>
  );
}
