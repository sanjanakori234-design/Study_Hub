"use client";
import { useState } from "react";

interface PlacementStats {
  domain: string;
  rate: string;
  avgDegreeP: string;
  avgSalary: string;
  workexWithRate: string;
  workexWithoutRate: string;
  total: number;
  placed: number;
}

interface PlacementPanelProps {
  summary: string;
}

export default function PlacementPanel({ summary }: PlacementPanelProps) {
  const [topic, setTopic] = useState("Database Management Systems");
  const [tip, setTip] = useState("");
  const [stats, setStats] = useState<PlacementStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getPlacementTip = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setTip("");
    setStats(null);
    try {
      const res = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTip(data.tip);
      setStats(data.stats);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to get placement tips");
    } finally {
      setLoading(false);
    }
  };

  const topicSuggestions = ["DBMS", "Data Structures", "Operating Systems", "Networking", "OOP", "Algorithms", "Marketing", "Finance"];

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">🎯 Placement Tips</h2>
          <p className="panel-subtitle">Data-backed advice from real campus recruitment data (215 students)</p>
        </div>
      </div>

      <div className="placement-input-row">
        <input
          className="ask-input"
          type="text"
          placeholder="Enter your study topic (e.g., DBMS, Algorithms)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && getPlacementTip()}
        />
        <button className="action-btn" onClick={getPlacementTip} disabled={loading || !topic}>
          {loading ? <><span className="spinner" /> Loading…</> : "📊 Get Tips"}
        </button>
      </div>

      <div className="sample-questions">
        {topicSuggestions.map((t) => (
          <button key={t} className="chip-btn" onClick={() => setTopic(t)}>
            {t}
          </button>
        ))}
      </div>

      {loading && (
        <div className="loading-bar">
          <div className="loading-bar-inner" />
        </div>
      )}

      {error && <div className="error-box">❌ {error}</div>}

      {stats && tip && !loading && (
        <div className="placement-result">
          {/* Stats cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.rate}%</div>
              <div className="stat-label">Placement Rate</div>
              <div className="stat-domain">{stats.domain}</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.avgDegreeP}%</div>
              <div className="stat-label">Avg UG Score (Placed)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.workexWithRate}%</div>
              <div className="stat-label">Placed w/ Work Exp</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">₹{parseInt(stats.avgSalary).toLocaleString("en-IN")}</div>
              <div className="stat-label">Avg Salary Offered</div>
            </div>
          </div>

          {/* Data source badge */}
          <div className="data-badge">
            📊 Based on {stats.placed}/{stats.total} students — Kaggle Campus Placement Dataset
          </div>

          {/* AI tip */}
          <div className="tip-box">
            <div className="tip-label">🤖 AI Placement Advice</div>
            <div className="tip-text">
              {tip.split("\n").map((line, i) =>
                line.trim() ? (
                  <p key={i} className="tip-line">
                    {line}
                  </p>
                ) : null
              )}
            </div>
          </div>
        </div>
      )}

      {!tip && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🎓</div>
          <p>Enter a topic and get data-backed placement advice grounded in real campus recruitment statistics.</p>
        </div>
      )}
    </div>
  );
}
