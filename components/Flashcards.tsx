"use client";
import { useState } from "react";

interface Card {
  question: string;
  answer: string;
}

interface FlashcardsProps {
  summary: string;
}

export default function Flashcards({ summary }: FlashcardsProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [flipped, setFlipped] = useState<boolean[]>([]);
  const [current, setCurrent] = useState(0);

  const generate = async () => {
    if (!summary.trim()) return;
    setLoading(true);
    setError("");
    setCards([]);
    setFlipped([]);
    setCurrent(0);
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCards(data.cards);
      setFlipped(new Array(data.cards.length).fill(false));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Flashcard generation failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleFlip = (i: number) => {
    setFlipped((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">🃏 Flashcards</h2>
          <p className="panel-subtitle">AI-generated Q&A cards powered by Groq llama3-8b</p>
        </div>
        <button className="action-btn" onClick={generate} disabled={loading || !summary}>
          {loading ? <><span className="spinner" /> Generating…</> : "⚡ Generate Cards"}
        </button>
      </div>

      {loading && (
        <div className="loading-bar">
          <div className="loading-bar-inner" />
        </div>
      )}

      {error && <div className="error-box">❌ {error}</div>}

      {cards.length > 0 && !loading && (
        <>
          {/* Progress dots */}
          <div className="card-progress">
            {cards.map((_, i) => (
              <button
                key={i}
                className={`progress-dot ${i === current ? "active" : ""}`}
                onClick={() => setCurrent(i)}
              />
            ))}
          </div>

          {/* Main card */}
          <div className="flashcard-container">
            <div
              className={`flashcard ${flipped[current] ? "flipped" : ""}`}
              onClick={() => toggleFlip(current)}
            >
              <div className="flashcard-inner">
                <div className="flashcard-front">
                  <div className="card-badge">Question {current + 1}/{cards.length}</div>
                  <div className="card-content">{cards[current].question}</div>
                  <div className="card-hint">Click to reveal answer</div>
                </div>
                <div className="flashcard-back">
                  <div className="card-badge answer-badge">Answer</div>
                  <div className="card-content">{cards[current].answer}</div>
                  <div className="card-hint">Click to see question</div>
                </div>
              </div>
            </div>
          </div>

          {/* Nav buttons */}
          <div className="card-nav">
            <button
              className="nav-btn"
              onClick={() => { setCurrent((p) => Math.max(0, p - 1)); setFlipped((f) => f.map(() => false)); }}
              disabled={current === 0}
            >
              ← Prev
            </button>
            <span className="card-counter">{current + 1} / {cards.length}</span>
            <button
              className="nav-btn"
              onClick={() => { setCurrent((p) => Math.min(cards.length - 1, p + 1)); setFlipped((f) => f.map(() => false)); }}
              disabled={current === cards.length - 1}
            >
              Next →
            </button>
          </div>

          {/* All cards grid */}
          <div className="all-cards-section">
            <h3 className="all-cards-title">All Cards</h3>
            <div className="all-cards-grid">
              {cards.map((card, i) => (
                <div
                  key={i}
                  className={`mini-card ${flipped[i] ? "mini-flipped" : ""}`}
                  onClick={() => { setCurrent(i); toggleFlip(i); }}
                >
                  <div className="mini-card-label">{flipped[i] ? "A" : "Q"}</div>
                  <div className="mini-card-text">{flipped[i] ? card.answer : card.question}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {!cards.length && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🃏</div>
          <p>First summarize your notes, then click Generate Cards to create 5 interactive flashcards.</p>
        </div>
      )}
    </div>
  );
}
