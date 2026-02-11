/**
 * Code Block Component
 *
 * Displays code with basic syntax highlighting
 */

import React from 'react';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language }) => {
  return (
    <div className="my-2">
      {language && (
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-mono">
          {language}
        </div>
      )}
      <pre className="bg-gray-900 dark:bg-black text-gray-100 p-3 rounded-lg overflow-x-auto text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
};
