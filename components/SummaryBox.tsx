"use client";

interface SummaryBoxProps {
  summary: string;
  bullets: string[];
  loading: boolean;
  onSummarize: () => void;
  hasNotes: boolean;
}

export default function SummaryBox({ summary, bullets, loading, onSummarize, hasNotes }: SummaryBoxProps) {
  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">🧠 AI Summary</h2>
          <p className="panel-subtitle">Powered by HuggingFace distilbart-cnn-12-6</p>
        </div>
        <button
          className="action-btn"
          onClick={onSummarize}
          disabled={loading || !hasNotes}
        >
          {loading ? <><span className="spinner" /> Summarizing…</> : "✨ Summarize"}
        </button>
      </div>

      {loading && (
        <div className="loading-bar">
          <div className="loading-bar-inner" />
        </div>
      )}

      {summary && !loading && (
        <div className="result-area">
          <div className="summary-text">{summary}</div>

          {bullets.length > 0 && (
            <div className="bullets-section">
              <h3 className="bullets-title">Key Takeaways</h3>
              <ul className="bullets-list">
                {bullets.map((b, i) => (
                  <li key={i} className="bullet-item">
                    <span className="bullet-num">{i + 1}</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!summary && !loading && (
        <div className="empty-state">
          <div className="empty-icon">🧬</div>
          <p>Paste your notes and click Summarize to get a concise AI summary with key takeaways.</p>
        </div>
      )}
    </div>
  );
}
