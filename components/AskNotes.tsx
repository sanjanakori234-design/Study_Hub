"use client";
import { useState } from "react";

const SAMPLE_QUESTIONS = [
  "What is normalization?",
  "What are ACID properties?",
  "What is an index in a database?",
  "What is the difference between primary key and foreign key?",
];

interface AskNotesProps {
  notes: string;
}

export default function AskNotes({ notes }: AskNotesProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ask = async (q?: string) => {
    const finalQ = q ?? question;
    if (!finalQ.trim() || !notes.trim()) return;
    setLoading(true);
    setError("");
    setAnswer("");
    setScore(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: finalQ, context: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAnswer(data.answer);
      setScore(data.score);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const confidence = score !== null ? Math.round(score * 100) : null;
  const confidenceColor =
    confidence === null ? "" : confidence > 70 ? "#22c55e" : confidence > 40 ? "#f59e0b" : "#ef4444";

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">💬 Ask From Notes</h2>
          <p className="panel-subtitle">Extractive QA via DistilBERT — answers come directly from your notes</p>
        </div>
      </div>

      <div className="ask-input-row">
        <input
          className="ask-input"
          type="text"
          placeholder="Ask a question about your notes…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
        />
        <button className="action-btn" onClick={() => ask()} disabled={loading || !notes}>
          {loading ? <><span className="spinner" /> Asking…</> : "Ask →"}
        </button>
      </div>

      <div className="sample-questions">
        {SAMPLE_QUESTIONS.map((q) => (
          <button key={q} className="chip-btn" onClick={() => { setQuestion(q); ask(q); }}>
            {q}
          </button>
        ))}
      </div>

      {error && <div className="error-box">❌ {error}</div>}

      {answer && !loading && (
        <div className="answer-box">
          <div className="answer-label">Answer</div>
          <div className="answer-text">{answer}</div>
          {confidence !== null && (
            <div className="confidence-row">
              <span className="confidence-label">Confidence</span>
              <div className="confidence-bar-track">
                <div
                  className="confidence-bar-fill"
                  style={{ width: `${confidence}%`, backgroundColor: confidenceColor }}
                />
              </div>
              <span className="confidence-pct" style={{ color: confidenceColor }}>
                {confidence}%
              </span>
            </div>
          )}
        </div>
      )}

      {!answer && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p>Ask any question and the AI will find the answer directly within your notes — no hallucination.</p>
        </div>
      )}
    </div>
  );
}
