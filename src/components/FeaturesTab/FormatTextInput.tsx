import React, { useState } from 'react';
import { formatText } from '../../utils/formatText';
import './FormatTextInput.css';

const FormatTextInput: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormat = async () => {
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    const result = await formatText(text);

    if (result) {
      setText(result.formattedText);
    } else {
      setError('Failed to format text. Please check your API key in Settings tab.');
    }

    setIsLoading(false);
  };

  return (
    <div className="format-text-section">
      <h3 className="format-text-label">Text Formatter</h3>
      <p className="format-text-description">
        Format your English text to match GitHub comment style. Fixes grammar, spelling, and improves clarity.
      </p>
      <textarea
        className="format-textarea"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setError(null);
        }}
        placeholder="Type or paste your text here..."
        disabled={isLoading}
      />
      <div className="format-textarea-footer">
        <button
          className="format-btn format-btn-primary"
          onClick={handleFormat}
          disabled={!text.trim() || isLoading}
          title="Format text"
        >
          {isLoading ? (
            <>
              <span className="format-btn-spinner" />
              Formatting...
            </>
          ) : (
            <>
              <svg height="14" viewBox="0 0 16 16" width="14" fill="currentColor">
                <path fillRule="evenodd" clipRule="evenodd" d="M2 3.75A.75.75 0 012.75 3h10.5a.75.75 0 010 1.5H2.75A.75.75 0 012 3.75zm0 4A.75.75 0 012.75 7h10.5a.75.75 0 010 1.5H2.75A.75.75 0 012 7.75zm0 4a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75z" />
              </svg>
              Format
            </>
          )}
        </button>
        <span className="format-textarea-char-count">
          {text.length} characters
        </span>
      </div>
      {error && <div className="format-error">{error}</div>}
    </div>
  );
};

export default FormatTextInput;
