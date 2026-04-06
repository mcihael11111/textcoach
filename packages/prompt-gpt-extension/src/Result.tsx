import { useState } from 'react';
import { setPromptText as setSitePromptText } from './siteAdapters';

const Result = ({ promptText, onRetry, isManualMode = false }) => {
  const [insertButtonText, setInsertButtonText] = useState('Insert');
  const [copyButtonText, setCopyButtonText] = useState('Copy');

  const handleCopy = () => {
    navigator.clipboard.writeText(promptText).then(() => {
      setCopyButtonText('Copied!');

      setTimeout(() => {
        setCopyButtonText('Copy');
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const handleInsert = () => {
    // Use site adapter to set text
    setSitePromptText(promptText);
    window.postMessage({ type: 'PROMPT_GPT_CLOSE_MODAL' }, '*');
  };

  return (
    <div className="result-container">
      <div className="prompt-text-area">
        {promptText}
      </div>
      <div className="result-buttons">
        {!isManualMode && (
          <button className="result-button primary" onClick={() => handleInsert()}>
            {insertButtonText}
          </button>
        )}
        <button className={`result-button ${isManualMode ? 'primary' : 'secondary'}`} onClick={() => handleCopy()}>
          {copyButtonText}
        </button>
        <button className="result-button secondary retry" onClick={onRetry}>
          Retry
        </button>
      </div>
    </div>
  );
};

export default Result;